"use client";

import { useSyncExternalStore } from "react";
import { Briefcase } from "lucide-react";
import { trackEvent } from "@/components/analytics";

export const RECRUITER_STORAGE_KEY = "recruiter-mode";
const CHANGE_EVENT = "recruiter-mode-change";

/** Inline, pre-paint script so the compact view never flashes on reload. */
export const recruiterModeInitScript = `try{if(localStorage.getItem("${RECRUITER_STORAGE_KEY}")==="on")document.documentElement.dataset.recruiter="on"}catch(e){}`;

function subscribe(callback: () => void) {
  window.addEventListener(CHANGE_EVENT, callback);
  return () => window.removeEventListener(CHANGE_EVENT, callback);
}

function getSnapshot() {
  return document.documentElement.dataset.recruiter === "on";
}

export function setRecruiterMode(enabled: boolean) {
  document.documentElement.dataset.recruiter = enabled ? "on" : "off";
  try {
    localStorage.setItem(RECRUITER_STORAGE_KEY, enabled ? "on" : "off");
  } catch {
    // Storage can be unavailable in private browsing; the toggle still works.
  }
  window.dispatchEvent(new Event(CHANGE_EVENT));
  trackEvent("recruiter_mode_toggled", { enabled });
  if (enabled) {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }
}

export function useRecruiterMode() {
  return useSyncExternalStore(subscribe, getSnapshot, () => false);
}

export function RecruiterToggle({ className }: { className?: string }) {
  const enabled = useRecruiterMode();
  return (
    <button
      aria-checked={enabled}
      aria-label="Recruiter mode"
      className={`recruiter-switch ${className ?? ""}`}
      onClick={() => setRecruiterMode(!enabled)}
      role="switch"
      type="button"
    >
      <Briefcase aria-hidden="true" size={15} />
      <span className="recruiter-switch-label">Recruiter</span>
      <span aria-hidden="true" className="recruiter-switch-track">
        <span className="recruiter-switch-thumb" />
      </span>
    </button>
  );
}

export function RecruiterExitButton() {
  return (
    <button
      className="button button-ghost button-small"
      onClick={() => setRecruiterMode(false)}
      type="button"
    >
      Exit recruiter mode
    </button>
  );
}
