import type { Site, SocialObjects } from "./types";

export const SITE: Site = {
  website: "https://ibmc.pk/",
  author: "IBMC",
  desc: "IB Math Center Lahore: tuition for IB MYP and DP maths, A Level sciences and digital SAT, with a free subject resource bank of formula booklets, syllabus guides and notes.",
  title: "IB Math Center",
  ogImage: "og_ibmcpk.jpg",
  lightAndDarkMode: true,
  postPerPage: 7,
  scheduledPostMargin: 15 * 60 * 1000, // 15 minutes
};

export const LOCALE = {
  lang: "en", // html lang code. Set this empty and default will be "en"
  langTag: ["en-GB"], // BCP 47 Language Tags. Set this empty [] to use the environment default
} as const;

/** External forms. Both open in a new tab from the Join page. */
export const LINKS = {
  demoForm: "https://tally.so/r/mO6JBK",
  registerForm: "https://tally.so/r/n0vQgZ",
} as const;

export const LOGO_IMAGE = {
  enable: false,
  svg: true,
  width: 216,
  height: 46,
};

export const SOCIALS: SocialObjects = [
  {
    name: "Instagram",
    href: "https://instagram.com/ibmc.pk",
    linkTitle: `${SITE.title} on Instagram`,
    active: true,
  },
  {
    name: "LinkedIn",
    href: "https://www.linkedin.com/in/rashid-khalid-b212ba113/",
    linkTitle: `${SITE.title} on LinkedIn`,
    active: true,
  },
  {
    name: "YouTube",
    href: "https://www.youtube.com/@IBMCpk",
    linkTitle: `${SITE.title} on YouTube`,
    active: true,
  },
  {
    name: "WhatsApp",
    href: "https://wa.me/923399999050",
    linkTitle: `${SITE.title} on WhatsApp`,
    active: true,
  },
  {
    name: "Mail",
    href: "mailto:ibmc.pk@gmail.com",
    linkTitle: `Send an email to ${SITE.title}`,
    active: false,
  },
];
