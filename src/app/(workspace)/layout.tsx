import { redirect } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { Sparkles } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";

export default async function WorkspaceLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  if (!process.env.NEXT_PUBLIC_SUPABASE_URL || !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY) {
    return <main className="landing"><header className="public-header"><Link href="/" className="wordmark" aria-label="Careerflow home"><Image src="/careerflow-logo.svg" alt="Careerflow" width={156} height={40} priority /></Link></header><section className="setup-card"><div className="section-tag"><Sparkles size={13} /> ONE-TIME SETUP</div><h1>Connect your workspace</h1><p>Careerflow is ready for your Supabase project. Add the project URL and publishable key to <code>.env.local</code>, then restart the app to enable sign-in and your private workspace.</p><p>Use the sample environment file as a guide: <code>.env.example</code></p><Link href="/login" className="button button-secondary">Back to sign in</Link></section></main>;
  }
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/login");
  return <AppShell email={user.email ?? "Signed-in user"}>{children}</AppShell>;
}
