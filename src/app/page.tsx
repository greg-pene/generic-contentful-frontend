import Image from "next/image";
import Link from "next/link";
import {
  getTitleEntries,
  getEntryTitle,
  getEntryBodyExcerpt,
  getEntryCloudinaryImageUrl,
  getHeroById,
  getHeroTitle,
  getHeroQuotePlainText,
  getHeroImageUrl,
} from "@/lib/contentful";
import { ResponsiveImage } from "@/components/ResponsiveImage";

const CLOUDINARY_LOGO_URL =
  "https://upload.wikimedia.org/wikipedia/commons/b/b0/Cloudinary_logo_blue_0720_2x.png";

const HERO_ENTRY_ID = "7wLdGkysP53IpvUFUMtRzp";
// Fallback secure_url for hero background when entry is this ID (verified accessible)
const HERO_BG_FALLBACK_URL =
  "https://res.cloudinary.com/gpene3/image/upload/f_auto/q_auto/v1739806182/AI-footer-bg.jpg";

export default async function Home() {
  let entries: Awaited<ReturnType<typeof getTitleEntries>> = [];
  let hero: Awaited<ReturnType<typeof getHeroById>> = null;
  try {
    [entries, hero] = await Promise.all([
      getTitleEntries(50),
      getHeroById(HERO_ENTRY_ID),
    ]);
  } catch {
    entries = [];
  }

  return (
    <div className="min-h-screen bg-white text-slate-900">
      {/* Header - Cloudinary style */}
      <header className="sticky top-0 z-50 border-b border-slate-200/80 bg-white/95 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link href="/" className="flex items-center gap-2 font-semibold text-slate-900">
            <Image
              src={CLOUDINARY_LOGO_URL}
              alt="Cloudinary"
              width={140}
              height={32}
              className="h-8 w-auto"
              priority
            />
          </Link>
          <nav className="flex items-center gap-6 text-sm font-medium text-slate-600">
            <Link href="#articles" className="hover:text-blue-600 transition-colors">
              Articles
            </Link>
            <a
              href="https://cloudinary.com"
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-md bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors"
            >
              Get started
            </a>
          </nav>
        </div>
      </header>

      <main>
        {/* Hero - from Contentful (entry ID 7wLdGkysP53IpvUFUMtRzp), heroImage secure_url as background */}
        {(() => {
          const heroBgUrl =
            (hero ? getHeroImageUrl(hero) : null) ||
            (hero?.sys?.id === HERO_ENTRY_ID ? HERO_BG_FALLBACK_URL : null);
          return (
        <section
          className="relative min-h-[14rem] overflow-hidden bg-slate-200 bg-cover bg-center bg-no-repeat py-10 sm:min-h-[16rem] sm:py-14"
          style={heroBgUrl ? { backgroundImage: `url("${heroBgUrl}")` } : undefined}
        >
          <div className="absolute inset-0 bg-black/50" aria-hidden />
          <div className="relative z-10 mx-auto flex min-h-[12rem] max-w-6xl flex-col justify-center px-4 text-center sm:min-h-[14rem] sm:px-6 lg:px-8">
            {hero ? (
              <>
                <h1 className="text-4xl font-bold tracking-tight text-white drop-shadow-md sm:text-5xl lg:text-6xl">
                  {getHeroTitle(hero) || "Hero"}
                </h1>
                {getHeroQuotePlainText(hero) && (
                  <p className="mx-auto mt-6 max-w-2xl text-lg text-white/95 drop-shadow-sm">
                    {getHeroQuotePlainText(hero)}
                  </p>
                )}
              </>
            ) : (
              <>
                <h1 className="text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl">
                  Hero
                </h1>
                <p className="mx-auto mt-6 max-w-2xl text-lg text-white/90">
                  Hero entry not found.
                </p>
              </>
            )}
          </div>
        </section>
          );
        })()}

        {/* Articles grid */}
        <section id="articles" className="py-16 sm:py-24">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-slate-900 sm:text-3xl">
              Published Articles
            </h2>
            <p className="mt-2 text-slate-600">
              All published content of type &quot;Article&quot; (title) from your space.
            </p>

            {entries.length === 0 ? (
              <div className="mt-12 rounded-xl border border-slate-200 bg-slate-50/50 p-12 text-center text-slate-600">
                <p>No published articles found.</p>
                <p className="mt-2 text-sm">
                  Ensure CONTENTFUL_SPACE_ID and CONTENTFUL_ACCESS_TOKEN are set in .env.local and you have published entries of content type &quot;title&quot; (Article).
                </p>
              </div>
            ) : (
              <ul className="mt-10 grid gap-8 sm:grid-cols-2 lg:grid-cols-3">
                {entries.map((entry) => {
                  const title = getEntryTitle(entry);
                  const excerpt = getEntryBodyExcerpt(entry);
                  const imageUrl = getEntryCloudinaryImageUrl(entry);
                  return (
                    <li key={entry.sys.id}>
                      <article className="group flex h-full flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm transition-shadow hover:shadow-md">
                        {imageUrl ? (
                          <div className="relative aspect-video w-full overflow-hidden bg-slate-100">
                            <ResponsiveImage
                              src={imageUrl}
                              alt=""
                              fill
                              className="object-cover transition-transform duration-300 group-hover:scale-105"
                              sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                            />
                          </div>
                        ) : (
                          <div className="aspect-video w-full bg-gradient-to-br from-blue-50 to-slate-100" />
                        )}
                        <div className="flex flex-1 flex-col p-5">
                          <h3 className="font-semibold text-slate-900 line-clamp-2 group-hover:text-blue-600 transition-colors">
                            {title || "Untitled"}
                          </h3>
                          {excerpt && (
                            <p className="mt-2 flex-1 text-sm text-slate-600 line-clamp-3">
                              {excerpt}
                            </p>
                          )}
                        </div>
                      </article>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </section>

        {/* Footer - Cloudinary style */}
        <footer className="border-t border-slate-200 bg-slate-50 py-12">
          <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col items-center justify-between gap-4 sm:flex-row">
              <Image
                src={CLOUDINARY_LOGO_URL}
                alt="Cloudinary"
                width={112}
                height={26}
                className="h-6 w-auto opacity-90"
              />
              <p className="text-sm text-slate-500">
                Content powered by Contentful · Built with Next.js
              </p>
              <a
                href="https://cloudinary.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-blue-600 hover:underline"
              >
                cloudinary.com
              </a>
            </div>
          </div>
        </footer>
      </main>
    </div>
  );
}
