import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Gamepad2, Trophy } from "lucide-react";
import { InstallGameHaus } from "@/components/install-gamehaus";
import { RoomWireframeSvg } from "@/components/room-wireframe-svg";
import {
  type BookingDetails,
  rates,
  slot,
  sprintEntriesOpen,
  sprintRulesHref,
} from "@/data/hub";

export type BookRequestOptions = {
  rateId?: BookingDetails["rateId"];
  sprint?: boolean;
};

const FRAME_COUNT = 30;
const HEADLINE_PLAIN = "Book the screen. Or enter ";
const HEADLINE_ACCENT = "the sprint.";
const FULL_HEADLINE = HEADLINE_PLAIN + HEADLINE_ACCENT;
const SPRINT_LETTERS = ["S", "P", "R", "I", "N", "T"] as const;

const clamp01 = (v: number) => Math.max(0, Math.min(1, v));
const range = (v: number, start: number, end: number) => clamp01((v - start) / (end - start));

function ActionButton({
  children,
  sprint = false,
  rateId,
  className = "",
  onBookRequest,
}: {
  children: React.ReactNode;
  sprint?: boolean;
  rateId?: BookingDetails["rateId"];
  className?: string;
  onBookRequest: (options: BookRequestOptions) => void;
}) {
  const closedSprint = sprint && !sprintEntriesOpen;
  if (closedSprint) {
    return (
      <a
        href={sprintRulesHref}
        target="_blank"
        rel="noreferrer"
        className={`action action-orange ${className}`}
      >
        <span className="whitespace-nowrap">Ask about sprint rules</span>
        <ArrowUpRight size={18} aria-hidden="true" />
      </a>
    );
  }
  return (
    <a
      href="#book"
      onClick={(event) => {
        event.preventDefault();
        onBookRequest({ ...(rateId ? { rateId } : {}), sprint });
      }}
      className={`action ${sprint ? "action-orange" : "action-lime"} ${className}`}
    >
      <span className="whitespace-nowrap">{children}</span>
      <ArrowUpRight size={18} aria-hidden="true" />
    </a>
  );
}

function TicketEdge() {
  return (
    <div className="ticket-edge" aria-hidden="true">
      <svg viewBox="0 0 1440 36" preserveAspectRatio="none" className="w-full h-9 block">
        <path
          d="M0 36 L0 12 L42 12 C48 22 60 22 66 12 L696 12 C704 26 736 26 744 12 L1374 12 C1380 22 1392 22 1398 12 L1440 12 L1440 36 Z"
          fill="#F2EFE6"
        />
        <line
          x1="80"
          y1="26"
          x2="1360"
          y2="26"
          stroke="#12140F"
          strokeOpacity="0.16"
          strokeWidth="1"
          strokeDasharray="6 8"
        />
      </svg>
    </div>
  );
}

function BracketOverlaySvg({ progress }: { progress: number }) {
  const draw = range(progress, 0.08, 0.92);
  const strokeProps = (start: number, end: number) => {
    const p = range(draw, start, end);
    return {
      pathLength: 100,
      strokeDasharray: "100",
      strokeDashoffset: `${(1 - p) * 100}`,
      style: { opacity: p > 0 ? 1 : 0 },
    };
  };

  return (
    <svg
      viewBox="0 0 720 340"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="bracket-overlay-svg"
      role="img"
      aria-label="Illustrative eight-player single-elimination bracket"
    >
      {/* Solid dark backing masks the TV wireframe crossed lines cleanly */}
      <rect
        x="1"
        y="1"
        width="718"
        height="338"
        rx="2"
        fill="#0C0E0B"
        fillOpacity="0.96"
        stroke="#32372C"
        strokeWidth="1.5"
      />

      {/* Quarterfinal slots */}
      <g stroke="#D6F25A" strokeWidth="1.8" strokeLinecap="square">
        <path id="bracket-q1-slot" d="M36 44 H144 M36 86 H144 M144 44 V86" {...strokeProps(0, 0.25)} />
        <path id="bracket-q2-slot" d="M36 122 H144 M36 164 H144 M144 122 V164" {...strokeProps(0.05, 0.3)} />
        <path id="bracket-q3-slot" d="M36 200 H144 M36 242 H144 M144 200 V242" {...strokeProps(0.1, 0.35)} />
        <path id="bracket-q4-slot" d="M36 278 H144 M36 314 H144 M144 278 V314" {...strokeProps(0.15, 0.4)} />
      </g>

      {/* Connectors Q -> S */}
      <g stroke="#FF5A1F" strokeWidth="1.8" strokeLinecap="square">
        <path id="bracket-qs-1" d="M144 65 H204 V143 H144 M204 104 H284" {...strokeProps(0.28, 0.56)} />
        <path id="bracket-qs-2" d="M144 221 H204 V296 H144 M204 258 H284" {...strokeProps(0.32, 0.6)} />
      </g>

      {/* Semifinal slots */}
      <g stroke="#F2EFE6" strokeWidth="1.8" strokeLinecap="square">
        <path id="bracket-s1-slot" d="M284 78 H392 M284 130 H392 M392 78 V130" {...strokeProps(0.42, 0.66)} />
        <path id="bracket-s2-slot" d="M284 232 H392 M284 284 H392 M392 232 V284" {...strokeProps(0.46, 0.7)} />
      </g>

      {/* Connectors S -> Final */}
      <g stroke="#FF5A1F" strokeWidth="2.2" strokeLinecap="square">
        <path id="bracket-sf-1" d="M392 104 H462 V258 H392 M462 181 H534" {...strokeProps(0.58, 0.84)} />
      </g>

      {/* Final slot */}
      <g stroke="#D6F25A" strokeWidth="2.4" strokeLinecap="square">
        <rect id="bracket-final-slot" x="534" y="148" width="150" height="66" rx="2" {...strokeProps(0.72, 0.96)} />
      </g>

      {/* Clean unboxed labels */}
      <g
        fill="#A7A99C"
        fontSize="12"
        fontFamily="Figtree, sans-serif"
        fontWeight="600"
        letterSpacing="1.2"
        style={{ opacity: range(draw, 0.12, 0.45) }}
      >
        <text x="36" y="28">QUARTERS</text>
        <text x="284" y="28">SEMIS</text>
        <text x="534" y="28" fill="#D6F25A">FINAL</text>
      </g>

      <g
        fill="#F2EFE6"
        fontSize="13"
        fontFamily="Figtree, sans-serif"
        style={{ opacity: range(draw, 0.25, 0.55) }}
      >
        <text x="44" y="61">Player 1 / 2</text>
        <text x="44" y="139">Player 3 / 4</text>
        <text x="44" y="217">Player 5 / 6</text>
        <text x="44" y="295">Player 7 / 8</text>
      </g>

      <g
        fill="#F2EFE6"
        fontSize="13"
        fontFamily="Figtree, sans-serif"
        style={{ opacity: range(draw, 0.52, 0.78) }}
      >
        <text x="294" y="109">Winner 1 / 2</text>
        <text x="294" y="263">Winner 3 / 4</text>
      </g>

      <g
        fill="#D6F25A"
        fontSize="16"
        fontFamily="Oswald, sans-serif"
        fontWeight="600"
        letterSpacing="0.8"
        style={{ opacity: range(draw, 0.78, 1) }}
      >
        <text x="560" y="187">CHAMPION</text>
      </g>
    </svg>
  );
}

function useEnvironmentPrefs() {
  const [reducedMotion, setReducedMotion] = useState(false);
  const [dataSaver, setDataSaver] = useState(false);

  useEffect(() => {
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const syncMotion = () => setReducedMotion(mq.matches);
    syncMotion();
    mq.addEventListener("change", syncMotion);

    const conn = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection;
    setDataSaver(Boolean(conn?.saveData));

    return () => mq.removeEventListener("change", syncMotion);
  }, []);

  return { reducedMotion, dataSaver };
}

function frameUrl(kind: "push" | "scan", index: number) {
  return `/media/frames/${kind}/${String(index).padStart(2, "0")}.webp`;
}

export function SignatureSequence({
  heroRef,
  onBookRequest,
}: {
  heroRef: React.RefObject<HTMLElement | null>;
  onBookRequest: (options: BookRequestOptions) => void;
}) {
  const { reducedMotion, dataSaver } = useEnvironmentPrefs();
  const stageARef = useRef<HTMLElement>(null);
  const stageBRef = useRef<HTMLElement>(null);
  const priceRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  const pushFramesRef = useRef<(HTMLImageElement | null)[]>([]);
  const scanFramesRef = useRef<(HTMLImageElement | null)[]>([]);
  const scanStartedRef = useRef(false);
  const stageAProgressRef = useRef(0);
  const lastDrawKeyRef = useRef<string>("");

  const [typedCount, setTypedCount] = useState(FULL_HEADLINE.length);
  const [stageAProgress, setStageAProgress] = useState(0);
  const [stageBProgress, setStageBProgress] = useState(0);
  const [pricesEntered, setPricesEntered] = useState(false);
  const [framesReady, setFramesReady] = useState(false);
  const [scanLoadedCount, setScanLoadedCount] = useState(0);

  // Brief typing effect under 1.2s; full headline starts visible in SSR HTML for no-JS readability.
  useEffect(() => {
    if (reducedMotion) {
      setTypedCount(FULL_HEADLINE.length);
      return;
    }
    const total = FULL_HEADLINE.length;
    const durationMs = 1050;
    let start: number | null = null;
    let raf = 0;

    setTypedCount(1);
    const step = (ts: number) => {
      if (start === null) start = ts;
      const ratio = clamp01((ts - start) / durationMs);
      const next = Math.max(1, Math.round(ratio * total));
      setTypedCount(next);
      if (ratio < 1) {
        raf = requestAnimationFrame(step);
      }
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [reducedMotion]);

  // Initial loader: fetch only the first (push) frame set (skipped on reduced motion or data saver).
  useEffect(() => {
    if (reducedMotion || dataSaver) return;
    let cancelled = false;
    pushFramesRef.current = new Array(FRAME_COUNT).fill(null);
    scanFramesRef.current = new Array(FRAME_COUNT).fill(null);
    scanStartedRef.current = false;
    setScanLoadedCount(0);

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = "async";
      img.src = frameUrl("push", i);
      img.onload = () => {
        if (cancelled) return;
        pushFramesRef.current[i] = img;
        if (i === 0) {
          setFramesReady(true);
        }
      };
    }

    return () => {
      cancelled = true;
    };
  }, [reducedMotion, dataSaver]);

  const shouldLoadScan = stageAProgress >= 0.08;

  // Deferred loader: fetch the second (scan) frame set only once the visitor scrolls into Stage A.
  useEffect(() => {
    if (reducedMotion || dataSaver || !shouldLoadScan || scanStartedRef.current) return;
    scanStartedRef.current = true;
    let cancelled = false;

    for (let i = 0; i < FRAME_COUNT; i++) {
      const img = new Image();
      img.decoding = "async";
      img.src = frameUrl("scan", i);
      img.onload = () => {
        if (cancelled) return;
        scanFramesRef.current[i] = img;
        if (i === 0 || i === FRAME_COUNT - 1 || stageAProgressRef.current >= 0.34) {
          setScanLoadedCount((count) => count + 1);
        }
      };
    }

    return () => {
      cancelled = true;
    };
  }, [shouldLoadScan, reducedMotion, dataSaver]);

  // Native scroll-driven progress for Stage A (Moments 1–3) & Stage B (Moments 5–6).
  useEffect(() => {
    if (reducedMotion) return;
    let raf = 0;

    const measure = () => {
      raf = 0;
      const vh = window.innerHeight || 1;

      if (stageARef.current) {
        const rect = stageARef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        const nextProgress = clamp01(-rect.top / scrollable);
        stageAProgressRef.current = nextProgress;
        setStageAProgress(nextProgress);
      }

      if (stageBRef.current) {
        const rect = stageBRef.current.getBoundingClientRect();
        const scrollable = Math.max(1, rect.height - vh);
        setStageBProgress(clamp01(-rect.top / scrollable));
      }
    };

    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(measure);
    };

    measure();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll, { passive: true });
    return () => {
      if (raf) cancelAnimationFrame(raf);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, [reducedMotion]);

  // Draw the active frame on canvas (covers viewport cleanly like object-cover).
  useEffect(() => {
    if (reducedMotion || dataSaver || !framesReady) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const p = stageAProgress;
    let img: HTMLImageElement | null = null;
    let key = "";

    if (p < 0.34) {
      const idx = Math.min(FRAME_COUNT - 1, Math.round(range(p, 0, 0.34) * (FRAME_COUNT - 1)));
      if (pushFramesRef.current[idx]) {
        img = pushFramesRef.current[idx];
        key = `push-${idx}`;
      } else {
        img = pushFramesRef.current[0] ?? null;
        key = "push-0";
      }
    } else {
      const idx = Math.min(FRAME_COUNT - 1, Math.round(range(p, 0.34, 0.78) * (FRAME_COUNT - 1)));
      if (scanFramesRef.current[idx]) {
        img = scanFramesRef.current[idx];
        key = `scan-${idx}`;
      } else if (scanFramesRef.current[0]) {
        img = scanFramesRef.current[0];
        key = "scan-0";
      } else {
        img = pushFramesRef.current[FRAME_COUNT - 1] ?? pushFramesRef.current[0] ?? null;
        key = pushFramesRef.current[FRAME_COUNT - 1] ? `push-${FRAME_COUNT - 1}` : "push-0";
      }
    }

    if (!img || !img.complete || img.naturalWidth === 0) return;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(canvas.clientWidth * dpr));
    const h = Math.max(1, Math.round(canvas.clientHeight * dpr));

    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
      lastDrawKeyRef.current = "";
    }

    if (lastDrawKeyRef.current === key) return;
    lastDrawKeyRef.current = key;

    const iw = img.naturalWidth;
    const ih = img.naturalHeight;
    const scale = Math.max(w / iw, h / ih);
    const dw = iw * scale;
    const dh = ih * scale;
    const dx = (w - dw) / 2;
    const dy = (h - dh) / 2;

    ctx.clearRect(0, 0, w, h);
    ctx.drawImage(img, dx, dy, dw, dh);
  }, [stageAProgress, reducedMotion, dataSaver, framesReady, scanLoadedCount]);

  // Price cards reveal in sequence once.
  useEffect(() => {
    if (reducedMotion) {
      setPricesEntered(true);
      return;
    }
    const el = priceRef.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          setPricesEntered(true);
          io.disconnect();
        }
      },
      { threshold: 0.18 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [reducedMotion]);

  const renderTypedHeadline = () => {
    const typingDone = typedCount >= FULL_HEADLINE.length;
    if (typingDone || reducedMotion) {
      return (
        <>
          Book the screen. Or enter <span className="text-lime">the sprint.</span>
        </>
      );
    }
    const shown = FULL_HEADLINE.slice(0, typedCount);
    const tailLen = Math.min(3, shown.length);
    const stable = shown.slice(0, shown.length - tailLen);
    const fresh = shown.slice(shown.length - tailLen);
    return (
      <>
        <span className="sr-only">{FULL_HEADLINE}</span>
        <span aria-hidden="true">
          {stable}
          <span className="text-lime">{fresh}</span>
        </span>
      </>
    );
  };

  // Opacity & motion envelopes for Stage A (Moments 1, 2, 3)
  const arriveOpacity = 1 - range(stageAProgress, 0.24, 0.36);
  const scanLineProgress = range(stageAProgress, 0.34, 0.72);
  const scanCopyOpacity =
    range(stageAProgress, 0.36, 0.46) * (1 - range(stageAProgress, 0.68, 0.78));
  const darkCopyOpacity = range(stageAProgress, 0.74, 0.86);
  const darkScrimOpacity = range(stageAProgress, 0.68, 0.88) * 0.62;
  const sofaMaskOpacity = range(stageAProgress, 0.32, 0.42) * (1 - range(stageAProgress, 0.72, 0.82));

  // Opacity & motion envelopes for Stage B (Moments 5, 6)
  const sprintGather = range(stageBProgress, 0.04, 0.46);
  const orangeExit = range(stageBProgress, 0.5, 0.62);
  const bracketReveal = range(stageBProgress, 0.54, 0.98);

  if (reducedMotion) {
    return (
      <div className="signature-reduced">
        {/* Moment 1: Arrive */}
        <section ref={heroRef} className="reduced-hero" aria-label="Welcome">
          <figure className="reduced-hero-media">
            <picture>
              <source media="(max-width: 639px)" srcSet="/media/hero-mobile.webp" />
              <img
                src="/media/hero-desktop.webp"
                width={1280}
                height={720}
                alt="GameHaus gaming setup with one 43-inch TV, one PS4, and two controllers"
                className="hero-media-img"
                referrerPolicy="no-referrer"
              />
            </picture>
            <figcaption className="media-caption">Illustration</figcaption>
          </figure>
          <div className="wrap reduced-hero-copy">
            <p className="eyebrow">Uganda · Pop-up console sessions</p>
            <h1>
              Book the screen. Or enter <span className="text-lime">the sprint.</span>
            </h1>
            <p className="hero-description">
              Your friends. One screen. A proper game. PS4 sessions and weekend sprints, paid the
              same day by mobile money.
            </p>
            <div className="hero-actions">
              <ActionButton onBookRequest={onBookRequest}>Book a session</ActionButton>
              <ActionButton sprint onBookRequest={onBookRequest}>Enter the sprint</ActionButton>
            </div>
            {!sprintEntriesOpen && (
              <p className="booking-send-note">
                Sprint entries pending published rules. Session bookings are open.
              </p>
            )}
            <InstallGameHaus />
            <p className="equipment-line">
              <span>Bring a rival</span>
              <span aria-hidden="true">·</span>
              <span>Big-screen matches</span>
              <span aria-hidden="true">·</span>
              <span>Bragging rights</span>
            </p>
          </div>
        </section>

        {/* Moment 2 & 3: Wireframe + Dark statement */}
        <section className="reduced-wireframe section">
          <div className="wrap reduced-wireframe-inner">
            <div className="wireframe-frame">
              <img
                src="/media/wireframe-still.webp"
                width={960}
                height={540}
                alt="Wireframe outline of the TV, PS4, stand, and two controllers"
                className="w-full h-auto block"
                referrerPolicy="no-referrer"
              />
            </div>
            <div className="reduced-wireframe-copy">
              <p className="eyebrow">One screen. Two pads.</p>
              <h2>Your friends. Your match.</h2>
              <p className="booking-intro">
                {slot.when} · {slot.where}. {slot.whereNote}
              </p>
            </div>
          </div>
        </section>

        {/* Moment 4: Light match-ticket prices */}
        <section id="price" ref={priceRef} className="ticket-chapter" aria-labelledby="price-title">
          <TicketEdge />
          <div className="ticket-body">
            <div className="wrap">
              <div className="section-heading">
                <div>
                  <p className="eyebrow ticket-eyebrow">01. Pick your play</p>
                  <h2 id="price-title" className="ticket-title">
                    Pick your play
                  </h2>
                </div>
                <span className="ticket-meta">All prices in UGX · Confirmed on WhatsApp</span>
              </div>
              <ul className="ticket-price-grid">
                {rates.map((rate, i) => (
                  <li
                    key={rate.id}
                    className={`ticket-card ${rate.id === "sprint" ? "ticket-card-sprint" : ""}`}
                  >
                    <div className="ticket-card-top">
                      <span>0{i + 1} · {rate.id === "sprint" ? "Competition" : "Session"}</span>
                      {rate.id === "sprint" ? <Trophy size={20} /> : <Gamepad2 size={20} />}
                    </div>
                    <h3>{rate.name}</h3>
                    <p className="ticket-amount tabular-nums">
                      <span>UGX</span>
                      {rate.price.toLocaleString("en-UG")}
                    </p>
                    <p className="ticket-note">{rate.note}</p>
                    <ActionButton
                      sprint={rate.id === "sprint"}
                      rateId={rate.id}
                      onBookRequest={onBookRequest}
                    >
                      {rate.id === "sprint" ? "Enter the sprint" : `Book ${rate.name.toLowerCase()}`}
                    </ActionButton>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* Moment 5: Orange grid SPRINT */}
        <section className="orange-sprint-static">
          <div className="orange-grid-bg" aria-hidden="true" />
          <div className="wrap orange-sprint-inner">
            <p className="orange-kicker">Weekend tournament · UGX 15,000 entry</p>
            <p className="sprint-wordmark" aria-label="SPRINT">
              SPRINT
            </p>
          </div>
        </section>

        {/* Moment 6: Bracket */}
        <section className="section reduced-bracket">
          <div className="wrap">
            <div className="bracket-stage-head">
              <h2>Who takes it?</h2>
              <div className="hero-actions">
                <ActionButton onBookRequest={onBookRequest}>Book a session</ActionButton>
                <ActionButton sprint onBookRequest={onBookRequest}>Enter the sprint</ActionButton>
              </div>
            </div>
            <BracketOverlaySvg progress={1} />
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="signature-sequence">
      {/* Stage A: Moments 1 (Arrive), 2 (Scan), 3 (Dark) */}
      <section ref={stageARef} className="stage-a" aria-label="GameHaus showcase">
        <div className="sticky-viewport">
          {/* Base fallback hero still (always loaded instantly, < 30 KB) */}
          <picture className="stage-layer stage-still">
            <source media="(max-width: 639px)" srcSet="/media/hero-mobile.webp" />
            <img
              src="/media/hero-desktop.webp"
              width={1280}
              height={720}
              fetchPriority="high"
              alt="GameHaus gaming setup with one 43-inch TV, one PS4, and two controllers"
              className="stage-media"
              referrerPolicy="no-referrer"
            />
          </picture>

          {/* Data-saver / fallback wireframe wipe (no 60-frame download needed) */}
          {(dataSaver || !framesReady) && (
            <div
              className="stage-layer stage-wireframe-fallback"
              style={{
                clipPath: `inset(0 ${Math.round((1 - scanLineProgress) * 100)}% 0 0)`,
              }}
              aria-hidden="true"
            >
              <img
                src="/media/wireframe-still.webp"
                alt=""
                className="stage-media"
                referrerPolicy="no-referrer"
              />
              <RoomWireframeSvg className="stage-svg-overlay" />
            </div>
          )}

          {/* Data-saver lime scan beam line */}
          {(dataSaver || !framesReady) && scanLineProgress > 0.01 && scanLineProgress < 0.99 && (
            <div
              className="scan-beam-line"
              style={{
                transform: `translate3d(${scanLineProgress * 100}vw, 0, 0)`,
              }}
              aria-hidden="true"
            />
          )}

          {/* Full 60-frame WebP scroll canvas */}
          {!dataSaver && (
            <canvas
              ref={canvasRef}
              className={`stage-layer stage-canvas ${framesReady ? "is-ready" : ""}`}
              aria-hidden="true"
            />
          )}

          {/* Masks the stray foreground sofa edge during mid-scan without touching controllers */}
          <div
            className="stage-layer sofa-mask"
            style={{ opacity: sofaMaskOpacity }}
            aria-hidden="true"
          />

          {/* Contrast scrim for text legibility */}
          <div
            className="stage-layer stage-scrim"
            style={{ opacity: Math.min(1, 0.55 + darkScrimOpacity) }}
            aria-hidden="true"
          />

          {/* Moment 1: Arrive overlay */}
          <div
            ref={heroRef as React.RefObject<HTMLDivElement>}
            className="stage-overlay stage-arrive"
            style={{
              opacity: arriveOpacity,
              transform: `translate3d(0, ${-range(stageAProgress, 0.2, 0.36) * 28}px, 0)`,
              pointerEvents: arriveOpacity > 0.2 ? "auto" : "none",
            }}
          >
            <div className="wrap stage-arrive-inner">
              <p className="eyebrow">Uganda · Pop-up console sessions</p>
              <h1>{renderTypedHeadline()}</h1>
              <p className="hero-description">
                Your friends. One screen. A proper game. PS4 sessions and weekend sprints, paid the
                same day by mobile money.
              </p>
              <div className="hero-actions">
                <ActionButton onBookRequest={onBookRequest}>Book a session</ActionButton>
                <ActionButton sprint onBookRequest={onBookRequest}>Enter the sprint</ActionButton>
              </div>
              {!sprintEntriesOpen && (
                <p className="booking-send-note">
                  Sprint entries pending published rules. Session bookings are open.
                </p>
              )}
              <div className="hero-install-row">
                <InstallGameHaus />
                <p className="equipment-line">
                  <span>Bring a rival</span>
                  <span aria-hidden="true">·</span>
                  <span>Big-screen matches</span>
                  <span aria-hidden="true">·</span>
                  <span>Bragging rights</span>
                </p>
              </div>
            </div>
            <span className="media-caption">Illustration</span>
          </div>

          {/* Moment 2: Scan statement */}
          <div
            className="stage-overlay stage-center-copy"
            style={{
              opacity: scanCopyOpacity,
              transform: `translate3d(0, ${(1 - range(stageAProgress, 0.36, 0.48)) * 22}px, 0)`,
              pointerEvents: "none",
            }}
          >
            <div className="wrap stage-statement">
              <p className="eyebrow">The setup</p>
              <h2>One screen. Two pads.</h2>
            </div>
          </div>

          {/* Moment 3: Dark statement */}
          <div
            className="stage-overlay stage-center-copy"
            style={{
              opacity: darkCopyOpacity,
              transform: `translate3d(0, ${(1 - range(stageAProgress, 0.74, 0.86)) * 24}px, 0)`,
              pointerEvents: darkCopyOpacity > 0.2 ? "auto" : "none",
            }}
          >
            <div className="wrap stage-statement">
              <p className="eyebrow">Next weekend · Pop-up</p>
              <h2>Your friends. Your match.</h2>
              <p className="stage-subcopy">{slot.whereNote}</p>
            </div>
          </div>

          {/* Slim pinned action bar while scrolling Moments 2–3 (desktop + tablet) */}
          {stageAProgress > 0.28 && (
            <div className="stage-pinned-actions" aria-label="Quick booking actions">
              <ActionButton onBookRequest={onBookRequest}>Book a session</ActionButton>
              <ActionButton sprint onBookRequest={onBookRequest}>Enter the sprint</ActionButton>
            </div>
          )}
        </div>
      </section>

      {/* Moment 4: Light Match-Ticket Prices Panel */}
      <section
        id="price"
        ref={priceRef}
        className={`ticket-chapter ${pricesEntered ? "is-entered" : ""}`}
        aria-labelledby="price-title"
      >
        <TicketEdge />
        <div className="ticket-body">
          <div className="wrap">
            <div className="section-heading">
              <div>
                <p className="eyebrow ticket-eyebrow">01. Straight-up rates</p>
                <h2 id="price-title" className="ticket-title">
                  Pick your play
                </h2>
              </div>
              <span className="ticket-meta">All prices in UGX · Confirmed on WhatsApp</span>
            </div>
            <ul className="ticket-price-grid">
              {rates.map((rate, i) => (
                <li
                  key={rate.id}
                  className={`ticket-card ${rate.id === "sprint" ? "ticket-card-sprint" : ""}`}
                  style={{ transitionDelay: `${i * 95}ms` }}
                >
                  <div className="ticket-card-top">
                    <span>
                      0{i + 1} · {rate.id === "sprint" ? "Weekend sprint" : "Session"}
                    </span>
                    {rate.id === "sprint" ? <Trophy size={20} /> : <Gamepad2 size={20} />}
                  </div>
                  <h3>{rate.name}</h3>
                  <p className="ticket-amount tabular-nums">
                    <span>UGX</span>
                    {rate.price.toLocaleString("en-UG")}
                  </p>
                  <p className="ticket-note">{rate.note}</p>
                  <ActionButton
                    sprint={rate.id === "sprint"}
                    rateId={rate.id}
                    onBookRequest={onBookRequest}
                  >
                    {rate.id === "sprint"
                      ? "Enter the sprint"
                      : `Book ${rate.name.toLowerCase()}`}
                  </ActionButton>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* Stage B: Moments 5 (Orange Grid SPRINT) & 6 (SVG Bracket over TV wireframe) */}
      <section ref={stageBRef} className="stage-b" aria-label="Weekend sprint reveal">
        <div className="sticky-viewport stage-b-viewport">
          {/* Background wireframe TV + dark scrim behind bracket */}
          <div className="stage-layer stage-bracket-bg">
            <img
              src="/media/wireframe-still.webp"
              alt=""
              className="stage-media"
              style={{ opacity: 0.35 }}
              referrerPolicy="no-referrer"
            />
            <div className="stage-layer bracket-stage-scrim" aria-hidden="true" />
          </div>

          {/* Moment 6: Who takes it? + crisp SVG bracket covering the TV crossed lines */}
          <div
            className="stage-overlay stage-bracket-foreground"
            style={{
              opacity: range(stageBProgress, 0.48, 0.62),
              transform: `translate3d(0, ${(1 - range(stageBProgress, 0.48, 0.66)) * 24}px, 0)`,
            }}
          >
            <div className="wrap stage-bracket-inner">
              <div className="bracket-stage-head">
                <div>
                  <p className="eyebrow text-ember">02. Eight players · One trophy</p>
                  <h2>Who takes it?</h2>
                </div>
                <div className="hero-actions">
                  <ActionButton onBookRequest={onBookRequest}>Book a session</ActionButton>
                  <ActionButton sprint onBookRequest={onBookRequest}>Enter the sprint</ActionButton>
                </div>
              </div>
              <div className="bracket-overlay-wrap">
                <BracketOverlaySvg progress={bracketReveal} />
              </div>
            </div>
          </div>

          {/* Moment 5: Orange grid panel with spaced letters gathering into SPRINT */}
          <div
            className="stage-layer orange-sprint-panel"
            style={{
              opacity: 1 - orangeExit,
              transform: `translate3d(0, ${-orangeExit * 100}%, 0)`,
              pointerEvents: orangeExit < 0.7 ? "auto" : "none",
            }}
          >
            <div className="orange-grid-bg" aria-hidden="true" />
            <div className="wrap orange-sprint-inner">
              <p className="orange-kicker">Weekend tournament · UGX 15,000 entry</p>
              <div className="sprint-letters" aria-label="SPRINT">
                {SPRINT_LETTERS.map((letter, idx) => {
                  const spread = (idx - 2.5) * 3.4 * (1 - sprintGather);
                  return (
                    <span
                      key={letter + idx}
                      className="sprint-letter"
                      style={{
                        transform: `translate3d(${spread}vw, 0, 0)`,
                      }}
                    >
                      {letter}
                    </span>
                  );
                })}
              </div>
              <p className="orange-sub">Single elimination or Swiss · Same-day payout</p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
