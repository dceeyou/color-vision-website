import { ServicePillarData, ServicesHubData } from "./types";

export interface HomepageServicePillar {
  id: string;
  number: string;
  specializationLabel: string;
  title: string;
  description: string;
  capabilities: string[];
  href: string;
}

export const homepagePillars: HomepageServicePillar[] = [
  {
    id: "ui-ux-product-design",
    number: "01",
    specializationLabel: "CORE SPECIALIZATION · 01",
    title: "UI/UX & Digital Product Design",
    description:
      "We design intuitive digital experiences for web and mobile, combining user understanding, thoughtful interactions and purposeful product thinking.",
    capabilities: [
      "Web UI Design",
      "Mobile App Design",
      "UX Research",
      "Digital Product Design",
      "Design Systems",
    ],
    href: "/services/ui-ux-product-design",
  },
  {
    id: "brand-identity-visual-communication",
    number: "02",
    specializationLabel: "CORE SPECIALIZATION · 02",
    title: "Brand Identity & Visual Communication",
    description:
      "We build distinctive brand identities and meaningful visual communication that help businesses connect with their audiences consistently.",
    capabilities: [
      "Logo Design",
      "Brand Identity Systems",
      "Product Packaging",
      "Social Media Design",
      "Graphic Design",
    ],
    href: "/services/brand-identity-visual-communication",
  },
];

export const uiUxProductDesignData: ServicePillarData = {
  slug: "ui-ux-product-design",
  pillarNumber: "01",
  title: "UI/UX & Digital Product Design",
  badge: "CORE SPECIALIZATION · 01",
  h1: "Digital Experiences",
  h1Highlight: "Designed Around People.",
  h1Sub:
    "We design intuitive web and mobile experiences that bring clarity to complex ideas and help businesses create better digital products.",
  heroPrimaryCtaLabel: "START A PROJECT",
  heroSecondaryCtaLabel: "Explore Selected Work",
  metaTitle: "UI/UX & Digital Product Design Studio — Color Vision",
  metaDescription:
    "Digital product design, startup MVP design, and UI/UX design for web and mobile across AgriTech, EdTech, FinTech, HealthTech, E-commerce, and enterprise platforms.",
  keywords: [
    "UI/UX design agency",
    "UI/UX design studio",
    "UI/UX design services",
    "Digital product design",
    "Startup product design",
    "MVP design",
    "UI/UX design for startups",
    "Mobile app UI design",
    "Web UI design",
    "UX research services",
    "AgriTech EdTech FinTech UI/UX design",
    "UI UX design studio Sri Lanka",
  ],
  introParagraph:
    "In a crowded digital landscape, software and web applications succeed when they feel immediate, effortless, and dependable. We partner with founders, product teams, and growing enterprises to craft digital interfaces that balance genuine human user empathy with rigorous business objectives.",
  supportingParagraph:
    "Whether designing a new SaaS platform from zero, modernizing an enterprise portal, or refining a cross-platform mobile application, our work focuses on removing friction, shortening learning curves, and driving sustainable user engagement.",
  differentiationHeading: "Understanding UI, UX, and Digital Product Design",
  differentiationBody:
    "Many teams treat interface design as purely visual decoration. At Color Vision, we differentiate between UX, UI, and overarching Digital Product Design so every layer of your application is built with distinct purpose and intentional craft.",
  differentiationPoints: [
    {
      term: "UX Design (User Experience)",
      definition:
        "Understanding users, identifying fundamental problems, mapping journeys, organizing information architecture, and shaping intuitive, useful experiences that resolve friction.",
    },
    {
      term: "UI Design (User Interface)",
      definition:
        "Designing clear, accessible, and visually engaging digital interfaces, typography hierarchies, interaction states, and responsive layouts that invite confident user action.",
    },
    {
      term: "Digital Product Design",
      definition:
        "Combining user needs, commercial business objectives, technical constraints, and end-to-end interaction design into a coherent, scalable, and viable digital product experience.",
    },
  ],
  capabilitiesEyebrow: "OUR CAPABILITIES",
  capabilitiesHeading: "What We Do",
  capabilitiesIntro:
    "Focused digital product capabilities shaped around user clarity and real-world business goals.",
  capabilities: [
    {
      id: "ui-ux-design",
      number: "01",
      title: "UI/UX Design",
      description: "Intuitive interfaces and meaningful user experiences.",
    },
    {
      id: "web-design",
      number: "02",
      title: "Web Design",
      description: "Responsive websites shaped around people and business goals.",
    },
    {
      id: "mobile-app-design",
      number: "03",
      title: "Mobile App Design",
      description: "Thoughtful mobile experiences across devices.",
    },
    {
      id: "digital-product-design",
      number: "04",
      title: "Digital Product Design",
      description: "Turning complex requirements into useful products.",
    },
    {
      id: "ux-research",
      number: "05",
      title: "UX Research",
      description: "Understanding users and identifying opportunities.",
    },
    {
      id: "design-systems",
      number: "06",
      title: "Design Systems",
      description: "Consistent and scalable interface foundations.",
    },
  ],
  industryExperience: {
    eyebrow: "INDUSTRY EXPERIENCE",
    heading: "Different Industries. Different Challenges. Better Digital Experiences.",
    description:
      "We work across diverse industries, helping businesses transform ideas and complex requirements into intuitive digital products.",
    industries: [
      "AgriTech",
      "EdTech",
      "FinTech",
      "HealthTech",
      "E-commerce",
      "Business & Enterprise",
    ],
  },
  startupSupport: {
    eyebrow: "STARTUPS & EARLY-STAGE PRODUCTS",
    heading: "From Your First Idea to Your First Product.",
    description:
      "We help startups and entrepreneurs shape early-stage ideas into practical digital products through research, product thinking, UX strategy and interface design.",
    capabilities: [
      "Early-stage product ideas",
      "Startup digital products",
      "MVP design",
      "Web and mobile application design",
      "UX strategy and user flows",
      "Interactive prototypes",
      "Design systems and developer handoff",
    ],
  },
  approachEyebrow: "OUR APPROACH",
  approachHeading: "Thoughtful by Design.",
  approachDescription:
    "Good digital experiences begin with understanding people. We combine thoughtful design, strategic thinking and AI-assisted workflows to create useful experiences while making the design process more efficient.",
  softwareHeading: "Professional Software Expertise",
  softwareStatement:
    "Our expertise spans industry-leading design tools, including Figma, Sketch and Adobe Creative Cloud. We choose the right tools for each project to deliver thoughtful digital experiences and distinctive visual identities.",
  softwareTools: [
    {
      name: "Figma",
      platformCategory: "Interface, Prototyping & Systems",
      description:
        "Our primary platform for cloud-collaborative interface design, interactive prototyping, and cross-functional design system management.",
      capabilities: [
        "Responsive interface design with advanced Auto Layout",
        "Interactive component variants and micro-interactions",
        "Design systems, design tokens, and shared component libraries",
        "Seamless developer handoff with inspect mode and CSS properties",
        "Real-time stakeholder collaboration and feedback workflows",
      ],
    },
    {
      name: "Sketch",
      platformCategory: "Native UI & Interface Architecture",
      description:
        "Professional native macOS tool used for structured interface design, local component libraries, and client ecosystem compatibility.",
      capabilities: [
        "Web and mobile interface design layouts",
        "Nested symbol libraries and UI design systems",
        "Interactive prototyping and screen transition flows",
        "Offline-capable interface design workflows",
        "Vector asset exports and design asset pipelines",
      ],
    },
    {
      name: "Adobe Creative Cloud",
      platformCategory: "Supporting Production & Asset Prep",
      description:
        "Specialized creative tools supporting digital product work through high-resolution image editing, custom iconography, and vector asset preparation.",
      capabilities: [
        "High-fidelity visual asset retouching and compositing (Photoshop)",
        "Scalable custom vector iconography and illustrations (Illustrator)",
        "Product presentation decks and documentation layouts (InDesign)",
      ],
    },
  ],
  aiHeading: "AI-Powered Efficiency in Digital Product Workflows",
  aiPhilosophy:
    "Color Vision combines human creativity, strategic design thinking, and AI-powered workflows to help businesses build stronger digital experiences. AI is our modern accelerator, not our author. It assists with exploration and repetitive work while our designers lead strategy, interaction architecture, empathy, and quality assurance.",
  aiPoints: [
    {
      stage: "Research & Synthesis",
      aiAssistance:
        "Accelerates competitive feature matrices, user feedback clustering, and content archetype outlining in early discovery.",
      humanExpertise:
        "Designers validate findings with real business context, define strategic UX priorities, and ensure user empathy guides the product.",
    },
    {
      stage: "Exploration & Wireframing",
      aiAssistance:
        "Assists in rapid layout ideation, alternative screen structures, and exploratory variations for user journey paths.",
      humanExpertise:
        "Designers select viable interaction models, tailor wireframes to technical constraints, and maintain logical information hierarchy.",
    },
    {
      stage: "Design Documentation",
      aiAssistance:
        "Speeds up the drafting of component state descriptions, accessibility checklists, and developer handoff documentation.",
      humanExpertise:
        "Designers verify WCAG 2.2 AA compliance standards, validate edge-case behaviors, and conduct final visual and functional QA.",
    },
  ],
  methodologyHeading: "Our 5-Stage Product Design Process",
  methodologyIntro:
    "We apply a disciplined, transparent five-stage design methodology that keeps clients informed, minimizes revision cycles, and delivers production-ready outcomes.",
  methodologyStages: [
    {
      number: "01",
      name: "DISCOVER",
      title: "Strategic Immersion & Problem Definition",
      description:
        "We immerse ourselves in your business goals, target audience, technical architecture, and competitive landscape to establish clear project success criteria.",
      activities: [
        "Stakeholder discovery workshops and requirement alignment",
        "User persona definitions and core task identification",
        "Audit of existing digital products or competitive benchmarks",
      ],
      clientCollaboration: "Initial discovery questionnaire, 1-on-1 kickoff workshop, and agreed project scope brief.",
    },
    {
      number: "02",
      name: "DEFINE",
      title: "Information Architecture & User Journeys",
      description:
        "We organize complex information into clear hierarchies, mapping end-to-end user journeys and screen flows before committing to visual layout.",
      activities: [
        "Sitemap and information architecture structuring",
        "User journey mapping across critical onboarding and task flows",
        "Feature prioritization and technical constraint mapping",
      ],
      clientCollaboration: "Sitemap review and journey flow sign-off session to lock in structure.",
    },
    {
      number: "03",
      name: "DESIGN",
      title: "Wireframing, UI Exploration & Systems",
      description:
        "We move from structural wireframes to high-fidelity interface layouts, establishing the typography, color system, and UI component foundations.",
      activities: [
        "Low-fidelity wireframe prototypes for layout validation",
        "Visual style direction (moodboards, type scales, color tokens)",
        "High-fidelity UI screen design across mobile and desktop breakpoints",
      ],
      clientCollaboration: "Figma interactive walkthroughs and milestone review sessions for visual alignment.",
    },
    {
      number: "04",
      name: "REFINE",
      title: "Prototyping, Usability & Polish",
      description:
        "We link screens into realistic interactive prototypes, evaluating micro-interactions, responsive adaptability, and accessibility compliance.",
      activities: [
        "Clickable interactive prototypes simulating live functionality",
        "Accessibility checks (contrast ratios, minimum touch targets)",
        "Edge-case interface design (empty states, errors, loading behaviors)",
      ],
      clientCollaboration: "Structured feedback rounds with tracked comments directly in Figma.",
    },
    {
      number: "05",
      name: "DELIVER",
      title: "Handoff, Documentation & Engineering Support",
      description:
        "We deliver meticulously organized Figma files, design tokens, asset exports, and developer documentation to ensure smooth, accurate implementation.",
      activities: [
        "Clean component libraries with Auto Layout and documentation",
        "Developer-ready design tokens and asset exports in WebP/SVG",
        "Post-handoff engineering Q&A and design QA review",
      ],
      clientCollaboration: "Live developer handoff walkthrough and asynchronous support during front-end build.",
    },
  ],
  clientScopesHeading: "Tailored for Every Growth Stage",
  clientScopes: [
    {
      tier: "Startups & MVPs",
      focus: "Moving from concept to a validated, high-converting product launch with speed and clarity.",
      typicalNeeds: [
        "Rapid MVP interface design and prototyping",
        "User onboarding flow optimization",
        "Foundational UI component kit for lean engineering",
        "Pitch-deck ready product mockups",
      ],
      outcomes: "A market-ready digital product that impresses early users and investors while keeping development costs lean.",
    },
    {
      tier: "Growing Businesses",
      focus: "Eliminating usability bottlenecks, refreshing user experience, and modernizing legacy interfaces.",
      typicalNeeds: [
        "UX audit and friction-point elimination",
        "Customer portal and web app redesigns",
        "Conversion rate optimization for key user journeys",
        "Responsive mobile app interface design",
      ],
      outcomes: "Measurable improvements in retention, user task completion, and customer satisfaction.",
    },
    {
      tier: "Established Companies",
      focus: "Building unified design systems, modernizing complex portals, and ensuring multi-platform consistency.",
      typicalNeeds: [
        "Scalable enterprise design system architecture",
        "Complex data visualization and dashboard design",
        "WCAG 2.2 AA accessibility standardization",
        "Cross-platform design alignment (Web, iOS, Android)",
      ],
      outcomes: "Higher engineering velocity, reduced design debt, and a consistent digital experience across all business units.",
    },
  ],
  projectsHeading: "Selected Work",
  projectsIntro:
    "Published digital product and interface work created around real user needs.",
  projects: [
    {
      slug: "elegant-ai",
      title: "Elegant AI",
      category: "UI/UX & Digital Product",
      shortDescription:
        "A clearer digital experience for AI-powered technology, making complex capabilities easier to understand and use.",
      clientName: "Elegant AI Labs",
      year: "2025",
      featuredImageUrl: "/case-studies/elegant-ai-hero.svg",
      liveUrl: "https://colorvision.lk/work/elegant-ai",
    },
    {
      slug: "vehicle-service-platform",
      title: "Vehicle Service Platform",
      category: "UI/UX & Product Design",
      shortDescription:
        "A connected product experience designed to simplify vehicle servicing workflows and everyday operations.",
      clientName: "FleetMotion Mobility",
      year: "2025",
      liveUrl: "https://colorvision.lk/work/vehicle-service-platform",
    },
  ],
  faqsHeading: "Frequently Asked Questions",
  faqs: [
    {
      question: "What is the typical timeline for a UI/UX design project?",
      answer:
        "Most project scopes range between 2 to 6 weeks, depending on product complexity. A targeted MVP or web app interface design typically takes 2 to 4 weeks, whereas a comprehensive SaaS platform with end-to-end user research, full journey flows, interactive prototypes, and an enterprise design system typically takes 5 to 8 weeks. We provide clear milestone schedules before kicking off.",
    },
    {
      question: "What is the difference between UI/UX design and Digital Product Design?",
      answer:
        "UX design focuses on understanding users, identifying friction, and architecting intuitive journeys. UI design focuses on the visual craft, accessibility, typography, and interactive aesthetics. Digital Product Design unifies both disciplines with business strategy, ensuring the software solves genuine commercial goals, technical feasibility, and long-term user retention.",
    },
    {
      question: "Do you design for both web applications and mobile apps?",
      answer:
        "Yes. We design for responsive web platforms across desktop, tablet, and mobile browsers, as well as native mobile experiences for iOS (following Apple Human Interface Guidelines) and Android (following Google Material Design standards).",
    },
    {
      question: "What deliverables will our development team receive?",
      answer:
        "Your engineering team will receive a meticulously structured Figma file with responsive Auto Layout components, design tokens (colors, typography, spacing, shadows), interactive states (hover, focus, disabled, active), edge-case screen flows (empty states, errors, success notifications), and organized vector asset exports (SVG, WebP).",
    },
    {
      question: "Can you redesign an existing digital product without rebuilding everything?",
      answer:
        "Absolutely. We frequently begin with a targeted UX audit and heuristic evaluation of your current product. We identify high-friction screens, confusing workflows, and accessibility gaps, providing a phased redesign plan that allows your engineering team to roll out improvements incrementally.",
    },
    {
      question: "How do you work with remote and international clients?",
      answer:
        "We regularly collaborate with clients in Sri Lanka and across international markets (including UK, Europe, Australia, and North America). We work seamlessly using Figma for collaborative reviews, Slack or WhatsApp for transparent communication, and structured video sessions for milestone sign-offs. Our asynchronous workflow accommodates multiple time zones smoothly.",
    },
  ],
  crossPillar: {
    slug: "brand-identity-visual-communication",
    title: "Brand Identity & Visual Communication",
    eyebrow: "LOOKING TO BUILD A COMPLETE BRAND?",
    headline: "Distinctive Brands. Meaningful Visual Communication.",
    description:
      "A great digital product deserves an equally powerful brand identity. Explore how our brand strategy, logo systems, and visual communication services help your product stand out in the market.",
    buttonLabel: "Explore Brand Identity Services",
  },
  finalCtaHeading: "Let's create something meaningful.",
  finalCtaDescription:
    "Have a project in mind? Tell us what you're working on and let's explore how we can help.",
  finalCtaLabel: "DISCUSS YOUR PROJECT",
};

export const brandIdentityVisualCommunicationData: ServicePillarData = {
  slug: "brand-identity-visual-communication",
  pillarNumber: "02",
  title: "Brand Identity & Visual Communication",
  badge: "CORE SPECIALIZATION · 02",
  h1: "Distinctive Brands.",
  h1Highlight: "Meaningful Visual Communication.",
  h1Sub:
    "We create distinctive brand identities and purposeful visual communication that help businesses express their personality and connect with their audiences.",
  heroPrimaryCtaLabel: "BUILD YOUR BRAND",
  heroSecondaryCtaLabel: "Explore Selected Work",
  metaTitle: "Brand Identity & Visual Communication Studio — Color Vision",
  metaDescription:
    "Strategic brand identity design, logo systems, packaging, social media templates, and marketing collateral for businesses in Sri Lanka and globally.",
  keywords: [
    "Brand identity design",
    "Branding agency",
    "Logo design services",
    "Brand identity studio",
    "Product packaging design",
    "Social media design services",
    "Graphic design agency",
    "Visual communication design",
    "Brand identity designer Sri Lanka",
    "Logo design & packaging Colombo",
  ],
  introParagraph:
    "A memorable brand is far more than an attractive logo. It is a coherent visual language that communicates who you are, builds instant credibility with your market, and creates an emotional connection with your audience across both digital and physical touchpoints.",
  supportingParagraph:
    "We partner with ambitious startups, consumer product brands, and evolving enterprises to build distinctive identities that stand apart from competitors and scale effortlessly across digital channels, packaging, campaigns, and corporate collateral.",
  differentiationHeading: "Logo Design as Part of a Complete Brand Identity",
  differentiationBody:
    "While a distinctive logo is an essential visual anchor, it represents just one element of a sustainable brand system. At Color Vision, we craft comprehensive visual ecosystems that equip your business to look confident and consistent everywhere it appears.",
  differentiationPoints: [
    {
      term: "Logo Design vs. Identity System",
      definition:
        "A logo is a signature mark; a complete identity system includes responsive logo variations, typography hierarchies, custom color palettes, graphic patterns, and photography direction.",
    },
    {
      term: "Visual Communication & Collateral",
      definition:
        "Translating brand strategy into tangible commercial assets—from product packaging and social media templates to advertising creative, investor pitch decks, and corporate stationery.",
    },
    {
      term: "Enduring Brand Guidelines",
      definition:
        "Clear, practical brand governance documentation that guides your internal team, agency partners, and printers to reproduce your visual identity with unwavering consistency.",
    },
  ],
  capabilitiesEyebrow: "OUR CAPABILITIES",
  capabilitiesHeading: "What We Do",
  capabilitiesIntro:
    "Strategic brand and visual communication capabilities crafted to resonate consistently across touchpoints.",
  capabilities: [
    {
      id: "logo-design",
      number: "01",
      title: "Logo Design",
      description: "Memorable marks that express your brand.",
    },
    {
      id: "brand-identity",
      number: "02",
      title: "Brand Identity",
      description: "Consistent visual systems built around your brand.",
    },
    {
      id: "brand-guidelines",
      number: "03",
      title: "Brand Guidelines",
      description: "Clear foundations for consistent communication.",
    },
    {
      id: "packaging-design",
      number: "04",
      title: "Packaging Design",
      description: "Product packaging that connects with customers.",
    },
    {
      id: "social-media-design",
      number: "05",
      title: "Social Media Design",
      description: "Engaging visuals for digital platforms.",
    },
    {
      id: "graphic-design",
      number: "06",
      title: "Graphic Design",
      description: "Purposeful visuals for marketing and communication.",
    },
  ],
  approachEyebrow: "OUR APPROACH",
  approachHeading: "Thoughtful by Design.",
  approachDescription:
    "Every meaningful brand starts with a clear idea. We combine creative thinking, professional design expertise and intelligent tools to create distinctive identities that work across real-world touchpoints.",
  softwareHeading: "Professional Software Expertise",
  softwareStatement:
    "Our expertise spans industry-leading design tools, including Figma, Sketch and Adobe Creative Cloud. We choose the right tools for each project to deliver thoughtful digital experiences and distinctive visual identities.",
  softwareTools: [
    {
      name: "Adobe Illustrator",
      platformCategory: "Vector Systems, Identity & Packaging",
      description:
        "The industry standard for precision vector graphics, logo creation, typography systems, and complex packaging dielines.",
      capabilities: [
        "Precision mathematical vector logo design and iconography",
        "Complete visual identity asset generation and lockups",
        "Print-ready packaging dielines with Pantone spot colors",
        "Custom typography styling, badges, and brand emblems",
        "Infinite resolution scalability for outdoor and billboard print",
      ],
    },
    {
      name: "Adobe Photoshop",
      platformCategory: "Image Editing, Compositing & Art Direction",
      description:
        "Advanced raster image editing, realistic packaging mockups, photo retouching, and creative advertising visual composition.",
      capabilities: [
        "High-end photo editing, color grading, and asset retouching",
        "Realistic 3D packaging and product mockup compositing",
        "Complex creative advertising visuals and photo manipulation",
        "Web asset optimization and high-resolution raster exports",
      ],
    },
    {
      name: "Adobe InDesign",
      platformCategory: "Editorial Systems & Brand Guidelines",
      description:
        "Specialized publication layout software for multi-page brand guidelines, corporate brochures, and editorial literature.",
      capabilities: [
        "Multi-page brand book and guidelines layout systems",
        "Editorial styling with master pages and paragraph styles",
        "Corporate annual reports, pitch decks, and catalogs",
        "Prepress verification, bleed, and CMYK color space handling",
      ],
    },
    {
      name: "Figma & Sketch",
      platformCategory: "Digital Brand Guidelines & Social Systems",
      description:
        "Cloud-based collaboration platforms used for building shared digital brand libraries, social media templates, and marketing assets.",
      capabilities: [
        "Cloud-accessible digital brand asset repositories",
        "Reusable social media template kits for client marketing teams",
        "Digital color token synchronization for development teams",
      ],
    },
  ],
  aiHeading: "AI-Powered Efficiency in Branding Workflows",
  aiPhilosophy:
    "Color Vision combines human creativity, strategic design thinking, and AI-powered workflows to help businesses build stronger brands. AI is our modern accelerator, not our author. It assists with exploratory moodboarding, conceptual variation, and asset adaptation while our designers lead strategy, visual taste, cultural nuance, and originality.",
  aiPoints: [
    {
      stage: "Creative Exploration",
      aiAssistance:
        "Assists in rapid visual brainstorming, semantic metaphor exploration, and broad visual style benchmarking during early immersion.",
      humanExpertise:
        "Designers curate meaningful concepts, ensure cultural relevance and authentic emotion, and discard generic or clichéd ideas.",
    },
    {
      stage: "Content & Concept Ideation",
      aiAssistance:
        "Assists in generating tagline variants, packaging copy exploration, and campaign narrative outlines.",
      humanExpertise:
        "Designers craft the authentic brand voice, refine messaging to match business values, and establish true strategic differentiation.",
    },
    {
      stage: "Production & Adaptation",
      aiAssistance:
        "Accelerates the resizing and formatting of approved marketing assets across multi-channel advertising aspect ratios.",
      humanExpertise:
        "Designers inspect every layout crop, verify typography alignment, oversee print-color fidelity, and guarantee final quality.",
    },
  ],
  methodologyHeading: "Our 5-Stage Creative Brand Process",
  methodologyIntro:
    "We use a disciplined, collaborative five-stage brand creation methodology to turn abstract business visions into cohesive, commercially successful brand identities.",
  methodologyStages: [
    {
      number: "01",
      name: "DISCOVER",
      title: "Strategic Immersion & Brand Discovery",
      description:
        "We uncover your company mission, market landscape, audience perceptions, and commercial objectives through structured workshops and research.",
      activities: [
        "Brand discovery questionnaire and founder interviews",
        "Competitive landscape and visual whitespace analysis",
        "Target audience identification and brand attribute mapping",
      ],
      clientCollaboration: "Kickoff discovery workshop and alignment on the creative brand brief.",
    },
    {
      number: "02",
      name: "DEFINE",
      title: "Brand Strategy & Visual Direction",
      description:
        "We synthesize research into clear positioning pillars and establish moodboards that define the emotional and visual tone of the brand.",
      activities: [
        "Brand positioning statement and core personality traits",
        "Visual moodboards presenting distinct aesthetic directions",
        "Initial color theory and typographic atmosphere exploration",
      ],
      clientCollaboration: "Moodboard review and sign-off on the preferred strategic visual direction.",
    },
    {
      number: "03",
      name: "DESIGN",
      title: "Visual Concept Exploration",
      description:
        "We explore diverse logo concepts, custom marks, typography treatments, and graphic systems, presenting fully realized brand directions in real-world context.",
      activities: [
        "Development of distinct, fully articulated brand concepts",
        "Real-world application mockups (signage, digital, packaging)",
        "Primary logo, sub-mark, and typographic pairing exploration",
      ],
      clientCollaboration: "Concept presentation session with guided feedback on selected brand routes.",
    },
    {
      number: "04",
      name: "REFINE",
      title: "System Refinement & Polish",
      description:
        "We take the chosen direction through meticulous refinement, perfecting vector geometry, color harmony across RGB and CMYK, and graphic device rules.",
      activities: [
        "Geometric logo grid refinement and optical balance adjustments",
        "Pantone, CMYK, RGB, and HEX color palette standardization",
        "Supporting graphic pattern, iconography, and illustration styling",
      ],
      clientCollaboration: "Iterative review rounds to finalize the chosen identity system.",
    },
    {
      number: "05",
      name: "DELIVER",
      title: "Guidelines, Assets & Rollout",
      description:
        "We package all master vector artwork, export digital and print formats, and assemble comprehensive brand guidelines for effortless deployment.",
      activities: [
        "Master asset packaging in all standard industry formats",
        "Comprehensive brand guidelines book compilation",
        "Delivery of marketing templates, collateral, and packaging files",
      ],
      clientCollaboration: "Final handover walkthrough and onboarding review for your internal team.",
    },
  ],
  clientScopesHeading: "Tailored for Every Business Milestone",
  clientScopes: [
    {
      tier: "Startups & New Ventures",
      focus: "Building a credible, memorable identity from scratch to launch with authority.",
      typicalNeeds: [
        "Foundational logo and visual identity system",
        "Essential brand guidelines and color palette",
        "Social media launch kit and business stationery",
        "Website brand application direction",
      ],
      outcomes: "A distinctive market presence that builds instant consumer trust and investor confidence from day one.",
    },
    {
      tier: "Growing Businesses & CPG Brands",
      focus: "Refreshing outgrown identities and developing standout retail packaging.",
      typicalNeeds: [
        "Brand evolution and modernization without losing equity",
        "Product packaging, pouch, box, and label design",
        "Digital marketing collateral and advertising creative kits",
        "Comprehensive brand guidelines for marketing teams",
      ],
      outcomes: "Increased shelf appeal, improved brand recall, and seamless visual consistency across all customer touchpoints.",
    },
    {
      tier: "Established Companies",
      focus: "Unifying multi-brand portfolios and elevating corporate visual communication.",
      typicalNeeds: [
        "Corporate brand architecture and sub-brand systems",
        "High-stakes investor pitch decks and annual reports",
        "Executive collateral suites and trade show booth graphics",
        "Multi-channel design governance and asset repositories",
      ],
      outcomes: "Strengthened corporate reputation, cohesive market communication, and protected brand equity across all divisions.",
    },
  ],
  projectsHeading: "Selected Work",
  projectsIntro:
    "Published brand identity, packaging, and visual communication work.",
  projects: [
    {
      slug: "cr-cricket-bar",
      title: "CR Cricket Bar",
      category: "Brand Identity & Visual Design",
      shortDescription:
        "A distinctive identity translating the energy of cricket culture into a bold and memorable hospitality brand.",
      clientName: "CR Hospitality",
      year: "2024",
      liveUrl: "https://colorvision.lk/work/cr-cricket-bar",
    },
    {
      slug: "goodly",
      title: "Goodly",
      category: "Brand Identity & Packaging",
      shortDescription:
        "A fresh visual identity for a healthy snack brand, balancing an approachable personality with contemporary packaging design.",
      clientName: "Goodly Organics",
      year: "2024",
      featuredImageUrl: "/case-studies/goodly-hero.svg",
      liveUrl: "https://colorvision.lk/work/goodly",
    },
  ],
  faqsHeading: "Frequently Asked Questions",
  faqs: [
    {
      question: "Why do we need a full brand identity instead of just a logo?",
      answer:
        "A logo is only a visual mark. A brand identity is the complete sensory language that surrounds it—including your typography system, color psychology, graphic elements, photographic style, and voice. Without a coherent system, marketing materials quickly appear disjointed, reducing consumer trust and brand recall.",
    },
    {
      question: "What files and formats will I receive upon project completion?",
      answer:
        "You will receive an organized master archive containing vector source files (.AI, .EPS, .SVG, .PDF) that scale infinitely without loss of quality, as well as high-resolution raster files (.PNG with transparent backgrounds, .JPG, .WebP) in RGB for digital use and CMYK for commercial printing. You will also receive the comprehensive Brand Guidelines document.",
    },
    {
      question: "How long does a brand identity design project take?",
      answer:
        "A standard brand identity engagement typically takes 3 to 5 weeks from kickoff to final asset handover. This allows adequate time for strategic immersion, exploratory concept creation, collaborative review, and systematic refinement across all touchpoints.",
    },
    {
      question: "Do you design product packaging and retail labels?",
      answer:
        "Yes, product packaging and label design are core capabilities of this specialization. We create custom dielines, pouch artwork, box layouts, and container labels with exact prepress specifications (bleeds, safety margins, CMYK color profiles, and spot finishes) ready for your packaging manufacturer.",
    },
    {
      question: "Can you refresh our existing logo without losing our recognized heritage?",
      answer:
        "Yes. We offer brand evolution services where we modernize, optically balance, and optimize existing logos for modern digital screens while preserving the recognizable brand equity and heritage your customers already trust.",
    },
    {
      question: "How do you handle client reviews and feedback during the project?",
      answer:
        "We present brand concepts in fully contextual mockups (showing how the identity lives on digital screens, signage, and packaging). We conduct structured walkthrough sessions and use organized feedback cycles, ensuring your input is translated into precise, thoughtful refinements.",
    },
  ],
  crossPillar: {
    slug: "ui-ux-product-design",
    title: "UI/UX & Digital Product Design",
    eyebrow: "TRANSLATING YOUR BRAND INTO DIGITAL PRODUCTS",
    headline: "Digital Experiences Designed Around People.",
    description:
      "Ready to bring your brand to life across digital platforms? Explore how our UI/UX design, mobile app interfaces, and scalable design systems deliver seamless experiences for your users.",
    buttonLabel: "Explore UI/UX & Product Design Services",
  },
  finalCtaHeading: "Let's build a brand that stands out.",
  finalCtaDescription:
    "Have a project in mind? Tell us what you're working on and let's explore how we can help.",
  finalCtaLabel: "DISCUSS YOUR PROJECT",
};

export const servicesHubData: ServicesHubData = {
  badge: "OUR SPECIALIZATIONS",
  h1: "Two Specializations.",
  h1Highlight: "One Creative Vision.",
  metaTitle: "Design Services & Capabilities — Color Vision",
  metaDescription:
    "Color Vision specializes in UI/UX & Digital Product Design and Brand Identity & Visual Communication. Thoughtful design, creative expertise, and intelligent workflows for ambitious businesses.",
  intro:
    "We help businesses turn ideas into intuitive digital products and distinctive brand identities through thoughtful design, creative expertise and intelligent workflows.",
  supporting:
    "By focusing our studio on two core creative specializations, we deliver deeper expertise, disciplined craft, and meaningful commercial outcomes across every project we undertake.",
  pillars: [
    {
      number: "01",
      slug: "ui-ux-product-design",
      title: "UI/UX & Digital Product Design",
      tagline: "Digital Experiences Designed Around People",
      description:
        "We design intuitive web and mobile experiences that help businesses turn complex ideas into simple, useful digital products. From UX research and interaction design to high-fidelity interfaces and scalable design systems, we bring clarity to every stage of the product journey.",
      capabilities: [
        "Web & Mobile UI Design",
        "SaaS & Digital Product Design",
        "UX Research & Journey Mapping",
        "Wireframing & Interactive Prototyping",
        "Usability Testing & UX Audits",
        "Design Systems & Component Libraries",
      ],
      featuredProject: {
        title: "Elegant AI",
        slug: "elegant-ai",
        description: "Making complex AI capabilities intuitive and usable through human-centered interface design.",
      },
    },
    {
      number: "02",
      slug: "brand-identity-visual-communication",
      title: "Brand Identity & Visual Communication",
      tagline: "Distinctive Brands. Meaningful Visual Communication.",
      description:
        "We build memorable brand identities and visual communication systems that help businesses express their personality, connect with their audiences and maintain consistency across every touchpoint.",
      capabilities: [
        "Logo Design & Visual Identity Systems",
        "Brand Strategy & Positioning",
        "Brand Guidelines & Identity Systems",
        "Product Packaging & Label Design",
        "Social Media & Campaign Creatives",
        "Graphic Design & Business Collateral",
      ],
      featuredProject: {
        title: "Goodly",
        slug: "goodly",
        description: "Contemporary brand identity and packaging design balancing approachable charm with retail shelf impact.",
      },
    },
  ],
  combinedWorkflowHeading: "How Digital Products & Brand Identity Complement Each Other",
  combinedWorkflowIntro:
    "The most successful businesses do not treat product design and brand identity as separate silos. When brand personality and digital interaction work in harmony, customer trust and commercial conversion multiply.",
  combinedWorkflowSteps: [
    {
      number: "01",
      phase: "STRATEGY & IDENTITY",
      title: "Establish Brand Foundations",
      description:
        "We define your positioning, core personality, visual language, typography, and color tokens that form the foundation of your company.",
    },
    {
      number: "02",
      phase: "PRODUCT EXPERIENCE",
      title: "Design the Digital Interface",
      description:
        "We apply those brand foundations to intuitive user journeys, web/mobile screens, and interactive product flows that solve user problems effortlessly.",
    },
    {
      number: "03",
      phase: "OMNICHANNEL LAUNCH",
      title: "Unified Go-to-Market Execution",
      description:
        "We harmonize marketing collateral, packaging, and digital product interfaces for a cohesive launch that commands authority in your market.",
    },
  ],
  softwarePhilosophyHeading: "Professional Software Expertise",
  softwarePhilosophyStatement:
    "Our expertise spans industry-leading design tools, including Figma, Sketch and Adobe Creative Cloud. We choose the right tools for each project to deliver thoughtful digital experiences and distinctive visual identities.",
  aiAdvantageHeading: "Human Creativity. AI-Powered Efficiency. Meaningful Results.",
  aiAdvantageBody:
    "Color Vision combines human creativity, strategic design thinking, modern technology, and AI-powered workflows. We use intelligent tools to reduce repetitive tasks, accelerate creative exploration, and save our clients valuable time. AI supports our expertise—it does not replace human creativity, strategic judgement, originality, or quality assurance.",
  faqs: [
    {
      question: "Which specialization should I choose for my project?",
      answer:
        "If you are developing a web application, mobile app, SaaS platform, or customer portal, explore UI/UX & Digital Product Design. If you are launching a new company, rebranding, needing a logo system, product packaging, or marketing collateral, choose Brand Identity & Visual Communication. If you need both, we offer unified end-to-end engagements.",
    },
    {
      question: "Can Color Vision handle both brand identity and digital product design together?",
      answer:
        "Yes. Many of our most successful client engagements involve building the brand identity first, and then directly translating that identity into a digital product experience and design system. This guarantees seamless consistency between marketing and product.",
    },
    {
      question: "Do you work with startups as well as established enterprises?",
      answer:
        "Yes. We tailor our engagement scopes to match your stage of growth. We help early-stage startups move quickly from idea to validated MVP, and we partner with established companies to build scalable design systems and modernize complex digital platforms.",
    },
    {
      question: "How do we get started with Color Vision?",
      answer:
        "Simply reach out through our contact page with a brief summary of your project, timeline, and goals. We will schedule an introductory discovery conversation to understand your needs and provide a clear, transparent project proposal.",
    },
  ],
};

export function getServicePillarBySlug(slug: string): ServicePillarData | null {
  if (slug === "ui-ux-product-design") {
    return uiUxProductDesignData;
  }
  if (slug === "brand-identity-visual-communication") {
    return brandIdentityVisualCommunicationData;
  }
  return null;
}

export function getAllServicePillarSlugs(): string[] {
  return ["ui-ux-product-design", "brand-identity-visual-communication"];
}
