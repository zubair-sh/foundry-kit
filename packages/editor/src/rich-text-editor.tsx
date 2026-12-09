import { Button, useFieldContext, useFieldControl, withField, type FieldShorthandProps } from "@foundry-kit/ui";
import { cn } from "@foundry-kit/utils";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor, useEditorState, type Editor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import {
  Bold,
  Heading2,
  Heading3,
  Italic,
  Link as LinkIcon,
  List,
  ListOrdered,
  Quote,
  Redo,
  Strikethrough,
  Underline,
  Undo,
} from "lucide-react";
import { useEffect, useState, useSyncExternalStore, type ReactNode } from "react";

export type RichTextTool =
  | "bold"
  | "italic"
  | "underline"
  | "strike"
  | "heading2"
  | "heading3"
  | "bulletList"
  | "orderedList"
  | "blockquote"
  | "link"
  | "undo"
  | "redo";

export type RichTextLabels = Partial<Record<RichTextTool, string>> & {
  /** Accessible name of the toolbar. */
  toolbar?: string;
  /** Prompt shown when adding a link. */
  linkPrompt?: string;
};

const defaultLabels: Required<RichTextLabels> = {
  toolbar: "Formatting",
  bold: "Bold",
  italic: "Italic",
  underline: "Underline",
  strike: "Strikethrough",
  heading2: "Heading",
  heading3: "Subheading",
  bulletList: "Bulleted list",
  orderedList: "Numbered list",
  blockquote: "Quote",
  link: "Link",
  linkPrompt: "Link address (leave empty to remove)",
  undo: "Undo",
  redo: "Redo",
};

const allTools: RichTextTool[] = [
  "bold",
  "italic",
  "underline",
  "strike",
  "heading2",
  "heading3",
  "bulletList",
  "orderedList",
  "blockquote",
  "link",
  "undo",
  "redo",
];

/** Tools that start a new group in the toolbar (a divider is drawn before them). */
const groupStarts = new Set<RichTextTool>(["heading2", "bulletList", "link", "undo"]);

const icons: Record<RichTextTool, ReactNode> = {
  bold: <Bold />,
  italic: <Italic />,
  underline: <Underline />,
  strike: <Strikethrough />,
  heading2: <Heading2 />,
  heading3: <Heading3 />,
  bulletList: <List />,
  orderedList: <ListOrdered />,
  blockquote: <Quote />,
  link: <LinkIcon />,
  undo: <Undo className="rtl:-scale-x-100" />,
  redo: <Redo className="rtl:-scale-x-100" />,
};

export type RichTextEditorProps = FieldShorthandProps & {
  /** HTML. Controlled when set; pair with onChange. */
  value?: string;
  defaultValue?: string;
  /** Called with the HTML on every change; an empty editor gives "". */
  onChange?: (html: string) => void;
  onBlur?: () => void;
  /** Submit the HTML with plain forms and server actions under this name. */
  name?: string;
  placeholder?: string;
  disabled?: boolean;
  required?: boolean;
  /** Which buttons to show, in order. Defaults to all. */
  tools?: RichTextTool[];
  /** Toolbar text; pass translated strings. */
  labels?: RichTextLabels;
  id?: string;
  className?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
};

const contentClasses = cn(
  "min-h-32 px-3 py-2 text-sm outline-none",
  "[&_p]:my-2 [&>*:first-child]:mt-0 [&>*:last-child]:mb-0",
  "[&_h2]:mt-4 [&_h2]:mb-2 [&_h2]:text-xl [&_h2]:font-semibold",
  "[&_h3]:mt-3 [&_h3]:mb-1.5 [&_h3]:text-lg [&_h3]:font-semibold",
  "[&_li_p]:my-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:ps-6 [&_ul]:my-2 [&_ul]:list-disc [&_ul]:ps-6",
  "[&_blockquote]:my-2 [&_blockquote]:border-s-2 [&_blockquote]:ps-3 [&_blockquote]:text-muted-foreground",
  "[&_a]:text-primary [&_a]:underline [&_a]:underline-offset-4",
  "[&_code]:rounded [&_code]:bg-muted [&_code]:px-1 [&_code]:py-0.5 [&_code]:font-mono [&_code]:text-xs",
  "[&_hr]:my-4 [&_hr]:border-border",
  // Placeholder text on the empty first paragraph.
  "[&_.is-editor-empty:first-child]:before:pointer-events-none [&_.is-editor-empty:first-child]:before:float-start [&_.is-editor-empty:first-child]:before:h-0 [&_.is-editor-empty:first-child]:before:text-muted-foreground [&_.is-editor-empty:first-child]:before:content-[attr(data-placeholder)]",
);

function getHtml(editor: Editor) {
  return editor.isEmpty ? "" : editor.getHTML();
}

/**
 * Rich text editor (headings, lists, quotes, links, bold/italic/underline/strike, undo/redo) that reads and writes HTML.
 * Works inside <Field> or with `label`/`hint`/`error`, with React Hook Form via <FormField>, and with plain forms via `name`.
 * Sanitize the HTML on the server before rendering it elsewhere.
 */
export function RichTextEditor({ label, hint, error, fieldClassName, ...rest }: RichTextEditorProps) {
  return withField({ label, hint, error, fieldClassName }, rest, () => <RichTextEditorControl {...rest} />);
}

const subscribeNoop = () => () => {};

/**
 * Tiptap creates random ids while rendering, which prerendering (and hydration) rejects. Render a static shell
 * on the server and during hydration, then the real editor once on the client.
 */
function RichTextEditorControl(props: Omit<RichTextEditorProps, keyof FieldShorthandProps>) {
  const isClient = useSyncExternalStore(
    subscribeNoop,
    () => true,
    () => false,
  );
  if (isClient) return <EditorBody {...props} />;
  return (
    <div
      data-slot="rich-text-editor"
      aria-busy="true"
      className={cn("overflow-hidden rounded-md border border-input shadow-xs", props.className)}
    >
      <div className="h-10 border-b bg-muted/40" />
      <div className={contentClasses} />
      {props.name && <input type="hidden" name={props.name} value={props.value ?? props.defaultValue ?? ""} />}
    </div>
  );
}

function EditorBody({
  value,
  defaultValue = "",
  onChange,
  onBlur,
  name,
  placeholder,
  tools = allTools,
  labels,
  className,
  ...rest
}: Omit<RichTextEditorProps, keyof FieldShorthandProps>) {
  const field = useFieldContext();
  const control = useFieldControl(rest);
  const text = { ...defaultLabels, ...labels };
  const [html, setHtml] = useState(value ?? defaultValue);
  const disabled = Boolean(control.disabled);

  const editor = useEditor({
    // Render on the client only, so server and client HTML match.
    immediatelyRender: false,
    extensions: [
      StarterKit.configure({
        heading: { levels: [2, 3] },
        link: { openOnClick: false, autolink: true, defaultProtocol: "https" },
      }),
      Placeholder.configure({ placeholder: placeholder ?? "" }),
    ],
    content: value ?? defaultValue,
    editable: !disabled,
    editorProps: {
      attributes: {
        class: contentClasses,
        role: "textbox",
        "aria-multiline": "true",
        ...(control.id ? { id: control.id } : {}),
        ...(field ? { "aria-labelledby": field.labelId } : {}),
        ...(control["aria-describedby"] ? { "aria-describedby": control["aria-describedby"] } : {}),
        ...(control["aria-invalid"] ? { "aria-invalid": "true" } : {}),
        ...(control.required ? { "aria-required": "true" } : {}),
      },
    },
    onUpdate: ({ editor }) => {
      const next = getHtml(editor);
      setHtml(next);
      onChange?.(next);
    },
    onBlur: () => onBlur?.(),
  });

  // Controlled: apply outside changes (form reset, loaded data) without echoing them back.
  useEffect(() => {
    if (!editor || value === undefined || value === getHtml(editor)) return;
    editor.commands.setContent(value, { emitUpdate: false });
  }, [editor, value]);

  useEffect(() => {
    editor?.setEditable(!disabled);
  }, [editor, disabled]);

  const active = useEditorState({
    editor,
    selector: ({ editor }) =>
      editor
        ? {
            bold: editor.isActive("bold"),
            italic: editor.isActive("italic"),
            underline: editor.isActive("underline"),
            strike: editor.isActive("strike"),
            heading2: editor.isActive("heading", { level: 2 }),
            heading3: editor.isActive("heading", { level: 3 }),
            bulletList: editor.isActive("bulletList"),
            orderedList: editor.isActive("orderedList"),
            blockquote: editor.isActive("blockquote"),
            link: editor.isActive("link"),
            undo: editor.can().undo(),
            redo: editor.can().redo(),
          }
        : null,
  });

  function run(tool: RichTextTool) {
    if (!editor) return;
    const chain = editor.chain().focus();
    switch (tool) {
      case "bold":
        return chain.toggleBold().run();
      case "italic":
        return chain.toggleItalic().run();
      case "underline":
        return chain.toggleUnderline().run();
      case "strike":
        return chain.toggleStrike().run();
      case "heading2":
        return chain.toggleHeading({ level: 2 }).run();
      case "heading3":
        return chain.toggleHeading({ level: 3 }).run();
      case "bulletList":
        return chain.toggleBulletList().run();
      case "orderedList":
        return chain.toggleOrderedList().run();
      case "blockquote":
        return chain.toggleBlockquote().run();
      case "undo":
        return chain.undo().run();
      case "redo":
        return chain.redo().run();
      case "link": {
        const current = editor.getAttributes("link").href as string | undefined;
        const href = window.prompt(text.linkPrompt, current ?? "https://");
        if (href === null) return;
        if (href.trim() === "" || href.trim() === "https://") return chain.extendMarkRange("link").unsetLink().run();
        return chain.extendMarkRange("link").setLink({ href: href.trim() }).run();
      }
    }
  }

  return (
    <div
      data-slot="rich-text-editor"
      data-disabled={disabled || undefined}
      className={cn(
        "overflow-hidden rounded-md border border-input shadow-xs transition-[color,box-shadow]",
        "focus-within:border-ring focus-within:ring-[3px] focus-within:ring-ring/50",
        control["aria-invalid"] && "border-destructive",
        disabled && "opacity-50",
        className,
      )}
    >
      <div
        role="toolbar"
        aria-label={text.toolbar}
        aria-controls={control.id}
        className="flex flex-wrap items-center gap-0.5 border-b bg-muted/40 p-1"
      >
        {tools.map((tool, index) => {
          const isHistory = tool === "undo" || tool === "redo";
          return (
            <span key={tool} className="flex items-center">
              {index > 0 && groupStarts.has(tool) && <span aria-hidden className="mx-1 h-5 w-px bg-border" />}
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={text[tool]}
                title={text[tool]}
                aria-pressed={isHistory ? undefined : Boolean(active?.[tool])}
                disabled={disabled || !editor || (isHistory && !active?.[tool])}
                // Keep the selection in the editor when clicking a button.
                onMouseDown={(event) => event.preventDefault()}
                onClick={() => run(tool)}
                className="aria-pressed:bg-accent aria-pressed:text-accent-foreground"
              >
                {icons[tool]}
              </Button>
            </span>
          );
        })}
      </div>
      {editor ? <EditorContent editor={editor} /> : <div aria-hidden className="min-h-32" />}
      {name && <input type="hidden" name={name} value={value ?? html} />}
    </div>
  );
}
