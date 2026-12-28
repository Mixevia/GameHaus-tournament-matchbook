/** E.164 digits only, no plus. */
export const whatsappE164 = "256789671833";

export const slot = {
  when: "Next weekend",
  whenNote: "Day and start time are confirmed on WhatsApp.",
  where: "Pop-up",
  whereNote: "The pin is sent before you travel. Do not move until it lands.",
  currency: "UGX",
} as const;

export const rates = [
  {
    id: "half",
    name: "Half hour",
    price: 5000,
    note: "Two players, one screen.",
  },
  {
    id: "hour",
    name: "Full hour",
    price: 10000,
    note: "A private slot, or a warm-up before the sprint.",
  },
  {
    id: "sprint",
    name: "Sprint entry",
    price: 10000,
    note: "Weekend bracket. Same-day mobile money payout, minus the announced house cut.",
  },
] as const;

/** Add only confirmed game titles; hide the available-title list while empty. */
export const games: string[] = [];

export const formats = [
  {
    id: "elim",
    name: "Single elimination",
    when: "4–8 players",
    points: [
      "One loss and you are out.",
      "The final is the match people stay for.",
    ],
  },
  {
    id: "swiss",
    name: "Swiss",
    when: "Everyone plays the same rounds",
    points: [
      "You are not out after one loss.",
      "You play someone with a similar record.",
    ],
  },
] as const;

export function whatsappHref(message: string) {
  const text = encodeURIComponent(message);
  return whatsappE164
    ? `https://wa.me/${whatsappE164}?text=${text}`
    : `https://wa.me/?text=${text}`;
}

export const businessName = "GameHaus";
export const houseCutRule = "Entry money, minus a house cut announced before the first match, is paid to the winners the same day.";
export const sprintRate = rates[2];
export const money = (amount: number) => `${slot.currency} ${amount.toLocaleString("en-UG")}`;
export function bookingHref(intent: "session" | "sprint", rateId?: string) {
  const rate = rates.find((item) => item.id === rateId);
  const option = rate ? ` ${rate.name.toLowerCase()} (${money(rate.price)}).` : ".";
  return whatsappHref(intent === "sprint"
    ? `I want to enter the ${businessName} weekend sprint (${money(sprintRate.price)}). Please send the day, time, location pin and house cut details.`
    : `I want to book a ${businessName} session${option} Please send the day, time and location pin.`);
}
export type BookingDetails = {
  rateId: (typeof rates)[number]["id"];
  name: string;
  day: string;
  time: string;
  players: string;
  gamesWanted?: string;
};
export const bookingConfirmation = "A slot is booked only once we confirm it on WhatsApp.";
export function bookingDetailsHref(details: BookingDetails) {
  const rate = rates.find((item) => item.id === details.rateId);
  if (!rate) throw new Error("Choose a booking option.");
  return whatsappHref([
    `I want to ${rate.id === "sprint" ? `enter the ${businessName} weekend sprint` : `book a ${businessName} session`}.`,
    `Option: ${rate.name} (${money(rate.price)})`,
    `Name: ${details.name.trim()}`,
    `Preferred day: ${details.day}`,
    `Preferred time: ${details.time}`,
    ...(rate.id === "sprint" ? [houseCutRule] : [`Players: ${details.players}`]),
    ...(details.gamesWanted?.trim() ? [`Games wanted: ${details.gamesWanted.trim()}`] : []),
    "Please confirm availability, the day, time and location pin.",
    "I understand my slot is booked only once you confirm it on WhatsApp.",
  ].join("\n"));
}
export const gameRequestNote = "A request does not guarantee the game will be available.";
export function gameRequestHref(game: string, name = "") {
  if (!game.trim()) throw new Error("Enter a game name.");
  return whatsappHref([
    `${businessName} game request: ${game.trim()}.`,
    ...(name.trim() ? [`Name: ${name.trim()}.`] : []),
    gameRequestNote,
  ].join("\n"));
}

/** Entries remain closed until the owner supplies all four published rules. */
export const sprintRules = { houseCut: "", lateArrivals: "", draws: "", disconnections: "" };
export function canOpenSprintEntries(rules: typeof sprintRules) {
  return Object.values(rules).every((rule) => Boolean(rule.trim()));
}
export const sprintEntriesOpen = canOpenSprintEntries(sprintRules);
export const sprintPendingNote = "Sprint entries are not open yet. The house cut and rules for late arrivals, draws and disconnections must be published first.";
export const sprintRulesHref = whatsappHref(`Please send the ${businessName} sprint house cut and rules for late arrivals, draws and disconnections. I understand entries are not open yet.`);
export function bookingRequestHref(details: BookingDetails) {
  return details.rateId === "sprint" && !sprintEntriesOpen ? sprintRulesHref : bookingDetailsHref(details);
}
export const faqs = [
  { question: "How do I book?", answer: "Message us on WhatsApp to book a session or enter the weekend sprint. We will confirm the day and start time." },
  { question: "Where do I go?", answer: "This is a pop-up. The location pin is sent before you travel. Do not move until it lands." },
  { question: "What do we play on?", answer: "One PS4, a 43-inch TV and two controllers. Local multiplayer only. Ask for a game title on WhatsApp." },
  { question: "How are sprint winners paid?", answer: `${houseCutRule} Payout is by mobile money.` },
];
