import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface ChatWelcomeProps {
  userName?: string;
  className?: string;
}

// ============================================================================
// ChatWelcome Component (Server Component)
// ============================================================================

/**
 * ChatWelcome - A server component that displays a personalized welcome header
 * 
 * Features:
 * - Displays welcome message with user's name
 * - Includes decorative starburst/sparkle icon
 * - Fully server-side rendered (no client JS needed)
 * - Responsive design
 */
export function ChatWelcome({ userName = "User", className }: ChatWelcomeProps) {
  return (
    <div className={cn("flex items-center justify-center gap-3 mb-12", className)}>
      {/* Starburst Icon */}
      <div className="shrink-0">
        <Sparkles className="h-8 w-8 text-primary" aria-hidden="true" />
      </div>

      {/* Welcome Text */}
      <h1 className="text-4xl font-normal text-[#333]">
        Welcome, <span className="font-medium">{userName}</span>
      </h1>
    </div>
  );
}
