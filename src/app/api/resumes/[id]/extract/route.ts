import { NextResponse } from "next/server";
import { extractText, getDocumentProxy } from "unpdf";
import mammoth from "mammoth";
import { createClient } from "@/lib/supabase/server";

export const runtime = "nodejs";
export const maxDuration = 45;

type RouteContext = { params: Promise<{ id: string }> };

export async function POST(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to extract this CV." }, { status: 401 });

  const { data: resume, error: resumeError } = await supabase.from("resumes").select("id, object_path, mime_type, file_name").eq("id", id).single();
  if (resumeError || !resume) return NextResponse.json({ error: "CV not found." }, { status: 404 });

  try {
    const { data: file, error: downloadError } = await supabase.storage.from("resumes").download(resume.object_path);
    if (downloadError || !file) throw new Error("Could not read the private CV file.");
    const bytes = new Uint8Array(await file.arrayBuffer());
    let extracted = "";

    if (resume.mime_type === "application/pdf") {
      const pdf = await getDocumentProxy(bytes);
      if (pdf.numPages > 40) { await pdf.loadingTask.destroy(); throw new Error("This PDF is over 40 pages. Please upload a shorter CV."); }
      const result = await extractText(pdf, { mergePages: true });
      extracted = result.text;
      await pdf.loadingTask.destroy();
    } else if (resume.mime_type === "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      const result = await mammoth.extractRawText({ buffer: Buffer.from(bytes) });
      extracted = result.value;
    } else {
      throw new Error("This file type is not supported. Upload a PDF or DOCX CV.");
    }

    extracted = extracted.replace(/\r/g, "\n").replace(/[\t\u00a0 ]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
    if (extracted.length < 40) throw new Error("We couldn’t find readable text in this file. Try a text-based PDF or DOCX; scanned image PDFs aren’t supported yet.");
    if (extracted.length > 100_000) extracted = extracted.slice(0, 100_000);

    const { error: updateError } = await supabase.from("resumes").update({ extracted_text: extracted, parse_status: "ready" }).eq("id", id);
    if (updateError) throw new Error("Text was extracted, but Careerflow could not save it.");
    return NextResponse.json({ ok: true, characters: extracted.length });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Could not extract CV text.";
    await supabase.from("resumes").update({ parse_status: "failed" }).eq("id", id);
    return NextResponse.json({ error: message }, { status: 422 });
  }
}


export async function DELETE(_request: Request, { params }: RouteContext) {
  const { id } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to delete this CV." }, { status: 401 });

  const { data: resume, error: lookupError } = await supabase.from("resumes").select("id, object_path, is_current").eq("id", id).single();
  if (lookupError || !resume) return NextResponse.json({ error: "CV not found." }, { status: 404 });
  const { error: storageError } = await supabase.storage.from("resumes").remove([resume.object_path]);
  if (storageError) return NextResponse.json({ error: "Could not remove the stored CV. Please try again." }, { status: 500 });
  const { error: deleteError } = await supabase.from("resumes").delete().eq("id", id);
  if (deleteError) return NextResponse.json({ error: "The file was removed, but its CV record could not be deleted. Refresh and try again." }, { status: 500 });

  if (resume.is_current) {
    const { data: nextResume } = await supabase.from("resumes").select("id").order("created_at", { ascending: false }).limit(1).maybeSingle();
    if (nextResume) await supabase.from("resumes").update({ is_current: true }).eq("id", nextResume.id);
  }
  return NextResponse.json({ ok: true });
}
