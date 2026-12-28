import { createFileRoute } from "@tanstack/react-router";
import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowUpRight, Trophy, Check, X } from "lucide-react";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  businessName,
  bookingRequestHref,
  bookingConfirmation,
  type BookingDetails,
  faqs,
  formats,
  games,
  gameRequestHref,
  gameRequestNote,
  houseCutRule,
  money,
  rates,
  sprintEntriesOpen,
  sprintPendingNote,
  sprintRulesHref,
  transferFeeRule,
} from "@/data/hub";
import { GamepadLoader } from "@/components/gamepad-loader";
import { ShareAndSocials } from "@/components/share-and-socials";
import { SignatureSequence, type BookRequestOptions } from "@/components/signature-sequence";
import { SprintPayoutBreakdown } from "@/components/sprint-payout-breakdown";
import { SprintRulesDialog } from "@/components/sprint-rules-dialog";
import { pressBookingOption, useBracketMotion } from "@/hooks/use-gamehaus-motion";

const SHARE_IMAGE_URL = "/media/gamehaus-share.jpg";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { format?: string; round?: string } => ({
    ...(typeof search["round"] === "string" ? { round: search["round"] } : {}),
    ...(typeof search["format"] === "string" ? { format: search["format"] } : {}),
  }),
  head: () => ({
    meta: [
      { title: "GameHaus — console sessions & sprint tournaments" },
      {
        name: "description",
        content:
          "Your screen. Your game. Book a PS4 session or enter the weekend sprint at GameHaus. Prices in UGX. Book on WhatsApp.",
      },
      { property: "og:title", content: businessName },
      {
        property: "og:description",
        content: "Book the screen. Or enter the sprint. PS4 sessions and weekend tournaments in Uganda.",
      },
      { property: "og:type", content: "website" },
      { property: "og:image", content: SHARE_IMAGE_URL },
      { name: "twitter:image", content: SHARE_IMAGE_URL },
      { name: "twitter:title", content: businessName },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Home,
});

type BookingPrompt = {
  id: number;
  message: string;
  isSprint: boolean;
};

function BookingLink({
  children,
  sprint = false,
  rateId,
  className = "",
  closedSprintLabel = "Ask about sprint rules",
  onBookRequest,
}: {
  children: React.ReactNode;
  sprint?: boolean;
  rateId?: BookingDetails["rateId"];
  className?: string;
  closedSprintLabel?: string;
  onBookRequest: (options: BookRequestOptions) => void;
}) {
  if (sprint && !sprintEntriesOpen) {
    return (
      <a
        href={sprintRulesHref}
        target="_blank"
        rel="noreferrer"
        className={`action action-orange ${className}`}
      >
        <span className="whitespace-nowrap">{closedSprintLabel}</span>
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

function BookingPanel({
  rateId,
  onRateChange,
  prompt,
  promptActive,
  onDismissPrompt,
  onOpenRules,
  sprintRulesAccepted,
  onSprintRulesAcceptedChange,
  sprintRulesError,
  onSprintRulesErrorChange,
  formRef,
  nameInputRef,
}: {
  rateId: BookingDetails["rateId"];
  onRateChange: (rateId: BookingDetails["rateId"]) => void;
  prompt: BookingPrompt | null;
  promptActive: boolean;
  onDismissPrompt: () => void;
  onOpenRules: () => void;
  sprintRulesAccepted: boolean;
  onSprintRulesAcceptedChange: (accepted: boolean) => void;
  sprintRulesError: string;
  onSprintRulesErrorChange: (error: string) => void;
  formRef: React.RefObject<HTMLFormElement | null>;
  nameInputRef: React.RefObject<HTMLInputElement | null>;
}) {
  const [ready, setReady] = useState(false);
  const rulesCheckboxRef = useRef<HTMLInputElement>(null);
  useEffect(() => setReady(true), []);
  return (
    <section id="book" className="section wrap booking-panel" aria-labelledby="booking-title">
      <div>
        <p className="eyebrow">03. Your booking request</p>
        <h2 id="booking-title">
          Make a plan.
          <br />
          We’ll confirm it.
        </h2>
        <p className="booking-intro">
          Choose your play and tell us what suits you. Your details open in WhatsApp for you to
          send.
        </p>
        <p className="confirmation-note">{bookingConfirmation}</p>
      </div>
      <form
        ref={formRef}
        aria-label="Booking request"
        data-testid={ready ? "booking-ready" : undefined}
        className={
          promptActive
            ? `booking-form-prompted ${rateId === "sprint" ? "booking-form-prompted-sprint" : ""}`
            : ""
        }
        onSubmit={(event) => {
          event.preventDefault();
          if (rateId === "sprint" && sprintEntriesOpen && !sprintRulesAccepted) {
            onSprintRulesErrorChange(
              "Please read the sprint rules and confirm that you understand and agree before sending your booking request.",
            );
            rulesCheckboxRef.current?.focus();
            return;
          }
          onSprintRulesErrorChange("");
          const data = new FormData(event.currentTarget);
          const value = (key: string) => String(data.get(key) ?? "");
          window.open(
            bookingRequestHref({
              rateId,
              name: value("name"),
              day: value("day"),
              time: value("time"),
              players: value("players"),
              gamesWanted: value("games"),
              ...(rateId === "sprint" ? { sprintRulesAccepted } : {}),
            }),
            "_blank",
            "noopener,noreferrer",
          );
        }}
      >
        {prompt && (
          <div
            key={prompt.id}
            role="status"
            aria-live="polite"
            className={`booking-prompt-banner ${prompt.isSprint ? "booking-prompt-sprint" : ""}`}
          >
            <p>{prompt.message}</p>
            <button
              type="button"
              onClick={onDismissPrompt}
              aria-label="Dismiss prompt"
              className="booking-prompt-close"
            >
              <X size={16} aria-hidden="true" />
            </button>
          </div>
        )}
        <fieldset className="booking-options">
          <legend>Option</legend>
          {rates.map((rate) => (
            <label key={rate.id} className={rateId === rate.id ? "chosen" : ""}>
              <input
                type="radio"
                name="option"
                value={rate.id}
                checked={rateId === rate.id}
                onChange={(event) => {
                  onRateChange(rate.id);
                  const label = event.currentTarget.closest("label");
                  if (label) void pressBookingOption(label);
                }}
              />
              <span>
                {rate.name}
                <strong className="tabular-nums">{money(rate.price)}</strong>
              </span>
            </label>
          ))}
        </fieldset>
        <div className="booking-fields">
          <label className="full-field" htmlFor="booking-name">
            Name
            <input
              ref={nameInputRef}
              id="booking-name"
              name="name"
              autoComplete="name"
              required
              pattern={".*\\S.*"}
              maxLength={100}
            />
          </label>
          <label htmlFor="booking-day">
            Preferred day
            <input id="booking-day" name="day" type="date" required />
          </label>
          <label htmlFor="booking-time">
            Preferred time
            <input id="booking-time" name="time" type="time" required />
          </label>
          {rateId !== "sprint" && (
            <label htmlFor="booking-players">
              Players
              <input
                id="booking-players"
                name="players"
                type="number"
                min="1"
                step="1"
                defaultValue="2"
                required
              />
            </label>
          )}
          <label className="full-field" htmlFor="booking-games">
            Games wanted (optional)
            <input
              id="booking-games"
              name="games"
              maxLength={300}
              aria-describedby="booking-games-note"
            />
          </label>
        </div>
        <p id="booking-games-note" className="booking-send-note">
          {gameRequestNote}
        </p>
        {rateId === "sprint" && (
          <div className="booking-house-cut">
            <p className="m-0">{houseCutRule}</p>
            <p className="mt-2 mb-0 text-sm text-muted">{transferFeeRule}</p>
            <button type="button" className="rules-trigger-btn rules-trigger-inline" onClick={onOpenRules}>
              Read sprint rules
            </button>
            {sprintEntriesOpen && (
              <>
                <label className="rules-agreement" htmlFor="sprint-rules-agreement">
                  <input
                    ref={rulesCheckboxRef}
                    id="sprint-rules-agreement"
                    name="sprintRulesAccepted"
                    type="checkbox"
                    checked={sprintRulesAccepted}
                    aria-invalid={Boolean(sprintRulesError)}
                    aria-describedby={sprintRulesError ? "sprint-rules-error" : undefined}
                    onChange={(event) => {
                      onSprintRulesAcceptedChange(event.currentTarget.checked);
                      if (event.currentTarget.checked) onSprintRulesErrorChange("");
                    }}
                  />
                  <span>I have read, understood, and agree to the GameHaus sprint rules.</span>
                </label>
                {sprintRulesError && (
                  <p id="sprint-rules-error" role="alert" className="rules-agreement-error">
                    {sprintRulesError}
                  </p>
                )}
              </>
            )}
          </div>
        )}
        {rateId === "sprint" && !sprintEntriesOpen && (
          <p className="booking-house-cut">{sprintPendingNote}</p>
        )}
        <button
          type="submit"
          disabled={rateId === "sprint" && !sprintEntriesOpen}
          className={`action ${rateId === "sprint" ? "action-orange" : "action-lime"}`}
        >
          <span>Send on WhatsApp</span>
          <ArrowUpRight size={18} aria-hidden="true" />
        </button>
        <p className="booking-send-note">
          Review the message in WhatsApp and press send. This is a request, not a confirmed booking.
        </p>
      </form>
    </section>
  );
}

function GameRequests() {
  const [error, setError] = useState("");
  return (
    <section id="games" className="section wrap booking-panel" aria-labelledby="games-title">
      <div>
        <p className="eyebrow">06. Your game. Your say.</p>
        <h2 id="games-title">
          What do you
          <br />
          want to play?
        </h2>
        <p className="booking-intro">
          Tell GameHaus which games you want. Request a game on its own, or include it with your
          booking.
        </p>
        <p className="confirmation-note">{gameRequestNote}</p>
      </div>
      <div>
        {games.length > 0 && (
          <ul className="games-grid" aria-label="Confirmed available games">
            {games.map((game) => (
              <li key={game}>
                <h3>{game}</h3>
              </li>
            ))}
          </ul>
        )}
        <form
          aria-label="Game request"
          noValidate
          onSubmit={(event) => {
            event.preventDefault();
            const data = new FormData(event.currentTarget);
            const game = String(data.get("game") ?? "");
            if (!game.trim()) {
              setError("Enter a game name.");
              event.currentTarget.querySelector<HTMLInputElement>("#request-game")?.focus();
              return;
            }
            setError("");
            window.open(
              gameRequestHref(game, String(data.get("name") ?? "")),
              "_blank",
              "noopener,noreferrer",
            );
          }}
        >
          <div className="booking-fields">
            <label className="full-field" htmlFor="request-game">
              Game name
              <input
                id="request-game"
                name="game"
                required
                maxLength={300}
                aria-invalid={Boolean(error)}
                aria-describedby={error ? "request-error" : "request-note"}
                onChange={() => setError("")}
              />
            </label>
            <label className="full-field" htmlFor="request-name">
              Your name (optional)
              <input id="request-name" name="name" autoComplete="name" maxLength={100} />
            </label>
          </div>
          {error && (
            <p id="request-error" role="alert" className="request-error">
              {error}
            </p>
          )}
          <button type="submit" className="action action-lime">
            <span>Request a game</span>
            <ArrowUpRight size={18} aria-hidden="true" />
          </button>
          <p id="request-note" className="booking-send-note">
            Your request opens in WhatsApp. Review it and press send to tell GameHaus. Nothing is
            sent automatically.
          </p>
        </form>
      </div>
    </section>
  );
}

function Home() {
  const hero = useRef<HTMLElement>(null);
  const bracket = useRef<HTMLDivElement>(null);
  const bookingFormRef = useRef<HTMLFormElement>(null);
  const bookingNameInputRef = useRef<HTMLInputElement>(null);
  const promptTimerRef = useRef<number | null>(null);
  const focusTimerRef = useRef<number | null>(null);
  const [showLoader, setShowLoader] = useState(true);
  const [pastHero, setPastHero] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);
  const [bookingRateId, setBookingRateId] = useState<BookingDetails["rateId"]>("1h");
  const [sprintRulesAccepted, setSprintRulesAccepted] = useState(false);
  const [sprintRulesError, setSprintRulesError] = useState("");
  const [bookingPrompt, setBookingPrompt] = useState<BookingPrompt | null>(null);
  const [promptActive, setPromptActive] = useState(false);
  const { format: selected, round: selectedRound } = Route.useSearch();
  const navigate = Route.useNavigate();
  const format = selected === "swiss" ? "swiss" : "elim";
  const round =
    selectedRound === "semis" || selectedRound === "final" ? selectedRound : "quarters";
  useBracketMotion(bracket, format, round);
  const active = formats.find((item) => item.id === format);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) =>
        setPastHero(Boolean(entry && !entry.isIntersecting && entry.boundingClientRect.bottom < 0)),
      { threshold: 0 },
    );
    if (hero.current) observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    return () => {
      if (promptTimerRef.current !== null) window.clearTimeout(promptTimerRef.current);
      if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
    };
  }, []);

  const goToBookingRequest = useCallback(
    (options: BookRequestOptions & { neutral?: boolean } = {}) => {
      const nextRateId: BookingDetails["rateId"] = options.sprint
        ? "sprint"
        : options.rateId
          ? options.rateId
          : options.neutral
            ? bookingRateId
            : bookingRateId === "sprint"
              ? "1h"
              : bookingRateId;

      setBookingRateId(nextRateId);
      if (nextRateId !== "sprint") {
        setSprintRulesAccepted(false);
        setSprintRulesError("");
      }

      const chosenRate = rates.find((item) => item.id === nextRateId);
      const isSprint = nextRateId === "sprint";
      const message = options.neutral
        ? "Make a booking request below: choose your play, add your details, then press Send on WhatsApp."
        : isSprint
          ? `Sprint entry (${money(chosenRate?.price ?? 15000)}) selected. Add your details, confirm you have read and agree to the sprint rules, then press Send on WhatsApp.`
          : options.rateId && chosenRate
            ? `${chosenRate.name} (${money(chosenRate.price)}) selected. Add your name, preferred day and time, then press Send on WhatsApp.`
            : "Ready for your booking request. Pick your session, add your details, then press Send on WhatsApp.";

      setBookingPrompt({ id: Date.now(), message, isSprint });
      setPromptActive(false);
      requestAnimationFrame(() => setPromptActive(true));

      if (promptTimerRef.current !== null) window.clearTimeout(promptTimerRef.current);
      promptTimerRef.current = window.setTimeout(() => setPromptActive(false), 1800);

      const section = document.getElementById("book");
      const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      if (section) {
        section.scrollIntoView({ behavior: reduced ? "auto" : "smooth", block: "start" });
        window.history.replaceState(null, "", "#book");
      }

      if (focusTimerRef.current !== null) window.clearTimeout(focusTimerRef.current);
      focusTimerRef.current = window.setTimeout(
        () => {
          const chosenLabel = bookingFormRef.current?.querySelector<HTMLLabelElement>(
            `label.chosen`,
          );
          if (chosenLabel && !reduced) void pressBookingOption(chosenLabel);
          bookingNameInputRef.current?.focus({ preventScroll: true });
        },
        reduced ? 40 : 420,
      );
    },
    [bookingRateId],
  );

  return (
    <div className="site-shell">
      {showLoader && <GamepadLoader onComplete={() => setShowLoader(false)} />}
      <header className="site-header">
        <div className="header-main wrap">
          <a href="#top" className="wordmark whitespace-nowrap shrink-0" aria-label={businessName}>
            <span className="brand-square" aria-hidden="true">
              G
            </span>
            <span>{businessName}</span>
          </a>
          <nav className="desktop-nav" aria-label="Main navigation">
            <a href="#price" className="whitespace-nowrap shrink-0">
              Price
            </a>
            <a
              href="#book"
              className="whitespace-nowrap shrink-0"
              onClick={(event) => {
                event.preventDefault();
                goToBookingRequest({ neutral: true });
              }}
            >
              Book
            </a>
            <a href="#sprint" className="whitespace-nowrap shrink-0">
              Sprint
            </a>
            <a href="#games" className="whitespace-nowrap shrink-0">
              Games
            </a>
          </nav>
          <a
            href="#book"
            onClick={(event) => {
              event.preventDefault();
              goToBookingRequest();
            }}
            className="header-chat whitespace-nowrap shrink-0"
          >
            <span>Book now</span>
            <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
        <nav className="phone-nav" aria-label="Phone navigation">
          <a href="#price">Price</a>
          <a
            href="#book"
            onClick={(event) => {
              event.preventDefault();
              goToBookingRequest({ neutral: true });
            }}
          >
            Book
          </a>
          <a href="#sprint">Sprint</a>
          <a href="#games">Games</a>
        </nav>
      </header>

      <main id="top">
        <SignatureSequence heroRef={hero} onBookRequest={goToBookingRequest} />

        <BookingPanel
          rateId={bookingRateId}
          onRateChange={(next) => {
            setBookingRateId(next);
            if (next !== "sprint") {
              setSprintRulesAccepted(false);
              setSprintRulesError("");
            }
          }}
          prompt={bookingPrompt}
          promptActive={promptActive}
          onDismissPrompt={() => setBookingPrompt(null)}
          onOpenRules={() => setRulesOpen(true)}
          sprintRulesAccepted={sprintRulesAccepted}
          onSprintRulesAcceptedChange={setSprintRulesAccepted}
          sprintRulesError={sprintRulesError}
          onSprintRulesErrorChange={setSprintRulesError}
          formRef={bookingFormRef}
          nameInputRef={bookingNameInputRef}
        />

        <section className="section how-band" aria-labelledby="how-title">
          <div className="wrap how">
            <div className="how-lead">
              <p className="eyebrow">04. How it works</p>
              <h2 id="how-title">
                Less organising.
                <br />
                More playing.
              </h2>
            </div>
            <ol className="steps-stack">
              {[
                ["Message us", "Pick a session or put your name in for the sprint."],
                [
                  "Get the details",
                  "We send the time and location pin. Wait for the pin before you travel.",
                ],
                [
                  "Show up. Play.",
                  "One PS4. Two controllers. A 43-inch TV. You bring the game.",
                ],
              ].map(([title, detail], i) => (
                <li
                  key={title}
                  className="step-card"
                  style={{ ["--step-i" as string]: i }}
                >
                  <span className="step-number tabular-nums">0{i + 1}</span>
                  <div>
                    <h3>{title}</h3>
                    <p>{detail}</p>
                  </div>
                </li>
              ))}
            </ol>
          </div>
        </section>

        <section id="sprint" className="section section-rule sprint-section">
          <div className="wrap">
            <div className="section-heading">
              <div>
                <p className="eyebrow text-ember">05. The weekend sprint</p>
                <h2>
                  A little friendly rivalry.
                  <br />
                  <span className="text-ember">A lot to play for.</span>
                </h2>
              </div>
              <span className="sprint-stamp">
                <Trophy size={24} aria-hidden="true" />
                <span>Play for the podium</span>
              </span>
            </div>
            <div className="sprint-layout">
              <div className="sprint-copy">
                <div className="format-toggle" role="group" aria-label="Tournament format">
                  {formats.map((item) => (
                    <button
                      type="button"
                      key={item.id}
                      aria-pressed={format === item.id}
                      className="whitespace-nowrap shrink-0"
                      onClick={() =>
                        navigate({
                          search: (prev) => ({ ...prev, format: item.id }),
                          hash: "sprint",
                          replace: true,
                        })
                      }
                    >
                      {item.name}
                    </button>
                  ))}
                </div>
                <div key={format} className="format-crossfade">
                  <h3 className="format-heading">{active?.when}</h3>
                  <ul className="format-points">
                    {active?.points.map((point) => (
                      <li key={point}>
                        <Check size={17} aria-hidden="true" />
                        <span>{point}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <SprintPayoutBreakdown onOpenRules={() => setRulesOpen(true)} />
                {!sprintEntriesOpen && <p className="booking-house-cut">{sprintPendingNote}</p>}
                <BookingLink sprint onBookRequest={goToBookingRequest}>
                  Enter the sprint
                </BookingLink>
              </div>
              <div className="tournament-visual">
                <div className="visual-label">
                  <span>{format === "elim" ? "The road to the final" : "Every round counts"}</span>
                  <span>Example only</span>
                </div>
                <div key={format} className="format-crossfade">
                  {format === "elim" ? (
                    <>
                      <div className="round-tabs" role="group" aria-label="Bracket round">
                        {["quarters", "semis", "final"].map((item) => (
                          <button
                            key={item}
                            type="button"
                            aria-pressed={round === item}
                            onClick={() =>
                              navigate({
                                search: (prev) => ({ ...prev, round: item }),
                                hash: "sprint",
                                replace: true,
                              })
                            }
                          >
                            {item === "quarters" ? "Quarters" : item === "semis" ? "Semis" : "Final"}
                          </button>
                        ))}
                      </div>
                      <div
                        ref={bracket}
                        className="bracket"
                        data-round={round}
                        aria-label="Illustrative eight-player elimination bracket"
                      >
                        <svg className="bracket-connectors" aria-hidden="true" />
                        <div className="bracket-column quarters">
                          <span className="round-label">Quarters</span>
                          {[1, 2, 3, 4].map((pair) => (
                            <div className="pair" key={pair}>
                              <span>Player {pair * 2 - 1}</span>
                              <span>Player {pair * 2}</span>
                            </div>
                          ))}
                        </div>
                        <div className="bracket-column semis">
                          <span className="round-label">Semis</span>
                          {[1, 2].map((pair) => (
                            <div className="pair" key={pair}>
                              <span>Winner {pair * 2 - 1}</span>
                              <span>Winner {pair * 2}</span>
                            </div>
                          ))}
                        </div>
                        <div className="bracket-column final">
                          <span className="round-label">Final</span>
                          <div className="pair">
                            <span>Finalist 1</span>
                            <span>Finalist 2</span>
                          </div>
                          <Trophy className="final-trophy" size={28} aria-hidden="true" />
                        </div>
                      </div>
                    </>
                  ) : (
                    <div className="swiss-table">
                      <table>
                        <caption className="sr-only">Illustrative Swiss pairings</caption>
                        <thead>
                          <tr>
                            <th>Round</th>
                            <th>Match A</th>
                            <th>Match B</th>
                          </tr>
                        </thead>
                        <tbody>
                          <tr>
                            <th className="tabular-nums">01</th>
                            <td>Player 1 vs 2</td>
                            <td>Player 3 vs 4</td>
                          </tr>
                          <tr>
                            <th className="tabular-nums">02</th>
                            <td>Similar records</td>
                            <td>Similar records</td>
                          </tr>
                          <tr>
                            <th className="tabular-nums">03</th>
                            <td>Similar records</td>
                            <td>Similar records</td>
                          </tr>
                        </tbody>
                      </table>
                      <p>Everyone plays the same rounds. Pairings change with the results.</p>
                    </div>
                  )}
                </div>
                <p className="visual-footnote">
                  Illustrative format, not a confirmed player list or schedule.
                </p>
              </div>
            </div>
          </div>
        </section>

        <GameRequests />

        <section className="section wrap faq-section">
          <div>
            <p className="eyebrow">07. Before you pull up</p>
            <h2>
              Good questions.
              <br />
              Straight answers.
            </h2>
          </div>
          <Accordion type="single" collapsible className="faq-list">
            {faqs.map((faq, i) => (
              <AccordionItem value={String(i)} key={faq.question} className="border-line">
                <AccordionTrigger className="min-h-14 text-base font-semibold">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted leading-relaxed text-base">
                  <p className="m-0">{faq.answer}</p>
                  {faq.question === "How are sprint winners paid?" && (
                    <button
                      type="button"
                      className="rules-trigger-btn rules-trigger-inline"
                      onClick={() => setRulesOpen(true)}
                    >
                      Read sprint rules
                    </button>
                  )}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        <ShareAndSocials />

        <section className="closing wrap">
          <p className="eyebrow">Less scrolling. More playing.</p>
          <h2>
            See you at
            <br />
            <span className="text-lime">the screen.</span>
          </h2>
          <div className="hero-actions">
            <BookingLink onBookRequest={goToBookingRequest}>Make a booking request</BookingLink>
            <BookingLink sprint onBookRequest={goToBookingRequest}>
              Enter the sprint
            </BookingLink>
          </div>
        </section>
      </main>

      <footer className="wrap footer">
        <span className="font-display text-xl">{businessName}</span>
        <p>Next weekend · Pop-up · Prices in UGX · Easy bookin&apos;</p>
        <a href="#top" className="whitespace-nowrap">
          Back to top ↑
        </a>
      </footer>

      {pastHero && (
        <div className="mobile-booking" data-testid="mobile-booking">
          <BookingLink onBookRequest={goToBookingRequest}>Book session</BookingLink>
          <BookingLink
            sprint
            closedSprintLabel="Sprint rules"
            onBookRequest={goToBookingRequest}
          >
            Sprint
          </BookingLink>
        </div>
      )}

      <SprintRulesDialog
        open={rulesOpen}
        onOpenChange={setRulesOpen}
        agreed={sprintRulesAccepted}
        onAgree={
          bookingRateId === "sprint" && sprintEntriesOpen
            ? () => {
                setSprintRulesAccepted(true);
                setSprintRulesError("");
              }
            : undefined
        }
      />
    </div>
  );
}
