import { ResumeViewer } from "@/components/resume-viewer";
import { profile } from "@/data/portfolio";

export const metadata = {
  title: `Resume — ${profile.name} | The Ascent`,
  description: `Updated resume and credentials for ${profile.name} — Software Development Intern at Mastercard and B.Tech IT student at VIT Pune.`,
};

export default function ResumePage() {
  return <ResumeViewer />;
}
