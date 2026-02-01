"use client";

import { useState, useRef, useEffect } from "react";
import { Plus, ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/lib/utils";

// ============================================================================
// Types
// ============================================================================

interface ChatInputProps {
  /**
   * Callback when message is submitted
   */
  onSubmit?: (message: string) => void;
  /**
   * Callback when plus button is clicked (new chat)
   */
  onNewChat?: () => void;
  /**
   * Placeholder text for input
   */
  placeholder?: string;
  /**
   * Additional className for container
   */
  className?: string;
  /**
   * Disable input and submit button
   */
  disabled?: boolean;
}

// ============================================================================
// ChatInput Component
// ============================================================================

/**
 * ChatInput - A reusable chatbot input component with action buttons
 * 
 * Features:
 * - Large rounded input area with placeholder
 * - Plus button for new chat
 * - Submit button with send icon
 * - Responsive design with hover states
 * - Accessible keyboard navigation
 */

const MIN_TEXTAREA_HEIGHT = 30; // in pixels
const MAX_TEXTAREA_HEIGHT = 200; // in pixels

export function ChatInput({
  onSubmit,
  onNewChat,
  placeholder = "How can I help you today?",
  className,
  disabled = false,
}: ChatInputProps) {
  const [message, setMessage] = useState("");
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  // =========================================================================
  // Auto-resize Textarea
  // =========================================================================

  useEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    // Reset height to auto to get the correct scrollHeight
    textarea.style.height = "auto";

    // Set height based on scrollHeight, constrained by min and max
    const newHeight = Math.min(Math.max(textarea.scrollHeight, MIN_TEXTAREA_HEIGHT), MAX_TEXTAREA_HEIGHT);
    textarea.style.height = `${newHeight}px`;
  }, [message]);

  // =========================================================================
  // Event Handlers
  // =========================================================================

  const handleSubmit = () => {
    if (message.trim() && !disabled) {
      onSubmit?.(message.trim());
      setMessage(""); // Clear input after submit

      // Reset textarea height after submit
      if (textareaRef.current) {
        textareaRef.current.style.height = "auto";
      }
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // Submit on Enter (without Shift)
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSubmit();
    }
  };

  // =========================================================================
  // Render
  // =========================================================================

  return (
    <TooltipProvider>
      <div
        className={cn(
          "w-full max-w-3xl mx-auto",
          className
        )}
      >
        {/* Main Input Container */}
        <div className="relative px-4 py-4 bg-white rounded-3xl shadow-lg border border-gray-200">

          {/* Textarea Input */}
          <div>
            <textarea
              ref={textareaRef}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              disabled={disabled}
              rows={1}
              className={cn(
                "px-2 w-full text-base resize-none",
                "bg-transparent outline-none text-[#333]",
                "placeholder:text-gray-400",
                "disabled:cursor-not-allowed disabled:opacity-50",
                "overflow-y-auto"
              )}
              style={{
                minHeight: `${MIN_TEXTAREA_HEIGHT}px`,
                maxHeight: `${MAX_TEXTAREA_HEIGHT}px`,
                height: `${MIN_TEXTAREA_HEIGHT}px`
              }}
              aria-label="Chat message input"
            />
          </div>

          {/* Bottom Action Bar */}
          <div className="relative pt-2 flex items-center justify-between">

            {/* Left Actions */}
            <div className="flex items-center gap-2">
              {/* New Chat Button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    variant="ghost"
                    size="icon"
                    onClick={onNewChat}
                    disabled={disabled}
                    className="h-9 w-9 rounded-lg hover:bg-gray-100 text-gray-600"
                    aria-label="Start new chat"
                  >
                    <Plus className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <p>Attach file</p>
                </TooltipContent>
              </Tooltip>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-3">
              {/* Submit Button */}
              <Tooltip>
                <TooltipTrigger asChild>
                  <Button
                    type="button"
                    onClick={handleSubmit}
                    disabled={disabled || !message.trim()}
                    size="icon"
                    className={cn(
                      "h-10 w-10 rounded-full",
                      "bg-primary hover:bg-primary/90",
                      "text-white shadow-md",
                      "disabled:opacity-50 disabled:cursor-not-allowed",
                      "transition-all duration-200"
                    )}
                    aria-label="Send message"
                  >
                    <ArrowUp className="h-5 w-5" />
                  </Button>
                </TooltipTrigger>
                <TooltipContent side="top">
                  <p>Send message</p>
                </TooltipContent>
              </Tooltip>
            </div>
          </div>
        </div>
      </div>
    </TooltipProvider>
  );
}
