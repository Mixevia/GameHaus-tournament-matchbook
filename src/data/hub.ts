/** E.164 digits only, no plus. Empty until the desk number is set. */
export const whatsappE164 = "";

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
    price: 300,
    note: "Two players, one screen.",
  },
  {
    id: "hour",
    name: "Full hour",
    price: 500,
    note: "A private slot, or a warm-up before the sprint.",
  },
  {
    id: "sprint",
    name: "Sprint entry",
    price: 200,
    note: "Weekend bracket. Prize is the entry money, paid the same day by mobile money.",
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
