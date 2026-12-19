"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { FileUp, FileText } from "lucide-react";
import * as tus from "tus-js-client";
import { createClient } from "@/lib/supabase/client";

export function CvUpload() {
  const router = useRouter();
  const [step, setStep] = useState<"idle" | "uploading" | "extracting">("idle"); const [progress, setProgress] = useState(0); const [message, setMessage] = useState(""); const [ok, setOk] = useState(false);
  const busy = step !== "idle";
  async function upload(file?: File) {
    if (!file) return;
    setMessage(""); setOk(false);
    if (!["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type)) { setMessage("Choose a PDF or DOCX file."); return; }
    if (file.size > 10 * 1024 * 1024) { setMessage("The file must be smaller than 10 MB."); return; }
    setStep("uploading"); setProgress(0);
    try {
      const supabase = createClient();
      const { data: { session }, error: sessionError } = await supabase.auth.getSession();
      if (sessionError || !session?.user) throw new Error("Please sign in again before uploading.");
      const user = session.user;
      const path = `${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const projectUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
      const publishableKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
      if (!projectUrl || !publishableKey) throw new Error("Supabase is not configured yet.");
      const projectId = new URL(projectUrl).hostname.split(".")[0];
      await new Promise<void>((resolve, reject) => {
        const upload = new tus.Upload(file, {
          endpoint: `https://${projectId}.storage.supabase.co/storage/v1/upload/resumable`,
          headers: { authorization: `Bearer ${session.access_token}`, apikey: publishableKey, "x-upsert": "false" },
          metadata: { bucketName: "resumes", objectName: path, contentType: file.type, cacheControl: "3600" },
          chunkSize: 6 * 1024 * 1024,
          removeFingerprintOnSuccess: true,
          onError: reject,
          onProgress: (uploaded, total) => setProgress(Math.round((uploaded / total) * 100)),
          onSuccess: () => resolve(),
        });
        upload.start();
      });
      const { data: savedResume, error: rowError } = await supabase.from("resumes").insert({ file_name: file.name, object_path: path, mime_type: file.type, size_bytes: file.size }).select("id").single();
      if (rowError || !savedResume) { await supabase.storage.from("resumes").remove([path]); throw rowError ?? new Error("Could not save the CV record."); }
      const { error: previousResumeError } = await supabase.from("resumes").update({ is_current: false }).eq("is_current", true).neq("id", savedResume.id);
      if (previousResumeError) { await supabase.from("resumes").delete().eq("id", savedResume.id); await supabase.storage.from("resumes").remove([path]); throw previousResumeError; }
      setProgress(100); setStep("extracting"); setMessage("Upload complete. Extracting your CV text…");
      const extractionResponse = await fetch(`/api/resumes/${savedResume.id}/extract`, { method: "POST" });
      const extraction = await extractionResponse.json();
      if (!extractionResponse.ok) throw new Error(`Your CV is saved, but text extraction needs attention: ${extraction.error}`);
      setOk(true); setMessage("CV uploaded and text extracted. It’s ready for role tailoring.");
      router.refresh();
    } catch (e) { setMessage(e instanceof Error ? e.message : "Could not upload this CV."); }
    finally { setStep("idle"); router.refresh(); }
  }
  return <section className="placeholder-panel">
    {message && <p className={`form-message${ok ? " success" : ""}`} role="status">{message}</p>}
    <label className="upload-drop" htmlFor="cv-file"><span className="upload-icon"><FileUp size={22}/></span><strong>{step === "uploading" ? `Uploading your CV… ${progress}%` : step === "extracting" ? "Extracting your CV text…" : "Choose a CV to upload"}</strong><span>PDF or DOCX · up to 10 MB</span><input id="cv-file" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={busy} onChange={(event) => upload(event.target.files?.[0])}/></label>
    {step === "uploading" && <div className="upload-progress-wrap"><div className="upload-progress-label"><span>Uploading securely</span><span>{progress}%</span></div><div className="upload-progress" role="progressbar" aria-label="CV upload progress" aria-valuemin={0} aria-valuemax={100} aria-valuenow={progress}><span style={{width:`${progress}%`}}/></div></div>}
    {step === "extracting" && <div className="extracting-note" role="status"><span className="loading-dot"/> Extracting text from your CV…</div>}
    <div className="privacy-note"><FileText size={16}/> Your CV is stored in private storage and linked to your account.</div>
  </section>;
}
