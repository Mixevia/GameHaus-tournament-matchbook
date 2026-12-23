# Paer Haus Hub redesign

## Goal
Make the single-page site feel like a local tournament night and help visitors book a session or enter the sprint through WhatsApp, especially on Android phones using mobile data.

## Name and prices
The requested updates are already checked in the running preview:
- Paer Haus Hub throughout the page, browser title, and booking message.
- Half hour: UGX 5,000.
- Full hour: UGX 10,000.
- Sprint entry: UGX 50,000, including the sprint explanation.
- Booking number stays +256789671833.

## Visual direction
Keep the dark background, warm light text, lime booking actions, orange sprint highlights, Oswald headings, and Figtree body text. Introduce a fight-poster/scoreboard layout with strong type, numbered sections, controller-button motifs, subtle scan lines, and bracket connectors. Avoid photos, videos, game covers, purple gradients, and glass effects.

## Page, in build order
1. Header: Paer Haus Hub wordmark, WhatsApp action, and Price/Games/Sprint links that stay reachable on phones.
2. Opening section: retain “Book the screen. Or enter the sprint.” Add “Book a session” and “Enter the sprint” with different prefilled messages. Arrange the next date and place as a match card. Fit the headline and actions within a 360×740 screen.
3. How it works: message us, get the time and location pin, then play.
4. Prices: three selectable cards using the confirmed prices; emphasize sprint entry in orange. Each booking link includes the selected option and price.
5. Games: lightweight tiles with the current descriptions; no invented titles.
6. Sprint: keep Single elimination/Swiss switching. Show an illustrative eight-player bracket and a round-by-round pairing table using Player 1-style labels, clearly marked as examples rather than actual entrants.
7. FAQ: keyboard-friendly accordion answering only questions supported by the existing facts, such as equipment, location confirmation, booking, formats, and payout.
8. Footer: final WhatsApp action. On phones, show a sticky booking bar only after the opening section has passed, with enough space below the content to prevent overlap.

## Content and behaviour
- Preserve the 43-inch TV, one PS4, two controllers, next-weekend/date confirmation wording, location-pin process, and mobile-money payout.
- Use exactly: “Entry money, minus a house cut announced before the first match, is paid to the winners the same day.”
- Keep the name, number, dates, place, prices, games, and reusable booking messages together in the existing business data file.
- Keep navigation within the single page and do not add login, payments, a database, or server integrations.
- Add subtle press states and optional reveal/connector motion that respects reduced motion.
- No new installation features or service worker. Keep the existing installation path unchanged during this visual redesign; removing it would be a separate decision because the migration preserved it.

## Technical details
Use the existing TanStack Start page, semantic colour tokens in the stylesheet, and the existing accordion controls. Use lightweight HTML/CSS tournament diagrams without a diagram library or interactive canvas. Use intent-specific WhatsApp URLs, not automatic message sending. Trigger the phone booking bar with a browser-only observation of the opening section, keeping server rendering stable.

## Verification
- Check 360, 768 and 1280px widths for readability, reachable navigation and sideways scrolling.
- Check every booking link’s phone number, intent, selected price and encoded message without sending a message.
- Exercise both tournament formats, FAQ controls, and the sticky booking bar in the browser.
- Check keyboard access, visible focus, reduced-motion treatment, and minimum 44px touch targets.
- Run the existing tests and add tests for intent-specific booking messages and price selection; retain the confirmed-price tests.
- Confirm clean compilation and no client runtime errors.

## Approval checkpoint
Approve this plan before the wider layout changes. The name and price updates remain in place while the plan awaits your decision.
