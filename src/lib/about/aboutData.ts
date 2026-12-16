import { AboutPageData } from "./types";

export const aboutData: AboutPageData = {
  hero: {
    eyebrow: "ABOUT COLOR VISION / CREATIVE DESIGN TEAM",
    headingLine1: "Design with purpose.",
    headingLine2: "Create with intention.",
    description:
      "Color Vision brings together creative thinking, professional design expertise and intelligent workflows to create meaningful digital experiences and distinctive brand identities.",
    primaryAction: {
      label: "EXPLORE OUR STORY",
      href: "#story",
    },
    secondaryAction: {
      label: "MEET THE FOUNDER",
      href: "#founder",
    },
  },

  story: {
    eyebrow: "OUR STORY",
    heading: "A creative team built around thoughtful design.",
    highlightStatement:
      "At Color Vision, we believe great design comes from the right balance of human insight, creative thinking and technology. We embrace AI-powered tools and modern workflows to accelerate exploration, improve efficiency and help our clients turn ideas into meaningful outcomes.",
    paragraphs: [
      "Color Vision was founded in May 2020 with a simple ambition: to help businesses communicate their ideas through thoughtful, purposeful design.",
      "What began as a creative ambition has developed into a dedicated creative design team focused on brand identity, UI/UX and digital product design.",
      "We believe successful design begins with understanding. By combining design expertise with intelligent solutions, we reduce unnecessary complexity and give businesses more time to focus on what matters.",
      "Our work brings together strategy, creativity and AI-powered workflows to create experiences that are not only visually distinctive but meaningful and useful in the real world.",
    ],
  },

  philosophy: {
    eyebrow: "OUR PHILOSOPHY",
    heading: "Good design begins with good thinking.",
    principles: [
      {
        number: "01",
        title: "HUMAN CREATIVITY",
        description:
          "Our work is driven by creative thinking, design expertise, strategic decisions and an understanding of real business challenges.",
      },
      {
        number: "02",
        title: "AI-POWERED EFFICIENCY",
        description:
          "We use AI tools and intelligent workflows to accelerate research, exploration, ideation, production and repetitive tasks.",
      },
      {
        number: "03",
        title: "MEANINGFUL RESULTS",
        description:
          "We focus on delivering purposeful design solutions, efficient project workflows, better digital experiences and valuable client outcomes.",
      },
      {
        number: "04",
        title: "DETAILS MAKE THE DIFFERENCE",
        description:
          "AI supports our expertise, but human judgement, creative direction and uncompromising quality standards guide every decision.",
      },
    ],
  },

  founder: {
    eyebrow: "ABOUT THE FOUNDER",
    headingBefore: "Designing meaningful experiences, with a",
    headingHighlight: "bigger purpose.",
    name: "Dilshan Udawatta",
    role: "FOUNDER & CREATIVE LEAD · COLOR VISION",
    imageAlt: "Dilshan Udawatta — Founder and Creative Lead of Color Vision.",
    imageSrc: "/founder/dilshan-udawatta-framed.jpg",
    bioParagraphs: [
      "I'm Dilshan Udawatta, the founder of Color Vision. I bring over eight years of experience in graphic design, brand identity and digital product design, with a passion for turning ideas into clear, purposeful and impactful design experiences.",
      "Today, I lead a collaborative creative design team that combines strategic thinking, professional design expertise and intelligent workflows to create brands and digital experiences that make a real difference for businesses and people.",
    ],
    expertiseHighlights: [
      { number: "01", label: "BRAND & VISUAL IDENTITY" },
      { number: "02", label: "UI/UX & PRODUCT DESIGN" },
      { number: "03", label: "CREATIVE TEAM LEADERSHIP" },
    ],
    linkedinUrl: "https://linkedin.com/in/dceeyou",
    websiteUrl: "https://www.dilshanudawatta.com",
  },

  founderQuote: {
    quoteLine1: "Good design isn't about adding more.",
    quoteHighlight: "making the right things matter.",
    quoteLine2: "It's about",
    supportingText:
      "I believe every design decision should have a reason. From the way a brand communicates to the way a digital product works, the goal is to create clarity, build trust and make experiences more meaningful.",
  },

  expertise: {
    eyebrow: "OUR EXPERTISE",
    heading: "Creative thinking. Practical design.",
    services: [
      {
        number: "01",
        title: "Brand Identity",
        description:
          "AI-assisted research, visual exploration and creative ideation, supported by human-led brand strategy and distinctive identity development.",
      },
      {
        number: "02",
        title: "UI/UX Design",
        description:
          "AI-supported research, workflow optimization, interface exploration and faster design iteration, guided by user needs and design expertise.",
      },
      {
        number: "03",
        title: "Digital Product Design",
        description:
          "Intelligent workflows that help simplify complex product requirements, accelerate exploration and improve product design processes.",
      },
      {
        number: "04",
        title: "Web Design",
        description:
          "Modern design and development workflows that combine creative direction, intelligent tools and efficient production.",
      },
      {
        number: "05",
        title: "Design Systems",
        description:
          "Structured and reusable design foundations, supported by efficient documentation and workflow improvements.",
      },
      {
        number: "06",
        title: "Visual Communication",
        description:
          "AI-assisted creative exploration and visual production, guided by human judgement, brand consistency and communication objectives.",
      },
    ],
  },

  cta: {
    eyebrow: "LET'S TALK",
    heading: "Have an idea worth bringing to life?",
    description:
      "Whether you're building a new brand, improving a digital product or exploring a new opportunity, let's start with a conversation.",
    primaryAction: {
      label: "START A PROJECT",
      href: "/contact",
    },
    secondaryAction: {
      label: "EXPLORE OUR WORK",
      href: "/#work",
    },
  },
};
