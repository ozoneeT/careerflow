import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type RouteContext = { params: Promise<{ applicationId: string }> };

export async function PATCH(request: Request, { params }: RouteContext) {
  const { applicationId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to save your drafts." }, { status: 401 });
  const body = await request.json().catch(() => null) as { tailoredResume?: unknown; coverLetter?: unknown } | null;
  if (!body || typeof body.tailoredResume !== "string" || typeof body.coverLetter !== "string") return NextResponse.json({ error: "Both draft fields are required." }, { status: 400 });
  const { data: application } = await supabase.from("applications").select("id").eq("id", applicationId).single();
  if (!application) return NextResponse.json({ error: "Application not found." }, { status: 404 });
  const { error: analysisError } = await supabase.from("analyses").update({ tailored_resume: body.tailoredResume }).eq("application_id", applicationId);
  if (analysisError) return NextResponse.json({ error: "Could not save the resume draft." }, { status: 500 });
  const { error: letterError } = await supabase.from("cover_letters").upsert({ application_id: applicationId, body: body.coverLetter }, { onConflict: "user_id,application_id" });
  if (letterError) return NextResponse.json({ error: "Could not save the cover letter draft." }, { status: 500 });
  return NextResponse.json({ ok: true });
}


export async function DELETE(_request: Request, { params }: RouteContext) {
  const { applicationId } = await params;
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "Sign in to delete this application." }, { status: 401 });
  const { data: application } = await supabase.from("applications").select("id").eq("id", applicationId).single();
  if (!application) return NextResponse.json({ error: "Application not found." }, { status: 404 });
  const { error } = await supabase.from("applications").delete().eq("id", applicationId);
  if (error) return NextResponse.json({ error: "Could not delete this application and its drafts." }, { status: 500 });
  return NextResponse.json({ ok: true });
}
