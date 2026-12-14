"use client";

import { Check, Copy } from "lucide-react";
import { site } from "@/content/site";
import { useCopy } from "@/lib/use-copy";
import { ExternalLink } from "@/components/ui/external-link";
import { Container } from "./container";
import { FooterGame } from "./footer-game";

/** Quiet one-line footer: the email blends into the page, with a copy button for people who don't use mail links. */
export function Footer() {
  const { copied, copy: copyText } = useCopy();
  const copy = () => copyText(site.email);

  return (
    <footer className="mt-28 md:mt-40">
      <Container>
        <FooterGame />
      </Container>
      <Container className="flex flex-col gap-4 pb-8 pt-6 text-[14px] text-muted md:flex-row md:items-center md:justify-between md:pb-10">
        <div className="flex items-center gap-2">
          <a href={`mailto:${site.email}`} className="link-accent">
            {site.email}
          </a>
          <span className="relative">
            <button
              type="button"
              onClick={copy}
              aria-label="Copy email address"
              className="grid size-7 place-items-center rounded-full transition-colors duration-300 hover:bg-fg/5 hover:text-accent-ink"
            >
              {copied ? <Check aria-hidden className="size-3.5" /> : <Copy aria-hidden className="size-3.5" strokeWidth={1.5} />}
            </button>
            <span
              aria-hidden
              className={`pointer-events-none absolute bottom-full left-1/2 mb-1.5 -translate-x-1/2 whitespace-nowrap rounded-full bg-fg px-2.5 py-1 text-[12px] text-bg transition-[opacity,translate] duration-300 ${
                copied ? "translate-y-0 opacity-100" : "translate-y-1 opacity-0"
              }`}
            >
              Copied
            </span>
          </span>
          <span role="status" className="sr-only">
            {copied ? "Email address copied" : ""}
          </span>
        </div>
        <div className="flex items-center gap-6">
          <ExternalLink href={site.linkedin} className="link-accent">
            LinkedIn
          </ExternalLink>
          <ExternalLink href={site.resume} className="link-accent">
            Résumé
          </ExternalLink>
          <span>© 2026 {site.name}</span>
        </div>
      </Container>
    </footer>
  );
}
