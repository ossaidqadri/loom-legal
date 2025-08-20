import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import rehypeRaw from 'rehype-raw';

interface MDXRendererProps {
  content: string;
  className?: string;
}

const MDXRenderer: React.FC<MDXRendererProps> = ({ content, className = '' }) => {
  return (
    <div className={`prose prose-sm max-w-none dark:prose-invert ${className}`}>
      <ReactMarkdown
        remarkPlugins={[remarkGfm]}
        rehypePlugins={[rehypeHighlight, rehypeRaw]}
        components={{
          // Custom code block styling
          code({ node, inline, className, children, ...props }) {
            const match = /language-(\w+)/.exec(className || '');
            return !inline && match ? (
              <div className="relative">
                <pre className="rounded-lg bg-slate-900 p-4 overflow-x-auto">
                  <code className={`language-${match[1]} text-slate-100`} {...props}>
                    {children}
                  </code>
                </pre>
                {match[1] && (
                  <div className="absolute top-2 right-2 text-xs text-slate-400 bg-slate-800 px-2 py-1 rounded">
                    {match[1]}
                  </div>
                )}
              </div>
            ) : (
              <code className="bg-slate-100 dark:bg-slate-800 px-1 py-0.5 rounded text-sm" {...props}>
                {children}
              </code>
            );
          },
          // Custom link styling
          a({ children, href, ...props }) {
            return (
              <a
                href={href}
                target={href?.startsWith('http') ? '_blank' : undefined}
                rel={href?.startsWith('http') ? 'noopener noreferrer' : undefined}
                className="text-blue-600 dark:text-blue-400 hover:underline"
                {...props}
              >
                {children}
              </a>
            );
          },
          // Custom table styling
          table({ children, ...props }) {
            return (
              <div className="overflow-x-auto">
                <table className="min-w-full border-collapse border border-slate-300 dark:border-slate-600" {...props}>
                  {children}
                </table>
              </div>
            );
          },
          th({ children, ...props }) {
            return (
              <th className="border border-slate-300 dark:border-slate-600 bg-slate-50 dark:bg-slate-800 px-3 py-2 text-left font-semibold" {...props}>
                {children}
              </th>
            );
          },
          td({ children, ...props }) {
            return (
              <td className="border border-slate-300 dark:border-slate-600 px-3 py-2" {...props}>
                {children}
              </td>
            );
          },
          // Custom blockquote styling
          blockquote({ children, ...props }) {
            return (
              <blockquote className="border-l-4 border-slate-300 dark:border-slate-600 pl-4 italic text-slate-600 dark:text-slate-400" {...props}>
                {children}
              </blockquote>
            );
          },
          // Custom list styling
          ul({ children, ...props }) {
            return (
              <ul className="list-disc pl-6 space-y-1" {...props}>
                {children}
              </ul>
            );
          },
          ol({ children, ...props }) {
            return (
              <ol className="list-decimal pl-6 space-y-1" {...props}>
                {children}
              </ol>
            );
          },
          // Custom heading styling
          h1({ children, ...props }) {
            return (
              <h1 className="text-2xl font-bold mb-4 text-slate-900 dark:text-slate-100" {...props}>
                {children}
              </h1>
            );
          },
          h2({ children, ...props }) {
            return (
              <h2 className="text-xl font-semibold mb-3 text-slate-900 dark:text-slate-100" {...props}>
                {children}
              </h2>
            );
          },
          h3({ children, ...props }) {
            return (
              <h3 className="text-lg font-semibold mb-2 text-slate-900 dark:text-slate-100" {...props}>
                {children}
              </h3>
            );
          },
          h4({ children, ...props }) {
            return (
              <h4 className="text-base font-semibold mb-2 text-slate-900 dark:text-slate-100" {...props}>
                {children}
              </h4>
            );
          },
          // Custom paragraph styling
          p({ children, ...props }) {
            return (
              <p className="mb-3 leading-relaxed text-slate-700 dark:text-slate-300" {...props}>
                {children}
              </p>
            );
          },
          // Custom strong/bold styling
          strong({ children, ...props }) {
            return (
              <strong className="font-semibold text-slate-900 dark:text-slate-100" {...props}>
                {children}
              </strong>
            );
          },
          // Custom emphasis/italic styling
          em({ children, ...props }) {
            return (
              <em className="italic text-slate-700 dark:text-slate-300" {...props}>
                {children}
              </em>
            );
          },
        }}
      >
        {content}
      </ReactMarkdown>
    </div>
  );
};

export default MDXRenderer;