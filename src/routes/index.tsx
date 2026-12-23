import { createFileRoute, redirect } from "@tanstack/react-router";
import { useState } from "react";
import { MapPin, Calendar, MessageCircle } from "lucide-react";
import { formats, games, rates, slot, whatsappHref } from "@/data/hub";
import shareImage from "@/assets/og.jpg.asset.json";

export const Route = createFileRoute("/")({
  validateSearch: (search: Record<string, unknown>): { install?: string; platform?: string } => ({
    ...(["string", "number", "boolean"].includes(typeof search["install"]) ? { install: String(search["install"]) } : {}),
    ...(typeof search["platform"] === "string" ? { platform: search["platform"] } : {}),
  }),
  beforeLoad: ({ search }) => {
    if ((search.install === "1" || search.install === "true") && search.platform === "ios") {
      throw redirect({ href: "/__grok/install/index.html" });
    }
  },
  head: () => ({ meta: [
    { title: "FEAR — console sessions & sprint tournaments" },
    { name: "description", content: "Book a PS4 session or a weekend sprint. Next pop-up, prices in UGX, pin sent on WhatsApp." },
    { property: "og:title", content: "FEAR — console sessions & sprint tournaments" },
    { property: "og:description", content: "Book a PS4 session or a weekend sprint. Next pop-up, prices in UGX, pin sent on WhatsApp." },
    { property: "og:type", content: "website" },
    { property: "og:image", content: shareImage.url },
    { name: "twitter:image", content: shareImage.url },
    { name: "twitter:card", content: "summary_large_image" },
  ] }),
  component: Home,
});

const message =
  "I want a FEAR slot next weekend. Tell me the day, the pin, and whether it is a session or a sprint.";

function Home() {
  const [format, setFormat] = useState<(typeof formats)[number]["id"]>("elim");
  const active = formats.find((item) => item.id === format) ?? formats[0];
  const chat = whatsappHref(message);

  return (
    <div className="min-h-screen bg-bg text-fg">
      <header className="sticky top-0 z-20 border-b border-line bg-bg/90 backdrop-blur-md">
        <div className="mx-auto flex max-w-5xl items-center justify-between gap-4 px-5 py-3">
          <a href="#top" className="font-display text-2xl tracking-wide">
            FEAR
          </a>
          <nav className="hidden items-center gap-6 text-sm text-muted sm:flex">
            <a href="#price" className="hover:text-fg">
              Price
            </a>
            <a href="#games" className="hover:text-fg">
              Games
            </a>
            <a href="#sprint" className="hover:text-fg">
              Sprint
            </a>
          </nav>
          <a
            href={chat}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 rounded-full bg-lime px-4 text-sm font-semibold text-ink"
          >
            <MessageCircle className="size-4" aria-hidden />
            WhatsApp
          </a>
        </div>
      </header>

      <main id="top">
        <section className="mx-auto max-w-5xl px-5 py-14 md:py-20">
          <p className="text-sm font-semibold uppercase tracking-[0.18em] text-lime">
            PS4 · one screen · two pads
          </p>
          <h1 className="mt-3 max-w-3xl font-display text-5xl leading-none tracking-wide sm:text-7xl">
            Book the screen. Or enter the sprint.
          </h1>
          <p className="mt-5 max-w-xl text-lg text-muted">
            A pop-up console session. You play on a 43-inch TV. Winners of the weekend sprint are
            paid the same day by mobile money.
          </p>

          <div className="mt-8 grid gap-3 sm:grid-cols-2">
            <div className="rounded-card border border-line bg-surface p-5">
              <Calendar className="size-5 text-lime" aria-hidden />
              <p className="mt-3 text-sm text-muted">Next date</p>
              <p className="font-display text-3xl tracking-wide">{slot.when}</p>
              <p className="mt-1 text-sm text-muted">{slot.whenNote}</p>
            </div>
            <div className="rounded-card border border-line bg-surface p-5">
              <MapPin className="size-5 text-ember" aria-hidden />
              <p className="mt-3 text-sm text-muted">Place</p>
              <p className="font-display text-3xl tracking-wide">{slot.where}</p>
              <p className="mt-1 text-sm text-muted">{slot.whereNote}</p>
            </div>
          </div>

          <a
            href={chat}
            target="_blank"
            rel="noreferrer"
            className="mt-6 inline-flex min-h-12 items-center gap-2 rounded-full bg-lime px-6 font-semibold text-ink"
          >
            <MessageCircle className="size-4" aria-hidden />
            WhatsApp for the pin and the time
          </a>
        </section>

        <section id="price" className="border-t border-line">
          <div className="mx-auto max-w-5xl px-5 py-14">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-ember">Price</p>
            <h2 className="mt-2 font-display text-4xl tracking-wide">Pay in {slot.currency}</h2>
            <ul className="mt-8 grid gap-3 md:grid-cols-3">
              {rates.map((rate) => (
                <li key={rate.id} className="rounded-card border border-line bg-surface p-5">
                  <p className="text-sm text-muted">{rate.name}</p>
                  <p className="mt-3 font-display text-5xl tracking-wide">
                    <span className="mr-2 text-2xl text-lime">{slot.currency}</span>
                    {rate.price}
                  </p>
                  <p className="mt-2 text-sm text-muted">{rate.note}</p>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <section id="games" className="border-t border-line bg-surface">
          <div className="mx-auto max-w-5xl px-5 py-14">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-lime">
              On the PS4
            </p>
            <h2 className="mt-2 font-display text-4xl tracking-wide">What you play</h2>
            <ul className="mt-8 grid gap-3 sm:grid-cols-3">
              {games.map((game) => (
                <li key={game} className="rounded-card border border-line bg-bg px-5 py-6">
                  <p className="font-display text-2xl tracking-wide">{game}</p>
                </li>
              ))}
            </ul>
            <p className="mt-4 max-w-xl text-sm text-muted">
              Ask for a title in the chat. If both discs are free, that is what goes on the screen.
            </p>
          </div>
        </section>

        <section id="sprint" className="border-t border-line">
          <div className="mx-auto max-w-5xl px-5 py-14">
            <p className="text-sm font-semibold uppercase tracking-[0.18em] text-muted">
              Weekend sprint
            </p>
            <h2 className="mt-2 font-display text-4xl tracking-wide">How the bracket runs</h2>
            <div className="mt-6 flex flex-wrap gap-2">
              {formats.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={format === item.id}
                  onClick={() => setFormat(item.id)}
                  className={`min-h-11 rounded-full px-4 text-sm font-semibold ${
                    format === item.id ? "bg-lime text-ink" : "border border-line text-fg"
                  }`}
                >
                  {item.name}
                </button>
              ))}
            </div>
            <p className="mt-6 font-display text-3xl tracking-wide">{active?.when}</p>
            <ul className="mt-4 max-w-xl space-y-3">
              {active?.points.map((point) => (
                <li key={point} className="border-l-2 border-lime pl-4">
                  {point}
                </li>
              ))}
            </ul>
            <p className="mt-6 max-w-xl text-sm text-muted">
              Entry is {slot.currency} {rates[2].price}. The house cut is said out loud before the
              first match. The rest is paid to the podium before you leave.
            </p>
            <a
              href={chat}
              target="_blank"
              rel="noreferrer"
              className="mt-8 inline-flex min-h-12 items-center gap-2 rounded-full bg-fg px-6 font-semibold text-ink"
            >
              <MessageCircle className="size-4" aria-hidden />
              Enter on WhatsApp
            </a>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-5xl flex-col gap-2 px-5 py-8 text-sm text-muted sm:flex-row sm:justify-between">
          <p className="font-display text-xl tracking-wide text-fg">FEAR</p>
          <p>Next weekend · pop-up · prices in {slot.currency}</p>
        </div>
      </footer>
    </div>
  );
}
