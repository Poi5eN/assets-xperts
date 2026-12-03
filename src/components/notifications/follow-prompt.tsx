"use client";

import { useEffect, useState } from "react";

import { ActionForm, CheckField, SubmitButton, TextField } from "@/components/ui/form";
import { ArrowRightIcon, XIcon } from "@/components/ui/icons";
import { followUpdatesAction } from "@/modules/notifications/actions";

const DISMISS_KEY = "ax_follow_dismissed_until";
const THIRTY_DAYS_MS = 30 * 24 * 60 * 60 * 1000;

export function FollowPrompt() {
  const [visible, setVisible] = useState(false);
  const [channel, setChannel] = useState<"whatsapp" | "sms" | "email">("whatsapp");

  useEffect(() => {
    try {
      const until = Number(window.localStorage.getItem(DISMISS_KEY) || "0");
      if (Number.isFinite(until) && until > Date.now()) return;
    } catch {
      // Ignore storage access restrictions
    }

    let shown = false;
    const reveal = () => {
      if (shown) return;
      shown = true;
      setVisible(true);
    };

    const timer = window.setTimeout(reveal, 40_000);
    const onScroll = () => {
      const docHeight = document.documentElement.scrollHeight - window.innerHeight;
      if (docHeight > 0 && window.scrollY / docHeight >= 0.5) {
        reveal();
      }
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  function dismiss() {
    setVisible(false);
    try {
      window.localStorage.setItem(DISMISS_KEY, String(Date.now() + THIRTY_DAYS_MS));
    } catch {
      // Ignore storage errors
    }
  }

  if (!visible) return null;

  return (
    <aside
      aria-label="Follow commercial updates"
      className="border-line bg-paper rise fixed inset-x-4 bottom-20 z-30 rounded-2xl border p-5 shadow-2xl sm:inset-x-auto sm:bottom-6 sm:left-6 sm:w-[23rem]"
    >
      <div className="flex items-start justify-between gap-3">
        <div>
          <h2 className="text-ink text-base font-semibold leading-snug">
            Daily Delhi NCR market updates
          </h2>
          <p className="text-muted mt-1 text-xs leading-relaxed">
            New available floors and commercial real estate briefs, straight to you.
          </p>
        </div>
        <button
          type="button"
          onClick={dismiss}
          aria-label="Close updates prompt"
          className="text-muted hover:bg-sand hover:text-ink -mt-1 -mr-1 inline-flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-full transition-colors"
        >
          <XIcon className="size-4" />
        </button>
      </div>

      <div className="border-line bg-sand mt-3.5 grid grid-cols-3 gap-1 rounded-xl border p-1">
        {(
          [
            ["whatsapp", "WhatsApp"],
            ["sms", "SMS"],
            ["email", "Email"],
          ] as const
        ).map(([key, label]) => (
          <button
            key={key}
            type="button"
            onClick={() => setChannel(key)}
            className={`min-h-9 cursor-pointer rounded-lg px-2 text-xs font-semibold transition-[background-color,color,box-shadow] ${
              channel === key ? "bg-teal text-white shadow-2xs" : "text-muted hover:text-ink"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      <ActionForm action={followUpdatesAction} replaceOnSuccess className="mt-3.5 grid gap-3">
        <input type="hidden" name="channel" value={channel} />
        <TextField
          label={channel === "email" ? "Email address" : `${channel.toUpperCase()} number`}
          name="address"
          type={channel === "email" ? "email" : "tel"}
          required
        />
        <CheckField
          label="I agree to receive commercial real estate updates from Assets Xperts. Opt out anytime."
          name="consent"
        />
        <SubmitButton className="btn btn-primary w-full justify-center">
          <span>Subscribe to updates</span>
          <ArrowRightIcon className="size-4" />
        </SubmitButton>
      </ActionForm>
    </aside>
  );
}
