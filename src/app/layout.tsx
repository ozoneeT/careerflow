import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Careerflow — Your job search, in motion",
  description: "Organize applications and prepare with confidence.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
