#!/usr/bin/env node
const { createClient } = require("@supabase/supabase-js");
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const BATCH_SIZE = 20;
if (!SUPABASE_URL || !SUPABASE_KEY || !OPENAI_API_KEY) { console.error("Missing env vars."); process.exit(1); }
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function embed(texts, retries = 5) {
  for (let attempt = 0; attempt < retries; attempt++) {
    const r = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${OPENAI_API_KEY}` },
      body: JSON.stringify({ model: "text-embedding-3-small", input: texts }),
    });
    if (r.ok) { const d = await r.json(); return d.data.map(x => x.embedding); }
    if (r.status === 429) {
      const w = Math.pow(2, attempt + 1) * 10000;
      console.log(`\n  Rate limited. Waiting ${w/1000}s (retry ${attempt+1}/${retries})...`);
      await new Promise(r => setTimeout(r, w));
      continue;
    }
    throw new Error(`OpenAI ${r.status}: ${await r.text()}`);
  }
  throw new Error("Max retries");
}

async function main() {
  console.log("Finding chunks without embeddings...\n");
  const { data: books } = await supabase.from("books").select("id, title, chunk_count").order("title");
  for (const book of books) {
    const { count } = await supabase.from("book_chunks").select("id", { count: "exact", head: true }).eq("book_id", book.id).is("embedding", null);
    if (count === 0) { console.log(`${book.title}: Done. Skipping.`); continue; }
    console.log(`\n${"=".repeat(60)}\n${book.title}: ${count} chunks need embeddings\n${"=".repeat(60)}`);
    let done = 0;
    while (done < count) {
      const { data: chunks } = await supabase.from("book_chunks").select("id, content").eq("book_id", book.id).is("embedding", null).order("chunk_index").limit(BATCH_SIZE);
      if (!chunks || chunks.length === 0) break;
      process.stdout.write(`\r  Embedding ${done + chunks.length}/${count} (${Math.round(((done + chunks.length)/count)*100)}%)`);
      try {
        const embs = await embed(chunks.map(c => c.content.slice(0, 8000)));
        for (let j = 0; j < chunks.length; j++) {
          await supabase.from("book_chunks").update({ embedding: JSON.stringify(embs[j]) }).eq("id", chunks[j].id);
        }
        done += chunks.length;
      } catch (e) {
        console.error(`\n  Error: ${e.message}. Retrying in 30s...`);
        await new Promise(r => setTimeout(r, 30000));
        continue;
      }
      await new Promise(r => setTimeout(r, 2000));
    }
    console.log(`\n  Done! ${done} chunks embedded.`);
    await supabase.from("books").update({ processing_status: "indexed" }).eq("id", book.id);
  }
  console.log("\n\nAll books up to date.");
}
main();
