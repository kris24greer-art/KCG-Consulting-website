import { useState } from 'react';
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
  OWNER_HUB_SEED_LEADS,
  type AgentPrefillData,
  type OwnerHubLeadPreview,
  type PricingSelectionTransfer,
} from './data/studioData';

export function App() {
  const [attachedSelection, setAttachedSelection] = useState<PricingSelectionTransfer | null>(null);
  const [demoBusinessName, setDemoBusinessName] = useState('');
  const [agentPrefill, setAgentPrefill] = useState<AgentPrefillData | null>(null);
  const [contactFocusNonce, setContactFocusNonce] = useState(0);
  const [ownerHubOpen, setOwnerHubOpen] = useState(false);
  const [legalTab, setLegalTab] = useState<LegalDocTab | null>(null);
  const [crmLeads, setCrmLeads] = useState<OwnerHubLeadPreview[]>(OWNER_HUB_SEED_LEADS);

  const jumpToContact = () => {
    setContactFocusNonce((n) => n + 1);
    const el = document.getElementById('contact');
    el?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleSelectPlan = (selection: PricingSelectionTransfer) => {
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
    setCrmLeads((prev) => [lead, ...prev]);
  };

  return (
    <div className="min-h-screen bg-[#121514] text-[#ebe8e0]">
      <NavbarAndHero onOpenOwnerHub={() => setOwnerHubOpen(true)} />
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
      <OwnerHubModal
        open={ownerHubOpen}
        onClose={() => setOwnerHubOpen(false)}
        leads={crmLeads}
      />
    </div>
  );
}
