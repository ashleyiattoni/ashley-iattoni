import { projects } from "@/content/projects";
import { Container } from "@/components/site/container";
import { PreviewProvider } from "./preview-provider";
import { ProjectCard } from "./project-card";
import { Reveal } from "@/components/ui/reveal";

export function WorkGrid() {
  const first = projects[0].index;
  const last = projects[projects.length - 1].index;

  return (
    <section id="work" aria-labelledby="work-title" className="scroll-mt-8">
      <Container>
        <div className="flex items-baseline justify-between border-t border-line pt-5">
          <h2 id="work-title" className="meta">
            Selected work
          </h2>
          <span className="meta tabular-nums">
            {first}–{last}
          </span>
        </div>

        <PreviewProvider>
          <ul className="mt-10 grid gap-x-8 gap-y-20 md:mt-14 md:grid-cols-2 md:gap-y-28">
            {projects.map((project, i) => (
              <Reveal
                as="li"
                key={project.slug}
                delay={(i % 2) * 0.08}
                className={project.layout === "wide" ? "md:col-span-2" : undefined}
              >
                <ProjectCard project={project} eager={i < 2} />
              </Reveal>
            ))}
          </ul>
        </PreviewProvider>
      </Container>
    </section>
  );
}
