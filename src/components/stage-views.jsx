"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { FaGithub, FaLinkedin, FaInstagram } from "react-icons/fa";
import { SiLeetcode, SiCodeforces } from "react-icons/si";
import {
  profile,
  ascentSteps,
  experience,
  featuredProjects,
  archiveProjects,
  skillGroups,
  competitiveProgramming,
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
  if (id === "leetcode") return <SiLeetcode className="w-4 h-4" aria-hidden="true" />;
  if (id === "codeforces") return <SiCodeforces className="w-4 h-4" aria-hidden="true" />;
  if (id === "instagram") return <FaInstagram className="w-4 h-4" aria-hidden="true" />;
  return (
    <svg viewBox="0 0 16 16" className="w-4 h-4" fill="none" stroke="currentColor" strokeWidth="1.4" aria-hidden="true">
      <rect x="1.5" y="3" width="13" height="10" />
      <path d="M1.5 3.5 L8 8.5 L14.5 3.5" />
    </svg>
  );
}

function getStepMeta(id) {
  return ascentSteps.find((s) => s.id === id);
}

/**
 * Chamfered Mountaineering Expedition Plate — replaces flat rectangles with
 * ridge-cut corners, a delicate mountain skyline crest, and faint contour watermark lines.
 */
function ExpeditionPlate({ maxWidthClass, children }) {
  return (
    <div className={`relative w-full mx-auto ${maxWidthClass}`}>
      {/* Delicate alpine ridge crest crowning the plate */}
      <div
        aria-hidden="true"
        className="flex justify-center -mb-[1px] pointer-events-none select-none"
      >
        <svg viewBox="0 0 220 22" className="w-[180px] sm:w-[220px] h-[20px] block" fill="none">
          <path
            d="M0 21 L42 21 L64 12 L84 17 L110 3 L136 16 L158 10 L180 21 L220 21"
            fill="rgba(31, 22, 62, 0.82)"
            stroke="rgba(255, 224, 148, 0.65)"
            strokeWidth="1"
          />
          <circle cx="110" cy="3" r="2.1" fill="#ffbe5c" />
        </svg>
      </div>

      {/* Outer chamfered gradient hairline frame */}
      <div className="plate-frame">
        <div className="plate-inner p-5 sm:p-7 max-h-[72dvh] overflow-y-auto alpine-scroll">
          {/* Faint topographic contour watermark tucked in bottom-right corner */}
          <svg
            aria-hidden="true"
            viewBox="0 0 220 140"
            fill="none"
            className="pointer-events-none select-none absolute -bottom-3 -right-3 w-[200px] h-auto opacity-[0.08]"
          >
            <path d="M30 140 C60 95, 110 85, 155 100 C180 108, 200 120, 220 112" stroke="#ffe094" strokeWidth="1" />
            <path d="M65 140 C85 110, 125 102, 162 114 C184 121, 202 128, 220 124" stroke="#f08da8" strokeWidth="0.9" />
            <path d="M98 140 C112 122, 140 118, 170 126 C188 131, 204 136, 220 133" stroke="#fff8f2" strokeWidth="0.8" />
          </svg>

          <div className="relative z-10">{children}</div>
        </div>
      </div>
    </div>
  );
}

/**
 * Chamfered mountain field-plate photo frame.
 */
function PlatePhoto({ step, wrapperClass, sizes }) {
  if (!step?.image) return null;
  return (
    <div className={`plate-photo-frame shrink-0 ${wrapperClass}`}>
      <div className="plate-photo relative w-full h-full overflow-hidden bg-[var(--alpine-deep)]">
        <Image
          src={step.image}
          alt={step.imageAlt}
          fill
          sizes={sizes}
          style={{ objectPosition: step.imagePosition }}
          className="object-cover"
        />
      </div>
    </div>
  );
}

function StageBannerPhoto({ step, aspectClass = "aspect-[16/7] sm:aspect-[22/8]" }) {
  return (
    <div className="mb-5">
      <PlatePhoto
        step={step}
        wrapperClass={`w-full ${aspectClass}`}
        sizes="(max-width: 768px) 92vw, 760px"
      />
    </div>
  );
}

export function StageContent({ stepId, onNext, onJumpTo }) {
  if (stepId === "base") return <BaseStage onNext={onNext} />;
  if (stepId === "experience") return <ExperienceStage />;
  if (stepId === "snaproom") return <SnapRoomStage />;
  if (stepId === "tripnest") return <TripNestStage />;
  if (stepId === "archive") return <ArchiveLinksStage />;
  if (stepId === "skills") return <SkillsStage />;
  if (stepId === "cp") return <CompetitiveProgrammingStage />;
  return <SummitStage onRestart={() => onJumpTo(0)} />;
}

/* -------------------------------------------------------------
   01 · BASE CAMP — Enlarged Photo 1 + Name + Begin Ascent + View Resume
   ------------------------------------------------------------- */
function BaseStage({ onNext }) {
  const step = getStepMeta("base");
  return (
    <div className="max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-center gap-8 sm:gap-12 px-2 text-center sm:text-left">
      <div className="plate-photo-frame w-[198px] sm:w-[238px] md:w-[265px] lg:w-[285px] aspect-[3/4] shrink-0 shadow-[0_24px_60px_rgba(14,10,32,0.58)]">
        <div className="plate-photo relative w-full h-full overflow-hidden bg-[var(--alpine-deep)]">
          <Image
            src={step.image}
            alt={step.imageAlt}
            fill
            priority
            sizes="(max-width: 640px) 198px, (max-width: 768px) 238px, 285px"
            style={{ objectPosition: step.imagePosition }}
            className="object-cover"
          />
        </div>
      </div>

      <div>
        <h1 className="font-display text-[clamp(2.85rem,7.2vw,5.4rem)] leading-[0.95] tracking-[-0.03em] font-normal text-[var(--alpine-snow)] drop-shadow-[0_6px_32px_rgba(14,10,32,0.72)]">
          {profile.name}
        </h1>

        <div className="mt-7 flex flex-wrap items-center justify-center sm:justify-start gap-3.5">
          <button
            type="button"
            onClick={onNext}
            className="chamfer-btn group inline-flex items-center gap-3 px-6 py-3.5 bg-[var(--summit-amber)] text-[var(--alpine-void)] font-mono text-[11.5px] font-medium uppercase tracking-[0.14em] hover:bg-[var(--summit-amber-soft)] transition-colors cursor-pointer"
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
            className="chamfer-btn inline-flex items-center gap-2 px-5 py-3.5 border border-[var(--rule-alpine-strong)] bg-[rgba(26,20,50,0.52)] backdrop-blur-sm text-[var(--alpine-snow)] font-mono text-[11.5px] uppercase tracking-[0.14em] hover:border-[var(--alpine-snow)] hover:bg-[rgba(26,20,50,0.8)] transition-colors"
          >
            <span>View Resume</span>
            <ArrowUpRight />
          </Link>
        </div>

        <p className="mt-5 font-mono text-[10.5px] uppercase tracking-[0.2em] text-[var(--alpine-snow)]/82 drop-shadow-[0_2px_10px_rgba(14,10,32,0.65)]">
          Scroll up to ascend ↑
        </p>
      </div>
    </div>
  );
}

/* -------------------------------------------------------------
   02 · CAMP I — Experience (Mastercard) + mc1.jpeg
   ------------------------------------------------------------- */
function ExperienceStage() {
  const step = getStepMeta("experience");
  const job = experience[0];
  return (
    <ExpeditionPlate maxWidthClass="max-w-[880px]">
      <div className="flex flex-col md:flex-row gap-6 md:gap-7 items-stretch">
        <PlatePhoto
          step={step}
          wrapperClass="w-full max-w-[245px] mx-auto md:mx-0 md:w-[245px] aspect-[3/4]"
          sizes="(max-width: 768px) 245px, 245px"
        />

        <div className="flex-1 min-w-0 flex flex-col justify-between">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule-alpine)]">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)]">
                Step 02 · Camp I · Experience
              </p>
              <span className="font-mono text-[10.5px] uppercase tracking-[0.1em] text-[var(--alpine-muted)]">
                {job.period}
              </span>
            </div>

            <h2 className="mt-3.5 font-display text-[clamp(1.7rem,3vw,2.25rem)] leading-[1.08] font-normal text-[var(--alpine-snow)]">
              {job.role}
            </h2>
            <p className="mt-1 font-mono text-[11.5px] uppercase tracking-[0.12em] text-[var(--alpine-mist)]">
              {job.company} · {job.location}
            </p>

            <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3.5">
              {job.highlights.map((item) => (
                <li key={item.tag} className="pl-3 border-l border-[var(--summit-amber)]/80">
                  <span className="block font-mono text-[9.5px] uppercase tracking-[0.16em] text-[var(--summit-amber-soft)] mb-0.5">
                    {item.tag}
                  </span>
                  <p className="text-[12.8px] leading-[1.52] text-[var(--alpine-snow)]/92">
                    {item.text}
                  </p>
                </li>
              ))}
            </ul>
          </div>

          {job.certificateUrl && (
            <div className="mt-5 pt-3.5 border-t border-[var(--rule-alpine)] flex justify-end">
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
      </div>
    </ExpeditionPlate>
  );
}

/* -------------------------------------------------------------
   03 · RIDGE II — Project 01: SnapRoom + Photo 3
   ------------------------------------------------------------- */
function SnapRoomStage() {
  const step = getStepMeta("snaproom");
  const project = featuredProjects[0];
  return (
    <ExpeditionPlate maxWidthClass="max-w-[880px]">
      <div className="flex flex-col md:flex-row gap-6 md:gap-7 items-stretch">
        <PlatePhoto
          step={step}
          wrapperClass="w-full md:w-[300px] aspect-[4/3] md:aspect-auto md:min-h-[260px]"
          sizes="(max-width: 768px) 92vw, 300px"
        />

        <article className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule-alpine)]">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)]">
                Step 03 · Ridge II · Project {project.code}
              </p>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${project.name} on GitHub`}
                className="chamfer-btn inline-flex items-center gap-1.5 px-3 py-1 border border-[var(--rule-alpine-strong)] font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--alpine-snow)] hover:border-[var(--summit-amber)] hover:text-[var(--summit-amber-soft)] transition-colors"
              >
                <FaGithub className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Code</span>
              </a>
            </div>

            <h2 className="mt-4 font-display text-[clamp(1.85rem,3.4vw,2.5rem)] leading-[1.06] font-normal text-[var(--alpine-snow)]">
              {project.name}
            </h2>
            <p className="mt-1 text-[13.5px] font-medium text-[var(--alpine-mist)]">
              {project.subtitle}
            </p>
            <p className="mt-3 text-[13.8px] leading-[1.6] text-[var(--alpine-snow)]/90">
              {project.summary}
            </p>

            <ul className="mt-4 space-y-2 text-[13px] leading-[1.55] text-[var(--alpine-muted)]">
              {project.highlights.map((bullet, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[7px] w-1.5 h-1.5 shrink-0 rotate-45 bg-[var(--summit-amber)]"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 pt-3.5 border-t border-[var(--rule-alpine)] font-mono text-[10.8px] leading-[1.7] text-[var(--alpine-snow)]/88">
            {project.stack.join(" · ")}
          </p>
        </article>
      </div>
    </ExpeditionPlate>
  );
}

/* -------------------------------------------------------------
   04 · RIDGE III — Project 02: TripNest + Photo 4
   ------------------------------------------------------------- */
function TripNestStage() {
  const step = getStepMeta("tripnest");
  const project = featuredProjects[1];
  return (
    <ExpeditionPlate maxWidthClass="max-w-[840px]">
      <div className="flex flex-col md:flex-row gap-6 md:gap-7 items-stretch">
        <PlatePhoto
          step={step}
          wrapperClass="w-full max-w-[245px] mx-auto md:mx-0 md:w-[245px] aspect-[3/4]"
          sizes="(max-width: 768px) 245px, 245px"
        />

        <article className="flex-1 flex flex-col justify-between min-w-0">
          <div>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule-alpine)]">
              <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)]">
                Step 04 · Ridge III · Project {project.code}
              </p>
              <a
                href={project.githubUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`View ${project.name} on GitHub`}
                className="chamfer-btn inline-flex items-center gap-1.5 px-3 py-1 border border-[var(--rule-alpine-strong)] font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--alpine-snow)] hover:border-[var(--summit-amber)] hover:text-[var(--summit-amber-soft)] transition-colors"
              >
                <FaGithub className="w-3.5 h-3.5" aria-hidden="true" />
                <span>Code</span>
              </a>
            </div>

            <h2 className="mt-4 font-display text-[clamp(1.85rem,3.4vw,2.5rem)] leading-[1.06] font-normal text-[var(--alpine-snow)]">
              {project.name}
            </h2>
            <p className="mt-1 text-[13.5px] font-medium text-[var(--alpine-mist)]">
              {project.subtitle}
            </p>
            <p className="mt-3 text-[13.8px] leading-[1.6] text-[var(--alpine-snow)]/90">
              {project.summary}
            </p>

            <ul className="mt-4 space-y-2 text-[13px] leading-[1.55] text-[var(--alpine-muted)]">
              {project.highlights.map((bullet, idx) => (
                <li key={idx} className="flex gap-2.5">
                  <span
                    aria-hidden="true"
                    className="mt-[7px] w-1.5 h-1.5 shrink-0 rotate-45 bg-[var(--summit-amber)]"
                  />
                  <span>{bullet}</span>
                </li>
              ))}
            </ul>
          </div>

          <p className="mt-5 pt-3.5 border-t border-[var(--rule-alpine)] font-mono text-[10.8px] leading-[1.7] text-[var(--alpine-snow)]/88">
            {project.stack.join(" · ")}
          </p>
        </article>
      </div>
    </ExpeditionPlate>
  );
}

/* -------------------------------------------------------------
   05 · RIDGE IV — All Project Links + Photo 2
   ------------------------------------------------------------- */
function ArchiveLinksStage() {
  const step = getStepMeta("archive");
  return (
    <ExpeditionPlate maxWidthClass="max-w-[780px]">
      <StageBannerPhoto step={step} aspectClass="aspect-[16/7] sm:aspect-[22/8]" />

      <div className="flex items-center justify-between gap-2 pb-3 border-b border-[var(--rule-alpine)]">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)]">
          Step 05 · Ridge IV · Project Index
        </p>
        <span className="font-mono text-[10.5px] text-[var(--alpine-dim)]">
          {archiveProjects.length} GitHub repositories
        </span>
      </div>

      <h2 className="mt-3.5 font-display text-[clamp(1.65rem,2.8vw,2.15rem)] leading-[1.1] font-normal text-[var(--alpine-snow)]">
        All Project Links
      </h2>

      <ul className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-x-6 divide-y divide-[var(--rule-alpine)] sm:divide-y-0">
        {archiveProjects.map((repo) => (
          <li key={repo.id} className="sm:border-b sm:border-[var(--rule-alpine)]">
            <a
              href={repo.githubUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="group flex items-center justify-between gap-3 py-2.5 hover:bg-white/[0.04] transition-colors px-1.5 -mx-1.5"
            >
              <div className="min-w-0">
                <span className="block font-medium text-[14px] text-[var(--alpine-snow)] group-hover:text-[var(--summit-amber-soft)] transition-colors truncate">
                  {repo.name}
                </span>
                <span className="block font-mono text-[9.5px] uppercase tracking-[0.1em] text-[var(--alpine-mist)]">
                  {repo.category}
                </span>
              </div>
              <ArrowUpRight className="w-3.5 h-3.5 shrink-0 text-[var(--alpine-dim)] group-hover:text-[var(--summit-amber-soft)] transition-colors" />
            </a>
          </li>
        ))}
      </ul>
    </ExpeditionPlate>
  );
}

/* -------------------------------------------------------------
   06 · HIGH CAMP — Skills & Credentials + Photo 6
   ------------------------------------------------------------- */
function SkillsStage() {
  const step = getStepMeta("skills");
  const [tab, setTab] = useState("skills");

  return (
    <ExpeditionPlate maxWidthClass="max-w-[700px]">
      <StageBannerPhoto step={step} aspectClass="aspect-[16/7] sm:aspect-[22/8]" />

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
        <div className="mt-4">
          <h2 className="font-display text-[clamp(1.65rem,2.8vw,2.15rem)] leading-[1.1] font-normal text-[var(--alpine-snow)]">
            Technical Terrain
          </h2>
          <dl className="mt-3.5 divide-y divide-[var(--rule-alpine)]">
            {skillGroups.map((group) => (
              <div
                key={group.category}
                className="py-2 grid grid-cols-1 sm:grid-cols-12 gap-1 sm:gap-4 items-baseline"
              >
                <dt className="sm:col-span-4 font-mono text-[10px] uppercase tracking-[0.12em] text-[var(--alpine-mist)]">
                  {group.category}
                </dt>
                <dd className="sm:col-span-8 text-[13px] leading-[1.56] text-[var(--alpine-snow)]/94">
                  {group.items.join(" · ")}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      ) : (
        <div className="mt-4 space-y-4">
          <div>
            <h2 className="font-display text-[clamp(1.65rem,2.8vw,2.15rem)] leading-[1.1] font-normal text-[var(--alpine-snow)]">
              Education &amp; Honours
            </h2>
            <div className="mt-3 pb-3.5 border-b border-[var(--rule-alpine)]">
              <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--alpine-mist)]">
                {profile.period} · {profile.location}
              </p>
              <p className="mt-1 text-[15.5px] font-medium text-[var(--alpine-snow)]">
                {profile.institution}
              </p>
              <p className="text-[13px] text-[var(--alpine-muted)]">
                {profile.degree} · CGPA {profile.cgpa}
              </p>
            </div>
          </div>

          <ul className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            {achievements.map((item) => (
              <li key={item.id} className="pl-3 border-l border-[var(--summit-amber)]/80">
                <p className="font-mono text-[9.5px] uppercase tracking-[0.14em] text-[var(--summit-amber-soft)]">
                  {item.label}
                </p>
                <p className="mt-0.5 text-[13.5px] font-medium text-[var(--alpine-snow)]">
                  {item.title}
                </p>
                <p className="mt-0.5 text-[12px] leading-[1.48] text-[var(--alpine-muted)]">
                  {item.detail}
                </p>
                {item.url && (
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--alpine-mist)] hover:text-[var(--summit-amber-soft)] underline underline-offset-4 transition-colors"
                  >
                    <span>{item.urlLabel || "View"}</span>
                    <ArrowUpRight className="w-3 h-3" />
                  </a>
                )}
                {item.links && (
                  <div className="mt-1.5 flex flex-wrap gap-3">
                    {item.links.map((lk) => (
                      <a
                        key={lk.label}
                        href={lk.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-[0.1em] text-[var(--alpine-mist)] hover:text-[var(--summit-amber-soft)] underline underline-offset-4 transition-colors"
                      >
                        <span>{lk.label}</span>
                        <ArrowUpRight className="w-3 h-3" />
                      </a>
                    ))}
                  </div>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </ExpeditionPlate>
  );
}

/* -------------------------------------------------------------
   07 · NORTH RIDGE — Competitive Programming & DSA + Photo 8
   ------------------------------------------------------------- */
function CompetitiveProgrammingStage() {
  const step = getStepMeta("cp");
  return (
    <ExpeditionPlate maxWidthClass="max-w-[760px]">
      <StageBannerPhoto step={step} aspectClass="aspect-[16/7] sm:aspect-[22/9]" />

      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-[var(--rule-alpine)]">
        <p className="font-mono text-[10.5px] uppercase tracking-[0.18em] text-[var(--summit-amber-soft)]">
          Step 07 · North Ridge · CP &amp; DSA
        </p>
        <span className="font-mono text-[10.5px] uppercase tracking-[0.12em] text-[var(--alpine-mist)]">
          Codeforces Pupil
        </span>
      </div>

      <div className="mt-4 flex flex-col sm:flex-row sm:items-end justify-between gap-3">
        <div>
          <h2 className="font-display text-[clamp(1.75rem,3.2vw,2.35rem)] leading-[1.08] font-normal text-[var(--alpine-snow)]">
            Competitive Programming
          </h2>
          <p className="mt-1 text-[13.8px] leading-[1.58] text-[var(--alpine-muted)]">
            Consistent algorithmic problem solving across LeetCode and Codeforces.
          </p>
        </div>

        <div className="sm:text-right shrink-0">
          <p className="font-display text-[34px] leading-none text-[var(--summit-amber-soft)]">
            {competitiveProgramming.totalSolved}
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--alpine-mist)] mt-1">
            Problems Solved
          </p>
        </div>
      </div>

      <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 gap-4">
        {competitiveProgramming.platforms.map((platform) => (
          <a
            key={platform.id}
            href={platform.url}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={platform.ariaLabel}
            className="chamfer-btn group flex flex-col justify-between gap-4 p-4 border border-[var(--rule-alpine-strong)] bg-[rgba(19,14,38,0.52)] hover:border-[var(--summit-amber)] hover:bg-[rgba(19,14,38,0.78)] transition-colors"
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-3">
                <span className="p-2 border border-[var(--rule-alpine-strong)] text-[var(--summit-amber-soft)]">
                  <SocialGlyph id={platform.id} />
                </span>
                <div>
                  <p className="font-display text-[20px] leading-tight text-[var(--alpine-snow)] group-hover:text-[var(--summit-amber-soft)] transition-colors">
                    {platform.name}
                  </p>
                  <p className="font-mono text-[10.5px] text-[var(--alpine-muted)]">
                    {platform.handle}
                  </p>
                </div>
              </div>
              <ArrowUpRight className="w-4 h-4 shrink-0 text-[var(--alpine-dim)] group-hover:text-[var(--summit-amber-soft)] transition-colors" />
            </div>

            <div className="pt-3 border-t border-[var(--rule-alpine)] flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em]">
              <span className="text-[var(--alpine-mist)]">{platform.badge}</span>
              <span className="text-[var(--alpine-snow)]/85 group-hover:text-[var(--summit-amber-soft)] transition-colors">
                Open Profile
              </span>
            </div>
          </a>
        ))}
      </div>
    </ExpeditionPlate>
  );
}

/* -------------------------------------------------------------
   08 · THE SUMMIT — Enlarged Photo 7 + Name & Socials Facing the Sunrise
   ------------------------------------------------------------- */
function SummitStage({ onRestart }) {
  const step = getStepMeta("summit");
  return (
    <div className="max-w-4xl mx-auto flex flex-col md:flex-row items-center justify-center gap-8 md:gap-12 px-2 text-center md:text-left">
      <div className="plate-photo-frame w-[220px] sm:w-[260px] md:w-[285px] lg:w-[310px] aspect-[3/4] shrink-0 shadow-[0_24px_65px_rgba(14,10,32,0.62)]">
        <div className="plate-photo relative w-full h-full overflow-hidden bg-[var(--alpine-deep)]">
          <Image
            src={step.image}
            alt={step.imageAlt}
            fill
            sizes="(max-width: 640px) 220px, (max-width: 768px) 260px, 310px"
            style={{ objectPosition: step.imagePosition }}
            className="object-cover"
          />
        </div>
      </div>

      <div className="min-w-0">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[var(--summit-amber-soft)] mb-3">
          The Summit · Reach Out
        </p>

        <h2 className="font-display text-[clamp(2.85rem,7vw,5rem)] leading-[0.95] tracking-[-0.03em] font-normal text-black drop-shadow-[0_1px_16px_rgba(255,232,190,0.45)]">
          {profile.name}
        </h2>

        <p className="mt-3 font-mono text-[11px] uppercase tracking-[0.15em] text-black drop-shadow-[0_1px_12px_rgba(255,232,190,0.45)]">
          {profile.institution} · {profile.location}
        </p>

        <div className="mt-7 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
          {socialLinks.map((link) => {
            const isExternal = !link.url.startsWith("mailto:");
            return (
              <a
                key={link.id}
                href={link.url}
                aria-label={link.ariaLabel}
                target={isExternal ? "_blank" : undefined}
                rel={isExternal ? "noopener noreferrer" : undefined}
                className="chamfer-btn group inline-flex items-center gap-2 px-3.5 py-2.5 bg-[rgba(26,20,50,0.66)] backdrop-blur-md border border-[var(--rule-alpine-strong)] text-[var(--alpine-snow)] font-mono text-[11px] uppercase tracking-[0.12em] hover:border-[var(--summit-amber)] hover:text-[var(--summit-amber-soft)] transition-colors"
              >
                <SocialGlyph id={link.id} />
                <span>{link.label}</span>
              </a>
            );
          })}
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-center md:justify-start gap-2.5">
          <CopyEmailButton email={profile.email} />
          <a
            href={profile.resume.pdfPath}
            download={profile.resume.downloadFilename}
            className="chamfer-btn inline-flex items-center gap-2 px-4 py-3 bg-[var(--summit-amber)] text-[var(--alpine-void)] font-mono text-[11px] font-medium uppercase tracking-[0.12em] hover:bg-[var(--summit-amber-soft)] transition-colors"
          >
            <span>Download Resume (PDF)</span>
          </a>
        </div>

        <p className="mt-5 font-mono text-[11px] text-[var(--alpine-snow)]/86 drop-shadow-[0_2px_10px_rgba(14,10,32,0.65)]">
          {profile.email} · {profile.phone}
        </p>

        <div className="mt-6">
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
    </div>
  );
}
