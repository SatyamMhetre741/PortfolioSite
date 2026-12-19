"use client";

import { useState } from "react";
import Link from "next/link";
import {
  profile,
  experience,
  featuredProjects,
  skillGroups,
  achievements,
  socialLinks,
} from "@/data/portfolio";
import { RidgeMark } from "./ridge-mark";

export function ResumeViewer() {
  const [viewMode, setViewMode] = useState("pdf");
  const githubLink = socialLinks.find((l) => l.id === "github");
  const linkedinLink = socialLinks.find((l) => l.id === "linkedin");
  const leetcodeLink = socialLinks.find((l) => l.id === "leetcode");
  const codeforcesLink = socialLinks.find((l) => l.id === "codeforces");
  const job = experience[0];
  const projectList = featuredProjects;

  return (
    <div className="min-h-screen bg-[var(--alpine-void)] text-[var(--alpine-snow)]">
      {/* Header bar */}
      <header className="no-print sticky top-0 z-30 h-[66px] px-5 sm:px-8 lg:px-12 border-b border-[var(--rule-alpine)] bg-[rgba(29,24,56,0.92)] backdrop-blur-md flex items-center justify-between gap-4">
        <Link
          href="/"
          className="inline-flex items-center gap-2.5 text-[var(--alpine-snow)] hover:text-[var(--summit-amber-soft)] transition-colors"
        >
          <RidgeMark className="w-6 h-[18px]" />
          <span className="font-mono text-[11px] uppercase tracking-[0.14em]">
            ← Return to Mountain
          </span>
        </Link>

        <div className="flex items-center gap-2.5">
          <a
            href={profile.resume.pdfPath}
            download={profile.resume.downloadFilename}
            className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--summit-amber)] text-[var(--alpine-void)] font-mono text-[11px] font-medium uppercase tracking-[0.12em] hover:bg-[var(--summit-amber-soft)] transition-colors"
          >
            <span>Download PDF</span>
          </a>
          <button
            type="button"
            onClick={() => window.print()}
            className="hidden sm:inline-flex items-center gap-2 px-3.5 py-2 border border-[var(--rule-alpine-strong)] text-[var(--alpine-snow)] font-mono text-[11px] uppercase tracking-[0.12em] hover:border-[var(--alpine-snow)] transition-colors cursor-pointer"
          >
            <span>Print</span>
          </button>
        </div>
      </header>

      <main id="stage-content" className="max-w-5xl mx-auto px-5 sm:px-8 py-10 sm:py-14">
        <div className="no-print flex flex-col sm:flex-row sm:items-end justify-between gap-4 pb-6 border-b border-[var(--rule-alpine)] mb-8">
          <div>
            <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)] mb-2">
              Expedition Record · Updated 2026
            </p>
            <h1 className="font-display text-[clamp(2rem,4vw,3rem)] leading-[1.06] font-normal">
              Resume
            </h1>
          </div>

          <div role="tablist" aria-label="Resume view mode" className="flex items-center gap-6">
            {[
              { id: "pdf", label: "Original PDF" },
              { id: "dossier", label: "Formatted Record" },
            ].map((tab) => {
              const active = viewMode === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => setViewMode(tab.id)}
                  className={`relative pb-2 font-mono text-[11px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                    active
                      ? "text-[var(--alpine-snow)]"
                      : "text-[var(--alpine-dim)] hover:text-[var(--alpine-snow)]"
                  }`}
                >
                  {tab.label}
                  {active && (
                    <span
                      aria-hidden="true"
                      className="absolute left-0 right-0 bottom-0 h-[2px] bg-[var(--summit-amber)]"
                    />
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {viewMode === "pdf" ? (
          <div className="border border-[var(--rule-alpine-strong)] bg-[var(--alpine-deep)] p-2 sm:p-4">
            <object
              data={profile.resume.pdfPath}
              type="application/pdf"
              aria-label={`${profile.name} resume PDF`}
              className="w-full h-[78vh] min-h-[560px] bg-white"
            >
              <div className="py-16 px-6 text-center space-y-4">
                <p className="font-display text-[22px]">
                  Your browser couldn&apos;t embed the PDF inline.
                </p>
                <a
                  href={profile.resume.pdfPath}
                  download={profile.resume.downloadFilename}
                  className="inline-flex items-center gap-2 px-5 py-3 bg-[var(--summit-amber)] text-[var(--alpine-void)] font-mono text-[11.5px] font-medium uppercase tracking-[0.12em]"
                >
                  Download Satyam-Mhetre-VIT.pdf
                </a>
              </div>
            </object>
          </div>
        ) : (
          <article className="print-sheet border border-[var(--rule-alpine-strong)] bg-[var(--alpine-deep)] p-6 sm:p-10 space-y-8">
            {/* Header */}
            <header className="pb-6 border-b border-[var(--rule-alpine)] flex flex-col sm:flex-row sm:items-end justify-between gap-4">
              <div>
                <h2 className="font-display text-[34px] leading-tight font-normal">
                  {profile.name}
                </h2>
                <p className="mt-1 text-[14.5px] text-[var(--alpine-mist)]">
                  {profile.tagline}
                </p>
              </div>
              <div className="font-mono text-[11.5px] leading-[1.7] text-[var(--alpine-muted)] sm:text-right">
                <div>{profile.phone}</div>
                <div>
                  <a
                    href={`mailto:${profile.email}`}
                    className="text-[var(--alpine-snow)] underline underline-offset-4"
                  >
                    {profile.email}
                  </a>
                </div>
                <div className="flex sm:justify-end flex-wrap gap-x-4 gap-y-1 mt-1">
                  {linkedinLink && (
                    <a
                      href={linkedinLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--summit-amber-soft)] underline underline-offset-4"
                    >
                      LinkedIn
                    </a>
                  )}
                  {githubLink && (
                    <a
                      href={githubLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--summit-amber-soft)] underline underline-offset-4"
                    >
                      GitHub
                    </a>
                  )}
                  {leetcodeLink && (
                    <a
                      href={leetcodeLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--summit-amber-soft)] underline underline-offset-4"
                    >
                      LeetCode
                    </a>
                  )}
                  {codeforcesLink && (
                    <a
                      href={codeforcesLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:text-[var(--summit-amber-soft)] underline underline-offset-4"
                    >
                      Codeforces
                    </a>
                  )}
                </div>
              </div>
            </header>

            {/* Education */}
            <section>
              <h3 className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)] mb-3">
                Education
              </h3>
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1">
                <div>
                  <p className="text-[16px] font-medium">{profile.institution}</p>
                  <p className="text-[14px] text-[var(--alpine-muted)]">
                    {profile.degree} · CGPA: {profile.cgpa}
                  </p>
                </div>
                <p className="font-mono text-[11px] text-[var(--alpine-muted)] sm:text-right">
                  {profile.location} · {profile.period}
                </p>
              </div>
            </section>

            {/* Technical Skills */}
            <section>
              <h3 className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)] mb-3">
                Technical Skills
              </h3>
              <dl className="space-y-2 text-[14px]">
                {skillGroups.map((g) => (
                  <div key={g.category} className="grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4">
                    <dt className="sm:col-span-3 font-medium text-[var(--alpine-snow)]">
                      {g.category}
                    </dt>
                    <dd className="sm:col-span-9 text-[var(--alpine-muted)]">
                      {g.items.join(", ")}
                    </dd>
                  </div>
                ))}
              </dl>
            </section>

            {/* Experience */}
            <section>
              <h3 className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)] mb-3">
                Work Experience
              </h3>
              <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-1 mb-3">
                <p className="text-[16px] font-medium">
                  {job.role} — {job.company}, {job.location}
                </p>
                <p className="font-mono text-[11px] text-[var(--alpine-muted)]">
                  {job.period}
                </p>
              </div>
              <ul className="space-y-2 text-[14px] leading-[1.6] text-[var(--alpine-muted)] list-disc pl-5">
                {job.highlights.map((h) => (
                  <li key={h.tag}>{h.text}</li>
                ))}
              </ul>
            </section>

            {/* Projects */}
            <section>
              <h3 className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)] mb-4">
                Projects
              </h3>
              <div className="space-y-6">
                {projectList.map((proj) => (
                  <div key={proj.id}>
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="text-[16px] font-medium">
                        {proj.name}{" "}
                        <span className="font-normal text-[var(--alpine-mist)] text-[13.5px]">
                          — {proj.stack.slice(0, 5).join(", ")}
                        </span>
                      </p>
                      <a
                        href={proj.githubUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[var(--summit-amber-soft)] underline underline-offset-4"
                      >
                        GitHub ↗
                      </a>
                    </div>
                    <ul className="mt-2 space-y-1.5 text-[14px] leading-[1.6] text-[var(--alpine-muted)] list-disc pl-5">
                      {proj.highlights.map((b, i) => (
                        <li key={i}>{b}</li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </section>

            {/* Achievements & Certifications */}
            <section>
              <h3 className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)] mb-3">
                Achievements &amp; Certifications
              </h3>
              <ul className="space-y-2.5 text-[14px] leading-[1.6] text-[var(--alpine-muted)] list-disc pl-5">
                {achievements.map((a) => (
                  <li key={a.id}>
                    <span className="text-[var(--alpine-snow)] font-medium">{a.title}</span> —{" "}
                    {a.detail}
                    {a.url && (
                      <>
                        {" "}
                        <a
                          href={a.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[var(--summit-amber-soft)] underline underline-offset-4"
                        >
                          {a.urlLabel}
                        </a>
                      </>
                    )}
                    {a.links && (
                      <>
                        {" "}
                        ({a.links.map((lk, idx) => (
                          <span key={lk.label}>
                            <a
                              href={lk.url}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="text-[var(--summit-amber-soft)] underline underline-offset-4"
                            >
                              {lk.label}
                            </a>
                            {idx < a.links.length - 1 ? " · " : ""}
                          </span>
                        ))})
                      </>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          </article>
        )}
      </main>
    </div>
  );
}
