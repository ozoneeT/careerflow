import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { PageHeading } from "@/components/app-shell";
import { TailoringEditor, type Result } from "@/components/tailor-workspace";
import { ApplicationDeleteButton } from "@/components/application-delete-button";
import { createClient } from "@/lib/supabase/server";

type RouteProps = { params: Promise<{ applicationId: string }> };

export default async function ApplicationDetailPage({ params }: RouteProps) {
  const { applicationId } = await params;
  const supabase = await createClient();
  const { data: application } = await supabase.from("applications").select("id, title, company, description, status, location, created_at").eq("id", applicationId).single();
  if (!application) notFound();
  const [{ data: analyses }, { data: letters }] = await Promise.all([
    supabase.from("analyses").select("requirements, tailored_resume, summary, suggestions").eq("application_id", applicationId).order("created_at", { ascending: false }).limit(1),
    supabase.from("cover_letters").select("body, supporting_evidence").eq("application_id", applicationId).limit(1),
  ]);
  const analysis = analyses?.[0]; const letter = letters?.[0];
  const result: Result | null = analysis?.tailored_resume && letter ? {
    summary: analysis.summary || "Review the role fit and tailor these drafts to your voice.",
    requirements: (analysis.requirements ?? []) as unknown as Result["requirements"],
    tailoredResume: analysis.tailored_resume,
    coverLetter: letter.body,
    supportingEvidence: (letter.supporting_evidence ?? []) as string[],
  } : null;

  return <><Link href="/applications" className="back-home"><ArrowLeft size={15}/> Back to applications</Link><PageHeading title={application.title} description={`${application.company}${application.location ? ` · ${application.location}` : ""} · ${application.status}`} action={<ApplicationDeleteButton applicationId={applicationId} title={application.title}/>}/>
    {result ? <TailoringEditor applicationId={applicationId} initial={result}/> : <section className="panel"><h2 style={{font:"700 16px Manrope,sans-serif",marginTop:0}}>Job description</h2><p style={{whiteSpace:"pre-wrap",lineHeight:1.7,color:"var(--muted)",fontSize:13}}>{application.description || "No job description has been added yet."}</p><Link href="/tailor" className="button button-primary button-small-main">Tailor a role <ArrowLeft size={14} style={{transform:"rotate(180deg)"}}/></Link></section>}
  </>;
}
