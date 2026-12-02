import type { Metadata } from "next";
import { pageMetadata } from "@/content/site";
import type { ReactNode } from "react";
import { CaseHero } from "@/components/case/case-hero";
import { CaseLayout } from "@/components/case/case-layout";
import { Lead, Prose, Section } from "@/components/case/section";
import { Statement } from "@/components/case/statement";
import { Caption, Figure } from "@/components/case/figure";
import { LoopVideo } from "@/components/case/loop-video";
import { NextProject, ScreenGallery, Swatches } from "@/components/case/blocks";
import { getProject } from "@/content/projects";

export const metadata: Metadata = pageMetadata("Open Project Branding (2026)", "Case study: the Spring and Fall 2026 visual identity for Open Project, UC Berkeley's student-run technology and product development club: logo color, mascots, stickers, flyers, social and merch.");

const IMG = "/images/open-project";
const FA = `${IMG}/figma/fa26`;
const SP = `${IMG}/figma/sp26`;
const NAVY = "#020718";
const HALF = "(min-width: 768px) 37vw, 100vw";

const toc = [
  { id: "overview", title: "Overview" },
  { id: "role", title: "My role" },
  { id: "fall-2026", title: "Fall 2026" },
  { id: "spring-2026", title: "Spring 2026" },
  { id: "outcome", title: "Outcome" },
];
const n = (id: string) => String(toc.findIndex((t) => t.id === id) + 1).padStart(2, "0");

/** A labeled block inside a semester chapter (Logo, Characters, Flyers…). */
function Part({ label, title, children }: { label: string; title: string; children: ReactNode }) {
  return (
    <div className="space-y-8 border-t border-line pt-6">
      <div>
        <p className="meta">{label}</p>
        <h3 className="mt-2 text-[clamp(22px,2.2vw,28px)] font-medium tracking-[-0.02em]">{title}</h3>
      </div>
      {children}
    </div>
  );
}

const post = (src: string, alt: string, label: string) => ({ src, width: 1080, height: 1350, alt, label });

export default function OpenProjectCaseStudy() {
  return (
    <>
      <CaseHero
        index="05"
        title="Open Project Branding (2026)"
        subtitle="The look and feel of a Berkeley student tech club."
        intro={
          <p>
            Open Project is UC Berkeley’s student-run technology and product development club. As VP of Design, I own its
            visual identity. In 2026 each semester got its own campaign, with new logo colors, characters, stickers,
            flyers, social posts and merch, all built around the same mark.
          </p>
        }
        media={
          <LoopVideo
            src="/videos/open-project/preview-brand-system.mp4"
            poster={`${IMG}/cover-flyer-fall-2026.jpg`}
            width={1680}
            height={720}
            label="Open Project brand system: the Fall 2026 flyer, the logo, Instagram posts and stickers."
          />
        }
        meta={[
          { label: "Role", value: "VP of Design" },
          { label: "Timeline", value: "Spring & Fall 2026 (VP since Jan 2025)" },
          { label: "Organization", value: "Open Project, UC Berkeley" },
          { label: "Team", value: "10-member design & marketing committee" },
          { label: "Scope", value: "Logo color, mascots, stickers, flyers, social, merch" },
          { label: "Tools", value: "Figma" },
        ]}
      />

      <CaseLayout toc={toc}>
        <Section id="overview" index={n("overview")} title="Overview">
          <div className="space-y-10">
            <Statement label="Challenge">
              A student club shows up in dozens of small places: flyers, posts, stickers, shirts. Different people make them,
              usually on a deadline. Without shared rules, each piece drifts a little, and the club stops looking like one
              community.
            </Statement>
            <Statement label="How might we" emphasis>
              How might we give Open Project a look people recognize everywhere it shows up, and keep it as fun as the people
              in the club?
            </Statement>
          </div>
        </Section>

        <Section id="role" index={n("role")} title="My role">
          <Prose>
            <p>
              As <strong>VP of Design</strong>, I own Open Project’s visual identity and am responsible for all branding and
              recruitment materials. I lead a <strong>10-member design and marketing committee</strong>, facilitate design
              workshops and mentor designers. Open Project’s “P” mark existed before me; I redesigned its color each
              semester and <strong>designed all of the mascots</strong>. Our social media posts were a collaboration between
              me and the <strong>VP of Marketing</strong>.
            </p>
          </Prose>
        </Section>

        {/* ───────────────────────────── Fall 2026 ───────────────────────────── */}
        <Section id="fall-2026" index={n("fall-2026")} title="Fall 2026">
          <div className="space-y-20">
            <Lead>
              For Fall 2026 I decided to build on the identity instead of starting over. I added a pixel-art wordmark, a new
              cast of 8-bit space mascots and a bolder five-color palette, all around the same “P”.
            </Lead>
            <Figure
              src={`${FA}/brand-board.png`}
              width={2400}
              height={1237}
              alt="Fall 2026 brand board on navy: the pixel-art Open Project wordmark, the gradient OP logo, four pixel mascots, a five-color palette and sticker designs."
              caption="Fall 2026 brand board."
              zoomable
            />

            <Part label="Fall 2026 · 01" title="Logo & wordmark">
              <ScreenGallery
                backdrop={NAVY}
                columns={6}
                zoomable
                screens={[1, 2, 3, 4, 5].map((i) => ({
                  src: `${FA}/logo-exploration-${i}.png`,
                  width: 900,
                  height: 884,
                  alt: `Fall 2026 logo color exploration ${i}.`,
                  label: i === 2 ? `0${i} · chosen` : `0${i}`,
                }))}
              />
              <Prose>
                <p>
                  This time I tried warmer, more saturated colors than in Spring and landed on a purple-to-teal circle, a
                  yellow-to-green stem and a pink-to-orange arc. I also set the name in a new{" "}
                  <strong>pixel-art wordmark</strong>, trying different cases, weights and pixel details before pairing it
                  with the mark.
                </p>
              </Prose>
              <Figure
                src={`${FA}/wordmark-explorations.png`}
                width={2400}
                height={985}
                alt="Pixel-art wordmark explorations: Open Project in mixed and upper case with pixel-drawn O and P, and two lockups pairing the gradient mark with OPEN PROJECT."
                caption="Wordmark explorations and lockups."
                zoomable
              />
              <Swatches
                colors={[
                  { name: "Star yellow", hex: "#F9D85D" },
                  { name: "Rocket orange", hex: "#EC5B29" },
                  { name: "Mint", hex: "#68E2C3" },
                  { name: "Violet", hex: "#5D1DE6" },
                ]}
              />
              <Caption>Plus Pink #EB50A1, on Night navy #020718. Sampled from the Fall 2026 brand board.</Caption>
            </Part>

            <Part label="Fall 2026 · 02" title="Characters & stickers">
              <Prose>
                <p>
                  I redrew the mascot family as 8-bit space characters: a star, a rocket, an astronaut and a square waving a
                  flag. I wanted recruitment to feel like an invitation to go on an adventure. Then I grouped them into
                  die-cut stickers.
                </p>
              </Prose>
              <div className="grid items-start gap-6 md:grid-cols-2">
                <Figure src={`${FA}/mascots.png`} width={620} height={620} alt="Fall 2026 pixel mascots: a smiling star, a rocket, an astronaut and a purple square waving a flag." caption="Pixel mascots." zoomable sizes={HALF} />
                <Figure src={`${FA}/stickers.png`} width={1060} height={1040} alt="Fall 2026 die-cut sticker designs grouping the pixel mascots, plus a gradient logo sticker." caption="Sticker designs." zoomable sizes={HALF} />
              </div>
            </Part>

            <Part label="Fall 2026 · 03" title="Flyers">
              <Figure
                src={`${IMG}/flyer-front-fall-2026.png`}
                width={2400}
                height={1600}
                alt="Fall 2026 recruitment flyer front with the pixel-art Open Project wordmark and mascots on a starry navy sky."
                caption="Front."
                zoomable
              />
              <Figure
                src={`${FA}/flyer-back.png`}
                width={2400}
                height={1600}
                alt="Fall 2026 flyer back: a pixel-lettered Recruitment Timeline across a starry sky, from application opening to welcome night."
                caption="Back: the recruitment timeline."
                zoomable
              />
            </Part>

            <Part label="Fall 2026 · 04" title="Social">
              <Prose>
                <p>
                  The recruitment series takes a new student from “what is this?” to “I’m applying.” It covers an intro,
                  what Open Project is, the timeline, coffee chats and info sessions. Member introductions come after.
                </p>
              </Prose>
              <ScreenGallery
                backdrop={NAVY}
                columns={4}
                zoomable
                screens={[
                  post(`${FA}/ig-1-intro.png`, "Fall 2026 Instagram post: Open Project intro with the pixel wordmark and mascots.", "Intro"),
                  post(`${FA}/ig-2-what-is-op.png`, "Fall 2026 Instagram post: What is Open Project, with projects and community.", "What is Open Project"),
                  post(`${FA}/ig-3-timeline.png`, "Fall 2026 Instagram post: recruitment timeline.", "Recruitment timeline"),
                  post(`${FA}/ig-4-coffee-chats.png`, "Fall 2026 Instagram post: coffee chats now live, with the rocket mascot.", "Coffee chats"),
                  post(`${FA}/ig-5-info-sessions.png`, "Fall 2026 Instagram post: info session timeline with the astronaut mascot.", "Info sessions"),
                  post(`${FA}/ig-exec-cover.png`, "Fall 2026 Instagram post: Meet the Executives, with a group photo of the board.", "Meet the executives"),
                  post(`${FA}/ig-pm-cover.png`, "Fall 2026 Instagram post: Meet the Project Managers, with a group photo.", "Meet the project managers"),
                ]}
              />
              <Caption>Social posts co-created with Open Project’s VP of Marketing.</Caption>
            </Part>

            <Part label="Fall 2026 · 05" title="Merch">
              <div className="grid items-start gap-10 md:grid-cols-9 md:gap-8">
                <Prose className="md:col-span-4">
                  <p>
                    Fall merch leans into the space theme: a quarter-zip with a doodled open door full of mascots, a bear
                    keychain, sticker packs, and hoodies with a circular “Open Project ✱” lockup, a pixel-face back print and
                    a sleeve wordmark in English or Japanese.
                  </p>
                </Prose>
                <Figure
                  className="md:col-span-5"
                  src={`${FA}/merch.png`}
                  width={1533}
                  height={2010}
                  alt="Fall 2026 merch designs on mockups: navy quarter-zips, a bear keychain in an Open Project tee, sticker packs, a star lockup, and black hoodies with circular lockups, a pixel face and sleeve text."
                  caption="Fall 2026 merch designs, shown on product mockups."
                  zoomable
                  sizes="(min-width: 768px) 42vw, 100vw"
                />
              </div>
            </Part>
          </div>
        </Section>

        {/* ──────────────────────────── Spring 2026 ──────────────────────────── */}
        <Section id="spring-2026" index={n("spring-2026")} title="Spring 2026">
          <div className="space-y-20">
            <Lead>
              Spring 2026 set the foundation: a refreshed mark on dark navy, a family of friendly shape characters and soft,
              glowing gradients.
            </Lead>

            <Part label="Spring 2026 · 01" title="Logo color">
              <ScreenGallery
                backdrop={NAVY}
                columns={6}
                zoomable
                screens={[1, 2, 3, 4, 5, 6].map((i) => ({
                  src: `${SP}/logo-exploration-${i}.png`,
                  width: 900,
                  height: 884,
                  alt: `Spring 2026 logo color exploration ${i}.`,
                  label: `0${i}`,
                }))}
              />
              <div className="grid items-center gap-10 md:grid-cols-9 md:gap-8">
                <Figure
                  className="md:col-span-4"
                  src={`${IMG}/final-logo.png`}
                  width={2000}
                  height={1964}
                  alt="Final Spring 2026 Open Project logo: a periwinkle-to-blue circle, a green stem and a yellow-orange arc on dark navy."
                  caption="Spring 2026 final logo."
                  sizes="(min-width: 768px) 33vw, 100vw"
                />
                <Prose className="md:col-span-5">
                  <p>
                    I kept the existing shape and tried out color combinations until I landed on soft gradients: periwinkle
                    and sky blue for the circle, green to teal for the stem and a warm yellow-to-orange arc. On dark navy the
                    gradients glow, and that look carried into every flyer and post.
                  </p>
                </Prose>
              </div>
            </Part>

            <Part label="Spring 2026 · 02" title="Characters & stickers">
              <Prose>
                <p>
                  I designed a family of mascots out of simple shapes: a square holding a wrench, a triangle, a circle and a
                  star with a lightbulb idea. Putting them on everything makes each piece feel like part of the same world.
                </p>
              </Prose>
              <div className="grid items-start gap-6 md:grid-cols-2">
                <Figure src={`${SP}/elements.png`} width={1488} height={2000} alt="Spring 2026 brand elements: the wordmark above four shape mascots: a pink-purple square holding a wrench, a green triangle, a blue circle and a yellow star." caption="Brand elements and mascots." zoomable sizes={HALF} />
                <Figure src={`${IMG}/stickers-sp26.png`} width={1993} height={2000} alt="Spring 2026 sticker sheet: the logo, the Open Project wordmark and mascots stacked in groups." caption="Sticker sheet." zoomable sizes={HALF} />
              </div>
            </Part>

            <Part label="Spring 2026 · 03" title="Flyers">
              <Figure
                src={`${IMG}/flyer-front-sp26.png`}
                width={2400}
                height={1600}
                alt="Spring 2026 recruitment flyer: 'Open Project, Apply Now!' surrounded by the four shape mascots on a dark gradient, with Instagram and website links."
                caption="Front."
                zoomable
              />
              <Figure
                src={`${SP}/flyer-back.png`}
                width={2400}
                height={1600}
                alt="Spring 2026 flyer back: recruitment timeline from applications opening on Jan 21 to welcome night on Feb 3."
                caption="Back: the recruitment timeline."
                zoomable
              />
            </Part>

            <Part label="Spring 2026 · 04" title="Social">
              <ScreenGallery
                backdrop={NAVY}
                columns={4}
                zoomable
                screens={[
                  post(`${IMG}/ig-what-is-open-project.png`, "Spring 2026 Instagram post: What is Open Project, with sections on projects and community.", "What is Open Project"),
                  post(`${IMG}/ig-recruitment-timeline.png`, "Spring 2026 Instagram post: recruitment timeline from applications opening to welcome night.", "Recruitment timeline"),
                  post(`${IMG}/ig-info-session-1.png`, "Spring 2026 Instagram post: info session timeline with dates and rooms.", "Info sessions"),
                  post(`${SP}/ig-exec-intro.png`, "Spring 2026 Instagram post: Meet the Executives, with a group photo of the executive board.", "Meet the executives"),
                ]}
              />
              <Caption>Social posts co-created with Open Project’s VP of Marketing.</Caption>
            </Part>

            <Part label="Spring 2026 · 05" title="Merch">
              <div className="grid items-start gap-10 md:grid-cols-9 md:gap-8">
                <Prose className="md:col-span-4">
                  <p>
                    Spring merch keeps the front simple, with just a small wordmark. The back gets the gradient mark and
                    “Experience For All,” on tees, quarter-zips and totes.
                  </p>
                </Prose>
                <Figure
                  className="md:col-span-5"
                  src={`${SP}/merch.png`}
                  width={1315}
                  height={2400}
                  alt="Spring 2026 merch mockups: black tee, black and navy quarter-zips and two totes, each with a small wordmark on the front and the gradient logo on the back."
                  caption="Spring 2026 merch designs, shown on product mockups."
                  zoomable
                  sizes="(min-width: 768px) 42vw, 100vw"
                />
              </div>
            </Part>
          </div>
        </Section>

        <Section id="outcome" index={n("outcome")} title="Outcome">
          <div className="grid items-end gap-10 md:grid-cols-9 md:gap-8">
            <div className="md:col-span-4">
              <p className="text-[clamp(64px,9vw,128px)] font-medium leading-none tracking-[-0.05em]">+25%</p>
              <p className="meta mt-4">Applications</p>
            </div>
            <Prose className="md:col-span-5">
              <p>
                Applications to Open Project went up 25% with the 2026 recruitment campaigns. The club also has a shared set
                of pieces now (the mark, the mascots and the palette) that the committee can keep building on.
              </p>
            </Prose>
          </div>
        </Section>
      </CaseLayout>

      <NextProject project={getProject("chessblitz")!} />
    </>
  );
}
