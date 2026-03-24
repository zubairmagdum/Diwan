#!/usr/bin/env node
const fs = require("fs");
const path = require("path");
const { createClient } = require("@supabase/supabase-js");
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const CHUNK_SIZE = 1500; const CHUNK_OVERLAP = 200; const BATCH_SIZE = 50;
if (!SUPABASE_URL || !SUPABASE_KEY) { console.error("Missing SUPABASE env vars."); process.exit(1); }
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);
let embedder = null;
async function initModel() {
  if (embedder) return;
  console.log("  Loading embedding model...");
  const { pipeline } = await import("@xenova/transformers");
  embedder = await pipeline("feature-extraction", "Xenova/multilingual-e5-small", { quantized: true });
  console.log("  Model loaded.\n");
}
async function generateEmbeddings(texts) {
  await initModel();
  const embeddings = [];
  for (const text of texts) {
    const input = "passage: " + text.slice(0, 512);
    const output = await embedder(input, { pooling: "mean", normalize: true });
    embeddings.push(Array.from(output.data));
  }
  return embeddings;
}
async function extractText(filePath) {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === ".pdf") {
    const pdfParse = require("pdf-parse");
    const buffer = fs.readFileSync(filePath);
    console.log("  Extracting from PDF...");
    const data = await pdfParse(buffer);
    console.log(`  ${data.text.length.toLocaleString()} chars from ${data.numpages} pages`);
    return { text: data.text, totalPages: data.numpages };
  }
  if (ext === ".epub") {
    console.log("  Extracting from EPUB...");
    const AdmZip = require("adm-zip");
    const zip = new AdmZip(filePath);
    let allText = ""; let chapterCount = 0;
    for (const entry of zip.getEntries()) {
      if (entry.entryName.match(/\.(xhtml|html|htm)$/i) && !entry.entryName.includes("toc")) {
        const text = entry.getData().toString("utf8")
          .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "").replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
          .replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/&#?\w+;/g, " ")
          .replace(/\s+/g, " ").trim();
        if (text.length > 50) { allText += text + "\n\n"; chapterCount++; }
      }
    }
    console.log(`  ${allText.length.toLocaleString()} chars from ${chapterCount} chapters`);
    return { text: allText, totalPages: Math.max(Math.ceil(allText.length / 2000), chapterCount) };
  }
  if (ext === ".txt" || ext === ".text") {
    console.log("  Reading text file...");
    const text = fs.readFileSync(filePath, "utf8");
    console.log(`  ${text.length.toLocaleString()} chars`);
    return { text, totalPages: Math.max(Math.ceil(text.length / 2000), 1) };
  }
  throw new Error("Unsupported: " + ext + ". Use .pdf .epub or .txt");
}
function chunkText(text, totalPages) {
  const chunks = []; const len = text.length;
  const cpp = Math.ceil(len / Math.max(totalPages, 1));
  let pos = 0, idx = 0;
  while (pos < len) {
    let end = pos + CHUNK_SIZE;
    if (end < len) { const pb = text.lastIndexOf("\n\n", end); if (pb > pos + CHUNK_SIZE*0.5) end = pb; else { const se = text.lastIndexOf(". ", end); if (se > pos + CHUNK_SIZE*0.5) end = se+1; } } else end = len;
    const content = text.slice(pos, end).trim();
    if (content.length > 50) { chunks.push({ chunk_index: idx, content, page_number: Math.min(Math.floor(pos/cpp)+1, totalPages), token_count: Math.ceil(content.length/4) }); idx++; }
    pos = end - CHUNK_OVERLAP; if (pos <= 0 || end >= len) break;
  }
  return chunks;
}
async function processBook(filePath, metadata) {
  const fileName = path.basename(filePath); const fileSize = fs.statSync(filePath).size;
  console.log(`\n${"=".repeat(60)}\nProcessing: ${metadata.title || fileName}\n${"=".repeat(60)}\n`);
  console.log("[1/4] Creating book record...");
  const { data: book, error: be } = await supabase.from("books").insert({ title: metadata.title || fileName.replace(/\.\w+$/, ""), author: metadata.author || null, language: metadata.language || "ar", category: metadata.category || "general", tags: metadata.tags || [], file_name: fileName, file_size_bytes: fileSize, processing_status: "extracting" }).select().single();
  if (be) { console.error("  Failed:", be.message); return; }
  console.log(`  Book ID: ${book.id}`);
  try {
    console.log("\n[2/4] Extracting text..."); const { text, totalPages } = await extractText(filePath);
    await supabase.from("books").update({ processing_status: "chunking", total_pages: totalPages }).eq("id", book.id);
    console.log("\n[3/4] Chunking..."); const chunks = chunkText(text, totalPages); console.log(`  ${chunks.length} chunks`);
    if (chunks.length === 0) { await supabase.from("books").update({ processing_status: "indexed", chunk_count: 0 }).eq("id", book.id); console.log("  Skipped (no text)."); return; }
    await supabase.from("books").update({ processing_status: "embedding", chunk_count: chunks.length }).eq("id", book.id);
    console.log("\n[4/4] Embedding..."); await initModel(); const st = Date.now();
    for (let i = 0; i < chunks.length; i += BATCH_SIZE) {
      const batch = chunks.slice(i, i + BATCH_SIZE);
      process.stdout.write(`\r  ${i+batch.length}/${chunks.length} (${Math.round(((i+batch.length)/chunks.length)*100)}%) — ${((Date.now()-st)/1000).toFixed(0)}s`);
      const embs = await generateEmbeddings(batch.map(c => c.content));
      const rows = batch.map((c, j) => ({ book_id: book.id, chunk_index: c.chunk_index, content: c.content, page_number: c.page_number, section_heading: null, embedding: JSON.stringify(embs[j]), token_count: c.token_count }));
      const { error: ie } = await supabase.from("book_chunks").insert(rows);
      if (ie) console.error(`\n  Insert error: ${ie.message}`);
    }
    console.log(`\n\n  Done! ${chunks.length} chunks in ${((Date.now()-st)/1000).toFixed(1)}s`);
    await supabase.from("books").update({ processing_status: "indexed" }).eq("id", book.id);
  } catch (err) { console.error(`\n  Error: ${err.message}`); await supabase.from("books").update({ processing_status: "error", error_message: err.message }).eq("id", book.id); }
}
const args = process.argv.slice(2);
if (args.length === 0) { console.log("Usage: node scripts/process-book-local.js <file> --title '...' --author '...' --category ...\nSupports: .pdf .epub .txt"); process.exit(0); }
const fp = args[0]; if (!fs.existsSync(fp)) { console.error("Not found: " + fp); process.exit(1); }
const md = {}; for (let i = 1; i < args.length; i += 2) { const k = args[i].replace("--",""); md[k] = k === "tags" ? args[i+1].split(",").map(t=>t.trim()) : args[i+1]; }
processBook(fp, md);
