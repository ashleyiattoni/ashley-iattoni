import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { existsSync } from "node:fs";
import path from "node:path";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/site/container";
import { ExternalLink } from "@/components/ui/external-link";
import { pageMetadata, site } from "@/content/site";
import { Reveal } from "@/components/ui/reveal";

export const metadata: Metadata = pageMetadata("About", "Ashley Iattoni studies Cognitive Science and Data Science at UC Berkeley and designs products grounded in how people think and behave.");

// Drop a portrait at public/images/about/portrait.jpg (4:5) and it appears automatically.
const PORTRAIT = "/images/about/portrait.jpg";
const hasPortrait = existsSync(path.join(process.cwd(), "public", PORTRAIT));

type Role = { org: string; desc: string; role: string; dates: string; href?: string };

const design: Role[] = [
  { org: "ChessBlitz", desc: "Chess learning app for K–8 students", role: "Lead Product Designer", dates: "Sept 2025 – Present", href: "/work/chessblitz" },
  { org: "Open Project", desc: "UC Berkeley technology & product development club", role: "Vice President of Design", dates: "Jan 2025 – Present", href: "/work/open-project" },
  { org: "Bears Wellness Assistant", desc: "Mental-wellness assistant for CalCentral", role: "Product Designer & Developer", dates: "Sep – Dec 2025", href: "/work/bears-wellness" },
  { org: "NumisToken", desc: "Marketplace for tokenized physical coins", role: "Marketing & UX Research Intern", dates: "Oct 2024 – Apr 2025" },
];

const other: Role[] = [
  { org: "CloudTCP", desc: "AI-powered traffic control plan design", role: "Project Manager", dates: "Jul 2026 – Present" },
  { org: "ICE Safety Solutions", desc: "Immersive workplace safety training", role: "Business Development Intern", dates: "Jun 2026 – Present" },
  { org: "AmigoAI", desc: "AI-powered SAT prep (SkyDeck startup)", role: "Digital Content & Brand Strategy Intern", dates: "Dec 2024 – Aug 2025" },
];

function Roles({ title, items }: { title: string; items: Role[] }) {
  return (
    <div>
      <h2 className="meta border-b border-fg pb-3">{title}</h2>
      <ul>
        {items.map((r) => {
          const body = (
            <div className="grid gap-1 py-5 md:grid-cols-12 md:gap-6">
              <div className="md:col-span-5">
                <p className="flex items-center gap-1.5 text-[17px] font-medium">
                  {r.org}
                  {r.href && (
                    <ArrowUpRight aria-hidden strokeWidth={1.5} className="size-4 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                  )}
                </p>
                <p className="text-[14px] text-muted">{r.desc}</p>
              </div>
              <p className="text-[15px] md:col-span-4">{r.role}</p>
              <p className="meta md:col-span-3 md:text-right">{r.dates}</p>
            </div>
          );
          return (
            <li key={r.org} className="border-b border-line">
              {r.href ? (
                <Link href={r.href} className="group block transition-colors hover:bg-fg/[0.02]" aria-label={`${r.org} case study`}>
                  {body}
                </Link>
              ) : (
                body
              )}
            </li>
          );
        })}
      </ul>
    </div>
  );
}

export default function About() {
  return (
    <Container className="pb-12 pt-[12svh]">
      <p className="meta">About</p>
      <div className="mt-6 grid gap-12 lg:grid-cols-12 lg:gap-8">
        <div className={hasPortrait ? "lg:col-span-7" : "lg:col-span-9"}>
          <h1 className="text-[clamp(36px,5vw,72px)] font-medium leading-[1.02] tracking-[-0.035em]">
            I design products grounded in how people actually think and behave.
          </h1>
          <div className="mt-10 max-w-[62ch] space-y-5 text-[18px] leading-[1.6] text-fg/80">
            <p>
              I’m Ashley, a student at UC Berkeley studying <strong className="font-medium text-fg">Cognitive Science</strong>{" "}
              and <strong className="font-medium text-fg">Data Science</strong>, with a Certificate in Design Innovation.
            </p>
            <p>
              Right now I lead design for ChessBlitz, a chess learning app for kids. I’m also VP of Design at Open Project,
              where I look after the club’s branding and mentor a committee of designers. Most of my projects mix research,
              product design and brand, and those are the ones I enjoy most.
            </p>
            <p>
              Outside of design, you’ll find me playing volleyball, taking photos, hiking, or at the table with the Berkeley
              Poker Club.
            </p>
          </div>
          <div className="mt-10 flex flex-wrap gap-x-8 gap-y-3 text-[15px]">
            <a href={`mailto:${site.email}`} className="border-b border-fg pb-0.5 hover:text-muted">
              {site.email}
            </a>
            <ExternalLink href={site.linkedin} className="border-b border-fg pb-0.5 hover:text-muted">
              LinkedIn
            </ExternalLink>
            <ExternalLink href={site.resume} className="border-b border-fg pb-0.5 hover:text-muted">
              Résumé
            </ExternalLink>
          </div>
        </div>
        {hasPortrait && (
          <div className="lg:col-span-4 lg:col-start-9">
            <Image src={PORTRAIT} width={1200} height={1500} alt="Ashley Iattoni" sizes="(min-width: 1024px) 30vw, 100vw" className="aspect-[4/5] w-full rounded-media object-cover" preload />
          </div>
        )}
      </div>

      <div className="mt-28 space-y-20 md:mt-40">
        <Reveal>
          <Roles title="Design experience" items={design} />
        </Reveal>
        <Reveal>
          <Roles title="Other experience" items={other} />
        </Reveal>

        <div className="grid gap-16 md:grid-cols-2 md:gap-8">
          <div>
            <h2 className="meta border-b border-fg pb-3">Education</h2>
            <div className="py-5">
              <p className="text-[17px] font-medium">University of California, Berkeley</p>
              <p className="mt-1 text-[15px]">B.A. Cognitive Science · B.A. Data Science</p>
              <p className="text-[15px]">Certificate in Design Innovation</p>
              <p className="meta mt-2">Expected May 2028</p>
              <p className="mt-5 text-[14px] leading-relaxed text-muted">
                Coursework: Discovering Design, Visual Communication & Sketching, Innovation & Design Thinking in Business,
                Computational Models of Cognition, Human Contexts & Ethics of Data, Principles & Techniques of Data Science.
              </p>
            </div>
          </div>
          <div>
            <h2 className="meta border-b border-fg pb-3">Skills</h2>
            <dl className="space-y-5 py-5 text-[15px] leading-relaxed">
              <div>
                <dt className="font-medium">Design</dt>
                <dd className="text-fg/75">
                  Figma, Framer, Miro, Adobe Creative Suite · wireframing, prototyping, user research, usability testing, A/B
                  testing
                </dd>
              </div>
              <div>
                <dt className="font-medium">Technical</dt>
                <dd className="text-fg/75">Python, SQL, HTML/CSS, JavaScript, React, Java, Git</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </Container>
  );
}
