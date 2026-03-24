"use client";

import { useState, useEffect } from "react";
import Sidebar from "@/components/layout/Sidebar";
import { Tag, GoldRule, Button, PageTitle, Card } from "@/components/ui/brand";
import { preferredScholars } from "@/lib/brand";
import { useBookSelection } from "@/lib/hooks/useBookSelection";

interface Book {
  id: string;
  title: string;
  author: string | null;
  category: string;
  processing_status: string;
  chunk_count: number;
}

function VolumeGroup({
  baseName, volumes, allEnabled, someEnabled, totalChunks,
  currentEnabled, onToggleGroup, onToggleBook,
}: {
  baseName: string; volumes: Book[]; allEnabled: boolean; someEnabled: boolean;
  totalChunks: number; currentEnabled: Set<string>;
  onToggleGroup: () => void; onToggleBook: (id: string) => void;
}) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="py-0.5">
      <div className="flex items-center gap-2.5">
        <input
          type="checkbox"
          checked={allEnabled}
          ref={(el) => { if (el) el.indeterminate = someEnabled && !allEnabled; }}
          onChange={onToggleGroup}
          className="accent-forest rounded-brand"
        />
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex items-center gap-1.5 flex-1 min-w-0"
        >
          <svg
            width="10" height="10" viewBox="0 0 24 24" fill="none" stroke="currentColor"
            strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"
            className={`text-mist transition-transform flex-shrink-0 ${expanded ? "rotate-90" : ""}`}
          >
            <polyline points="9 18 15 12 9 6" />
          </svg>
          <span className="font-body text-[0.82rem] font-light text-ink-soft truncate">
            {baseName}
          </span>
        </button>
        <span className="font-body text-[0.58rem] font-light text-mist flex-shrink-0">
          {volumes.length} vols
        </span>
        <span className="font-body text-[0.62rem] font-light text-mist flex-shrink-0">
          {volumes[0].author}
        </span>
        <span className="font-body text-[0.58rem] font-light text-mist flex-shrink-0">
          {totalChunks.toLocaleString()} passages
        </span>
      </div>
      {expanded && (
        <div className="ml-8 mt-1 space-y-0.5 pb-1">
          {volumes.map((v) => (
            <label key={v.id} className="flex items-center gap-2.5 cursor-pointer py-0.5">
              <input
                type="checkbox"
                checked={currentEnabled.has(v.id)}
                onChange={() => onToggleBook(v.id)}
                className="accent-forest rounded-brand"
              />
              <span className="font-body text-[0.78rem] font-light text-ink-soft/70 flex-1">
                {v.title}
              </span>
              <span className="font-body text-[0.55rem] font-light text-mist">
                {v.chunk_count.toLocaleString()}
              </span>
            </label>
          ))}
        </div>
      )}
    </div>
  );
}

export default function SettingsPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const { enabledBooks, setEnabledBooks, loaded: selectionLoaded } = useBookSelection();
  const [initialized, setInitialized] = useState(false);

  useEffect(() => {
    fetch("/api/books")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data)) {
          setBooks(data);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  // Once books + stored selection both load, default to all if no prior selection
  useEffect(() => {
    if (!loading && selectionLoaded && !initialized) {
      if (enabledBooks === null) {
        setEnabledBooks(new Set(books.map((b) => b.id)));
      }
      setInitialized(true);
    }
  }, [loading, selectionLoaded, initialized, enabledBooks, books, setEnabledBooks]);

  // Use stored selection, or default to all books
  const currentEnabled = enabledBooks || new Set(books.map((b) => b.id));

  const toggleBook = (id: string) => {
    const next = new Set(currentEnabled);
    if (next.has(id)) next.delete(id);
    else next.add(id);
    setEnabledBooks(next);
  };

  const toggleAll = () => {
    if (currentEnabled.size === books.length) {
      setEnabledBooks(new Set());
    } else {
      setEnabledBooks(new Set(books.map((b) => b.id)));
    }
  };

  const toggleCategory = (category: string) => {
    const catBooks = books.filter((b) => b.category === category);
    const allEnabled = catBooks.every((b) => currentEnabled.has(b.id));
    const next = new Set(currentEnabled);
    catBooks.forEach((b) => {
      if (allEnabled) next.delete(b.id);
      else next.add(b.id);
    });
    setEnabledBooks(next);
  };

  const categories = Array.from(new Set(books.map((b) => b.category)));

  return (
    <>
      <Sidebar />
      <main className="ml-[220px] p-12">
        <div className="max-w-[760px]">
          <Tag>Settings</Tag>
          <PageTitle emphasis="configuration">Methodology &amp;</PageTitle>
          <GoldRule />

          {/* Methodology */}
          <Card className="p-8 mb-6">
            <Tag>Lecture Methodology</Tag>
            <GoldRule />
            <p className="font-body text-[0.88rem] font-light text-ink-soft leading-[1.8] mt-3">
              The generation methodology is hardcoded based on Mufti Hussain Kamani's lecture preparation style.
              Every lecture follows the same narrative arc: Opening Hook, Main Theme, 4-5 Concept Sections
              (each with its own emotional register), Qur'anic Insight, Hadith Reflection, Reflective Questions,
              Punchlines, Practical Takeaways, and Closing.
            </p>
            <div className="mt-5">
              <Tag>Preferred Scholars</Tag>
              <div className="flex flex-wrap gap-1.5 mt-3">
                {preferredScholars.map((s) => (
                  <span
                    key={s}
                    className="font-body text-[0.62rem] font-light tracking-[0.08em] px-3 py-[5px] rounded-brand bg-forest/[0.06] text-forest border border-forest/[0.12]"
                  >
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div className="mt-5">
              <Tag>Formatting Rules</Tag>
              <div className="mt-3 space-y-1.5">
                {[
                  "Arabic with full tashkil + English translation",
                  "Every citation: named scholar + named text",
                  "Bold punchlines, [delivery notes in brackets]",
                  "Unverified Arabic flagged \u26A0 VERIFY",
                  "Bullet-point format for delivery notes",
                ].map((rule) => (
                  <p
                    key={rule}
                    className="font-body text-[0.82rem] font-light text-ink-soft flex gap-2"
                  >
                    <span className="text-gold mt-[2px] flex-shrink-0">{"\u2014"}</span>
                    {rule}
                  </p>
                ))}
              </div>
            </div>
          </Card>

          {/* Source Library Selection */}
          <Card className="p-8 mb-6">
            <div className="flex items-center justify-between mb-1">
              <Tag>Source Library</Tag>
              <button
                onClick={toggleAll}
                className="font-body text-[0.62rem] font-light tracking-[0.12em] uppercase text-forest hover:text-forest-mid transition-colors"
              >
                {currentEnabled.size === books.length ? "Deselect All" : "Select All"}
              </button>
            </div>
            <p className="font-body text-[0.78rem] font-light text-mist mb-4">
              Choose which books to include when generating lectures. Unchecked books will not be searched.
            </p>
            <GoldRule />

            {loading ? (
              <div className="space-y-2 mt-4">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className="h-8 bg-cream-dark rounded-brand animate-pulse-soft" />
                ))}
              </div>
            ) : (
              <div className="mt-4">
                {categories.map((cat) => {
                  const catBooks = books.filter((b) => b.category === cat);
                  const allCatEnabled = catBooks.every((b) => currentEnabled.has(b.id));

                  // Group books by base title (strip "Vol. X", volume numbers, and language tags for grouping)
                  const groups: { baseName: string; volumes: Book[] }[] = [];
                  const grouped = new Set<string>();

                  for (const book of catBooks) {
                    if (grouped.has(book.id)) continue;
                    // Match pattern: "Title Vol. N" or "Title Vol. N (Language)"
                    const baseMatch = book.title.match(/^(.+?)\s*Vol\.?\s*\d+/i);
                    if (baseMatch) {
                      const base = baseMatch[1].trim();
                      // Find all volumes with same base
                      const volumes = catBooks.filter((b) => {
                        const m = b.title.match(/^(.+?)\s*Vol\.?\s*\d+/i);
                        return m && m[1].trim() === base;
                      });
                      if (volumes.length > 1) {
                        volumes.forEach((v) => grouped.add(v.id));
                        // Check if there are sub-groups by language tag
                        const langGroups = new Map<string, Book[]>();
                        for (const v of volumes) {
                          const langMatch = v.title.match(/\(([^)]+)\)\s*$/);
                          const lang = langMatch ? langMatch[1] : "";
                          if (!langGroups.has(lang)) langGroups.set(lang, []);
                          langGroups.get(lang)!.push(v);
                        }
                        if (langGroups.size > 1) {
                          // Multiple language editions — group each separately
                          Array.from(langGroups.entries()).forEach(([lang, vols]) => {
                            const name = lang ? `${base} (${lang})` : base;
                            groups.push({ baseName: name, volumes: vols.sort((a, b) => a.title.localeCompare(b.title)) });
                          });
                        } else {
                          groups.push({ baseName: base, volumes: volumes.sort((a, b) => a.title.localeCompare(b.title)) });
                        }
                        continue;
                      }
                    }
                    // Single book, no volumes
                    grouped.add(book.id);
                    groups.push({ baseName: book.title, volumes: [book] });
                  }

                  return (
                    <div key={cat} className="mb-5">
                      <button
                        onClick={() => toggleCategory(cat)}
                        className="flex items-center gap-2 mb-2 cursor-pointer"
                      >
                        <input
                          type="checkbox"
                          checked={allCatEnabled}
                          readOnly
                          className="accent-forest rounded-brand"
                        />
                        <span className="font-body text-[0.62rem] font-light tracking-[0.18em] uppercase text-gold">
                          {cat}
                        </span>
                        <span className="font-body text-[0.58rem] font-light text-mist">
                          ({catBooks.length} books)
                        </span>
                      </button>
                      <div className="ml-6 space-y-1">
                        {groups.map((group) => {
                          if (group.volumes.length === 1) {
                            // Single book — render normally
                            const b = group.volumes[0];
                            return (
                              <label
                                key={b.id}
                                className="flex items-center gap-2.5 cursor-pointer py-0.5"
                              >
                                <input
                                  type="checkbox"
                                  checked={currentEnabled.has(b.id)}
                                  onChange={() => toggleBook(b.id)}
                                  className="accent-forest rounded-brand"
                                />
                                <span className="font-body text-[0.82rem] font-light text-ink-soft flex-1">
                                  {b.title}
                                </span>
                                <span className="font-body text-[0.62rem] font-light text-mist">
                                  {b.author}
                                </span>
                                {b.chunk_count > 0 && (
                                  <span className="font-body text-[0.58rem] font-light text-mist">
                                    {b.chunk_count.toLocaleString()} passages
                                  </span>
                                )}
                              </label>
                            );
                          }

                          // Multi-volume group
                          const allGroupEnabled = group.volumes.every((v) => currentEnabled.has(v.id));
                          const someGroupEnabled = group.volumes.some((v) => currentEnabled.has(v.id));
                          const totalChunks = group.volumes.reduce((s, v) => s + v.chunk_count, 0);
                          const toggleGroup = () => {
                            const next = new Set(currentEnabled);
                            group.volumes.forEach((v) => {
                              if (allGroupEnabled) next.delete(v.id);
                              else next.add(v.id);
                            });
                            setEnabledBooks(next);
                          };

                          return (
                            <VolumeGroup
                              key={group.baseName}
                              baseName={group.baseName}
                              volumes={group.volumes}
                              allEnabled={allGroupEnabled}
                              someEnabled={someGroupEnabled}
                              totalChunks={totalChunks}
                              currentEnabled={currentEnabled}
                              onToggleGroup={toggleGroup}
                              onToggleBook={toggleBook}
                            />
                          );
                        })}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="mt-4 pt-4 border-t border-cream-dark flex items-center justify-between">
              <p className="font-body text-[0.72rem] font-light text-mist">
                {currentEnabled.size} of {books.length} books enabled {"\u00B7"}{" "}
                {books
                  .filter((b) => currentEnabled.has(b.id))
                  .reduce((s, b) => s + b.chunk_count, 0)
                  .toLocaleString()}{" "}
                searchable passages
              </p>
              <span className="font-body text-[0.58rem] font-light text-forest tracking-[0.08em]">
                {"\u2713"} Auto-saved
              </span>
            </div>
          </Card>

          {/* Upload Guidance */}
          <Card className="p-8">
            <Tag>Adding New Books</Tag>
            <GoldRule />
            <p className="font-body text-[0.92rem] font-light text-ink-soft leading-[1.8] mt-3">
              Diwan searches your personal library to find relevant passages, citations, and references
              for every lecture it prepares. The more books you add, the more precise and well-sourced
              your notes become.
            </p>

            <div className="mt-5 border-l-[3px] border-forest bg-forest/[0.03] rounded-brand p-5">
              <p className="font-body text-[0.85rem] font-medium text-forest mb-2">
                Recommended: Use EPUB files when available
              </p>
              <p className="font-body text-[0.82rem] font-light text-ink-soft leading-[1.7]">
                EPUB files produce significantly better results for Arabic texts. They preserve tashkil
                (diacritical marks), chapter structure, and text ordering {"\u2014"} which means more accurate
                search, better citations, and higher quality Arabic in your notes. Most classical texts
                are available as EPUBs from{" "}
                <a href="https://archive.org" className="text-forest underline underline-offset-2">archive.org</a>{" "}
                or{" "}
                <a href="https://shamela.ws" className="text-forest underline underline-offset-2">shamela.ws</a>.
              </p>
            </div>

            <div className="mt-3 border-l-[3px] border-gold bg-gold/[0.04] rounded-brand p-5">
              <p className="font-body text-[0.85rem] font-medium text-forest mb-2">
                PDFs work well too
              </p>
              <p className="font-body text-[0.82rem] font-light text-ink-soft leading-[1.7]">
                If you only have the PDF, that works great {"\u2014"} especially for English translations and
                digitally-created documents. For the best results, keep both: use the EPUB for search
                and the PDF for page-level verification when you want to check a citation with your own eyes.
              </p>
            </div>

            <div className="mt-3 border-l-[3px] border-cream-dark bg-cream/[0.5] rounded-brand p-5">
              <p className="font-body text-[0.85rem] font-medium text-forest mb-2">
                Scanned books
              </p>
              <p className="font-body text-[0.82rem] font-light text-ink-soft leading-[1.7]">
                Some older PDFs are scanned page images without searchable text. These can still be
                processed using OCR (optical character recognition), but the results may be less precise
                for Arabic. If a digital EPUB edition exists, it will always be more accurate.
              </p>
            </div>

            <div className="mt-5">
              <Tag>How to add a book</Tag>
              <pre className="font-mono text-[0.72rem] text-forest bg-cream rounded-brand p-4 mt-3 leading-[1.8] overflow-x-auto">
{`node scripts/process-book-local.js "book.epub" \\
  --title "Book Name" --author "Author" --category hadith`}
              </pre>
              <p className="font-body text-[0.72rem] font-light text-mist mt-3">
                Supported formats: EPUB (recommended), PDF, TXT {"\u00B7"} Processing: ~1 min per 1,000 pages {"\u00B7"} No internet required
              </p>
            </div>
          </Card>
        </div>
      </main>
    </>
  );
}
