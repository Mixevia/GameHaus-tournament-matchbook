import { useState } from "react";
import {
  houseCutPercentLabel,
  money,
  sprintPayout,
  sprintPlayerCounts,
  sprintRate,
  transferFeeRule,
} from "@/data/hub";

export function SprintPayoutBreakdown({
  onOpenRules,
}: {
  onOpenRules: () => void;
}) {
  const [players, setPlayers] = useState<number>(8);
  const payout = sprintPayout(players);

  return (
    <div className="payout-rule">
      <p className="payout-header-row">
        <span className="payout-kicker">Sprint entry</span>
        <strong className="tabular-nums">{money(sprintRate.price)}</strong>
      </p>

      <div className="payout-selector-block">
        <span className="payout-selector-label" id="payout-players-label">
          Preview payout by players
        </span>
        <div
          className="payout-player-tabs"
          role="group"
          aria-labelledby="payout-players-label"
        >
          {sprintPlayerCounts.map((count) => (
            <button
              key={count}
              type="button"
              aria-pressed={players === count}
              className="tabular-nums"
              onClick={() => setPlayers(count)}
            >
              {count}
            </button>
          ))}
        </div>
      </div>

      <dl className="payout-table">
        <div>
          <dt>Collected ({players} × {money(sprintRate.price)})</dt>
          <dd className="tabular-nums">{money(payout.collected)}</dd>
        </div>
        <div>
          <dt>GameHaus ({houseCutPercentLabel})</dt>
          <dd className="tabular-nums">{money(payout.houseCut)}</dd>
        </div>
        <div className="payout-pool-row">
          <dt>Prize pool</dt>
          <dd className="tabular-nums">{money(payout.prizePool)}</dd>
        </div>
        <div className="payout-winner-row">
          <dt>1st place ({payout.firstSharePct}%)</dt>
          <dd className="tabular-nums">{money(payout.first)}</dd>
        </div>
        {payout.second > 0 && (
          <div className="payout-winner-row">
            <dt>2nd place ({payout.secondSharePct}%)</dt>
            <dd className="tabular-nums">{money(payout.second)}</dd>
          </div>
        )}
      </dl>

      {payout.rounded && (
        <p className="payout-footnote">
          Exact 70% / 30% split is UGX 62,842.50 / UGX 26,932.50, rounded to whole shillings to
          match the prize pool.
        </p>
      )}

      <p className="payout-footnote">
        Fewer than 4: cancel and refund everyone in full. {transferFeeRule}
      </p>

      <button
        type="button"
        className="rules-trigger-btn"
        onClick={onOpenRules}
      >
        Read sprint rules
      </button>
    </div>
  );
}
