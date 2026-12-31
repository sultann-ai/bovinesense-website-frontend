import { Helmet } from 'react-helmet-async';
import { PageMeta, headTags, jsonLdText } from '../../config/seo';

/** Title, description, sharing tags and company details of a public page. */
const Seo = ({ page }: { page: PageMeta }) => (
  <Helmet>
    <title>{page.title}</title>
    {headTags(page).map(([Tag, attributes]) => <Tag key={attributes.name ?? attributes.property ?? attributes.rel} {...attributes} />)}
    {(page.jsonLd ?? []).map((data, i) => <script key={i} type="application/ld+json">{jsonLdText(data)}</script>)}
  </Helmet>
);

/** For addresses with nothing to show: keeps them out of search results. */
export const SeoNotFound = ({ title }: { title: string }) => (
  <Helmet>
    <title>{`${title} | Bovine`}</title>
    <meta name="robots" content="noindex" />
  </Helmet>
);

export default Seo;
