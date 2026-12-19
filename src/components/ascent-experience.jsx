"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import dynamic from "next/dynamic";
import Link from "next/link";
import { AnimatePresence, MotionConfig, motion } from "motion/react";
import { ascentSteps, profile } from "@/data/portfolio";
import { RidgeMark } from "./ridge-mark";
import { StageContent } from "./stage-views";
import { BackgroundAudio } from "./background-audio";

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
            "linear-gradient(180deg, #2b2654 0%, #6e5b96 36%, #e884a0 68%, #ffd270 100%)",
        }}
      />
    ),
  }
);

const TOTAL = ascentSteps.length;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

// Compute screen-center-relative offset from a waypoint's live 3D terrain screen position
function getOriginOffset(wp, viewportW, viewportH, fallbackY = 90) {
  if (!wp || !wp.visible || !viewportW || !viewportH) {
    return { x: 0, y: fallbackY };
  }
  const dx = clamp(wp.x - viewportW / 2, -viewportW * 0.42, viewportW * 0.42);
  const dy = clamp(wp.y - viewportH / 2, -viewportH * 0.42, viewportH * 0.42);
  return { x: dx, y: dy };
}

const stageVariants = {
  initial: (custom) => ({
    opacity: 0,
    scale: 0.1,
    x: custom.enter.x,
    y: custom.enter.y,
    filter: "blur(6px)",
  }),
  animate: {
    opacity: 1,
    scale: 1,
    x: 0,
    y: 0,
    filter: "blur(0px)",
    transition: {
      delay: 0.16,
      duration: 0.68,
      ease: [0.16, 1, 0.3, 1],
    },
  },
  exit: (custom) => ({
    opacity: 0,
    scale: 0.08,
    x: custom.exit.x,
    y: custom.exit.y,
    filter: "blur(6px)",
    transition: {
      duration: 0.38,
      ease: [0.4, 0, 0.2, 1],
    },
  }),
};

export function AscentExperience() {
  const [step, setStep] = useState(0);
  const [hasMoved, setHasMoved] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [motionOrigin, setMotionOrigin] = useState({
    enter: { x: 0, y: 110 },
    exit: { x: 0, y: -90 },
  });

  const lockRef = useRef(0);
  const touchStartYRef = useRef(null);
  const stepRef = useRef(0);
  const projectedRef = useRef(
    ascentSteps.map(() => ({ x: 0, y: 0, visible: false, dist: 999 }))
  );
  const viewportRef = useRef({ w: 1280, h: 720 });
  const pinRefs = useRef([]);

  useEffect(() => {
    stepRef.current = step;
  }, [step]);

  // Direct rAF DOM update from Three.js camera projection — ZERO React re-renders!
  const handleProjectWaypoints = useCallback((list, w, h) => {
    viewportRef.current.w = w;
    viewportRef.current.h = h;
    const active = stepRef.current;

    for (let i = 0; i < list.length; i++) {
      const p = list[i];
      projectedRef.current[i] = p;
      const el = pinRefs.current[i];
      if (!el) continue;

      const isActive = i === active;
      const inView = p.visible && p.dist > 6 && p.dist < 260;

      if (!inView || isActive) {
        el.style.opacity = "0";
        el.style.pointerEvents = "none";
        el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(0.75)`;
        continue;
      }

      const distFade = clamp(1.0 - (p.dist - 35) / 170, 0.35, 0.95);
      const scale = clamp(1.08 - (p.dist - 25) / 220, 0.68, 1.05);
      el.style.opacity = distFade.toFixed(3);
      el.style.pointerEvents = "auto";
      el.style.transform = `translate3d(${p.x.toFixed(1)}px, ${p.y.toFixed(1)}px, 0) translate(-50%, -50%) scale(${scale.toFixed(3)})`;
    }
  }, []);

  const goTo = useCallback(
    (targetIdx) => {
      const clamped = clamp(targetIdx, 0, TOTAL - 1);
      if (clamped === step) return;

      const { w, h } = viewportRef.current;
      const goingUp = clamped > step;
      const exitOrigin = getOriginOffset(
        projectedRef.current[step],
        w,
        h,
        goingUp ? 120 : -110
      );
      const enterOrigin = getOriginOffset(
        projectedRef.current[clamped],
        w,
        h,
        goingUp ? -95 : 105
      );

      setMotionOrigin({ enter: enterOrigin, exit: exitOrigin });
      setHasMoved(true);
      setStep(clamped);
      setMenuOpen(false);
      lockRef.current = Date.now() + 780;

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

  // Honor deep-link hash on initial load (e.g., /#tripnest or /#cp)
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
      if (e.deltaY < 0) next(); // scroll up -> ascend
      else prev(); // scroll down -> descend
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
      if (delta < 0) next(); // swipe down (scroll up) -> ascend
      else prev(); // swipe up (scroll down) -> descend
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
  const climbFillPct = TOTAL > 1 ? (step / (TOTAL - 1)) * 100 : 100;

  return (
    <MotionConfig reducedMotion="user">
      <div className="ascent-viewport bg-[var(--alpine-void)] text-[var(--alpine-snow)]">
        {/* Live 3D Mountain World projecting terrain waypoints into screen space */}
        <MountainScene
          activeStep={step}
          onProjectWaypoints={handleProjectWaypoints}
        />

        {/* Subtle centered radial vignette preserving vibrant sunrise sky & ranges */}
        <div
          aria-hidden="true"
          className="fixed inset-0 z-[1] pointer-events-none"
          style={{
            background:
              "radial-gradient(ellipse at center, rgba(24,18,46,0.28) 0%, rgba(24,18,46,0.10) 55%, rgba(24,18,46,0.22) 100%)",
          }}
        />

        {/* Live 3D Terrain-Anchored Waypoint Markers (shrink target & clickable!) */}
        <div
          aria-label="Waypoints pinned on mountain terrain"
          className="fixed inset-0 z-[5] pointer-events-none overflow-hidden"
        >
          {ascentSteps.map((s, idx) => (
            <button
              key={s.id}
              ref={(el) => {
                pinRefs.current[idx] = el;
              }}
              type="button"
              onClick={() => goTo(idx)}
              aria-label={`Travel to ${s.title}`}
              style={{ opacity: 0, pointerEvents: "none", left: 0, top: 0 }}
              className="chamfer-pin group fixed inline-flex items-center gap-1.5 px-3 py-1 bg-[rgba(26,20,50,0.74)] backdrop-blur-sm border border-[var(--rule-alpine-strong)] text-[var(--alpine-snow)] hover:border-[var(--summit-amber)] hover:bg-[rgba(26,20,50,0.92)] transition-colors duration-200 cursor-pointer will-change-transform"
            >
              <span
                aria-hidden="true"
                className={`w-2 h-2 rounded-full shrink-0 ${idx < step ? "bg-[var(--summit-amber)]" : "bg-[var(--alpine-mist)]"
                  } group-hover:bg-[var(--summit-amber-soft)]`}
              />
              <span className="font-mono text-[9.5px] tracking-[0.12em] text-[var(--summit-amber-soft)]">
                {s.code}
              </span>
              <span className="hidden sm:inline font-mono text-[9.5px] uppercase tracking-[0.12em] whitespace-nowrap">
                {s.label}
              </span>
            </button>
          ))}
        </div>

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

            <div className="flex items-center gap-2.5 sm:gap-3">
              <BackgroundAudio src="/song.mp3?v=2" volume={0.45} />

              <Link
                href="/resume"
                className="chamfer-btn hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 border border-[var(--rule-alpine-strong)] bg-[rgba(26,20,50,0.48)] backdrop-blur-sm font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--alpine-snow)] hover:border-[var(--summit-amber)] hover:text-[var(--summit-amber-soft)] transition-colors"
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
                className="chamfer-btn inline-flex items-center gap-2 px-3.5 py-2 border border-[var(--rule-alpine-strong)] bg-[rgba(26,20,50,0.52)] backdrop-blur-sm font-mono text-[11px] uppercase tracking-[0.14em] text-[var(--alpine-snow)] hover:border-[var(--alpine-snow)] transition-colors cursor-pointer"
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
              className="fixed top-[74px] right-5 sm:right-8 lg:right-12 z-40 w-[min(90vw,310px)] bg-[rgba(26,20,50,0.92)] backdrop-blur-lg border border-[var(--rule-alpine-strong)] p-5"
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
                        className={`w-full flex items-center justify-between py-2.5 text-left transition-colors cursor-pointer ${active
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

        {/* Vertical Elevation Progress Rail — climbs BOTTOM → TOP (01 Base at bottom, 08 Summit at top!) */}
        <aside
          aria-label="Mountain ascent waypoint indicator"
          className="hidden md:flex fixed right-6 lg:right-9 top-1/2 -translate-y-1/2 z-20 flex-col-reverse items-end gap-4 select-none"
        >
          {/* Background vertical track + rising bottom-to-top golden progress fill */}
          <span
            aria-hidden="true"
            className="absolute right-[4.5px] top-1.5 bottom-1.5 w-[1px] bg-[var(--rule-alpine-strong)]"
          >
            <span
              className="absolute left-1/2 -translate-x-1/2 bottom-0 w-[2px] bg-[var(--summit-amber)] transition-all duration-500 ease-out"
              style={{ height: `${climbFillPct}%` }}
            />
          </span>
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
                  className={`font-mono text-[9.5px] uppercase tracking-[0.14em] transition-all duration-200 drop-shadow-[0_1px_6px_rgba(4,9,24,0.8)] ${active
                      ? "text-[var(--summit-amber-soft)] opacity-100 translate-x-0"
                      : "text-[var(--alpine-snow)]/85 opacity-0 translate-x-1 group-hover:opacity-100 group-hover:translate-x-0"
                    }`}
                >
                  {s.label}
                </span>
                <span
                  aria-hidden="true"
                  className={`relative z-10 w-[10px] h-[10px] rounded-full border transition-all duration-300 ${active
                      ? "bg-[var(--summit-amber)] border-[var(--summit-amber)] scale-125"
                      : climbed
                        ? "bg-[var(--summit-amber)]/80 border-[var(--summit-amber)]"
                        : "bg-[var(--alpine-void)]/85 border-[var(--alpine-snow)]/55 group-hover:border-[var(--summit-amber)]"
                    }`}
                />
              </button>
            );
          })}
        </aside>

        {/* Active Stage Viewport — boxes emerge from & shrink back onto their actual 3D terrain waypoint */}
        <main
          id="stage-content"
          className="relative z-10 h-full w-full flex items-center justify-center px-5 sm:px-8 md:px-14 pt-[66px] pb-[78px] pointer-events-none"
        >
          <AnimatePresence mode="wait" custom={motionOrigin}>
            <motion.section
              key={current.id}
              aria-label={current.title}
              custom={motionOrigin}
              variants={stageVariants}
              initial={hasMoved ? "initial" : false}
              animate="animate"
              exit="exit"
              style={{ transformOrigin: "center center" }}
              className="w-full max-w-[960px] flex justify-center pointer-events-auto will-change-transform"
            >
              <StageContent stepId={current.id} onNext={next} onJumpTo={goTo} />
            </motion.section>
          </AnimatePresence>
        </main>

        {/* Bottom Step Bar */}
        <footer className="fixed bottom-0 left-0 right-0 z-20 h-[66px] px-5 sm:px-8 lg:px-12 flex items-center justify-between gap-4 border-t border-[var(--rule-alpine)] bg-[rgba(26,20,50,0.48)] backdrop-blur-sm">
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
