/** E.164 digits only, no plus. */
export const whatsappE164 = "256789671833";

/** Single toggle to turn sprint entries off without removing the page or the rules. */
export const sprintEntriesEnabled = true;

export const slot = {
  when: "Next weekend",
  whenNote: "Day and start time are confirmed on WhatsApp.",
  where: "Pop-up",
  whereNote: "The pin is sent before you travel. Do not move until it lands.",
  currency: "UGX",
} as const;

export const rates = [
  {
    id: "1h",
    name: "1 hour",
    price: 10000,
    note: "Two players, one screen.",
  },
  {
    id: "2h",
    name: "2 hours",
    price: 15000,
    note: "A longer session for back-to-back matches.",
  },
  {
    id: "3h",
    name: "3 hours",
    price: 25000,
    note: "An extended slot on the screen.",
  },
  {
    id: "sprint",
    name: "Sprint entry",
    price: 15000,
    note: "Weekend bracket. Same-day mobile money payout. GameHaus pays the transfer fee.",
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
export const houseCutRate = 0.145;
export const houseCutPercentLabel = "14.5%";
export const sprintRate = rates[3];
export const money = (amount: number) => `${slot.currency} ${amount.toLocaleString("en-UG")}`;

/** Fill these placeholders before entries open / before the first match. */
export const sprintPlaceholders = {
  gameAndSettings: "[To be named before entries open]",
  swissRoundsAndTieBreaks: "[To be announced before the first match]",
  refereeName: "[To be named before the first match]",
};

export const houseCutRule =
  "House cut: 14.5% of entry fees. With eight players at UGX 15,000, that's UGX 120,000 collected, UGX 17,400 to GameHaus and UGX 102,600 in prizes.";

export const transferFeeRule = "Same day by mobile money. GameHaus pays the transfer fee.";

export type SprintPayoutBreakdown = {
  players: number;
  cancelled: boolean;
  collected: number;
  houseCut: number;
  prizePool: number;
  firstSharePct: number;
  secondSharePct: number;
  first: number;
  second: number;
  rounded: boolean;
};

export const sprintPlayerCounts = [4, 5, 6, 7, 8] as const;

export function sprintPayout(players: number): SprintPayoutBreakdown {
  if (players < 4) {
    return {
      players,
      cancelled: true,
      collected: 0,
      houseCut: 0,
      prizePool: 0,
      firstSharePct: 0,
      secondSharePct: 0,
      first: 0,
      second: 0,
      rounded: false,
    };
  }
  const collected = players * sprintRate.price;
  const houseCut = Math.round(collected * houseCutRate);
  const prizePool = collected - houseCut;
  if (players <= 5) {
    return {
      players,
      cancelled: false,
      collected,
      houseCut,
      prizePool,
      firstSharePct: 100,
      secondSharePct: 0,
      first: prizePool,
      second: 0,
      rounded: false,
    };
  }
  const rawFirst = (prizePool * 70) / 100;
  const first = Math.round(rawFirst);
  const second = prizePool - first;
  return {
    players,
    cancelled: false,
    collected,
    houseCut,
    prizePool,
    firstSharePct: 70,
    secondSharePct: 30,
    first,
    second,
    rounded: Math.abs(rawFirst - first) > 0.001,
  };
}

/** Exact nine owner-supplied rules. No extra terms added. */
export const sprintRulebook = [
  {
    id: "house-cut",
    title: "House cut and payout tiers",
    text: `${houseCutRule} 4–5 players: the winner takes the whole prize pool. 6–8 players: 70% to first and 30% to second. Fewer than 4: cancel and refund everyone in full.`,
  },
  {
    id: "late-arrival",
    title: "Late arrival",
    text: "10 minutes' grace from the player's called match, then they forfeit it. No refund once the draw is made.",
  },
  {
    id: "knockout-draw",
    title: "Knockout draw",
    text: `Play extra time and penalties if the game has them, otherwise replay once, then sudden death. Game and match settings: ${sprintPlaceholders.gameAndSettings}.`,
  },
  {
    id: "swiss-draw",
    title: "Swiss draw",
    text: `3 points for a win, 1 for a draw, 0 for a loss. Rounds and tie-breaks: ${sprintPlaceholders.swissRoundsAndTieBreaks}.`,
  },
  {
    id: "controller-disconnects",
    title: "Controller disconnects",
    text: "Pause, reconnect and resume. If play continued without the player, restart from the previous score with the remaining time.",
  },
  {
    id: "power-cut",
    title: "Power cut or console crash",
    text: "Restart from the recorded score and time. If the event can't finish that day, offer a new date or a full refund.",
  },
  {
    id: "cheating",
    title: "Deliberate unplugging or cheating",
    text: "Forfeit the match, or disqualification if repeated.",
  },
  {
    id: "disputes",
    title: "Disputes",
    text: `The named referee decides before the next match starts. Referee: ${sprintPlaceholders.refereeName}.`,
  },
  {
    id: "payout",
    title: "Payout",
    text: transferFeeRule,
  },
] as const;

/** Four launch-gate rule categories supplied by the owner. */
export const sprintRules = {
  houseCut: `${houseCutRule} 4–5 players: the winner takes the whole prize pool. 6–8 players: 70% to first and 30% to second. Fewer than 4: cancel and refund everyone in full.`,
  lateArrivals:
    "10 minutes' grace from the player's called match, then they forfeit it. No refund once the draw is made.",
  draws: `Knockout draw: Play extra time and penalties if the game has them, otherwise replay once, then sudden death. Game and match settings: ${sprintPlaceholders.gameAndSettings}. Swiss draw: 3 points for a win, 1 for a draw, 0 for a loss. Rounds and tie-breaks: ${sprintPlaceholders.swissRoundsAndTieBreaks}.`,
  disconnections:
    "Controller disconnects: Pause, reconnect and resume. If play continued without the player, restart from the previous score with the remaining time. Power cut or console crash: Restart from the recorded score and time. If the event can't finish that day, offer a new date or a full refund. Deliberate unplugging or cheating: Forfeit the match, or disqualification if repeated.",
};

export function canOpenSprintEntries(rules: typeof sprintRules) {
  return Object.values(rules).every((rule) => Boolean(rule.trim()));
}

export const sprintEntriesOpen = sprintEntriesEnabled && canOpenSprintEntries(sprintRules);

export const sprintPendingNote =
  "Sprint entries are currently closed. Check back on WhatsApp for the next opening.";

export const sprintRulesHref = whatsappHref(
  `Please send the ${businessName} sprint rules and next opening date.`,
);

export function bookingHref(intent: "session" | "sprint", rateId?: string) {
  const rate = rates.find((item) => item.id === rateId);
  const option = rate ? ` ${rate.name.toLowerCase()} (${money(rate.price)}).` : ".";
  return whatsappHref(
    intent === "sprint"
      ? `I want to enter the ${businessName} weekend sprint (${money(sprintRate.price)}). ${houseCutRule} ${transferFeeRule} Please send the day, time and location pin.`
      : `I want to book a ${businessName} session${option} Please send the day, time and location pin.`,
  );
}

export type BookingDetails = {
  rateId: (typeof rates)[number]["id"];
  name: string;
  day: string;
  time: string;
  players: string;
  gamesWanted?: string;
  sprintRulesAccepted?: boolean;
};

export const bookingConfirmation = "A slot is booked only once we confirm it on WhatsApp.";
export const sprintRulesAgreementText =
  "I have read, understood, and agree to the GameHaus sprint rules.";

export function bookingDetailsHref(details: BookingDetails) {
  const rate = rates.find((item) => item.id === details.rateId);
  if (!rate) throw new Error("Choose a booking option.");
  return whatsappHref(
    [
      `I want to ${rate.id === "sprint" ? `enter the ${businessName} weekend sprint` : `book a ${businessName} session`}.`,
      `Option: ${rate.name} (${money(rate.price)})`,
      `Name: ${details.name.trim()}`,
      `Preferred day: ${details.day}`,
      `Preferred time: ${details.time}`,
      ...(rate.id === "sprint"
        ? [
            houseCutRule,
            transferFeeRule,
            ...(details.sprintRulesAccepted ? [sprintRulesAgreementText] : []),
          ]
        : [`Players: ${details.players}`]),
      ...(details.gamesWanted?.trim() ? [`Games wanted: ${details.gamesWanted.trim()}`] : []),
      "Please confirm availability, the day, time and location pin.",
      "I understand my slot is booked only once you confirm it on WhatsApp.",
    ].join("\n"),
  );
}

export const gameRequestNote = "A request does not guarantee the game will be available.";

export function gameRequestHref(game: string, name = "") {
  if (!game.trim()) throw new Error("Enter a game name.");
  return whatsappHref(
    [
      `${businessName} game request: ${game.trim()}.`,
      ...(name.trim() ? [`Name: ${name.trim()}.`] : []),
      gameRequestNote,
    ].join("\n"),
  );
}

export function bookingRequestHref(details: BookingDetails) {
  if (details.rateId === "sprint" && !sprintEntriesOpen) {
    return sprintRulesHref;
  }
  if (details.rateId === "sprint" && details.sprintRulesAccepted === false) {
    throw new Error("Confirm you have read, understood, and agree to the sprint rules.");
  }
  return bookingDetailsHref(details);
}

export const faqs = [
  {
    question: "How do I book?",
    answer:
      "Message us on WhatsApp to book a session or enter the weekend sprint. We will confirm the day and start time.",
  },
  {
    question: "Where do I go?",
    answer:
      "This is a pop-up. The location pin is sent before you travel. Do not move until it lands.",
  },
  {
    question: "What do we play on?",
    answer:
      "One PS4, a 43-inch TV and two controllers. Local multiplayer only. Ask for a game title on WhatsApp.",
  },
  {
    question: "How are sprint winners paid?",
    answer: `${houseCutRule} ${transferFeeRule}`,
  },
];

export const siteUrl = "https://game-haus.vercel.app";

export type ReferralOptionId = "challenge" | "crew" | "curiosity";

export type ReferralOption = {
  id: ReferralOptionId;
  label: string;
  summary: string;
};

export const referralOptions: readonly ReferralOption[] = [
  {
    id: "challenge",
    label: "Challenge a friend",
    summary:
      "Think you can actually beat me? 🎮\n\nPull up to GameHaus — pop-up PS4 sessions & a weekend sprint where winners get paid same day by mobile money. 🏆\n\nNo excuses, come prove it 👉",
  },
  {
    id: "crew",
    label: "Rally the crew",
    summary:
      "Who's locking in this weekend? 👀\n\nBig screen. Two pads. Main character energy & unlimited bragging rights. 🎮\n\nGrab a slot or enter the sprint at GameHaus 👉",
  },
  {
    id: "curiosity",
    label: "Spark curiosity",
    summary:
      "One screen. Two pads. Zero mercy. 🏆\n\nReal talk, you don't wanna miss what's going down at GameHaus this weekend 👉",
  },
] as const;

export const referralCopy = {
  title: businessName,
  summary: referralOptions[0].summary,
};

export function referralText(url = siteUrl, optionId: ReferralOptionId = "challenge") {
  const option = referralOptions.find((item) => item.id === optionId) ?? referralOptions[0];
  const cleanUrl = url.trim();
  return cleanUrl ? `${option.summary} ${cleanUrl}` : option.summary;
}

export function referralWhatsAppHref(url = siteUrl, optionId: ReferralOptionId = "challenge") {
  return `https://api.whatsapp.com/send/?text=${encodeURIComponent(referralText(url, optionId))}`;
}

export type SocialPlatform = "whatsapp" | "instagram" | "tiktok" | "x" | "youtube" | "facebook";

export type SocialHandle = {
  id: SocialPlatform;
  label: string;
  handle: string;
  url: string;
};

/** Fill in each platform's real handle and URL when ready; empty URLs display as "Link soon". */
export const socialHandles: SocialHandle[] = [
  {
    id: "whatsapp",
    label: "WhatsApp",
    handle: "+256 789 671 833",
    url: whatsappHref(`Hi ${businessName}, I found you on your website and have a question.`),
  },
  {
    id: "instagram",
    label: "Instagram",
    handle: "",
    url: "",
  },
  {
    id: "tiktok",
    label: "TikTok",
    handle: "",
    url: "",
  },
  {
    id: "x",
    label: "X",
    handle: "",
    url: "",
  },
  {
    id: "youtube",
    label: "YouTube",
    handle: "",
    url: "",
  },
  {
    id: "facebook",
    label: "Facebook",
    handle: "",
    url: "",
  },
];
