import { Newsreader, IBM_Plex_Sans, IBM_Plex_Mono } from "next/font/google";
import "./globals.css";
import { profile } from "@/data/portfolio";

const newsreader = Newsreader({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-newsreader",
  display: "swap",
});

const plexSans = IBM_Plex_Sans({
  subsets: ["latin"],
  variable: "--font-plex-sans",
  display: "swap",
});

const plexMono = IBM_Plex_Mono({
  subsets: ["latin"],
  weight: ["400", "500"],
  variable: "--font-plex-mono",
  display: "swap",
});

export const metadata = {
  title: `${profile.name} — The Ascent | Software Engineer`,
  description:
    "Interactive 3D mountain portfolio of Satyam Mhetre — Backend Engineering, Cloud Systems, and Applied AI. Software Development Intern at Mastercard and B.Tech IT student at VIT Pune.",
  authors: [{ name: profile.name }],
};

export default function RootLayout({ children }) {
  return (
    <html
      lang="en"
      className={`${newsreader.variable} ${plexSans.variable} ${plexMono.variable}`}
    >
      <body className="font-sans bg-[var(--alpine-void)] text-[var(--alpine-snow)] antialiased">
        <a href="#stage-content" className="skip-link">
          Skip to content
        </a>
        {children}
      </body>
    </html>
  );
}
