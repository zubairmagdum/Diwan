"use client";
import { Document, Packer, Paragraph, TextRun, AlignmentType, LevelFormat, BorderStyle } from "docx";
import { saveAs } from "file-saver";
const C = { forest: "1A3A2E", gold: "9C7A3C", inkSoft: "4A4740", mist: "7A9E90" };

function parseInlineFormatting(text: string): TextRun[] {
  const runs: TextRun[] = [];
  const parts = text.split(/(\*\*[^*]+\*\*|\*[^*]+\*)/);
  for (const part of parts) {
    if (part.startsWith("**") && part.endsWith("**")) {
      runs.push(new TextRun({ text: part.slice(2, -2), font: "Jost", size: 23, bold: true, color: C.forest }));
    } else if (part.startsWith("*") && part.endsWith("*")) {
      runs.push(new TextRun({ text: part.slice(1, -1), font: "Jost", size: 23, italics: true, color: C.inkSoft }));
    } else if (part.length > 0) {
      runs.push(new TextRun({ text: part, font: "Jost", size: 23, color: C.inkSoft }));
    }
  }
  return runs;
}

function parseMarkdownToDocx(content: string, title: string, meta: { date?: string; location?: string; audience?: string }) {
  const lines = content.split("\n");
  const children: Paragraph[] = [];
  children.push(new Paragraph({ spacing: { before: 1200 }, children: [] }));
  children.push(new Paragraph({ spacing: { before: 80, after: 40 }, children: [new TextRun({ text: "DIWAN \u00B7 LECTURE NOTES", font: "Jost", size: 15, color: C.gold, characterSpacing: 140 })] }));
  children.push(new Paragraph({ spacing: { before: 80, after: 80 }, children: [new TextRun({ text: title, font: "Cormorant Garamond", size: 48, color: C.forest })] }));
  children.push(new Paragraph({ spacing: { before: 120, after: 120 }, border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: C.gold, space: 1 } }, children: [new TextRun({ text: "                                            ", font: "Jost", size: 4 })] }));
  const metaParts: string[] = [];
  if (meta.date) metaParts.push(meta.date);
  if (meta.location) metaParts.push(meta.location);
  if (meta.audience && meta.audience !== "General") metaParts.push(meta.audience);
  if (metaParts.length > 0) children.push(new Paragraph({ spacing: { before: 60, after: 200 }, children: [new TextRun({ text: metaParts.join(" \u00B7 "), font: "Jost", size: 19, color: C.mist })] }));

  for (const line of lines) {
    const tr = line.trim();
    if (!tr) { children.push(new Paragraph({ spacing: { before: 40, after: 40 }, children: [] })); continue; }
    if (tr === "---" || tr === "___" || tr === "***") { children.push(new Paragraph({ spacing: { before: 200, after: 200 }, alignment: AlignmentType.CENTER, children: [new TextRun({ text: "\u25C6", font: "Jost", size: 12, color: C.gold })] })); continue; }
    if (tr.startsWith("# ") && !tr.startsWith("## ")) {
      children.push(new Paragraph({ spacing: { before: 480, after: 60 }, children: [new TextRun({ text: tr.replace(/^# /, ""), font: "Cormorant Garamond", size: 36, color: C.forest })] }));
      children.push(new Paragraph({ spacing: { before: 80, after: 140 }, border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: C.gold, space: 1 } }, children: [new TextRun({ text: "                                            ", font: "Jost", size: 4 })] }));
      continue;
    }
    if (tr.startsWith("## ") && !tr.startsWith("### ")) {
      children.push(new Paragraph({ spacing: { before: 400, after: 60 }, children: [new TextRun({ text: tr.replace(/^## /, ""), font: "Cormorant Garamond", size: 32, color: C.forest })] }));
      children.push(new Paragraph({ spacing: { before: 80, after: 140 }, border: { bottom: { style: BorderStyle.SINGLE, size: 2, color: C.gold, space: 1 } }, children: [new TextRun({ text: "                                            ", font: "Jost", size: 4 })] }));
      continue;
    }
    if (tr.startsWith("### ")) { children.push(new Paragraph({ spacing: { before: 320, after: 80 }, children: [new TextRun({ text: tr.replace(/^### /, "").replace(/\*\*/g, ""), font: "Cormorant Garamond", size: 28, color: C.forest })] })); continue; }
    if (tr.startsWith("> ")) {
      const qt = tr.replace(/^> /, "");
      const hasAr = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(qt);
      if (hasAr) { children.push(new Paragraph({ alignment: AlignmentType.CENTER, spacing: { before: 160, after: 80 }, children: [new TextRun({ text: qt, font: "Traditional Arabic", size: 34, bold: true, rightToLeft: true })] })); }
      else { children.push(new Paragraph({ spacing: { before: 40, after: 60 }, indent: { left: 540 }, children: [new TextRun({ text: qt.replace(/\*/g, ""), font: "Jost", size: 23, italics: true, color: C.inkSoft })] })); }
      continue;
    }
    if (tr.startsWith("\u2022 ") || tr.startsWith("- ")) { children.push(new Paragraph({ numbering: { reference: "dashes", level: 0 }, spacing: { before: 50, after: 50 }, children: parseInlineFormatting(tr.replace(/^[\u2022\-] /, "")) })); continue; }
    if (tr.startsWith("[") && tr.endsWith("]")) { children.push(new Paragraph({ spacing: { before: 40, after: 40 }, indent: { left: 540 }, children: [new TextRun({ text: tr, font: "Jost", size: 19, italics: true, color: C.mist })] })); continue; }
    if (tr.startsWith("**") && tr.endsWith("**")) { children.push(new Paragraph({ spacing: { before: 120, after: 120 }, indent: { left: 360 }, border: { left: { style: BorderStyle.SINGLE, size: 6, color: C.gold, space: 8 } }, children: [new TextRun({ text: tr.slice(2, -2), font: "Jost", size: 24, bold: true, color: C.forest })] })); continue; }
    children.push(new Paragraph({ spacing: { before: 50, after: 50 }, children: parseInlineFormatting(tr) }));
  }
  return children;
}

export async function exportToDocx(content: string, title: string, meta: { date?: string; location?: string; audience?: string; fileLabel?: string } = {}) {
  const doc = new Document({
    numbering: { config: [{ reference: "dashes", levels: [{ level: 0, format: LevelFormat.BULLET, text: "\u2014", alignment: AlignmentType.LEFT, style: { paragraph: { indent: { left: 720, hanging: 360 } }, run: { font: "Jost", color: C.gold } } }] }] },
    styles: { default: { document: { run: { font: "Jost", size: 23 } } } },
    sections: [{ properties: { page: { size: { width: 12240, height: 15840 }, margin: { top: 1440, right: 1440, bottom: 1440, left: 1440 } } }, children: parseMarkdownToDocx(content, title, meta) }],
  });
  const blob = await Packer.toBlob(doc);
  const label = meta.fileLabel || "Lecture Notes";
  const cleanTitle = title.replace(/[^a-zA-Z0-9\s]/g, "").replace(/\s+/g, "_").slice(0, 50);
  saveAs(blob, `${label.replace(/\s+/g, "_")}-${cleanTitle}.docx`);
}
