import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
import { getProject, projects } from "@/lib/projects";
import { Connect } from "@/components/connect";

type Props = { params: Promise<{ slug: string }> };
export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = getProject(slug);
  return project
    ? {
        title: `${project.title} — Muhammad Ibrahim`,
        description: project.summary,
      }
    : { title: "Project not found" };
}
export default async function ProjectPage({ params }: Props) {
  const { slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const index = projects.findIndex((item) => item.slug === slug);
  const next = projects[(index + 1) % projects.length];
  return (
    <main id="main-content">
      <article className="case-study">
        <div className="case-breadcrumb">
          <Link href="/#projects">
            <ArrowLeft size={14} className="inline mr-2" />
            Back to work
          </Link>
          <span>/</span>
          <span>{project.title}</span>
        </div>
        <div className="case-topline">
          <span>{project.tagline.split("·")[0]}</span>
          <span>{project.year}</span>
          <span>Project {String(index + 1).padStart(2, "0")}</span>
        </div>
        <h1 className="case-title">
          {project.title}
          <span className="accent">.</span>
        </h1>
        <div className="case-intro">
          <p>{project.summary}</p>
          <div className="case-actions">
            {project.live && (
              <a href={project.live} target="_blank" rel="noopener noreferrer">
                Visit live site <ArrowUpRight size={16} />
              </a>
            )}
            {project.github && (
              <a
                href={project.github}
                target="_blank"
                rel="noopener noreferrer"
                className="secondary"
              >
                View source <ArrowUpRight size={16} />
              </a>
            )}
          </div>
        </div>
        <div
          className="case-cover"
          style={{ backgroundColor: `${project.accent}20` }}
        >
          <Image
            src={project.image || `/projects/${project.slug}.png`}
            alt={`${project.title} project cover`}
            fill
            priority
            sizes="(max-width: 700px) 90vw, 1300px"
          />
        </div>
        <div className="case-meta">
          <div>
            <h2>My role</h2>
            <p>{project.role}</p>
          </div>
          <div>
            <h2>Year</h2>
            <p>{project.year}</p>
          </div>
          <div>
            <h2>Built with</h2>
            <div className="case-stack">
              {project.stack.map((tool) => (
                <span key={tool}>{tool}</span>
              ))}
            </div>
          </div>
        </div>
        <div className="case-narrative">
          <div>The thinking behind the build</div>
          <div>
            <section className="case-chapter">
              <span>01 / The challenge</span>
              <h2>A problem worth solving.</h2>
              <p>{project.problem}</p>
            </section>
            <section className="case-chapter">
              <span>02 / The approach</span>
              <h2>From idea to implementation.</h2>
              <p>{project.solution}</p>
            </section>
            <section className="case-chapter">
              <span>03 / Explore the project</span>
              <h2>Take a closer look.</h2>
              <p>
                {project.live
                  ? "Explore the live experience or browse the source code for a closer look at how it works."
                  : "The source repository offers a closer look at the implementation, architecture, and setup instructions."}
              </p>
              <div className="case-actions mt-6">
                {project.github && (
                  <a
                    href={project.github}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Explore on GitHub <ArrowUpRight size={16} />
                  </a>
                )}
              </div>
            </section>
          </div>
        </div>
        <Link href={`/projects/${next.slug}`} className="next-project">
          <div>
            <span>Keep exploring / Next project</span>
            <h2>{next.title}</h2>
          </div>
          <ArrowUpRight />
        </Link>
      </article>
      <Connect />
    </main>
  );
}
