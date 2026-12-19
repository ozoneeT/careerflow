"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { BriefcaseBusiness, FileText, LayoutDashboard, LogOut, Settings, Sparkles, Plus, Bell, WandSparkles } from "lucide-react";
import { createClient } from "@/lib/supabase/client";

const nav = [
  { href: "/tailor", label: "Tailor for a role", icon: WandSparkles },
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/applications", label: "Applications", icon: BriefcaseBusiness },
  { href: "/my-cv", label: "My CV", icon: FileText },
  { href: "/settings", label: "Settings", icon: Settings },
];

export function AppShell({ email, children }: { email: string; children: React.ReactNode }) {
  const pathname = usePathname(); const router = useRouter();
  async function signOut() {
    const supabase = createClient(); await supabase.auth.signOut(); router.push("/"); router.refresh();
  }
  const initial = email.charAt(0).toUpperCase() || "U";

  return <div className="app-shell">
    <aside className="sidebar">
      <Link href="/tailor" className="wordmark" aria-label="Careerflow tailoring workspace"><Image src="/careerflow-logo.svg" alt="Careerflow" width={156} height={40} priority /></Link>
      <div className="side-label">Workspace</div>
      <nav className="side-nav" aria-label="Workspace navigation">
        {nav.map(({ href, label, icon: Icon }) => <Link key={href} href={href} className={pathname === href ? "active" : ""}><Icon size={17} />{label}</Link>)}
      </nav>
      <div className="sidebar-bottom"><div className="avatar">{initial}</div><div className="user-email"><strong>Your workspace</strong><span>{email}</span></div><button className="signout" aria-label="Sign out" onClick={signOut}><LogOut size={16} /></button></div>
    </aside>
    <main className="main-area">
      <header className="topbar"><div className="crumb">Workspace <span style={{padding:"0 6px",color:"#c2cada"}}>/</span> Careerflow</div><div className="top-actions"><button className="icon-button" aria-label="Notifications"><Bell size={16} /></button><div className="avatar">{initial}</div></div></header>
      {children}
    </main>
  </div>;
}

export function PageHeading({ title, description, action }: { title: string; description: string; action?: React.ReactNode }) {
  return <div className="page-heading"><div><div className="section-tag"><Sparkles size={13} /> YOUR JOB SEARCH</div><h1 style={{marginTop:12}}>{title}</h1><p>{description}</p></div>{action}</div>;
}

export function CreateApplicationLink() {
  return <Link href="/applications/new" className="button button-primary button-small-main"><Plus size={16} /> Add application</Link>;
}
