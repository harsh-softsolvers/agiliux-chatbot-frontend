"use client";

import { usePathname, useRouter } from "next/navigation";
import { Sidebar } from "@/components/sidebar";
import { SidebarProvider } from "@/components/sidebar-toggle";

export function ChatLayoutWrapper({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();

  // Don't show sidebar for settings routes
  const isSettingsRoute = pathname.startsWith("/settings");
  const isLoginRoute = pathname.startsWith("/login") || pathname.startsWith("/verify-otp");

  // Extract conversation ID from pathname
  const conversationId = pathname.startsWith("/chat/")
    ? pathname.split("/chat/")[1] || undefined
    : pathname === "/"
    ? undefined
    : undefined;

  const handleNewConversation = () => {
    router.push("/");
  };

  const handleConversationSelect = (conversationId: string) => {
    router.push(`/chat/${conversationId}`);
  };

  // If it's a settings or login route, just render children without layout
  if (isLoginRoute) {
    return <>{children}</>;
  }

  // Otherwise, render with sidebar
  return (
    <SidebarProvider>
      <div className="flex bg-gray-50" style={{
        height: "100dvh"
      }}>
        {/* Sidebar */}
        <Sidebar
          activeConversationId={conversationId}
          onConversationSelect={handleConversationSelect}
          onNewConversation={handleNewConversation}
        />

        {/* Main Content */}
        <div className="flex-1 flex flex-col w-full">
          {children}
        </div>
      </div>
    </SidebarProvider>
  );
}
