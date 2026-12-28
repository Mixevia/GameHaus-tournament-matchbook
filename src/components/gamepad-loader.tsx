import { useCallback, useEffect, useRef, useState } from "react";
import { businessName } from "@/data/hub";

const LOADER_VIDEO_SRC = "/assets/aistudio/Controller_lighting_commercial_shot_29515a22_4b7636f4.mp4";
const SQUARE_TRACE_PATH = "M 18 14 H 82 L 75 82 H 11 Z";
const G_TRACE_PATH =
  "M 59 35 C 56 29 50 26 43 27 C 33 28 26 37 25 48 C 24 59 30 68 41 68 C 50 68 56 63 58 54 L 58.5 48 H 44";

function isDesktopDevice(): boolean {
  if (typeof window === "undefined") return false;
  const coarsePointer = window.matchMedia("(pointer: coarse)").matches;
  const mobileUa = /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(
    navigator.userAgent,
  );
  return !coarsePointer && !mobileUa && window.innerWidth >= 768;
}

export function GamepadLoader({ onComplete }: { onComplete: () => void }) {
  const rootRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const scrimRef = useRef<HTMLDivElement>(null);
  const logoWrapRef = useRef<HTMLDivElement>(null);
  const logoHaloRef = useRef<HTMLDivElement>(null);
  const logoBloomRef = useRef<SVGGElement>(null);
  const squareTraceRef = useRef<SVGPathElement>(null);
  const gTraceRef = useRef<SVGPathElement>(null);
  const squareFillRef = useRef<SVGPathElement>(null);
  const gFillRef = useRef<SVGPathElement>(null);
  const wordmarkClipRef = useRef<SVGRectElement>(null);
  const wordmarkFillRef = useRef<SVGTextElement>(null);
  const percentRef = useRef<HTMLSpanElement>(null);
  const finishedRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const [exiting, setExiting] = useState(false);
  const [releasing, setReleasing] = useState(false);
  const [isDesktop, setIsDesktop] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [isClimax, setIsClimax] = useState(false);

  const toggleSound = useCallback(
    (event: React.MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      const video = videoRef.current;
      if (!video || !isDesktop) return;
      const nextUnmuted = video.muted;
      video.muted = !nextUnmuted;
      if (nextUnmuted) {
        video.volume = 1;
        const p = video.play();
        if (p && typeof p.catch === "function") {
          p.catch(() => {
            video.muted = true;
            setSoundEnabled(false);
          });
        }
      }
      setSoundEnabled(nextUnmuted);
    },
    [isDesktop],
  );

  useEffect(() => {
    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      document.body.style.overflow = "";
      onCompleteRef.current();
    };

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      finish();
      return;
    }

    const desktop = isDesktopDevice();
    setIsDesktop(desktop);

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    let disposed = false;
    let timeline: { pause?: () => void } | undefined;

    const video = videoRef.current;
    const unlockSound = () => {
      if (!desktop || disposed || !video || !video.muted) return;
      video.muted = false;
      video.volume = 1;
      const playPromise = video.play();
      if (playPromise && typeof playPromise.then === "function") {
        playPromise
          .then(() => {
            if (!disposed) setSoundEnabled(true);
          })
          .catch(() => {
            video.muted = true;
            if (!disposed) setSoundEnabled(false);
          });
      } else {
        setSoundEnabled(true);
      }
    };

    if (video) {
      video.currentTime = 0;
      if (desktop) {
        video.muted = false;
        video.volume = 1;
        const playPromise = video.play();
        if (playPromise && typeof playPromise.then === "function") {
          playPromise
            .then(() => {
              if (!disposed) setSoundEnabled(true);
            })
            .catch(() => {
              // Autoplay with audio was blocked; fall back to muted playback until first interaction.
              if (disposed) return;
              video.muted = true;
              setSoundEnabled(false);
              const mutedPlay = video.play();
              if (mutedPlay && typeof mutedPlay.catch === "function") {
                mutedPlay.catch(() => {});
              }
            });
        } else {
          setSoundEnabled(true);
        }
      } else {
        video.muted = true;
        setSoundEnabled(false);
        const playPromise = video.play();
        if (playPromise && typeof playPromise.catch === "function") {
          playPromise.catch(() => {});
        }
      }
    }

    if (desktop) {
      window.addEventListener("pointerdown", unlockSound, { once: true, passive: true });
      window.addEventListener("keydown", unlockSound, { once: true, passive: true });
    }

    // Fade out chrome (such as the desktop sound toggle) when the solo-logo climax begins.
    const climaxTimer = window.setTimeout(() => {
      if (!disposed) setIsClimax(true);
    }, 5550);

    // Unlock scroll and pointer interaction as soon as the final dissolve starts so the handoff feels immediate and seamless.
    const releaseTimer = window.setTimeout(() => {
      if (disposed) return;
      setReleasing(true);
      document.body.style.overflow = previousOverflow;
    }, 6980);

    // Hard safety net so the loader can never trap a visitor on slow or restricted devices.
    const safetyTimer = window.setTimeout(() => {
      if (disposed) return;
      setExiting(true);
      window.setTimeout(finish, 650);
    }, 10200);

    const run = async () => {
      try {
        const anime = await import("animejs");
        if (disposed || !rootRef.current) return;

        const root = rootRef.current;
        const progressState = { value: 0 };

        const tl = anime.createTimeline({
          defaults: { ease: "outCubic" },
        });
        timeline = tl;

        // 1. Fade in the unlit logo silhouette over the opening controller shot.
        if (logoWrapRef.current) {
          tl.add(
            logoWrapRef.current,
            {
              opacity: [0, 1],
              scale: [0.95, 1],
              duration: 620,
            },
            0,
          );
        }

        if (percentRef.current) {
          tl.add(
            percentRef.current,
            {
              opacity: [0, 0.78],
              translateY: [8, 0],
              duration: 480,
            },
            200,
          );
        }

        // 2. Trace the GameHaus logo outline as the loading bar across the first ~5.5s.
        tl.add(
          progressState,
          {
            value: 100,
            duration: 5300,
            ease: "inOutCubic",
            onUpdate: () => {
              const p = Math.max(0, Math.min(100, progressState.value));
              const ratio = p / 100;

              if (squareTraceRef.current) {
                const sqRatio = Math.min(1, ratio / 0.55);
                squareTraceRef.current.style.strokeDashoffset = String(1 - sqRatio);
              }
              if (gTraceRef.current) {
                const gRatio = Math.max(0, Math.min(1, (ratio - 0.12) / 0.48));
                gTraceRef.current.style.strokeDashoffset = String(1 - gRatio);
              }
              if (wordmarkClipRef.current) {
                const textRatio = Math.max(0, Math.min(1, (ratio - 0.16) / 0.84));
                wordmarkClipRef.current.setAttribute("width", String(textRatio * 308));
              }
              if (percentRef.current) {
                percentRef.current.textContent = `${Math.round(p)}%`;
              }
            },
          },
          260,
        );

        // 3. Fade out video, audio (on desktop), scrim, and percentage into total darkness.
        if (videoRef.current) {
          tl.add(
            videoRef.current,
            {
              opacity: 0,
              duration: 1120,
              ease: "inOutSine",
            },
            5520,
          );

          if (desktop) {
            const audioFade = { volume: 1 };
            tl.add(
              audioFade,
              {
                volume: 0,
                duration: 1450,
                ease: "inOutSine",
                onUpdate: () => {
                  if (videoRef.current && !videoRef.current.muted) {
                    videoRef.current.volume = Math.max(0, Math.min(1, audioFade.volume));
                  }
                },
              },
              5600,
            );
          }
        }

        if (scrimRef.current) {
          tl.add(
            scrimRef.current,
            {
              opacity: 0,
              duration: 1000,
              ease: "inOutSine",
            },
            5520,
          );
        }

        if (percentRef.current) {
          tl.add(
            percentRef.current,
            {
              opacity: 0,
              translateY: -6,
              duration: 500,
              ease: "inOutSine",
            },
            5560,
          );
        }

        // 4. Light up the completed logo (fills ignite + neon lime halo blooms in total darkness).
        const fillTargets = [squareFillRef.current, wordmarkFillRef.current].filter(
          (el): el is SVGElement => Boolean(el),
        );
        if (fillTargets.length > 0) {
          tl.add(
            fillTargets,
            {
              opacity: [0, 1],
              duration: 820,
              ease: "inOutCubic",
            },
            5560,
          );
        }

        if (gFillRef.current) {
          tl.add(
            gFillRef.current,
            {
              opacity: [0, 1],
              duration: 620,
              ease: "inOutCubic",
            },
            5720,
          );
        }

        if (logoBloomRef.current) {
          tl.add(
            logoBloomRef.current,
            {
              opacity: [0.35, 1],
              duration: 860,
              ease: "inOutCubic",
            },
            5680,
          );
        }

        if (logoHaloRef.current) {
          tl.add(
            logoHaloRef.current,
            {
              opacity: [0, 0.92],
              scale: [0.8, 1.14],
              duration: 1080,
              ease: "inOutSine",
            },
            5680,
          );
        }

        // 5. Gently hold the solo glowing logo breathing forward in darkness.
        if (logoWrapRef.current) {
          tl.add(
            logoWrapRef.current,
            {
              scale: [1, 1.035],
              duration: 820,
              ease: "inOutSine",
            },
            6120,
          );
        }

        // 6. Softly dissolve the glowing logo outward while cross-fading the dark veil into the first page.
        if (logoWrapRef.current) {
          tl.add(
            logoWrapRef.current,
            {
              scale: [1.035, 1.11],
              opacity: [1, 0],
              duration: 820,
              ease: "inOutSine",
            },
            6920,
          );
        }

        if (logoHaloRef.current) {
          tl.add(
            logoHaloRef.current,
            {
              scale: [1.14, 1.48],
              opacity: [0.92, 0],
              duration: 980,
              ease: "inOutSine",
            },
            6880,
          );
        }

        tl.add(
          root,
          {
            opacity: [1, 0],
            duration: 1080,
            ease: "inOutSine",
            onComplete: () => {
              if (!disposed) {
                window.clearTimeout(safetyTimer);
                finish();
              }
            },
          },
          7020,
        );
      } catch {
        if (!disposed) {
          window.clearTimeout(safetyTimer);
          setExiting(true);
          window.setTimeout(finish, 650);
        }
      }
    };

    void run();

    return () => {
      disposed = true;
      window.clearTimeout(climaxTimer);
      window.clearTimeout(releaseTimer);
      window.clearTimeout(safetyTimer);
      window.removeEventListener("pointerdown", unlockSound);
      window.removeEventListener("keydown", unlockSound);
      timeline?.pause?.();
      if (video) {
        video.pause();
      }
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  return (
    <>
      <noscript>
        <style>{`.gamepad-loader{display:none!important}`}</style>
      </noscript>
      <div
        ref={rootRef}
        className={`gamepad-loader ${releasing ? "is-releasing" : ""} ${exiting ? "is-exiting" : ""}`}
        role="status"
        aria-live="polite"
        aria-label={`Loading ${businessName}`}
      >
        <video
          ref={videoRef}
          className="gamepad-loader-video"
          src={LOADER_VIDEO_SRC}
          autoPlay
          muted={!isDesktop}
          playsInline
          preload="auto"
          aria-hidden="true"
        />
        <div ref={scrimRef} className="gamepad-loader-scrim" aria-hidden="true" />

        {isDesktop && (
          <button
            type="button"
            className={`loader-sound-btn ${isClimax ? "is-climax" : ""}`}
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute intro sound" : "Unmute intro sound"}
          >
            {soundEnabled ? (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
                <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
              </svg>
            ) : (
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
                <line x1="23" y1="9" x2="17" y2="15" />
                <line x1="17" y1="9" x2="23" y2="15" />
              </svg>
            )}
            <span>{soundEnabled ? "Sound on" : "Enable sound"}</span>
          </button>
        )}

        <div className="gamepad-loader-inner">
          <div ref={logoWrapRef} className="loader-logo-stage">
            <div ref={logoHaloRef} className="loader-logo-halo" aria-hidden="true" />
            <svg
              className="loader-logo-svg"
              viewBox="0 0 404 96"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              aria-hidden="true"
            >
              <defs>
                <clipPath id="loader-wordmark-clip">
                  <rect ref={wordmarkClipRef} x="92" y="0" width="0" height="96" />
                </clipPath>
                <filter id="loader-logo-glow" x="-30%" y="-40%" width="160%" height="180%">
                  <feGaussianBlur stdDeviation="3.8" result="blur1" />
                  <feGaussianBlur stdDeviation="8" result="blur2" />
                  <feMerge>
                    <feMergeNode in="blur2" />
                    <feMergeNode in="blur1" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>

              {/* Base dim blueprint outline visible from frame 1 */}
              <g opacity="0.38">
                <path
                  d={SQUARE_TRACE_PATH}
                  stroke="#9ba68a"
                  strokeWidth="1.6"
                  strokeLinejoin="round"
                />
                <path
                  d={G_TRACE_PATH}
                  stroke="#9ba68a"
                  strokeWidth="2.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                />
                <text
                  x="96"
                  y="70"
                  className="loader-logo-wordmark-text"
                  fill="none"
                  stroke="#9ba68a"
                  strokeWidth="1.2"
                >
                  {businessName}
                </text>
              </g>

              {/* Ignited solid fills that fade in during the solo-logo climax */}
              <path ref={squareFillRef} d={SQUARE_TRACE_PATH} fill="#d6f25a" opacity="0" />
              <path
                ref={gFillRef}
                d={G_TRACE_PATH}
                stroke="#0b0d09"
                strokeWidth="7.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                opacity="0"
              />
              <text
                ref={wordmarkFillRef}
                x="96"
                y="70"
                className="loader-logo-wordmark-text"
                fill="#f4f2ea"
                opacity="0"
              >
                {businessName}
              </text>

              {/* Progressive lime glowing trace acting as the loading bar */}
              <g ref={logoBloomRef} filter="url(#loader-logo-glow)" opacity="0.9">
                <path
                  ref={squareTraceRef}
                  d={SQUARE_TRACE_PATH}
                  pathLength="1"
                  stroke="#d6f25a"
                  strokeWidth="2.8"
                  strokeLinejoin="round"
                  strokeDasharray="1"
                  strokeDashoffset="1"
                />
                <path
                  ref={gTraceRef}
                  d={G_TRACE_PATH}
                  pathLength="1"
                  stroke="#d6f25a"
                  strokeWidth="3.6"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeDasharray="1"
                  strokeDashoffset="1"
                />
                <g clipPath="url(#loader-wordmark-clip)">
                  <text
                    x="96"
                    y="70"
                    className="loader-logo-wordmark-text"
                    fill="#d6f25a"
                    fillOpacity="0.18"
                    stroke="#d6f25a"
                    strokeWidth="2.2"
                  >
                    {businessName}
                  </text>
                </g>
              </g>
            </svg>
          </div>

          <span ref={percentRef} className="loader-percent tabular-nums">
            0%
          </span>
        </div>
      </div>
    </>
  );
}
