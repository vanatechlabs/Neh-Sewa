"use client";

/**
 * Structured data for search engines. Crawlers read the server HTML, so on the
 * client (after a soft navigation) the tag is rendered inert as text/plain,
 * which also avoids React's "script tag while rendering" warning.
 */
export function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type={typeof window === "undefined" ? "application/ld+json" : "text/plain"}
      suppressHydrationWarning
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, "\\u003c") }}
    />
  );
}
