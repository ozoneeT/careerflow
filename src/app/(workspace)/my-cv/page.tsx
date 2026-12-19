import { FileText, ShieldCheck } from "lucide-react";
import { PageHeading } from "@/components/app-shell";
import { CvUpload } from "@/components/cv-upload";
import { CvExtractButton } from "@/components/cv-extract-button";
import { CvDeleteButton } from "@/components/cv-delete-button";
import { createClient } from "@/lib/supabase/server";

export default async function MyCvPage() {
  const supabase = await createClient();
  const { data: resumes } = await supabase.from("resumes").select("id, file_name, size_bytes, created_at, is_current, parse_status, extracted_text").order("created_at", { ascending: false });
  const current = resumes?.find((resume) => resume.is_current);
  return <><PageHeading title="My CV" description="Manage your resumes and choose the source document for role-specific tailoring."/><div className="dashboard-columns"><div><section className="panel" style={{marginBottom:15}}><div className="panel-heading"><h2>Current CV</h2><ShieldCheck size={17} color="#248c6c"/></div>{current ? <><ResumeRow resume={current} current />{current.extracted_text && <details className="resume-text-review"><summary>Review extracted CV text</summary><pre>{current.extracted_text}</pre></details>}</> : <div className="empty-state">No CV uploaded yet. Upload one below to get started.</div>}</section><CvUpload/></div><section className="panel"><div className="panel-heading"><h2>My resumes</h2><span className="count-pill">{resumes?.length ?? 0}</span></div>{resumes?.length ? <div className="status-list">{resumes.map((resume) => <ResumeRow key={resume.id} resume={resume} current={resume.is_current}/>)}</div> : <div className="empty-state"><FileText size={19}/><br/>Your uploaded CVs will appear here.</div>}</section></div></>;
}

function ResumeRow({ resume, current }: { resume: { id: string; file_name: string; size_bytes: number; created_at: string; parse_status: string; extracted_text?: string | null }; current: boolean }) {
  return <div className="application-row"><div className="company-avatar"><FileText size={15}/></div><div className="row-info"><strong>{resume.file_name}</strong><span>Uploaded {new Date(resume.created_at).toLocaleDateString()} · {(resume.size_bytes / 1024 / 1024).toFixed(1)} MB · {resume.parse_status === "ready" ? "Text ready" : resume.parse_status === "failed" ? "Text extraction needs retry" : "Text extraction pending"}</span></div><div className="resume-row-actions"><span className={`status-badge${current ? " current-badge" : " previous-badge"}`}>{current ? "Current" : "Previous"}</span>{resume.parse_status !== "ready" && <CvExtractButton resumeId={resume.id}/>}<CvDeleteButton resumeId={resume.id} fileName={resume.file_name}/></div></div>;
}
