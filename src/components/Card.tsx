import { slugifyStr } from "@utils/slugify";
import Datetime from "./Datetime";

export type CardFrontmatter = {
  title: string;
  description: string;
  pubDatetime: string | Date;
  modDatetime?: string | Date | null;
};

export interface Props {
  href?: string;
  frontmatter: CardFrontmatter;
  secHeading?: boolean;
}

export default function Card({ href, frontmatter, secHeading = true }: Props) {
  const { title, pubDatetime, modDatetime, description } = frontmatter;

  const headerProps = {
    style: { viewTransitionName: slugifyStr(title) },
    className:
      "font-serif text-[1.25rem] font-bold leading-[1.3] tracking-[-0.012em] sm:text-[1.35rem]",
  };

  return (
    <li className="my-7">
      <a
        href={href}
        className="group inline-block text-skin-heading underline-offset-4 hover:underline hover:decoration-solid focus-visible:no-underline"
      >
        {secHeading ? (
          <h2 {...headerProps}>{title}</h2>
        ) : (
          <h3 {...headerProps}>{title}</h3>
        )}
      </a>
      <Datetime pubDatetime={pubDatetime} modDatetime={modDatetime} />
      <p className="mt-1 leading-relaxed text-skin-base/85">{description}</p>
    </li>
  );
}
