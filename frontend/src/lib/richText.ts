import type { BlogBlock, RichNode } from "@/types";

/** Turns the short block list used in src/data/blogs.ts into the document shape the admin saves. */
export function blocksToDoc(blocks: BlogBlock[], lang: "en" | "hi"): RichNode {
  const text = (value: { en: string; hi: string }): RichNode[] => [{ type: "text", text: value[lang] }];
  const paragraph = (value: { en: string; hi: string }): RichNode => ({
    type: "paragraph",
    content: text(value),
  });
  return {
    type: "doc",
    content: blocks.map((block): RichNode => {
      switch (block.type) {
        case "h2":
          return { type: "heading", attrs: { level: 2 }, content: text(block.text) };
        case "ul":
          return {
            type: "bulletList",
            content: block.items.map((item) => ({ type: "listItem", content: [paragraph(item)] })),
          };
        case "quote":
          return { type: "blockquote", content: [paragraph(block.text)] };
        case "tip":
          return { type: "tip", content: text(block.text) };
        default:
          return paragraph(block.text);
      }
    }),
  };
}

export function plainText(node: RichNode): string {
  return node.text ?? (node.content ?? []).map(plainText).join("");
}
