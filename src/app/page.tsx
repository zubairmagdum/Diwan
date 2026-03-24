"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import Sidebar from "@/components/layout/Sidebar";
import { Tag, GoldRule, Badge, Button, PageTitle, Card } from "@/components/ui/brand";
import { Lecture } from "@/lib/supabase/types";

export default function DashboardPage() {
  const [lectures, setLectures] = useState<Lecture[]>([]);
  const [loading, setLoading] = useState(true);
  const [bookStats, setBookStats] = useState<{ total: number; indexed: number; passages: number } | null>(null);

  useEffect(() => {
    fetch("/api/lectures")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) setLectures(data);
        setLoading(false);
      })
      .catch(() => setLoading(false));
    fetch("/api/books")
      .then((res) => res.json())
      .then((data) => {
        if (Array.isArray(data)) {
          const indexed = data.filter((b: any) => b.chunk_count > 0).length;
          const passages = data.reduce((s: number, b: any) => s + (b.chunk_count || 0), 0);
          setBookStats({ total: data.length, indexed, passages });
        }
      })
      .catch(() => {});
  }, []);

  const completeLectures = lectures.filter((l) => l.status === "complete");
  const draftLectures = lectures.filter((l) => l.status === "draft" || l.status === "generating");
  const totalTokens = lectures.reduce((sum, l) => sum + (l.prompt_tokens || 0) + (l.completion_tokens || 0), 0);
  const estimatedCost = (totalTokens / 1000000 * 3).toFixed(2); // rough estimate

  const formatDate = (dateStr: string) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString("en-US", { month: "short", day: "numeric" });
  };

  return (
    <>
      <Sidebar />
      <main className="ml-[220px] p-12">
        <div className="max-w-[760px]">
          <Tag>Dashboard</Tag>
          <PageTitle emphasis="preparation">Lecture</PageTitle>
          <GoldRule />
          <p className="font-body text-[0.97rem] font-light leading-[1.88] text-ink-soft max-w-[680px] mb-12">
            Structured research and delivery-ready notes for scholars. Enter a
            topic and generate — the methodology handles the rest.
          </p>

          {/* Stats */}
          <div className="grid grid-cols-3 gap-[2px] mb-14">
            <Card className="p-8">
              <Tag>Lectures</Tag>
              <div className="font-display text-[1.8rem] font-light text-forest mt-2.5 mb-1">
                {loading ? "..." : lectures.length}
              </div>
              <div className="font-body text-[0.72rem] font-light text-mist">
                {completeLectures.length} complete{draftLectures.length > 0 ? ` · ${draftLectures.length} draft` : ""}
              </div>
            </Card>
            <Card className="p-8">
              <Tag>Library</Tag>
              <div className="font-display text-[1.8rem] font-light text-forest mt-2.5 mb-1">
                {bookStats ? `${bookStats.total} books` : "..."}
              </div>
              <div className="font-body text-[0.72rem] font-light text-mist">
                {bookStats ? `${bookStats.indexed} indexed · ${bookStats.passages.toLocaleString()} passages` : "Loading"}
              </div>
            </Card>
            <Card className="p-8">
              <Tag>Usage</Tag>
              <div className="font-display text-[1.8rem] font-light text-forest mt-2.5 mb-1">
                {loading ? "..." : `${completeLectures.length} generated`}
              </div>
              <div className="font-body text-[0.72rem] font-light text-mist">
                {totalTokens > 0 ? `~$${estimatedCost} estimated` : "No usage yet"}
              </div>
            </Card>
          </div>

          {/* Recent Lectures */}
          <div className="flex items-center justify-between mb-5">
            <Tag>Recent Lectures</Tag>
            <Link href="/lectures">
              <Button>
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                  <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                </svg>
                New Lecture
              </Button>
            </Link>
          </div>

          {loading ? (
            <div className="space-y-2">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="h-20 bg-white rounded-brand border border-cream-dark animate-pulse-soft" />
              ))}
            </div>
          ) : lectures.length === 0 ? (
            <Card className="p-10 text-center">
              <p className="font-body text-[0.92rem] font-light text-mist mb-4">
                No lectures yet. Create your first one.
              </p>
              <Link href="/lectures">
                <Button>
                  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                    <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
                  </svg>
                  Create Lecture
                </Button>
              </Link>
            </Card>
          ) : (
            <div className="flex flex-col gap-[2px]">
              {lectures.slice(0, 10).map((lec) => (
                <Link key={lec.id} href={`/lectures?id=${lec.id}`}>
                  <Card hover className="p-5 flex items-center justify-between">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2.5 mb-1">
                        <span className="font-display text-[1.1rem] font-medium text-forest truncate">
                          {lec.title}
                        </span>
                        <Badge status={lec.status} />
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-body text-[0.82rem] font-light text-mist">
                          {lec.topic.length > 60 ? lec.topic.slice(0, 60) + "..." : lec.topic}
                        </span>
                        {lec.tags && lec.tags.length > 0 && (
                          <div className="flex gap-1">
                            {lec.tags.slice(0, 3).map((tag, i) => (
                              <span key={i} className="font-body text-[0.52rem] font-light tracking-[0.1em] uppercase px-1.5 py-[1px] rounded-brand bg-forest/[0.06] text-forest border border-forest/[0.1]">
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-4 ml-4 font-body text-[0.68rem] font-light text-mist tracking-[0.08em]">
                      {lec.location && <span>{lec.location}</span>}
                      <span>{lec.audience}</span>
                      <span>{formatDate(lec.created_at)}</span>
                      <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" className="text-gold">
                        <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
                      </svg>
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </div>
      </main>
    </>
  );
}
