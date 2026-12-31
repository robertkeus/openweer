import { Link as RouterLink, type LinkProps } from "react-router";
import { useLanguage } from "./LanguageContext";
import { localePath } from "./paths";

type Props = Omit<LinkProps, "to"> & { to: string };

/** A link inside the site. Write the Dutch address; it keeps the language. */
export function Link({ to, ...props }: Props) {
  return <RouterLink to={localePath(useLanguage(), to)} {...props} />;
}
