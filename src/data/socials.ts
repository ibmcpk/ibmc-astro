/**
 * Social links, edited in Pages CMS (Settings → Social links) and read by the
 * footer, the home page and anywhere else that shows them.
 *
 * This file is content, not code: `scripts/check.mjs` verifies every network
 * name has an icon and every URL is well formed before the site can build.
 */
import socialIcons from "@assets/socialIcons";

export type SocialName = keyof typeof socialIcons;

export interface Social {
  name: SocialName;
  href: string;
  /** Shown to screen readers and as the tooltip. Leave empty to generate one. */
  linkTitle?: string;
  /** Off keeps the link in this file but hides it on the site. */
  active?: boolean;
}

export interface Socials {
  socials: Social[];
}

const data: Socials = {
  socials: [
    {
      name: "Instagram",
      href: "https://instagram.com/ibmc.pk",
      active: true,
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/rashid-khalid-b212ba113/",
      active: true,
    },
    {
      name: "YouTube",
      href: "https://www.youtube.com/@IBMCpk",
      active: true,
    },
    {
      name: "WhatsApp",
      href: "https://wa.me/923399999050",
      active: true,
    },
    {
      name: "Mail",
      href: "mailto:ibmc.pk@gmail.com",
      active: false,
    },
  ],
};

/** The links to show, with a description filled in when none was written. */
export const SOCIAL_LINKS = data.socials
  .filter(social => social.active !== false)
  .map(social => ({
    ...social,
    linkTitle: social.linkTitle?.trim() || `IB Math Center on ${social.name}`,
  }));

export default data;
