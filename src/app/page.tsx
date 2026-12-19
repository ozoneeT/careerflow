import Link from "next/link";
import Image from "next/image";
import { ArrowRight, Sparkles } from "lucide-react";

export default function HomePage() {
  return (
    <main className="landing">
      <header className="public-header">
        <Link href="/" className="wordmark" aria-label="Careerflow home"><Image src="/careerflow-logo.svg" alt="Careerflow" width={156} height={40} priority /></Link>
        <nav className="public-nav" aria-label="Account">
          <Link href="/login" className="text-link">Sign in</Link>
          <Link href="/signup" className="button button-primary button-small">Create account <ArrowRight size={16} /></Link>
        </nav>
      </header>
      <section className="welcome-hero">
        <div className="eyebrow"><span className="status-dot" /> YOUR JOB SEARCH, IN MOTION</div>
        <h1>Make your next move<br /><span>feel more manageable.</span></h1>
        <p>Tailor your resume and cover letter to each role using your real experience, then keep every application organized.</p>
        <div className="hero-actions">
          <Link href="/signup" className="button button-primary">Get started <ArrowRight size={18} /></Link>
          <Link href="/login" className="button button-secondary">I already have an account</Link>
        </div>
        <div className="welcome-note"><span className="note-icon"><Sparkles size={17} /></span><span>Built for your real experience. Your applications stay yours.</span></div>
      </section>
      <footer className="landing-footer"><span className="wordmark footer-brand"><Image src="/careerflow-logo.svg" alt="Careerflow" width={126} height={32} /></span><span>A thoughtful home for your job search.</span></footer>
    </main>
  );
}
