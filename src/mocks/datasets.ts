import type { ContentRecord } from "./db";
import { thumbnail } from "./thumbnails";

/** break-ui stress datasets. Dev only: selected with `?data=` and never in the demo build's default. */
export const DATASETS = ["demo", "worst", "empty", "one", "huge"] as const;
export type Dataset = (typeof DATASETS)[number];

type Ids = { harbor: string; kilo: string; demo: ContentRecord[] };

const base = (workspaceId: string, id: string, i: number): ContentRecord => ({
  id,
  workspaceId,
  title: "Untitled",
  description: null,
  thumbnailUrl: thumbnail(i),
  type: "ARTICLE",
  publicationStatus: "DRAFT",
  visibility: "PRIVATE",
  processingStatus: "READY",
  processingProgress: null,
  updatedAt: "2026-12-07T10:00:00.000Z",
});

const now = () => new Date().toISOString();

/** Realistic worst cases, spread across the first rows: each row breaks a different thing. */
function worst(ws: string): ContentRecord[] {
  const rows: Partial<ContentRecord>[] = [
    // 120 chars: the server's maximum title length.
    { title: "Live: council approves the long-delayed harbour expansion after a fourteen-hour overnight session, with full reaction", updatedAt: now(), publicationStatus: "PUBLISHED", visibility: "PUBLIC" },
    // Unbreakable: an uploaded file name used as the title.
    { title: "Benachrichtigungseinstellungen_Datenschutzrichtlinie_Überarbeitung_2026-12-08_FINAL_v12.mp4", type: "VIDEO", processingStatus: "PROCESSING", processingProgress: 0 },
    { title: "Q3", description: "   ", type: "IMAGE" },
    { title: "Đặng Thị Ngọc Hân: phỏng vấn đặc biệt về nghề cá ở vịnh Hạ Long", type: "PODCAST", visibility: "UNLISTED" },
    { title: "نور الهدى عبد الرحمن — مقابلة خاصة حول مستقبل الميناء", description: "مقابلة مطولة مع مديرة الميناء حول خطط التوسعة.", publicationStatus: "PUBLISHED", visibility: "PUBLIC" },
    { title: "👩🏽‍💻 Priya on shipping the new CMS 🚢", updatedAt: "2026-12-09T09:00:00.000Z" }, // a future date (clock skew)
    { title: "<script>alert(1)</script> &amp; **bold** in a headline", description: "<b>Not bold</b> &lt;escaped&gt;" },
    { title: "Line one of a pasted headline\nLine two of the same headline", type: "ARTICLE" },
    { title: "Long description", description: "The harbour authority's annual report runs to 312 pages. ".repeat(9).slice(0, 500), updatedAt: "2023-03-14T08:00:00.000Z" },
    { title: "Thumbnail URL that 404s", thumbnailUrl: "/thumbs/missing-2026.jpg", type: "VIDEO", processingStatus: "FAILED" },
    { title: "Tall portrait thumbnail", thumbnailUrl: thumbnail(4, "0 0 200 4000"), type: "IMAGE", publicationStatus: "PUBLISHED", visibility: "UNLISTED" },
    { title: "Unix epoch timestamp", updatedAt: "1970-01-01T00:00:00.000Z", processingStatus: "PROCESSING", processingProgress: 100 },
  ];
  return rows.map((r, i) => ({ ...base(ws, `w${ws.slice(3, 5)}_${String(i + 1).padStart(2, "0")}`, i), ...r }));
}

export function buildDataset(dataset: Exclude<Dataset, "demo">, ids: Ids): ContentRecord[] {
  switch (dataset) {
    case "worst":
      return [...worst(ids.harbor), ...worst(ids.kilo)];
    case "empty":
      return [];
    case "one":
      return ids.demo.slice(0, 1);
    case "huge":
      return Array.from({ length: 1200 }, (_, i) => ({
        ...base(ids.harbor, `hg_${i + 1}`, i),
        title: `Archive item ${(i + 1).toLocaleString("en")}: ${["Ferry timetable", "Council briefing", "Market report", "Weather desk"][i % 4]}`,
        publicationStatus: i % 3 ? "DRAFT" : "PUBLISHED",
        updatedAt: new Date(Date.UTC(2026, 11, 7) - i * 3_600_000).toISOString(),
      }));
  }
}
