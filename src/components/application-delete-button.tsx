"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";

export function ApplicationDeleteButton({ applicationId, title }: { applicationId: string; title: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    if (!window.confirm(`Delete “${title}” and its role analysis, tailored resume, and cover letter drafts? This cannot be undone.`)) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/tailor/${applicationId}`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete this application.");
      router.push("/applications");
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not delete this application."); setBusy(false); }
  }
  return <span className="application-delete-wrap"><button className="button button-small-main delete-application-button" type="button" onClick={remove} disabled={busy}><Trash2 size={14}/>{busy ? "Deleting…" : "Delete application & drafts"}</button>{error && <small role="alert">{error}</small>}</span>;
}
