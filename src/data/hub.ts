/** E.164 digits only, no plus. */
export const whatsappE164 = "256789671833";

export const slot = {
  when: "Next weekend",
  whenNote: "Day and start time go out in the WhatsApp call.",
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

export const games = [
  "Named in the weekend call",
  "Local multiplayer only",
  "Two controllers, one PS4",
] as const;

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

export const businessName = "Paer Haus Hub";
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
export const faqs = [
  { question: "How do I book?", answer: "Message us on WhatsApp to book a session or enter the weekend sprint. We will confirm the day and start time." },
  { question: "Where do I go?", answer: "This is a pop-up. The location pin is sent before you travel. Do not move until it lands." },
  { question: "What do we play on?", answer: "One PS4, a 43-inch TV and two controllers. Local multiplayer only. Ask for a game title on WhatsApp." },
  { question: "How are sprint winners paid?", answer: `${houseCutRule} Payout is by mobile money.` },
];
