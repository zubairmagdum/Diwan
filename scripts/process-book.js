#!/usr/bin/env node

const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");

const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

const CHUNK_SIZE = 1500;
const CHUNK_OVERLAP = 200;
const EMBEDDING_BATCH_SIZE = 20;
const EMBEDDING_MODEL = "text-embedding-3-small";

if (!SUPABASE_URL || !SUPABASE_KEY) { console.error("Missing SUPABASE env vars."); process.exit(1); }
if (!OPENAI_API_KEY) { console.error("Missing OPENAI_API_KEY."); process.exit(1); }

const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function extractText(filePath) {
  const pdfParse = require("pdf-parse");
  const buffer = fs.readFileSync(filePath);
  console.log("  Extracting text from PDF...");
  const data = await pdfParse(buffer);
  console.log(`  Extracted ${data.text.length} characters from ${data.numpages} pages`);
  return { text: data.text, totalPages: data.numpages };
}

function chunkText(text, totalPages) {
  const chunks = [];
  const textLength = text.length;
  const charsPerPage = Math.ceil(textLength / Math.max(totalPages, 1));
  let position = 0;
  let chunkIndex = 0;
  while (position < textLength) {
    let end = position + CHUNK_SIZE;
    if (end < textLength) {
      const pb = text.lastIndexOf("\n\n", end);
      if (pb > position + CHUNK_SIZE * 0.5) { end = pb; }
      else { const se = text.lastIndexOf(". ", end); if (se > position + CHUNK_SIZE * 0.5) end = se + 1; }
    } else { end = textLength; }
    const content = text.slice(position, end).trim();
    if (content.length > 50) {
      chunks.push({ chunk_index: chunkIndex, content, page_number: Math.min(Math.floor(position / charsPerPage) + 1, totalPages), token_count: Math.ceil(content.length / 4) });
      chunkIndex++;
    }
    position = end - CHUNK_OVERLAP;
    if (position <= 0 || end >= textLength) break;
    position = Math.max(position, end - CHUNK_OVERLAP);
  }
  return chunks;
}

async function generateEmbeddings(texts, retries = 5) {
  for (let attempt = 0; attempt < retries; attempt++) {
    const response = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${OPENAI_API_KEY}` },
      body: JSON.stringify({ model: EMBEDDING_MODEL, input: texts }),
    });
    if (response.ok) { const data = await response.json(); return data.data.map((d) => d.embedding); }
    if (response.status === 429) {
      const wait = Math.pow(2, attempt + 1) * 10000;
      console.log(`\n  Rate limited. Waiting ${wait / 1000}s (retry ${attempt + 1}/${retries})...`);
      await new Promise((r) => setTimeout(r, wait));
      continue;
    }
    const error = await response.text();
    throw new Error(`OpenAI error ${response.status}: ${error}`);
  }
  throw new Error("Max retries exceeded");
}

async function processBook(filePath, metadata) {
  const fileName = path.basename(filePath);
  const fileSize = fs.statSync(filePath).size;
  console.log(`\n${"=".repeat(60)}\nProcessing: ${metadata.title || fileName}\n${"=".repeat(60)}`);

  console.log("\n[1/4] Creating book record...");
  const { data: book, error: bookError } = await supabase.from("books").insert({
    title: metadata.title || fileName.replace(".pdf", ""), author: metadata.author || null,
    language: metadata.language || "ar-en", category: metadata.category || "general",
    tags: metadata.tags || [], file_name: fileName, file_size_bytes: fileSize, processing_status: "extracting",
  }).select().single();
  if (bookError) { console.error("  Failed:", bookError.message); return; }
  console.log(`  Book ID: ${book.id}`);

  try {
    console.log("\n[2/4] Extracting text...");
    const { text, totalPages } = await extractText(filePath);
    await supabase.from("books").update({ processing_status: "chunking", total_pages: totalPages }).eq("id", book.id);

    console.log("\n[3/4] Chunking text...");
    const chunks = chunkText(text, totalPages);
    console.log(`  Created ${chunks.length} chunks`);
    if (chunks.length === 0) { await supabase.from("books").update({ processing_status: "indexed", chunk_count: 0 }).eq("id", book.id); console.log("  Skipped (no text)."); return; }
    await supabase.from("books").update({ processing_status: "embedding", chunk_count: chunks.length }).eq("id", book.id);

    console.log("\n[4/4] Generating embeddings and storing...");
    for (let i = 0; i < chunks.length; i += EMBEDDING_BATCH_SIZE) {
      const batch = chunks.slice(i, i + EMBEDDING_BATCH_SIZE);
      const batchTexts = batch.map((c) => c.content.slice(0, 8000));
      const progress = Math.round(((i + batch.length) / chunks.length) * 100);
      process.stdout.write(`\r  Batch ${Math.floor(i / EMBEDDING_BATCH_SIZE) + 1}/${Math.ceil(chunks.length / EMBEDDING_BATCH_SIZE)} (${progress}%)`);

      const embeddings = await generateEmbeddings(batchTexts);
      const rows = batch.map((chunk, j) => ({
        book_id: book.id, chunk_index: chunk.chunk_index, content: chunk.content,
        page_number: chunk.page_number, section_heading: null,
        embedding: JSON.stringify(embeddings[j]), token_count: chunk.token_count,
      }));
      const { error: ie } = await supabase.from("book_chunks").insert(rows);
      if (ie) console.error(`\n  Insert error: ${ie.message}`);

      if (i + EMBEDDING_BATCH_SIZE < chunks.length) await new Promise((r) => setTimeout(r, 2000));
    }
    console.log("\n");
    await supabase.from("books").update({ processing_status: "indexed" }).eq("id", book.id);
    console.log(`  Done! ${chunks.length} chunks indexed.`);
  } catch (err) {
    console.error(`\n  Error: ${err.message}`);
    await supabase.from("books").update({ processing_status: "error", error_message: err.message }).eq("id", book.id);
  }
}

const args = process.argv.slice(2);
if (args.length === 0) { console.log("Usage: node scripts/process-book.js <pdf> --title '...' --author '...' --category ..."); process.exit(0); }
const filePath = args[0];
if (!fs.existsSync(filePath)) { console.error(`File not found: ${filePath}`); process.exit(1); }
const metadata = {};
for (let i = 1; i < args.length; i += 2) { const k = args[i].replace("--", ""); metadata[k] = k === "tags" ? args[i+1].split(",").map(t=>t.trim()) : args[i+1]; }
processBook(filePath, metadata);
