"use client";

/**
 * Lightweight conversion tracking that pushes events to the existing GTM
 * dataLayer (container GTM-TVWCZL96). No GTM container config is changed here —
 * this only emits application-level events that GTM triggers can consume.
 *
 * Safe no-op during SSR or if dataLayer is unavailable.
 *
 * @param {string} event
 * @param {Record<string, unknown>} [params]
 */
export function track(event, params = {}) {
  if (typeof window === "undefined" || !event) return;
  try {
    window.dataLayer = window.dataLayer || [];
    window.dataLayer.push({ event, ...params });
  } catch {
    /* ignore analytics failures — never block UX */
  }
}

function currentPagePath() {
  if (typeof window === "undefined") return "";
  return window.location.pathname || "";
}

/** @param {"wizard"|"hero"|"popup"|"footer"|string} formLocation */
export function trackGenerateLead(formLocation) {
  track("generate_lead", { form_location: formLocation, page_path: currentPagePath() });
}

/** @param {string} clickLocation */
export function trackPhoneClick(clickLocation) {
  track("phone_click", { click_location: clickLocation, page_path: currentPagePath() });
}

/** @param {string} clickLocation */
export function trackWhatsappClick(clickLocation) {
  track("whatsapp_click", { click_location: clickLocation, page_path: currentPagePath() });
}

/** @param {number} step @param {string} stepName */
export function trackWizardStep(step, stepName) {
  track("wizard_step", { step, step_name: stepName, page_path: currentPagePath() });
}
