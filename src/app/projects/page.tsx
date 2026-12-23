import type { Metadata } from "next";
import { ProjectsView } from "@/components/sites/fiqtor/views/projects";

export const metadata: Metadata = {
  title: "Selected work.",
  description:
    "Software, AI, automation, data, and interface experiments by M. Amirul Fatih (placeholder entries).",
};

export default function Page() {
  return <ProjectsView />;
}
