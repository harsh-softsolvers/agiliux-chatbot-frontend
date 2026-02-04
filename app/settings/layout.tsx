"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

const settingsNavItems = [
  { label: "General", href: "/settings/general" },
  { label: "Account", href: "/settings/account" },
  { label: "Billing", href: "/settings/billing" },
];

export default function SettingsLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const pathname = usePathname();

  return (
    <div className="flex h-screen bg-gray-50 ml-auto max-w-7xl w-full">
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="bg-gray-50 px-6 py-4">
          <h1 className="text-2xl font-semibold text-gray-900">Settings</h1>
        </header>

        <div className="flex-1 flex flex-col lg:flex-row overflow-hidden">
          {/* Sidebar Navigation - Vertical on desktop, Horizontal on mobile */}
          <nav className="bg-gray-50 lg:border-b-0 border-gray-200 lg:w-64 shrink-0">
            {/* Desktop: Vertical Menu */}
            <ul className="hidden lg:block py-4">
              {settingsNavItems.map((item) => {
                const isActive = pathname === item.href;
                return (
                  <li key={item.href}>
                    <Link
                      href={item.href}
                      className={cn(
                        "block px-6 py-3 text-sm font-medium transition-colors",
                        isActive
                          ? "bg-gray-200 text-gray-900"
                          : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                      )}
                    >
                      {item.label}
                    </Link>
                  </li>
                );
              })}
            </ul>

            {/* Mobile: Horizontal Scrollable Menu */}
            <div className="lg:hidden overflow-x-auto">
              <ul className="flex px-4 py-3 gap-2 min-w-max">
                {settingsNavItems.map((item) => {
                  const isActive = pathname === item.href;
                  return (
                    <li key={item.href}>
                      <Link
                        href={item.href}
                        className={cn(
                          "block px-4 py-2 text-sm font-medium rounded-lg whitespace-nowrap transition-colors",
                          isActive
                            ? "bg-gray-900 text-white"
                            : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                        )}
                      >
                        {item.label}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </div>
          </nav>

          {/* Main Content */}
          <main className="flex-1 overflow-y-auto">
            <div className="max-w-4xl mx-auto px-6 py-8">
              {children}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
