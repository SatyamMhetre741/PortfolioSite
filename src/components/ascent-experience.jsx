"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ascentSteps, profile } from "@/data/portfolio";
import { RidgeMark } from "./ridge-mark";
import { StageContent } from "./stage-views";

const MountainScene = dynamic(
  () => import("./mountain-scene").then((m) => m.MountainScene),
  {
    ssr: false,
    loading: () => (
      <div
        aria-hidden="true"
        className="fixed inset-0 z-0"
        style={{
          background:
            "linear-gradient(180deg, #091433 0%, #263f77 40%, #9e5676 72%, #ffbf78 100%)",
        }}
      />
    ),
  }
);

const TOTAL = ascentSteps.length;

export function AscentExperience() {
  const [step, setStep] = useState(0);
  const [direction, setDirection] = useState(1);
  const [menuOpen, setMenuOpen] = useState(false);
  const lockRef = useRef(0);
  const touchStartYRef = useRef(null);

  const goTo = useCallback(
    (targetIdx) => {
      const clamped = Math.max(0, Math.min(TOTAL - 1, targetIdx));
      if (clamped === step) return;
      setDirection(clamped > step ? 1 : -1);
      setStep(clamped);
      setMenuOpen(false);
      lockRef.current = Date.now() + 760;

      if (typeof window !== "undefined") {
        const hash = `#${ascentSteps[clamped].id}`;
        if (window.location.hash !== hash) {
          window.history.replaceState(null, "", hash);
        }
      }
    },
    [step]
  );

  const next = useCallback(() => goTo(step + 1), [goTo, step]);
  const prev = useCallback(() => goTo(step - 1), [goTo, step]);

  // Honor deep-link hash on initial load (e.g., /#projects or /#research)
  useEffect(() => {
    const hash = window.location.hash?.replace("#", "");
    if (!hash) return;
    const idx = ascentSteps.findIndex((s) => s.id === hash);
    if (idx > 0) setStep(idx);
  }, []);

  // Scroll UP to ascend, scroll DOWN to descend (respects inner scrollable panels)
  useEffect(() => {
    const onWheel = (e) => {
      if (menuOpen) return;
      if (Math.abs(e.deltaY) < 26) return;

      const scrollable = e.target.closest?.(".alpine-scroll");
      if (scrollable) {
        const canScrollDown =
          scrollable.scrollTop + scrollable.clientHeight < scrollable.scrollHeight - 2;
        const canScrollUp = scrollable.scrollTop > 2;
        if (e.deltaY > 0 && canScrollDown) return;
        if (e.deltaY < 0 && canScrollUp) return;
      }

      if (Date.now() < lockRef.current) return;
      if (e.deltaY < 0) next(); // scroll up -> ascend!
      else prev(); // scroll down -> descend!
    };

    window.addEventListener("wheel", onWheel, { passive: true });
    return () => window.removeEventListener("wheel", onWheel);
  }, [menuOpen, next, prev]);

  // Touch swipe navigation on mobile (pull down / scroll up -> ascend)
  useEffect(() => {
    const onTouchStart = (e) => {
      touchStartYRef.current = e.touches[0]?.clientY ?? null;
    };
    const onTouchEnd = (e) => {
      if (menuOpen || touchStartYRef.current === null) return;
      const endY = e.changedTouches[0]?.clientY ?? touchStartYRef.current;
      const delta = touchStartYRef.current - endY;
      touchStartYRef.current = null;
      if (Math.abs(delta) < 55) return;

      const scrollable = e.target.closest?.(".alpine-scroll");
      if (scrollable) {
        const canScrollDown =
          scrollable.scrollTop + scrollable.clientHeight < scrollable.scrollHeight - 2;
        const canScrollUp = scrollable.scrollTop > 2;
        if (delta > 0 && canScrollDown) return;
        if (delta < 0 && canScrollUp) return;
      }

      if (Date.now() < lockRef.current) return;
      if (delta < 0) next(); // swipe down (scroll up) -> ascend!
      else prev(); // swipe up (scroll down) -> descend!
    };

    window.addEventListener("touchstart", onTouchStart, { passive: true });
    window.addEventListener("touchend", onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onTouchStart);
      window.removeEventListener("touchend", onTouchEnd);
    };
  }, [menuOpen, next, prev]);

  // Keyboard navigation (ArrowUp climbs UP, ArrowDown climbs DOWN)
  useEffect(() => {
    const onKey = (e) => {
      if (e.key === "Escape" && menuOpen) {
        setMenuOpen(false);
        return;
      }
      const tag = e.target?.tagName?.toLowerCase();
      if (tag === "input" || tag === "textarea" || tag === "select") return;
      if (e.key === "ArrowUp" || e.key === "PageUp") {
        e.preventDefault();
        next();
      } else if (e.key === "ArrowDown" || e.key === "PageDown") {
        e.preventDefault();
        prev();
      } else if (e.key === "Home") {
        e.preventDefault();
        goTo(0);
      } else if (e.key === "End") {
        e.preventDefault();
        goTo(TOTAL - 1);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [goTo, menuOpen, next, prev]);

  const current = ascentSteps[step];
  const progressPct = ((step + 1) / TOTAL) * 100;

  return (
    <MotionConfig reducedMotion="user">
      <div className="ascent-viewport bg-[var(--alpine-void)] text-[var(--alpine-snow)]">
        {/* Live 3D Mountain World */}
        <MountainScene activeStep={step} />

        {/* Subtle centered radial vignette preserving vibrant outer sky & mountain ridges */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[1] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(7,14,34,0.34) 0%, rgba(7,14,34,0.12) 55%, rgba(7,14,34,0.22) 100%)",
          }}
        />

        {/* Minimal Floating Header */}
        <header className="fixed top-0 left-0 right-0 z-30 h-[66px] px-5 sm:px-8 lg:px-12 flex items-center justify-between">
          <button
            type="button"
            onClick={() => goTo(0)}
            className="inline-flex items-center gap-2.5 text-[var(--alpine-snow)] hover:opacity-85 transition-opacity cursor-pointer"
            aria-label={`${profile.name} — Return to Base Camp`}
          >
            <RidgeMark className="w-6 h-[18px]" />
            <span className="flex flex-col text-left leading-none">
              <span className="font-display text-[17px] tracking-[-0.01em] drop-shadow-[0_1px_8px_rgba(4,9,24,0.5)]">
                {profile.name}
              </span>
              <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[var(--alpine-mist)] mt-0.5">
                The Ascent
              </span>
            </span>
          </button>

          <div className="flex items-center gap-3">
            <Link
              href="/resume"
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 border border-[var(--rule-alpine-strong)] bg-[rgba(11,19,43,0.48)] backdrop-blur-sm font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--alpine-snow)] hover:border-[var(--summit-amber)] hover:text-[var(--summit-amber-soft)] transition-colors"
            >
              <span>Resume</span>
              <span aria-hidden="true">↗</span>
            </Link>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-controls="trail-map-drawer"
              aria-label={menuOpen ? "Close trail map" : "Open trail map"}
              className="inline-flex items-center gap-2 px-3.5 py-2 border border-[var(--rule-alpine-strong)] bg-[rgba(11,19,43,0.52)] backdrop-blur-sm font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--alpine-snow)] hover:border-[var(--alpine-snow)] transition-colors cursor-pointer"
            >
              <span>{menuOpen ? "Close" : "Route"}</span>
              <span className="text-[var(--summit-amber-soft)]" aria-hidden="true">
                {menuOpen ? "×" : current.code}
              </span>
            </button>
          </div>
        </header>

        {/* Minimal Quick-Jump Trail Map Overlay */}
        <AnimatePresence>
          {menuOpen && (
            <motion.nav
              id="trail-map-drawer"
              aria-label="Jump to mountain step"
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              transition={{ duration: 0.24, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-[74px] right-5 sm:right-8 lg:right-12 z-40 w-[min(90vw,310px)] bg-[rgba(9,16,38,0.92)] backdrop-blur-lg border border-[var(--rule-alpine-strong)] p-5"
            >
              <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-[var(--alpine-dim)] pb-3 border-b border-[var(--rule-alpine)]">
                Trail Waypoints
              </p>
              <ul className="mt-2 divide-y divide-[var(--rule-alpine)]">
                {ascentSteps.map((s, idx) => {
                  const active = idx === step;
                  return (
                    <li key={s.id}>
                      <button
                        type="button"
                        onClick={() => goTo(idx)}
                        className={`w-full flex items-center justify-between py-2.5 text-left transition-colors cursor-pointer ${
                          active
                            ? "text-[var(--summit-amber-soft)]"
                            : "text-[var(--alpine-snow)]/85 hover:text-[var(--alpine-snow)]"
                        }`}
                      >
                        <span className="inline-flex items-center gap-3">
                          <span className="font-mono text-[10.5px] opacity-70">{s.code}</span>
                          <span className="font-display text-[17px]">{s.label}</span>
                        </span>
                        {active && (
                          <span
                            aria-hidden="true"
                            className="w-1.5 h-1.5 rounded-full bg-[var(--summit-amber)]"
                          />
                        )}
                      </button>
                    </li>
                  );
                })}
                <li className="sm:hidden pt-2">
                  <Link
                    href="/resume"
                    onClick={() => setMenuOpen(false)}
                    className="flex items-center justify-between py-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--alpine-mist)]"
                  >
                    <span>Resume (PDF)</span>
                    <span aria-hidden="true">↗</span>
                  </Link>
                </li>
              </ul>
            </motion.nav>
          )}
        </AnimatePresence>

        {/* Right-Edge Elevation Trail Progress Rail (Desktop) */}
        <aside
          aria-label="Mountain ascent waypoint indicator"
          className="hidden md:flex fixed right-6 lg:right-9 top-1/2 -translate-y-1/2 z-20 flex-col items-end gap-4 select-none"
        >
          <span
            aria-hidden="true"
            className="absolute right-[4.5px] top-2 bottom-2 w-[1px] bg-[var(--rule-alpine-strong)]"
          />
          {ascentSteps.map((s, idx) => {
            const active = idx === step;
            const climbed = idx < step;
            return (
              <button
                key={s.id}
                type="button"
                onClick={() => goTo(idx)}
                aria-label={`Go to step ${s.code}: ${s.title}`}
                aria-current={active ? "step" : undefined}
                className="group relative flex items-center gap-3 cursor-pointer"
              >
                <span
                  className={`font-mono text-[9.5px] uppercase tracking-[0.14em] transition-all duration-200 drop-shadow-[0_1px_6px_rgba(4,9,24,0.8)] ${
                    active
                      ? "text-[var(--summit-amber-soft)] opacity-100 translate-x-0"
                      : "text-[var(--alpine-snow)]/85 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0"
                  }`}
                >
                  {s.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`relative z-10 w-[10px] h-[10px] rounded-full border transition-all duration-300 ${
                    active
                      ? "bg-[var(--summit-amber)] border-[var(--summit-amber)] scale-125"
                      : climbed
                        ? "bg-[var(--summit-amber)]/70 border-[var(--summit-amber)]/85"
                        : "bg-[var(--alpine-void)]/80 border-[var(--alpine-snow)]/55 group-hover:border-[var(--summit-amber)]"
                  }`}
                />
              </button>
            );
          })}
        </aside>

        {/* Active Stage Viewport — EVERY stop cleanly centered on screen! */}
        <main
          id="stage-content"
          className="relative z-10 h-full w-full flex items-center justify-center px-5 sm:px-8 md:px-14 pt-[66px] pb-[78px]"
        >
          <AnimatePresence mode="wait" custom={direction}>
            <motion.section
              key={current.id}
              aria-label={current.title}
              custom={direction}
              initial={{ opacity: 0, y: direction > 0 ? 32 : -32, scale: 0.985, filter: "blur(5px)" }}
              animate={{ opacity: 1, y: 0, scale: 1, filter: "blur(0px)" }}
              exit={{ opacity: 0, y: direction > 0 ? -26 : 26, scale: 0.985, filter: "blur(4px)" }}
              transition={{ duration: 0.44, ease: [0.22, 1, 0.36, 1] }}
              className="w-full max-w-[960px] flex justify-center"
            >
              <StageContent stepId={current.id} onNext={next} onJumpTo={goTo} />
            </motion.section>
          </AnimatePresence>
        </main>

        {/* Bottom Step Bar */}
        <footer className="fixed bottom-0 left-0 right-0 z-20 h-[66px] px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4 border-t border-[var(--rule-alpine)] bg-[rgba(9,16,38,0.48)] backdrop-blur-sm">
          <button
            type="button"
            onClick={prev}
            disabled={step === 0}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--alpine-snow)] disabled:opacity-30 disabled:cursor-not-allowed hover:text-[var(--summit-amber-soft)] transition-colors cursor-pointer"
          >
            <span aria-hidden="true">↓</span>
            <span className="hidden sm:inline">Descend</span>
          </button>

          <div className="flex flex-col items-center gap-1.5 flex-1 max-w-[360px]">
            <div className="w-full flex items-center justify-between font-mono text-[10px] uppercase tracking-[0.14em] text-[var(--alpine-muted)]">
              <span className="truncate">{current.title}</span>
              <span className="shrink-0 ml-2 text-[var(--summit-amber-soft)]">
                {current.code} / 0{TOTAL}
              </span>
            </div>
            <div
              aria-hidden="true"
              className="w-full h-[2px] bg-[var(--rule-alpine)] overflow-hidden"
            >
              <div
                className="h-full bg-[var(--summit-amber)] transition-all duration-500 ease-out"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <button
            type="button"
            onClick={next}
            disabled={step === TOTAL - 1}
            className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--alpine-snow)] disabled:opacity-30 disabled:cursor-not-allowed hover:text-[var(--summit-amber-soft)] transition-colors cursor-pointer"
          >
            <span className="hidden sm:inline">
              {step === TOTAL - 2 ? "Summit" : "Ascend"}
            </span>
            <span aria-hidden="true">↑</span>
          </button>
        </footer>
      </div>
    </MotionConfig>
  );
}
