import { Link as RouterLink, type LinkProps } from "react-router";
import { useLanguage } from "./LanguageContext";
import { hrefOn } from "./site";
import { useSite } from "./SiteContext";

type Props = Omit<LinkProps, "to"> & { to: string };

/** A link inside the site. Write the Dutch address; it keeps the language. */
export function Link({ to, ...props }: Props) {
  return <RouterLink to={hrefOn(useSite(), useLanguage(), to)} {...props} />;
}
