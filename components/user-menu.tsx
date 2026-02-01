"use client";

import { User, Settings, HelpCircle, LogOut } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useUser, useUserActions } from "@/store/hooks";
import { getFullName } from "@/store/slices/user/utils";
import { useSidebar } from "./sidebar-toggle";

export function UserMenu() {
  const { userData } = useUser();
  const { logout } = useUserActions();
  const { isOpen } = useSidebar();

  const handleLogout = async () => {
    // Call logout API to destroy session
    try {
      await fetch("/api/logout", { method: "POST" });
    } catch (error) {
      console.error("Logout error:", error);
    }

    // Clear user data from store
    logout();

    // Redirect to login
    window.location.href = "/login";
  };

  const handleProfile = () => {
    // TODO: Navigate to profile page
    console.log("Navigate to profile");
  };

  const handleSettings = () => {
    // TODO: Navigate to settings page
    console.log("Navigate to settings");
  };

  const handleHelp = () => {
    // TODO: Open help dialog or navigate to help page
    console.log("Open help");
  };

  if (!userData) return null;

  const fullName = getFullName(userData);
  const initials = userData.user.firstName
    ? `${userData.user.firstName.charAt(0)}${userData.user.lastName?.charAt(0) || ""}`
    : userData.user.email.charAt(0).toUpperCase();

  return (
    <DropdownMenu>
      <DropdownMenuTrigger className="w-full outline-none">
        <div
          className={`
            flex items-center gap-3 px-3 py-2.5 rounded-lg
            hover:bg-white/60
            transition-colors duration-200
            ${isOpen ? "justify-start" : "justify-center"}
          `}
        >
          <Avatar className="w-8 h-8 shrink-0">
            <AvatarImage src={undefined} alt={fullName} />
            <AvatarFallback className="bg-gray-700 text-white text-sm font-medium">
              {initials}
            </AvatarFallback>
          </Avatar>
          {isOpen && (
            <div className="flex-1 min-w-0 text-left">
              <div className="text-sm font-medium text-gray-800 truncate">
                {fullName}
              </div>
              <div className="text-xs text-gray-600 truncate">
                {userData.user.email}
              </div>
            </div>
          )}
        </div>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="end" className="w-56">
        <DropdownMenuLabel>My Account</DropdownMenuLabel>
        <DropdownMenuSeparator />
        <DropdownMenuItem onClick={handleProfile}>
          <User className="w-4 h-4 mr-2" />
          Profile
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleSettings}>
          <Settings className="w-4 h-4 mr-2" />
          Settings
        </DropdownMenuItem>
        <DropdownMenuItem onClick={handleHelp}>
          <HelpCircle className="w-4 h-4 mr-2" />
          Help & Support
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onClick={handleLogout}
          className="text-red-600 focus:text-red-600"
        >
          <LogOut className="w-4 h-4 mr-2" />
          Logout
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
