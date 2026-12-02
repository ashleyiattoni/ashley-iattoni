import type { Metadata } from "next";
import { pageMetadata } from "@/content/site";
import { CaseHero } from "@/components/case/case-hero";
import { CaseLayout } from "@/components/case/case-layout";
import { Lead, Prose, Section, Subhead } from "@/components/case/section";
import { Statement } from "@/components/case/statement";
import { Caption, Figure } from "@/components/case/figure";
import { LoopVideo } from "@/components/case/loop-video";
import { ScreenPair } from "@/components/case/screen-pair";
import { DataTable, Insight, ItemGrid, NextProject, ScreenGallery, SpecList, Swatches } from "@/components/case/blocks";
import { getProject } from "@/content/projects";

export const metadata: Metadata = pageMetadata("ChessBlitz", "Case study: leading the design of ChessBlitz, a gamified, iPad-first chess-learning app for K–8 students.");

const IMG = "/images/chessblitz";
const INK = "#2b2d3b";

const toc = [
  { id: "overview", title: "Overview" },
  { id: "role", title: "My role" },
  { id: "research", title: "Research" },
  { id: "competitive", title: "Competitive analysis" },
  { id: "synthesis", title: "Synthesis" },
  { id: "ideation", title: "Ideation" },
  { id: "iterations", title: "Design iterations" },
  { id: "system", title: "Design system" },
  { id: "product", title: "Final product" },
  { id: "impact", title: "Impact" },
  { id: "reflection", title: "Reflection" },
];

const n = (id: string) => String(toc.findIndex((t) => t.id === id) + 1).padStart(2, "0");

export default function ChessBlitzCaseStudy() {
  return (
    <>
      <CaseHero
        index="01"
        title="ChessBlitz"
        subtitle="Making chess feel like play."
        intro={
          <p>
            ChessBlitz is a chess-learning app for K–8 students, built for the iPad first. As Lead Product Designer, I run
            the design team and make sure lessons, puzzles, classrooms and rewards feel like one simple app.
          </p>
        }
        media={
          <LoopVideo
            src="/videos/chessblitz/full-demo.mp4"
            poster={`${IMG}/cover-ipad-puzzle-solved.jpg`}
            width={1920}
            height={1080}
            label="ChessBlitz product demo on iPad: home, a lesson, a fork puzzle, joining a classroom and the shop."
          />
        }
        meta={[
          { label: "Role", value: "Lead Product Designer" },
          { label: "Timeline", value: "Sept 2025 – Present" },
          { label: "Team", value: "5 designers within a ~18-person team" },
          { label: "Partners", value: "Curriculum, LLM and development teams" },
          { label: "Platform", value: "iPad first, adapted for iPhone" },
          { label: "Tools", value: "Figma" },
        ]}
      />

      <CaseLayout toc={toc}>
        <Section id="overview" index={n("overview")} title="Overview">
          <div className="space-y-10">
            <Statement label="Problem">
              Most chess apps are built for older players. For a K–8 student they can feel overwhelming: busy screens, long
              written instructions and not much hands-on guidance. That makes it hard to learn the basics and even harder
              to stay motivated.
            </Statement>
            <Statement label="How might we" emphasis>
              How might we help K–8 students build a feel for chess through an app that’s fun, hands-on and made for their
              age?
            </Statement>
          </div>
        </Section>

        <Section id="role" index={n("role")} title="My role">
          <div className="grid gap-12 md:grid-cols-9 md:gap-8">
            <Prose className="md:col-span-5">
              <p>
                I joined ChessBlitz as a product designer in spring 2025 and became <strong>Lead Product Designer</strong>{" "}
                in September 2025. I lead a five-person design team inside a cross-functional group of roughly eighteen
                people.
              </p>
              <p>
                Part of my job is <strong>leading the team</strong>: splitting up feature work and setting shared standards.
                The other part is making <strong>design calls</strong> on navigation, layout and interaction. I also work
                with the <strong>curriculum, LLM and development teams</strong> to turn lesson content and technical limits
                into screens.
              </p>
            </Prose>
            <div className="md:col-span-4">
              <Subhead>Six core features</Subhead>
              <ul className="mt-4 divide-y divide-line border-y border-line text-[16px]">
                {["Daily lessons", "Puzzles", "Hints", "Leaderboards", "Customizable themes", "Blitz, an in-app currency"].map(
                  (f) => (
                    <li key={f} className="py-3">
                      {f}
                    </li>
                  ),
                )}
              </ul>
            </div>
          </div>
        </Section>

        <Section id="research" index={n("research")} title="Research">
          <div className="space-y-14">
            <Prose>
              <p>
                We started by reading up on how kids use learning apps on an iPad: how they think, how they behave and what
                their hands can comfortably do. That meant secondary research plus a close look at existing UI patterns.
              </p>
            </Prose>
            <ItemGrid
              columns={4}
              items={[
                {
                  title: "Cognitive development",
                  body: "Less to process at once: visual instructions, simple screens and short lessons.",
                },
                {
                  title: "Motor accessibility",
                  body: "Small hands are still developing fine motor skills, so targets need to be big and well spaced.",
                },
                {
                  title: "Learning motivation",
                  body: "What keeps kids coming back: game-like rewards and being able to see their own progress.",
                },
                {
                  title: "Competitive landscape",
                  body: "Where existing chess and learning apps fall short, and where ChessBlitz could stand out.",
                },
              ]}
            />
            <Insight>Kids follow bold visual cues instead of exploring menus.</Insight>
            <div className="space-y-6">
              <Subhead>UI/UX principles we designed against</Subhead>
              <SpecList
                items={[
                  { label: "Touch targets", value: "Kid-sized fingers need big tap zones, so every interactive element is at least 44px." },
                  {
                    label: "Navigation",
                    value:
                      "A bottom bar with core icons and one key action per screen; symbols over text labels where possible, so kids aren’t reading to navigate.",
                  },
                  { label: "Readability", value: "Larger type than a typical app, with generous white space." },
                  {
                    label: "Feedback",
                    value: "Every tap gets a response. Pieces react when picked up, and moves and captures get a small celebration.",
                  },
                  { label: "Color", value: "Softer, non-harsh palettes suited to kids, with contrast colors for board themes." },
                ]}
              />
            </div>
          </div>
        </Section>

        <Section id="competitive" index={n("competitive")} title="Competitive analysis">
          <div className="space-y-12">
            <Prose>
              <p>
                The design team went through seven chess and learning apps with the same checklist (navigation, hierarchy,
                game area, buttons, information, feedback and consistency) and wrote down what we’d borrow from each.
              </p>
            </Prose>
            <Figure
              src={`${IMG}/research-competitive-audit.jpg`}
              width={2058}
              height={488}
              alt="Excerpt of the team's audit board comparing Chessflare and Duolingo screens with notes on navigation, hierarchy, feedback and consistency."
              caption="Excerpt from the team’s audit board: Chessflare and Duolingo."
            />
            <DataTable
              head={["Platform", "What we noticed", "What we’d borrow"]}
              rows={[
                ["Duolingo", "Lessons taught by a character with a strict text limit; only primary actions get a button.", "Visual reinforcement when a lesson is completed."],
                ["ChessKid", "Highly customizable avatars; puzzles that isolate one strategic move at a time.", "Avatar customization and single-move puzzles."],
                ["Chess.com", "Color-coded post-game summary instead of raw numbers; haptic feedback on selection.", "Haptics on piece selection; color-coded stats."],
                ["Chess Universe", "One consistent yellow/black button system; large piece icons keep focus on the board.", "Large bottom icons during play; capture animations."],
                ["NYT Games", "Each game owns a signature color within one consistent system.", "A primary color per game mode."],
                ["Chessflare", "Many features, but hard to tell which button leads where.", "A reminder to cut features rather than add them."],
                ["Really Bad Chess", "Minimal UI with rank, moves and points gathered in one place.", "Keeping key stats easy to find."],
              ]}
            />
            <div className="grid gap-8 md:grid-cols-9">
              <Prose className="md:col-span-4">
                <p>
                  Then we ran our own early screens through the same checklist. Three problems came up: the{" "}
                  <strong>art style changed</strong> from screen to screen, some screens were <strong>hard for kids to
                  understand</strong>, and <strong>navigation depth wasn’t consistent</strong>.
                </p>
              </Prose>
              <Figure
                className="md:col-span-5"
                src={`${IMG}/research-what-to-improve.jpg`}
                width={858}
                height={338}
                alt="Board notes listing three current issues with ChessBlitz, the UX principle behind each, references and potential improvements."
                caption="From the audit: what our early design needed to improve."
              />
            </div>
          </div>
        </Section>

        <Section id="synthesis" index={n("synthesis")} title="Synthesis">
          <div className="space-y-10">
            <Lead>Four opportunities shaped where we took the product.</Lead>
            <ItemGrid
              items={[
                {
                  title: "Reduce cognitive overload",
                  body: "Keep the app simple so students spend their attention on chess instead of on menus.",
                },
                {
                  title: "Make learning feel like play",
                  body: "Challenges, characters you can customize and rewards make practice something kids want to do.",
                },
                {
                  title: "Build confidence through progression",
                  body: "Break big chess ideas into small milestones students can reach at their own pace.",
                },
                {
                  title: "Design for accessibility",
                  body: "Design for what kids can actually do: consistent navigation, friendly visuals and interactions that forgive mistakes.",
                },
              ]}
            />
          </div>
        </Section>

        <Section id="ideation" index={n("ideation")} title="Ideation">
          <ItemGrid
            columns={3}
            items={[
              { title: "Interactive lessons", body: "Bite-sized modules that introduce foundational chess concepts." },
              { title: "Chess puzzles", body: "Hands-on challenges that strengthen pattern recognition and strategic thinking." },
              { title: "Home dashboard", body: "One place to track progress and reach every learning activity." },
              { title: "Classroom", body: "A dedicated space for structured learning with classmates." },
              { title: "Gamified shop", body: "Board themes, piece sets and avatars bought with Blitz to keep students engaged." },
            ]}
          />
        </Section>

        <Section id="iterations" index={n("iterations")} title="Design iterations">
          <div className="space-y-20 md:space-y-28">
            <Prose>
              <p>
                Our early concepts had the right features but expected too much reading from young kids. Each redesign below
                comes straight out of the research and the audit.
              </p>
            </Prose>
            <ScreenPair
              title="Lessons: say less"
              before={{ src: `${IMG}/early-lesson-page.png`, width: 326, height: 525, alt: "Early lesson screen with a long paragraph of hint text from a bear character covering the board." }}
              after={{ src: `${IMG}/app-lesson-rook.jpg`, width: 1112, height: 1614, alt: "Redesigned lesson screen: 'The Rook', one short sentence, and the instruction 'Move the piece to the star.'" }}
              afterLabel="Shipped app"
            >
              <p>
                The early hint was a paragraph long and covered part of the board. Our audit put it plainly: information
                should be delivered in the simplest form.
              </p>
              <p>
                Each step now has <strong>one short sentence and one visual goal</strong> (move the piece to the star), so
                the board stays the focus.
              </p>
            </ScreenPair>
            <ScreenPair
              title="Themes: from a setting to a reward"
              before={{ src: `${IMG}/early-themes.png`, width: 327, height: 467, alt: "Early themes screen: a plain list of theme names with small swatches." }}
              after={{ src: `${IMG}/figma-themes.png`, width: 834, height: 1194, alt: "Redesigned themes screen: large board previews in a grid, each priced in Blitz." }}
            >
              <p>
                Themes started as a list tucked away like a setting. Since students would buy them with Blitz, the audit
                called for an easier-to-reach spot.
              </p>
              <p>
                They moved into the <strong>shop as large board previews</strong> with clear prices. That gave them bigger
                touch targets and gave students a reason to keep practicing.
              </p>
            </ScreenPair>
            <ScreenPair
              title="Profile: progress first, danger apart"
              before={{ src: `${IMG}/early-profile.png`, width: 326, height: 921, alt: "Early profile: a long scrolling page of account details, ratings, notifications, class enrollment and a red log out link." }}
              after={{ src: `${IMG}/figma-profile.png`, width: 834, height: 1395, alt: "Redesigned profile: progress stats up top, notification toggles, sign out, and a separate red Quit ChessBlitz action." }}
            >
              <p>
                The early profile stacked account details, ratings, settings and class enrollment into one long page. The
                audit also noted edit and delete actions sharing the same red.
              </p>
              <p>
                The redesign leads with <strong>“My Progress”</strong>, moves classes into the Classroom tab, and keeps red
                for the one destructive action.
              </p>
            </ScreenPair>
          </div>
        </Section>

        <Section id="system" index={n("system")} title="Design system">
          <div className="space-y-14">
            <Prose>
              <p>
                To fix the inconsistency the audit found, we wrote a style guide built on two rules:{" "}
                <strong>be consistent, and give things room</strong>.
              </p>
            </Prose>
            <Figure
              src={`${IMG}/style-guide.png`}
              width={2037}
              height={1564}
              alt="ChessBlitz style guide covering color, icons, shape, spacing, padding and margin rules."
              caption="The ChessBlitz style guide."
              backdrop="#ffffff"
              padded
            />
            <Swatches
              colors={[
                { name: "Ink", hex: "#2B2D3B", note: "Screen background" },
                { name: "Slate", hex: "#454A64", note: "Headers & navigation" },
                { name: "Blitz yellow", hex: "#FCEE67", note: "Primary actions & highlights" },
                { name: "White", hex: "#FFFFFF", note: "Text on dark" },
              ]}
            />
            <SpecList
              items={[
                { label: "Typography", value: "Nunito. Black for titles and labels, Semibold for buttons, Bold for content." },
                { label: "Icons", value: "Boxicons, filled for readability on the dark theme." },
                { label: "Shape", value: "Rounded edges: 30 on boxes, fully rounded buttons." },
                { label: "Margins", value: "70–75pt content margin from the screen edge." },
                { label: "Touch targets", value: "At least 44pt for every button." },
                { label: "Navigation", value: "One consistent bottom bar: lessons, puzzles, home, classroom, shop." },
              ]}
            />
          </div>
        </Section>

        <Section id="product" index={n("product")} title="Final product">
          <div className="space-y-14">
            <Prose>
              <p>
                We designed for the <strong>iPad first</strong> (834 × 1194 pt, the iPad Pro 11″) because the bigger screen
                gives kids more room to tap, then adapted it for iPhone. Lessons, puzzles, classroom play and the shop all
                follow the same system.
              </p>
            </Prose>
            <ScreenGallery
              backdrop={INK}
              columns={3}
              screens={[
                { src: `${IMG}/figma-home.png`, width: 834, height: 1194, alt: "Home: today's goal, lessons and puzzles buttons, and a leaderboard.", label: "Home" },
                { src: `${IMG}/app-lessons-path.jpg`, width: 1112, height: 1614, alt: "Lessons: a stacked path of lessons with the student's knight token on lesson 1.", label: "Lessons" },
                { src: `${IMG}/figma-puzzles.png`, width: 834, height: 1194, alt: "Puzzles: color-coded categories such as fork, skewer, promotion and pin.", label: "Puzzles" },
                { src: `${IMG}/figma-classroom-leaderboard.png`, width: 834, height: 1194, alt: "Classroom: a leaderboard and list of classmates.", label: "Classroom" },
                { src: `${IMG}/figma-match.png`, width: 834, height: 1194, alt: "A practice match against a classmate's bot.", label: "Practice match" },
                { src: `${IMG}/app-lesson-complete.jpg`, width: 1112, height: 1614, alt: "Lesson complete: a star, Blitz and Elo rewards, and a back to lessons button.", label: "Rewards" },
              ]}
            />
            <Caption>
              Figma screens and captures from the working MVP on an iPad Pro 11″ simulator. Leaderboard names are from the
              team’s design files.
            </Caption>
          </div>
        </Section>

        <Section id="impact" index={n("impact")} title="Impact">
          <div className="grid gap-10 md:grid-cols-9 md:gap-8">
            <div className="md:col-span-4">
              <Lead>We’re still building, so there are no launch numbers yet.</Lead>
            </div>
            <Prose className="md:col-span-5">
              <p>
                After the redesign gave us bolder buttons, bigger touch targets and more spacing,{" "}
                <strong>testers could finish lessons without an adult helping</strong>.
              </p>
              <p>
                The design now runs in a working MVP with lessons, puzzles, classroom leaderboards and the shop. There’s even
                an automated check that every button meets the 44pt minimum.
              </p>
            </Prose>
          </div>
        </Section>

        <Section id="reflection" index={n("reflection")} title="Reflection">
          <div className="space-y-14">
            <div className="grid gap-10 md:grid-cols-9 md:gap-8">
              <div className="md:col-span-4">
                <Lead>Align on direction before fidelity.</Lead>
              </div>
              <Prose className="md:col-span-5">
                <p>
                  Leading designers across several subteams showed me how fast small inconsistencies pile up. If I started
                  over, I’d <strong>plan more carefully</strong>, stay in <strong>low fidelity</strong> longer, and agree on{" "}
                  <strong>one product direction with every subteam</strong> early on. That way curriculum, LLM, development
                  and design are all building the same thing, and we skip a lot of confusion later.
                </p>
              </Prose>
            </div>
            <Figure
              src={`${IMG}/team.jpg`}
              width={2400}
              height={1800}
              alt="The ChessBlitz team standing in front of a projected ChessBlitz title slide."
              caption="The ChessBlitz team at Open Project’s Fall 2026 mid-semester presentations."
              quality={75}
            />
          </div>
        </Section>
      </CaseLayout>

      <NextProject project={getProject("bears-wellness")!} />
    </>
  );
}
