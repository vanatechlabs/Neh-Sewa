import { Fragment, type ReactNode } from "react";
import Image from "next/image";
import { Lightbulb } from "lucide-react";
import type { RichNode } from "@/types";

/** Anchor for the heading at this position in the article. */
export const headingId = (index: number) => `part-${index}`;

function Text({ node }: { node: RichNode }) {
  return (node.marks ?? []).reduce<ReactNode>((inner, mark) => {
    if (mark.type === "bold") return <strong>{inner}</strong>;
    if (mark.type === "italic") return <em>{inner}</em>;
    const href = mark.attrs?.href;
    if (mark.type !== "link" || !href) return inner;
    return /^https?:/i.test(href) ? (
      <a href={href} target="_blank" rel="noopener noreferrer">
        {inner}
      </a>
    ) : (
      <a href={href}>{inner}</a>
    );
  }, node.text);
}

function Node({ node, index }: { node: RichNode; index?: number }) {
  const children = node.content?.map((child, i) => <Node key={i} node={child} />);
  switch (node.type) {
    case "text":
      return <Text node={node} />;
    case "hardBreak":
      return <br />;
    case "horizontalRule":
      return <hr className="border-ink/15" />;
    case "heading":
      if (node.attrs?.level === 3) return <h3>{children}</h3>;
      return (
        <h2
          id={index === undefined ? undefined : headingId(index)}
          className="scroll-mt-32 font-serif text-[clamp(1.6rem,2.6vw,2.15rem)]! font-medium! text-balance"
        >
          {children}
        </h2>
      );
    case "bulletList":
      return <ul>{children}</ul>;
    case "orderedList":
      return <ol>{children}</ol>;
    case "listItem":
      return <li>{children}</li>;
    case "blockquote":
      return (
        <blockquote className="border-l-4 border-saffron pl-6 font-serif text-[1.6rem] leading-snug font-medium text-maroon hi:leading-[1.5]">
          {children}
        </blockquote>
      );
    case "tip":
      return (
        <aside className="flex gap-4 rounded-[20px] bg-sand/70 p-6">
          <Lightbulb aria-hidden="true" className="mt-1 size-5 shrink-0 text-saffron-deep" />
          <p className="m-0">{children}</p>
        </aside>
      );
    case "image":
      return node.attrs?.src ? (
        <Image
          src={String(node.attrs.src)}
          alt={String(node.attrs.alt ?? "")}
          width={1400}
          height={933}
          sizes="(min-width: 1024px) 58vw, 92vw"
          className="h-auto w-full rounded-[20px]"
        />
      ) : null;
    case "paragraph":
      // An empty line in the editor should not leave a gap on the page.
      return node.content?.length ? <p>{children}</p> : null;
    default:
      return <Fragment>{children}</Fragment>;
  }
}

/** Shows an article written in the admin. Only the parts listed above can appear, so no raw HTML is used. */
export function RichText({ doc }: { doc: RichNode }) {
  return (
    <div className="prose-neh">
      {doc.content?.map((node, i) => (
        <Node key={i} node={node} index={i} />
      ))}
    </div>
  );
}
