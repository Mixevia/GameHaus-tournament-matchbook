import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, MessageCircle, CalendarDays, MapPin, Gamepad2, Trophy, Check } from "lucide-react";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { businessName, bookingHref, bookingRequestHref, bookingConfirmation, type BookingDetails, faqs, formats, games, gameRequestHref, gameRequestNote, houseCutRule, money, rates, slot, sprintRate, sprintEntriesOpen, sprintPendingNote, sprintRulesHref } from "@/data/hub";
import { InstallGameHaus } from "@/components/install-gamehaus";
import { pressBookingOption, useBracketMotion } from "@/hooks/use-gamehaus-motion";
import share from "@/assets/gamehaus-share.webp.asset.json";
import room from "@/assets/gamehaus-room.webp.asset.json";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { format?: string; round?: string } => ({
    ...(typeof search["round"] === "string" ? { round: search["round"] } : {}),
    ...(typeof search["format"] === "string" ? { format: search["format"] } : {}),
  }),
  head: () => ({ meta: [
    { title: "GameHaus — console sessions & sprint tournaments" },
    { name: "description", content: "Your screen. Your game. Book a PS4 session or enter the weekend sprint at GameHaus. Prices in UGX. Book on WhatsApp." },
    { property: "og:title", content: businessName },
    { property: "og:description", content: "Book the screen. Or enter the sprint. PS4 sessions and weekend tournaments in Uganda." },
    { property: "og:type", content: "website" },
    { property: "og:image", content: share.url },
    { name: "twitter:image", content: share.url },
    { name: "twitter:title", content: businessName },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Home,
});

function BookingLink({ children, sprint = false, rateId, className = "" }: { children: React.ReactNode; sprint?: boolean; rateId?: string; className?: string }) {
  return <a href={sprint && !sprintEntriesOpen ? sprintRulesHref : bookingHref(sprint ? "sprint" : "session", rateId)} target="_blank" rel="noreferrer" className={`action ${sprint ? "action-orange" : "action-lime"} ${className}`}>{sprint && !sprintEntriesOpen ? "Ask about sprint rules" : children}<ArrowUpRight size={18} aria-hidden="true" /></a>;
}

function BookingPanel() {
  const [rateId, setRateId] = useState<BookingDetails["rateId"]>("half");
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  return <section id="book" className="section wrap booking-panel" aria-labelledby="booking-title">
    <div><p className="eyebrow">02 / YOUR BOOKING REQUEST</p><h2 id="booking-title">Make a plan.<br />We’ll confirm it.</h2><p className="booking-intro">Choose your play and tell us what suits you. Your details open in WhatsApp for you to send.</p><p className="confirmation-note">{bookingConfirmation}</p></div>
    <form aria-label="Booking request" data-testid={ready ? "booking-ready" : undefined} onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const value = (key: string) => String(data.get(key) ?? "");
      window.open(bookingRequestHref({ rateId, name: value("name"), day: value("day"), time: value("time"), players: value("players"), gamesWanted: value("games") }), "_blank", "noopener,noreferrer");
    }}>
      <fieldset className="booking-options"><legend>Option</legend>{rates.map((rate) => <label key={rate.id} className={rateId === rate.id ? "chosen" : ""}><input type="radio" name="option" value={rate.id} checked={rateId === rate.id} onChange={(event) => { setRateId(rate.id); const label = event.currentTarget.closest("label"); if (label) void pressBookingOption(label); }} /><span>{rate.name}<strong>{money(rate.price)}</strong></span></label>)}</fieldset>
      <div className="booking-fields">
        <label className="full-field" htmlFor="booking-name">Name<input id="booking-name" name="name" autoComplete="name" required pattern={".*\\S.*"} maxLength={100} /></label>
        <label htmlFor="booking-day">Preferred day<input id="booking-day" name="day" type="date" required /></label>
        <label htmlFor="booking-time">Preferred time<input id="booking-time" name="time" type="time" required /></label>
        {rateId !== "sprint" && <label htmlFor="booking-players">Players<input id="booking-players" name="players" type="number" min="1" step="1" defaultValue="2" required /></label>}
        <label className="full-field" htmlFor="booking-games">Games wanted (optional)<input id="booking-games" name="games" maxLength={300} aria-describedby="booking-games-note" /></label>
      </div>
      <p id="booking-games-note" className="booking-send-note">{gameRequestNote}</p>
      {rateId === "sprint" && <p className="booking-house-cut">{houseCutRule}</p>}
      {rateId === "sprint" && !sprintEntriesOpen && <p className="booking-house-cut">{sprintPendingNote}</p>}
      <button type="submit" disabled={rateId === "sprint" && !sprintEntriesOpen} className={`action ${rateId === "sprint" ? "action-orange" : "action-lime"}`}>Send on WhatsApp<ArrowUpRight size={18} aria-hidden="true" /></button>
      <p className="booking-send-note">Review the message in WhatsApp and press send. This is a request, not a confirmed booking.</p>
    </form>
  </section>;
}

function GameRequests() {
  const [error, setError] = useState("");
  return <section id="games" className="section wrap booking-panel" aria-labelledby="games-title">
    <div><p className="eyebrow">05 / YOUR GAME. YOUR SAY.</p><h2 id="games-title">What do you<br />want to play?</h2><p className="booking-intro">Tell GameHaus which games you want. Request a game on its own, or include it with your booking.</p><p className="confirmation-note">{gameRequestNote}</p></div>
    <div>{games.length > 0 && <ul className="games-grid" aria-label="Confirmed available games">{games.map((game) => <li key={game}><h3>{game}</h3></li>)}</ul>}
    <form aria-label="Game request" noValidate onSubmit={(event) => {
      event.preventDefault();
      const data = new FormData(event.currentTarget);
      const game = String(data.get("game") ?? "");
      if (!game.trim()) { setError("Enter a game name."); event.currentTarget.querySelector<HTMLInputElement>("#request-game")?.focus(); return; }
      setError("");
      window.open(gameRequestHref(game, String(data.get("name") ?? "")), "_blank", "noopener,noreferrer");
    }}>
      <div className="booking-fields"><label className="full-field" htmlFor="request-game">Game name<input id="request-game" name="game" required maxLength={300} aria-invalid={Boolean(error)} aria-describedby={error ? "request-error" : "request-note"} onChange={() => setError("")} /></label>
      <label className="full-field" htmlFor="request-name">Your name (optional)<input id="request-name" name="name" autoComplete="name" maxLength={100} /></label></div>
      {error && <p id="request-error" role="alert" className="request-error">{error}</p>}
      <button type="submit" className="action action-lime">Request a game<ArrowUpRight size={18} aria-hidden="true" /></button>
      <p id="request-note" className="booking-send-note">Your request opens in WhatsApp. Review it and press send to tell GameHaus. Nothing is sent automatically.</p>
    </form></div>
  </section>;
}

function Home() {
  const hero = useRef<HTMLElement>(null);
  const bracket = useRef<HTMLDivElement>(null);
  const [pastHero, setPastHero] = useState(false);
  const { format: selected, round: selectedRound } = Route.useSearch();
  const navigate = Route.useNavigate();
  const format = selected === "swiss" ? "swiss" : "elim";
  const round = selectedRound === "semis" || selectedRound === "final" ? selectedRound : "quarters";
  useBracketMotion(bracket, format, round);
  const active = formats.find((item) => item.id === format);
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setPastHero(Boolean(entry && !entry.isIntersecting && entry.boundingClientRect.bottom < 0)), { threshold: 0 });
    if (hero.current) observer.observe(hero.current);
    return () => observer.disconnect();
  }, []);

  return <div className="site-shell">
    <header className="site-header">
      <div className="header-main wrap">
        <a href="#top" className="wordmark" aria-label={businessName}><span className="brand-square" aria-hidden="true">G</span><span>{businessName}<span className="wordmark-caption">PLAY LOCAL. PLAY LOUD.</span></span></a>
        <nav className="desktop-nav" aria-label="Main navigation"><a href="#price">Price</a><a href="#book">Book</a><a href="#sprint">Sprint</a><a href="#games">Games</a></nav>
        <a href={bookingHref("session")} target="_blank" rel="noreferrer" className="header-chat"><MessageCircle size={17} aria-hidden="true" />WhatsApp</a>
      </div>
      <nav className="phone-nav" aria-label="Phone navigation"><a href="#price">Price</a><a href="#book">Book</a><a href="#sprint">Sprint</a><a href="#games">Games</a></nav>
    </header>

    <main id="top">
      <section className="hero wrap" ref={hero} aria-label="Welcome">
        <div className="hero-copy"><p className="eyebrow"><span className="status-dot" />UGANDA / POP-UP CONSOLE SESSIONS</p>
          <h1>Book the screen.<br /><span className="outline-type">Or enter</span><br /><span className="text-lime">the sprint.</span></h1>
          <p className="hero-description">Your friends. One screen. A proper game.<br />PS4 sessions and weekend sprints. Winners paid the same day by mobile money.</p>
          <div className="hero-actions"><BookingLink>Book a session</BookingLink><BookingLink sprint>Enter the sprint</BookingLink></div>
          {!sprintEntriesOpen && <p className="booking-send-note">Sprint entries pending published rules. Session bookings are open.</p>}
          <InstallGameHaus />
          <div className="equipment"><span><Gamepad2 size={16} /> ONE PS4</span><span>43″ SCREEN</span><span>TWO PADS</span></div>
        </div>
        <div className="hero-scene"><figure className="room-illustration"><img src={room.url} width={960} height={540} fetchPriority="high" alt="Illustrated GameHaus setup with one TV, one PS4 and two controllers" /><figcaption>ILLUSTRATION / ONE SCREEN. TWO PADS.</figcaption></figure><div className="match-card"><div className="match-top"><span>THE NEXT MEET-UP</span><span className="tag">LOCAL / LIVE</span></div>
          <div className="match-detail"><CalendarDays size={20} /><div><span className="detail-label">NEXT DATE</span><strong>{slot.when}</strong><p>{slot.whenNote}</p></div></div>
          <div className="match-detail"><MapPin size={20} /><div><span className="detail-label">THE PLACE</span><strong>{slot.where}</strong><p>{slot.whereNote}</p></div></div>
          <div className="match-bottom"><span>PIN FIRST. THEN PULL UP.</span><ArrowUpRight size={18} /></div>
        </div></div>
      </section>

      <section id="price" className="section section-rule"><div className="wrap"><div className="section-heading"><div><p className="eyebrow">01 / PICK YOUR PLAY</p><h2>Your time. Your screen.</h2></div><span className="small-note">STRAIGHT-UP PRICES. ALL IN UGX.</span></div>
        <ul className="price-grid">{rates.map((rate, i) => <li key={rate.id} className={`price-card ${rate.id === "sprint" ? "sprint-price" : ""}`}><div className="price-top"><span>0{i + 1} / {rate.id === "sprint" ? "THE COMPETITION" : "THE SESSION"}</span>{rate.id === "sprint" ? <Trophy size={22} /> : <Gamepad2 size={22} />}</div><h3>{rate.name}</h3><p className="price-amount"><span>UGX</span>{rate.price.toLocaleString("en-UG")}</p><p className="price-note">{rate.note}</p><BookingLink sprint={rate.id === "sprint"} rateId={rate.id}>{rate.id === "sprint" ? "Enter the sprint" : `Book ${rate.name.toLowerCase()}`}</BookingLink></li>)}</ul>
      </div></section>

      <BookingPanel />

      <section className="section wrap how"><div><p className="eyebrow">03 / THE GAME PLAN</p><h2>Less organising.<br />More playing.</h2></div><ol className="steps">{[
        ["Message us", "Pick a session or put your name in for the sprint."],
        ["Get the details", "We send the time and location pin. Wait for the pin before you travel."],
        ["Show up. Play.", "One PS4. Two controllers. A 43-inch TV. You bring the game."],
      ].map(([title, detail], i) => <li key={title}><span className="step-number">0{i + 1}</span><div><h3>{title}</h3><p>{detail}</p></div></li>)}</ol></section>

      <section id="sprint" className="section section-rule sprint-section"><div className="wrap"><div className="section-heading"><div><p className="eyebrow text-ember">04 / THE WEEKEND SPRINT</p><h2>A little friendly rivalry.<br /><span className="text-ember">A lot to play for.</span></h2></div><span className="sprint-stamp"><Trophy size={26} />PLAY FOR THE PODIUM</span></div>
        <div className="sprint-layout"><div className="sprint-copy"><div className="format-toggle" role="group" aria-label="Tournament format">{formats.map((item) => <button type="button" key={item.id} aria-pressed={format === item.id} onClick={() => navigate({ search: (prev) => ({ ...prev, format: item.id }), hash: "sprint", replace: true })}>{item.name}</button>)}</div><h3 className="format-heading">{active?.when}</h3><ul className="format-points">{active?.points.map((point) => <li key={point}><Check size={17} />{point}</li>)}</ul>
          <div className="payout-rule"><p><span>SPRINT ENTRY</span><strong>{money(sprintRate.price)}</strong></p><p>{houseCutRule}</p><span className="payout-note">PAID BY MOBILE MONEY.</span></div>{!sprintEntriesOpen && <p className="booking-house-cut">{sprintPendingNote}</p>}<BookingLink sprint>Enter on WhatsApp</BookingLink>
        </div><div className="tournament-visual"><div className="visual-label"><span>{format === "elim" ? "THE ROAD TO THE FINAL" : "EVERY ROUND COUNTS"}</span><span>EXAMPLE ONLY</span></div>{format === "elim" ? <><div className="round-tabs" role="group" aria-label="Bracket round">{["quarters", "semis", "final"].map((item) => <button key={item} type="button" aria-pressed={round === item} onClick={() => navigate({ search: (prev) => ({ ...prev, round: item }), hash: "sprint", replace: true })}>{item === "quarters" ? "Quarters" : item === "semis" ? "Semis" : "Final"}</button>)}</div><div ref={bracket} className="bracket" data-round={round} aria-label="Illustrative eight-player elimination bracket"><svg className="bracket-connectors" aria-hidden="true" /><div className="bracket-column quarters"><span className="round-label">QUARTERS</span>{[1, 2, 3, 4].map((pair) => <div className="pair" key={pair}><span>Player {pair * 2 - 1}</span><span>Player {pair * 2}</span></div>)}</div><div className="bracket-column semis"><span className="round-label">SEMIS</span>{[1, 2].map((pair) => <div className="pair" key={pair}><span>Winner {pair * 2 - 1}</span><span>Winner {pair * 2}</span></div>)}</div><div className="bracket-column final"><span className="round-label">FINAL</span><div className="pair"><span>Finalist 1</span><span>Finalist 2</span></div><Trophy className="final-trophy" size={28} /></div></div></> : <div className="swiss-table"><table><caption className="sr-only">Illustrative Swiss pairings</caption><thead><tr><th>Round</th><th>Match A</th><th>Match B</th></tr></thead><tbody><tr><th>01</th><td>Player 1 vs 2</td><td>Player 3 vs 4</td></tr><tr><th>02</th><td>Similar records</td><td>Similar records</td></tr><tr><th>03</th><td>Similar records</td><td>Similar records</td></tr></tbody></table><p>Everyone plays the same rounds. Pairings change with the results.</p></div>}<p className="visual-footnote">Illustrative format, not a confirmed player list or schedule.</p></div></div>
      </div></section>

      <GameRequests />
      <section className="section wrap faq-section"><div><p className="eyebrow">06 / BEFORE YOU PULL UP</p><h2>Good questions.<br />Straight answers.</h2></div><Accordion type="single" collapsible className="faq-list">{faqs.map((faq, i) => <AccordionItem value={String(i)} key={faq.question} className="border-line"><AccordionTrigger className="min-h-14 text-base font-semibold">{faq.question}</AccordionTrigger><AccordionContent className="text-muted leading-relaxed">{faq.answer}</AccordionContent></AccordionItem>)}</Accordion></section>
      <section className="closing wrap"><p className="eyebrow">LESS SCROLLING. MORE PLAYING.</p><h2>See you at<br /><span className="text-lime">the screen.</span></h2><BookingLink>Book on WhatsApp</BookingLink></section>
    </main>
    <footer className="wrap footer"><span className="font-display text-xl">{businessName}</span><p>Next weekend · Pop-up · Prices in UGX</p><a href="#top">BACK TO TOP ↑</a></footer>
    {pastHero && <div className="mobile-booking" data-testid="mobile-booking"><BookingLink>Book on WhatsApp</BookingLink></div>}
  </div>;
}
