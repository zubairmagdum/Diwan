import { NextRequest, NextResponse } from "next/server";
import { callClaude } from "@/lib/ai/claude";
import { buildResearchPrompt } from "@/lib/prompts/system-prompt";
import { supabaseAdmin } from "@/lib/supabase/server";
import { bilingualSearch } from "@/lib/search/bilingual";

async function retrieveSourceMaterial(topic: string, bookIds?: string[] | null): Promise<string> {
  const chunks = await bilingualSearch(topic, { matchCount: 20, bookIds });
  if (chunks.length === 0) return "";
  const sourceBlocks = chunks.map((chunk: any, i: number) => {
    const pageInfo = chunk.page_number ? `, p. ${chunk.page_number}` : "";
    return `[SOURCE ${i + 1}] ${chunk.book_title} by ${chunk.book_author}${pageInfo}\n${chunk.content.slice(0, 1500)}`;
  });
  return `\n# SOURCE MATERIAL FROM SCHOLAR'S LIBRARY\nThe following passages were retrieved from the scholar's approved source library.\nCite them precisely with book title, author, and page number when relevant.\n\n${sourceBlocks.join("\n\n---\n\n")}\n`;
}

export async function POST(req: NextRequest) {
  try {
    const { lectureId, topic, title, audience, duration, location, tags, lectureDate, bookIds } = await req.json();
    if (!topic) return NextResponse.json({ error: "Topic is required" }, { status: 400 });
    if (lectureId) await supabaseAdmin.from("lectures").update({ status: "generating" }).eq("id", lectureId);

    const sourceMaterial = await retrieveSourceMaterial(topic, bookIds);
    const hasBooks = sourceMaterial.length > 100;
    let prompt = buildResearchPrompt({ topic, audience: audience || "General", duration: duration || "30-45 minutes" });

    if (hasBooks) {
      prompt = prompt.replace(
        "Now produce the complete output. Part One first, then Part Two.",
        `${sourceMaterial}\n\nIMPORTANT: When citing from the SOURCE MATERIAL above, include the book title, author, and page number.\nThese are from the scholar's actual library — cite them precisely.\n\nNow produce the complete output. Part One first, then Part Two.`
      );
    }

    const result = await callClaude(prompt);
    const parts = result.text.split(/(?=##?\s*PART TWO)/i);
    const research = parts[0]?.trim() || result.text;
    const notes = parts[1]?.trim() || "";

    const lectureData = { research_output: research, notes_output: notes || research, status: "complete" as const, prompt_tokens: result.usage.promptTokens, completion_tokens: result.usage.completionTokens };
    let savedLecture;
    if (lectureId) {
      const { data, error } = await supabaseAdmin.from("lectures").update(lectureData).eq("id", lectureId).select().single();
      if (error) throw error; savedLecture = data;
    } else {
      const { data, error } = await supabaseAdmin.from("lectures").insert({
        title: title || topic.slice(0, 80), topic, audience: audience || "General", duration: duration || "30-45 minutes",
        location: location || null, tags: tags ? tags.split(",").map((t: string) => t.trim()).filter(Boolean) : [],
        lecture_date: lectureDate || new Date().toISOString().split("T")[0], ...lectureData,
      }).select().single();
      if (error) throw error; savedLecture = data;
    }
    return NextResponse.json({ lecture: savedLecture, research, notes: notes || research, usage: result.usage, sourcesUsed: hasBooks });
  } catch (error: any) {
    console.error("Generation error:", error);
    return NextResponse.json({ error: error.message || "Generation failed" }, { status: 500 });
  }
}