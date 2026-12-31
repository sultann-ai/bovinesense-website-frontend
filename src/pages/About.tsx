import Seo from '../components/common/Seo';
import { PAGES } from '../config/seo';
import { SectionPanel, SectionHeading, DecorArc } from '../components/ui';
import FoundersBlock from '../components/about-page/FoundersBlock';
import TeamBlock from '../components/about-page/TeamBlock';
import RecognitionsBlock from '../components/about-page/RecognitionsBlock';
import PartnersBlock from '../components/about-page/PartnersBlock';
import ContactCta from '../components/home/ContactCta';

// TODO(owner sign-off): placeholder company paragraph.
const INTRO =
  'Bovine builds AI and IoT tools for livestock health monitoring, from on-animal devices to the analytics that turn their data into early warnings. Bovine is the brand of BovineSense (Private) Limited.';

/**
 * About. Founders, team, recognitions and partners each fetch independently,
 * handle their own loading/error state, and hide themselves when empty.
 */
const About = () => (
  <>
    <Seo page={PAGES.about} />

    <SectionPanel tone="charcoal" aria-labelledby="about-title" className="relative overflow-x-clip pt-32 md:pt-40">
      {/* Sits in the header's top padding band, clear of the heading and paragraph. */}
      <DecorArc size={150} origin="top-right" className="-top-36 right-0 opacity-30" />
      <div className="relative">
        <SectionHeading as="h1" id="about-title" lead="About" accent="Bovine" description={INTRO} flush />
      </div>
    </SectionPanel>

    <FoundersBlock />
    <TeamBlock />
    <RecognitionsBlock />
    <PartnersBlock />
    <ContactCta />
  </>
);

export default About;
