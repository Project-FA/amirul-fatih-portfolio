import type { Metadata } from "next";
import { ContactView } from "@/components/sites/fiqtor/views/contact";

export const metadata: Metadata = {
  title: "Contact",
  description: "Contact M. Amirul Fatih via WhatsApp, email, or the message form (placeholder contact details).",
};

export default function Page() {
  return <ContactView />;
}
