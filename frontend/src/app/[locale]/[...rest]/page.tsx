import { notFound } from "next/navigation";
import { initLocale } from "@/lib/locale";

// Rendered in full before anything is sent, so search engines get a real 404 status and not a 200.
export function generateStaticParams() {
  return [];
}

// Any unknown path inside a locale renders the localized not-found page.
export default async function CatchAll({ params }: PageProps<"/[locale]/[...rest]">) {
  await initLocale(params);
  notFound();
}
