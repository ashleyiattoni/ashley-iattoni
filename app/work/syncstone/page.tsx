import type { Metadata } from "next";
import { pageMetadata } from "@/content/site";
import { CaseHero } from "@/components/case/case-hero";
import { CaseLayout } from "@/components/case/case-layout";
import { Lead, Prose, Section, Subhead } from "@/components/case/section";
import { Statement } from "@/components/case/statement";
import { Caption, Figure } from "@/components/case/figure";
import { LoopVideo } from "@/components/case/loop-video";
import { ScreenPair } from "@/components/case/screen-pair";
import { Insight, ItemGrid, NextProject, ScreenGallery, SpecList, Swatches } from "@/components/case/blocks";
import { getProject } from "@/content/projects";

export const metadata: Metadata = pageMetadata("SyncStone", "Case study: a concept for a handheld stone that guides breathing through vibration, light and sound, plus a mobile companion app designed in Figma.");

const IMG = "/images/syncstone";
const APP_BG = "#DCDAEC";

const toc = [
  { id: "overview", title: "Overview" },
  { id: "role", title: "My role" },
  { id: "research", title: "Research" },
  { id: "ideation", title: "Ideation" },
  { id: "concept", title: "Final concept" },
  { id: "app", title: "Companion app" },
  { id: "ad", title: "Video ad" },
  { id: "outcome", title: "Outcome" },
];
const n = (id: string) => String(toc.findIndex((t) => t.id === id) + 1).padStart(2, "0");

export default function SyncStoneCaseStudy() {
  return (
    <>
      <CaseHero
        index="03"
        title="SyncStone"
        subtitle="Mindfulness beyond the screen."
        intro={
          <p>
            SyncStone is a handheld stone that guides your breathing with gentle vibration, soft light and calming sound.
            The idea is simple: when stress builds, you reach for the stone instead of your phone. Our team took it from
            sketches to a product concept, a companion app and a video ad.
          </p>
        }
        media={
          <LoopVideo
            src="/videos/syncstone/preview-companion-app.mp4"
            poster={`${IMG}/cover-companion-app.jpg`}
            width={1920}
            height={1080}
            label="SyncStone companion app: the home screen, then the guided breathing and counting exercises animating step by step."
          />
        }
        meta={[
          { label: "Role", value: "Product Designer" },
          { label: "Timeline", value: "Jan – May 2026" },
          { label: "Course", value: "DES INV 21, UC Berkeley" },
          { label: "Team", value: "Ashley, Jasmine, Benjamin, Mikaela" },
          { label: "Deliverables", value: "Concept sketches, companion app, video ad, pitch" },
          { label: "Tools", value: "Figma" },
        ]}
      />

      <CaseLayout toc={toc}>
        <Section id="overview" index={n("overview")} title="Overview">
          <div className="space-y-10">
            <Statement label="Problem">
              Mindfulness is hard to make time for when you’re juggling school, work, a social life and your own health.
              And most mindfulness tools live on the same phone that’s already pulling your attention in ten directions.
            </Statement>
            <Statement label="How might we" emphasis>
              How might we help students practice mindfulness in the moment without reaching for another screen?
            </Statement>
            <Caption>
              SyncStone is a course concept. The stone itself was not built: it exists as sketches, a pitch and an
              AI-generated visualization. The companion app is a high-fidelity Figma design, not a shipped app.
            </Caption>
          </div>
        </Section>

        <Section id="role" index={n("role")} title="My role">
          <Prose>
            <p>
              I was a <strong>product designer</strong> on a four-person team. I sketched two of the concepts that shaped
              the product, <strong>Grounded</strong> and <strong>StoneSync</strong>, and developed the final concept with
              Jasmine. I then <strong>designed the companion app</strong> in Figma, from lo-fi wireframes to the
              high-fidelity screens and style guide, and <strong>wrote and edited the video ad</strong> that pitched it.
            </p>
          </Prose>
        </Section>

        <Section id="research" index={n("research")} title="Research">
          <div className="space-y-14">
            <Lead>
              We started from a simple observation: most mindfulness tools ask for your eyes, at the exact moment you’re
              trying to look away.
            </Lead>
            <Prose>
              <p>
                Early research into stress, sensory grounding and existing mindfulness tools showed that many solutions
                rely heavily on visual attention, which can feel distracting or inaccessible in everyday moments. When we
                gathered feedback, students described a need for something portable and calming that didn’t require
                constant phone interaction.
              </p>
            </Prose>
            <Insight label="Early insight">
              College students need a physical anchor for mindfulness. The tools they have now are too passive and too
              easy to ignore.
            </Insight>
            <Figure
              src={`${IMG}/early-insight-notes.jpg`}
              width={2928}
              height={872}
              alt="Ashley's early notes: a night and morning routine with the stone, and sticky notes on a physical anchor for mindfulness, focusing on the world instead of the phone, and calming audio."
              caption="My early notes: imagining the stone in a night and morning routine, and what it would need to replace the phone habit."
              bordered
              zoomable
            />
          </div>
        </Section>

        <Section id="ideation" index={n("ideation")} title="Ideation">
          <div className="space-y-14">
            <Prose>
              <p>
                Each of us sketched our own direction. Mine, <strong>Grounded</strong>, was a handheld stone that guides and
                responds to your state, “like holding a heartbeat.” It had calming textures, an ergonomic grip, an ambient
                night light, and light and vibration that sync with your breathing.
              </p>
            </Prose>
            <Figure
              src={`${IMG}/sketch-grounded.jpg`}
              width={1948}
              height={1506}
              alt="Ashley's Grounded sketch: a textured handheld stone, an ergonomic grip, a bedside table with ambient light, and notes on pressure-sensitive volume, swipe for next song and hold for a calm sustained tone."
              caption="Grounded, my first concept sketch."
              bordered
              zoomable
            />
            <Figure
              src={`${IMG}/team-ideation-sketches.jpg`}
              width={2400}
              height={1350}
              alt="Team ideation board with four concept sketches: Grounded, Calming Conch, Bed Rock and initial sketch ideas."
              caption="The team’s concepts side by side: Grounded, Calming Conch, Bed Rock and early sketch ideas."
              bordered
              zoomable
            />
          </div>
        </Section>

        <Section id="concept" index={n("concept")} title="Final concept">
          <div className="space-y-14">
            <Prose>
              <p>
                Next we combined the strongest ideas into one product. My <strong>StoneSync</strong> sketch tied breath,
                sound and body together. It had gentle vibrations you can count, audio that follows your breathing, preset
                buttons so you don’t need the app, and a range of textures and colors. A companion app would handle
                personalization.
              </p>
            </Prose>
            <Figure
              src={`${IMG}/sketch-stonesync.jpg`}
              width={1994}
              height={1546}
              alt="Ashley's StoneSync sketch: a palm-sized stone with wavy texture, an audio app, a desk companion, preset buttons, vibrations you can count and different textures and colors."
              caption="StoneSync: syncing breath, sound and body to practice mindfulness."
              bordered
              zoomable
            />
            <Figure
              src={`${IMG}/final-concept-sketches.jpg`}
              width={2400}
              height={1350}
              alt="Final concept board combining Jasmine's and Ashley's sketches of the stone, its features and the companion app."
              caption="The final concept, combining Jasmine’s sketch and mine."
              bordered
              zoomable
            />

            <div>
              <Subhead>What the stone would do</Subhead>
              <div className="mt-8">
                <ItemGrid
                  columns={3}
                  items={[
                    { title: "Vibrations", body: "Guided haptic pulses that slow your breathing." },
                    { title: "Multi-tactile feedback", body: "Different textures and vibrations for a multi-sensory, grounding experience." },
                    { title: "Ambient light", body: "Soft, adaptive light that mirrors your breathing." },
                  ]}
                />
              </div>
            </div>

            <div>
              <Subhead>How it works</Subhead>
              <div className="mt-8">
                <ItemGrid
                  columns={3}
                  items={[
                    { title: "Notice the moment", body: "Stress builds from mental fatigue, and you recognize it’s time to reset." },
                    { title: "Place a hand on the stone", body: "Pulses mark each inhale and exhale, so you can count the vibrations while calming audio helps you slow down." },
                    { title: "Synchronize and reset", body: "Your breathing settles into the stone’s rhythm, so focus can return." },
                  ]}
                />
              </div>
            </div>

            <Figure
              src={`${IMG}/ai-visualization.jpg`}
              width={2400}
              height={1350}
              alt="AI-generated image of a hand resting on a glowing, wavy-textured stone on a desk beside a laptop."
              caption="AI-generated visualization made for our pitch. This is not a photo of a physical prototype."
              zoomable
            />
          </div>
        </Section>

        <Section id="app" index={n("app")} title="Companion app">
          <div className="space-y-16">
            <Prose>
              <p>
                I designed the app as an extra, not a requirement. The stone works on its own, and the app is there when you
                want more guidance. It walks you through breathing and grounding exercises, plays calming audio, and lets
                you save presets for the stone’s light, vibration and sound.
              </p>
            </Prose>

            <ScreenPair
              title="Onboarding"
              before={{ src: `${IMG}/figma/lofi-sign-up.png`, width: 475, height: 947, alt: "Lo-fi sign-up wireframe asking for name, age and what helps you feel present." }}
              after={{ src: `${IMG}/screens/02-set-up.png`, width: 402, height: 874, alt: "Hi-fi set-up screen: choose a light color, vibration pattern, vibration intensity and music." }}
              beforeLabel="Lo-fi"
              afterLabel="Hi-fi"
              backdrop={APP_BG}
            >
              <p>
                The lo-fi sign-up asked questions about the person. In hi-fi I turned onboarding into{" "}
                <strong>setting up the stone</strong>: you pick its light color, vibration pattern, intensity and music, so
                the first thing you do is make SyncStone yours.
              </p>
            </ScreenPair>

            <div>
              <Subhead>Key screens</Subhead>
              <div className="mt-8">
                <ScreenGallery
                  backdrop={APP_BG}
                  columns={6}
                  zoomable
                  screens={[
                    { src: `${IMG}/screens/01-welcome.png`, width: 402, height: 874, alt: "Welcome screen.", label: "Welcome" },
                    { src: `${IMG}/screens/02-set-up.png`, width: 402, height: 874, alt: "Set up your SyncStone: color, vibration pattern, intensity and music.", label: "Set up your stone" },
                    { src: `${IMG}/screens/03-home.png`, width: 402, height: 1051, alt: "Home screen: breathe, count, listen and presets.", label: "Home" },
                    { src: `${IMG}/screens/04-breathe-inhale.png`, width: 402, height: 874, alt: "Breathe exercise: a wave rises with the word inhale.", label: "Breathe" },
                    { src: `${IMG}/screens/06-count-start.png`, width: 402, height: 874, alt: "Count exercise start screen with a soft stone shape labeled start.", label: "Count: start" },
                    { src: `${IMG}/screens/07-count.png`, width: 402, height: 874, alt: "Count exercise: rings ripple outward from the stone with each vibration.", label: "Count: in progress" },
                  ]}
                />
              </div>
              <Caption>
                In the exercises, a rising and falling wave paces each inhale and exhale, and rings ripple out from the stone
                with every vibration you count. The hero video above shows them in motion.
              </Caption>
            </div>

            <div className="space-y-10">
              <Subhead>Style guide</Subhead>
              <Swatches
                colors={[
                  { name: "Orchid", hex: "#655EA1", note: "Secondary brand · links" },
                  { name: "Lavender", hex: "#817BB2", note: "Tertiary brand · illustration" },
                  { name: "Periwinkle", hex: "#A6B1E2", note: "Primary brand · CTAs, active states" },
                  { name: "Midnight", hex: "#0E0E2C", note: "Headings, overlays" },
                ]}
              />
              <SpecList
                items={[
                  { label: "Typeface", value: "Kulim Park. Bold headers (64 / 40px, −2% tracking), medium subtitles, regular body at 16px / 140%" },
                  { label: "Neutrals", value: "Slate #4B4957 body text · Dorian #E7E6F1 hairlines and subtle backgrounds · Cloud #F7F7FA light backgrounds" },
                ]}
              />
            </div>
          </div>
        </Section>

        <Section id="ad" index={n("ad")} title="Video ad">
          <div className="space-y-6">
            <Prose>
              <p>
                To pitch SyncStone, I wrote and edited a hand-drawn video ad, with illustrations by Jasmine. A stressed
                student sits at their desk, buried in a to-do list and racing the clock. Then they put a hand on the stone,
                and the room calms down.
              </p>
            </Prose>
            <video
              controls
              preload="none"
              playsInline
              poster={`${IMG}/video-ad-poster.jpg`}
              width={1398}
              height={1080}
              className="h-auto w-full rounded-media border border-line bg-white"
              aria-label="SyncStone video ad, hand-drawn animation, about two minutes, with sound."
            >
              <source src="/videos/syncstone/video-ad.mp4" type="video/mp4" />
            </video>
            <Caption>The SyncStone video ad (1:56, with royalty-free music). Script and editing by me; illustration by Jasmine. “Jamboree Tech” and its web address are part of the fictional pitch.</Caption>
          </div>
        </Section>

        <Section id="outcome" index={n("outcome")} title="Outcome">
          <div className="space-y-14">
            <Prose>
              <p>
                We presented SyncStone as a complete product concept: the stone and how it works, the companion app in
                high-fidelity Figma, the video ad and the pitch deck.
              </p>
            </Prose>
            <Figure src={`${IMG}/team.jpg`} width={2400} height={2094} alt="The SyncStone team posing together in the design studio." caption="The team." quality={75} />
          </div>
        </Section>
      </CaseLayout>

      <NextProject project={getProject("bambeau")!} />
    </>
  );
}
