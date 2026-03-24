import { supabaseAdmin } from "@/lib/supabase/server";

const ANTHROPIC_API_URL = "https://api.anthropic.com/v1/messages";

/**
 * Embed a text query using OpenAI text-embedding-3-small (384 dims).
 */
export async function embedQuery(text: string): Promise<number[] | null> {
  const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
  if (!OPENAI_API_KEY) return null;
  try {
    const response = await fetch("https://api.openai.com/v1/embeddings", {
      method: "POST",
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${OPENAI_API_KEY}` },
      body: JSON.stringify({ model: "text-embedding-3-small", input: text.slice(0, 8000), dimensions: 384 }),
    });
    if (!response.ok) return null;
    const data = await response.json();
    return data.data[0].embedding;
  } catch {
    return null;
  }
}

/**
 * Detect if a string is primarily Arabic.
 */
function isArabic(text: string): boolean {
  const arabicChars = text.match(/[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF]/g);
  return !!arabicChars && arabicChars.length > text.replace(/\s/g, "").length * 0.3;
}

/**
 * Translate a query to Arabic (if English) or English (if Arabic) using Claude.
 * Uses Haiku for speed and cost efficiency — translation is a simple task.
 */
export async function translateQuery(query: string): Promise<string | null> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) return null;

  const sourceIsArabic = isArabic(query);
  const instruction = sourceIsArabic
    ? `Translate this Arabic text to English. Return ONLY the English translation, nothing else:\n\n${query}`
    : `Translate this English text to Arabic. Use Modern Standard Arabic with appropriate Islamic/scholarly terminology where relevant. Return ONLY the Arabic translation, nothing else:\n\n${query}`;

  try {
    const response = await fetch(ANTHROPIC_API_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": apiKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model: "claude-haiku-4-5-20251001",
        max_tokens: 300,
        messages: [{ role: "user", content: instruction }],
      }),
    });

    if (!response.ok) return null;
    const data = await response.json();
    const text = data.content
      ?.filter((b: any) => b.type === "text")
      .map((b: any) => b.text || "")
      .join("")
      .trim();
    return text || null;
  } catch {
    return null;
  }
}

/**
 * Search chunks using a single embedding.
 */
async function searchChunks(
  embedding: number[],
  matchCount: number,
  bookIds?: string[] | null
): Promise<any[]> {
  const params: any = {
    query_embedding: JSON.stringify(embedding),
    match_count: matchCount,
  };
  if (bookIds && bookIds.length > 0) {
    params.filter_book_ids = bookIds;
  }
  const { data, error } = await supabaseAdmin.rpc("match_chunks", params);
  if (error || !data) return [];
  return data;
}

/**
 * Bilingual search: embed both the original query and its translation,
 * run both searches in parallel, then interleave results to guarantee
 * representation from both languages.
 * 
 * Strategy: reserve half the slots for each query's unique results,
 * then fill remaining slots with the best overlapping results.
 * This ensures Arabic passages aren't drowned out by English ones.
 */
export async function bilingualSearch(
  query: string,
  opts: {
    matchCount?: number;
    bookIds?: string[] | null;
  } = {}
): Promise<any[]> {
  const { matchCount = 20, bookIds } = opts;

  // Run translation and original embedding in parallel
  const [originalEmbedding, translatedQuery] = await Promise.all([
    embedQuery(query),
    translateQuery(query),
  ]);

  if (!originalEmbedding) return [];

  // Embed translated query (if we got one)
  const translatedEmbedding = translatedQuery ? await embedQuery(translatedQuery) : null;

  // Search with both embeddings in parallel — fetch more than needed so we have a good pool
  const fetchCount = Math.max(matchCount, 25);
  const searches: Promise<any[]>[] = [
    searchChunks(originalEmbedding, fetchCount, bookIds),
  ];
  if (translatedEmbedding) {
    searches.push(searchChunks(translatedEmbedding, fetchCount, bookIds));
  }

  const results = await Promise.all(searches);
  const originalResults = results[0] || [];
  const translatedResults = results[1] || [];

  // If no translation, just return original results
  if (translatedResults.length === 0) {
    return originalResults.slice(0, matchCount);
  }

  // Build ID sets for deduplication
  const getKey = (chunk: any) => chunk.id || `${chunk.book_id}-${chunk.chunk_index}`;

  const originalKeys = new Set(originalResults.map(getKey));
  const translatedKeys = new Set(translatedResults.map(getKey));

  // Find results unique to each query (these are the high-value bilingual finds)
  const onlyInOriginal = originalResults.filter(c => !translatedKeys.has(getKey(c)));
  const onlyInTranslated = translatedResults.filter(c => !originalKeys.has(getKey(c)));
  
  // Results that appear in both (overlap)
  const overlapMap = new Map<string, any>();
  for (const chunk of originalResults) {
    const key = getKey(chunk);
    if (translatedKeys.has(key)) {
      overlapMap.set(key, chunk);
    }
  }
  // Update with translated version if it scored higher
  for (const chunk of translatedResults) {
    const key = getKey(chunk);
    const existing = overlapMap.get(key);
    if (existing && chunk.similarity > existing.similarity) {
      overlapMap.set(key, chunk);
    }
  }
  const overlap = Array.from(overlapMap.values())
    .sort((a, b) => (b.similarity || 0) - (a.similarity || 0));

  // Interleave: guarantee minimum slots for translated-only results
  // This ensures Arabic passages from the translation always get represented
  const minTranslatedSlots = Math.min(
    Math.ceil(matchCount * 0.4),  // Reserve up to 40% for translated-only
    onlyInTranslated.length        // But don't exceed what we have
  );
  const minOriginalSlots = Math.min(
    Math.ceil(matchCount * 0.4),
    onlyInOriginal.length
  );

  const final: any[] = [];
  const usedKeys = new Set<string>();

  // 1. Add guaranteed translated-only results (the bilingual value-add)
  for (const chunk of onlyInTranslated.slice(0, minTranslatedSlots)) {
    final.push(chunk);
    usedKeys.add(getKey(chunk));
  }

  // 2. Add guaranteed original-only results
  for (const chunk of onlyInOriginal.slice(0, minOriginalSlots)) {
    final.push(chunk);
    usedKeys.add(getKey(chunk));
  }

  // 3. Fill remaining slots from overlap (best scores), then remaining unique results
  const remaining = matchCount - final.length;
  const pool = [
    ...overlap,
    ...onlyInOriginal.slice(minOriginalSlots),
    ...onlyInTranslated.slice(minTranslatedSlots),
  ].filter(c => !usedKeys.has(getKey(c)))
   .sort((a, b) => (b.similarity || 0) - (a.similarity || 0));

  for (const chunk of pool.slice(0, remaining)) {
    final.push(chunk);
  }

  // Sort final results by similarity
  return final.sort((a, b) => (b.similarity || 0) - (a.similarity || 0));
}
