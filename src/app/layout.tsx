import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Careerflow — Your job search, in motion",
  description: "Organize applications and prepare with confidence.",
  icons: { icon: "/careerflow-mark.svg", shortcut: "/careerflow-mark.svg" },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
