"use client";

import Image from "next/image";
import { PanelLeft, Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { ConversationList } from "./conversation-list";
import { UserMenu } from "./user-menu";
import { useSidebar } from "./sidebar-toggle";
import Link from "next/link";

interface SidebarProps {
  activeConversationId?: string;
  onConversationSelect: (conversationId: string) => void;
  onNewConversation: () => void;
}

function SidebarContent({
  activeConversationId,
  onConversationSelect,
  onNewConversation,
}: SidebarProps) {
  const { isOpen, toggle } = useSidebar();

  return (
    <>
      {/* Backdrop overlay for mobile */}
      {isOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={toggle}
          aria-hidden="true"
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          flex flex-col h-full bg-gray-50 border-r border-gray-300
          transition-all duration-300 ease-in-out
          ${isOpen ? "w-64" : "w-16"}
          lg:relative
          fixed top-0 left-0 z-50 lg:z-auto
          ${isOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"}
        `}
      >
      {/* Header */}
      <div className="flex items-center justify-between p-3 border-b border-gray-200">
        {isOpen && (
          <Link href="/">
            <Image src="/small-logo.png" alt="Agiliux AI Logo" width={40} height={40} />
          </Link>
        )}
        <Button
          variant="ghost"
          size="icon"
          onClick={toggle}
          className="shrink-0 text-gray-700 hover:text-gray-900"
          aria-label={isOpen ? "Collapse sidebar" : "Expand sidebar"}
        >
          <PanelLeft className="w-5 h-5" />
        </Button>
      </div>

      {/* New Conversation Button */}
      <div className="p-2">
        <TooltipProvider delayDuration={300}>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                onClick={onNewConversation}
                className={`
                  w-full justify-start gap-2
                  ${!isOpen && "justify-center px-0"}
                `}
                variant="primary"
              >
                <Plus className="w-4 h-4 shrink-0" />
                {isOpen && <span>New Chat</span>}
              </Button>
            </TooltipTrigger>
            {!isOpen && (
              <TooltipContent side="right" className="font-medium">
                New Chat
              </TooltipContent>
            )}
          </Tooltip>
        </TooltipProvider>
      </div>

      {/* Conversation List */}
      {
        isOpen && (
          <ConversationList
            activeConversationId={activeConversationId}
            onConversationSelect={onConversationSelect}
          />
        )
      }

      {/* User Menu */}
      <div className="mt-auto p-2 border-t border-gray-200">
        <UserMenu />
      </div>
    </aside>
    </>
  );
}

export function Sidebar(props: SidebarProps) {
  return <SidebarContent {...props} />;
}
