import Link from "next/link";
import { site } from "@/content/site";
import { ExternalLink } from "@/components/ui/external-link";
import { Container } from "./container";

const linkClass = "transition-colors duration-300 hover:text-muted";

export function Nav() {
  return (
    <header>
      <Container className="flex h-16 items-center justify-between text-[15px] md:h-20">
        <Link
          href="/"
          className={`font-serif text-[22px] leading-none tracking-[-0.015em] [font-variation-settings:'SOFT'_50,'opsz'_72] md:text-[26px] ${linkClass}`}
        >
          {site.name}
        </Link>
        <nav aria-label="Primary">
          <ul className="flex items-center gap-6 md:gap-10">
            <li>
              <Link href="/#work" className={linkClass}>
                Work
              </Link>
            </li>
            <li>
              <Link href="/about" className={linkClass}>
                About
              </Link>
            </li>
            <li>
              <ExternalLink href={site.resume}>Résumé</ExternalLink>
            </li>
          </ul>
        </nav>
      </Container>
    </header>
  );
}
