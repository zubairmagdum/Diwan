"use client";

import { useState, useRef, useEffect, Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Sidebar from "@/components/layout/Sidebar";
import { Tag, GoldRule, Button, Card } from "@/components/ui/brand";
import { audiences, durations } from "@/lib/brand";
import OutputRenderer from "@/components/lectures/OutputRenderer";
import { exportToDocx } from "@/lib/export/docx-export";

interface ChatMessage { role: "user" | "assistant"; content: string; }

function LectureWorkspaceInner() {
  const searchParams = useSearchParams();
  const existingId = searchParams.get("id");

  const [lectureId, setLectureId] = useState<string | null>(existingId);
  const [topic, setTopic] = useState("");
  const [lectureTitle, setLectureTitle] = useState("");
  const [audience, setAudience] = useState("General");
  const [duration, setDuration] = useState("30\u201345 minutes");
  const [lectureDate, setLectureDate] = useState(new Date().toISOString().split("T")[0]);
  const [location, setLocation] = useState("");
  const [tags, setTags] = useState("");
  const [generating, setGenerating] = useState(false);
  const [progress, setProgress] = useState(0);
  const [research, setResearch] = useState("");
  const [notes, setNotes] = useState("");
  const [tab, setTab] = useState<"notes" | "research">("notes");
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const [loadingExisting, setLoadingExisting] = useState(!!existingId);
  const [saved, setSaved] = useState(!!existingId);
  const [saving, setSaving] = useState(false);
  // Refinement chat
  const [showChat, setShowChat] = useState(false);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [chatInput, setChatInput] = useState("");
  const [chatLoading, setChatLoading] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);
  const progressRef = useRef(0);

  const generated = research.length > 0 || notes.length > 0;

  useEffect(() => {
    if (existingId) {
      fetch(`/api/lectures?id=${existingId}`)
        .then((res) => res.json())
        .then((data) => {
          if (data && data.id) {
            setLectureId(data.id); setTopic(data.topic || ""); setLectureTitle(data.title || "");
            setAudience(data.audience || "General"); setDuration(data.duration || "30\u201345 minutes");
            setLectureDate(data.lecture_date || new Date().toISOString().split("T")[0]);
            setLocation(data.location || ""); setTags(data.tags ? data.tags.join(", ") : "");
            setResearch(data.research_output || ""); setNotes(data.notes_output || "");
            setSaved(true);
          }
          setLoadingExisting(false);
        })
        .catch(() => setLoadingExisting(false));
    }
  }, [existingId]);

  useEffect(() => { chatEndRef.current?.scrollIntoView({ behavior: "smooth" }); }, [chatMessages]);

  // Generate — does NOT save automatically
  const handleGenerate = async () => {
    if (!topic.trim() || generating) return;
    const finalTitle = lectureTitle.trim() || topic.trim().slice(0, 80);
    if (!lectureTitle.trim()) setLectureTitle(finalTitle);
    setGenerating(true); setError(""); setProgress(0); progressRef.current = 0; setSaved(false); setLectureId(null);

    const iv = setInterval(() => {
      progressRef.current += Math.random() * 4;
      if (progressRef.current > 95) progressRef.current = 95;
      setProgress(progressRef.current);
    }, 500);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ topic, title: finalTitle, audience, duration, location, tags, lectureDate }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Generation failed");
      setResearch(data.research || ""); setNotes(data.notes || ""); setProgress(100);
      // Store the lecture ID but mark as unsaved (auto-save from API)
      if (data.lecture?.id) {
        setLectureId(data.lecture.id);
        setSaved(true); // API auto-saves for now
      }
    } catch (err: any) { setError(err.message); }
    finally { clearInterval(iv); setTimeout(() => setGenerating(false), 300); }
  };

  // Save explicitly
  const handleSave = async () => {
    if (!generated || saving) return;
    setSaving(true);
    try {
      if (lectureId) {
        // Already saved by generate, just update
        setSaved(true);
      } else {
        // Manual save of unsaved lecture
        const res = await fetch("/api/lectures", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title: lectureTitle || topic.slice(0, 80), topic, audience, duration,
            location: location || null, tags: tags ? tags.split(",").map(t => t.trim()).filter(Boolean) : [],
            lecture_date: lectureDate, research_output: research, notes_output: notes, status: "complete",
          }),
        });
        const data = await res.json();
        if (data.id) { setLectureId(data.id); setSaved(true); window.history.replaceState(null, "", `/lectures?id=${data.id}`); }
      }
    } catch {}
    setSaving(false);
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(tab === "research" ? research : notes);
    setCopied(true); setTimeout(() => setCopied(false), 2000);
  };

  const handleExport = () => {
    const content = tab === "research" ? research : notes;
    exportToDocx(content, lectureTitle || topic.slice(0, 80), {
      date: lectureDate ? new Date(lectureDate + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" }) : undefined,
      location: location || undefined,
      audience: audience !== "General" ? audience : undefined,
    });
  };

  const handleNew = () => {
    setLectureId(null); setTopic(""); setLectureTitle(""); setAudience("General");
    setDuration("30\u201345 minutes"); setLectureDate(new Date().toISOString().split("T")[0]);
    setLocation(""); setTags(""); setResearch(""); setNotes(""); setError("");
    setSaved(false); setChatMessages([]); setShowChat(false);
    window.history.replaceState(null, "", "/lectures");
  };

  // Conversational refinement
  const handleChatSend = async () => {
    if (!chatInput.trim() || chatLoading) return;
    const userMsg = chatInput.trim();
    setChatInput("");
    setChatMessages(prev => [...prev, { role: "user", content: userMsg }]);
    setChatLoading(true);

    try {
      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          lectureId,
          topic: `REFINEMENT REQUEST for lecture on "${topic}":\n\nCurrent notes:\n${notes.slice(0, 3000)}\n\nScholar's instruction: ${userMsg}\n\nPlease adjust the lecture notes according to the scholar's instruction. Keep the same structure and methodology. Output the complete revised PART TWO.`,
          audience, duration,
        }),
      });
      const data = await res.json();
      if (data.notes) {
        setNotes(data.notes);
        setChatMessages(prev => [...prev, { role: "assistant", content: "Notes updated based on your instruction. Check the Lecture Notes tab." }]);
      } else if (data.research) {
        setNotes(data.research);
        setChatMessages(prev => [...prev, { role: "assistant", content: "Notes updated. Check the Lecture Notes tab." }]);
      } else {
        setChatMessages(prev => [...prev, { role: "assistant", content: "I couldn't process that refinement. Try being more specific." }]);
      }
    } catch {
      setChatMessages(prev => [...prev, { role: "assistant", content: "Something went wrong. Please try again." }]);
    }
    setChatLoading(false);
  };

  const progressLabel = progress < 20 ? "Extracting concepts\u2026" : progress < 45 ? "Retrieving sources\u2026" : progress < 70 ? "Generating research file\u2026" : progress < 95 ? "Generating lecture notes\u2026" : "Finishing\u2026";
  const flagCount = (research + notes).split("\u26A0").length - 1;

  if (loadingExisting) return (<><Sidebar /><main className="ml-[220px] p-12"><div className="flex items-center justify-center min-h-[400px]"><div className="font-body text-mist">Loading lecture{"\u2026"}</div></div></main></>);

  return (
    <>
      <Sidebar />
      <main className="ml-[220px] p-12">
        <div className="flex gap-6 max-w-[1400px]">
          {/* Left Panel */}
          <div className="w-[280px] flex-shrink-0">
            <Card className="p-6 sticky top-0">
              <div className="flex items-center justify-between mb-1">
                <Tag>Lecture Setup</Tag>
                {generated && <button onClick={handleNew} className="font-body text-[0.6rem] font-light tracking-[0.12em] uppercase text-forest hover:text-forest-mid">+ New</button>}
              </div>
              <GoldRule />

              <label className="block mb-4">
                <span className="font-body text-[0.65rem] font-light tracking-[0.2em] uppercase text-mist block mb-1.5">Lecture Title</span>
                <input value={lectureTitle} onChange={e => setLectureTitle(e.target.value)} placeholder="e.g., Jumu'ah Khutbah"
                  className="w-full font-body text-[0.88rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-3 py-2" />
              </label>

              <label className="block mb-4">
                <span className="font-body text-[0.65rem] font-light tracking-[0.2em] uppercase text-mist block mb-1.5">Topic</span>
                <textarea value={topic} onChange={e => setTopic(e.target.value)} placeholder="What is the lecture about?" rows={2}
                  className="w-full font-body text-[0.88rem] font-light leading-[1.6] text-ink-soft bg-cream border border-cream-dark rounded-brand px-3 py-2.5 resize-none" />
              </label>

              <div className="grid grid-cols-2 gap-2 mb-4">
                <label className="block">
                  <span className="font-body text-[0.6rem] font-light tracking-[0.2em] uppercase text-mist block mb-1">Date</span>
                  <input type="date" value={lectureDate} onChange={e => setLectureDate(e.target.value)}
                    className="w-full font-body text-[0.82rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-2.5 py-2" />
                </label>
                <label className="block">
                  <span className="font-body text-[0.6rem] font-light tracking-[0.2em] uppercase text-mist block mb-1">Location</span>
                  <input value={location} onChange={e => setLocation(e.target.value)} placeholder="e.g., Allen Masjid"
                    className="w-full font-body text-[0.82rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-2.5 py-2" />
                </label>
              </div>

              <label className="block mb-4">
                <span className="font-body text-[0.6rem] font-light tracking-[0.2em] uppercase text-mist block mb-1">Tags</span>
                <input value={tags} onChange={e => setTags(e.target.value)} placeholder="Ramadan, Hadith, Tazkiyah"
                  className="w-full font-body text-[0.82rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-2.5 py-2" />
              </label>

              <div className="grid grid-cols-2 gap-2 mb-5">
                <label className="block">
                  <span className="font-body text-[0.6rem] font-light tracking-[0.2em] uppercase text-mist block mb-1">Audience</span>
                  <select value={audience} onChange={e => setAudience(e.target.value)}
                    className="w-full font-body text-[0.78rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-2.5 py-2 appearance-none">
                    {audiences.map(a => <option key={a}>{a}</option>)}
                  </select>
                </label>
                <label className="block">
                  <span className="font-body text-[0.6rem] font-light tracking-[0.2em] uppercase text-mist block mb-1">Duration</span>
                  <select value={duration} onChange={e => setDuration(e.target.value)}
                    className="w-full font-body text-[0.78rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-2.5 py-2 appearance-none">
                    {durations.map(d => <option key={d}>{d}</option>)}
                  </select>
                </label>
              </div>

              <Button disabled={generating || !topic.trim()} onClick={handleGenerate} className="w-full justify-center">
                {generating ? (<><span className="inline-block w-3.5 h-3.5 border-2 border-gold-light border-t-transparent rounded-full animate-spin" />Generating{"\u2026"} {Math.round(progress)}%</>) :
                  generated ? (<><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" /></svg>Regenerate</>) :
                    (<><svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" /></svg>Generate</>)}
              </Button>

              {generating && (
                <div className="mt-3">
                  <div className="w-full h-[2px] bg-cream-dark rounded-brand overflow-hidden"><div className="h-full bg-forest rounded-brand transition-all duration-300" style={{ width: `${progress}%` }} /></div>
                  <p className="font-body text-[0.6rem] font-light text-mist mt-1.5">{progressLabel}</p>
                </div>
              )}

              {/* Saved status */}
              {generated && !generating && (
                <div className="mt-3 flex items-center gap-1.5 justify-center">
                  {saved ? (
                    <>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="text-forest"><polyline points="20 6 9 17 4 12" /></svg>
                      <span className="font-body text-[0.6rem] font-light text-forest tracking-[0.1em] uppercase">Saved</span>
                    </>
                  ) : (
                    <button onClick={handleSave} disabled={saving}
                      className="font-body text-[0.6rem] font-light text-gold tracking-[0.1em] uppercase hover:text-forest transition-colors">
                      {saving ? "Saving\u2026" : "Save to Library"}
                    </button>
                  )}
                </div>
              )}

              {error && (
                <div className="mt-3 border-l-[3px] border-red-500 bg-red-50 rounded-brand p-2.5">
                  <p className="font-body text-[0.75rem] font-light text-red-800">{error}</p>
                </div>
              )}
            </Card>
          </div>

          {/* Center Panel — Output */}
          <div className="flex-1 min-w-0">
            {!generated && !generating ? (
              <div className="flex items-center justify-center min-h-[400px]">
                <div className="text-center max-w-[320px]">
                  <div className="text-mist mb-5 opacity-40">
                    <svg width="32" height="32" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2l2.4 7.2L22 12l-7.6 2.8L12 22l-2.4-7.2L2 12l7.6-2.8L12 2z" /></svg>
                  </div>
                  <h3 className="font-display text-[1.5rem] font-light text-forest mb-2">Ready to prepare</h3>
                  <p className="font-body text-[0.88rem] font-light text-mist leading-[1.7]">Enter a topic and generate. The methodology handles the structure, sources, and formatting.</p>
                </div>
              </div>
            ) : (
              <Card className="overflow-hidden">
                {generated && (
                  <div className="px-7 pt-5 pb-3 border-b border-cream-dark">
                    <h2 className="font-display text-[1.3rem] font-light text-forest">{lectureTitle || topic.slice(0, 80)}</h2>
                    <div className="flex items-center gap-3 mt-1.5 flex-wrap">
                      {lectureDate && <span className="font-body text-[0.62rem] font-light tracking-[0.1em] text-mist">{new Date(lectureDate + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}</span>}
                      {location && <><span className="text-gold text-[0.4rem]">{"\u25C6"}</span><span className="font-body text-[0.62rem] font-light tracking-[0.1em] text-mist">{location}</span></>}
                      {audience !== "General" && <><span className="text-gold text-[0.4rem]">{"\u25C6"}</span><span className="font-body text-[0.62rem] font-light tracking-[0.1em] text-mist">{audience}</span></>}
                    </div>
                    {tags && <div className="flex gap-1.5 mt-2">{tags.split(",").filter(t => t.trim()).map((tag, i) => <span key={i} className="font-body text-[0.55rem] font-light tracking-[0.1em] uppercase px-2 py-[2px] rounded-brand bg-forest/[0.06] text-forest border border-forest/[0.1]">{tag.trim()}</span>)}</div>}
                  </div>
                )}

                <div className="flex items-center justify-between border-b border-cream-dark px-7">
                  <div className="flex">
                    {(["notes", "research"] as const).map(t => (
                      <button key={t} onClick={() => setTab(t)} className={`font-body text-[0.7rem] font-light tracking-[0.12em] uppercase px-4 py-3.5 border-b-2 transition-colors ${tab === t ? "border-forest text-forest" : "border-transparent text-mist hover:text-ink-soft"}`}>
                        {t === "notes" ? "Lecture Notes" : "Research File"}
                      </button>
                    ))}
                  </div>
                  <div className="flex gap-1.5">
                    <Button variant="ghost" onClick={handleCopy} className="!px-3 !py-1.5">
                      {copied ? <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="20 6 9 17 4 12" /></svg> :
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2" /><path d="M5 15H4a2 2 0 01-2-2V4a2 2 0 012-2h9a2 2 0 012 2v1" /></svg>}
                      {copied ? "Copied" : "Copy"}
                    </Button>
                    <Button variant="ghost" onClick={handleExport} className="!px-3 !py-1.5">
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" /><polyline points="7 10 12 15 17 10" /><line x1="12" y1="15" x2="12" y2="3" /></svg>
                      Export
                    </Button>
                    {generated && (
                      <Button variant="ghost" onClick={() => setShowChat(!showChat)} className="!px-3 !py-1.5">
                        <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 01-2 2H7l-4 4V5a2 2 0 012-2h14a2 2 0 012 2z" /></svg>
                        Refine
                      </Button>
                    )}
                  </div>
                </div>

                <div className="px-7 py-7 max-h-[calc(100vh-280px)] overflow-y-auto">
                  {generating ? (
                    <div className="space-y-3">{[...Array(12)].map((_, i) => <div key={i} className="h-2.5 bg-cream-dark rounded-brand animate-pulse-soft" style={{ width: i % 4 === 0 ? "30%" : i % 3 === 0 ? "60%" : i % 2 === 0 ? "100%" : "78%" }} />)}</div>
                  ) : (
                    <OutputRenderer content={tab === "research" ? research : notes} />
                  )}
                </div>

                {generated && flagCount > 0 && (
                  <div className="border-t border-cream-dark px-7 py-3 bg-gold/[0.06] flex items-center gap-2">
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gold flex-shrink-0"><path d="M4 15s1-1 4-1 5 2 8 2 4-1 4-1V3s-1 1-4 1-5-2-8-2-4 1-4 1z" /><line x1="4" y1="22" x2="4" y2="15" /></svg>
                    <span className="font-body text-[0.75rem] font-light text-gold"><strong className="font-medium">{flagCount}</strong> item{flagCount !== 1 ? "s" : ""} flagged for verification</span>
                  </div>
                )}
              </Card>
            )}
          </div>

          {/* Right Panel — Refinement Chat */}
          {showChat && generated && (
            <div className="w-[320px] flex-shrink-0">
              <div className="sticky top-0 overflow-hidden flex flex-col bg-white border border-cream-dark rounded-brand" style={{ maxHeight: "calc(100vh - 96px)" }}>
                <div className="px-5 py-4 border-b border-cream-dark flex items-center justify-between">
                  <div>
                    <Tag>Refine Notes</Tag>
                    <p className="font-body text-[0.68rem] font-light text-mist mt-0.5">Tell me what to change</p>
                  </div>
                  <button onClick={() => setShowChat(false)} className="text-mist hover:text-forest">
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" /></svg>
                  </button>
                </div>

                <div className="flex-1 overflow-y-auto p-4 space-y-3">
                  {chatMessages.length === 0 && (
                    <div className="text-center py-8">
                      <p className="font-body text-[0.78rem] font-light text-mist leading-[1.6]">
                        Ask me to adjust your notes. For example:
                      </p>
                      <div className="mt-3 space-y-1.5">
                        {[
                          "Add a section on tawbah using al-Ghazali",
                          "Replace the opening hook with a sirah story",
                          "Make the punchlines more direct",
                          "Search Mirqat for hadith about sincerity",
                        ].map((s, i) => (
                          <button key={i} onClick={() => setChatInput(s)}
                            className="block w-full text-left font-body text-[0.72rem] font-light text-forest bg-cream hover:bg-cream-dark rounded-brand px-3 py-2 transition-colors">
                            {"\u201C"}{s}{"\u201D"}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {chatMessages.map((msg, i) => (
                    <div key={i} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-[85%] rounded-brand px-3.5 py-2.5 ${msg.role === "user" ? "bg-forest text-white" : "bg-cream border border-cream-dark text-ink-soft"}`}>
                        <p className="font-body text-[0.78rem] font-light leading-[1.6]">{msg.content}</p>
                      </div>
                    </div>
                  ))}

                  {chatLoading && (
                    <div className="flex justify-start">
                      <div className="bg-cream border border-cream-dark rounded-brand px-3.5 py-2.5">
                        <div className="flex gap-1"><span className="w-1.5 h-1.5 bg-mist rounded-full animate-bounce" /><span className="w-1.5 h-1.5 bg-mist rounded-full animate-bounce" style={{ animationDelay: "0.1s" }} /><span className="w-1.5 h-1.5 bg-mist rounded-full animate-bounce" style={{ animationDelay: "0.2s" }} /></div>
                      </div>
                    </div>
                  )}
                  <div ref={chatEndRef} />
                </div>

                <div className="p-3 border-t border-cream-dark">
                  <div className="flex gap-2">
                    <input value={chatInput} onChange={e => setChatInput(e.target.value)}
                      onKeyDown={e => e.key === "Enter" && handleChatSend()}
                      placeholder="e.g., Add more on patience..."
                      className="flex-1 font-body text-[0.82rem] font-light text-ink-soft bg-cream border border-cream-dark rounded-brand px-3 py-2" />
                    <button onClick={handleChatSend} disabled={chatLoading || !chatInput.trim()}
                      className="bg-forest text-white rounded-brand px-3 py-2 disabled:opacity-40">
                      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" /></svg>
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>
    </>
  );
}

export default function LecturesPage() {
  return (
    <Suspense fallback={<div className="ml-[220px] p-12"><div className="font-body text-mist">Loading{"\u2026"}</div></div>}>
      <LectureWorkspaceInner />
    </Suspense>
  );
}
