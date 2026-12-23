import type { Metadata } from "next";
import { CareerView } from "@/components/sites/fiqtor/views/career";

export const metadata: Metadata = {
  title: "Career",
  description: "Education and career timeline of M. Amirul Fatih.",
};

export default function Page() {
  return <CareerView />;
}
