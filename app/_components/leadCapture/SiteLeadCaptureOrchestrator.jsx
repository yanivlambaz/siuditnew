"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import PremiumLeadDialog from "./PremiumLeadDialog";
import { buildTelHrefClient } from "./contactHref";
import {
  STORAGE_EXIT,
  MS_12H,
  canShowAfterTTL,
  markShownAt,
  hasSessionFlag,
  setSessionFlag,
  SESSION_WELCOME_POPUP,
  SESSION_MATCHING_ACTIVE,
  SESSION_LEAD_FORM_ACTIVE,
} from "./leadCaptureStorage";
import { getDocumentScrollPercent } from "./scrollUtils";
import { dispatchSiuditOverlay } from "../../lib/siuditUiEvents";

export { SESSION_MATCHING_ACTIVE, SESSION_LEAD_FORM_ACTIVE };

function isUserInLeadFlow() {
  if (hasSessionFlag(SESSION_MATCHING_ACTIVE) || hasSessionFlag(SESSION_LEAD_FORM_ACTIVE)) return true;
  if (typeof document === "undefined") return false;
  const active = document.activeElement;
  if (!active) return false;
  return Boolean(active.closest("#matching, #contact, form"));
}

function canShowWelcomePopup() {
  if (hasSessionFlag(SESSION_WELCOME_POPUP)) return false;
  if (isUserInLeadFlow()) return false;
  return true;
}

/**
 * Homepage: welcome popup (30s or 60% scroll, once/session) + desktop exit intent only.
 * Standard: desktop exit intent only.
 * לכל היותר שכבה צפה אחת (מלבד הסרגל הקבוע) — אין ScrollFloatingLeadCta.
 */
export default function SiteLeadCaptureOrchestrator({ whatsappHref, siteMode = "standard" }) {
  const isHome = siteMode === "home";
  const telHref = buildTelHrefClient();

  const [modalKind, setModalKind] = useState(null);
  const modalOpenRef = useRef(false);
  const welcomeTimerRef = useRef(null);
  const scrollTriggeredRef = useRef(false);

  useEffect(() => {
    modalOpenRef.current = modalKind != null;
    dispatchSiuditOverlay(modalKind != null, `lead-modal-${modalKind ?? "closed"}`);
  }, [modalKind]);

  const closeModal = useCallback(() => setModalKind(null), []);

  const openWelcome = useCallback(() => {
    if (!canShowWelcomePopup()) return;
    setModalKind((cur) => {
      if (cur) return cur;
      setSessionFlag(SESSION_WELCOME_POPUP);
      return "welcome";
    });
  }, []);

  /* Welcome — homepage: 30s OR 60% scroll, פעם בביקור */
  useEffect(() => {
    if (!isHome || typeof window === "undefined") return undefined;
    if (!canShowWelcomePopup()) return undefined;

    welcomeTimerRef.current = window.setTimeout(() => {
      if (!canShowWelcomePopup()) return;
      openWelcome();
    }, 30_000);

    function onScroll() {
      if (scrollTriggeredRef.current) return;
      if (!canShowWelcomePopup()) return;
      if (getDocumentScrollPercent() < 0.6) return;
      scrollTriggeredRef.current = true;
      if (welcomeTimerRef.current) {
        window.clearTimeout(welcomeTimerRef.current);
        welcomeTimerRef.current = null;
      }
      openWelcome();
      window.removeEventListener("scroll", onScroll);
    }

    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    return () => {
      if (welcomeTimerRef.current) window.clearTimeout(welcomeTimerRef.current);
      window.removeEventListener("scroll", onScroll);
    };
  }, [isHome, openWelcome]);

  /* Exit intent — דסקטופ בלבד (≥768px), פעם ב-12 שעות */
  useEffect(() => {
    if (typeof window === "undefined" || typeof document === "undefined") return undefined;
    if (!canShowAfterTTL(STORAGE_EXIT, MS_12H)) return undefined;

    const desktop = window.matchMedia?.("(min-width: 768px)")?.matches ?? false;
    if (!desktop) return undefined;

    function considerExit() {
      if (modalOpenRef.current) return;
      if (!canShowAfterTTL(STORAGE_EXIT, MS_12H)) return;
      if (isUserInLeadFlow()) return;
      setModalKind((cur) => {
        if (cur) return cur;
        markShownAt(STORAGE_EXIT);
        return "exit";
      });
    }

    function onMouseLeave(e) {
      if (modalOpenRef.current) return;
      if (e.clientY > 0) return;
      considerExit();
      document.removeEventListener("mouseleave", onMouseLeave);
    }

    document.addEventListener("mouseleave", onMouseLeave);
    return () => document.removeEventListener("mouseleave", onMouseLeave);
  }, []);

  return (
    <>
      <PremiumLeadDialog
        open={modalKind === "welcome"}
        onClose={closeModal}
        kind="welcome"
        whatsappHref={whatsappHref}
        telHref={telHref}
        leadMeta={{ source: "popup-welcome" }}
      />
      <PremiumLeadDialog
        open={modalKind === "exit"}
        onClose={closeModal}
        kind="exit"
        whatsappHref={whatsappHref}
        telHref={telHref}
        leadMeta={{ source: "popup-exit" }}
      />
    </>
  );
}