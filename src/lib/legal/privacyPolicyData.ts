import { LegalPageData } from "./types";

export const privacyPolicyData: LegalPageData = {
  slug: "privacy-policy",
  eyebrow: "LEGAL / INFORMATION",
  title: "Privacy Policy",
  introduction:
    "At Color Vision, we respect your privacy and are committed to protecting your personal information. This Privacy Policy explains how we collect, use, store, and protect information when you visit our website or communicate with us about our services. By using our website, you acknowledge the practices described in this policy.",
  lastUpdated: "24 December 2026",
  readingTime: "~7 min read",
  relatedLink: {
    label: "Related Agreement",
    title: "Terms & Conditions",
    href: "/terms-and-conditions",
  },
  sections: [
    {
      id: "about-color-vision",
      sectionNumber: "01",
      title: "About Color Vision",
      content: [
        "Color Vision is a creative design team providing services in brand identity, UI/UX design, digital product design, web design, and visual communication.",
        "Website: https://colorvision.lk\nEmail: info@colorvision.lk\nPhone: +94 76 142 8445",
        'In this policy, "Color Vision", "we", "our", and "us" refer to the team operating the Color Vision website and providing its services.',
      ],
    },
    {
      id: "information-we-collect",
      sectionNumber: "02",
      title: "Information We Collect",
      content: [
        "We may collect personal information that you voluntarily provide when interacting with our website.",
      ],
      subsections: [
        {
          subtitle: "Information You Provide",
          paragraphs: [
            "When submitting a project inquiry or contacting us, we may collect:",
          ],
          bulletPoints: [
            "Full name",
            "Email address",
            "Company or business name",
            "Service you are interested in",
            "Estimated project budget",
            "Project description and requirements",
            "Any additional information you choose to provide",
          ],
          afterParagraphs: [
            "If you contact us directly through email or WhatsApp, we may also receive the information contained in those communications.",
          ],
        },
        {
          subtitle: "Automatically Collected Information",
          paragraphs: [
            "When you visit our website, certain technical information may be collected automatically, including:",
          ],
          bulletPoints: [
            "IP address",
            "Browser type and version",
            "Device and operating system information",
            "Pages visited and interactions",
            "Referring website",
            "Date and time of access",
          ],
          afterParagraphs: [
            "This information helps us understand website performance, maintain security, and improve the user experience.",
          ],
        },
      ],
    },
    {
      id: "how-we-use-your-information",
      sectionNumber: "03",
      title: "How We Use Your Information",
      content: [
        "We use collected information for legitimate business and operational purposes, including:",
      ],
      bulletPoints: [
        "Responding to project inquiries and questions.",
        "Understanding your project requirements.",
        "Preparing proposals, estimates, and service recommendations.",
        "Communicating about potential or ongoing projects.",
        "Providing requested services.",
        "Improving our website, services, and user experience.",
        "Maintaining website security and preventing fraudulent activity.",
        "Meeting applicable legal and regulatory obligations.",
      ],
      trailingContent: [
        "We do not sell your personal information to third parties.",
      ],
    },
    {
      id: "project-inquiries-and-communication",
      sectionNumber: "04",
      title: "Project Inquiries and Communication",
      content: [
        "When you submit a project inquiry through our website, the information you provide may be processed through our website backend and transactional email service to deliver your inquiry to our business email address.",
        "We may use your email address to:",
      ],
      bulletPoints: [
        "Acknowledge receipt of your inquiry.",
        "Respond to your questions.",
        "Discuss project requirements.",
        "Share relevant proposals or service information.",
      ],
      trailingContent: [
        "We do not use project inquiry information for unrelated marketing communications without an appropriate basis.",
      ],
    },
    {
      id: "cookies-and-similar-technologies",
      sectionNumber: "05",
      title: "Cookies and Similar Technologies",
      content: [
        "Our website may use cookies and similar technologies to support essential website functionality and understand how visitors interact with our website.",
        "These technologies may be used for:",
      ],
      bulletPoints: [
        "Essential website functionality.",
        "Website performance and security.",
        "Remembering relevant website preferences.",
        "Understanding visitor behaviour and improving website usability, where analytics tools are enabled.",
      ],
      trailingContent: [
        "You can manage or disable cookies through your browser settings. Disabling certain cookies may affect some website functionality.",
        "Where required, we will request consent before using non-essential cookies or tracking technologies.",
      ],
    },
    {
      id: "third-party-services",
      sectionNumber: "06",
      title: "Third-Party Services",
      content: [
        "We may use trusted third-party service providers to operate, maintain, and improve our website and business operations.",
        "These may include:",
      ],
      bulletPoints: [
        "Website Hosting: Hostinger may provide hosting infrastructure for our website.",
        "DNS and Website Security: Cloudflare may process technical information to manage DNS, security, and website traffic.",
        "Business Email: Zoho Mail is used for business email communication.",
        "Transactional Email: Resend may be used to securely deliver project inquiry notifications and automated email confirmations.",
        "Website Analytics: Analytics services may be used to understand website performance and visitor interactions, where configured.",
      ],
      trailingContent: [
        "These providers may process relevant information according to their own privacy policies and service agreements. We do not authorise them to use your personal information for unrelated purposes.",
      ],
    },
    {
      id: "sharing-of-personal-information",
      sectionNumber: "07",
      title: "Sharing of Personal Information",
      content: [
        "We do not sell, rent, or trade your personal information.",
        "We may share relevant information only when necessary:",
      ],
      bulletPoints: [
        "With trusted service providers who support our website and business operations.",
        "When required by applicable law, legal proceedings, or lawful government requests.",
        "To protect our rights, property, security, or the safety of others.",
        "With your permission or at your direction.",
      ],
      trailingContent: [
        "We aim to share only the information necessary for the relevant purpose.",
      ],
    },
    {
      id: "data-storage-and-security",
      sectionNumber: "08",
      title: "Data Storage and Security",
      content: [
        "We take reasonable technical and organisational measures to protect personal information against unauthorised access, disclosure, alteration, loss, or misuse.",
        "These measures may include:",
      ],
      bulletPoints: [
        "Secure website connections using HTTPS.",
        "Restricted access to administrative systems.",
        "Secure handling of application credentials.",
        "Appropriate hosting and infrastructure security.",
        "Limiting access to personal information to authorised individuals.",
      ],
      trailingContent: [
        "However, no method of internet transmission or electronic storage is completely secure. We cannot guarantee absolute security.",
      ],
    },
    {
      id: "data-retention",
      sectionNumber: "09",
      title: "Data Retention",
      content: [
        "We retain personal information only for as long as reasonably necessary to fulfil the purposes described in this policy.",
        "For example:",
      ],
      bulletPoints: [
        "Project inquiries may be retained while we communicate about a potential project.",
        "Client-related information may be retained for the duration of a business relationship and any necessary legal or administrative period.",
        "Technical and security logs may be retained for operational and security purposes.",
      ],
      trailingContent: [
        "When information is no longer required, we will take reasonable steps to securely delete or anonymise it, subject to applicable legal obligations.",
      ],
    },
    {
      id: "your-privacy-rights",
      sectionNumber: "10",
      title: "Your Privacy Rights",
      content: [
        "Depending on applicable law, you may have rights relating to your personal information, including:",
      ],
      bulletPoints: [
        "Requesting access to personal information we hold about you.",
        "Requesting correction of inaccurate or incomplete information.",
        "Requesting deletion of personal information where applicable.",
        "Raising concerns about how your information is collected or used.",
        "Withdrawing consent where processing is based on consent.",
        "Objecting to certain types of processing where applicable.",
      ],
      trailingContent: [
        "To make a privacy-related request, contact us using the details provided below.",
        "We may need to verify your identity before responding to certain requests.",
      ],
    },
    {
      id: "international-data-processing",
      sectionNumber: "11",
      title: "International Data Processing",
      content: [
        "Some of our third-party service providers may process or store information on servers located outside Sri Lanka.",
        "Where this occurs, information may be subject to the laws and regulations of the relevant jurisdictions.",
        "We take reasonable steps to use service providers that maintain appropriate security and data protection measures.",
      ],
    },
    {
      id: "childrens-privacy",
      sectionNumber: "12",
      title: "Children's Privacy",
      content: [
        "Our website and services are intended for businesses, organisations, and individuals seeking professional design services.",
        "We do not knowingly collect personal information from children for purposes unrelated to our services.",
        "If you believe a child has provided personal information to us, please contact us so we can review the matter and take appropriate action.",
      ],
    },
    {
      id: "external-links",
      sectionNumber: "13",
      title: "External Links",
      content: [
        "Our website may contain links to third-party websites, platforms, or services.",
        "We are not responsible for the privacy practices, content, or security of external websites. We encourage visitors to review the privacy policies of those websites before sharing personal information.",
      ],
    },
    {
      id: "changes-to-this-privacy-policy",
      sectionNumber: "14",
      title: "Changes to This Privacy Policy",
      content: [
        "We may update this Privacy Policy from time to time to reflect changes in our services, website functionality, third-party providers, or applicable legal requirements.",
        'Any updates will be published on this page with a revised "Last Updated" date.',
        "We encourage visitors to review this page periodically.",
      ],
    },
    {
      id: "contact",
      sectionNumber: "15",
      title: "Contact Us",
      content: [
        "If you have questions, concerns, or requests relating to this Privacy Policy or the way we handle personal information, please contact us.",
        "Color Vision\nEmail: info@colorvision.lk\nPhone: +94 76 142 8445\nWebsite: https://colorvision.lk",
        "We will make reasonable efforts to review and respond to privacy-related inquiries.",
        "Your privacy matters to us. We are committed to handling your information responsibly and transparently.",
      ],
    },
  ],
};
