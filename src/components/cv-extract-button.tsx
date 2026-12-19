"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function CvExtractButton({ resumeId }: { resumeId: string }) {
  const router = useRouter(); const [busy, setBusy] = useState(false); const [error, setError] = useState("");
  async function extract() {
    setBusy(true); setError("");
    try {
      const response = await fetch(`/api/resumes/${resumeId}/extract`, { method: "POST" });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Text extraction failed.");
      router.refresh();
    } catch (e) { setError(e instanceof Error ? e.message : "Text extraction failed."); }
    finally { setBusy(false); }
  }
  return <span className="extract-action"><button className="retry-extract" onClick={extract} disabled={busy}>{busy ? "Extracting…" : "Extract text"}</button>{error && <small role="alert">{error}</small>}</span>;
}
