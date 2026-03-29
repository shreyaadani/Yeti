"use client";

import { useCallback, useState } from "react";

interface Props {
  onFile: (file: File) => void;
  loading: boolean;
}

export default function UploadZone({ onFile, loading }: Props) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      setDragging(false);
      const file = e.dataTransfer.files[0];
      if (file) onFile(file);
    },
    [onFile]
  );

  return (
    <div
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
      className={`relative border-2 border-dashed rounded-2xl p-16 text-center transition-all cursor-pointer
        ${dragging ? "border-violet-400 bg-violet-950/20" : "border-white/10 hover:border-white/25"}`}
      onClick={() => document.getElementById("zip-input")?.click()}
    >
      <input
        id="zip-input"
        type="file"
        accept=".zip"
        className="hidden"
        onChange={(e) => { const f = e.target.files?.[0]; if (f) onFile(f); }}
      />
      {loading ? (
        <div className="flex flex-col items-center gap-4">
          <div className="w-10 h-10 border-2 border-violet-400 border-t-transparent rounded-full animate-spin" />
          <p className="text-white/50 text-sm">Crunching your data...</p>
        </div>
      ) : (
        <div className="flex flex-col items-center gap-3">
          <span className="text-5xl">🗂️</span>
          <p className="text-white font-medium text-lg">Drop your Takeout zip here</p>
          <p className="text-white/40 text-sm max-w-sm">
            Your data never leaves your browser. Everything is processed locally.
          </p>
          <span className="mt-2 px-4 py-1.5 bg-violet-600 hover:bg-violet-500 rounded-lg text-sm font-medium transition-colors">
            Choose file
          </span>
        </div>
      )}
    </div>
  );
}
