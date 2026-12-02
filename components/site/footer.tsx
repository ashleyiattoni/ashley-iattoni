import { site } from "@/content/site";
import { ExternalLink } from "@/components/ui/external-link";
import { Container } from "./container";

export function Footer() {
  return (
    <footer className="mt-32 border-t border-line md:mt-48">
      <Container className="pb-10 pt-20 md:pb-12 md:pt-28">
        <p className="meta">Say hello</p>
        <a
          href={`mailto:${site.email}`}
          className="mt-5 inline-block text-[clamp(32px,6vw,96px)] font-medium leading-[1] tracking-[-0.04em] transition-colors duration-300 hover:text-muted"
        >
          {site.email}
        </a>

        <div className="mt-20 flex flex-col gap-6 border-t border-line pt-6 text-[15px] md:mt-28 md:flex-row md:items-center md:justify-between">
          <ul className="flex gap-8">
            <li>
              <ExternalLink href={site.linkedin}>LinkedIn</ExternalLink>
            </li>
            <li>
              <ExternalLink href={site.resume}>Résumé</ExternalLink>
            </li>
          </ul>
          <p className="text-muted">© 2026 {site.name}</p>
        </div>
      </Container>
    </footer>
  );
}
