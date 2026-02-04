import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { GlobalStoreProvider } from "@/store";
import { UserInitializer } from "@/components/user-initializer";
import { ChatLayoutWrapper } from "@/components/chat-layout-wrapper";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: process.env.NEXT_APP_NAME || "Talk2Agiliux - Your AI-Powered Assistant",
  description: "An AI-powered assistant that helps you with your tasks efficiently and effectively.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased`}
      >
        <GlobalStoreProvider>
          <UserInitializer />
          <ChatLayoutWrapper>{children}</ChatLayoutWrapper>
        </GlobalStoreProvider>
      </body>
    </html>
  );
}
