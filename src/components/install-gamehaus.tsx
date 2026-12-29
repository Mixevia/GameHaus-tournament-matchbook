import { useEffect, useState } from "react";
import { Download } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogTitle } from "@/components/ui/dialog";
import { installInstructions } from "@/lib/install";

/** Single toggle to deactivate or re-enable the Install GameHaus control. */
export const installButtonEnabled = false;

export function InstallGameHaus() {
  const [open, setOpen] = useState(false);
  const [instructions, setInstructions] = useState("");
  const [installed, setInstalled] = useState(false);
  useEffect(() => {
    setInstructions(installInstructions(navigator.userAgent, navigator.maxTouchPoints));
    const standalone = window.matchMedia("(display-mode: standalone)");
    const sync = () => setInstalled(standalone.matches || Boolean((navigator as Navigator & { standalone?: boolean }).standalone));
    const done = () => setInstalled(true);
    sync();
    standalone.addEventListener("change", sync);
    window.addEventListener("appinstalled", done);
    return () => { standalone.removeEventListener("change", sync); window.removeEventListener("appinstalled", done); };
  }, []);
  async function install() {
    if (!installButtonEnabled) return;
    const prompt = window.gameHausInstallPrompt;
    if (!prompt) { setOpen(true); return; }
    delete window.gameHausInstallPrompt;
    try {
      await prompt.prompt();
      await prompt.userChoice;
    } catch { setOpen(true); }
  }
  const deactivated = !installButtonEnabled;
  return <>
    <button type="button" className="install-action" onClick={install} disabled={installed || deactivated} aria-disabled={installed || deactivated || undefined} title={deactivated && !installed ? "Install is temporarily unavailable" : undefined}>{installed ? "GameHaus installed" : "Install GameHaus"}<Download size={17} aria-hidden="true" /></button>
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogContent className="install-dialog">
        <DialogTitle>Install GameHaus</DialogTitle>
        <DialogDescription className="install-instructions">{instructions}</DialogDescription>
      </DialogContent>
    </Dialog>
  </>;
}
