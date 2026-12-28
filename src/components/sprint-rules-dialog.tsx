import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { money, sprintRate, sprintRulebook } from "@/data/hub";

export function SprintRulesDialog({
  open,
  onOpenChange,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="rules-dialog">
        <DialogHeader className="rules-dialog-header">
          <DialogTitle className="rules-dialog-title">Weekend sprint rules</DialogTitle>
          <DialogDescription className="rules-dialog-desc">
            Entry fee: {money(sprintRate.price)} per player. Review all nine rules before you enter.
          </DialogDescription>
        </DialogHeader>
        <ol className="rules-list">
          {sprintRulebook.map((rule, index) => (
            <li key={rule.id} className="rules-item">
              <div className="rules-item-head">
                <span className="rules-num tabular-nums">0{index + 1}</span>
                <h3>{rule.title}</h3>
              </div>
              <p>{rule.text}</p>
            </li>
          ))}
        </ol>
      </DialogContent>
    </Dialog>
  );
}
