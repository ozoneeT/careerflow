import Link from "next/link";
import { ArrowRight, BriefcaseBusiness, CalendarClock, CircleCheck, FileText, Plus } from "lucide-react";
import { CreateApplicationLink, PageHeading } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";

const columns = ["Saved", "Preparing", "Applied", "Interviewing"];

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: applications } = await supabase.from("applications").select("id, title, company, status, location, follow_up_at").order("updated_at", { ascending: false }).limit(50);
  const rows = applications ?? [];
  const followups = rows.filter((item) => item.follow_up_at).slice(0, 3);
  return <>
    <PageHeading title="At a glance" description="A clear view of what’s moving in your job search." action={<CreateApplicationLink />} />
    <section className="stats-grid">
      <Stat label="All applications" value={rows.length} icon={<BriefcaseBusiness size={16} />} foot="Roles in your workspace" />
      <Stat label="In progress" value={rows.filter((x) => ["preparing", "applied", "interviewing"].includes(x.status)).length} icon={<CircleCheck size={16} />} foot="Preparing through interviews" />
      <Stat label="Follow-ups" value={followups.length} icon={<CalendarClock size={16} />} foot="Dates you’ve scheduled" />
      <Stat label="CVs" value="—" icon={<FileText size={16} />} foot="Your current profile document" />
    </section>
    <div className="panel" style={{marginBottom:16}}>
      <div className="panel-heading"><h2>Application board</h2><Link href="/applications">View all <ArrowRight size={13} style={{verticalAlign:"middle",marginLeft:3}} /></Link></div>
      <div className="board">{columns.map((status) => {
        const items = rows.filter((item) => item.status === status.toLowerCase());
        return <section className="board-column" key={status}><div className="column-title">{status}<span className="count-pill">{items.length}</span></div>
          {items.length ? items.map((item) => <article key={item.id} className="application-card"><div className="company-row"><span className="company-avatar">{item.company?.slice(0,1).toUpperCase() || "J"}</span><span className="company-name">{item.company}</span></div><div className="job-title">{item.title}</div><div className="job-meta">{item.location || "Location not set"}</div><div className="card-bottom"><span className="followup">{item.follow_up_at ? `Follow up ${new Date(item.follow_up_at).toLocaleDateString()}` : "No follow-up set"}</span></div></article>) : <div className="empty-state">Nothing here yet</div>}
        </section>;
      })}</div>
    </div>
    <div className="dashboard-columns"><section className="panel"><div className="panel-heading"><h2>Recent applications</h2><Link href="/applications">Open tracker <ArrowRight size={13} style={{verticalAlign:"middle",marginLeft:3}} /></Link></div>
      {rows.length ? <div className="status-list">{rows.slice(0,4).map((item) => <div className="application-row" key={item.id}><div className="company-avatar">{item.company?.slice(0,1).toUpperCase() || "J"}</div><div className="row-info"><strong>{item.title}</strong><span>{item.company}{item.location ? ` · ${item.location}` : ""}</span></div><span className="status-badge">{item.status}</span></div>)}</div> : <div className="empty-state">Your roles will appear here once you add an application.<br/><Link href="/applications/new" style={{color:"var(--blue)",fontWeight:700}}>Add your first role <ArrowRight size={13} style={{verticalAlign:"middle"}} /></Link></div>}
    </section><section className="panel"><div className="panel-heading"><h2>Next follow-ups</h2><CalendarClock size={16} color="#8090ad" /></div>{followups.length ? <div className="activity-list">{followups.map((item) => <div className="activity-item" key={item.id}><div className="activity-icon"><CalendarClock size={15}/></div><div className="activity-copy"><strong>{item.company}</strong><br/>{item.title}<time>{item.follow_up_at}</time></div></div>)}</div> : <div className="empty-state">Schedule a follow-up on an application to see it here.</div>}</section></div>
  </>;
}

function Stat({ label, value, icon, foot }: { label: string; value: string | number; icon: React.ReactNode; foot: string }) {
  return <article className="stat-card"><div className="stat-top"><span>{label}</span><span className="stat-icon">{icon}</span></div><div className="stat-value">{value}</div><div className="stat-foot">{foot}</div></article>;
}
