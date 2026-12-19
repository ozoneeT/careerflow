"use client";

import { useState } from "react";
import { FileUp, FileText } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function CvUpload() {
  const [busy, setBusy] = useState(false); const [message, setMessage] = useState(""); const [ok, setOk] = useState(false);
  async function upload(file?: File) {
    if (!file) return;
    setMessage(""); setOk(false);
    if (!["application/pdf", "application/vnd.openxmlformats-officedocument.wordprocessingml.document"].includes(file.type)) { setMessage("Choose a PDF or DOCX file."); return; }
    if (file.size > 10 * 1024 * 1024) { setMessage("The file must be smaller than 10 MB."); return; }
    setBusy(true);
    try {
      const supabase = createClient();
      const { data: { user }, error: userError } = await supabase.auth.getUser();
      if (userError || !user) throw new Error("Please sign in again before uploading.");
      const path = `${user.id}/${crypto.randomUUID()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
      const { error: storageError } = await supabase.storage.from("resumes").upload(path, file, { upsert: false, contentType: file.type });
      if (storageError) throw storageError;
      const { error: rowError } = await supabase.from("resumes").insert({ file_name: file.name, object_path: path, mime_type: file.type, size_bytes: file.size });
      if (rowError) { await supabase.storage.from("resumes").remove([path]); throw rowError; }
      setOk(true); setMessage("CV uploaded securely. Text extraction and analysis are the next build step.");
    } catch (e) { setMessage(e instanceof Error ? e.message : "Could not upload this CV."); }
    finally { setBusy(false); }
  }
  return <section className="placeholder-panel">
    {message && <p className={`form-message${ok ? " success" : ""}`} role="status">{message}</p>}
    <label className="upload-drop" htmlFor="cv-file"><span className="upload-icon"><FileUp size={22}/></span><strong>{busy ? "Uploading your CV…" : "Choose a CV to upload"}</strong><span>PDF or DOCX · up to 10 MB</span><input id="cv-file" type="file" accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document" disabled={busy} onChange={(event) => upload(event.target.files?.[0])}/></label>
    <div className="privacy-note"><FileText size={16}/> Your CV is stored in private storage and linked to your account.</div>
  </section>;
}
