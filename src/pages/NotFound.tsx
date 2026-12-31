import { SectionPanel, NotFoundState } from '../components/ui';
import { SeoNotFound } from '../components/common/Seo';

const NotFound = () => (
  <SectionPanel tone="cream" className="pt-32 md:pt-40">
    <SeoNotFound title="Page not found" />
    <NotFoundState title="Page not found" message="This page doesn't exist or has moved." action={{ label: 'Back to home', to: '/' }} />
  </SectionPanel>
);

export default NotFound;
