#!/usr/bin/env node
const { createClient } = require("@supabase/supabase-js");
const SUPABASE_URL = process.env.NEXT_PUBLIC_SUPABASE_URL;
const SUPABASE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const BATCH_SIZE = 100;
const PAUSE_MS = 1000;
if (!SUPABASE_URL || !SUPABASE_KEY || !OPENAI_API_KEY) { console.error("Missing env vars."); process.exit(1); }
const supabase = createClient(SUPABASE_URL, SUPABASE_KEY);

async function embedBatch(texts, retries = 5) {
  for (let attempt = 0; attempt < retries; attempt++) {
    const r = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST", headers: { "Content-Type": "application/json", Authorization: `Bearer ${OPENAI_API_KEY}` },
      body: JSON.stringify({ model: "text-embedding-3-small", input: texts, dimensions: 384 }),
    });
    if (r.ok) { const d = await r.json(); return d.data.map(x => x.embedding); }
    if (r.status === 429) { const w = Math.pow(2, attempt+1) * 5000; console.log(`\n  Rate limited. Waiting ${w/1000}s...`); await new Promise(r => setTimeout(r, w)); continue; }
    throw new Error(`OpenAI ${r.status}: ${await r.text()}`);
  }
  throw new Error("Max retries");
}

async function main() {
  const { count: total } = await supabase.from("book_chunks").select("id", { count: "exact", head: true });
  console.log(`\nRe-embedding ${total.toLocaleString()} chunks with OpenAI (384 dims)\n`);
  const { data: books } = await supabase.from("books").select("id, title, chunk_count").order("title");
  let done = 0; const start = Date.now();

  for (const book of books) {
    const { count: bc } = await supabase.from("book_chunks").select("id", { count: "exact", head: true }).eq("book_id", book.id);
    if (!bc) continue;
    console.log(`\n${book.title} (${bc} chunks)`);
    let offset = 0, bd = 0;
    while (offset < bc) {
      const { data: chunks } = await supabase.from("book_chunks").select("id, content").eq("book_id", book.id).order("chunk_index").range(offset, offset + BATCH_SIZE - 1);
      if (!chunks || !chunks.length) break;
      try {
        const embs = await embedBatch(chunks.map(c => c.content.slice(0, 8000)));
        for (let j = 0; j < chunks.length; j++) {
          await supabase.from("book_chunks").update({ embedding: JSON.stringify(embs[j]) }).eq("id", chunks[j].id);
        }
        bd += chunks.length; done += chunks.length;
        const elapsed = ((Date.now() - start) / 1000).toFixed(0);
        const rate = done / (elapsed || 1);
        process.stdout.write(`\r  ${bd}/${bc} | Total: ${done}/${total} (${Math.round(done/total*100)}%) | ${elapsed}s | ~${((total-done)/rate).toFixed(0)}s left`);
      } catch (e) { console.error(`\n  ${e.message}. Waiting 30s...`); await new Promise(r => setTimeout(r, 30000)); continue; }
      offset += chunks.length;
      await new Promise(r => setTimeout(r, PAUSE_MS));
    }
  }
  console.log(`\n\nDone! ${done} chunks in ${((Date.now()-start)/1000).toFixed(1)}s`);
}
main();
