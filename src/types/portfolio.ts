export type PageId =
  | 'cover'
  | 'vesa'
  | 'freelance-a'
  | 'freelance-b'
  | 'simulations'
  | 'fsae'
  | 'product-design'
  | 'credentials'
  | 'contact';

export interface PageConfig {
  id: PageId;
  numberLabel: string;
  title: string;
  paper: 'dark' | 'light';
  visible: boolean;
}

export interface FigureItem {
  id: string;
  src: string;
  alt: string;
  caption: string;
  fit?: 'cover' | 'contain';
  bg?: string;
}

export interface MetricItem {
  id: string;
  value: string;
  label: string;
  sublabel: string;
}

export interface ExperienceItem {
  id: string;
  role: string;
  organization: string;
  period: string;
  current: boolean;
  summary?: string;
}

export interface EducationItem {
  id: string;
  institution: string;
  degree: string;
  period: string;
}

export interface SkillGroupItem {
  id: string;
  category: string;
  details: string;
}

export interface ReferenceLinkItem {
  id: string;
  label: string;
  url: string;
}

export interface CertificationItem {
  id: string;
  name: string;
  issuer: string;
  date: string;
}

export interface FreelanceItem {
  id: string;
  code: string;
  clientLabel: string;
  title: string;
  disciplines: string[];
  description: string;
  figures: FigureItem[];
}

export interface PortfolioData {
  profile: {
    name: string;
    fullName: string;
    kicker: string;
    headline: string;
    subheadline: string;
    photoUrl: string;
    email: string;
    phone: string;
    linkedin: string;
    websiteOrGithub: string;
    institution: string;
    degree: string;
    graduationWindow: string;
    location: string;
    softwareStrip: string;
    bio: string;
    qrUrl: string;
    customQrImage: string;
  };
  education?: EducationItem[];
  experience: ExperienceItem[];
  referenceLinks?: ReferenceLinkItem[];
  vesaProject: {
    sectionLabel: string;
    title: string;
    disciplines: string[];
    heroFigure: FigureItem;
    description: string;
    supportingFigures: FigureItem[];
    drawingFigure: FigureItem;
    posterFigure?: FigureItem;
    metrics: MetricItem[];
  };
  freelancePageA: {
    sectionLabel: string;
    title: string;
    projects: FreelanceItem[];
    footerNote: string;
  };
  freelancePageB: {
    sectionLabel: string;
    title: string;
    projects: FreelanceItem[];
  };
  simulationsProject: {
    sectionLabel: string;
    title: string;
    disciplines: string[];
    description: string;
    figures: FigureItem[];
  };
  fsaeProject: {
    sectionLabel: string;
    title: string;
    disciplines: string[];
    heroFigure: FigureItem;
    description: string;
    supportingFigures: FigureItem[];
    specs?: {
      id: string;
      title: string;
      standard: string;
      details: string;
    }[];
  };
  productDesignProject: {
    sectionLabel: string;
    title: string;
    disciplines: string[];
    description: string;
    figures: FigureItem[];
  };
  credentials: {
    sectionLabel: string;
    title: string;
    tools: string[];
    skills?: SkillGroupItem[];
    certifications: CertificationItem[];
  };
  pages: PageConfig[];
}

export interface ParsedPdfCandidate {
  fileName: string;
  pageCount: number;
  rawTextPreview: string;
  hasEmbeddedBackup: boolean;
  embeddedPortfolio?: PortfolioData;
  extracted: {
    name?: string;
    email?: string;
    phone?: string;
    linkedin?: string;
    websiteOrGithub?: string;
    institution?: string;
    degree?: string;
    location?: string;
    bio?: string;
    tools?: string[];
  };
}
