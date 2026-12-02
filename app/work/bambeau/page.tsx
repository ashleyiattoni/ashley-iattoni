import type { Metadata } from "next";
import { pageMetadata } from "@/content/site";
import { CaseHero } from "@/components/case/case-hero";
import { CaseLayout } from "@/components/case/case-layout";
import { Lead, Prose, Section, Subhead } from "@/components/case/section";
import { Statement } from "@/components/case/statement";
import { Caption, Figure } from "@/components/case/figure";
import { LoopVideo } from "@/components/case/loop-video";
import { DataTable, ItemGrid, NextProject, Swatches } from "@/components/case/blocks";
import { getProject } from "@/content/projects";

export const metadata: Metadata = pageMetadata("Bambeau", "Case study: a concept for a smart bamboo steamer with a non-stick base and built-in sensors, and an Art Nouveau brand identity to match.");

const IMG = "/images/bambeau";
const CREAM = "#F2E5CD";

const toc = [
  { id: "overview", title: "Overview" },
  { id: "role", title: "My role" },
  { id: "ideation", title: "Ideation" },
  { id: "concept", title: "Concept" },
  { id: "storyboard", title: "Storyboard" },
  { id: "brand", title: "Brand identity" },
  { id: "poster", title: "Final poster" },
  { id: "pitch", title: "Pitch" },
];
const n = (id: string) => String(toc.findIndex((t) => t.id === id) + 1).padStart(2, "0");

export default function BambeauCaseStudy() {
  return (
    <>
      <CaseHero
        index="04"
        title="Bambeau"
        subtitle="Tradition reimagined."
        intro={
          <p>
            Bambeau is a smart bamboo steamer that keeps bao from sticking and takes the guesswork out of steaming. I gave
            it an Art Nouveau brand to celebrate the craft of the traditional steamer. The name is a mix of{" "}
            <em>bamboo</em> and <em>Art Nouveau</em>.
          </p>
        }
        media={
          <LoopVideo
            src="/videos/bambeau/preview-sketch-to-poster.mp4"
            poster={`${IMG}/cover-logo.jpg`}
            width={1280}
            height={720}
            label="Bambeau from logo to poster: the logo, the pencil product sketch, the colored concept illustration and the final poster."
          />
        }
        meta={[
          { label: "Role", value: "Product & Visual Designer" },
          { label: "Timeline", value: "Jan – May 2025" },
          { label: "Course", value: "DES INV 10, UC Berkeley" },
          { label: "Team", value: "Abigail Lee, Crystal Widjaja, Eric Jin, Ashley Iattoni" },
          { label: "Focus", value: "Product concept, brand identity, visual communication" },
          { label: "Status", value: "Concept, never manufactured" },
        ]}
      />

      <CaseLayout toc={toc}>
        <Section id="overview" index={n("overview")} title="Overview">
          <div className="space-y-10">
            <Statement label="Problem">
              Steaming bao at home is a hassle. It sticks to the paper, or it comes out dry and overcooked, so after a long
              day it’s easier to microwave leftovers. Even at dim sum, a bite of bao can come with a bite of paper.
            </Statement>
            <Statement label="How might we" emphasis>
              How might we make perfectly steamed bao easy for anyone, while keeping the craft and beauty of the
              traditional bamboo steamer?
            </Statement>
            <Caption>
              Bambeau is a course concept. It was never manufactured or sold; it exists as sketches, illustrations, a
              poster and a pitch.
            </Caption>
          </div>
        </Section>

        <Section id="role" index={n("role")} title="My role">
          <Prose>
            <p>
              There were four of us, and we called ourselves <em>Patchwork Minds</em> because of the mix of cultural
              backgrounds we brought. We shared the research, storyboard and project website. I led the{" "}
              <strong>importance / difficulty matrix</strong> that narrowed our ideas, created the{" "}
              <strong>concept poster and illustration</strong>, designed the <strong>final promotional poster</strong>, and
              wrote and delivered an <strong>individual pitch</strong> for two audiences. I also drew the product sketch and
              designed the Bambeau logo.
            </p>
          </Prose>
        </Section>

        <Section id="ideation" index={n("ideation")} title="Ideation">
          <div className="space-y-14">
            <Lead>We started with eight ways to improve the bamboo steamer, then plotted them by importance and difficulty.</Lead>
            <ItemGrid
              columns={4}
              items={[
                { title: "Sustainable", body: "Organic bamboo with a biodegradable coating and packaging." },
                { title: "Non-stick bottom", body: "A natural, non-toxic surface, so you don’t need parchment paper." },
                { title: "Smart sensors", body: "Temperature and humidity monitoring synced to a mobile app." },
                { title: "Silicone-sealed lid", body: "A tight seal that keeps moisture and heat in." },
                { title: "Adjustable tiers", body: "Modular heights for different cooking needs." },
                { title: "Collapsible", body: "Folds down for easy storage." },
                { title: "Self-moisturizing", body: "A built-in reservoir that releases steam gradually." },
                { title: "Industrial", body: "A metal frame and stackable tiers for high-volume kitchens." },
              ]}
            />
            <div className="grid items-center gap-10 md:grid-cols-9 md:gap-8">
              <Figure
                className="md:col-span-5"
                src={`${IMG}/prioritization-matrix.jpg`}
                width={980}
                height={720}
                alt="Importance/difficulty matrix with the eight ideas plotted; smart bamboo steamer sits highest in importance and difficulty."
                caption="My importance / difficulty matrix."
                bordered
                zoomable
                sizes="(min-width: 768px) 42vw, 100vw"
              />
              <Prose className="md:col-span-4">
                <p>
                  The smart steamer scored highest on importance, and also on difficulty. Instead of picking just one idea,
                  we combined the strongest ones: <strong>smart sensing</strong>, a <strong>non-stick base</strong> and{" "}
                  <strong>sustainable bamboo</strong>.
                </p>
              </Prose>
            </div>
          </div>
        </Section>

        <Section id="concept" index={n("concept")} title="Concept">
          <div className="space-y-14">
            <Prose>
              <p>
                The concept poster introduced the <em>EcoSmart Bamboo Steamer</em>: a visible non-stick surface at the
                bottom, a small sensor in the lid, and a companion app showing the temperature and humidity inside, so you
                never have to lift the lid to check. Art Nouveau artwork on the bamboo would make it something you’d leave
                out on the counter.
              </p>
            </Prose>
            <div className="grid items-start gap-6 md:grid-cols-2">
              <Figure
                src={`${IMG}/concept-poster.jpg`}
                width={1728}
                height={2304}
                alt="EcoSmart Bamboo Steamer concept poster on green: summary of the idea, an illustrated steamer with callouts for the non-stick coating and temperature sensor, and a list of features and benefits."
                caption="My concept poster."
                zoomable
                sizes="(min-width: 768px) 37vw, 100vw"
              />
              <Figure
                src={`${IMG}/concept-illustration.png`}
                width={592}
                height={698}
                alt="Colored illustration of the steamer: painted Art Nouveau patterns, bao inside, a lid display reading 2:00 remaining, a temperature dial and a companion app icon."
                caption="Concept illustration: timer display, temperature dial and app."
                backdrop="#000"
                padded
                zoomable
                sizes="(min-width: 768px) 37vw, 100vw"
              />
            </div>
            <Figure
              src={`${IMG}/product-sketch.jpg`}
              width={1928}
              height={2504}
              alt="Pencil sketch of the steamer exploded into lid and base, with notes: Art Nouveau design on bamboo, weaving pattern, logo integrated into the Art Nouveau design, non-stick steaming surface in silicone mesh."
              caption="My product sketch: Art Nouveau carving on the bamboo, the logo worked into the pattern, and a silicone-mesh non-stick surface."
              backdrop={CREAM}
              padded
              zoomable
              className="mx-auto max-w-[640px]"
              sizes="(min-width: 768px) 640px, 100vw"
            />
          </div>
        </Section>

        <Section id="storyboard" index={n("storyboard")} title="Storyboard">
          <div className="space-y-10">
            <Prose>
              <p>
                As a team, we told the product’s story in eight panels. A woman is fed up because her bao always sticks. She
                paints her hopes onto the steamer and adds a simple non-stick fix, and the next time everything comes out
                perfectly.
              </p>
            </Prose>
            <Figure
              src={`${IMG}/storyboard.jpg`}
              width={1500}
              height={990}
              alt="Eight-panel pencil storyboard: a quiet house, bao sticking to the steamer, frustration, painting the steamer, the decorated steamer, adding a non-stick liner, perfectly steamed bao, and a brighter house."
              caption="Team storyboard."
              bordered
              zoomable
            />
          </div>
        </Section>

        <Section id="brand" index={n("brand")} title="Brand identity">
          <div className="space-y-14">
            <Figure
              src={`${IMG}/moodboard.jpg`}
              width={2400}
              height={1800}
              alt="Moodboard: Art Nouveau botanical tiles and borders, carved and painted bamboo steamers, and a palette of chartreuse, pale lime, butter, sky blue, emerald, hunter green and pastel green."
              caption="Moodboard: Art Nouveau ornament and bamboo steamers, with the palette that led to Bambeau’s greens. Reference images belong to their original creators."
              zoomable
            />
            <div className="grid items-center gap-10 md:grid-cols-9 md:gap-8">
              <Figure
                className="md:col-span-5"
                src={`${IMG}/logo.png`}
                width={1540}
                height={660}
                alt="Bambeau wordmark in a tall Art Nouveau typeface, dark green, with two leaves sprouting from the B."
                bordered
                sizes="(min-width: 768px) 42vw, 100vw"
              />
              <Prose className="md:col-span-4">
                <p>
                  I designed the logo as a play on words: <em>bamboo</em>, a symbol of sustainability, meets the artistic
                  flair of <em>Art Nouveau</em>. The wordmark’s graceful, elongated letterforms echo Art Nouveau’s organic curves. A stylized leaf sprouts
                  from the <strong>B</strong>, shaped like bamboo leaves, and the rich greens point to growth, nature and
                  sustainability.
                </p>
              </Prose>
            </div>
            <div className="space-y-8">
              <Subhead>Palette</Subhead>
              <Swatches
                colors={[
                  { name: "Forest", hex: "#394D3E", note: "Poster background" },
                  { name: "Sage", hex: "#637161", note: "Botanical accents" },
                  { name: "Cream", hex: "#F0E9E5", note: "Type and ornament" },
                  { name: "Bamboo", hex: CREAM, note: "Warm neutral" },
                ]}
              />
              <Caption>Sampled from the final poster.</Caption>
            </div>
          </div>
        </Section>

        <Section id="poster" index={n("poster")} title="Final poster">
          <div className="space-y-14">
            <div className="grid items-start gap-10 md:grid-cols-9 md:gap-8">
              <Figure
                className="md:col-span-5"
                src={`${IMG}/final-poster.jpg`}
                width={2250}
                height={3000}
                alt="Bambeau poster: the title and tagline 'a neau, simple, and quick way for anyone to enjoy delicious steamed foods' above a carved bamboo steamer with a temperature and humidity display, framed by an Art Nouveau botanical border, with four feature callouts."
                caption="The final Bambeau poster. The steamer image is AI-generated; I designed the layout, typography and feature callouts around it."
                zoomable
                sizes="(min-width: 768px) 42vw, 100vw"
              />
              <div className="space-y-6 md:col-span-4">
                <Prose>
                  <p>
                    I mapped the layout before designing: the product at the center, the brand name on top, feature
                    callouts around the steamer and a decorative border framing everything. References from vintage Art
                    Nouveau posters, bamboo steamers and organic product ads set the tone. I wanted it to feel natural and
                    elegant, handmade but still approachable.
                  </p>
                </Prose>
              </div>
            </div>
            <DataTable
              head={["Principle", "How the poster applies it"]}
              rowHeaderWidth="24%"
              rows={[
                ["Hierarchy", "BAMBEAU dominates the top, then the tagline, then the product benefits, so the eye moves down the poster in order."],
                ["Contrast", "Dark green against cream and gold, with a glow around the steamer, gives the product a bold visual punch."],
                ["Negative space", "Room around the product and between callouts keeps each feature legible and uncluttered."],
                ["Alignment", "Text blocks, callouts and product sit symmetrically around the center for a clean, polished structure."],
                ["Typography", "One Art Nouveau-style typeface throughout keeps the decoration elegant and the copy easy to read."],
                ["Lines over icons", "Delicate curved arrows point to each feature, so the callouts feel hand-crafted rather than generic."],
              ]}
            />
          </div>
        </Section>

        <Section id="pitch" index={n("pitch")} title="Pitch">
          <div className="space-y-12">
            <Prose>
              <p>
                For my individual pitch I wrote two versions: one for busy people cooking at home and one for restaurants.
                Each opens with a moment they’d recognize.
              </p>
            </Prose>
            <div className="grid gap-10 md:grid-cols-2 md:gap-8">
              <Statement label="For busy people">
                You just came back from a long day of work and some steamed bao sounds really appealing, but you’re tired,
                so you end up microwaving leftovers instead.
              </Statement>
              <Statement label="For restaurants">
                You’re at dim sum eating steamed bao and you get a bite of paper with it. It’s a small detail, but it ruins
                the moment.
              </Statement>
            </div>
            <ItemGrid
              columns={3}
              items={[
                { title: "Saves time", body: "A built-in timer and sensors take the guesswork out of steaming." },
                { title: "Reduces waste", body: "A non-stick base replaces single-use parchment paper." },
                { title: "Celebrates craft", body: "Art Nouveau artwork makes an everyday tool feel relaxing and beautiful." },
              ]}
            />
          </div>
        </Section>
      </CaseLayout>

      <NextProject project={getProject("open-project")!} />
    </>
  );
}
