import type { Metadata } from "next";
import { pageMetadata } from "@/content/site";
import { CaseHero } from "@/components/case/case-hero";
import { CaseLayout } from "@/components/case/case-layout";
import { Lead, Prose, Section, Subhead } from "@/components/case/section";
import { Statement } from "@/components/case/statement";
import { Caption, Figure } from "@/components/case/figure";
import { LoopVideo } from "@/components/case/loop-video";
import { DataTable, Insight, ItemGrid, NextProject, ScreenGallery } from "@/components/case/blocks";
import { getProject } from "@/content/projects";

export const metadata: Metadata = pageMetadata("Bears Wellness Assistant", "Case study: a research-driven mental-wellness assistant concept for UC Berkeley students, prototyped inside a CalCentral-style portal.");

const IMG = "/images/bears-wellness";

const toc = [
  { id: "overview", title: "Overview" },
  { id: "role", title: "My role" },
  { id: "research", title: "Research" },
  { id: "synthesis", title: "Synthesis" },
  { id: "concept", title: "Concept" },
  { id: "prototyping", title: "Prototyping" },
  { id: "product", title: "Final product" },
  { id: "outcome", title: "Outcome" },
];
const n = (id: string) => String(toc.findIndex((t) => t.id === id) + 1).padStart(2, "0");

const pancakes = [
  {
    theme: "The weight we carry",
    situation:
      "Students face high academic pressure from difficult exams, a relentless workload and a competitive environment. Cultural or family expectations can make asking for help even harder.",
    insight: "Students want to feel that prioritizing their mental health does not mean failure, and that well-being and achievement can coexist.",
    hmw: "How might we help students feel supported and confident in managing academic pressure while maintaining their mental well-being?",
  },
  {
    theme: "From gap to growth",
    situation:
      "Berkeley offers many health and counseling resources, but students find them confusing and hard to navigate: inconsistent information, confusing sign-up portals and delayed appointments.",
    insight: "Students want mental-health care that feels human, easy to reach and supportive, not like a bureaucratic maze.",
    hmw: "How might we make the campus mental-health system more approachable, transparent and human-centered so students can access help with confidence and ease?",
  },
  {
    theme: "The ways we cope",
    situation:
      "Many students cope on their own through exercise, music or staying organized, but they lack steady support, and managing stress can feel like a solo effort.",
    insight: "Students find control and balance through small, intentional acts that connect them to themselves, their peers and their goals.",
    hmw: "How might we empower students to cultivate everyday stress-management habits that build resilience and a sense of control?",
  },
];

export default function BearsWellnessCaseStudy() {
  return (
    <>
      <CaseHero
        index="02"
        title="Bears Wellness Assistant"
        subtitle="Making support more accessible."
        intro={
          <p>
            A mental-wellness assistant built into CalCentral, the portal every UC Berkeley student already uses. We
            researched how students experience campus mental-health services, and that research shaped Bears: a friendly
            bear that offers check-ins, points students to campus resources and helps them book an appointment.
          </p>
        }
        media={
          <LoopVideo
            src="/videos/bears-wellness/full-demo.mp4"
            poster={`${IMG}/cover-calcentral-chat.jpg`}
            width={1920}
            height={1080}
            label="Bears Wellness Assistant prototype demo: chatting with Bears, browsing resources, booking an appointment, a daily check-in, the wellness dashboard and privacy settings."
          />
        }
        meta={[
          { label: "Role", value: "Product Designer & Developer" },
          { label: "Timeline", value: "Sep – Dec 2025" },
          { label: "Course", value: "UGBA 190D, Innovation & Design Thinking in Business" },
          { label: "Methods", value: "STEEP+, field observation, interviews, surveys" },
          { label: "Synthesis", value: "Affinity mapping, journey maps, insight frameworks" },
          { label: "Tools", value: "Miro, web prototype" },
        ]}
      />

      <CaseLayout toc={toc}>
        <Section id="overview" index={n("overview")} title="Overview">
          <div className="space-y-10">
            <Statement label="Problem">
              Berkeley students deal with a lot of academic, social and personal pressure, but getting mental-health support
              when they need it is hard. Appointments are limited, it isn’t clear where to go, and there’s still stigma
              around asking. Students end up stuck in the gap between needing help and actually getting it.
            </Statement>
            <Statement label="How might we" emphasis>
              How might we make mental-health support easier to find, less intimidating and quicker to reach for UC Berkeley
              students?
            </Statement>
          </div>
        </Section>

        <Section id="role" index={n("role")} title="My role">
          <div className="grid gap-12 md:grid-cols-9 md:gap-8">
            <Prose className="md:col-span-5">
              <p>
                As <strong>product designer and developer</strong>, I was involved from start to finish. With my team I ran
                user surveys and field observations, made sense of the findings with affinity mapping and journey maps,
                and weighed concepts with a STEEP+ analysis in Miro.
              </p>
              <p>
                I prototyped the <strong>chatbot’s conversation flows</strong> and developed the{" "}
                <strong>responsive web prototype</strong> shown below.
              </p>
            </Prose>
            <div className="md:col-span-4">
              <Subhead>By the numbers</Subhead>
              <dl className="mt-4 divide-y divide-line border-y border-line">
                {[
                  ["10", "user surveys"],
                  ["3", "user journey maps"],
                  ["5", "affinity themes"],
                  ["2", "core chatbot functions defined"],
                ].map(([num, label]) => (
                  <div key={label} className="flex items-baseline gap-4 py-3">
                    <dt className="w-10 text-[22px] font-medium tabular-nums tracking-[-0.02em]">{num}</dt>
                    <dd className="text-[16px] text-fg/80">{label}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </div>
        </Section>

        <Section id="research" index={n("research")} title="Research">
          <div className="space-y-20">
            <div className="space-y-8">
              <Subhead>STEEP+ analysis</Subhead>
              <Prose>
                <p>
                  We mapped the social, technological, economic, environmental and political forces shaping student
                  mental health, at Berkeley and among students in general, then grouped what we found.
                </p>
              </Prose>
              <Figure
                src={`${IMG}/steep-clusters.jpg`}
                width={2400}
                height={1190}
                alt="Miro board of STEEP+ research cards grouped into clusters, with a list of key takeaways."
                caption="STEEP+ research clusters in Miro."
                bordered
              />
              <ItemGrid
                items={[
                  {
                    title: "Digital support cuts both ways",
                    body: "Students lean on phones, social media and therapy apps to feel connected, but the same tools can also feed anxiety, comparison and screen fatigue.",
                  },
                  {
                    title: "Cost and pressure push wellness down the list",
                    body: "Economic inequality and academic pressure lead some students to deprioritize self-care as non-essential.",
                  },
                  {
                    title: "Environment matters",
                    body: "Noise, crowded spaces and poor sleep are often overlooked, yet surroundings play a real role in emotional well-being.",
                  },
                  {
                    title: "Valuable services, long waits",
                    body: "Campus services are valued but associated with long wait times and care that isn’t always personalized or culturally responsive.",
                  },
                  {
                    title: "Burnout is normalized",
                    body: "Overwork is treated as a rite of passage, creating a gap between awareness of mental health and willingness to seek help.",
                  },
                ]}
              />
            </div>

            <div className="space-y-8">
              <Subhead>Field observation at the Tang Center</Subhead>
              <Prose>
                <p>
                  We watched how students move through University Health Services, paying attention to wait times, layout,
                  atmosphere, signage and anywhere people got stuck. Staff gave us verbal permission to take photos.
                </p>
              </Prose>
              <Figure
                src={`${IMG}/field-observation.jpg`}
                width={2224}
                height={1436}
                alt="Field observation guide for the Tang Center visit: who and where, observation focus, tools, logistics, post-observation notes and photos of the building."
                caption="Field observation guide and post-observation notes, October 2025."
                bordered
              />
              <Insight label="What we saw">
                The building felt calm and welcoming. Counseling, though, had no visible desk, no staff and a single flyer on
                the wall.
              </Insight>
              <Prose>
                <p>
                  Most of the Tang Center was efficient, with clear signage and friendly staff. The standout was the
                  mental-health section: tucked away in a separate wing, it felt disconnected from the rest of the building
                  and could discourage students from seeking support at all.
                </p>
              </Prose>
            </div>

            <div className="space-y-6">
              <Subhead>Interviews and surveys</Subhead>
              <Prose>
                <p>
                  Alongside ten user surveys, we ran ethnographic interviews with students who use campus health
                  services. The interviews surfaced two recurring patterns: frustration with waits and inconsistent care,
                  and a reliance on friends and small personal comforts to cope when systems fall short.
                </p>
              </Prose>
              <Caption>Interview participants are not named and their stories are not reproduced here, to protect their privacy.</Caption>
            </div>
          </div>
        </Section>

        <Section id="synthesis" index={n("synthesis")} title="Synthesis">
          <div className="space-y-20">
            <div className="space-y-8">
              <Subhead>Affinity mapping</Subhead>
              <Prose>
                <p>We clustered field notes, interview takeaways and research into five themes.</p>
              </Prose>
              <ItemGrid
                columns={3}
                items={[
                  { title: "It takes two", body: "Make mental health part of everyday conversation, not something only for crises." },
                  { title: "The weight we carry", body: "Academic stress meets hidden barriers like language, family expectations and not knowing where to go." },
                  { title: "Access for all", body: "Campus resources exist, but low engagement and hard-to-navigate services limit them." },
                  { title: "From gap to growth", body: "Confusing portals, misinformation and hard-to-find services create a barrier at the very first step." },
                  { title: "The ways we cope", body: "Organization, exercise, music, friends and green spaces help students feel in control and supported." },
                ]}
              />
              <Figure
                src={`${IMG}/affinity-themes.jpg`}
                width={2400}
                height={1848}
                alt="Affinity diagram themes worksheet with five themes and the deeper meaning behind each."
                caption="Affinity diagram themes."
                bordered
              />
            </div>

            <div className="space-y-8">
              <Subhead>Pancake insights</Subhead>
              <Prose>
                <p>
                  For three of the themes, I combined the current situation, the student’s dilemma and what they wish for
                  into one insight, then turned each insight into a How Might We question.
                </p>
              </Prose>
              <ol className="space-y-12">
                {pancakes.map((p, i) => (
                  <li key={p.theme} className="grid gap-6 border-t border-line pt-5 md:grid-cols-9 md:gap-8">
                    <div className="md:col-span-2">
                      <span className="meta tabular-nums">{String(i + 1).padStart(2, "0")}</span>
                      <h3 className="mt-2 text-[19px] font-medium leading-snug tracking-[-0.015em]">{p.theme}</h3>
                    </div>
                    <div className="space-y-5 md:col-span-7">
                      <p className="text-[15px] leading-[1.6] text-fg/70">{p.situation}</p>
                      <p className="text-[clamp(20px,2vw,26px)] font-medium leading-[1.25] tracking-[-0.02em]">{p.insight}</p>
                      <p className="text-[16px] leading-[1.55] text-fg/80">
                        <span className="meta mr-2">HMW</span>
                        {p.hmw}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </div>
        </Section>

        <Section id="concept" index={n("concept")} title="Concept">
          <div className="space-y-12">
            <Lead>Meet students where they already are: CalCentral.</Lead>
            <Prose>
              <p>
                Every Berkeley student has CalCentral, so we put a friendly bear assistant inside it. It focuses on two core
                functions, <strong>mental-health support</strong> and <strong>appointment booking</strong>, plus daily
                check-ins and one place to find campus resources.
              </p>
              <p>We pitched the idea, and the feedback changed it in a few ways:</p>
            </Prose>
            <DataTable
              head={["Feedback", "What we changed"]}
              rowHeaderWidth="48%"
              rows={[
                ["Some students might not trust AI with personal mental-health information.", "A transparent privacy statement and controls to opt out of saving data."],
                ["The assistant must clearly tell crisis from non-crisis situations.", "Crisis language redirects immediately to 24/7 hotlines and emergency services."],
                ["Accessibility and inclusivity are key to reaching more students.", "Language options and neurodiverse-friendly features like simplified text."],
                ["Students want an interface that feels personal and empathetic.", "A refined, more empathetic tone, and a calming bear character in soft blues and golds."],
                ["Reminders or progress tracking for self-care would help.", "A wellness dashboard with mood trends and small daily habits."],
              ]}
            />
            <Figure
              src={`${IMG}/solution-evolution.jpg`}
              width={2148}
              height={1276}
              alt="Solution evolution worksheet: feedback received, changes made, and how the solution evolved, beside the team's pitch script."
              caption="Solution evolution after the pitch."
              bordered
            />
          </div>
        </Section>

        <Section id="prototyping" index={n("prototyping")} title="Prototyping">
          <div className="space-y-12">
            <Prose>
              <p>
                Each teammate prototyped a direction. Mine sketched the bear directly onto CalCentral and mapped the
                conversation flows that follow when a student opens the chat.
              </p>
            </Prose>
            <Figure
              src={`${IMG}/prototype-v1-ashley.jpg`}
              width={1785}
              height={1600}
              alt="Ashley's first prototype: a bear character sketched onto a CalCentral screenshot with hand-drawn conversation flow screens."
              caption="My first prototype: the bear on CalCentral, with conversation flows."
              bordered
              zoomable
            />
            <Figure
              src={`${IMG}/prototypes-team.jpg`}
              width={2602}
              height={1028}
              alt="Team prototyping board with each member's prototype: digital mockups, paper prototypes and sketches."
              caption="The team’s prototypes side by side: digital mockups, paper prototypes and sketches."
              bordered
              zoomable
            />
          </div>
        </Section>

        <Section id="product" index={n("product")} title="Final product">
          <div className="space-y-14">
            <Prose>
              <p>
                The final prototype recreates a CalCentral-style dashboard with Bears one tap away. Students can talk
                through what’s on their mind, log their mood, find campus resources and book an appointment. Crisis support
                is always one step away from the chat and the resource cards.
              </p>
            </Prose>
            <Figure
              src={`${IMG}/app-chat.jpg`}
              width={2880}
              height={1620}
              alt="CalCentral-style dashboard with the Bears chat open: a student shares they're overwhelmed and Bears replies with empathy and quick-reply options."
              caption="Talking with Bears from the dashboard. Quick replies offer next steps without typing."
              bordered
              zoomable
            />
            <Figure
              src={`${IMG}/app-wellness-dashboard.jpg`}
              width={2880}
              height={1620}
              alt="Wellness dashboard with a weekly mood trend chart, habit tracker, small achievements and recommendations."
              caption="The wellness dashboard: mood trends, small daily habits and gentle recommendations."
              bordered
              zoomable
            />
            <ScreenGallery
              backdrop="#e5e5e5"
              columns={2}
              zoomable
              screens={[
                { src: `${IMG}/app-check-in.jpg`, width: 2640, height: 1648, alt: "Daily wellness check-in asking how the student is feeling, from Great to Overwhelmed.", label: "Daily check-in" },
                { src: `${IMG}/app-resources.jpg`, width: 2640, height: 1648, alt: "Campus mental-health resources filtered by topic, such as academic pressure.", label: "Campus resources" },
                { src: `${IMG}/app-booking.jpg`, width: 2640, height: 1648, alt: "Simulated appointment booking: choosing a date and time.", label: "Book an appointment" },
                { src: `${IMG}/app-privacy.jpg`, width: 2640, height: 1648, alt: "Privacy and accessibility settings, including controls over saved data, larger text and reduced animations.", label: "Privacy & accessibility" },
              ]}
            />
            <Caption>
              This is a student-designed concept prototype, not an official UC Berkeley service. It uses local demo data,
              scripted conversations and a simulated booking flow, and makes no clinical claims.
            </Caption>
          </div>
        </Section>

        <Section id="outcome" index={n("outcome")} title="Outcome">
          <div className="space-y-14">
            <Prose>
              <p>
                We delivered a working, responsive prototype and a recorded demo of the six flows above. All of it came out
                of research into how Berkeley students actually experience campus mental-health care.
              </p>
            </Prose>
            <Figure
              src={`${IMG}/team.jpg`}
              width={2400}
              height={1800}
              alt="The project team gathered around an outdoor table with a laptop."
              caption="The team."
              quality={75}
            />
          </div>
        </Section>
      </CaseLayout>

      <NextProject project={getProject("syncstone")!} />
    </>
  );
}
