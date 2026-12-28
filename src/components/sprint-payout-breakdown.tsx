import { useState } from "react";
import {
  houseCutPercentLabel,
  houseCutRate,
  money,
  sprintPayout,
  sprintPlayerCounts,
  sprintRate,
  transferFeeRule,
} from "@/data/hub";

const prizePoolPercentLabel = `${Number(((1 - houseCutRate) * 100).toFixed(1))}%`;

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
          Preview split by players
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
          <dt>Total collected</dt>
          <dd className="tabular-nums">100%</dd>
        </div>
        <div>
          <dt>GameHaus house cut</dt>
          <dd className="tabular-nums">{houseCutPercentLabel}</dd>
        </div>
        <div className="payout-pool-row">
          <dt>Prize pool</dt>
          <dd className="tabular-nums">{prizePoolPercentLabel}</dd>
        </div>
        <div className="payout-winner-row">
          <dt>1st place (of prize pool)</dt>
          <dd className="tabular-nums">{payout.firstSharePct}%</dd>
        </div>
        {payout.secondSharePct > 0 && (
          <div className="payout-winner-row">
            <dt>2nd place (of prize pool)</dt>
            <dd className="tabular-nums">{payout.secondSharePct}%</dd>
          </div>
        )}
      </dl>

      <p className="payout-footnote">
        Fewer than 4 players: cancel and refund everyone in full (100%). Exact collection and
        payout amounts are handled privately by admins. {transferFeeRule}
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
