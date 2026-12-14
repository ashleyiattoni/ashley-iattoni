import type { Metadata } from "next";
import { pageMetadata } from "@/content/site";
import { CaseHero } from "@/components/case/case-hero";
import { CaseLayout } from "@/components/case/case-layout";
import { Lead, Prose, Section, Subhead } from "@/components/case/section";
import { Statement } from "@/components/case/statement";
import { Caption, Figure } from "@/components/case/figure";
import { LoopVideo } from "@/components/case/loop-video";
import { ScreenPair } from "@/components/case/screen-pair";
import { Accordion, Disclosure } from "@/components/case/accordion";
import { Carousel } from "@/components/case/carousel";
import { Tabs } from "@/components/case/tabs";
import { Term } from "@/components/case/term";
import { DetailModal } from "@/components/case/detail-modal";
import { DataTable, NextProject, SpecList, Swatches } from "@/components/case/blocks";
import { getProject } from "@/content/projects";

export const metadata: Metadata = pageMetadata("ChessBlitz", "Case study: leading the design of ChessBlitz, a gamified, iPad-first chess-learning app for K–8 students.");

const IMG = "/images/chessblitz";
const INK = "#2b2d3b";

const toc = [
  { id: "overview", title: "Overview" },
  { id: "research", title: "Research" },
  { id: "design", title: "Design" },
  { id: "product", title: "Final product" },
  { id: "outcome", title: "Outcome" },
];

const features = ["Daily lessons", "Puzzles", "Hints", "Leaderboards", "Customizable themes"];

export default function ChessBlitzCaseStudy() {
  return (
    <>
      <CaseHero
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
        <Section id="overview" title="Overview">
          <div className="space-y-10">
            <Statement label="Problem">
              Most chess apps are built for older players. For a K–8 student they can feel overwhelming: busy screens, long
              written instructions and not much hands-on guidance.
            </Statement>
            <Statement label="How might we" emphasis>
              How might we help K–8 students build a feel for chess through an app that’s fun, hands-on and made for their
              age?
            </Statement>
            <div className="grid gap-2 md:grid-cols-9 md:gap-8">
              <p className="meta md:col-span-2 md:pt-1">My role</p>
              <div className="md:col-span-7">
                <Prose>
                  <p>
                    I joined as a product designer in spring 2025 and became <strong>Lead Product Designer</strong> in
                    September 2025. I lead a five-person design team inside a cross-functional group of roughly eighteen
                    people: I split up feature work, set shared standards and make the calls on navigation, layout and
                    interaction. I also work with the curriculum, LLM and development teams to turn lesson content and
                    technical limits into screens.
                  </p>
                </Prose>
                <ul className="mt-6 flex flex-wrap gap-2 text-[14px]" aria-label="Six core features">
                  {features.map((f) => (
                    <li key={f} className="rounded-full border border-line px-3 py-1">
                      {f}
                    </li>
                  ))}
                  <li className="rounded-full border border-line px-3 py-1">
                    <Term tip="ChessBlitz’s in-app currency. Students earn it in lessons and spend it in the shop.">Blitz</Term>, an
                    in-app currency
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </Section>

        <Section id="research" title="Research">
          <div className="space-y-10">
            <div className="grid gap-8 md:grid-cols-9">
              <Prose className="md:col-span-5">
                <p>
                  We read up on how kids use learning apps on an iPad, then ran seven chess and learning apps through the
                  same checklist: navigation, hierarchy, game area, buttons, information, feedback and consistency.
                </p>
                <p>
                  The finding that shaped everything after: <strong>kids follow bold visual cues instead of exploring
                  menus.</strong>
                </p>
              </Prose>
              <div className="flex items-start md:col-span-4 md:justify-end">
                <DetailModal trigger="What we took from all 7 apps" title="Competitive analysis">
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
                </DetailModal>
              </div>
            </div>
            <Figure
              src={`${IMG}/research-competitive-audit.jpg`}
              width={2058}
              height={488}
              alt="Excerpt of the team's audit board comparing Chessflare and Duolingo screens with notes on navigation, hierarchy, feedback and consistency."
              caption="Excerpt from the team’s audit board: Chessflare and Duolingo."
              zoomable
            />
            <Accordion
              items={[
                {
                  title: "What we researched",
                  hint: "4 areas",
                  body: (
                    <ul className="space-y-2">
                      <li><strong>Cognitive development.</strong> Less to process at once: visual instructions, simple screens and short lessons.</li>
                      <li><strong>Motor accessibility.</strong> Small hands are still developing fine motor skills, so targets need to be big and well spaced.</li>
                      <li><strong>Learning motivation.</strong> What keeps kids coming back: game-like rewards and being able to see their own progress.</li>
                      <li><strong>Competitive landscape.</strong> Where existing chess and learning apps fall short, and where ChessBlitz could stand out.</li>
                    </ul>
                  ),
                },
                {
                  title: "UI principles we designed against",
                  hint: "5 rules",
                  body: (
                    <SpecList
                      items={[
                        { label: "Touch targets", value: "Kid-sized fingers need big tap zones, so every interactive element is at least 44px." },
                        { label: "Navigation", value: "A bottom bar with core icons and one key action per screen; symbols over text labels where possible." },
                        { label: "Readability", value: "Larger type than a typical app, with generous white space." },
                        { label: "Feedback", value: "Every tap gets a response. Pieces react when picked up, and moves and captures get a small celebration." },
                        { label: "Color", value: "Softer, non-harsh palettes suited to kids, with contrast colors for board themes." },
                      ]}
                    />
                  ),
                },
                {
                  title: "Where our own early screens fell short",
                  hint: "3 problems",
                  body: (
                    <div className="grid gap-6 md:grid-cols-2">
                      <p>
                        We ran our early screens through the same checklist. The <strong>art style changed</strong> from
                        screen to screen, some screens were <strong>hard for kids to understand</strong>, and{" "}
                        <strong>navigation depth wasn’t consistent</strong>.
                      </p>
                      <Figure
                        src={`${IMG}/research-what-to-improve.jpg`}
                        width={858}
                        height={338}
                        alt="Board notes listing three current issues with ChessBlitz, the UX principle behind each, references and potential improvements."
                        caption="From the audit: what our early design needed to improve."
                        zoomable
                      />
                    </div>
                  ),
                },
                {
                  title: "Four opportunities we took forward",
                  body: (
                    <ul className="space-y-2">
                      <li><strong>Reduce cognitive overload</strong> so students spend their attention on chess, not menus.</li>
                      <li><strong>Make learning feel like play</strong> with challenges, customizable characters and rewards.</li>
                      <li><strong>Build confidence through progression</strong> by breaking big ideas into small milestones.</li>
                      <li><strong>Design for accessibility:</strong> consistent navigation, friendly visuals and interactions that forgive mistakes.</li>
                    </ul>
                  ),
                },
              ]}
            />
          </div>
        </Section>

        <Section id="design" title="Design">
          <div className="space-y-16">
            <div className="space-y-8">
              <Prose>
                <p>
                  Our early concepts had the right features but expected too much reading from young kids. Each redesign
                  comes straight out of the research and the audit.
                </p>
              </Prose>
              <Tabs
                label="Design iterations"
                tabs={[
                  {
                    label: "Lessons",
                    content: (
                      <ScreenPair
                        title="Say less"
                        before={{ src: `${IMG}/early-lesson-page.png`, width: 326, height: 525, alt: "Early lesson screen with a long paragraph of hint text from a bear character covering the board." }}
                        after={{ src: `${IMG}/app-lesson-rook.jpg`, width: 1112, height: 1614, alt: "Redesigned lesson screen: 'The Rook', one short sentence, and the instruction 'Move the piece to the star.'" }}
                        afterLabel="Shipped app"
                      >
                        <p>The early hint was a paragraph long and covered part of the board.</p>
                        <p>
                          Now each step has <strong>one short sentence and one visual goal</strong> (move the piece to the
                          star), so the board stays the focus.
                        </p>
                      </ScreenPair>
                    ),
                  },
                  {
                    label: "Themes",
                    content: (
                      <ScreenPair
                        title="From a setting to a reward"
                        before={{ src: `${IMG}/early-themes.png`, width: 327, height: 467, alt: "Early themes screen: a plain list of theme names with small swatches." }}
                        after={{ src: `${IMG}/figma-themes.png`, width: 834, height: 1194, alt: "Redesigned themes screen: large board previews in a grid, each priced in Blitz." }}
                      >
                        <p>Themes started as a list tucked away like a setting, even though students would buy them with Blitz.</p>
                        <p>
                          They moved into the <strong>shop as large board previews</strong> with clear prices: bigger touch
                          targets, and a reason to keep practicing.
                        </p>
                      </ScreenPair>
                    ),
                  },
                  {
                    label: "Profile",
                    content: (
                      <ScreenPair
                        title="Progress first, danger apart"
                        before={{ src: `${IMG}/early-profile.png`, width: 326, height: 921, alt: "Early profile: a long scrolling page of account details, ratings, notifications, class enrollment and a red log out link." }}
                        after={{ src: `${IMG}/figma-profile.png`, width: 834, height: 1395, alt: "Redesigned profile: progress stats up top, notification toggles, sign out, and a separate red Quit ChessBlitz action." }}
                      >
                        <p>
                          The early profile stacked account details, ratings, settings and classes into one long page, and
                          edit and delete shared the same red.
                        </p>
                        <p>
                          The redesign leads with <strong>“My Progress”</strong>, moves classes into the Classroom tab, and
                          keeps red for the one destructive action.
                        </p>
                      </ScreenPair>
                    ),
                  },
                ]}
              />
            </div>

            <div className="space-y-8">
              <Subhead>Design system</Subhead>
              <div className="grid gap-8 md:grid-cols-9">
                <div className="md:col-span-6">
                  <Figure
                    src={`${IMG}/style-guide.png`}
                    width={2037}
                    height={1564}
                    alt="ChessBlitz style guide covering color, icons, shape, spacing, padding and margin rules."
                    caption="The ChessBlitz style guide."
                    backdrop="#ffffff"
                    padded
                    zoomable
                  />
                </div>
                <div className="space-y-6 md:col-span-3">
                  <Prose>
                    <p>
                      To fix the inconsistency the audit found, we wrote a style guide built on two rules:{" "}
                      <strong>be consistent, and give things room</strong>.
                    </p>
                  </Prose>
                  <Swatches
                    compact
                    colors={[
                      { name: "Ink", hex: "#2B2D3B", note: "Screen background" },
                      { name: "Slate", hex: "#454A64", note: "Headers & navigation" },
                      { name: "Blitz yellow", hex: "#FCEE67", note: "Primary actions & highlights" },
                      { name: "White", hex: "#FFFFFF", note: "Text on dark" },
                    ]}
                  />
                </div>
              </div>
              <div className="border-y border-line">
                <Disclosure summary="Type, icons, shape and spacing rules" hint="6 specs">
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
                </Disclosure>
              </div>
            </div>
          </div>
        </Section>

        <Section id="product" title="Final product">
          <div className="space-y-8">
            <Prose>
              <p>
                We designed for the <strong>iPad first</strong> (834 × 1194 pt, the iPad Pro 11″) because the bigger screen
                gives kids more room to tap, then adapted it for iPhone. Finishing a lesson earns a star, Blitz and{" "}
                <Term tip="A chess rating that rises as you win games.">Elo</Term>.
              </p>
            </Prose>
            <Carousel
              label="ChessBlitz app screens"
              backdrop={INK}
              height="lg"
              slideWidth="narrow"
              slides={[
                { src: `${IMG}/fixed-start.png`, width: 834, height: 1194, alt: "Start screen: the ChessBlitz logo above a stone knight struck by a yellow lightning bolt.", label: "Start" },
                { src: `${IMG}/fixed-sign-in.png`, width: 834, height: 1194, alt: "Sign in: email and password fields, a Sign in button and a Sign up link.", label: "Sign in" },
                { src: `${IMG}/fixed-sign-up.png`, width: 834, height: 1194, alt: "Sign up: an email field, a six-digit verification code and a Verify your code button.", label: "Sign up" },
                { src: `${IMG}/fixed-home.png`, width: 834, height: 1194, alt: "Home: today's goal, big lessons and puzzles buttons, and a leaderboard.", label: "Home" },
                { src: `${IMG}/fixed-lessons.png`, width: 834, height: 1194, alt: "Lessons: a stack of lesson books from Fork up to Discovered Attack, with a Start lesson button and a puzzle goal to unlock the next one.", label: "Lessons" },
                { src: `${IMG}/fixed-lesson.png`, width: 834, height: 1194, alt: "A lesson in progress: a bear coach gives a one-line hint above the board, with a Next lesson button below.", label: "Lesson" },
                { src: `${IMG}/app-lesson-complete.jpg`, width: 1112, height: 1614, alt: "Lesson complete: a star, Blitz and Elo rewards, and a back to lessons button.", label: "Rewards" },
                { src: `${IMG}/fixed-puzzles.png`, width: 834, height: 1194, alt: "Puzzles: a puzzle-piece progress graphic above color-coded categories such as Fork and Skewer.", label: "Puzzles" },
                { src: `${IMG}/fixed-classroom-join.png`, width: 834, height: 1194, alt: "Joining a class with a six-letter code: 'You are joining Mr. Jackson's class' and an Enroll new class button.", label: "Join a class" },
                { src: `${IMG}/fixed-classroom.png`, width: 834, height: 1194, alt: "Classroom: the student's classes listed with each teacher's name, and a Join button.", label: "Classroom" },
                { src: `${IMG}/fixed-match.png`, width: 834, height: 1194, alt: "Match with Peter: a practice game against a classmate's bot.", label: "Practice match" },
                { src: `${IMG}/fixed-ranking.png`, width: 834, height: 1194, alt: "Class leaderboard: a weekly podium with bear avatars for the top three, then a ranked list of students.", label: "Ranking" },
                { src: `${IMG}/figma-shop.png`, width: 834, height: 1194, alt: "Shop: menu rows for themes, pieces and avatars.", label: "Shop" },
                { src: `${IMG}/fixed-profile.png`, width: 834, height: 1395, alt: "Profile: overall rating, puzzles solved, notification toggles, Sign out and a red Quit ChessBlitz action.", label: "Profile" },
              ]}
            />
            <Caption>
              Final Figma screens, plus a capture from the working MVP on an iPad Pro 11″ simulator (Rewards).
            </Caption>
          </div>
        </Section>

        <Section id="outcome" title="Outcome">
          <div className="space-y-14">
            <div className="grid gap-8 md:grid-cols-9 md:gap-8">
              <div className="md:col-span-4">
                <Lead>Testers could finish lessons without an adult helping.</Lead>
              </div>
              <Prose className="md:col-span-5">
                <p>
                  That came after the redesign gave us bolder buttons, bigger touch targets and more spacing. We’re still
                  building, so there are no launch numbers yet.
                </p>
                <p>
                  The design runs in a working MVP with lessons, puzzles, classroom leaderboards and the shop. There’s even an
                  automated check that every button meets the 44pt minimum.
                </p>
              </Prose>
            </div>
            <div className="grid items-start gap-8 md:grid-cols-9 md:gap-8">
              <div className="space-y-4 md:col-span-4">
                <Subhead>What I’d do differently</Subhead>
                <Prose>
                  <p>
                    Leading designers across several subteams showed me how fast small inconsistencies pile up. Next time
                    I’d stay in <strong>low fidelity</strong> longer and agree on <strong>one product direction with every
                    subteam</strong> early, so curriculum, LLM, development and design are all building the same thing.
                  </p>
                </Prose>
              </div>
              <div className="md:col-span-5">
                <Figure
                  src={`${IMG}/team.jpg`}
                  width={2400}
                  height={1800}
                  alt="The ChessBlitz team standing in front of a projected ChessBlitz title slide."
                  caption="The ChessBlitz team at Open Project’s Fall 2026 mid-semester presentations."
                  quality={75}
                  zoomable
                  sizes="(min-width: 1024px) 40vw, 100vw"
                />
              </div>
            </div>
          </div>
        </Section>
      </CaseLayout>

      <NextProject project={getProject("bears-wellness")!} />
    </>
  );
}
