import type { Site } from "./types";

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

/* Social links live in src/data/socials.ts so they can be edited in Pages CMS.
   Import SOCIAL_LINKS from "@data/socials" rather than defining them here. */
