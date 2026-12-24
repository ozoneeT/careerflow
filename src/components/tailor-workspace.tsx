"use client";

import Link from "next/link";
import { FormEvent, useEffect, useState } from "react";
import { ArrowRight, Check, Copy, Download, FileText, Save, Sparkles, WandSparkles } from "lucide-react";

type ResumeOption = { id: string; file_name: string; parse_status: string };
export type Requirement = { requirement: string; importance: "essential" | "preferred"; fit: "strong" | "partial" | "gap"; evidence: string; suggestion: string };
export type Result = { summary: string; requirements: Requirement[]; tailoredResume: string; coverLetter: string; supportingEvidence: string[] };
type Generated = { applicationId: string; result: Result; pageTarget?: number };

export function TailorWorkspace({ resumes }: { resumes: ResumeOption[] }) {
  const [generated, setGenerated] = useState<Generated | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [savedApplicationId, setSavedApplicationId] = useState("");
  const [progressStep, setProgressStep] = useState(0);

  useEffect(() => {
    if (!busy) return;
    const timer = window.setInterval(() => setProgressStep((step) => Math.min(step + 1, 3)), 4500);
    return () => window.clearInterval(timer);
  }, [busy]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError(""); setSavedApplicationId(""); setProgressStep(0); setGenerated(null);
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/careerflow/api/tailor", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
        title: form.get("title"), company: form.get("company"), jobDescription: form.get("jobDescription"), resumeId: form.get("resumeId"), pageTarget: form.get("pageTarget"), consent: form.get("consent") === "on",
      }) });
      const data = await response.json();
      if (!response.ok) {
        setSavedApplicationId(typeof data.applicationId === "string" ? data.applicationId : "");
        throw new Error(data.error || "Could not prepare this application.");
      }
      setGenerated(data as Generated);
    } catch (e) { setError(e instanceof Error ? e.message : "Could not prepare this application."); }
    finally { setBusy(false); }
  }

  if (!resumes.length) return <section className="placeholder-panel tailor-empty"><span className="stat-icon" style={{margin:"0 auto 14px",width:46,height:46}}><FileText size={20}/></span><h2>Upload a CV to get started</h2><p>Careerflow needs readable CV text before it can compare your experience with a role and prepare tailored drafts.</p><Link href="/my-cv" className="button button-primary button-small-main">Go to My CV <ArrowRight size={15}/></Link></section>;

  return <div className="tailor-layout">
    <section className="panel tailor-form-panel">
      <div className="tailor-form-title"><span className="tailor-icon"><WandSparkles size={18}/></span><div><h2>Start with a job description</h2><p>We’ll compare it with your CV and prepare role-specific drafts.</p></div></div>
      {error && <p className="form-message" role="alert">{error}</p>}
      <form onSubmit={submit}>
        <div className="field"><label htmlFor="resumeId">Base CV</label><select id="resumeId" name="resumeId" required defaultValue={resumes[0].id} className="form-select">{resumes.map((resume) => <option key={resume.id} value={resume.id}>{resume.file_name}</option>)}</select></div>
        <div className="form-row"><div className="field"><label htmlFor="title">Job title</label><input id="title" name="title" placeholder="e.g. Product Designer" maxLength={160} required/></div><div className="field"><label htmlFor="company">Company</label><input id="company" name="company" placeholder="e.g. Northstar Studio" maxLength={160} required/></div></div>
        <div className="field"><label htmlFor="pageTarget">Resume length</label><select id="pageTarget" name="pageTarget" className="form-select" defaultValue="2"><option value="1">Aim for 1 page</option><option value="2">Aim for 2 pages</option><option value="3">Aim for 3 pages</option></select><small className="field-hint">Careerflow will prioritize the most relevant experience for this length.</small></div>
        <div className="field"><label htmlFor="jobDescription">Job description</label><textarea id="jobDescription" name="jobDescription" placeholder="Paste the full job description here…" rows={10} maxLength={30000} required/></div>
        <label className="consent-row"><input type="checkbox" name="consent" required/><span>I understand the selected CV text and job description will be sent to OpenAI to prepare these drafts.</span></label>
        <button className="button button-primary tailor-submit" type="submit" disabled={busy}>{busy ? <><span className="button-spinner"/> Careerflow is working…</> : <>Tailor my application <ArrowRight size={17}/></>}</button>
        <p className="grounding-note"><Sparkles size={14}/> Your drafts use your CV as their source. Gaps stay visible; experience is never invented.</p>
      </form>
    </section>
    {generated ? <TailoringEditor key={generated.applicationId} applicationId={generated.applicationId} initial={generated.result} initialPageTarget={generated.pageTarget}/> : busy ? <TailoringProgress step={progressStep}/> : error ? <aside className="tailor-side panel tailor-error-panel"><span className="tailor-icon"><FileText size={18}/></span><h2>We hit a snag while saving</h2><p>{error}</p>{savedApplicationId && <Link href={`/applications/${savedApplicationId}`} className="subtle-link">Open the saved role <ArrowRight size={14}/></Link>}<small>Your CV and job details are still here. You can fix the issue and try again.</small></aside> : <aside className="tailor-side panel"><div className="tailor-side-art"><div className="orbit orbit-one"/><div className="orbit orbit-two"/><span className="orbit-node node-one"/><span className="orbit-node node-two"/><span className="orbit-node node-three"/><span className="orbit-center"><WandSparkles size={25}/></span></div><h2>One role, thoughtfully prepared.</h2><p>See where your experience connects, make gaps clear, and shape a resume and cover letter for this opportunity.</p><div className="tailor-step"><span>01</span><div><strong>Compare evidence</strong><small>Requirements matched to CV details</small></div></div><div className="tailor-step"><span>02</span><div><strong>Shape your materials</strong><small>Editable role-specific drafts</small></div></div></aside>}
  </div>;
}

const tailoringStages = ["Reading your CV", "Matching experience to role requirements", "Preparing your tailored resume", "Drafting your cover letter"];

function TailoringProgress({ step }: { step: number }) {
  return <aside className="tailoring-progress-card panel" role="status" aria-live="polite">
    <div className="scan-preview" aria-hidden="true"><div className="scan-paper"><span/><span/><span/><span/><span/><span/></div><div className="scan-light"/><span className="scan-sparkle sparkle-one">✦</span><span className="scan-sparkle sparkle-two">✦</span></div>
    <div className="section-tag"><span className="thinking-dots"><i/><i/><i/></span> CAREERFLOW AI</div>
    <h2>{tailoringStages[step]}<span className="ellipsis-animate">…</span></h2>
    <p>We’re comparing the job description with your CV and preparing drafts based on your experience.</p>
    <div className="progress-stage-list">{tailoringStages.map((label, index) => <div key={label} className={`progress-stage${index < step ? " done" : index === step ? " current" : ""}`}><span className="progress-stage-icon">{index < step ? <Check size={12}/> : index === step ? <span/> : <i/>}</span>{label}</div>)}</div>
    <small>This can take a little while. Keep this page open while we finish.</small>
  </aside>;
}

export function TailoringEditor({ applicationId, initial, initialPageTarget = 2 }: { applicationId: string; initial: Result; initialPageTarget?: number }) {
  const [tab, setTab] = useState<"fit" | "resume" | "letter">("fit");
  const [resumeDraft, setResumeDraft] = useState(initial.tailoredResume);
  const [coverLetter, setCoverLetter] = useState(initial.coverLetter);
  const [pageTarget, setPageTarget] = useState(initialPageTarget);
  const [status, setStatus] = useState(""); const [saving, setSaving] = useState(false);
  const strong = initial.requirements.filter((item) => item.fit === "strong").length;
  const partial = initial.requirements.filter((item) => item.fit === "partial").length;
  const gaps = initial.requirements.filter((item) => item.fit === "gap").length;

  async function save() {
    setSaving(true); setStatus("");
    try {
      const response = await fetch(`/api/tailor/${applicationId}`, { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify({ tailoredResume: resumeDraft, coverLetter }) });
      const data = await response.json(); if (!response.ok) throw new Error(data.error || "Could not save edits.");
      setStatus("Your edits are saved.");
    } catch (e) { setStatus(e instanceof Error ? e.message : "Could not save edits."); }
    finally { setSaving(false); }
  }

  async function copy(text: string) {
    try { await navigator.clipboard.writeText(text); setStatus("Copied to clipboard."); }
    catch { setStatus("Clipboard access is unavailable in this browser."); }
  }

  return <section className="panel tailor-results">
    <div className="results-heading"><div><div className="section-tag"><Check size={13}/> DRAFTS READY</div><h2>Role fit & tailored drafts</h2><p>{initial.summary}</p></div><Link href={`/applications/${applicationId}`} className="subtle-link">Saved role <ArrowRight size={14}/></Link></div>
    <div className="fit-summary"><span className="fit-count strong-count"><b>{strong}</b> supported</span><span className="fit-count partial-count"><b>{partial}</b> partial</span><span className="fit-count gap-count"><b>{gaps}</b> gaps</span></div>
    <div className="result-tabs" role="tablist" aria-label="Tailoring results"><button className={tab === "fit" ? "selected" : ""} onClick={() => setTab("fit")}>Role fit</button><button className={tab === "resume" ? "selected" : ""} onClick={() => setTab("resume")}>Tailored resume</button><button className={tab === "letter" ? "selected" : ""} onClick={() => setTab("letter")}>Cover letter</button></div>
    {tab === "fit" && <div className="requirement-list">{initial.requirements.map((item, index) => <article className="requirement-card" key={`${item.requirement}-${index}`}><div className="requirement-top"><strong>{item.requirement}</strong><span className={`fit-pill ${item.fit}`}>{item.fit === "strong" ? "Supported" : item.fit === "partial" ? "Partial evidence" : "Gap"}</span></div><p><b>CV evidence:</b> {item.evidence || "No supporting evidence found."}</p><p><b>Suggestion:</b> {item.suggestion}</p></article>)}</div>}
    {tab === "resume" && <DraftEditor label="Tailored resume draft" value={resumeDraft} onChange={setResumeDraft} onCopy={() => copy(resumeDraft)} pageTarget={pageTarget} onPageTargetChange={setPageTarget} onDownload={() => downloadPdf(resumeDraft, "David's Resume", pageTarget, setStatus)}/>}
    {tab === "letter" && <DraftEditor label="Cover letter draft" value={coverLetter} onChange={setCoverLetter} onCopy={() => copy(coverLetter)} onDownload={() => downloadPdf(coverLetter, "Cover letter", 0, setStatus)}/>}
    <div className="result-actions"><span className="save-status" role="status">{status}</span><button className="button button-primary button-small-main" onClick={save} disabled={saving}><Save size={15}/>{saving ? "Saving…" : "Save edits"}</button></div>
  </section>;
}

function downloadPdf(value: string, title: string, pageTarget: number, setStatus: (message: string) => void) {
  const printWindow = window.open("", "_blank", "width=900,height=750");
  if (!printWindow) { setStatus("Allow pop-ups for Careerflow, then try Download PDF again."); return; }
  const safeTitle = escapeHtml(title);
  const lines = value.split(/\r?\n/);
  const firstNonEmptyLine = lines.findIndex((candidate) => candidate.trim());
  const content = lines.map((raw, index) => {
    const line = raw.trim();
    if (!line) return '<div class="space"></div>';
    const escaped = escapeHtml(line);
    if (index === firstNonEmptyLine && line.length < 90) return `<h1>${escaped}</h1>`;
    if (/^[A-Z][A-Z0-9 &/(),.'’\-:]{2,69}$/.test(line)) return `<h2>${escaped}</h2>`;
    if (/^[•*-]\s+/.test(line)) return `<p class="bullet">${escaped.replace(/^[•*-]\s+/, "")}</p>`;
    return `<p>${escaped}</p>`;
  }).join("\n");
  printWindow.document.open();
  printWindow.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${safeTitle}</title><style>
    @page{size:A4;margin:0}*{box-sizing:border-box}body{margin:0;padding:18mm;color:#1d2940;font:10.5pt/1.55 Arial,Helvetica,sans-serif}h1{font-size:19pt;line-height:1.2;margin:0 0 8pt;color:#18243a}h2{font-size:11pt;margin:18pt 0 6pt;padding-bottom:3pt;border-bottom:1px solid #dce3ee;color:#3158b8;break-after:avoid}p{white-space:pre-wrap;margin:0 0 5pt;orphans:3;widows:3}.bullet{padding-left:14pt;position:relative}.bullet:before{content:'•';position:absolute;left:3pt;color:#536fbb}.space{height:7pt}footer{margin-top:24pt;padding-top:7pt;border-top:1px solid #e2e7ef;color:#8792a6;font-size:8pt}@media screen{body{max-width:760px;margin:35px auto;padding:48px;background:#fff;box-shadow:0 5px 35px #15264a1a}}
    </style></head><body>${content}<footer>Prepared with Careerflow · Review all details before submitting.</footer><script>window.addEventListener('load',()=>setTimeout(()=>{const target=${pageTarget};if(target){const usable=986;const scale=Math.min(1,(usable*target)/document.body.scrollHeight);document.body.style.zoom=String(scale);}window.print();},250));</script></body></html>`);
  printWindow.document.close();
  setStatus("Print dialog opened. Choose Save as PDF to download your document.");
}

function escapeHtml(value: string) {
  const replacements: Record<string, string> = { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" };
  return value.replace(/[&<>"']/g, (character) => replacements[character] ?? character);
}

function DraftEditor({ label, value, onChange, onCopy, onDownload, pageTarget, onPageTargetChange }: { label: string; value: string; onChange: (value: string) => void; onCopy: () => void; onDownload: () => void; pageTarget?: number; onPageTargetChange?: (value: number) => void }) {
  return <div className="draft-editor"><div className="draft-label"><strong>{label}</strong><div className="draft-actions">{pageTarget && onPageTargetChange && <label className="pdf-page-target">PDF pages <select value={pageTarget} onChange={(event) => onPageTargetChange(Number(event.target.value))}><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option></select></label>}<button className="copy-button" onClick={onDownload}><Download size={14}/> Download PDF</button><button className="copy-button" onClick={onCopy}><Copy size={14}/> Copy</button></div></div><textarea aria-label={label} value={value} onChange={(event) => onChange(event.target.value)} rows={20}/></div>;
}
