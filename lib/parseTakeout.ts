import JSZip from "jszip";

export interface HistoryEntry {
  title: string;
  titleUrl?: string;
  time: string; // ISO string
  subtitles?: { name: string; url?: string }[];
}

export interface ArtistStat {
  name: string;
  plays: number;
}

export interface DayHourStat {
  hour: number;
  count: number;
}

export interface DayOfWeekStat {
  day: string;
  count: number;
}

export interface MusicInsights {
  totalPlays: number;
  uniqueArtists: number;
  topArtists: ArtistStat[];
  topSongs: ArtistStat[];
  byHour: DayHourStat[];
  byDayOfWeek: DayOfWeekStat[];
  earliestPlay: string;
  latestPlay: string;
  // Library
  librarySize: number;
  topLibraryArtists: ArtistStat[];
  topAlbums: ArtistStat[];
}

const DAYS = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

// Generic YouTube auto-channel names that aren't real artists
const JUNK_ARTISTS = new Set([
  "release", "various artists", "various", "soundtrack", "original soundtrack",
  "ost", "topic", "youtube music", "auto-generated",
]);

/** Decode a Uint8Array as UTF-8, stripping BOM if present */
function decodeUtf8(bytes: Uint8Array): string {
  const decoder = new TextDecoder("utf-8");
  const text = decoder.decode(bytes);
  // Strip UTF-8 BOM if present
  return text.charCodeAt(0) === 0xfeff ? text.slice(1) : text;
}

/** Full CSV parser: handles quoted fields, escaped quotes, CRLF, and Unicode */
function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cur = "";
  let inQuotes = false;
  let i = 0;

  while (i < text.length) {
    const ch = text[i];

    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') { cur += '"'; i += 2; continue; } // escaped quote
        inQuotes = false;
      } else {
        cur += ch;
      }
    } else {
      if (ch === '"') {
        inQuotes = true;
      } else if (ch === ",") {
        row.push(cur.trim());
        cur = "";
      } else if (ch === "\r" || ch === "\n") {
        if (ch === "\r" && text[i + 1] === "\n") i++; // skip \n of \r\n
        row.push(cur.trim());
        cur = "";
        if (row.some(Boolean)) rows.push(row);
        row = [];
      } else {
        cur += ch;
      }
    }
    i++;
  }

  // last field
  row.push(cur.trim());
  if (row.some(Boolean)) rows.push(row);

  return rows;
}

function parseLibraryCsv(bytes: Uint8Array): { librarySize: number; topLibraryArtists: ArtistStat[]; topAlbums: ArtistStat[] } {
  const text = decodeUtf8(bytes);
  const rows = parseCsv(text);
  if (rows.length < 2) return { librarySize: 0, topLibraryArtists: [], topAlbums: [] };

  const headers = rows[0].map(h => h.toLowerCase());
  const albumIdx = headers.findIndex(h => h.includes("album"));
  const artistIdxs = headers.reduce<number[]>((acc, h, i) => {
    if (h.includes("artist")) acc.push(i);
    return acc;
  }, []);

  const artistCounts: Record<string, number> = {};
  const albumCounts: Record<string, number> = {};
  let songCount = 0;

  for (let i = 1; i < rows.length; i++) {
    const cols = rows[i];
    if (!cols.some(Boolean)) continue;
    songCount++;

    for (const idx of artistIdxs) {
      const name = cols[idx]?.trim();
      if (name && !JUNK_ARTISTS.has(name.toLowerCase())) {
        artistCounts[name] = (artistCounts[name] ?? 0) + 1;
      }
    }

    if (albumIdx >= 0) {
      const album = cols[albumIdx]?.trim();
      if (album) albumCounts[album] = (albumCounts[album] ?? 0) + 1;
    }
  }

  const topLibraryArtists = Object.entries(artistCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name, plays]) => ({ name, plays }));

  const topAlbums = Object.entries(albumCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name, plays]) => ({ name, plays }));

  return { librarySize: songCount, topLibraryArtists, topAlbums };
}

export async function parseTakeoutZip(file: File): Promise<MusicInsights> {
  const zip = await JSZip.loadAsync(file);

  // Log all files so we can discover what data is available
  console.log("📦 Files in zip:", Object.keys(zip.files).filter(p => !p.endsWith("/")));

  // Find files
  let historyJson: string | null = null;
  let libraryCsv: Uint8Array | null = null;

  for (const [path, zipEntry] of Object.entries(zip.files)) {
    const lp = path.toLowerCase();
    if (lp.includes("watch-history.json")) {
      historyJson = await zipEntry.async("string");
    } else if (lp.includes("music library songs.csv")) {
      libraryCsv = await zipEntry.async("uint8array");
    }
  }

  if (!historyJson) {
    throw new Error(
      "Could not find watch-history.json. Make sure you exported 'history' in your Takeout."
    );
  }

  const entries: HistoryEntry[] = JSON.parse(historyJson);

  const musicEntries = entries.filter(
    (e) =>
      e.subtitles &&
      e.subtitles.length > 0 &&
      e.titleUrl?.includes("music.youtube.com")
  );

  const workingEntries = musicEntries.length > 0 ? musicEntries : entries;

  const artistCounts: Record<string, number> = {};
  const songCounts: Record<string, number> = {};
  const hourCounts: Record<number, number> = {};
  const dayCounts: Record<number, number> = {};
  const dates: Date[] = [];

  for (const entry of workingEntries) {
    const rawArtist = entry.subtitles?.[0]?.name;
    const artist = rawArtist?.replace(/\s*-\s*Topic$/i, "").trim();
    if (artist && !JUNK_ARTISTS.has(artist.toLowerCase())) {
      artistCounts[artist] = (artistCounts[artist] ?? 0) + 1;
    }

    const songTitle = entry.title.replace(/^Watched\s+/i, "");
    songCounts[songTitle] = (songCounts[songTitle] ?? 0) + 1;

    const d = new Date(entry.time);
    if (!isNaN(d.getTime())) {
      dates.push(d);
      hourCounts[d.getHours()] = (hourCounts[d.getHours()] ?? 0) + 1;
      dayCounts[d.getDay()] = (dayCounts[d.getDay()] ?? 0) + 1;
    }
  }

  const topArtists = Object.entries(artistCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name, plays]) => ({ name, plays }));

  const topSongs = Object.entries(songCounts)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 20)
    .map(([name, plays]) => ({ name, plays }));

  const byHour: DayHourStat[] = Array.from({ length: 24 }, (_, i) => ({
    hour: i,
    count: hourCounts[i] ?? 0,
  }));

  const byDayOfWeek: DayOfWeekStat[] = DAYS.map((day, i) => ({
    day,
    count: dayCounts[i] ?? 0,
  }));

  dates.sort((a, b) => a.getTime() - b.getTime());

  const libraryData = libraryCsv
    ? parseLibraryCsv(libraryCsv)
    : { librarySize: 0, topLibraryArtists: [], topAlbums: [] };

  return {
    totalPlays: workingEntries.length,
    uniqueArtists: Object.keys(artistCounts).length,
    topArtists,
    topSongs,
    byHour,
    byDayOfWeek,
    earliestPlay: dates[0]?.toISOString() ?? "",
    latestPlay: dates[dates.length - 1]?.toISOString() ?? "",
    ...libraryData,
  };
}
