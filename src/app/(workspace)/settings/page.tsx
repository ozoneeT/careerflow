import { PageHeading } from "@/components/app-shell";
import { createClient } from "@/lib/supabase/server";

export default async function SettingsPage() {
  const supabase = await createClient(); const { data: { user } } = await supabase.auth.getUser();
  return <><PageHeading title="Settings" description="Manage the account you use for your job search."/><section className="panel" style={{maxWidth:680}}><div className="panel-heading"><h2>Account</h2></div><div className="field"><label htmlFor="account-email">Email address</label><input id="account-email" value={user?.email ?? ""} readOnly /></div><p style={{fontSize:12,color:"var(--muted)",lineHeight:1.6}}>Your sign-in uses email and password. Use the sign-out icon beside your account in the left navigation when you’re finished.</p></section></>;
}
