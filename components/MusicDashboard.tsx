"use client";

import { MusicInsights } from "@/lib/parseTakeout";
import {
  BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell,
} from "recharts";

interface Props {
  data: MusicInsights;
  onReset: () => void;
}

const VIOLET = "#7c3aed";
const VIOLET_LIGHT = "#a78bfa";

function StatCard({ label, value }: { label: string; value: string | number }) {
  return (
    <div className="bg-white/5 rounded-xl p-5 flex flex-col gap-1 border border-white/5">
      <p className="text-white/40 text-xs uppercase tracking-widest">{label}</p>
      <p className="text-2xl font-semibold text-white">{value.toLocaleString()}</p>
    </div>
  );
}

function downloadJson(data: MusicInsights) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "yeti-insights.json";
  a.click();
  URL.revokeObjectURL(url);
}

export default function MusicDashboard({ data, onReset }: Props) {
  const since = data.earliestPlay
    ? new Date(data.earliestPlay).getFullYear()
    : null;

  return (
    <div className="flex flex-col gap-10">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-semibold">Your Music Insights</h2>
          {since && (
            <p className="text-white/40 text-sm mt-1">Based on your history since {since}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => downloadJson(data)}
            className="text-xs text-violet-400 hover:text-violet-300 border border-violet-400/30 hover:border-violet-300/50 rounded-lg px-3 py-1.5 transition-colors"
          >
            Download insights
          </button>
          <button
            onClick={onReset}
            className="text-xs text-white/40 hover:text-white/70 border border-white/10 rounded-lg px-3 py-1.5 transition-colors"
          >
            ← Upload another
          </button>
        </div>
      </div>

      {/* Stats row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard label="Total plays" value={data.totalPlays} />
        <StatCard label="Unique artists" value={data.uniqueArtists} />
        <StatCard label="Library songs" value={data.librarySize || "—"} />
        <StatCard label="Top artist" value={data.topArtists[0]?.name ?? "—"} />
      </div>

      {/* Top Artists */}
      <section>
        <h3 className="text-base font-semibold text-white mb-1">Top Artists</h3>
        <p className="text-white/40 text-xs mb-4">Ranked by number of plays</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.topArtists.slice(0, 10).map((a, i) => (
            <div key={a.name} className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3 border border-white/5">
              <span className="text-white/40 text-xs w-5 text-right shrink-0">{i + 1}</span>
              <span className="flex-1 text-sm font-medium truncate">{a.name}</span>
              <span className="text-violet-400 text-sm font-semibold shrink-0">{a.plays.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Top Songs */}
      <section>
        <h3 className="text-base font-semibold text-white mb-1">Top Songs</h3>
        <p className="text-white/40 text-xs mb-4">Ranked by number of plays</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {data.topSongs.slice(0, 10).map((s, i) => (
            <div key={s.name} className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3 border border-white/5">
              <span className="text-white/40 text-xs w-5 text-right shrink-0">{i + 1}</span>
              <span className="flex-1 text-sm font-medium truncate">{s.name}</span>
              <span className="text-violet-400 text-sm font-semibold shrink-0">{s.plays.toLocaleString()}</span>
            </div>
          ))}
        </div>
      </section>

      {/* Library Artists */}
      {data.topLibraryArtists.length > 0 && (
        <section>
          <h3 className="text-base font-semibold text-white mb-1">Your Library — Top Artists</h3>
          <p className="text-white/40 text-xs mb-4">Artists with the most songs saved in your music library</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.topLibraryArtists.slice(0, 10).map((a, i) => (
              <div key={a.name} className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3 border border-white/5">
                <span className="text-white/40 text-xs w-5 text-right shrink-0">{i + 1}</span>
                <span className="flex-1 text-sm font-medium truncate">{a.name}</span>
                <span className="text-violet-400 text-sm font-semibold shrink-0">{a.plays} songs</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Top Albums */}
      {data.topAlbums.length > 0 && (
        <section>
          <h3 className="text-base font-semibold text-white mb-1">Your Library — Top Albums</h3>
          <p className="text-white/40 text-xs mb-4">Albums you've saved the most songs from</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {data.topAlbums.slice(0, 10).map((a, i) => (
              <div key={a.name} className="flex items-center gap-3 bg-white/5 rounded-xl px-4 py-3 border border-white/5">
                <span className="text-white/40 text-xs w-5 text-right shrink-0">{i + 1}</span>
                <span className="flex-1 text-sm font-medium truncate">{a.name}</span>
                <span className="text-violet-400 text-sm font-semibold shrink-0">{a.plays} songs</span>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Listening by hour */}
      <section>
        <h3 className="text-base font-semibold text-white mb-1">When You Listen</h3>
        <p className="text-white/40 text-xs mb-4">Plays by hour of day (local time)</p>
        <div className="bg-white/5 rounded-xl p-5 border border-white/5">
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={data.byHour} barSize={10}>
              <XAxis
                dataKey="hour"
                tickLine={false}
                axisLine={false}
                tick={{ fill: "#ffffff60", fontSize: 11 }}
                tickFormatter={(h) => `${h}:00`}
                interval={3}
              />
              <YAxis hide />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, fontSize: 12 }}
                labelFormatter={(h) => `${h}:00`}
                formatter={(v) => [v, "plays"]}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {data.byHour.map((entry, i) => (
                  <Cell key={i} fill={entry.count === Math.max(...data.byHour.map(x => x.count)) ? VIOLET_LIGHT : VIOLET} fillOpacity={0.7} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Listening by day of week */}
      <section>
        <h3 className="text-base font-semibold text-white mb-1">Day of the Week</h3>
        <p className="text-white/40 text-xs mb-4">Which days you listen most</p>
        <div className="bg-white/5 rounded-xl p-5 border border-white/5">
          <ResponsiveContainer width="100%" height={160}>
            <BarChart data={data.byDayOfWeek} barSize={24}>
              <XAxis dataKey="day" tickLine={false} axisLine={false} tick={{ fill: "#ffffff60", fontSize: 12 }} />
              <YAxis hide />
              <Tooltip
                cursor={{ fill: "rgba(255,255,255,0.04)" }}
                contentStyle={{ background: "#1a1a1a", border: "1px solid #333", borderRadius: 8, fontSize: 12 }}
                formatter={(v) => [v, "plays"]}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]}>
                {data.byDayOfWeek.map((entry, i) => (
                  <Cell key={i} fill={entry.count === Math.max(...data.byDayOfWeek.map(x => x.count)) ? VIOLET_LIGHT : VIOLET} fillOpacity={0.7} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>
    </div>
  );
}
