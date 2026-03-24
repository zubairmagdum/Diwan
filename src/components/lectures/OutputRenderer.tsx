"use client";

import ReactMarkdown from "react-markdown";

// Renders AI output as properly formatted content
// following Diwan brand typography and spacing

export default function OutputRenderer({ content }: { content: string }) {
  return (
    <ReactMarkdown
      components={{
        // Section headings — Cormorant Garamond
        h1: ({ children }) => (
          <h1 className="font-display text-[1.6rem] font-light text-forest mt-10 mb-3 first:mt-0">
            {children}
          </h1>
        ),
        h2: ({ children }) => (
          <div className="mt-10 mb-4 first:mt-0">
            <h2 className="font-display text-[1.35rem] font-light text-forest mb-1">
              {children}
            </h2>
            <div className="w-[44px] h-[1px] bg-gold" />
          </div>
        ),
        h3: ({ children }) => (
          <h3 className="font-display text-[1.15rem] font-medium text-forest mt-7 mb-2">
            {children}
          </h3>
        ),
        h4: ({ children }) => (
          <h4 className="font-body text-[0.78rem] font-light tracking-[0.18em] uppercase text-gold mt-6 mb-2">
            {children}
          </h4>
        ),

        // Body text — Jost Light
        p: ({ children }) => {
          // Check if this paragraph contains Arabic (RTL text)
          const text = String(children);
          const hasArabic = /[\u0600-\u06FF\u0750-\u077F\u08A0-\u08FF\uFB50-\uFDFF\uFE70-\uFEFF]/.test(text);

          if (hasArabic && text.length < 200) {
            // Short Arabic text — likely a verse or hadith, center it
            return (
              <p
                className="font-body text-[1.15rem] leading-[2.2] text-forest text-center my-4"
                style={{ fontFamily: "'Amiri', 'Traditional Arabic', Georgia, serif" }}
                dir="rtl"
              >
                {children}
              </p>
            );
          }

          return (
            <p className="font-body text-[0.94rem] font-light leading-[1.85] text-ink-soft mb-3">
              {children}
            </p>
          );
        },

        // Lists
        ul: ({ children }) => (
          <ul className="mb-4 space-y-1.5">{children}</ul>
        ),
        ol: ({ children }) => (
          <ol className="mb-4 space-y-1.5 list-decimal list-outside ml-5">{children}</ol>
        ),
        li: ({ children }) => (
          <li className="font-body text-[0.94rem] font-light leading-[1.85] text-ink-soft pl-1 flex gap-2">
            <span className="text-gold mt-[2px] flex-shrink-0">—</span>
            <span>{children}</span>
          </li>
        ),

        // Bold — used for punchlines and emphasis
        strong: ({ children }) => (
          <strong className="font-medium text-forest">{children}</strong>
        ),

        // Italic — used for translations
        em: ({ children }) => (
          <em className="italic text-ink-soft">{children}</em>
        ),

        // Horizontal rules — gold divider
        hr: () => (
          <div className="my-8 flex items-center gap-3">
            <div className="flex-1 h-[1px] bg-cream-dark" />
            <span className="text-gold text-[0.5rem]">◆</span>
            <div className="flex-1 h-[1px] bg-cream-dark" />
          </div>
        ),

        // Blockquotes — used for delivery notes and value highlights
        blockquote: ({ children }) => (
          <blockquote className="border-l-[3px] border-gold bg-cream rounded-brand px-5 py-4 my-4">
            {children}
          </blockquote>
        ),

        // Code blocks — for delivery notes like [Pause here]
        code: ({ children, className }) => {
          // Inline code
          if (!className) {
            return (
              <code className="font-body text-[0.82rem] text-mist bg-cream-dark px-1.5 py-0.5 rounded-brand">
                {children}
              </code>
            );
          }
          // Block code
          return (
            <code className="font-body text-[0.85rem] text-ink-soft">
              {children}
            </code>
          );
        },

        // Links
        a: ({ children, href }) => (
          <a href={href} className="text-forest underline underline-offset-2 decoration-gold/40 hover:decoration-gold">
            {children}
          </a>
        ),
      }}
    >
      {content}
    </ReactMarkdown>
  );
}
