"use client";

import { useState } from "react";
import Link from "next/link";
import { FaGithub, FaLinkedin, FaInstagram } from "react-icons/fa";
import {
  profile,
  experience,
  featuredProjects,
  publications,
  archiveProjects,
  skillGroups,
  achievements,
  socialLinks,
} from "@/data/portfolio";
import { CopyEmailButton } from "./copy-email-button";

function ArrowUpRight({ className = "w-3.5 h-3.5" }) {
  return (
    <svg
      viewBox="0 0 16 16"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      aria-hidden="true"
      className={className}
    >
      <path d="M5 11 L11 5 M6 5 H11 V10" />
    </svg>
  );
}

function SocialGlyph({ id }) {
  if (id === "github") return <FaGithub className="w-4 h-4" aria-hidden="true" />;
  if (id === "linkedin") return <FaLinkedin className="w-4 h-4" aria-hidden="true" />;
  if (id === "instagram") return <FaInstagram className="w-4 h-4" aria-hidden="true" />;
  return (
    <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <rect x="1.5" y="3" width="13" height="10" />
      <path d="M1.5 3.5 L8 8.5 L14.5 3.5" />
    </svg>
  );
}

const panelShell =
  "w-full mx-auto bg-[var(--panel-bg)] backdrop-blur-md border border-[var(--rule-alpine)] p-5 sm:p-7 max-h-[72dvh] overflow-y-auto alpine-scroll shadow-[0_24px_70px_rgba(4,9,24,0.45)]";

export function StageContent({ stepId, onNext, onJumpTo }) {
  if (stepId === "base") return <BaseStage onNext={onNext} />;
  if (stepId === "experience") return <ExperienceStage />;
  if (stepId === "projects") return <CombinedProjectsStage />;
  if (stepId === "research") return <ResearchStage />;
  if (stepId === "archive") return <ArchiveLinksStage />;
  if (stepId === "skills") return <SkillsStage />;
  return <SummitStage onRestart={() => onJumpTo(0)} />;
}

/* -------------------------------------------------------------
   01 · BASE CAMP — Minimal opening: name + Begin Ascent + View Resume
   ------------------------------------------------------------- */
function BaseStage({ onNext }) {
  return (
    <div className="max-w-2xl mx-auto text-center px-2">
      <h1 className="font-display text-[clamp(3.2rem,8.4vw,6.4rem)] leading-[0.95] tracking-[-0.03em] font-normal text-[var(--alpine-snow)] drop-shadow-[0_6px_32px_rgba(4,9,24,0.7)]">
        {profile.name}
      </h1>

      <div className="mt-9 flex flex-wrap items-center justify-center gap-4">
        <button
          type="button"
          onClick={onNext}
          className="group inline-flex items-center gap-3 px-7 py-3.5 bg-[var(--summit-amber)] text-[var(--alpine-void)] font-mono text-[11.5px] font-medium uppercase tracking-[0.14em] hover:bg-[var(--summit-amber-soft)] transition-colors cursor-pointer"
        >
          <span>Begin the Ascent</span>
          <span
            aria-hidden="true"
            className="transition-transform duration-200 group-hover:-translate-y-0.5"
          >
            ↑
          </span>
        </button>

        <Link
          href="/resume"
          className="inline-flex items-center gap-2 px-6 py-3.5 border border-[var(--rule-alpine-strong)] bg-[rgba(11,19,43,0.48)] backdrop-blur-sm text-[var(--alpine-snow)] font-mono text-[11.5px] uppercase tracking-[0.14em] hover:border-[var(--alpine-snow)] hover:bg-[rgba(11,19,43,0.75)] transition-colors"
        >
          <span>View Resume</span>
          <ArrowUpRight />
        </Link>
      </div>

      <p className="mt-7 font-mono text-[10.5px] uppercase tracking-[0.2em] text-[var(--alpine-snow)]/70 drop-shadow-[0_2px_10px_rgba(4,9,24,0.65)]">
        Scroll up to ascend ↑
      </p>
    </div>
  );
}

/* -------------------------------------------------------------
   02 · CAMP I — Experience (Mastercard)
   ------------------------------------------------------------- */
function ExperienceStage() {
  const job = experience[0];
  return (
    <div className={`${panelShell} max-w-[680px]`}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--rule-alpine)]">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)]">
          Step 02 · Camp I · Experience
        </p>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[var(--alpine-muted)]">
          {job.period}
        </span>
      </div>

      <h2 className="mt-4 font-display text-[clamp(1.85rem,3.4vw,2.5rem)] leading-[1.08] font-normal text-[var(--alpine-snow)]">
        {job.role}
      </h2>
      <p className="mt-1 font-mono text-[12px] uppercase tracking-[0.12em] text-[var(--alpine-mist)]">
        {job.company} · {job.location}
      </p>

      <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {job.highlights.map((item) => (
          <li
            key={item.tag}
            className="pl-3.5 border-l border-[var(--summit-amber)]/80"
          >
            <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--summit-amber-soft)] mb-1">
              {item.tag}
            </span>
            <p className="text-[13.5px] leading-[1.58] text-[var(--alpine-snow)]/90">
              {item.text}
            </p>
          </li>
        ))}
      </ul>

      {job.certificateUrl && (
        <div className="mt-6 pt-4 border-t border-[var(--rule-alpine)] flex justify-end">
          <a
            href={job.certificateUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="group inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--alpine-snow)] hover:text-[var(--summit-amber-soft)] transition-colors"
          >
            <span>View Internship Certificate</span>
            <ArrowUpRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------
   03 · RIDGE II — Featured Projects TOGETHER (SnapRoom + TripNest)
   ------------------------------------------------------------- */
function CombinedProjectsStage() {
  return (
    <div className={`${panelShell} max-w-[960px]`}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--rule-alpine)]">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)]">
          Step 03 · Ridge II · Featured Projects
        </p>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--alpine-muted)]">
          SnapRoom &amp; TripNest
        </span>
      </div>

      <div className="mt-5 grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 lg:divide-x lg:divide-[var(--rule-alpine)]">
        {featuredProjects.map((project, idx) => (
          <article
            key={project.id}
            className={`flex flex-col ${idx > 0 ? "pt-6 border-t border-[var(--rule-alpine)] lg:pt-0 lg:border-t-0 lg:pl-8" : ""}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-[var(--alpine-mist)]">
                  Project {project.code}
                </p>
                <h2 className="mt-1 font-display text-[clamp(1.75rem,3vw,2.2rem)] leading-[1.06] font-normal text-[var(--alpine-snow)]">
                  {project.name}
                </h2>
                <p className="mt-1 text-[13.5px] text-[var(--alpine-mist)]">
                  {project.subtitle}
                </p>
              </div>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${project.name} on GitHub`}
                className="shrink-0 inline-flex items-center gap-1.5 px-3 py-1.5 border border-[var(--rule-alpine-strong)] font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--alpine-snow)] hover:border-[var(--summit-amber)] hover:text-[var(--summit-amber-soft)] transition-colors"
              >
                <FaGithub className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Code</span>
              </a>
            </div>

            <p className="mt-3.5 text-[13.5px] leading-[1.6] text-[var(--alpine-snow)]/90">
              {project.summary}
            </p>

            <ul className="mt-4 space-y-2 text-[12.8px] leading-[1.52] text-[var(--alpine-muted)] flex-1">
              {project.highlights.map((bullet, bIdx) => (
                <li key={bIdx} className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[7px] w-1.5 h-1.5 shrink-0 bg-[var(--summit-amber)]"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>

            <p className="mt-4 pt-3.5 border-t border-[var(--rule-alpine)] font-mono text-[10.8px] leading-[1.7] text-[var(--alpine-snow)]/88">
              {project.stack.join(" · ")}
            </p>
          </article>
        ))}
      </div>
    </div>
  );
}

/* -------------------------------------------------------------
   04 · RIDGE III — Published Research & Papers (Dedicated Base!)
   ------------------------------------------------------------- */
function ResearchStage() {
  const paper = publications[0];
  return (
    <div className={`${panelShell} max-w-[660px]`}>
      <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-[var(--rule-alpine)]">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)]">
          Step 04 · Ridge III · Published Research
        </p>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--alpine-mist)]">
          {paper.venue}
        </span>
      </div>

      <article className="mt-5">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[var(--alpine-dim)]">
          Peer-Reviewed Publication · {paper.year}
        </p>
        <h2 className="mt-2 font-display text-[clamp(1.75rem,3.4vw,2.45rem)] leading-[1.14] font-normal text-[var(--alpine-snow)]">
          &ldquo;{paper.title}&rdquo;
        </h2>
        <p className="mt-3 text-[14px] font-medium text-[var(--alpine-mist)]">
          {paper.conference}
        </p>

        <p className="mt-5 text-[14.5px] leading-[1.68] text-[var(--alpine-snow)]/88">
          {paper.summary}
        </p>

        <div className="mt-6 pt-5 border-t border-[var(--rule-alpine)] flex flex-wrap items-center gap-4">
          {paper.paperUrl ? (
            <a
              href={paper.paperUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 bg-[var(--summit-amber)] text-[var(--alpine-void)] font-mono text-[11px] font-medium uppercase tracking-[0.12em] hover:bg-[var(--summit-amber-soft)] transition-colors"
            >
              <span>Read on IEEE Xplore</span>
              <ArrowUpRight />
            </a>
          ) : (
            <span className="inline-flex items-center gap-2 px-3.5 py-2 border border-[var(--rule-alpine-strong)] font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--alpine-muted)]">
              Published in IEEE Xplore
            </span>
          )}

          <a
            href={paper.codeUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--alpine-snow)] hover:text-[var(--summit-amber-soft)] transition-colors"
          >
            <FaGithub className="w-3.5 h-3.5" aria-hidden="true" />
            <span>{paper.codeLabel}</span>
            <ArrowUpRight />
          </a>
        </div>
      </article>
    </div>
  );
}

/* -------------------------------------------------------------
   05 · RIDGE IV — All Project Repository Links (Dedicated Base!)
   ------------------------------------------------------------- */
function ArchiveLinksStage() {
  return (
    <div className={`${panelShell} max-w-[760px]`}>
      <div className="flex items-center justify-between gap-2 pb-4 border-b border-[var(--rule-alpine)]">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)]">
          Step 05 · Ridge IV · Project Index
        </p>
        <span className="font-mono text-[10.5px] text-[var(--alpine-dim)]">
          {archiveProjects.length} GitHub repositories
        </span>
      </div>

      <h2 className="mt-4 font-display text-[clamp(1.75rem,3vw,2.3rem)] leading-[1.1] font-normal text-[var(--alpine-snow)]">
        All Project Links
      </h2>

      <ul className="mt-5 grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y divide-[var(--rule-alpine)] sm:divide-y-0">
        {archiveProjects.map((repo) => (
          <li
            key={repo.id}
            className="sm:border-b sm:border-[var(--rule-alpine)]"
          >
            <a
              href={repo.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 py-3 hover:bg-white/[0.04] transition-colors px-1.5 -mx-1.5"
            >
              <div className="min-w-0">
                <span className="block font-medium text-[14.5px] text-[var(--alpine-snow)] group-hover:text-[var(--summit-amber-soft)] transition-colors truncate">
                  {repo.name}
                </span>
                <span className="block font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--alpine-mist)]">
                  {repo.category}
                </span>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[var(--alpine-dim)] group-hover:text-[var(--summit-amber-soft)] transition-colors" />
            </a>
          </li>
        ))}
      </ul>
    </div>
  );
}

/* -------------------------------------------------------------
   06 · HIGH CAMP — Technical Skills & Credentials (Tabbed)
   ------------------------------------------------------------- */
function SkillsStage() {
  const [tab, setTab] = useState("skills");

  return (
    <div className={`${panelShell} max-w-[680px]`}>
      <div className="flex items-center justify-between gap-4 pb-3 border-b border-[var(--rule-alpine)]">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)]">
          Step 06 · High Camp
        </p>
        <div role="tablist" aria-label="Skills and credentials" className="flex items-center gap-5">
          {[
            { id: "skills", label: "Skills" },
            { id: "credentials", label: "Credentials" },
          ].map((item) => {
            const active = tab === item.id;
            return (
              <button
                key={item.id}
                role="tab"
                type="button"
                aria-selected={active}
                onClick={() => setTab(item.id)}
                className={`relative pb-1 font-mono text-[10.5px] uppercase tracking-[0.12em] transition-colors cursor-pointer ${
                  active
                    ? "text-[var(--alpine-snow)]"
                    : "text-[var(--alpine-dim)] hover:text-[var(--alpine-snow)]"
                }`}
              >
                {item.label}
                {active && (
                  <span
                    aria-hidden="true"
                    className="absolute left-0 right-0 -bottom-[13px] h-[2px] bg-[var(--summit-amber)]"
                  />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {tab === "skills" ? (
        <div className="mt-5">
          <h2 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.1] font-normal text-[var(--alpine-snow)]">
            Technical Terrain
          </h2>
          <dl className="mt-4 divide-y divide-[var(--rule-alpine)]">
            {skillGroups.map((group) => (
              <div
                key={group.category}
                className="py-2.5 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline"
              >
                <dt className="sm:col-span-4 font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--alpine-mist)]">
                  {group.category}
                </dt>
                <dd className="sm:col-span-8 text-[13.5px] leading-[1.6] text-[var(--alpine-snow)]/94">
                  {group.items.join(" · ")}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <div className="mt-5 space-y-5">
          <div>
            <h2 className="font-display text-[clamp(1.75rem,3vw,2.25rem)] leading-[1.1] font-normal text-[var(--alpine-snow)]">
              Education &amp; Honours
            </h2>
            <div className="mt-3.5 pb-4 border-b border-[var(--rule-alpine)]">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--alpine-mist)]">
                {profile.period} · {profile.location}
              </p>
              <p className="mt-1 text-[16px] font-medium text-[var(--alpine-snow)]">
                {profile.institution}
              </p>
              <p className="text-[13.5px] text-[var(--alpine-muted)]">
                {profile.degree} · CGPA {profile.cgpa}
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {achievements.map((item) => (
              <li key={item.id} className="pl-3.5 border-l border-[var(--summit-amber)]/80">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--summit-amber-soft)]">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[14px] font-medium text-[var(--alpine-snow)]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[12.5px] leading-[1.5] text-[var(--alpine-muted)]">
                  {item.detail}
                </p>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1.5 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--alpine-mist)] hover:text-[var(--summit-amber-soft)] underline underline-offset-4 transition-colors"
                  >
                    <span>{item.urlLabel || "View"}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}

/* -------------------------------------------------------------
   07 · THE SUMMIT — Undisputed peak overlooking the sunrise cloud sea
   ------------------------------------------------------------- */
function SummitStage({ onRestart }) {
  return (
    <div className="max-w-2xl mx-auto text-center px-2">
      <p className="inline-flex items-center gap-2.5 font-mono text-[11px] uppercase tracking-[0.24em] text-[var(--summit-amber-soft)] mb-5">
        <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[var(--summit-amber)] beacon-dot" />
        <span>The Summit · Reach Out</span>
      </p>

      <h2 className="font-display text-[clamp(3.1rem,8.4vw,6.2rem)] leading-[0.95] tracking-[-0.03em] font-normal text-[var(--alpine-snow)] drop-shadow-[0_6px_34px_rgba(4,9,24,0.65)]">
        {profile.name}
      </h2>

      <p className="mt-4 font-mono text-[11.5px] sm:text-[12.5px] uppercase tracking-[0.16em] text-[var(--alpine-snow)]/88 drop-shadow-[0_2px_10px_rgba(4,9,24,0.65)]">
        {profile.institution} · {profile.location}
      </p>

      <div className="mt-9 flex flex-wrap items-center justify-center gap-3">
        {socialLinks.map((link) => {
          const isExternal = !link.url.startsWith("mailto:");
          return (
            <a
              key={link.id}
              href={link.url}
              aria-label={link.ariaLabel}
              target={isExternal ? "_blank" : undefined}
              rel={isExternal ? "noopener noreferrer" : undefined}
              className="group inline-flex items-center gap-2.5 px-4 py-3 bg-[rgba(11,19,43,0.64)] backdrop-blur-md border border-[var(--rule-alpine-strong)] text-[var(--alpine-snow)] font-mono text-[11.5px] uppercase tracking-[0.12em] hover:border-[var(--summit-amber)] hover:text-[var(--summit-amber-soft)] transition-colors"
            >
              <SocialGlyph id={link.id} />
              <span>{link.label}</span>
            </a>
          );
        })}
      </div>

      <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
        <CopyEmailButton email={profile.email} />
        <a
          href={profile.resume.pdfPath}
          download={profile.resume.downloadFilename}
          className="inline-flex items-center gap-2 px-4 py-3 bg-[var(--summit-amber)] text-[var(--alpine-void)] font-mono text-[11.5px] font-medium uppercase tracking-[0.12em] hover:bg-[var(--summit-amber-soft)] transition-colors"
        >
          <span>Download Resume (PDF)</span>
        </a>
      </div>

      <p className="mt-6 font-mono text-[11.5px] text-[var(--alpine-snow)]/86 drop-shadow-[0_2px_10px_rgba(4,9,24,0.65)]">
        {profile.email} · {profile.phone}
      </p>

      <div className="mt-8">
        <button
          type="button"
          onClick={onRestart}
          className="inline-flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--alpine-mist)] hover:text-[var(--alpine-snow)] transition-colors cursor-pointer"
        >
          <span>Descend to Base</span>
          <span aria-hidden="true">↓</span>
        </button>
      </div>
    </div>
  );
}
