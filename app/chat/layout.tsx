export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // Layout is now handled by root ChatLayoutWrapper
  return <>{children}</>;
}
