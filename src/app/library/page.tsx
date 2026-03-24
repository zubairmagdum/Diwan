"use client";

import { useState, useEffect, useCallback, useRef } from "react";
import Sidebar from "@/components/layout/Sidebar";
import { Tag, GoldRule, Badge, Button, PageTitle, Card } from "@/components/ui/brand";

interface Book { id: string; title: string; author: string | null; category: string; language: string; processing_status: string; chunk_count: number; total_pages: number | null; created_at: string; }
interface SearchResult { id: string; book_id: string; content: string; page_number: number | null; section_heading: string | null; book_title: string; book_author: string; similarity: number; }

const categories = ["All", "Tafsir", "Hadith", "Tasawwuf", "Fiqh", "General", "Qiraat"];

export default function LibraryPage() {
  const [books, setBooks] = useState<Book[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("All");
  const [bookSearch, setBookSearch] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<SearchResult[]>([]);
  const [searching, setSearching] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [expandedResult, setExpandedResult] = useState<string | null>(null);
  const [showUpload, setShowUpload] = useState(false);
  const [uploadForm, setUploadForm] = useState({ title: "", author: "", category: "hadith", language: "ar" });
  const [uploading, setUploading] = useState(false);
  const [uploadMsg, setUploadMsg] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    fetch("/api/books").then(r => r.json()).then(d => { if (Array.isArray(d)) setBooks(d); setLoading(false); }).catch(() => setLoading(false));
  }, []);

  const handleSearch = useCallback(async () => {
    if (!searchQuery.trim()) return;
    setSearching(true); setSearchMode(true);
    try { const r = await fetch(`/api/search?q=${encodeURIComponent(searchQuery)}&limit=15`); const d = await r.json(); if (Array.isArray(d)) setSearchResults(d); } catch {}
    setSearching(false);
  }, [searchQuery]);

  const clearSearch = () => { setSearchMode(false); setSearchResults([]); setSearchQuery(""); };

  const handleUpload = async () => {
    const file = fileRef.current?.files?.[0];
    if (!file || !uploadForm.title) return;
    setUploading(true); setUploadMsg("");
    const form = new FormData();
    form.append("file", file);
    form.append("title", uploadForm.title);
    form.append("author", uploadForm.author);
    form.append("category", uploadForm.category);
    form.append("language", uploadForm.language);
    try {
      const res = await fetch("/api/upload", { method: "POST", body: form });
      const data = await res.json();
      if (res.ok) {
        setUploadMsg("Book uploaded! Processing will begin shortly. Check back in a few minutes.");
        setUploadForm({ title: "", author: "", category: "hadith", language: "ar" });
        if (fileRef.current) fileRef.current.value = "";
        // Refresh book list
        const r = await fetch("/api/books"); const d = await r.json();
        if (Array.isArray(d)) setBooks(d);
      } else {
        setUploadMsg("Error: " + (data.error || "Upload failed"));
      }
    } catch { setUploadMsg("Upload failed. Please try again."); }
    setUploading(false);
  };

  const filteredBooks = books.filter(b => {
    const matchCat = filter === "All" || b.category.toLowerCase() === filter.toLowerCase();
    const matchSearch = !bookSearch || b.title.toLowerCase().includes(bookSearch.toLowerCase()) || (b.author && b.author.toLowerCase().includes(bookSearch.toLowerCase()));
    return matchCat && matchSearch;
  });

  const totalChunks = books.reduce((s, b) => s + (b.chunk_count || 0), 0);
  const indexedBooks = books.filter(b => b.processing_status === "indexed").length;

  return (
    <>
      <Sidebar />
      <main className="ml-[220px] p-12">
        <div className="max-w-[900px]">
          <div className="flex items-start justify-between mb-2">
            <div>
              <Tag>Source Library</Tag>
              <PageTitle emphasis="sources">Books &amp;</PageTitle>
            </div>
            <Button onClick={() => setShowUpload(!showUpload)}>
              <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
              </svg>
              Upload Book
            </Button>
          </div>
          <GoldRule />

          {books.length > 0 && (
            <div className="flex gap-6 mb-8 font-body text-[0.78rem] font-light text-mist">
              <span>{books.length} books</span>
              <span className="text-gold text-[0.4rem] mt-1">{"\u25C6"}</span>
              <span>{indexedBooks} indexed</span>
              <span className="text-gold text-[0.4rem] mt-1">{"\u25C6"}</span>
              <span>{totalChunks.toLocaleString()} passages</span>
            </div>
          )}

          {/* Upload Modal */}
          {showUpload && (
            <Card className="p-6 mb-8">
              <Tag>Upload a Book</Tag>
              <p className="font-body text-[0.78rem] font-light text-mist mt-1 mb-4">
                Upload an EPUB (recommended for Arabic), PDF, or TXT file from your library.
              </p>

              <div className="space-y-4">
                <div>
                  <label className="font-body text-[0.65rem] font-light tracking-[0.2em] uppercase text-mist block mb-1.5">File</label>
                  <input ref={fileRef} type="file" accept=".pdf,.epub,.txt"
                    className="w-full font-body text-[0.85rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-3 py-2.5" />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-body text-[0.65rem] font-light tracking-[0.2em] uppercase text-mist block mb-1.5">Title *</label>
                    <input value={uploadForm.title} onChange={e => setUploadForm(p => ({ ...p, title: e.target.value }))}
                      placeholder="e.g., Ihya Ulum al-Din Vol. 1"
                      className="w-full font-body text-[0.85rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-3 py-2.5" />
                  </div>
                  <div>
                    <label className="font-body text-[0.65rem] font-light tracking-[0.2em] uppercase text-mist block mb-1.5">Author</label>
                    <input value={uploadForm.author} onChange={e => setUploadForm(p => ({ ...p, author: e.target.value }))}
                      placeholder="e.g., Imam al-Ghazali"
                      className="w-full font-body text-[0.85rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-3 py-2.5" />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-body text-[0.65rem] font-light tracking-[0.2em] uppercase text-mist block mb-1.5">Category</label>
                    <select value={uploadForm.category} onChange={e => setUploadForm(p => ({ ...p, category: e.target.value }))}
                      className="w-full font-body text-[0.85rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-3 py-2.5 appearance-none">
                      <option value="tafsir">Tafsir</option>
                      <option value="hadith">Hadith</option>
                      <option value="tasawwuf">Tasawwuf</option>
                      <option value="fiqh">Fiqh</option>
                      <option value="seerah">Seerah</option>
                      <option value="qiraat">Qira{"\u2019"}at</option>
                      <option value="general">General</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-body text-[0.65rem] font-light tracking-[0.2em] uppercase text-mist block mb-1.5">Language</label>
                    <select value={uploadForm.language} onChange={e => setUploadForm(p => ({ ...p, language: e.target.value }))}
                      className="w-full font-body text-[0.85rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-3 py-2.5 appearance-none">
                      <option value="ar">Arabic</option>
                      <option value="en">English</option>
                      <option value="ur">Urdu</option>
                      <option value="ar-en">Arabic-English</option>
                    </select>
                  </div>
                </div>

                <div className="border-l-[3px] border-gold bg-gold/[0.04] rounded-brand p-3">
                  <p className="font-body text-[0.75rem] font-light text-ink-soft leading-[1.6]">
                    <strong className="font-medium text-forest">For best results with Arabic texts:</strong> Use EPUB files
                    when available. They preserve tashkil, chapter structure, and text ordering better than scanned PDFs.
                    Check <a href="https://archive.org" className="text-forest underline">archive.org</a> or{" "}
                    <a href="https://shamela.ws" className="text-forest underline">shamela.ws</a> for digital editions.
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <Button onClick={handleUpload} disabled={uploading || !uploadForm.title}>
                    {uploading ? <span className="inline-block w-3.5 h-3.5 border-2 border-gold-light border-t-transparent rounded-full animate-spin" /> : "Upload"}
                  </Button>
                  <button onClick={() => setShowUpload(false)} className="font-body text-[0.72rem] font-light text-mist hover:text-forest">Cancel</button>
                </div>

                {uploadMsg && (
                  <p className={`font-body text-[0.78rem] font-light ${uploadMsg.startsWith("Error") ? "text-red-600" : "text-forest"}`}>
                    {uploadMsg}
                  </p>
                )}
              </div>
            </Card>
          )}

          {/* Semantic Search */}
          <Card className="p-6 mb-8">
            <Tag>Search Across All Books</Tag>
            <p className="font-body text-[0.82rem] font-light text-mist mt-1 mb-4">Search your entire library by meaning. Ask a question or describe what you{"\u2019"}re looking for.</p>
            <div className="flex gap-3">
              <div className="flex-1 relative">
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mist"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                <input value={searchQuery} onChange={e => setSearchQuery(e.target.value)} onKeyDown={e => e.key === "Enter" && handleSearch()}
                  placeholder="e.g., What does al-Qari say about patience in hadith?"
                  className="w-full font-body text-[0.92rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand pl-11 pr-4 py-3" />
              </div>
              <Button onClick={handleSearch} disabled={searching || !searchQuery.trim()}>
                {searching ? <span className="inline-block w-3.5 h-3.5 border-2 border-gold-light border-t-transparent rounded-full animate-spin" /> : "Search"}
              </Button>
              {searchMode && <button onClick={clearSearch} className="font-body text-[0.72rem] font-light text-mist hover:text-forest transition-colors px-3">Clear</button>}
            </div>
          </Card>

          {/* Search Results */}
          {searchMode && (
            <div className="mb-10">
              <div className="flex items-center justify-between mb-4">
                <Tag>Search Results</Tag>
                <span className="font-body text-[0.68rem] font-light text-mist">{searchResults.length} passages found</span>
              </div>
              {searching ? (
                <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-24 bg-white rounded-brand border border-cream-dark animate-pulse-soft" />)}</div>
              ) : searchResults.length === 0 ? (
                <Card className="p-8 text-center"><p className="font-body text-[0.88rem] font-light text-mist">No results found. Try a different query.</p></Card>
              ) : (
                <div className="flex flex-col gap-[2px]">
                  {searchResults.map(r => (
                    <Card key={r.id} hover className="p-5 cursor-pointer" onClick={() => setExpandedResult(expandedResult === r.id ? null : r.id)}>
                      <div className="flex items-start justify-between mb-2">
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="font-body text-[0.58rem] font-light tracking-[0.12em] uppercase px-2 py-[2px] rounded-brand bg-forest/[0.06] text-forest border border-forest/[0.1]">{r.book_title}</span>
                          {r.book_author && <span className="font-body text-[0.65rem] font-light text-mist">{r.book_author}</span>}
                          {r.page_number && <span className="font-body text-[0.62rem] font-light text-gold">p. {r.page_number}</span>}
                        </div>
                        <span className="font-body text-[0.58rem] font-light text-mist">{Math.round(r.similarity * 100)}% match</span>
                      </div>
                      <p className="font-body text-[0.85rem] font-light text-ink-soft leading-[1.7]"
                        dir={/[\u0600-\u06FF]/.test(r.content.slice(0, 50)) ? "rtl" : "ltr"}>
                        {expandedResult === r.id ? r.content : (r.content.length > 400 ? r.content.slice(0, 400) + "..." : r.content)}
                      </p>
                      {r.content.length > 400 && (
                        <p className="font-body text-[0.65rem] font-light text-forest mt-2">
                          {expandedResult === r.id ? "Click to collapse" : "Click to expand full passage"}
                        </p>
                      )}
                    </Card>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* Book List */}
          {!searchMode && (
            <>
              <div className="flex items-center gap-3 mb-7 flex-wrap">
                <div className="flex-1 min-w-[200px] relative">
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="absolute left-3.5 top-1/2 -translate-y-1/2 text-mist"><circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" /></svg>
                  <input value={bookSearch} onChange={e => setBookSearch(e.target.value)} placeholder="Filter books by title or author..."
                    className="w-full font-body text-[0.88rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand pl-11 pr-4 py-2.5" />
                </div>
                {categories.map(c => (
                  <button key={c} onClick={() => setFilter(c)}
                    className={`font-body text-[0.62rem] font-light tracking-[0.18em] uppercase px-4 py-2.5 rounded-brand border transition-colors ${filter === c ? "bg-forest/[0.06] text-forest border-forest" : "text-mist border-cream-dark hover:bg-cream-dark"}`}>{c}</button>
                ))}
              </div>

              {loading ? (
                <div className="space-y-2">{[...Array(5)].map((_, i) => <div key={i} className="h-[72px] bg-white rounded-brand border border-cream-dark animate-pulse-soft" />)}</div>
              ) : books.length === 0 ? (
                <Card className="p-10 text-center">
                  <p className="font-body text-[0.92rem] font-light text-mist mb-3">No books in the library yet.</p>
                  <Button onClick={() => setShowUpload(true)}>Upload Your First Book</Button>
                </Card>
              ) : (
                <div className="flex flex-col gap-[2px]">
                  {filteredBooks.map(b => (
                    <Card key={b.id} hover className="p-[18px] flex items-center gap-4">
                      <div className="w-9 h-11 bg-forest/[0.06] rounded-brand flex items-center justify-center font-display text-[1.1rem] font-light text-forest flex-shrink-0">
                        {b.language === "ar" || b.language === "ar-en" || b.language === "ur" ? "\u0639" : "E"}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="font-display text-[1rem] font-medium text-forest">{b.title}</div>
                        <div className="font-body text-[0.78rem] font-light text-mist">{b.author || "Unknown author"}</div>
                      </div>
                      <span className="font-body text-[0.58rem] font-light tracking-[0.14em] uppercase text-mist">{b.category}</span>
                      <Badge status={b.processing_status} />
                      {b.chunk_count > 0 && <span className="font-body text-[0.68rem] font-light text-mist">{b.chunk_count.toLocaleString()} passages</span>}
                      {b.total_pages && <span className="font-body text-[0.68rem] font-light text-mist">{b.total_pages} pg</span>}
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}
        </div>
      </main>
    </>
  );
}
