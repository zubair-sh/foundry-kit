import { cn, formatBytes } from "@foundry-kit/utils";
import { FileText, Upload, X } from "lucide-react";
import { useEffect, useRef, useState, type ComponentProps } from "react";
import { Button } from "./button";
import { withField, type FieldShorthandProps } from "./field";
import { useFieldControl } from "./field-context";

export type FileInputLabels = {
  /** Text in the drop area. */
  prompt?: string;
  /** Button that opens the file picker. */
  browse?: string;
  /** Remove button for one file. `{name}` is replaced with the file name. */
  remove?: string;
  /** `{name}` and `{size}` (the limit) are replaced. */
  tooLarge?: string;
  /** `{max}` is replaced. */
  tooMany?: string;
  /** `{name}` is replaced. */
  wrongType?: string;
};

const defaultLabels: Required<FileInputLabels> = {
  prompt: "Drag and drop files here, or",
  browse: "Browse files",
  remove: "Remove {name}",
  tooLarge: "{name} is larger than {size}.",
  tooMany: "You can add up to {max} files.",
  wrongType: "{name} is not an accepted file type.",
};

export type FileInputProps = Omit<
  ComponentProps<"input">,
  "type" | "value" | "defaultValue" | "onChange" | "children"
> &
  FieldShorthandProps & {
    /** Allow several files. Without it, a new file replaces the current one. */
    multiple?: boolean;
    /** Same format as the native attribute: "image/*", ".pdf,.docx", "application/pdf"… */
    accept?: string;
    /** Largest allowed size per file, in bytes. */
    maxSize?: number;
    /** Most files allowed (with `multiple`). */
    maxFiles?: number;
    /** Controlled list of files. */
    value?: File[];
    defaultValue?: File[];
    onFilesChange?: (files: File[]) => void;
    /** Called with messages for files that were not added. */
    onReject?: (messages: string[]) => void;
    /** Text shown by the component; pass translated strings. */
    labels?: FileInputLabels;
  };

function fill(template: string, values: Record<string, string>) {
  return template.replace(/\{(\w+)\}/g, (_, key: string) => values[key] ?? "");
}

function matchesAccept(file: File, accept: string) {
  const name = file.name.toLowerCase();
  const type = file.type.toLowerCase();
  return accept
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean)
    .some((rule) =>
      rule.startsWith(".")
        ? name.endsWith(rule)
        : rule.endsWith("/*")
          ? type.startsWith(rule.slice(0, -1))
          : type === rule,
    );
}

const sameFile = (a: File, b: File) => a.name === b.name && a.size === b.size && a.lastModified === b.lastModified;

/**
 * Drop zone and file list for one or many files, with type, size and count limits.
 * The selected files stay in a real <input type="file">, so plain forms and server actions submit them.
 */
export function FileInput({ label, hint, error, fieldClassName, ...rest }: FileInputProps) {
  return withField({ label, hint, error, fieldClassName }, rest, () => <FileInputControl {...rest} />);
}

function FileInputControl({
  multiple = false,
  accept,
  maxSize,
  maxFiles,
  value,
  defaultValue,
  onFilesChange,
  onReject,
  labels,
  className,
  ...rest
}: Omit<FileInputProps, keyof FieldShorthandProps>) {
  const props = useFieldControl(rest);
  const text = { ...defaultLabels, ...labels };
  const inputRef = useRef<HTMLInputElement>(null);
  const [internal, setInternal] = useState<File[]>(defaultValue ?? []);
  const [errors, setErrors] = useState<string[]>([]);
  const [dragging, setDragging] = useState(false);
  const files = value ?? internal;
  const disabled = Boolean(props.disabled);

  // Keep the native input's FileList in sync so forms submit exactly the files shown.
  useEffect(() => {
    const el = inputRef.current;
    if (!el || typeof DataTransfer === "undefined") return;
    const transfer = new DataTransfer();
    files.forEach((file) => transfer.items.add(file));
    el.files = transfer.files;
  }, [files]);

  function commit(next: File[]) {
    if (value === undefined) setInternal(next);
    onFilesChange?.(next);
  }

  function add(list: FileList | null) {
    if (!list || disabled) return;
    const messages: string[] = [];
    const accepted: File[] = [];
    for (const file of Array.from(list)) {
      if (accept && !matchesAccept(file, accept)) {
        messages.push(fill(text.wrongType, { name: file.name }));
      } else if (maxSize !== undefined && file.size > maxSize) {
        messages.push(fill(text.tooLarge, { name: file.name, size: formatBytes(maxSize) }));
      } else {
        accepted.push(file);
      }
    }

    let next = files;
    if (multiple) {
      next = [...files, ...accepted.filter((file) => !files.some((f) => sameFile(f, file)))];
      if (maxFiles !== undefined && next.length > maxFiles) {
        messages.push(fill(text.tooMany, { max: String(maxFiles) }));
        next = next.slice(0, maxFiles);
      }
    } else if (accepted[0]) {
      next = [accepted[0]];
    }

    setErrors(messages);
    if (messages.length) onReject?.(messages);
    if (next !== files) commit(next);
    else if (inputRef.current) {
      // Nothing new was added: restore the native list the picker just replaced.
      const transfer = new DataTransfer();
      files.forEach((file) => transfer.items.add(file));
      inputRef.current.files = transfer.files;
    }
  }

  function removeAt(index: number) {
    setErrors([]);
    commit(files.filter((_, i) => i !== index));
  }

  return (
    <div data-slot="file-input" className={cn("grid gap-2", className)}>
      <input
        ref={inputRef}
        type="file"
        multiple={multiple}
        accept={accept}
        tabIndex={-1}
        className="sr-only"
        onChange={(event) => add(event.currentTarget.files)}
        {...props}
      />
      <div
        data-slot="file-input-dropzone"
        data-dragging={dragging || undefined}
        data-disabled={disabled || undefined}
        aria-invalid={props["aria-invalid"]}
        onClick={() => !disabled && inputRef.current?.click()}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={(event) => {
          event.preventDefault();
          setDragging(false);
          add(event.dataTransfer.files);
        }}
        className={cn(
          "flex cursor-pointer flex-col items-center gap-2 rounded-lg border border-dashed border-input px-4 py-6 text-center text-sm text-muted-foreground transition-colors hover:bg-accent/50",
          "data-dragging:border-primary data-dragging:bg-primary/5",
          "aria-invalid:border-destructive",
          "data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:bg-transparent",
        )}
      >
        <Upload aria-hidden className="size-6" />
        <p>{text.prompt}</p>
        <Button
          type="button"
          variant="outline"
          size="sm"
          disabled={disabled}
          aria-describedby={props["aria-describedby"]}
          onClick={(event) => {
            event.stopPropagation();
            inputRef.current?.click();
          }}
        >
          {text.browse}
        </Button>
      </div>

      {errors.length > 0 && (
        <ul role="alert" className="grid gap-0.5 text-xs text-destructive">
          {errors.map((message) => (
            <li key={message}>{message}</li>
          ))}
        </ul>
      )}

      {files.length > 0 && (
        <ul data-slot="file-input-list" className="grid gap-1.5">
          {files.map((file, index) => (
            <li
              key={`${file.name}-${file.size}-${file.lastModified}`}
              className="flex items-center gap-3 rounded-md border px-3 py-2 text-sm"
            >
              <FileText aria-hidden className="size-4 shrink-0 text-muted-foreground" />
              <span className="min-w-0 flex-1 truncate">{file.name}</span>
              <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{formatBytes(file.size)}</span>
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                disabled={disabled}
                aria-label={fill(text.remove, { name: file.name })}
                onClick={() => removeAt(index)}
              >
                <X />
              </Button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
