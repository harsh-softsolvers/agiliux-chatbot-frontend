"use client";

import { useRouter, usePathname } from "next/navigation";
import { Menu } from "lucide-react";
import { Sidebar } from "@/components/sidebar";
import { SidebarProvider, useSidebar } from "@/components/sidebar-toggle";

function ChatLayoutContent({
  children,
}: {
  children: React.ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const { toggle } = useSidebar();

  // Extract conversation ID from pathname if it exists
  const conversationId = pathname.startsWith("/chat/")
    ? pathname.split("/chat/")[1] || undefined
    : undefined;

  const handleNewConversation = () => {
    // Navigate to base chat route for new conversation
    router.push("/chat");
  };

  const handleConversationSelect = (conversationId: string) => {
    // Navigate to specific conversation route
    router.push(`/chat/${conversationId}`);
  };

  return (
    <div className="flex h-screen bg-gray-50">
      {/* Sidebar */}
      <Sidebar
        activeConversationId={conversationId}
        onConversationSelect={handleConversationSelect}
        onNewConversation={handleNewConversation}
      />

      {/* Main Content */}
      <div className="flex-1 flex flex-col">
        {/* Mobile Header with Hamburger */}
        <div className="lg:hidden fixed top-0 left-0 right-0 bg-white border-b border-gray-200 px-4 py-3 z-30">
          <button
            onClick={toggle}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-6 h-6 text-gray-700" />
          </button>
        </div>

        {/* Content with top padding on mobile */}
        <div className="flex-1 flex flex-col lg:pt-0 pt-[60px]">
          {children}
        </div>
      </div>
    </div>
  );
}

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <SidebarProvider>
      <ChatLayoutContent>{children}</ChatLayoutContent>
    </SidebarProvider>
  );
}
