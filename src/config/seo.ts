// Titles, descriptions and company details for search engines. Used by the pages
// (<Seo>) and by the build (seoPages.js), so both always say the same.
import { CONTACT_EMAIL, SOCIAL_LINKS } from './contact';
import type { BlogPost, Product } from '../types';

export const SITE_URL = 'https://www.bovinehq.com';

export interface PageMeta {
  path: string;
  title: string;
  description: string;
  /** Address of the picture shown when the page is shared. */
  image?: string;
  type?: 'website' | 'article';
  jsonLd?: object[];
}

const ORGANIZATION = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${SITE_URL}/#organization`,
  name: 'Bovine',
  alternateName: ['BovineSense', 'Bovine Sense'],
  legalName: 'BovineSense (Private) Limited',
  url: `${SITE_URL}/`,
  logo: `${SITE_URL}/logo-512.png`,
  email: CONTACT_EMAIL,
  address: { '@type': 'PostalAddress', addressLocality: 'Islamabad', addressCountry: 'PK' },
  sameAs: SOCIAL_LINKS.map((link) => link.href),
};

const WEBSITE = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${SITE_URL}/#website`,
  name: 'Bovine',
  alternateName: ['BovineSense', 'Bovine Sense', 'BovineHQ'],
  url: `${SITE_URL}/`,
  publisher: { '@id': ORGANIZATION['@id'] },
};

const breadcrumbs = (parent: { name: string; path: string }, name: string, path: string) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: [
    { '@type': 'ListItem', position: 1, name: parent.name, item: SITE_URL + parent.path },
    { '@type': 'ListItem', position: 2, name, item: SITE_URL + path },
  ],
});

export const PAGES = {
  home: {
    path: '/',
    title: 'Bovine | BovineSense - AI Livestock Health Monitoring',
    description:
      'Bovine, by BovineSense, pairs smart ear tags and neck collars with AI health analytics, so changes in each cow are flagged early. Based in Islamabad, Pakistan.',
    jsonLd: [ORGANIZATION, WEBSITE],
  },
  about: {
    path: '/about',
    title: 'About Bovine (BovineSense) | Livestock Health Monitoring',
    description:
      'Bovine is the brand of BovineSense (Private) Limited. We build AI and IoT tools for livestock health monitoring. Meet the founders and team.',
    jsonLd: [ORGANIZATION],
  },
  products: {
    path: '/products',
    title: 'Smart Ear Tags and Neck Straps for Cattle | Bovine',
    description:
      'Smart ear tags, neck straps and QR ear tags from Bovine, for cattle health monitoring, heat detection and animal identification.',
  },
  services: {
    path: '/services',
    title: 'IoT Hardware, AI and Software Services | Bovine',
    description:
      'Services from Bovine: hardware and IoT engineering, AI and automation, POS and inventory software, websites and custom software development.',
  },
  projects: {
    path: '/projects',
    title: 'Projects: IoT, AI and Software | Bovine',
    description: 'Projects by Bovine in IoT hardware, embedded systems, AI and software development.',
  },
  blog: {
    path: '/blog',
    title: 'Blog | Bovine',
    description: 'News and writing from the Bovine team.',
  },
  contact: {
    path: '/contact',
    title: 'Contact Bovine | Islamabad, Pakistan',
    description: 'Get in touch with Bovine (BovineSense) in Islamabad, Pakistan, about livestock health monitoring and our services.',
  },
  recognitions: {
    path: '/recognitions',
    title: 'Recognitions | Bovine (BovineSense)',
    description: 'Organizations and institutions that recognize Bovine, the brand of BovineSense.',
  },
} satisfies Record<string, PageMeta>;

export const productMeta = (product: Product): PageMeta => {
  const path = `/products/${product.slug}`;
  return {
    path,
    title: `${product.name} | Bovine`,
    description: product.shortDescription,
    image: product.bannerImage,
    jsonLd: [breadcrumbs({ name: 'Products', path: '/products' }, product.name, path)],
  };
};

export const postMeta = (post: BlogPost): PageMeta => {
  const path = `/blog/${post.slug}`;
  return {
    path,
    title: `${post.title} | Bovine`,
    description: post.excerpt,
    image: post.coverImage,
    type: 'article',
    jsonLd: [
      {
        '@context': 'https://schema.org',
        '@type': 'BlogPosting',
        headline: post.title,
        description: post.excerpt,
        image: post.coverImage || undefined,
        datePublished: post.createdAt,
        dateModified: post.updatedAt,
        author: { '@type': 'Person', name: post.author },
        publisher: ORGANIZATION,
        mainEntityOfPage: SITE_URL + path,
      },
      breadcrumbs({ name: 'Blog', path: '/blog' }, post.title, path),
    ],
  };
};

type Tag = ['meta' | 'link', Record<string, string>];

/** The head tags of a page, apart from its title and company details. */
export const headTags = ({ path, title, description, image, type = 'website' }: PageMeta): Tag[] => {
  const url = SITE_URL + path;
  const picture = image?.startsWith('http')
    ? image.replace('/image/upload/', '/image/upload/f_jpg,q_auto,c_fill,w_1200,h_630/')
    : `${SITE_URL}/hero-eartag.jpg`;
  return [
    ['meta', { name: 'description', content: description }],
    ['link', { rel: 'canonical', href: url }],
    ['meta', { property: 'og:site_name', content: 'Bovine' }],
    ['meta', { property: 'og:type', content: type }],
    ['meta', { property: 'og:url', content: url }],
    ['meta', { property: 'og:title', content: title }],
    ['meta', { property: 'og:description', content: description }],
    ['meta', { property: 'og:image', content: picture }],
    ['meta', { name: 'twitter:card', content: 'summary_large_image' }],
  ];
};

/** JSON that is safe inside a <script> tag. */
export const jsonLdText = (data: object) => JSON.stringify(data).replace(/</g, '\\u003c');
