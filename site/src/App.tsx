import { useEffect, useState } from 'react';
import { NavbarAndHero } from './components/NavbarAndHero';
import { LeadEngineSimulator } from './components/LeadEngineSimulator';
import { TransformationsAndWork } from './components/TransformationsAndWork';
import { PricingAndAddOns } from './components/PricingAndAddOns';
import { AboutAndFaq } from './components/AboutAndFaq';
import { QuoteAndIntake } from './components/QuoteAndIntake';
import { Footer } from './components/Footer';
import { OwnerHubModal } from './components/OwnerHubModal';
import { ConciergeDrawer } from './components/ConciergeDrawer';
import { LegalModal, type LegalDocTab } from './components/LegalModal';
import {
  type AgentPrefillData,
  type OwnerHubLeadPreview,
  type PricingSelectionTransfer,
} from './data/studioData';
import {
  forwardLeadToHubWorker,
  trackPageViewAndUtm,
  trackSiteEvent,
} from './utils/siteAnalytics';

const OWNER_LEADS_QUEUE_KEY = 'kcg_website_leads_queue_v1';

export function App() {
  const [attachedSelection, setAttachedSelection] = useState<PricingSelectionTransfer | null>(null);
  const [demoBusinessName, setDemoBusinessName] = useState('');
  const [agentPrefill, setAgentPrefill] = useState<AgentPrefillData | null>(null);
  const [contactFocusNonce, setContactFocusNonce] = useState(0);
  const [ownerHubOpen, setOwnerHubOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalDocTab | null>(null);

  useEffect(() => {
    trackPageViewAndUtm();
  }, []);

  useEffect(() => {
    const onShortcut = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.shiftKey && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOwnerHubOpen(true);
      }
    };
    window.addEventListener('keydown', onShortcut);
    return () => window.removeEventListener('keydown', onShortcut);
  }, []);

  const jumpToContact = () => {
    setContactFocusNonce((n) => n + 1);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectPlan = (selection: PricingSelectionTransfer) => {
    trackSiteEvent('pricing_select', selection.label);
    setAttachedSelection(selection);
    jumpToContact();
  };

  const handleApplyAgentPrefill = (prefill?: AgentPrefillData) => {
    if (prefill) {
      setAgentPrefill({ ...prefill });
    }
    jumpToContact();
  };

  const handleNewLeadRecorded = (lead: OwnerHubLeadPreview) => {
    trackSiteEvent('form_submit', lead.planLabel);
    forwardLeadToHubWorker(lead);
    try {
      const raw = window.localStorage.getItem(OWNER_LEADS_QUEUE_KEY);
      const existing = raw ? (JSON.parse(raw) as unknown[]) : [];
      const next = Array.isArray(existing) ? [...existing, lead] : [lead];
      window.localStorage.setItem(OWNER_LEADS_QUEUE_KEY, JSON.stringify(next));
    } catch {
      // Ignore storage restrictions
    }
  };

  return (
    <div className="min-h-screen bg-[#121514] text-[#ebe8e0]">
      <NavbarAndHero />
      <main>
        <LeadEngineSimulator
          customBusiness={demoBusinessName}
          onCustomBusinessChange={setDemoBusinessName}
          onRequestLiveDemo={jumpToContact}
        />
        <TransformationsAndWork />
        <PricingAndAddOns onSelectPlan={handleSelectPlan} />
        <AboutAndFaq />
        <QuoteAndIntake
          attachedSelection={attachedSelection}
          prefillBusinessName={demoBusinessName}
          agentPrefill={agentPrefill}
          focusNonce={contactFocusNonce}
          onDismissSelection={() => setAttachedSelection(null)}
          onNewLeadRecorded={handleNewLeadRecorded}
          onOpenLegal={(tab) => setLegalTab(tab)}
        />
      </main>
      <Footer
        onOpenOwnerHub={() => setOwnerHubOpen(true)}
        onOpenLegal={(tab) => setLegalTab(tab)}
      />
      <ConciergeDrawer onJumpToContact={handleApplyAgentPrefill} />
      <LegalModal
        openTab={legalTab}
        onChangeTab={(tab) => setLegalTab(tab)}
        onClose={() => setLegalTab(null)}
      />
      <OwnerHubModal open={ownerHubOpen} onClose={() => setOwnerHubOpen(false)} />
    </div>
  );
}
