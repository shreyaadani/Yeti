"use client";

import { useState, useCallback } from "react";
import UploadZone from "@/components/UploadZone";
import MusicDashboard from "@/components/MusicDashboard";
import { parseTakeoutZip, MusicInsights } from "@/lib/parseTakeout";

export default function Home() {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [insights, setInsights] = useState<MusicInsights | null>(null);

  const handleFile = useCallback(async (file: File) => {
    setLoading(true);
    setError(null);
    try {
      const data = await parseTakeoutZip(file);
      setInsights(data);
    } catch (e: unknown) {
      setError(e instanceof Error ? e.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }, []);

  return (
    <main className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="border-b border-white/5 px-6 py-4 flex items-center justify-between">
        <span className="font-semibold tracking-tight text-lg">
          🧊 yeti
        </span>
        <span className="text-white/30 text-xs">100% private · no uploads · no servers</span>
      </nav>

      <div className="flex-1 max-w-4xl w-full mx-auto px-6 py-12">
        {!insights ? (
          <div className="flex flex-col gap-10">
            {/* Hero */}
            <div className="flex flex-col gap-3">
              <h1 className="text-4xl font-semibold tracking-tight">
                Your data, <span className="text-violet-400">your insights.</span>
              </h1>
              <p className="text-white/50 text-lg max-w-xl">
                Upload your Google Takeout zip and get beautiful insights about your listening habits, watch history, and more — processed entirely in your browser.
              </p>
            </div>

            {/* Steps */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {[
                { n: "01", title: "Export from Google", desc: "Go to takeout.google.com → select YouTube & YouTube Music → history + music" },
                { n: "02", title: "Drop the zip here", desc: "No account needed. Your file never leaves your device." },
                { n: "03", title: "Explore your stats", desc: "Top artists, listening patterns, all-time favorites and more." },
              ].map((s) => (
                <div key={s.n} className="bg-white/5 rounded-xl p-5 border border-white/5 flex flex-col gap-2">
                  <span className="text-violet-400 text-xs font-semibold tracking-widest">{s.n}</span>
                  <p className="font-medium text-sm">{s.title}</p>
                  <p className="text-white/40 text-xs leading-relaxed">{s.desc}</p>
                </div>
              ))}
            </div>

            <UploadZone onFile={handleFile} loading={loading} />

            {error && (
              <div className="bg-red-950/40 border border-red-800/40 rounded-xl p-4 text-red-300 text-sm">
                {error}
              </div>
            )}
          </div>
        ) : (
          <MusicDashboard data={insights} onReset={() => setInsights(null)} />
        )}
      </div>
    </main>
  );
}
