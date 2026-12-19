"use client";

import { useEffect, useRef, useState } from "react";

export function BackgroundAudio({ src = "/song.mp3", volume = 0.45 }) {
  const audioRef = useRef(null);
  const userMutedRef = useRef(false);
  const [muted, setMuted] = useState(false);

  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;

    audio.volume = volume;
    audio.muted = false;

    const unlockEvents = ["pointerdown", "keydown", "touchstart", "wheel"];

    const removeUnlockListeners = () => {
      unlockEvents.forEach((evt) =>
        window.removeEventListener(evt, handleFirstGesture)
      );
    };

    const tryPlay = () => {
      if (userMutedRef.current || !audio) return;
      const promise = audio.play();
      if (promise && typeof promise.then === "function") {
        promise
          .then(() => {
            removeUnlockListeners();
          })
          .catch(() => {
            // Browser blocked autoplay until first user gesture; keep listeners active.
          });
      }
    };

    function handleFirstGesture(e) {
      // Ignore clicks directly on the mute toggle button itself so it handles state cleanly.
      if (e.target?.closest?.("[data-audio-toggle]")) return;
      if (userMutedRef.current) {
        removeUnlockListeners();
        return;
      }
      tryPlay();
    }

    // Attempt autoplay immediately (enabled by default)
    tryPlay();

    // Fallback: start automatically on first user gesture if autoplay was blocked
    unlockEvents.forEach((evt) =>
      window.addEventListener(evt, handleFirstGesture, { passive: true })
    );

    return () => {
      removeUnlockListeners();
    };
  }, [volume]);

  const toggleMute = () => {
    const audio = audioRef.current;
    if (!audio) return;

    // If enabled by default but autoplay was blocked (still paused), start playing on click
    if (!muted && audio.paused) {
      userMutedRef.current = false;
      audio.muted = false;
      audio.play().catch(() => {});
      return;
    }

    const nextMuted = !muted;
    userMutedRef.current = nextMuted;
    audio.muted = nextMuted;
    setMuted(nextMuted);

    if (nextMuted) {
      audio.pause();
    } else {
      audio.play().catch(() => {});
    }
  };

  return (
    <>
      <audio
        ref={audioRef}
        src={src}
        loop
        autoPlay
        playsInline
        preload="auto"
      />
      <button
        type="button"
        data-audio-toggle="true"
        onClick={toggleMute}
        aria-pressed={muted}
        aria-label={muted ? "Unmute background music" : "Mute background music"}
        title={muted ? "Unmute music" : "Mute music"}
        className="chamfer-btn inline-flex items-center justify-center w-9 h-9 border border-[var(--rule-alpine-strong)] bg-[rgba(26,20,50,0.48)] backdrop-blur-sm text-[var(--alpine-snow)] hover:border-[var(--summit-amber)] hover:text-[var(--summit-amber-soft)] transition-colors cursor-pointer shrink-0"
      >
        {muted ? (
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <line x1="23" y1="9" x2="17" y2="15" />
            <line x1="17" y1="9" x2="23" y2="15" />
          </svg>
        ) : (
          <svg
            viewBox="0 0 24 24"
            className="w-4 h-4"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.75"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M11 5L6 9H2v6h4l5 4V5z" />
            <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
            <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
          </svg>
        )}
      </button>
    </>
  );
}
