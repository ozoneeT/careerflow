"use client";

import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { FormEvent, useState } from "react";
import { ArrowLeft, ArrowRight } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

type Props = { mode: "login" | "signup" };

export function AuthForm({ mode }: Props) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [message, setMessage] = useState("");
  const [success, setSuccess] = useState(false);
  const [busy, setBusy] = useState(false);
  const signup = mode === "signup";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage(""); setSuccess(false);
    try {
      const supabase = createClient();
      if (signup) {
        const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: `${window.location.origin}/careerflow/auth/callback` } });
        if (error) throw error;
        if (!data.session) { setSuccess(true); setMessage("Check your email to confirm your account, then come back here to sign in."); }
        else router.push("/tailor");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/tailor");
      }
      router.refresh();
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally { setBusy(false); }
  }

  return (
    <main className="auth-wrap">
      <aside className="auth-side">
        <Link href="/" className="wordmark" aria-label="Careerflow home"><Image src="/careerflow-logo.svg" alt="Careerflow" width={156} height={40} priority /></Link>
        <div className="auth-message"><h1>Your next chapter starts with a little more clarity.</h1><p>Bring your applications, role notes, and preparation together in one thoughtful workspace.</p></div>
        <div className="auth-side-foot">A calmer way to move through your job search.</div>
      </aside>
      <section className="auth-panel"><div className="auth-card">
        <Link className="back-home" href="/"><ArrowLeft size={15} /> Back to home</Link>
        <h2>{signup ? "Create your account" : "Welcome back"}</h2>
        <p className="auth-subtitle">{signup ? "Start organizing your job search." : "Sign in to continue to your workspace."}</p>
        {message && <p className={`form-message${success ? " success" : ""}`} role="status">{message}</p>}
        <form onSubmit={submit}>
          <div className="field"><label htmlFor="email">Email address</label><input id="email" type="email" autoComplete="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} required /></div>
          <div className="field"><label htmlFor="password">Password</label><input id="password" type="password" autoComplete={signup ? "new-password" : "current-password"} placeholder="At least 8 characters" value={password} onChange={(e) => setPassword(e.target.value)} minLength={8} required /></div>
          <button className="button button-primary auth-submit" type="submit" disabled={busy}>{busy ? "Please wait…" : signup ? "Create account" : "Sign in"}<ArrowRight size={17} /></button>
        </form>
        <p className="config-message">{signup ? "Your account and job-search data are private to you." : "Having trouble signing in? Check your email and password, then try again."}</p>
        <div className="auth-switch">{signup ? "Already have an account? " : "New to Careerflow? "}<Link href={signup ? "/login" : "/signup"}>{signup ? "Sign in" : "Create an account"}</Link></div>
      </div></section>
    </main>
  );
}
