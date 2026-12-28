"use client";
import CodeMirror, {
  EditorView,
  Decoration,
  type Extension,
} from "@uiw/react-codemirror";
import { javascript } from "@codemirror/lang-javascript";
import { useEffect, useMemo, useState } from "react";
const js = javascript();
export default function Source({
  value,
  onChange,
  line = 0,
  language = js,
  light = false,
  disabled = false,
  height = 420,
}: {
  value: string;
  onChange: (s: string) => void;
  line?: number;
  language?: Extension;
  light?: boolean;
  disabled?: boolean;
  height?: number;
}) {
  const [view, setView] = useState<EditorView>();
  const extensions = useMemo(
    () => [
      language,
      EditorView.decorations.of((v) => {
        if (!line || line > v.state.doc.lines) return Decoration.none;
        return Decoration.set([
          Decoration.line({ class: "executing" }).range(
            v.state.doc.line(line).from,
          ),
        ]);
      }),
    ],
    [language, line],
  );
  useEffect(() => {
    if (view && line && line <= view.state.doc.lines)
      view.requestMeasure({
        read: (v) =>
          line <= v.state.doc.lines
            ? v.lineBlockAt(v.state.doc.line(line).from).top
            : 0,
        write: (top, v) => {
          const area = v.scrollDOM;
          if (
            top < area.scrollTop ||
            top + 45 > area.scrollTop + area.clientHeight
          )
            area.scrollTop = Math.max(0, top - area.clientHeight / 3);
        },
      });
  }, [view, line]);
  return (
    <CodeMirror
      value={value}
      height={height + "px"}
      onCreateEditor={setView}
      extensions={extensions}
      editable={!disabled}
      onChange={onChange}
      theme={light ? "light" : "dark"}
    />
  );
}
