'use client';

/**
 * Chat Message Item Component
 * 
 * Client component for rendering individual messages with Markdown support.
 * Optimized for performance with minimal re-renders.
 */

import { memo, useMemo, useState, useCallback } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import rehypeHighlight from 'rehype-highlight';
import { format } from 'date-fns';

import type { Message } from '@/store/slices/messages/types';
import { cn } from '@/lib/utils';

// Lucide React icons for copy and feedback functionality
import { Copy, Check, ThumbsUp, ThumbsDown } from 'lucide-react';

// Import highlight.js CSS (you may need to adjust the path)
import 'highlight.js/styles/github-dark.css';

interface ChatMessageItemProps {
  /** Message to render */
  message: Message;
  /** Whether this message should be grouped with the previous one */
  groupedWithPrevious?: boolean;
}

/**
 * Custom Markdown components for styling
 */
const markdownComponents = {
  // Custom heading styles
  h1: ({ children }: any) => (
    <h1 className="text-xl font-semibold mb-4 text-dark-primary">{children}</h1>
  ),
  h2: ({ children }: any) => (
    <h2 className="text-lg font-semibold mb-3 text-dark-primary">{children}</h2>
  ),
  h3: ({ children }: any) => (
    <h3 className="text-base font-semibold mb-2 text-dark-primary">{children}</h3>
  ),
  
  // Code block styling
  code: ({ inline, className, children, ...props }: any) => {
    if (inline) {
      return (
        <code 
          className="bg-muted px-1.5 py-0.5 rounded text-sm font-mono text-dark-primary"
          {...props}
        >
          {children}
        </code>
      );
    }
    
    return (
      <code 
        className={cn(
          "block bg-muted p-4 rounded-lg text-sm font-mono overflow-x-auto",
          className
        )}
        {...props}
      >
        {children}
      </code>
    );
  },

  // Pre-formatted code blocks
  pre: ({ children }: any) => (
    <pre className="bg-muted rounded-lg overflow-x-auto my-3">
      {children}
    </pre>
  ),

  // List styling
  ul: ({ children }: any) => (
    <ul className="list-disc list-inside space-y-1 my-3">{children}</ul>
  ),
  ol: ({ children }: any) => (
    <ol className="list-decimal list-inside space-y-1 my-3">{children}</ol>
  ),
  li: ({ children }: any) => (
    <li className="text-dark-primary">{children}</li>
  ),

  // Link styling
  a: ({ href, children }: any) => (
    <a 
      href={href} 
      target="_blank" 
      rel="noopener noreferrer"
      className="text-primary hover:text-primary/80 underline underline-offset-2"
    >
      {children}
    </a>
  ),

  // Paragraph styling
  p: ({ children }: any) => (
    <p className="mb-3 last:mb-0 text-dark-primary leading-relaxed">
      {children}
    </p>
  ),

  // Blockquote styling
  blockquote: ({ children }: any) => (
    <blockquote className="border-l-4 border-muted-foreground/20 pl-4 my-3 italic text-muted-foreground">
      {children}
    </blockquote>
  ),

  // Strong/bold styling
  strong: ({ children }: any) => (
    <strong className="font-semibold text-dark-primary">{children}</strong>
  ),

  // Emphasis/italic styling
  em: ({ children }: any) => (
    <em className="italic text-dark-primary">{children}</em>
  ),
};

/**
 * Get role-specific styling classes
 */
const getRoleStyles = (role: string, status?: string) => {
  const baseClasses = "rounded-lg px-4 py-3 max-w-none";
  
  switch (role) {
    case 'user':
      return cn(
        baseClasses,
        "bg-slate-200 text-dark-primary ml-0 md:ml-12", // Light dim background with good contrast
        status === 'sending' && "opacity-70"
      );
    case 'assistant':
      return cn(
        baseClasses,
        "text-dark-primary mr-0 md:mr-12", // Use foreground color, no background
        status === 'sending' && "opacity-70"
      );
    case 'system':
      return cn(
        baseClasses,
        "text-muted-foreground mx-8 text-center text-sm", // Muted text for system messages
        status === 'sending' && "opacity-70"
      );
    default:
      return cn(baseClasses, "bg-background border text-dark-primary");
  }
};

/**
 * Get message alignment classes
 */
const getMessageAlignment = (role: string) => {
  switch (role) {
    case 'user':
      return "flex justify-end";
    case 'system':
      return "flex justify-center";
    default:
      return "flex justify-start";
  }
};

/**
 * Memoized ChatMessageItem component
 */
export const ChatMessageItem = memo(function ChatMessageItem({
  message,
  groupedWithPrevious = false,
}: ChatMessageItemProps) {
  const { sender, content, status, type } = message;

  // Copy functionality state
  const [isCopied, setIsCopied] = useState(false);
  
  // Feedback state
  const [feedback, setFeedback] = useState<'up' | 'down' | null>(null);

  // Copy to clipboard function
  const handleCopy = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(content);
      setIsCopied(true);
      setTimeout(() => setIsCopied(false), 2000); // Reset after 2 seconds
    } catch (err) {
      console.error('Failed to copy text: ', err);
    }
  }, [content]);

  // Feedback handler
  const handleFeedback = useCallback((type: 'up' | 'down') => {
    setFeedback(feedback === type ? null : type);
    // Here you could add API call to save feedback
    // onFeedback?.(message.id, feedback === type ? null : type);
  }, [feedback]);

  // Memoize markdown processing config
  const markdownConfig = useMemo(() => ({
    remarkPlugins: [remarkGfm],
    rehypePlugins: [rehypeHighlight],
    components: markdownComponents,
  }), []);

  // Show typing indicator for messages being sent
  if (status === 'sending' && content === '') {
    return (
      <div className={getMessageAlignment(sender.type)}>
        <div className={getRoleStyles(sender.type, status)}>
          <div className="flex items-center space-x-2">
            <div className="flex space-x-1">
              <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-pulse"></div>
              <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-pulse" style={{ animationDelay: '0.2s' }}></div>
              <div className="w-2 h-2 bg-muted-foreground/60 rounded-full animate-pulse" style={{ animationDelay: '0.4s' }}></div>
            </div>
            <span className="text-xs text-muted-foreground">Typing...</span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={cn(
      "group",
      !groupedWithPrevious && "mt-6",
      groupedWithPrevious && "mt-2"
    )}>
      <div className={getMessageAlignment(sender.type)}>
        <div className="flex items-start max-w-full md:max-w-[85%]">
          {/* Message content */}
          <div className={cn(
            "flex-1",
            sender.type === 'user' && "order-first"
          )}>
            {/* Message content */}
            <div className={getRoleStyles(sender.type, status)}>
              {type === 'text' ? (
                <div className="prose prose-sm max-w-none">
                  <ReactMarkdown {...markdownConfig}>
                    {content}
                  </ReactMarkdown>
                </div>
              ) : (
                <div className="text-sm text-muted-foreground">
                  [Unsupported message type: {type}]
                </div>
              )}

              {/* Status indicators */}
              {status === 'failed' && (
                <div className="mt-2 text-xs text-destructive">
                  Failed to send
                </div>
              )}
            </div>

            {/* Action buttons */}
            <div className={cn(
              "flex items-center gap-2 mt-2 px-4 opacity-0 group-hover:opacity-100 group-focus-within:opacity-100 transition-opacity duration-200",
              sender.type === 'user' ? "justify-end" : "justify-start"
            )}>
              {/* Date display for user messages */}
              {sender.type === 'user' && message.timestamp && (
                <span className="text-xs text-muted-foreground mr-2">
                  {format(new Date(message.timestamp), 'MMM d, h:mm a')}
                </span>
              )}
              
              {/* Copy button for all messages */}
              <button
                onClick={handleCopy}
                className="p-1 rounded hover:bg-muted focus:bg-muted focus:outline-none focus:ring-2 focus:ring-primary/20 transition-colors"
                title={isCopied ? "Copied!" : "Copy message"}
                aria-label={isCopied ? "Message copied to clipboard" : "Copy message to clipboard"}
              >
                {isCopied ? (
                  <Check className="w-4 h-4 text-green-600" />
                ) : (
                  <Copy className="w-4 h-4 text-muted-foreground hover:text-dark-primary" />
                )}
              </button>

              {/* Feedback buttons only for bot messages */}
              {sender.type === 'assistant' && (
                <div className="flex items-center gap-1 ml-2">
                  <button
                    onClick={() => handleFeedback('up')}
                    className={cn(
                      "p-1 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20",
                      feedback === 'up'
                        ? "bg-green-100 text-green-600"
                        : "hover:bg-muted focus:bg-muted text-muted-foreground hover:text-green-600 focus:text-green-600"
                    )}
                    title="Good response"
                    aria-label="Mark response as helpful"
                  >
                    <ThumbsUp className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => handleFeedback('down')}
                    className={cn(
                      "p-1 rounded transition-colors focus:outline-none focus:ring-2 focus:ring-primary/20",
                      feedback === 'down'
                        ? "bg-red-100 text-red-600"
                        : "hover:bg-muted focus:bg-muted text-muted-foreground hover:text-red-600 focus:text-red-600"
                    )}
                    title="Poor response"
                    aria-label="Mark response as unhelpful"
                  >
                    <ThumbsDown className="w-4 h-4" />
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
});

ChatMessageItem.displayName = 'ChatMessageItem';