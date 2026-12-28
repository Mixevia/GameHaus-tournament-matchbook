import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Copy, Share2 } from "lucide-react";
import {
  businessName,
  referralOptions,
  referralText,
  referralWhatsAppHref,
  siteUrl,
  socialHandles,
  type ReferralOptionId,
  type SocialPlatform,
} from "@/data/hub";

function SocialIcon({ id }: { id: SocialPlatform }) {
  switch (id) {
    case "instagram":
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="3" y="3" width="18" height="18" rx="5" />
          <circle cx="12" cy="12" r="4" />
          <circle cx="17.5" cy="6.5" r="0.8" fill="currentColor" stroke="none" />
        </svg>
      );
    case "tiktok":
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M14 4v10.5a3.5 3.5 0 1 1-3.5-3.5" />
          <path d="M14 4c.8 2.8 2.7 4.4 5.5 4.8" />
        </svg>
      );
    case "x":
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M4 4l16 16" />
          <path d="M20 4L4 20" />
        </svg>
      );
    case "youtube":
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <rect x="2.5" y="5.5" width="19" height="13" rx="3.5" />
          <polygon points="10,9 16,12 10,15" fill="currentColor" stroke="none" />
        </svg>
      );
    case "facebook":
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V21" />
          <path d="M6.5 11.5h7" />
        </svg>
      );
    case "whatsapp":
    default:
      return (
        <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 11.5a8 8 0 0 1-11.9 7l-4.1 1 1.1-3.9A8 8 0 1 1 20 11.5z" />
          <path d="M9.5 9.2c.3-.5.7-.5 1-.2l1 1.2c.2.3.1.7-.1.9l-.5.5c.6 1 1.4 1.8 2.4 2.4l.5-.5c.3-.2.6-.3.9-.1l1.2 1c.3.3.3.7-.2 1-.7.5-1.6.6-2.4.2a9.6 9.6 0 0 1-4.1-4.1c-.4-.8-.3-1.7.3-2.5z" fill="currentColor" stroke="none" />
        </svg>
      );
  }
}

async function copyToClipboard(text: string) {
  if (navigator.clipboard?.writeText) {
    await navigator.clipboard.writeText(text);
    return;
  }
  const helper = document.createElement("textarea");
  helper.value = text;
  helper.setAttribute("readonly", "true");
  helper.style.position = "fixed";
  helper.style.opacity = "0";
  document.body.appendChild(helper);
  helper.select();
  document.execCommand("copy");
  document.body.removeChild(helper);
}

export function ShareAndSocials() {
  const [selectedId, setSelectedId] = useState<ReferralOptionId>("challenge");
  const [status, setStatus] = useState("");
  const [copied, setCopied] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  const selected = referralOptions.find((item) => item.id === selectedId) ?? referralOptions[0];
  const message = referralText(siteUrl, selected.id);
  const hasPendingSocials = socialHandles.some((social) => !social.url.trim());

  const flashStatus = (text: string, markCopied = false) => {
    setStatus(text);
    setCopied(markCopied);
    if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => {
      setStatus("");
      setCopied(false);
    }, 2800);
  };

  const handleCopy = async () => {
    try {
      await copyToClipboard(message);
      flashStatus("Copied — paste it in any chat or post to share GameHaus.", true);
    } catch {
      flashStatus("Could not copy automatically. Select the text above and copy it.");
    }
  };

  const handleShare = async () => {
    if (typeof navigator.share === "function") {
      try {
        await navigator.share({
          title: businessName,
          text: message,
        });
        flashStatus("Thanks for sharing GameHaus.");
        return;
      } catch (error) {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }
      }
    }
    await handleCopy();
  };

  return (
    <section
      id="share"
      className="section section-rule share-section"
      aria-labelledby="share-title"
    >
      <div className="wrap share-socials-grid">
        <div className="share-card">
          <p className="eyebrow">08. Bring a friend</p>
          <h2 id="share-title">
            Pass it on.
            <br />
            Bring a rival.
          </h2>
          <p className="share-intro">
            Pick your vibe and send {businessName} to a friend, the group chat, or your story.
          </p>

          <div className="referral-tabs" role="group" aria-label="Choose share message">
            {referralOptions.map((option) => (
              <button
                key={option.id}
                type="button"
                aria-pressed={selected.id === option.id}
                onClick={() => {
                  setSelectedId(option.id);
                  setStatus("");
                  setCopied(false);
                }}
              >
                {option.label}
              </button>
            ))}
          </div>

          <div key={selected.id} className="referral-preview format-crossfade" aria-label="Message ready to share">
            <span className="referral-preview-label">{selected.label}</span>
            <p className="referral-message-body">{message}</p>
          </div>

          <div className="share-actions">
            <button type="button" className="action action-lime" onClick={handleShare}>
              <span>Share {businessName}</span>
              <Share2 size={18} aria-hidden="true" />
            </button>
            <a
              href={referralWhatsAppHref(siteUrl, selected.id)}
              target="_blank"
              rel="noreferrer"
              className="share-secondary-btn"
            >
              <span>Share on WhatsApp</span>
              <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            <button type="button" className="share-secondary-btn" onClick={handleCopy}>
              {copied ? <Check size={16} aria-hidden="true" /> : <Copy size={16} aria-hidden="true" />}
              <span>{copied ? "Copied" : "Copy message"}</span>
            </button>
          </div>

          {status && (
            <p role="status" aria-live="polite" className="share-status">
              {status}
            </p>
          )}
        </div>

        <div id="socials" className="socials-card" aria-labelledby="socials-title">
          <p className="eyebrow text-ember">Socials</p>
          <h2 id="socials-title">
            Follow
            <br />
            {businessName}.
          </h2>
          <p className="share-intro">
            {hasPendingSocials
              ? "Weekend dates, bracket draws, and match highlights. Official handles will go live here soon."
              : "Follow us for weekend dates, bracket draws, and match highlights."}
          </p>

          <ul className="socials-grid" aria-label={`${businessName} social media handles`}>
            {socialHandles.map((social) => {
              const isLive = Boolean(social.url.trim());
              if (isLive) {
                return (
                  <li key={social.id}>
                    <a
                      href={social.url}
                      target="_blank"
                      rel="noreferrer"
                      className="social-tile social-tile-live"
                      aria-label={`${social.label}${social.handle ? ` (${social.handle})` : ""}`}
                    >
                      <span className="social-tile-icon">
                        <SocialIcon id={social.id} />
                      </span>
                      <span className="social-tile-copy">
                        <strong>{social.label}</strong>
                        <span>{social.handle || "Open"}</span>
                      </span>
                      <ArrowUpRight size={16} className="social-tile-arrow" aria-hidden="true" />
                    </a>
                  </li>
                );
              }
              return (
                <li key={social.id}>
                  <div
                    className="social-tile social-tile-pending"
                    aria-label={`${social.label} link coming soon`}
                  >
                    <span className="social-tile-icon">
                      <SocialIcon id={social.id} />
                    </span>
                    <span className="social-tile-copy">
                      <strong>{social.label}</strong>
                      <span>Link soon</span>
                    </span>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
    </section>
  );
}
