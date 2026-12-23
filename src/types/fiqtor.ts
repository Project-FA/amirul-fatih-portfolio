export type Lang = "en" | "id" | "zh";

export type LText = Record<Lang, string>;

export interface GalleryItem {
  src: string;
  caption: LText;
}

export interface Project {
  id: string;
  title: LText;
  year: string;
  role: LText;
  desc: LText;
  tags: LText[];
  skills: string[];
  thumb: string;
  gallery: GalleryItem[];
  category: string;
  featured: boolean;
  url?: string;
  repo?: string;
  srcImage?: string;
  images?: string[];
}

export interface CertDetail {
  label: string;
  date: string;
}

export interface CertSecondary {
  src: string;
  label: LText;
}

export interface Cert {
  id: string;
  name: string;
  issuer: LText;
  date: string;
  img: string;
  tags: LText[];
  desc: LText;
  skills: string[];
  academic?: boolean;
  featured?: boolean;
  verified?: boolean;
  count: number;
  kind: LText;
  url?: string;
  details?: CertDetail[];
  secondary?: CertSecondary;
}

export interface CertGroup {
  id: string;
  label: LText;
  desc: LText;
  ids: string[];
}

export interface CareerItem {
  period: LText;
  start: string;
  end: string | null;
  role: LText;
  org: string;
  location: LText;
  website?: string;
  logo: string;
  desc: LText;
  points: LText[];
}

export interface Service {
  slug: string;
  title: LText;
  desc: LText;
  meta: LText;
  fitsFor: LText;
  amountIDR: number;
  periodSuffix?: LText;
  from: LText;
}

export interface Testimonial {
  name: string;
  role: LText;
  quote: LText;
  img: string;
}

export interface ProcessStep {
  title: LText;
  desc: LText;
}

export interface FaqItem {
  q: LText;
  a: LText;
}

export interface SocialLink {
  icon: string;
  label: LText;
  url: string;
  external?: boolean;
}

export interface SiteData {
  name: string;
  alias: string;
  owner: string;
  legalName: string;
  role: string;
  headline: string;
  bio: LText;
  location: LText;
  years: number;
  clients: number;
  email: string;
  businessEmail: string;
  wa: string;
  github: string;
  wakatime: string;
  tz: string;
  tzLabel: string;
  portrait: string;
  resume: {
    creativeEn: string;
    creativeId: string;
    atsEn: string;
    atsId: string;
  };
  company: {
    name: string;
    url: string;
    aiUrl: string;
    educationUrl: string;
    marketplaceUrl: string;
    templatesUrl: string;
    image: string;
  };
  social: {
    instagram: string;
    tiktok: string;
    youtube: string;
    linkedin: string;
    github: string;
    threads: string;
  };
  stack: string[];
  services: Service[];
  process: ProcessStep[];
  faq: FaqItem[];
  testimonials: Testimonial[];
  headlineRotator: Record<Lang, string[]>;
  projects: Project[];
  featuredProjects: Project[];
  certs: Cert[];
  certGroups: CertGroup[];
  certsFeatured: Cert[];
  featuredCerts: Cert[];
  career: CareerItem[];
  links: {
    label: LText;
    note: LText;
    url: string;
    icon: string;
    featured?: boolean;
  }[];
  socialLinks: SocialLink[];
  hubs: unknown[];
  contactTypes: LText[];
  budgets: LText[];
  timelines: LText[];
  budgetNote: LText;
}
