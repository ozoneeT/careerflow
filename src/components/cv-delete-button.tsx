"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { Trash2 } from "lucide-react";

export function CvDeleteButton({ resumeId, fileName }: { resumeId: string; fileName: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  async function remove() {
    if (!window.confirm(`Delete “${fileName}” from My CV? This also removes its private uploaded file.`)) return;
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/resumes/${resumeId}/extract`, { method: "DELETE" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Could not delete this CV.");
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Could not delete this CV."); }
    finally { setBusy(false); }
  }
  return <span className="cv-delete-wrap"><button className="delete-row-button" type="button" onClick={remove} disabled={busy} aria-label={`Delete ${fileName}`} title="Delete CV"><Trash2 size={14}/>{busy ? "Deleting…" : "Delete"}</button>{error && <small role="alert">{error}</small>}</span>;
}
