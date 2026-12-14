import { projects } from "@/content/projects";
import { Container } from "@/components/site/container";
import { PreviewProvider } from "./preview-provider";
import { ProjectCard } from "./project-card";
import { OpenProjectCards } from "./open-project-card";
import { Reveal } from "@/components/ui/reveal";

export function WorkGrid() {
  return (
    <section id="work" aria-label="Selected work" className="scroll-mt-8">
      <Container>
        <PreviewProvider>
          <ul className="grid gap-x-6 gap-y-6 md:grid-cols-2 md:gap-y-8">
            {projects.map((project, i) => (
              <Reveal
                as="li"
                key={project.slug}
                delay={(i % 2) * 0.08}
                className={project.layout === "wide" ? "md:col-span-2" : undefined}
              >
                {project.slug === "open-project" ? (
                  <OpenProjectCards project={project} />
                ) : (
                  <ProjectCard project={project} eager={i < 2} />
                )}
              </Reveal>
            ))}
          </ul>
        </PreviewProvider>
      </Container>
    </section>
  );
}
