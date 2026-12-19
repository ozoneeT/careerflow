import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { NewApplicationForm } from "@/components/new-application-form";

export default function NewApplicationPage() {
  return <><Link href="/applications" className="back-home"><ArrowLeft size={15}/> Back to applications</Link><div style={{maxWidth:720}}><div className="page-heading"><div><div className="section-tag">NEW ROLE</div><h1 style={{marginTop:12}}>Add an application</h1><p>Save the basics now. You can add more details later.</p></div></div><NewApplicationForm/></div></>;
}
