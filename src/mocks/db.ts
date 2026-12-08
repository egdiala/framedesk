import type {
  ContentType,
  ProcessingStatus,
  PublicationStatus,
  Role,
  Visibility,
} from "@/graphql/generated/graphql";

export type WorkspaceRecord = { id: string; name: string; slug: string };

export type ContentRecord = {
  id: string;
  workspaceId: string;
  title: string;
  description: string | null;
  thumbnailUrl: string | null;
  type: ContentType;
  publicationStatus: PublicationStatus;
  visibility: Visibility;
  processingStatus: ProcessingStatus;
  processingProgress: number | null;
  updatedAt: string;
};

export const HARBOR = "ws_harbor";
export const KILO = "ws_kilo";

const WORKSPACES: WorkspaceRecord[] = [
  { id: HARBOR, name: "Harbor Daily", slug: "harbor-daily" },
  { id: KILO, name: "Kilo Studios", slug: "kilo-studios" },
];

// Different default roles per workspace show that permissions are workspace-scoped.
const DEFAULT_ROLES: Record<string, Role> = { [HARBOR]: "OWNER", [KILO]: "EDITOR" };

const PALETTES = [
  ["#1f3a5f", "#4f7cac"],
  ["#5b2a1d", "#d9895b"],
  ["#20403a", "#6fb3a0"],
  ["#3d2f57", "#a08ad1"],
  ["#4a4520", "#d4c46a"],
  ["#4b1f2e", "#d06b88"],
];

/** Deterministic abstract thumbnail: no network, same output every run. */
function thumbnail(index: number): string {
  const [from, to] = PALETTES[index % PALETTES.length] ?? ["#333", "#999"];
  const cx = 20 + ((index * 37) % 60);
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 160 90"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${from}"/><stop offset="1" stop-color="${to}"/></linearGradient></defs><rect width="160" height="90" fill="url(#g)"/><circle cx="${cx}%" cy="62%" r="26" fill="#fff" fill-opacity=".14"/><circle cx="${100 - cx}%" cy="30%" r="14" fill="#fff" fill-opacity=".1"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
}

type Seed = Omit<ContentRecord, "workspaceId" | "thumbnailUrl" | "processingProgress"> & {
  processingProgress?: number;
};

const HARBOR_SEED: Seed[] = [
  { id: "hd_01", title: "Port expansion vote delayed again", description: "Council postpones the harbour expansion decision to January after a late environmental report.", type: "ARTICLE", publicationStatus: "PUBLISHED", visibility: "PUBLIC", processingStatus: "READY", updatedAt: "2026-12-07T16:20:00.000Z" },
  { id: "hd_02", title: "Morning briefing: 8 December", description: "Five stories to know before 9am.", type: "PODCAST", publicationStatus: "DRAFT", visibility: "PRIVATE", processingStatus: "READY", updatedAt: "2026-12-08T06:45:00.000Z" },
  { id: "hd_03", title: "Inside the night shift at the fish market", description: "A photo essay from 2am to sunrise.", type: "IMAGE", publicationStatus: "PUBLISHED", visibility: "PUBLIC", processingStatus: "READY", updatedAt: "2026-12-05T11:00:00.000Z" },
  { id: "hd_04", title: "Ferry timetable changes explained", description: "What the winter schedule means for commuters.", type: "VIDEO", publicationStatus: "DRAFT", visibility: "UNLISTED", processingStatus: "READY", updatedAt: "2026-12-06T09:30:00.000Z" },
  { id: "hd_05", title: "Election night live coverage", description: "Full replay of the four-hour broadcast.", type: "VIDEO", publicationStatus: "DRAFT", visibility: "PRIVATE", processingStatus: "FAILED", updatedAt: "2026-12-04T23:10:00.000Z" },
  { id: "hd_06", title: "Opinion: the case for a car-free waterfront", description: null, type: "ARTICLE", publicationStatus: "DRAFT", visibility: "PRIVATE", processingStatus: "READY", updatedAt: "2026-12-07T19:05:00.000Z" },
  { id: "hd_07", title: "Weekend markets guide", description: "Where to go and what to buy this December.", type: "ARTICLE", publicationStatus: "PUBLISHED", visibility: "PUBLIC", processingStatus: "READY", updatedAt: "2026-12-03T08:00:00.000Z" },
  { id: "hd_08", title: "Harbour lights festival in pictures", description: "Twenty frames from the opening night.", type: "IMAGE", publicationStatus: "PUBLISHED", visibility: "UNLISTED", processingStatus: "READY", updatedAt: "2026-12-01T21:40:00.000Z" },
  { id: "hd_09", title: "Interview: the last lighthouse keeper", description: "Forty years on Gull Point, in his own words.", type: "PODCAST", publicationStatus: "PUBLISHED", visibility: "PUBLIC", processingStatus: "READY", updatedAt: "2026-11-28T14:15:00.000Z" },
  { id: "hd_10", title: "Storm damage: what insurers will cover", description: "A practical guide for homeowners.", type: "ARTICLE", publicationStatus: "DRAFT", visibility: "UNLISTED", processingStatus: "READY", updatedAt: "2026-12-08T07:50:00.000Z" },
  { id: "hd_11", title: "City budget hearing highlights", description: "The key exchanges in under six minutes.", type: "VIDEO", publicationStatus: "PUBLISHED", visibility: "PUBLIC", processingStatus: "READY", updatedAt: "2026-11-30T17:25:00.000Z" },
  { id: "hd_12", title: "Readers' letters: December", description: null, type: "ARTICLE", publicationStatus: "DRAFT", visibility: "PRIVATE", processingStatus: "READY", updatedAt: "2026-12-02T10:10:00.000Z" },
];

const KILO_SEED: Seed[] = [
  { id: "ks_01", title: "Season 2 Trailer", description: "Ninety-second teaser for the new season of Night Ferry.", type: "VIDEO", publicationStatus: "DRAFT", visibility: "PRIVATE", processingStatus: "PROCESSING", processingProgress: 40, updatedAt: "2026-12-08T08:15:00.000Z" },
  { id: "ks_02", title: "Behind the scenes: building the set", description: "Our art team turns a warehouse into a 1960s ferry deck.", type: "VIDEO", publicationStatus: "PUBLISHED", visibility: "PUBLIC", processingStatus: "READY", updatedAt: "2026-12-06T15:00:00.000Z" },
  { id: "ks_03", title: "Director's commentary, episode 1", description: null, type: "PODCAST", publicationStatus: "DRAFT", visibility: "UNLISTED", processingStatus: "READY", updatedAt: "2026-12-07T12:30:00.000Z" },
  { id: "ks_04", title: "Key art: final poster", description: "Approved poster for the season launch.", type: "IMAGE", publicationStatus: "PUBLISHED", visibility: "PUBLIC", processingStatus: "READY", updatedAt: "2026-12-02T09:00:00.000Z" },
  { id: "ks_05", title: "Colour grade test reel", description: "Three looks for the finale.", type: "VIDEO", publicationStatus: "DRAFT", visibility: "PRIVATE", processingStatus: "FAILED", updatedAt: "2026-12-05T18:45:00.000Z" },
  { id: "ks_06", title: "Casting announcement", description: "Meet the three new cast members joining season 2.", type: "ARTICLE", publicationStatus: "DRAFT", visibility: "PRIVATE", processingStatus: "READY", updatedAt: "2026-12-08T05:20:00.000Z" },
  { id: "ks_07", title: "Composer interview", description: "How the score was recorded in a single week.", type: "PODCAST", publicationStatus: "PUBLISHED", visibility: "PUBLIC", processingStatus: "READY", updatedAt: "2026-11-29T13:10:00.000Z" },
  { id: "ks_08", title: "Location scouting stills", description: null, type: "IMAGE", publicationStatus: "DRAFT", visibility: "UNLISTED", processingStatus: "READY", updatedAt: "2026-12-04T10:40:00.000Z" },
  { id: "ks_09", title: "Season 1 recap in 3 minutes", description: "Everything you need before season 2.", type: "VIDEO", publicationStatus: "PUBLISHED", visibility: "PUBLIC", processingStatus: "READY", updatedAt: "2026-12-01T16:00:00.000Z" },
  { id: "ks_10", title: "Press kit", description: "Synopsis, credits and approved stills.", type: "ARTICLE", publicationStatus: "PUBLISHED", visibility: "UNLISTED", processingStatus: "READY", updatedAt: "2026-11-27T11:30:00.000Z" },
  { id: "ks_11", title: "Stunt rehearsal footage", description: "Raw rehearsal footage for the pier sequence.", type: "VIDEO", publicationStatus: "DRAFT", visibility: "PRIVATE", processingStatus: "READY", updatedAt: "2026-12-03T14:50:00.000Z" },
  { id: "ks_12", title: "Festival screening Q&A", description: null, type: "PODCAST", publicationStatus: "DRAFT", visibility: "PRIVATE", processingStatus: "READY", updatedAt: "2026-12-06T20:05:00.000Z" },
];

/** The item whose thumbnail resolver fails under the `thumbnail-error` scenario. */
export const BROKEN_THUMBNAIL_ID = "hd_03";

function build(workspaceId: string, seed: Seed[], offset: number): ContentRecord[] {
  return seed.map((s, i) => ({
    ...s,
    workspaceId,
    thumbnailUrl: thumbnail(i + offset),
    processingProgress: s.processingStatus === "PROCESSING" ? (s.processingProgress ?? 0) : null,
  }));
}

export type IdempotentResult = { action: "publish" | "unpublish"; content: ContentRecord };

function createDb() {
  let content = new Map<string, ContentRecord>();
  let roles = new Map<string, Role>();
  let idempotency = new Map<string, IdempotentResult>();

  const db = {
    /** Injectable so tests can pin timestamps written by mutations. */
    now: () => new Date(),

    reset() {
      content = new Map(
        [...build(HARBOR, HARBOR_SEED, 0), ...build(KILO, KILO_SEED, 3)].map((c) => [c.id, c]),
      );
      roles = new Map(Object.entries(DEFAULT_ROLES));
      idempotency = new Map();
    },

    workspaces: () => WORKSPACES,
    workspace: (id: string) => WORKSPACES.find((w) => w.id === id),

    role: (workspaceId: string): Role => roles.get(workspaceId) ?? "VIEWER",
    setRole: (workspaceId: string, role: Role) => void roles.set(workspaceId, role),

    contentIn: (workspaceId: string) =>
      [...content.values()].filter((c) => c.workspaceId === workspaceId),

    /** Workspace-scoped lookup: an id from another workspace is "not found". */
    find(workspaceId: string, id: string): ContentRecord | undefined {
      const item = content.get(id);
      return item?.workspaceId === workspaceId ? item : undefined;
    },

    update(id: string, patch: Partial<ContentRecord>): ContentRecord {
      const current = content.get(id);
      if (!current) throw new Error(`Unknown content ${id}`);
      const next = { ...current, ...patch };
      content.set(id, next);
      return next;
    },

    idempotent: {
      get: (key: string) => idempotency.get(key),
      set: (key: string, result: IdempotentResult) => void idempotency.set(key, result),
    },
  };

  db.reset();
  return db;
}

export const db = createDb();
export type Db = typeof db;
