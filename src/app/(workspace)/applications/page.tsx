import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, Plus } from "lucide-react";
import { CreateApplicationLink, PageHeading } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";

export default async function ApplicationsPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("applications").select("id, title, company, status, location, updated_at").order("updated_at", { ascending: false });
  const rows = data ?? [];
  return <><PageHeading title="Applications" description="Keep every role, detail, and next step in one place." action={<CreateApplicationLink />} />
    {rows.length ? <section className="status-list">{rows.map((item) => <Link href={`/applications/${item.id}`} className="application-row application-row-link" key={item.id}><div className="company-avatar">{item.company?.slice(0,1).toUpperCase() || "J"}</div><div className="row-info"><strong>{item.title}</strong><span>{item.company}{item.location ? ` · ${item.location}` : ""}</span></div><span className="status-badge">{item.status}</span><ArrowRight size={15} color="#9aa5b7"/></Link>)}</section> : <section className="placeholder-panel" style={{textAlign:"center",padding:"56px 24px"}}><span className="stat-icon" style={{margin:"0 auto 15px",width:44,height:44}}><BriefcaseBusiness size={20}/></span><h2>Your tracker starts here</h2><p>Add a role to keep its description, status, and follow-up dates together.</p><Link className="button button-primary button-small-main" href="/applications/new"><Plus size={16}/> Add your first application</Link></section>}
  </>;
}
