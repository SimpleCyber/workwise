import { Paperclip, Smile, XIcon } from "lucide-react";
import Image from "next/image";
import Quill, { type QuillOptions } from "quill";
import type { Delta, Op } from "quill/core";
import { toast } from "sonner";
import "quill/dist/quill.snow.css";
import {
  type MutableRefObject,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  useMemo,
} from "react";
import { MdSend, MdGroup } from "react-icons/md";
import { PiTextAa } from "react-icons/pi";

import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

import { EmojiPopover } from "./emoji-popover";
import { Hint } from "./hint";

import { useGenerateUploadUrl } from "@/features/upload/api/use-generate-upload-url";
import { useGetUrl } from "@/features/upload/api/use-get-url";
import { useFeatureFlags } from "@/components/feature-flags";

import BlotFormatter from "quill-blot-formatter";

const Embed = Quill.import("blots/embed") as any;

class MentionBlot extends Embed {
  static create(data: { id: string; value: string }) {
    const node = super.create() as HTMLElement;
    node.innerText = `@${data.value}`;
    node.setAttribute("data-id", data.id);
    node.setAttribute("data-value", data.value);
    node.setAttribute("spellcheck", "false");
    node.className =
      "mention cursor-pointer hover:underline bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-400 px-1 py-0.5 rounded-sm font-medium";
    return node;
  }

  static value(node: HTMLElement) {
    return {
      id: node.getAttribute("data-id"),
      value: node.getAttribute("data-value"),
    };
  }
}

MentionBlot.blotName = "mention";
MentionBlot.tagName = "span";

Quill.register(MentionBlot, true);
Quill.register("modules/blotFormatter", BlotFormatter);

type EditorValue = {
  image: File | null;
  body: string;
};

interface EditorProps {
  onSubmit: ({ image, body }: EditorValue) => void;
  onCancel?: () => void;
  placeholder?: string;
  defaultValue?: Delta | Op[];
  disabled?: boolean;
  innerRef?: MutableRefObject<Quill | null>;
  variant?: "create" | "update";
  members?: Array<{
    _id: string;
    user: {
      name?: string;
      image?: string;
      email?: string;
    } | null;
  }>;
}

const Editor = ({
  onCancel,
  onSubmit,
  placeholder = "Write something...",
  defaultValue = [],
  disabled = false,
  innerRef,
  variant = "create",
  members = [],
}: EditorProps) => {
  const { isEnabled } = useFeatureFlags();
  const [text, setText] = useState("");
  const [image, setImage] = useState<File | null>(null);
  const [isToolbarVisible, setIsToolbarVisible] = useState(true);

  const { mutate: generateUploadUrl } = useGenerateUploadUrl();
  const { mutate: getUrl } = useGetUrl();

  const generateUploadUrlRef = useRef(generateUploadUrl);
  const getUrlRef = useRef(getUrl);

  useLayoutEffect(() => {
    generateUploadUrlRef.current = generateUploadUrl;
    getUrlRef.current = getUrl;
  }, [generateUploadUrl, getUrl]);

  // Mention State
  const [mentionState, setMentionState] = useState({
    isOpen: false,
    query: "",
    index: -1,
    bounds: { top: 0, left: 0, bottom: 0, right: 0 },
    selectedIndex: 0,
  });

  const mentionStateRef = useRef(mentionState);
  useEffect(() => {
    mentionStateRef.current = mentionState;
  }, [mentionState]);

  const filteredMembers = useMemo(() => {
    let result: any[] = [];
    const query = mentionState.query.toLowerCase();

    if ("everyone".includes(query) || "all".includes(query) || query === "") {
      result.push({
        isAll: true,
        user: { name: "Everyone", email: "Everyone in this space" },
      });
    }

    const matchedMembers =
      members?.filter(
        (m) =>
          m.user?.name?.toLowerCase().includes(query) ||
          m.user?.email?.toLowerCase().includes(query),
      ) || [];

    result = [...result, ...matchedMembers];
    return result.slice(0, 10);
  }, [members, mentionState.query]);

  const filteredMembersRef = useRef(filteredMembers);
  useEffect(() => {
    filteredMembersRef.current = filteredMembers;
  }, [filteredMembers]);

  const containerRef = useRef<HTMLDivElement>(null);
  const imageElementRef = useRef<HTMLInputElement>(null);
  const quillRef = useRef<Quill | null>(null);
  const justPastedRef = useRef(false);

  const submitRef = useRef(onSubmit);
  const placeholderRef = useRef(placeholder);
  const defaultValueRef = useRef(defaultValue);
  const disabledRef = useRef(disabled);

  useLayoutEffect(() => {
    submitRef.current = onSubmit;
    placeholderRef.current = placeholder;
    defaultValueRef.current = defaultValue;
    disabledRef.current = disabled;
  });

  const insertMentionRef = useRef<(member: any) => void>();
  insertMentionRef.current = (member: any) => {
    const quill = quillRef.current;
    if (!quill) return;

    const { index, query } = mentionStateRef.current;
    const name = member.isAll ? "Everyone" : member.user?.name || "Unknown";
    const id = member.isAll ? "all" : member._id;

    quill.deleteText(index, query.length + 1);
    quill.insertEmbed(index, "mention", { id, value: name }, "user");
    quill.insertText(index + 1, " ", "user");
    quill.setSelection(index + 2, 0);

    setMentionState((prev) => ({
      ...prev,
      isOpen: false,
      query: "",
      index: -1,
      selectedIndex: 0,
    }));
  };

  useEffect(() => {
    if (!containerRef.current) return;

    const container = containerRef.current;
    const editorContainer = container.appendChild(
      container.ownerDocument.createElement("div"),
    );

    const options: QuillOptions = {
      modules: {
        blotFormatter: {
          overlay: {
            style: {
              border: "2px solid #2563eb",
              backgroundColor: "transparent",
            },
          },
        },
        toolbar: [
          ["bold", "italic", "strike", "link"],
          [{ list: "ordered" }, { list: "bullet" }],
        ],
        keyboard: {
          bindings: {
            mentionUp: {
              key: "ArrowUp",
              handler: () => {
                if (mentionStateRef.current.isOpen) {
                  setMentionState((prev) => ({
                    ...prev,
                    selectedIndex: Math.max(0, prev.selectedIndex - 1),
                  }));
                  return false;
                }
                return true;
              },
            },
            mentionDown: {
              key: "ArrowDown",
              handler: () => {
                if (mentionStateRef.current.isOpen) {
                  setMentionState((prev) => ({
                    ...prev,
                    selectedIndex: Math.min(
                      filteredMembersRef.current.length - 1,
                      prev.selectedIndex + 1,
                    ),
                  }));
                  return false;
                }
                return true;
              },
            },
            mentionEscape: {
              key: "Escape",
              handler: () => {
                if (mentionStateRef.current.isOpen) {
                  setMentionState((prev) => ({ ...prev, isOpen: false }));
                  return false;
                }
                return true;
              },
            },
            enter: {
              key: "Enter",
              handler: () => {
                if (justPastedRef.current) {
                  return false;
                }
                if (mentionStateRef.current.isOpen) {
                  const selected =
                    filteredMembersRef.current[
                      mentionStateRef.current.selectedIndex
                    ];
                  if (selected && insertMentionRef.current) {
                    insertMentionRef.current(selected);
                  }
                  return false;
                }

                const text = quill.getText();

                if (!imageElementRef.current || !submitRef.current) return true;

                const addedImage = imageElementRef.current.files?.[0] || null;

                const isEmpty =
                  !addedImage &&
                  text.replace(/<(.|\n)*?>/g, "").trim().length === 0;

                if (isEmpty) return true;

                const body = JSON.stringify(quill.getContents());

                submitRef.current({ body, image: addedImage });
                return false;
              },
            },
            shift_enter: {
              key: "Enter",
              shiftKey: true,
              handler: () => {
                quill.insertText(quill.getSelection()?.index || 0, "\n");
              },
            },
          },
        },
      },
      placeholder: placeholderRef.current,
      theme: "snow",
    };

    const quill = new Quill(editorContainer, options);

    // Hide toolbar by default
    const toolbarElement = container.querySelector(".ql-toolbar");
    if (toolbarElement) {
      toolbarElement.classList.add("hidden");
    }

    quillRef.current = quill;
    if (window.innerWidth >= 768) {
      quillRef.current.focus();
    }

    const handleImageFile = async (file: File) => {
      const uploadToast = toast.loading("Uploading image...");
      try {
        const postUrl = await generateUploadUrlRef.current(
          {},
          { throwError: true },
        );
        if (!postUrl) {
          toast.dismiss(uploadToast);
          return;
        }

        const result = await fetch(postUrl, {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });

        if (!result.ok) throw new Error("Upload failed");

        const { storageId } = await result.json();
        const imageUrl = await getUrlRef.current(
          { storageId },
          { throwError: true },
        );
        toast.dismiss(uploadToast);
        if (!imageUrl) return;

        const range = quill.getSelection(true);
        const index = range ? range.index : Math.max(0, quill.getLength() - 1);

        quill.insertEmbed(index, "image", imageUrl, "user");
        quill.setSelection(index + 1, 0, "user");

        setTimeout(() => {
          const img = container.querySelector(
            `img[src="${imageUrl}"]`,
          ) as HTMLImageElement;
          if (img) {
            img.width = 300;
          }
        }, 50);
      } catch (error) {
        toast.dismiss(uploadToast);
        toast.error("Failed to upload pasted image");
        console.error("Failed to handle image", error);
      }
    };

    // Never allow base64 data:image/... strings into Quill; upload to storage instead
    const QuillDelta = Quill.import("delta") as any;
    quill.clipboard.addMatcher("IMG", (node: any, delta: any) => {
      const src = node?.getAttribute?.("src") || "";
      if (src.startsWith("data:image/")) {
        fetch(src)
          .then((res) => res.blob())
          .then((blob) => {
            const ext = blob.type.split("/")[1] || "png";
            const file = new File([blob], `pasted-image.${ext}`, {
              type: blob.type || "image/png",
            });
            handleImageFile(file);
          })
          .catch((err) => {
            console.error("Failed to convert pasted base64 image", err);
          });
        return new QuillDelta();
      }
      return delta;
    });

    const URL_REGEX = /((?:https?:\/\/|www\.)[^\s<>"']+)/gi;

    const normalizeUrl = (raw: string) =>
      raw.startsWith("http://") || raw.startsWith("https://")
        ? raw
        : `https://${raw}`;

    const insertTextWithLinks = (rawText: string) => {
      const range = quill.getSelection(true);
      let cursor = range ? range.index : Math.max(0, quill.getLength() - 1);
      if (range && range.length > 0) {
        quill.deleteText(range.index, range.length, "user");
      }

      let lastIndex = 0;
      URL_REGEX.lastIndex = 0;
      let match: RegExpExecArray | null;

      while ((match = URL_REGEX.exec(rawText)) !== null) {
        const start = match.index;
        const url = match[0];

        if (start > lastIndex) {
          const plain = rawText.slice(lastIndex, start);
          quill.insertText(cursor, plain, {}, "user");
          cursor += plain.length;
        }

        quill.insertText(cursor, url, { link: normalizeUrl(url) }, "user");
        cursor += url.length;
        lastIndex = start + url.length;
      }

      if (lastIndex < rawText.length) {
        const remaining = rawText.slice(lastIndex);
        quill.insertText(cursor, remaining, {}, "user");
        cursor += remaining.length;
      }

      quill.setSelection(cursor, 0, "user");
    };

    const looksLikeMarkdown = (text: string) =>
      /(^#{1,6}\s|\*\*[^*]+\*\*|~~[^~]+~~|`[^`]+`|\[[^\]]+\]\([^)]+\)|^\s*[-*+]\s+|^\s*\d+\.\s+|^\s*>\s+|^```)/m.test(
        text,
      );

    const insertInlineMarkdown = (
      line: string,
      startCursor: number,
    ): number => {
      let cursor = startCursor;
      const tokenRegex =
        /(\[([^\]]+)\]\((https?:\/\/[^\s)]+|www\.[^\s)]+)\)|\*\*([^*]+)\*\*|__([^_]+)__|~~([^~]+)~~|`([^`]+)`|\*([^*\n]+)\*|((?:https?:\/\/|www\.)[^\s<>"']+))/gi;

      let lastIdx = 0;
      let match: RegExpExecArray | null;
      tokenRegex.lastIndex = 0;

      while ((match = tokenRegex.exec(line)) !== null) {
        if (match.index > lastIdx) {
          const plain = line.slice(lastIdx, match.index);
          quill.insertText(cursor, plain, {}, "user");
          cursor += plain.length;
        }

        if (match[2] && match[3]) {
          // [label](url)
          quill.insertText(
            cursor,
            match[2],
            { link: normalizeUrl(match[3]) },
            "user",
          );
          cursor += match[2].length;
        } else if (match[4] || match[5]) {
          // **bold** or __bold__
          const content = match[4] || match[5];
          quill.insertText(cursor, content, { bold: true }, "user");
          cursor += content.length;
        } else if (match[6]) {
          // ~~strike~~
          quill.insertText(cursor, match[6], { strike: true }, "user");
          cursor += match[6].length;
        } else if (match[7]) {
          // `code`
          quill.insertText(cursor, match[7], { code: true }, "user");
          cursor += match[7].length;
        } else if (match[8]) {
          // *italic*
          quill.insertText(cursor, match[8], { italic: true }, "user");
          cursor += match[8].length;
        } else if (match[9]) {
          // bare URL
          quill.insertText(
            cursor,
            match[9],
            { link: normalizeUrl(match[9]) },
            "user",
          );
          cursor += match[9].length;
        }

        lastIdx = match.index + match[0].length;
      }

      if (lastIdx < line.length) {
        const rest = line.slice(lastIdx);
        quill.insertText(cursor, rest, {}, "user");
        cursor += rest.length;
      }

      return cursor;
    };

    const insertMarkdownIntoQuill = (rawText: string) => {
      const range = quill.getSelection(true);
      let cursor = range ? range.index : Math.max(0, quill.getLength() - 1);
      if (range && range.length > 0) {
        quill.deleteText(range.index, range.length, "user");
      }

      const lines = rawText.replace(/\r\n/g, "\n").split("\n");
      let inCodeBlock = false;

      lines.forEach((rawLine, idx) => {
        const trimmed = rawLine.trim();
        if (trimmed.startsWith("```")) {
          inCodeBlock = !inCodeBlock;
          return;
        }

        if (inCodeBlock) {
          quill.insertText(cursor, rawLine, {}, "user");
          cursor += rawLine.length;
          if (idx < lines.length - 1) {
            quill.insertText(cursor, "\n", { "code-block": true }, "user");
            cursor += 1;
          }
          return;
        }

        const headingMatch = /^(#{1,6})\s+(.*)$/.exec(rawLine);
        const bulletMatch = /^\s*[-*+]\s+(.*)$/.exec(rawLine);
        const orderedMatch = /^\s*\d+\.\s+(.*)$/.exec(rawLine);
        const quoteMatch = /^\s*>\s+(.*)$/.exec(rawLine);

        if (headingMatch) {
          const level = Math.min(headingMatch[1].length, 3);
          const content = headingMatch[2];
          cursor = insertInlineMarkdown(content, cursor);
          quill.insertText(cursor, "\n", { header: level }, "user");
          cursor += 1;
        } else if (bulletMatch) {
          cursor = insertInlineMarkdown(bulletMatch[1], cursor);
          quill.insertText(cursor, "\n", { list: "bullet" }, "user");
          cursor += 1;
        } else if (orderedMatch) {
          cursor = insertInlineMarkdown(orderedMatch[1], cursor);
          quill.insertText(cursor, "\n", { list: "ordered" }, "user");
          cursor += 1;
        } else if (quoteMatch) {
          cursor = insertInlineMarkdown(quoteMatch[1], cursor);
          quill.insertText(cursor, "\n", { blockquote: true }, "user");
          cursor += 1;
        } else {
          cursor = insertInlineMarkdown(rawLine, cursor);
          if (idx < lines.length - 1) {
            quill.insertText(cursor, "\n", {}, "user");
            cursor += 1;
          }
        }
      });

      quill.setSelection(cursor, 0, "user");
    };

    const handlePaste = (e: ClipboardEvent) => {
      const clipboard = e.clipboardData;
      if (!clipboard) return;

      justPastedRef.current = true;
      setTimeout(() => {
        justPastedRef.current = false;
      }, 200);

      const plainText = clipboard.getData("text/plain");
      const htmlText = clipboard.getData("text/html");

      // Upload image when there is no plain text (browsers often also include an <img> HTML snippet)
      if (!plainText.trim()) {
        const items = clipboard.items;
        if (items) {
          for (let i = 0; i < items.length; i++) {
            if (items[i].type.startsWith("image/")) {
              e.preventDefault();
              e.stopPropagation();
              const file = items[i].getAsFile();
              if (file) handleImageFile(file);
              return;
            }
          }
        }
        if (!htmlText) return;
      }

      const hasRichFormattingHtml = Boolean(
        htmlText &&
          /<(strong|b|em|i|u|s|del|h[1-6]|ul|ol|li|blockquote|a)\b/i.test(
            htmlText,
          ),
      );

      // Parse Markdown into formatted Quill blocks/inline styles when pasting Markdown
      if (plainText && !hasRichFormattingHtml && looksLikeMarkdown(plainText)) {
        e.preventDefault();
        e.stopPropagation();
        insertMarkdownIntoQuill(plainText);
        return;
      }

      // If plain text contains any URL (or there's no rich HTML), parse and insert links cleanly
      URL_REGEX.lastIndex = 0;
      const hasUrl = Boolean(plainText && URL_REGEX.test(plainText));
      if (hasUrl || (plainText && !hasRichFormattingHtml)) {
        e.preventDefault();
        e.stopPropagation();
        insertTextWithLinks(plainText);
      }
    };

    const handleDrop = (e: DragEvent) => {
      const items = e.dataTransfer?.items;
      if (!items) return;

      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith("image/")) {
          e.preventDefault();
          e.stopPropagation();
          const file = items[i].getAsFile();
          if (file) handleImageFile(file);
          return;
        }
      }
    };

    quill.root.addEventListener("paste", handlePaste, true);
    quill.root.addEventListener("drop", handleDrop, true);

    if (innerRef) innerRef.current = quill;

    quill.setContents(defaultValueRef.current);
    setText(quill.getText());

    quill.on(Quill.events.TEXT_CHANGE, (delta, oldDelta, source) => {
      setText(quill.getText());

      if (source === "user") {
        // Auto-link URLs when user types a space or newline right after a URL
        const insertedOps = delta.ops || [];
        const lastOp = insertedOps[insertedOps.length - 1];
        if (
          lastOp &&
          typeof lastOp.insert === "string" &&
          (lastOp.insert === " " || lastOp.insert === "\n")
        ) {
          const sel = quill.getSelection();
          if (sel && sel.index > 1) {
            const before = quill.getText(0, sel.index - 1);
            const urlMatch = /((?:https?:\/\/|www\.)[^\s<>"']+)$/.exec(before);
            if (urlMatch) {
              const url = urlMatch[1];
              const startIdx = sel.index - 1 - url.length;
              const existingFormat = quill.getFormat(startIdx, url.length);
              if (!existingFormat.link) {
                quill.formatText(
                  startIdx,
                  url.length,
                  "link",
                  normalizeUrl(url),
                  "silent",
                );
              }
            }
          }
        }

        const range = quill.getSelection();
        if (range) {
          const textBeforeCursor = quill.getText(0, range.index);
          const match = /(?:^|\s)@([A-Za-z0-9ÅÄÖåäö\u00C0-\u017F_.\-@]*)$/.exec(
            textBeforeCursor,
          );

          if (match && match[1].length < 30) {
            const query = match[1];
            const atIndex = range.index - query.length - 1;
            const bounds = quill.getBounds(atIndex);

            if (bounds) {
              setMentionState({
                isOpen: true,
                query,
                index: atIndex,
                bounds: {
                  top: bounds.top,
                  left: bounds.left,
                  bottom: bounds.bottom,
                  right: bounds.right,
                },
                selectedIndex: 0,
              });
            } else {
              setMentionState((prev) =>
                prev.isOpen ? { ...prev, isOpen: false } : prev,
              );
            }
          } else {
            setMentionState((prev) =>
              prev.isOpen ? { ...prev, isOpen: false } : prev,
            );
          }
        }
      } else {
        setMentionState((prev) =>
          prev.isOpen ? { ...prev, isOpen: false } : prev,
        );
      }
    });

    quill.on(Quill.events.SELECTION_CHANGE, (range) => {
      if (!range) {
        setTimeout(
          () =>
            setMentionState((prev) =>
              prev.isOpen ? { ...prev, isOpen: false } : prev,
            ),
          150,
        );
      }
    });

    return () => {
      if (container) container.innerHTML = "";

      quill.off(Quill.events.TEXT_CHANGE);
      quill.off(Quill.events.SELECTION_CHANGE);

      quill.root.removeEventListener("paste", handlePaste, true);
      quill.root.removeEventListener("drop", handleDrop, true);

      if (quillRef) quillRef.current = null;
      if (innerRef) innerRef.current = null;
    };
  }, [innerRef]);

  const toggleToolbar = () => {
    setIsToolbarVisible((current) => !current);

    const toolbarElement = containerRef.current?.querySelector(".ql-toolbar");

    if (toolbarElement) toolbarElement.classList.toggle("hidden");
  };

  const onEmojiSelect = (emoji: string) => {
    const quill = quillRef.current;

    if (!quill) return;

    quill.insertText(quill.getSelection()?.index || 0, emoji);
  };

  const isIOS = /iPad|iPhone|iPod|Mac/.test(navigator.userAgent);

  const isEmpty = !image && text.replace(/<(.|\n)*?>/g, "").trim().length === 0;

  return (
    <div className="flex flex-col w-full ">
      <input
        type="file"
        accept="image/*"
        ref={imageElementRef}
        onChange={(e) => setImage(e.target.files![0])}
        className="hidden"
      />

      <div
        className={cn(
          "flex flex-col rounded-md border border-border bg-background transition focus-within:border-accent-foreground/20 focus-within:shadow-sm",
          disabled && "opacity-50",
        )}
      >
        <div
          ref={containerRef}
          className="h-full ql-container-wrapper relative [&_img]:rounded-md [&_img]:border"
        >
          {mentionState.isOpen && (
            <div
              className="absolute z-[99999] bg-background border border-border rounded-lg shadow-xl w-72 max-w-[calc(100vw-2rem)] max-h-80 overflow-y-auto flex flex-col py-1"
              style={{
                top: (mentionState.bounds.top || 0) - 10,
                left: Math.min(
                  mentionState.bounds.left || 0,
                  Math.max(0, (containerRef.current?.clientWidth || 300) - 260),
                ),
                transform: "translateY(-100%)",
              }}
            >
              <div className="px-3 py-1.5 text-[11px] font-bold text-muted-foreground uppercase tracking-wider select-none">
                People
              </div>
              {filteredMembers.map((member, i) => (
                <div
                  key={member.isAll ? "all" : member._id}
                  className={cn(
                    "flex items-center gap-x-3 px-3 py-2 cursor-pointer transition-colors",
                    i === mentionState.selectedIndex
                      ? "bg-muted"
                      : "hover:bg-muted/50",
                  )}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    if (insertMentionRef.current) {
                      insertMentionRef.current(member);
                    }
                  }}
                  onMouseEnter={() =>
                    setMentionState((prev) => ({ ...prev, selectedIndex: i }))
                  }
                >
                  <div className="flex-shrink-0">
                    {member.isAll ? (
                      <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-600 flex items-center justify-center">
                        <MdGroup className="size-4" />
                      </div>
                    ) : member.user?.image ? (
                      <Image
                        src={member.user.image}
                        alt="Avatar"
                        width={32}
                        height={32}
                        className="w-8 h-8 rounded-full object-cover"
                      />
                    ) : (
                      <div className="w-8 h-8 rounded-full bg-rose-100 dark:bg-rose-900/30 text-rose-600 flex items-center justify-center text-xs font-bold">
                        {member.user?.name?.charAt(0) || "U"}
                      </div>
                    )}
                  </div>
                  <div className="flex flex-col min-w-0">
                    <span className="text-sm font-semibold text-foreground truncate">
                      {member.isAll
                        ? "Everyone"
                        : member.user?.name || "Unknown"}
                    </span>
                    <span className="text-[11px] text-muted-foreground truncate">
                      {member.isAll
                        ? "Everyone in this space"
                        : member.user?.email || ""}
                    </span>
                  </div>
                </div>
              ))}
              {filteredMembers.length === 0 && (
                <div className="px-3 py-4 text-sm text-center text-muted-foreground">
                  No people found
                </div>
              )}
            </div>
          )}
        </div>

        {!!image && (
          <div className="p-2">
            <div className="group/image relative flex size-[62px] items-center justify-center">
              <Hint label="Remove image">
                <button
                  onClick={() => {
                    setImage(null);

                    imageElementRef.current!.value = "";
                  }}
                  className="absolute -right-2.5 -top-2.5 z-[4] flex md:hidden size-6 items-center justify-center rounded-full border-2 border-white bg-black/70 text-white hover:bg-black md:group-hover/image:flex"
                >
                  <XIcon className="size-3.5" />
                </button>
              </Hint>

              <Image
                src={URL.createObjectURL(image)}
                alt="Uploaded image"
                fill
                className="overflow-hidden rounded-xl border object-cover"
              />
            </div>
          </div>
        )}

        <div className="z-[5] flex px-2 pb-2 mt-auto">
          <Hint
            label={isToolbarVisible ? "Hide formatting" : "Show formatting"}
          >
            <Button
              type="button"
              disabled={disabled}
              size="iconSm"
              variant="ghost"
              onClick={toggleToolbar}
            >
              <PiTextAa className="size-4" />
            </Button>
          </Hint>

          {variant === "create" && isEnabled("chat_file_attachments") && (
            <Hint label="Image">
              <Button
                type="button"
                disabled={disabled}
                size="iconSm"
                variant="ghost"
                onClick={() => imageElementRef.current?.click()}
              >
                <Paperclip className="size-4" />
              </Button>
            </Hint>
          )}

          <EmojiPopover onEmojiSelect={onEmojiSelect}>
            <Button
              type="button"
              disabled={disabled}
              size="iconSm"
              variant="ghost"
            >
              <Smile className="size-4" />
            </Button>
          </EmojiPopover>

          {variant === "update" && (
            <div className="ml-auto flex items-center gap-x-2">
              <Button
                variant="outline"
                size="sm"
                onClick={onCancel}
                disabled={disabled}
              >
                Cancel
              </Button>

              <Button
                disabled={disabled || isEmpty}
                onClick={() => {
                  if (!quillRef.current) return;

                  onSubmit({
                    body: JSON.stringify(quillRef.current.getContents()),
                    image,
                  });
                }}
                size="sm"
                className="bg-rose-600 text-white hover:bg-rose-700"
              >
                Save
              </Button>
            </div>
          )}

          {variant === "create" && (
            <Button
              type="button"
              title="Send Message"
              disabled={disabled || isEmpty}
              onClick={() => {
                if (!quillRef.current) return;

                onSubmit({
                  body: JSON.stringify(quillRef.current.getContents()),
                  image,
                });
              }}
              className={cn(
                "ml-auto",
                isEmpty
                  ? "bg-muted text-muted-foreground hover:bg-muted/80"
                  : "bg-rose-600 text-white hover:bg-rose-700",
              )}
              size="iconSm"
            >
              <MdSend className="size-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Editor;
