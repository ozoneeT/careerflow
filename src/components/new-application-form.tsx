"use client";

import { FormEvent, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

export function NewApplicationForm() {
  const router = useRouter(); const [error, setError] = useState(""); const [busy, setBusy] = useState(false);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setError("");
    const form = new FormData(event.currentTarget);
    try {
      const supabase = createClient();
      const { error: insertError } = await supabase.from("applications").insert({
        title: String(form.get("title")), company: String(form.get("company")),
        location: String(form.get("location") || "") || null,
        source_url: String(form.get("source_url") || "") || null,
        description: String(form.get("description") || "") || null,
        status: "saved",
      });
      if (insertError) throw insertError;
      router.push("/applications"); router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not save this application."); }
    finally { setBusy(false); }
  }
  return <form onSubmit={submit} className="placeholder-panel">
    {error && <p className="form-message" role="alert">{error}</p>}
    <div className="field"><label htmlFor="title">Job title</label><input id="title" name="title" placeholder="e.g. Product Designer" required maxLength={120}/></div>
    <div className="field"><label htmlFor="company">Company</label><input id="company" name="company" placeholder="e.g. Northstar Studio" required maxLength={120}/></div>
    <div className="field"><label htmlFor="location">Location <span style={{fontWeight:400,color:"#98a3b5"}}>Optional</span></label><input id="location" name="location" placeholder="City, remote, or hybrid" maxLength={120}/></div>
    <div className="field"><label htmlFor="source_url">Job link <span style={{fontWeight:400,color:"#98a3b5"}}>Optional</span></label><input id="source_url" name="source_url" type="url" placeholder="https://" maxLength={2000}/></div>
    <div className="field"><label htmlFor="description">Job description <span style={{fontWeight:400,color:"#98a3b5"}}>Optional for now</span></label><textarea id="description" name="description" placeholder="Paste the job description when you’re ready to analyze this role." rows={6}/></div>
    <button className="button button-primary button-small-main" type="submit" disabled={busy}>{busy ? "Saving…" : "Save application"}<ArrowRight size={16}/></button>
  </form>;
}
