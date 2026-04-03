import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { cn } from "@/shared/lib/utils";

interface MarkdownContentProps {
  readonly content: string;
  readonly className?: string;
}

export function MarkdownContent({ content, className }: MarkdownContentProps) {
  return (
    <div className={cn("markdown-content text-sm leading-relaxed", className)}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        components={{
          p: ({ children }) => (
            <p className="my-1.5 leading-relaxed">{children}</p>
          ),
          h1: ({ children }) => (
            <h1 className="mt-4 mb-2 text-lg font-semibold text-foreground/70">{children}</h1>
          ),
          h2: ({ children }) => (
            <h2 className="mt-3 mb-1.5 text-base font-semibold text-foreground/70">{children}</h2>
          ),
          h3: ({ children }) => (
            <h3 className="mt-2.5 mb-1 text-sm font-semibold text-foreground/70">{children}</h3>
          ),
          strong: ({ children }) => (
            <strong className="font-semibold text-foreground/70">{children}</strong>
          ),
          em: ({ children }) => (
            <em className="text-foreground/50">{children}</em>
          ),
          a: ({ href, children }) => (
            <a
              href={href}
              className="text-foreground/50 underline decoration-foreground/10 transition-colors hover:text-foreground/70 hover:decoration-foreground/30"
              target="_blank"
              rel="noopener noreferrer"
            >
              {children}
            </a>
          ),
          code: ({ className: codeClassName, children, ...props }) => {
            const isBlock = codeClassName?.includes("language-");
            if (isBlock) {
              return (
                <code className={cn("block text-[11px] text-foreground/50", codeClassName)} {...props}>
                  {children}
                </code>
              );
            }
            return (
              <code
                className="rounded bg-foreground/[0.04] px-1 py-0.5 text-xs text-foreground/50"
                {...props}
              >
                {children}
              </code>
            );
          },
          pre: ({ children }) => (
            <pre className="my-2 overflow-x-auto rounded-lg border border-foreground/[0.06] bg-foreground/[0.02] px-3 py-2.5 font-mono">
              {children}
            </pre>
          ),
          ul: ({ children }) => (
            <ul className="my-1.5 ml-4 list-disc space-y-0.5">{children}</ul>
          ),
          ol: ({ children }) => (
            <ol className="my-1.5 ml-4 list-decimal space-y-0.5">{children}</ol>
          ),
          li: ({ children }) => (
            <li className="leading-relaxed">{children}</li>
          ),
          blockquote: ({ children }) => (
            <blockquote className="my-2 border-l-2 border-foreground/10 pl-3 text-foreground/40 italic">
              {children}
            </blockquote>
          ),
          hr: () => (
            <hr className="my-4 border-foreground/[0.06]" />
          ),
          table: ({ children }) => (
            <div className="my-2 overflow-x-auto">
              <table className="w-full border-collapse text-xs">{children}</table>
            </div>
          ),
          thead: ({ children }) => (
            <thead className="border-b border-foreground/[0.08]">{children}</thead>
          ),
          th: ({ children }) => (
            <th className="px-3 py-1.5 text-left font-medium text-foreground/50">{children}</th>
          ),
          td: ({ children }) => (
            <td className="px-3 py-1.5 text-foreground/40">{children}</td>
          ),
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
}
