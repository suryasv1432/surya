export interface ExperienceEntry {
  company: string;
  role: string;
  duration: string;
  responsibilities: string;
  achievement?: string;
  highlight?: boolean;
}

export interface EducationEntry {
  credential: string;
  institution?: string;
}

export interface PortfolioProject {
  id: string;
  title: string;
  category: string;
  description: string;
  url: string;
  accentLabel: string;
}

/**
 * Editable portfolio and resume configuration for Surya Teja Vangara.
 * Update any field below and the entire scroll-animated site reflects it automatically.
 */
export const PORTFOLIO_DATA = {
  firstName: 'SURYA TEJA',
  lastName: 'VANGARA',
  title: 'AI WEBSITE DESIGNER',
  headline:
    'Multi-Skilled Professional | Customer Relations | Operations | Accounts | AI-Powered Website Design',
  edgeTag: 'HYDERABAD · INDIA',
  stampText: 'AI WEBSITE DESIGNER · AI WEBSITE DESIGNER · ',
  resumePdfUrl: '/Surya_Teja_Vangara_Resume.pdf',
  resumeFileName: 'Surya_Teja_Vangara_Resume.pdf',
  whatsappUrl:
    'https://wa.me/919542642944?text=Hi%20Surya%20Teja%2C%20I%20viewed%20your%20portfolio%20and%20would%20like%20to%20discuss%20an%20opportunity.',

  about: {
    heading: 'ABOUT ME',
    nationality: 'Indian',
    languages: 'Telugu (Native), Hindi (Fluent), English (Intermediate)',
    summary:
      'A multi-skilled professional with experience in accounting, staff supervision, real estate sales, customer relations, lead generation, and AI-assisted website design. Skilled in Microsoft Excel, business operations, customer communication, and AI-powered tools. A quick learner who is adaptable and ready to contribute to a growing organization.',
    targetRoles: [
      'Customer Support',
      'Customer Relations',
      'Operations',
      'Administration',
      'Accounts',
      'Sales',
      'AI-Assisted Website Design',
    ],
  },

  education: {
    heading: 'EDUCATION',
    items: [
      {
        credential: 'Intermediate Vocational – Computer Graphics and Animations (CGA), 88%',
        institution: 'Government Vocational Junior College, Hanamkonda (2022–2024)',
      },
      {
        credential: 'MPC Bridge Course completed alongside vocational CGA',
      },
      {
        credential: 'SSC – 8.2 CGPA',
        institution: 'Government Markazi High School, Hanamkonda',
      },
    ] as readonly EducationEntry[],
  },

  technicalSkills: [
    'Microsoft Excel and Microsoft Word',
    'Accounting and billing operations',
    'Basic HTML and CSS',
    'AI-assisted website design',
    'ChatGPT, Cursor AI, Lovable, Replit, Bolt.new, v0, Google Gemini',
    'Canva and photo editing',
    'Logo, poster and pamphlet design',
    'Data entry and internet research',
    'Basic Windows troubleshooting',
  ],

  professionalSkills: [
    'Customer relations and communication',
    'Lead generation and sales',
    'Staff supervision and coordination',
    'Accounting and administrative operations',
    'Time management and teamwork',
    'Adaptability and quick learning',
  ],

  projects: [
    {
      id: 'pride-restaurant',
      title: 'Pride Restaurant',
      category: 'Restaurant Website',
      description: 'Authentic Hyderabadi cuisine digital storefront designed with AI-assisted web workflows.',
      url: 'https://pride-restaurant-authentic-hyderabadi-cuisine.ai.studio',
      accentLabel: 'pride-restaurant.ai.studio',
    },
    {
      id: 'jai-sree-krishna',
      title: 'Jai Sree Krishna Supermarket',
      category: 'Retail & E-Commerce',
      description: 'Supermarket showcase and local product discovery experience built for fast customer browsing.',
      url: 'https://jai-sree-krishna-supermarket.ai.studio',
      accentLabel: 'jai-sree-krishna-supermarket.ai.studio',
    },
    {
      id: 'surya-styles',
      title: 'Surya Styles',
      category: 'Fashion Storefront',
      description: 'Modern apparel and style showcase built for clean visual hierarchy and mobile shopping.',
      url: 'https://suryastyles.lovable.app',
      accentLabel: 'suryastyles.lovable.app',
    },
  ] as readonly PortfolioProject[],

  experience: [
    {
      company: 'Divyanshi Enterprises Pvt. Ltd.',
      role: 'Accountant & Supervisor',
      duration: 'May 2025 – April 2026',
      responsibilities:
        'Accounting records, salary sheets, attendance, site expenses, quotations, purchase orders, GST calculations, billing, Excel data entry, staff supervision, task allocation, and site coordination.',
      highlight: true,
    },
    {
      company: 'Royal Kingdom Estates',
      role: 'Real Estate Agent',
      duration: 'May 2026 – November 2026',
      responsibilities:
        'Property enquiries, inbound/outbound calls, lead generation, site visits, customer follow-ups, negotiations, WhatsApp communication, social media promotions, and property sales.',
      achievement: 'Approximately 10–15 property deals closed.',
    },
    {
      company: 'Freelance / Self-Employed',
      role: 'AI-Powered Website Designer',
      duration: '5 months',
      responsibilities:
        'Designed business websites, restaurant websites, clinic websites, real estate websites, e-commerce websites, landing pages, and lead-generation websites using AI tools.',
    },
  ] as readonly ExperienceEntry[],

  contact: {
    phone: '+91 95426 42944',
    phoneHref: 'tel:+919542642944',
    email: 'vangarasuryateja35@gmail.com',
    emailHref: 'mailto:vangarasuryateja35@gmail.com',
    whatsappLabel: 'WhatsApp: +91 95426 42944',
    location: 'Chilkanagar, Uppal, Hyderabad, Telangana – 500039',
  },
} as const;
