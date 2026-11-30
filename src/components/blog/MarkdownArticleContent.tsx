import React from "react";
import Link from "next/link";

interface MarkdownArticleContentProps {
  content: string;
  tableOfContents?: { id: string; title: string }[];
}

export function MarkdownArticleContent({
  content,
  tableOfContents = [],
}: MarkdownArticleContentProps) {
  // Map headings to ids from tableOfContents if possible
  const getHeadingId = (text: string): string => {
    const clean = text.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
    const match = tableOfContents.find(
      (toc) =>
        toc.title.toLowerCase().trim() === text.toLowerCase().trim() ||
        toc.id === clean
    );
    return match ? match.id : clean;
  };

  // Helper to render inline markdown (bold, links)
  const renderInline = (text: string): React.ReactNode => {
    // Match [link text](url) or **bold**
    const parts: React.ReactNode[] = [];
    const linkRegex = /\[([^\]]+)\]\(([^)]+)\)|\*\*([^*]+)\*\*/g;
    let lastIndex = 0;
    let match: RegExpExecArray | null;

    while ((match = linkRegex.exec(text)) !== null) {
      if (match.index > lastIndex) {
        parts.push(text.substring(lastIndex, match.index));
      }

      if (match[1] && match[2]) {
        // [Link](url)
        const isInternal = match[2].startsWith("/") || match[2].startsWith("#");
        if (isInternal) {
          parts.push(
            <Link
              key={match.index}
              href={match[2]}
              className="text-primary hover:text-accent font-semibold underline decoration-accent/40 hover:decoration-accent decoration-2 underline-offset-2 transition-all"
            >
              {match[1]}
            </Link>
          );
        } else {
          parts.push(
            <a
              key={match.index}
              href={match[2]}
              target="_blank"
              rel="noopener noreferrer"
              className="text-primary hover:text-accent font-semibold underline decoration-accent/40 hover:decoration-accent decoration-2 underline-offset-2 transition-all"
            >
              {match[1]}
            </a>
          );
        }
      } else if (match[3]) {
        // **bold**
        parts.push(
          <strong key={match.index} className="font-bold text-slate-900">
            {match[3]}
          </strong>
        );
      }

      lastIndex = match.index + match[0].length;
    }

    if (lastIndex < text.length) {
      parts.push(text.substring(lastIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  // Process markdown into blocks
  const lines = content.split("\n");
  const blocks: React.ReactNode[] = [];
  let currentList: string[] = [];
  let tableRows: string[][] = [];
  let inTable = false;

  const flushList = (key: number) => {
    if (currentList.length > 0) {
      blocks.push(
        <div key={`list-wrap-${key}`} className="my-5 p-4 sm:p-5 rounded-2xl bg-slate-50 border border-slate-200/80">
          <ul className="space-y-3">
            {currentList.map((item, idx) => (
              <li key={idx} className="flex items-start gap-3 text-slate-700 leading-relaxed text-sm sm:text-base">
                <span className="w-2 h-2 rounded-full bg-accent mt-2 shrink-0 shadow-xs ring-4 ring-accent/15" />
                <div className="flex-1">{renderInline(item)}</div>
              </li>
            ))}
          </ul>
        </div>
      );
      currentList = [];
    }
  };

  const flushTable = (key: number) => {
    if (tableRows.length > 0) {
      const header = tableRows[0];
      const body = tableRows.slice(1);
      blocks.push(
        <div key={`table-${key}`} className="my-8 overflow-hidden rounded-2xl border border-slate-200/90 shadow-xs bg-white">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
              <thead className="bg-primary text-white font-bold text-xs uppercase tracking-wider">
                <tr>
                  {header.map((col, idx) => (
                    <th key={idx} className="px-5 py-4">
                      {renderInline(col)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 bg-white">
                {body.map((row, rIdx) => (
                  <tr key={rIdx} className="hover:bg-slate-50 transition-colors even:bg-slate-50/50">
                    {row.map((cell, cIdx) => (
                      <td key={cIdx} className="px-5 py-3.5 text-slate-700 font-medium">
                        {renderInline(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      );
      tableRows = [];
      inTable = false;
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const line = rawLine.trim();

    // Table row detection
    if (line.startsWith("|") && line.endsWith("|")) {
      flushList(i);
      // Check if separator line (|---|---|)
      if (/^\|[\s-:]+\|/.test(line) && line.includes("---")) {
        continue;
      }
      const cells = line
        .split("|")
        .slice(1, -1)
        .map((c) => c.trim());
      tableRows.push(cells);
      inTable = true;
      continue;
    } else if (inTable) {
      flushTable(i);
    }

    // List item detection (- or * )
    if (line.startsWith("- ") || line.startsWith("* ")) {
      currentList.push(line.replace(/^[-*]\s+/, ""));
      continue;
    } else {
      flushList(i);
    }

    // Empty line
    if (!line) {
      continue;
    }

    // Horizontal Rule
    if (line === "---" || line === "***") {
      blocks.push(
        <div key={`hr-${i}`} className="my-10 flex items-center gap-4">
          <div className="flex-1 h-px bg-slate-200" />
          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
          <span className="w-2 h-2 rounded-full bg-primary" />
          <span className="w-1.5 h-1.5 rounded-full bg-accent" />
          <div className="flex-1 h-px bg-slate-200" />
        </div>
      );
      continue;
    }

    // H2 Headings
    if (line.startsWith("## ")) {
      const headingText = line.replace(/^##\s+/, "");
      const id = getHeadingId(headingText);
      blocks.push(
        <div key={`h2-${i}`} className="mt-12 mb-5 pt-3">
          <div className="flex items-center gap-2 text-xs font-bold uppercase tracking-wider text-accent mb-2">
            <span className="w-2 h-4 bg-accent rounded-full" />
            <span>Key Research Sector</span>
          </div>
          <h2
            id={id}
            className="text-2xl sm:text-3xl font-extrabold text-slate-900 scroll-mt-28 leading-snug tracking-tight pb-3 border-b border-slate-200/80"
          >
            {renderInline(headingText)}
          </h2>
        </div>
      );
      continue;
    }

    // H3 Headings
    if (line.startsWith("### ")) {
      const headingText = line.replace(/^###\s+/, "");
      const id = getHeadingId(headingText);
      blocks.push(
        <h3
          key={`h3-${i}`}
          id={id}
          className="mt-8 mb-3 text-lg sm:text-xl font-bold text-slate-900 scroll-mt-28 flex items-center gap-2.5"
        >
          <span className="w-2.5 h-2.5 rounded-full bg-primary/80 ring-4 ring-primary/10 shrink-0" />
          <span>{renderInline(headingText)}</span>
        </h3>
      );
      continue;
    }

    // Standard paragraph
    blocks.push(
      <p
        key={`p-${i}`}
        className="my-4 text-base sm:text-[17px] leading-[1.8] text-slate-700 font-normal"
      >
        {renderInline(line)}
      </p>
    );
  }

  // Flush any trailing list or table
  flushList(lines.length);
  flushTable(lines.length);

  return <div className="blog-prose space-y-1">{blocks}</div>;
}
