import type { Metadata } from "next";
import { CertificatesView } from "@/components/sites/fiqtor/views/certificates";

export const metadata: Metadata = {
  title: "Certificates",
  description: "Certificates and credentials of M. Amirul Fatih (placeholder entries).",
};

export default function Page() {
  return <CertificatesView />;
}
