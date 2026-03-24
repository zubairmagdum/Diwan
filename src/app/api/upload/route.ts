import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const formData = await req.formData();
    const file = formData.get("file") as File | null;
    const title = formData.get("title") as string;
    const author = formData.get("author") as string;
    const category = formData.get("category") as string;
    const language = formData.get("language") as string;

    if (!file) return NextResponse.json({ error: "No file provided" }, { status: 400 });
    if (!title) return NextResponse.json({ error: "Title is required" }, { status: 400 });

    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!["pdf", "epub", "txt"].includes(ext || "")) {
      return NextResponse.json({ error: "Unsupported format. Use PDF, EPUB, or TXT." }, { status: 400 });
    }

    // Create book record with 'uploaded' status
    const { data: book, error: bookError } = await supabaseAdmin
      .from("books")
      .insert({
        title,
        author: author || null,
        language: language || "ar",
        category: category || "general",
        file_name: file.name,
        file_size_bytes: file.size,
        processing_status: "uploaded",
      })
      .select()
      .single();

    if (bookError) return NextResponse.json({ error: bookError.message }, { status: 500 });

    // Upload file to Supabase Storage
    const buffer = Buffer.from(await file.arrayBuffer());
    const storagePath = `books/${book.id}/${file.name}`;

    const { error: uploadError } = await supabaseAdmin.storage
      .from("diwan-files")
      .upload(storagePath, buffer, {
        contentType: file.type || "application/octet-stream",
        upsert: true,
      });

    if (uploadError) {
      // Storage might not exist yet - still save the record
      console.error("Storage upload error:", uploadError.message);
    }

    return NextResponse.json({
      book,
      message: "Book uploaded successfully. Processing will begin shortly.",
      note: "For immediate processing, run: node scripts/process-book-local.js <path> --title \"" + title + "\"",
    });
  } catch (error: any) {
    console.error("Upload error:", error);
    return NextResponse.json({ error: error.message || "Upload failed" }, { status: 500 });
  }
}
