"use client";

import { useRef, useState } from "react";
import { KINDS, size, trouble } from "@/lib/files";

// Choose files or drop them here. `onChange` gets the whole new list.
export default function FileDrop({ files, onChange, disabled }) {
  const input = useRef(null);
  const [over, setOver] = useState(false);
  const [problem, setProblem] = useState("");

  const add = (more) => {
    const fresh = [...more].filter((f) => !files.some((g) => g.name === f.name && g.size === f.size));
    const next = [...files, ...fresh];
    const wrong = trouble(next);
    setProblem(wrong);
    if (!wrong) onChange(next);
  };

  return (
    <div className="drop-field">
      <label
        className="drop"
        data-over={over || undefined}
        onDragOver={(e) => { e.preventDefault(); setOver(true); }}
        onDragLeave={() => setOver(false)}
        onDrop={(e) => { e.preventDefault(); setOver(false); if (!disabled) add(e.dataTransfer.files); }}
      >
        <input ref={input} type="file" multiple disabled={disabled} accept={KINDS.map((k) => `.${k}`).join()} aria-describedby="drop-help" onChange={(e) => { add(e.target.files); e.target.value = ""; }} />
        <svg viewBox="0 0 44 52" aria-hidden="true"><path d="M4 4h24l12 12v32H4zM28 4v12h12" /><path className="drop-arrow" d="M22 41V25m-7 7 7-7 7 7" /></svg>
        <span><b>Add your CV or certificates</b><small id="drop-help">Tap to choose, or drop files here. PDF, Word, JPG or PNG, up to 3 files and 4 MB in all.</small></span>
      </label>
      <p className="drop-problem" role="alert">{problem}</p>
      {files.length > 0 && (
        <ul className="drop-list">
          {files.map((f) => (
            <li key={f.name + f.size}>
              <span>{f.name}</span><small>{size(f.size)}</small>
              <button type="button" disabled={disabled} aria-label={`Remove ${f.name}`} onClick={() => { setProblem(""); onChange(files.filter((g) => g !== f)); }}>Remove</button>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
