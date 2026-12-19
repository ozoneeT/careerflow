import { FileText, ShieldCheck } from "lucide-react";
import { PageHeading } from "@/components/app-shell";
import { CvUpload } from "@/components/cv-upload";
import { createClient } from "@/lib/supabase/server";

export default async function MyCvPage() {
  const supabase = await createClient();
  const { data: resumes } = await supabase.from("resumes").select("id, file_name, size_bytes, created_at").eq("is_current", true).order("created_at", { ascending: false }).limit(1);
  const resume = resumes?.[0];
  return <><PageHeading title="My CV" description="Keep the source document that Careerflow uses to prepare your applications."/><div className="dashboard-columns"><div><section className="panel" style={{marginBottom:15}}><div className="panel-heading"><h2>Current CV</h2><ShieldCheck size={17} color="#248c6c"/></div>{resume ? <div className="application-row"><div className="company-avatar"><FileText size={15}/></div><div className="row-info"><strong>{resume.file_name}</strong><span>Uploaded {new Date(resume.created_at).toLocaleDateString()} · {(resume.size_bytes / 1024 / 1024).toFixed(1)} MB</span></div></div> : <div className="empty-state">No CV uploaded yet.</div>}</section><CvUpload/></div><section className="panel"><h2 style={{font:"700 14px Manrope,sans-serif",margin:"0 0 10px"}}>Your document stays yours</h2><p style={{color:"var(--muted)",fontSize:12,lineHeight:1.7,margin:0}}>Your CV is stored privately and attached to your account. We’ll show extracted text for your review before using it in role analysis.</p></section></div></>;
}
