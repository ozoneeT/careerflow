import { PageHeading } from "@/components/app-shell";
import { TailorWorkspace } from "@/components/tailor-workspace";
import { createClient } from "@/lib/supabase/server";

export default async function TailorPage() {
  const supabase = await createClient();
  const { data } = await supabase.from("resumes").select("id, file_name, parse_status").eq("parse_status", "ready").order("is_current", { ascending: false }).order("created_at", { ascending: false });
  return <><PageHeading title="Tailor for a role" description="Start with the opportunity you want. Careerflow will shape your materials around your real experience."/><TailorWorkspace resumes={data ?? []}/></>;
}
