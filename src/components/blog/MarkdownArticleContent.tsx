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
              className="text-primary dark:text-accent font-semibold underline decoration-accent/40 hover:decoration-accent transition-colors"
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
              className="text-primary dark:text-accent font-semibold underline decoration-accent/40 hover:decoration-accent transition-colors"
            >
              {match[1]}
            </a>
          );
        }
      } else if (match[3]) {
        // **bold**
        parts.push(
          <strong key={match.index} className="font-bold text-slate-900 dark:text-white">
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
        <ul key={`ul-${key}`} className="my-4 space-y-2 pl-6 list-disc text-slate-700 dark:text-slate-300">
          {currentList.map((item, idx) => (
            <li key={idx} className="leading-relaxed">
              {renderInline(item)}
            </li>
          ))}
        </ul>
      );
      currentList = [];
    }
  };

  const flushTable = (key: number) => {
    if (tableRows.length > 0) {
      const header = tableRows[0];
      const body = tableRows.slice(1);
      blocks.push(
        <div key={`table-${key}`} className="my-6 overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
          <table className="min-w-full divide-y divide-slate-200 dark:divide-slate-800 text-left text-sm">
            <thead className="bg-slate-100 dark:bg-slate-800/80 font-bold text-slate-900 dark:text-white">
              <tr>
                {header.map((col, idx) => (
                  <th key={idx} className="px-4 py-3">
                    {renderInline(col)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 dark:divide-slate-800/60 bg-white dark:bg-slate-900">
              {body.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-slate-50 dark:hover:bg-slate-800/40">
                  {row.map((cell, cIdx) => (
                    <td key={cIdx} className="px-4 py-3 text-slate-700 dark:text-slate-300">
                      {renderInline(cell)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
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
        <hr key={`hr-${i}`} className="my-8 border-t border-slate-200 dark:border-slate-800" />
      );
      continue;
    }

    // H2 Headings
    if (line.startsWith("## ")) {
      const headingText = line.replace(/^##\s+/, "");
      const id = getHeadingId(headingText);
      blocks.push(
        <h2
          key={`h2-${i}`}
          id={id}
          className="mt-10 mb-4 text-2xl sm:text-3xl font-extrabold text-slate-900 dark:text-white scroll-mt-24 border-b border-slate-100 dark:border-slate-800/80 pb-2.5"
        >
          {renderInline(headingText)}
        </h2>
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
          className="mt-6 mb-3 text-xl sm:text-2xl font-bold text-slate-900 dark:text-white scroll-mt-24"
        >
          {renderInline(headingText)}
        </h3>
      );
      continue;
    }

    // Standard paragraph
    blocks.push(
      <p
        key={`p-${i}`}
        className="my-4 text-base sm:text-lg leading-relaxed text-slate-700 dark:text-slate-300"
      >
        {renderInline(line)}
      </p>
    );
  }

  // Flush any trailing list or table
  flushList(lines.length);
  flushTable(lines.length);

  return <div className="blog-prose space-y-2">{blocks}</div>;
}
