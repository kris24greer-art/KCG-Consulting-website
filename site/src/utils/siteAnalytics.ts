import { STUDIO, type OwnerHubLeadPreview } from '../data/studioData';

const SITE_ANALYTICS_KEY = 'kcg_site_analytics_v1';
const HUB_WORKER_URL_KEY = 'kcg_hub_worker_url_v1';

export type SiteEventType =
  | 'page_view'
  | 'utm_visit'
  | 'simulator_play'
  | 'simulator_niche'
  | 'demo_click'
  | 'pricing_select'
  | 'concierge_open'
  | 'form_submit';

interface SiteAnalyticsState {
  pageViews: number;
  demoClicks: Record<string, number>;
  simulatorPlays: number;
  simulatorNiches: Record<string, number>;
  pricingSelections: Record<string, number>;
  conciergeOpens: number;
  formSubmissions: number;
  utmSources: Record<string, number>;
  lastEventAt: string | null;
}

function getActiveHubWorkerUrl(): string {
  try {
    const saved = window.localStorage.getItem(HUB_WORKER_URL_KEY);
    if (saved && saved.trim()) {
      return saved.trim().replace(/\/+$/, '');
    }
  } catch {
    // Ignore storage read restrictions
  }
  return STUDIO.hubWorkerUrl.trim().replace(/\/+$/, '');
}

function readState(): SiteAnalyticsState {
  try {
    const raw = window.localStorage.getItem(SITE_ANALYTICS_KEY);
    if (raw) {
      const parsed = JSON.parse(raw) as Partial<SiteAnalyticsState>;
      return {
        pageViews: parsed.pageViews ?? 0,
        demoClicks: parsed.demoClicks ?? {},
        simulatorPlays: parsed.simulatorPlays ?? 0,
        simulatorNiches: parsed.simulatorNiches ?? {},
        pricingSelections: parsed.pricingSelections ?? {},
        conciergeOpens: parsed.conciergeOpens ?? 0,
        formSubmissions: parsed.formSubmissions ?? 0,
        utmSources: parsed.utmSources ?? {},
        lastEventAt: parsed.lastEventAt ?? null,
      };
    }
  } catch {
    // Ignore malformed storage
  }
  return {
    pageViews: 0,
    demoClicks: {},
    simulatorPlays: 0,
    simulatorNiches: {},
    pricingSelections: {},
    conciergeOpens: 0,
    formSubmissions: 0,
    utmSources: {},
    lastEventAt: null,
  };
}

export function trackSiteEvent(type: SiteEventType, label?: string): void {
  const cleanLabel = (label ?? '').trim().slice(0, 80);
  try {
    const state = readState();
    if (type === 'page_view') state.pageViews += 1;
    else if (type === 'simulator_play') state.simulatorPlays += 1;
    else if (type === 'concierge_open') state.conciergeOpens += 1;
    else if (type === 'form_submit') state.formSubmissions += 1;
    else if (type === 'demo_click' && cleanLabel) {
      state.demoClicks[cleanLabel] = (state.demoClicks[cleanLabel] ?? 0) + 1;
    } else if (type === 'simulator_niche' && cleanLabel) {
      state.simulatorNiches[cleanLabel] = (state.simulatorNiches[cleanLabel] ?? 0) + 1;
    } else if (type === 'pricing_select' && cleanLabel) {
      state.pricingSelections[cleanLabel] = (state.pricingSelections[cleanLabel] ?? 0) + 1;
    } else if (type === 'utm_visit' && cleanLabel) {
      state.utmSources[cleanLabel] = (state.utmSources[cleanLabel] ?? 0) + 1;
    }
    state.lastEventAt = new Date().toISOString();
    window.localStorage.setItem(SITE_ANALYTICS_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }

  const workerUrl = getActiveHubWorkerUrl();
  if (!workerUrl) return;
  try {
    void fetch(`${workerUrl}/api/analytics/event`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ type, label: cleanLabel }),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Never block UX on telemetry
  }
}

export function trackPageViewAndUtm(): void {
  trackSiteEvent('page_view');
  try {
    const params = new URLSearchParams(window.location.search);
    const source = params.get('utm_source')?.trim();
    const campaign = params.get('utm_campaign')?.trim();
    if (source || campaign) {
      const tag = [source, campaign].filter(Boolean).join(' / ');
      trackSiteEvent('utm_visit', tag);
    }
  } catch {
    // Ignore URL errors
  }
}

export function forwardLeadToHubWorker(lead: OwnerHubLeadPreview): void {
  const workerUrl = getActiveHubWorkerUrl();
  if (!workerUrl) return;
  try {
    void fetch(`${workerUrl}/api/leads/intake`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(lead),
      keepalive: true,
    }).catch(() => {});
  } catch {
    // Non-blocking background sync
  }
}
