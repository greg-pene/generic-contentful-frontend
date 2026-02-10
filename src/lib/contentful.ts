import { createClient, type ContentfulClientApi } from "contentful";

const environment = process.env.CONTENTFUL_ENVIRONMENT || "master";

let _client: ContentfulClientApi<undefined> | null = null;

export function getContentfulClient(): ContentfulClientApi<undefined> | null {
  if (_client) return _client;
  const spaceId = process.env.CONTENTFUL_SPACE_ID;
  const accessToken = process.env.CONTENTFUL_ACCESS_TOKEN;
  if (!spaceId || !accessToken) return null;
  _client = createClient({ space: spaceId, accessToken, environment });
  return _client;
}

export const contentfulClient = {
  getEntries: async (params: Parameters<ContentfulClientApi<undefined>["getEntries"]>[0]) => {
    const client = getContentfulClient();
    if (!client) return { items: [], total: 0, limit: 0, skip: 0, sys: { type: "Array" } };
    return client.getEntries(params);
  },
  getEntry: async (entryId: string, opts?: { locale?: string }) => {
    const client = getContentfulClient();
    if (!client) return null;
    try {
      return await client.getEntry(entryId, opts?.locale ? { locale: opts.locale } : undefined);
    } catch {
      return null;
    }
  },
};

/** Raw entry from getEntries (content type "title" / Article) */
export type TitleEntry = {
  sys: { id: string };
  fields: Record<string, unknown>;
};

/** Raw Hero entry from getEntries (content type "hero") */
export type HeroEntry = {
  sys: { id: string };
  fields: Record<string, unknown>;
};

/** Fetch published entries of content type "title" (Article). */
export async function getTitleEntries(limit = 50): Promise<TitleEntry[]> {
  const res = await contentfulClient.getEntries({
    content_type: "title",
    order: ["-sys.updatedAt"],
    limit,
  });
  return (res.items as TitleEntry[]) ?? [];
}

/** Fetch a single Hero entry by entry ID. Uses CDA directly so heroImage (Object) is returned. */
export async function getHeroById(entryId: string): Promise<HeroEntry | null> {
  const spaceId = process.env.CONTENTFUL_SPACE_ID;
  const token = process.env.CONTENTFUL_ACCESS_TOKEN;
  const env = process.env.CONTENTFUL_ENVIRONMENT || "master";
  if (!spaceId || !token) return null;

  const url = `https://cdn.contentful.com/spaces/${spaceId}/environments/${env}/entries/${entryId}?access_token=${encodeURIComponent(token)}&locale=en-US`;
  try {
    const res = await fetch(url);
    if (!res.ok) return null;
    const data = (await res.json()) as { sys?: unknown; fields?: Record<string, unknown> };
    if (!data?.fields) return null;
    const rawFields = data.fields;
    // CDA may return fields with or without locale wrapper; normalize to direct values for en-US
    const fields: Record<string, unknown> = {};
    for (const [key, value] of Object.entries(rawFields)) {
      if (value != null && typeof value === "object" && "en-US" in value) {
        fields[key] = (value as Record<string, unknown>)["en-US"];
      } else {
        fields[key] = value;
      }
    }
    return { sys: data.sys ?? { id: entryId }, fields } as HeroEntry;
  } catch {
    return null;
  }
}

/** Fetch a single published Hero entry by title (e.g. "Cloudinary"). */
export async function getHeroByTitle(title: string): Promise<HeroEntry | null> {
  const res = await contentfulClient.getEntries({
    content_type: "hero",
    "fields.title": title,
    limit: 1,
  });
  const item = res.items?.[0];
  return item ? (item as HeroEntry) : null;
}

/** Get title string from a Hero entry. */
export function getHeroTitle(entry: HeroEntry): string {
  const title = getLocalized<string>(entry.fields?.title) ?? entry.fields?.title;
  return typeof title === "string" ? title : "";
}

/** Get plain text from Hero quote rich text (first paragraph). */
export function getHeroQuotePlainText(entry: HeroEntry, maxLength = 300): string {
  const quote = getLocalized<unknown>(entry.fields?.quote) ?? entry.fields?.quote;
  if (!quote || typeof quote !== "object" || !("content" in (quote as object))) return "";
  const content = (quote as { content?: { content?: { value?: string }[] }[] }).content;
  if (!Array.isArray(content)) return "";
  for (const node of content) {
    const inner = node?.content;
    if (Array.isArray(inner)) {
      const text = inner.map((c) => c?.value).filter(Boolean).join(" ");
      if (text) {
        return text.length > maxLength ? text.slice(0, maxLength).trim() + "…" : text;
      }
    }
  }
  return "";
}

/** Get Hero image URL from heroImage. Prefers secure_url (HTTPS) for background/display. */
export function getHeroImageUrl(entry: HeroEntry): string | null {
  const heroImageField = entry.fields?.heroImage;
  if (heroImageField == null) return null;

  // CDA can return field value directly; CMA/localized returns { 'en-US': value }. Support both.
  let obj: Record<string, unknown> | null = null;
  if (typeof heroImageField === "object") {
    const withLocale = heroImageField as Record<string, unknown>;
    if (typeof withLocale?.secure_url === "string" || typeof withLocale?.url === "string") {
      obj = withLocale;
    } else if (typeof withLocale?.["en-US"] === "object" && withLocale["en-US"] != null) {
      obj = withLocale["en-US"] as Record<string, unknown>;
    } else {
      const localized = getLocalized<Record<string, unknown>>(heroImageField);
      if (localized && (typeof localized.secure_url === "string" || typeof localized.url === "string")) {
        obj = localized;
      }
    }
  }
  if (!obj) return null;

  const secureUrl = obj.secure_url;
  const url = (typeof secureUrl === "string" ? secureUrl : obj.url) as string | undefined;
  if (!url || typeof url !== "string") return null;
  if (url.startsWith("//")) return `https:${url}`;
  if (url.startsWith("http://")) return url.replace(/^http:\/\//i, "https://");
  return url;
}

const DEFAULT_LOCALE = "en-US";

function getLocalized<T>(field: unknown, locale = DEFAULT_LOCALE): T | undefined {
  if (field == null) return undefined;
  if (typeof field === "object" && locale in (field as object))
    return (field as Record<string, T>)[locale];
  return field as T;
}

/** Get title string from a title entry. */
export function getEntryTitle(entry: TitleEntry): string {
  const title = getLocalized<string>(entry.fields?.title) ?? entry.fields?.title;
  return typeof title === "string" ? title : "";
}

/** Get first paragraph plain text from body rich text. */
export function getEntryBodyExcerpt(entry: TitleEntry, maxLength = 160): string {
  const body = getLocalized<unknown>(entry.fields?.body) ?? entry.fields?.body;
  if (!body || typeof body !== "object" || !("content" in (body as object))) return "";
  const content = (body as { content?: { content?: { value?: string }[] }[] }).content;
  if (!Array.isArray(content)) return "";
  for (const node of content) {
    const inner = node?.content;
    if (Array.isArray(inner)) {
      const text = inner.map((c) => c?.value).filter(Boolean).join(" ");
      if (text) {
        return text.length > maxLength ? text.slice(0, maxLength).trim() + "…" : text;
      }
    }
  }
  return "";
}

/** Get first image URL from cloudinaryAssets (object with secure_url/url or array of such). */
export function getEntryCloudinaryImageUrl(entry: TitleEntry): string | null {
  const raw = getLocalized<unknown>(entry.fields?.cloudinaryAssets) ?? entry.fields?.cloudinaryAssets;
  if (!raw) return null;
  const first = Array.isArray(raw) ? raw[0] : raw;
  if (!first || typeof first !== "object") return null;
  const obj = first as Record<string, unknown>;
  const url = (obj.secure_url ?? obj.url) as string | undefined;
  return url && typeof url === "string" ? (url.startsWith("//") ? `https:${url}` : url) : null;
}
