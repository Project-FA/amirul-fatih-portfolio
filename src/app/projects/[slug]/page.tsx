import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { site, pick } from "@/lib/fiqtor/site";
import { ProjectDetailView } from "@/components/sites/fiqtor/views/project-detail";

export function generateStaticParams() {
  return site.projects.map((p) => ({ slug: p.id }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = site.projects.find((p) => p.id === slug);
  if (!project) return {};
  return {
    title: pick(project.title, "en"),
    description: pick(project.desc, "en"),
    openGraph: { images: [project.thumb] },
  };
}

export default async function Page({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const i = site.projects.findIndex((p) => p.id === slug);
  if (i < 0) notFound();
  const project = site.projects[i];
  return (
    <ProjectDetailView
      project={project}
      prev={i > 0 ? site.projects[i - 1] : undefined}
      next={i < site.projects.length - 1 ? site.projects[i + 1] : undefined}
    />
  );
}
