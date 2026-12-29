import { useRef, useState, type ReactNode } from "react";
import Image from "@tiptap/extension-image";
import { EditorContent, mergeAttributes, Node, useEditor, useEditorState, type Editor, type JSONContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  ImagePlus,
  Italic,
  Lightbulb,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo2,
  Undo2,
} from "lucide-react";
import { api, fileUrl, message } from "./api";

export async function uploadPhoto(file: File): Promise<string> {
  const form = new FormData();
  form.append("file", file);
  const saved = await api<{ url: string; kind: string }>("/upload", "POST", form);
  if (saved.kind !== "image") throw new Error("Choose a photo: JPG, PNG or WebP.");
  return saved.url;
}

/** The highlighted box with a light bulb on the website. */
const Tip = Node.create({
  name: "tip",
  group: "block",
  content: "inline*",
  parseHTML: () => [{ tag: "aside[data-tip]" }],
  renderHTML: ({ HTMLAttributes }) => ["aside", mergeAttributes(HTMLAttributes, { "data-tip": "" }), 0],
});

const Photo = Image.extend({
  renderHTML: ({ HTMLAttributes: a }) => ["img", { ...a, src: fileUrl(String(a.src)) }],
});

const extensions = [
  StarterKit.configure({
    heading: { levels: [2, 3] },
    code: false,
    codeBlock: false,
    strike: false,
    underline: false,
    link: { openOnClick: false, defaultProtocol: "https" },
  }),
  Tip,
  Photo,
];

function Toolbar({ editor, onPhoto }: { editor: Editor; onPhoto: () => void }) {
  const on = useEditorState({
    editor,
    selector: ({ editor: e }) => ({
      h2: e.isActive("heading", { level: 2 }),
      h3: e.isActive("heading", { level: 3 }),
      bold: e.isActive("bold"),
      italic: e.isActive("italic"),
      link: e.isActive("link"),
      bullets: e.isActive("bulletList"),
      numbers: e.isActive("orderedList"),
      quote: e.isActive("blockquote"),
      tip: e.isActive("tip"),
      undo: e.can().undo(),
      redo: e.can().redo(),
    }),
  });
  const setLink = () => {
    const typed = prompt("Link address (leave empty to remove the link)", editor.getAttributes("link").href ?? "https://");
    if (typed === null) return;
    const href = typed.trim();
    const chain = editor.chain().focus().extendMarkRange("link");
    if (!href || href === "https://") return void chain.unsetLink().run();
    const full = /^(https?:\/\/|mailto:|tel:|\/)/i.test(href) ? href : `https://${href}`;
    if (editor.state.selection.empty && !on.link) {
      const text = { type: "text", text: href, marks: [{ type: "link", attrs: { href: full } }] };
      editor.chain().focus().insertContent(text).run();
    } else chain.setLink({ href: full }).run();
  };
  const button = (label: string, icon: ReactNode, run: () => void, active?: boolean, disabled?: boolean) => (
    <button
      type="button"
      title={label}
      aria-label={label}
      aria-pressed={active}
      disabled={disabled}
      onMouseDown={(e) => e.preventDefault()}
      onClick={run}
    >
      {icon}
    </button>
  );
  const chain = () => editor.chain().focus();
  return (
    <div className="tools" role="toolbar" aria-label="Text style">
      {button("Heading", <Heading2 />, () => chain().toggleHeading({ level: 2 }).run(), on.h2)}
      {button("Small heading", <Heading3 />, () => chain().toggleHeading({ level: 3 }).run(), on.h3)}
      <i />
      {button("Bold", <Bold />, () => chain().toggleBold().run(), on.bold)}
      {button("Italic", <Italic />, () => chain().toggleItalic().run(), on.italic)}
      {button("Link", <LinkIcon />, setLink, on.link)}
      <i />
      {button("Bullet list", <List />, () => chain().toggleBulletList().run(), on.bullets)}
      {button("Numbered list", <ListOrdered />, () => chain().toggleOrderedList().run(), on.numbers)}
      {button("Quote", <Quote />, () => chain().toggleBlockquote().run(), on.quote)}
      {button("Tip box", <Lightbulb />, () => chain().toggleNode("tip", "paragraph").run(), on.tip)}
      {button("Add photo", <ImagePlus />, onPhoto)}
      <i />
      {button("Undo", <Undo2 />, () => chain().undo().run(), undefined, !on.undo)}
      {button("Redo", <Redo2 />, () => chain().redo().run(), undefined, !on.redo)}
    </div>
  );
}

/** The writing area. `content` is only read at the start; changes are reported through `onChange`. */
export function RichEditor({
  content,
  lang,
  onChange,
}: {
  content: JSONContent | null;
  lang: "en" | "hi";
  onChange: (body: JSONContent) => void;
}) {
  const [status, setStatus] = useState("");
  const input = useRef<HTMLInputElement>(null);
  const addPhotos = async (editor: Editor | null, files: File[], at?: number) => {
    if (!editor) return;
    setStatus("Uploading photo…");
    try {
      for (const file of files) {
        const src = await uploadPhoto(file);
        // The writer may have left this language while the photo was uploading.
        if (editor.isDestroyed) return;
        const alt = prompt("Describe this photo in a few words (for people who cannot see it)") ?? "";
        const node = { type: "image", attrs: { src, alt } };
        if (at === undefined) editor.chain().focus().insertContent(node).run();
        else editor.chain().focus().insertContentAt(at, node).run();
      }
      setStatus("");
    } catch (err) {
      setStatus(message(err));
    }
  };
  const photosIn = (data: DataTransfer | null) => [...(data?.files ?? [])].filter((f) => f.type.startsWith("image/"));

  const editor = useEditor({
    extensions,
    content,
    onUpdate: ({ editor: e }) => onChange(e.getJSON()),
    editorProps: {
      attributes: { class: "prose", lang, "aria-label": "Article", role: "textbox", "aria-multiline": "true" },
      // Photos copied from other websites cannot be shown on ours, so they are left out while pasting.
      transformPastedHTML: (html) => html.replace(/<img\b[^>]*>/gi, (tag) => (/src="[^"]*\/uploads\//.test(tag) ? tag : "")),
      handlePaste: (_view, event) => {
        const files = photosIn(event.clipboardData);
        if (!files.length || event.clipboardData?.getData("text/html")) return false;
        void addPhotos(editorRef.current, files);
        return true;
      },
      handleDrop: (view, event, _slice, moved) => {
        const files = photosIn(event.dataTransfer);
        if (moved || !files.length) return false;
        event.preventDefault();
        void addPhotos(editorRef.current, files, view.posAtCoords({ left: event.clientX, top: event.clientY })?.pos);
        return true;
      },
    },
  });
  const editorRef = useRef(editor);
  editorRef.current = editor;

  return (
    <div className="writer">
      <Toolbar editor={editor} onPhoto={() => input.current?.click()} />
      {status && (
        <p className="hint" role="status">
          {status}
        </p>
      )}
      <EditorContent editor={editor} />
      <input
        ref={input}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        hidden
        onChange={(e) => {
          const files = [...(e.target.files ?? [])];
          e.target.value = "";
          if (files.length) void addPhotos(editor, files);
        }}
      />
    </div>
  );
}
