import { useEffect, useState } from "react";
import Dialog from "../components/shared/Dialog";
import {
  MARKETPLACE_CONTACT_URL,
  MARKETPLACE_FORM_URL,
  MARKETPLACE_JOIN_INDIVIDUAL_URL,
  MARKETPLACE_JOIN_ORG_URL,
} from "../constants/marketplaceData";
import { usePageMeta } from "../hooks/usePageMeta";
import { m } from "../paraglide/messages";
import { getLocale } from "../paraglide/runtime";
import MarketplaceSubNav from "./MarketplaceSubNav";
import MarketplaceConsentBanner from "./components/MarketplaceConsentBanner";
import MarketplaceContact from "./sections/MarketplaceContact";
import MarketplaceFaq from "./sections/MarketplaceFaq";
import MarketplaceFeaturedServices from "./sections/MarketplaceFeaturedServices";
import MarketplaceHero from "./sections/MarketplaceHero";
import MarketplaceHowItWorks from "./sections/MarketplaceHowItWorks";
import MarketplaceInPractice from "./sections/MarketplaceInPractice";
import MarketplaceReadyToStart from "./sections/MarketplaceReadyToStart";
import MarketplaceVerifiedMappers from "./sections/MarketplaceVerifiedMappers";
import MarketplaceWhatIs from "./sections/MarketplaceWhatIs";
import MarketplaceWhoFor from "./sections/MarketplaceWhoFor";


function trackStartYourProject() {
  const paq = (window._paq = window._paq || []);
  paq.push(["setCustomUrl", `/${getLocale()}/marketplace#start-your-project`]);
  paq.push(["setDocumentTitle", "Marketplace > Start your project"]);
  paq.push(["trackPageView"]);
}

function MarketplacePage() {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [isContactOpen, setIsContactOpen] = useState(false);
  const [isJoinOrgOpen, setIsJoinOrgOpen] = useState(false);
  const [isJoinIndividualOpen, setIsJoinIndividualOpen] = useState(false);

  usePageMeta({
    title: m.marketplace_meta_title(),
    description: m.marketplace_meta_description(),
  });

  useEffect(() => {
    const id = window.location.hash.slice(1);
    if (id) document.getElementById(id)?.scrollIntoView({ behavior: "instant" });
  }, []);
  
  

  function openForm() {
    setIsFormOpen(true);
    trackStartYourProject();
  }

  return (
    <div className="marketplace-page">
      <MarketplaceSubNav />
      <MarketplaceConsentBanner />
      <MarketplaceHero
        onStartProject={openForm}
        onTalkToSomeone={() => setIsContactOpen(true)}
      />
      <MarketplaceFeaturedServices onStartProject={openForm} />

      <MarketplaceWhatIs />
      <MarketplaceWhoFor />
      <MarketplaceVerifiedMappers
        onJoinOrg={() => setIsJoinOrgOpen(true)}
        onJoinIndividual={() => setIsJoinIndividualOpen(true)}
      />

      <MarketplaceHowItWorks />

      <MarketplaceInPractice onStartProject={openForm} />
      <MarketplaceFaq />

      <MarketplaceReadyToStart onStartProject={openForm} />
      <MarketplaceContact onTalkToSomeone={() => setIsContactOpen(true)} />

      <Dialog
        open={isFormOpen}
        className="marketplace-form-dialog"
        label=" "
        aria-label={m.marketplace_cta_title()}
        onWaHide={() => setIsFormOpen(false)}
        style={{ "--width": "800px" } as React.CSSProperties}
      >
        <iframe
          title={m.marketplace_cta_title()}
          src={MARKETPLACE_FORM_URL}
          width="100%"
          frameBorder="0"
          className="block h-[75vh] w-full bg-transparent"
        />
      </Dialog>

      <Dialog
        open={isContactOpen}
        className="marketplace-form-dialog"
        label=" "
        aria-label={m.marketplace_cta_contact_us()}
        onWaHide={() => setIsContactOpen(false)}
        style={{ "--width": "800px" } as React.CSSProperties}
      >
        <iframe
          title={m.marketplace_cta_contact_us()}
          src={MARKETPLACE_CONTACT_URL}
          width="100%"
          frameBorder="0"
          className="block h-[75vh] w-full bg-transparent"
        />
      </Dialog>

      <Dialog
        open={isJoinOrgOpen}
        className="marketplace-form-dialog"
        label=" "
        aria-label={m.marketplace_mappers_join_org()}
        onWaHide={() => setIsJoinOrgOpen(false)}
        style={{ "--width": "800px" } as React.CSSProperties}
      >
        <iframe
          title={m.marketplace_mappers_join_org()}
          src={MARKETPLACE_JOIN_ORG_URL}
          width="100%"
          frameBorder="0"
          className="block h-[75vh] w-full bg-transparent"
        />
      </Dialog>

      <Dialog
        open={isJoinIndividualOpen}
        className="marketplace-form-dialog"
        label=" "
        aria-label={m.marketplace_mappers_join_individual()}
        onWaHide={() => setIsJoinIndividualOpen(false)}
        style={{ "--width": "800px" } as React.CSSProperties}
      >
        <iframe
          title={m.marketplace_mappers_join_individual()}
          src={MARKETPLACE_JOIN_INDIVIDUAL_URL}
          width="100%"
          frameBorder="0"
          className="block h-[75vh] w-full bg-transparent"
        />
      </Dialog>
    </div>
  );
}

export default MarketplacePage;
