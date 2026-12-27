export interface InstallPromptEvent extends Event {
  prompt(): Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed" }>;
}

declare global {
  interface Window { gameHausInstallPrompt?: InstallPromptEvent; }
}

// Server-rendered before the application scripts so early browser events are retained.
export const installCaptureScript = `(function () {
  window.addEventListener('beforeinstallprompt', function (event) {
    event.preventDefault();
    window.gameHausInstallPrompt = event;
    window.dispatchEvent(new Event('gamehaus-install-ready'));
  });
  window.addEventListener('appinstalled', function () {
    delete window.gameHausInstallPrompt;
  });
})();`;

export function installInstructions(userAgent: string, touchPoints: number): string {
  const ios = /iPad|iPhone|iPod/.test(userAgent) || (/Macintosh/.test(userAgent) && touchPoints > 1);
  return ios
    ? "Open GameHaus in Safari, tap Share, then Add to Home Screen. Tap Add to finish."
    : "Open your browser menu and choose Install app or Add to Home Screen. On a computer, look for the install icon in the address bar. If these options are missing, open GameHaus in Chrome or Edge and try again.";
}
