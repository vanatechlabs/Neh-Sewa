import { notFound } from "next/navigation";
import { initLocale } from "@/lib/locale";

// Any unknown path inside a locale renders the localized not-found page.
export default async function CatchAll({ params }: PageProps<"/[locale]/[...rest]">) {
  await initLocale(params);
  notFound();
}
