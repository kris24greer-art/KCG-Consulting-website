/**
 * KCG Consulting — Unified Cloudflare Edge Worker (kcg-hub-api)
 *
 * Powers:
 *  1. POST /api/leads/intake      -> Public intake from kcgconsultingor.com (#contact) -> KV inbox
 *  2. GET|PUT /api/crm/state      -> Authenticated cross-device CRM state sync + auto-inbox pull
 *  3. POST /api/leads/prospect    -> Authenticated live Southern Oregon AI Lead Prospector (Gemini + Search)
 *  4. POST /api/analytics/event   -> Cookieless first-party demo/simulator/UTM engagement counter
 *  5. GET /api/analytics/summary  -> Authenticated analytics readout for Owner Hub CRM
 *
 * Required Wrangler Bindings / Secrets:
 *  - KV Namespace binding: KCG_HUB_KV
 *  - Secret: GEMINI_API_KEY (for /api/leads/prospect)
 *  - Secret (optional override): OWNER_PIN_HASH (defaults to Kris's salted SHA-256 hash)
 */

const DEFAULT_OWNER_HASH =
  'b70d3bff6ce366586c72175e5e5751994ea77860fba57ce9841961b4ce3c5ef8';

const ALLOWED_ORIGINS = new Set([
  'https://kcgconsultingor.com',
  'https://www.kcgconsultingor.com',
  'http://localhost:4173',
  'http://localhost:5173',
]);

function corsHeaders(request) {
  const origin = request.headers.get('Origin') || '';
  const allowOrigin = ALLOWED_ORIGINS.has(origin) ? origin : 'https://kcgconsultingor.com';
  return {
    'Access-Control-Allow-Origin': allowOrigin,
    'Access-Control-Allow-Methods': 'GET, POST, PUT, OPTIONS',
    'Access-Control-Allow-Headers': 'Content-Type, X-KCG-Owner-Hash',
    Vary: 'Origin',
  };
}

function jsonResponse(request, data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json',
      ...corsHeaders(request),
    },
  });
}

function isAuthorized(request, env) {
  const expected = (env.OWNER_PIN_HASH || DEFAULT_OWNER_HASH).trim().toLowerCase();
  const provided = (request.headers.get('X-KCG-Owner-Hash') || '').trim().toLowerCase();
  if (!provided || provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i += 1) {
    diff |= expected.charCodeAt(i) ^ provided.charCodeAt(i);
  }
  return diff === 0;
}

const VERTICAL_TOPICS = {
  tax: {
    label: 'Tax, CPA & Bookkeeping',
    topics: 'independent CPA firms, local tax preparers, enrolled agents, small business bookkeepers',
  },
  auto: {
    label: 'Auto Detailing, Tint & Paint',
    topics: 'auto detailing shops, ceramic coating studios, window tinting, auto body and paint shops',
  },
  insurance: {
    label: 'Independent Insurance Agencies',
    topics: 'independent insurance agencies, local auto/home/commercial insurance brokers',
  },
  trades: {
    label: 'HVAC, Plumbing & Trades',
    topics: 'independent HVAC contractors, plumbers, electricians, roofing and handyman businesses',
  },
  wellness: {
    label: 'Salons, Med Spas & Clinics',
    topics: 'independent hair salons, barbershops, estheticians, chiropractic and dental clinics',
  },
};

export default {
  async fetch(request, env) {
    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: corsHeaders(request) });
    }

    const url = new URL(request.url);
    const path = url.pathname;

    // 1. Health check
    if (path === '/api/health' && request.method === 'GET') {
      return jsonResponse(request, { ok: true, service: 'kcg-hub-api', kvReady: Boolean(env.KCG_HUB_KV) });
    }

    // 2. Public Website Lead Intake -> KV Inbox
    if (path === '/api/leads/intake' && request.method === 'POST') {
      try {
        const body = await request.json();
        const businessName = String(body.businessName || body.business_name || '').trim();
        const ownerName = String(body.ownerName || body.name || '').trim();
        if (!businessName || !ownerName) {
          return jsonResponse(request, { error: 'Missing required fields.' }, 400);
        }
        if (env.KCG_HUB_KV) {
          const existingRaw = await env.KCG_HUB_KV.get('leads_inbox');
          const inbox = existingRaw ? JSON.parse(existingRaw) : [];
          inbox.unshift({
            id: `web-${Date.now()}`,
            businessName,
            ownerName,
            phone: String(body.phone || '').trim(),
            email: String(body.email || '').trim(),
            planLabel: String(body.planLabel || body.requested_plan || 'Tier 2').trim(),
            inquiry: body.inquiry === 'audit' ? 'audit' : 'demo',
            notes: String(body.notes || '').trim(),
            submittedAt: new Date().toISOString(),
          });
          await env.KCG_HUB_KV.put('leads_inbox', JSON.stringify(inbox.slice(0, 100)));
        }
        return jsonResponse(request, { ok: true });
      } catch {
        return jsonResponse(request, { error: 'Invalid lead payload.' }, 400);
      }
    }

    // 3. Public Cookieless Analytics Beacon
    if (path === '/api/analytics/event' && request.method === 'POST') {
      try {
        const body = await request.json();
        const type = String(body.type || '').trim();
        const label = String(body.label || '').trim().slice(0, 80);
        if (env.KCG_HUB_KV && type) {
          const raw = await env.KCG_HUB_KV.get('site_analytics');
          const stats = raw
            ? JSON.parse(raw)
            : {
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
          if (type === 'page_view') stats.pageViews += 1;
          else if (type === 'simulator_play') stats.simulatorPlays += 1;
          else if (type === 'concierge_open') stats.conciergeOpens += 1;
          else if (type === 'form_submit') stats.formSubmissions += 1;
          else if (type === 'demo_click' && label) {
            stats.demoClicks[label] = (stats.demoClicks[label] || 0) + 1;
          } else if (type === 'simulator_niche' && label) {
            stats.simulatorNiches[label] = (stats.simulatorNiches[label] || 0) + 1;
          } else if (type === 'pricing_select' && label) {
            stats.pricingSelections[label] = (stats.pricingSelections[label] || 0) + 1;
          } else if (type === 'utm_visit' && label) {
            stats.utmSources[label] = (stats.utmSources[label] || 0) + 1;
          }
          stats.lastEventAt = new Date().toISOString();
          await env.KCG_HUB_KV.put('site_analytics', JSON.stringify(stats));
        }
        return jsonResponse(request, { ok: true });
      } catch {
        return jsonResponse(request, { ok: false }, 400);
      }
    }

    // --- All routes below require Kris's Owner PIN Hash ---
    if (!isAuthorized(request, env)) {
      return jsonResponse(request, { error: 'Unauthorized.' }, 401);
    }

    // 4. Analytics Summary Readout
    if (path === '/api/analytics/summary' && request.method === 'GET') {
      const raw = env.KCG_HUB_KV ? await env.KCG_HUB_KV.get('site_analytics') : null;
      return jsonResponse(request, raw ? JSON.parse(raw) : null);
    }

    // 5. Cross-Device CRM State Sync (GET / PUT)
    if (path === '/api/crm/state' && request.method === 'GET') {
      if (!env.KCG_HUB_KV) {
        return jsonResponse(request, { error: 'KCG_HUB_KV namespace not bound.' }, 500);
      }
      const [stateRaw, inboxRaw, analyticsRaw] = await Promise.all([
        env.KCG_HUB_KV.get('crm_state'),
        env.KCG_HUB_KV.get('leads_inbox'),
        env.KCG_HUB_KV.get('site_analytics'),
      ]);
      const parsedState = stateRaw ? JSON.parse(stateRaw) : null;
      const queuedLeads = inboxRaw ? JSON.parse(inboxRaw) : [];
      if (queuedLeads.length > 0) {
        await env.KCG_HUB_KV.put('leads_inbox', '[]');
      }
      return jsonResponse(request, {
        state: parsedState?.state ?? parsedState,
        updatedAt: parsedState?.updatedAt ?? null,
        queuedLeads,
        analytics: analyticsRaw ? JSON.parse(analyticsRaw) : null,
      });
    }

    if (path === '/api/crm/state' && request.method === 'PUT') {
      if (!env.KCG_HUB_KV) {
        return jsonResponse(request, { error: 'KCG_HUB_KV namespace not bound.' }, 500);
      }
      const body = await request.json();
      await env.KCG_HUB_KV.put('crm_state', JSON.stringify(body));
      return jsonResponse(request, { ok: true, savedAt: new Date().toISOString() });
    }

    // 6. Live Southern Oregon AI Lead Prospector (Gemini + Google Search Grounding)
    if (path === '/api/leads/prospect' && request.method === 'POST') {
      if (!env.GEMINI_API_KEY) {
        return jsonResponse(
          request,
          { error: 'GEMINI_API_KEY secret is not configured on this Cloudflare Worker.' },
          500
        );
      }
      try {
        const body = await request.json();
        const verticalKey = String(body.verticalKey || 'trades');
        const cfg = VERTICAL_TOPICS[verticalKey] || VERTICAL_TOPICS.trades;
        const targetCount = Math.min(20, Math.max(5, Number(body.targetCount) || 15));
        const excludeNames = Array.isArray(body.excludeNames) ? body.excludeNames.slice(0, 60) : [];

        const prompt = [
          `Use Google Search to find ${targetCount} REAL, operating independent small businesses in Southern Oregon (Medford, Central Point, Grants Pass, Ashland, Eagle Point, White City, Talent, Phoenix, Jacksonville) in: ${cfg.label} (${cfg.topics}).`,
          excludeNames.length ? `Exclude: ${excludeNames.join(', ')}.` : '',
          `Return ONLY a valid JSON array inside a \`\`\`json block with keys: businessName, ownerName, phone, email, city, currentWebsite, websiteStatus, webDesignNeed, recommendedTier.`,
        ]
          .filter(Boolean)
          .join('\n');

        const geminiRes = await fetch(
          `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${encodeURIComponent(
            env.GEMINI_API_KEY
          )}`,
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              contents: [{ role: 'user', parts: [{ text: prompt }] }],
              tools: [{ google_search: {} }],
            }),
          }
        );

        const geminiData = await geminiRes.json();
        const text =
          geminiData?.candidates?.[0]?.content?.parts?.map((p) => p.text || '').join('\n') || '';
        const match = text.match(/```json\s*([\s\S]*?)```/i) || text.match(/(\[[\s\S]*\])/);
        const leads = match ? JSON.parse(match[1]) : [];
        const chunks = geminiData?.candidates?.[0]?.groundingMetadata?.groundingChunks || [];
        const sources = chunks
          .map((c) => c?.web)
          .filter((w) => w && w.uri)
          .slice(0, 12);

        return jsonResponse(request, {
          verticalKey,
          verticalLabel: cfg.label,
          leads: Array.isArray(leads)
            ? leads.map((l) => ({ ...l, verticalKey }))
            : [],
          sources,
        });
      } catch (err) {
        return jsonResponse(
          request,
          { error: err instanceof Error ? err.message : 'Lead prospector failed.' },
          500
        );
      }
    }

    return jsonResponse(request, { error: 'Not found.' }, 404);
  },
};
