"use client";

import { useState } from "react";
import Image from "next/image";
import { Menu, ChevronDown, Share2, MoreVertical, Archive, Star, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

interface ChatHeaderProps {
  conversationId?: string;
  title?: string;
  onTitleChange?: (newTitle: string) => void;
  onShare?: () => void;
  onArchive?: () => void;
  onAddToFavorites?: () => void;
  onDelete?: () => void;
  onToggleSidebar?: () => void;
}

export function ChatHeader({
  conversationId,
  title = "New Conversation",
  onTitleChange,
  onShare,
  onArchive,
  onAddToFavorites,
  onDelete,
  onToggleSidebar,
}: ChatHeaderProps) {
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editedTitle, setEditedTitle] = useState(title);

  const handleTitleEdit = () => {
    setEditedTitle(title);
    setIsDialogOpen(true);
  };

  const handleTitleUpdate = () => {
    if (editedTitle.trim() && editedTitle !== title) {
      onTitleChange?.(editedTitle.trim());
    }
    setIsDialogOpen(false);
  };

  const handleTitleCancel = () => {
    setEditedTitle(title);
    setIsDialogOpen(false);
  };

  const handleShare = () => {
    console.log("Share conversation:", conversationId);
    onShare?.();
  };

  const handleArchive = () => {
    console.log("Archive conversation:", conversationId);
    onArchive?.();
  };

  const handleAddToFavorites = () => {
    console.log("Add to favorites:", conversationId);
    onAddToFavorites?.();
  };

  const handleDelete = () => {
    if (confirm(`Delete conversation "${title}"?`)) {
      console.log("Delete conversation:", conversationId);
      onDelete?.();
    }
  };

  return (
    <header className="sticky top-0 z-20 bg-gray-50">
      <div className="flex items-center justify-between px-4 py-2 lg:px-6 lg:py-2.5">
        {/* Left Section - Hamburger & Logo */}
        <div className={`flex items-center gap-3 shrink-0 ${conversationId ? "" : "w-full mx-auto"}`}>
          {/* Hamburger Menu - Visible on mobile only */}
          <button
            onClick={onToggleSidebar}
            className="lg:hidden p-1.5 hover:bg-gray-100 rounded-lg transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5 text-gray-700" />
          </button>

          {/* Logo - Hidden on mobile */}
          <div className={conversationId ? "hidden lg:block absolute top-2 left-6" : "mx-auto"}>
            <Image
              src="/logo.png"
              alt="Agiliux AI Logo"
              width={150}
              height={50}
              className="rounded"
              loading="lazy"
            />
          </div>
        </div>

        {/* Center Section - Conversation Title */}
        {
          conversationId && (
            <div className="flex items-center justify-center gap-2 flex-1">
              <div className="flex items-center gap-2">
                <h1 className="text-sm lg:text-base font-semibold text-gray-900 truncate max-w-50 lg:max-w-md">
                  {title}
                </h1>
                {conversationId && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="shrink-0 h-7 w-7"
                    onClick={handleTitleEdit}
                    aria-label="Edit title"
                  >
                    <ChevronDown className="w-3.5 h-3.5 text-gray-600" />
                  </Button>
                )}
              </div>
            </div>
          )
        }

        {/* Right Section - Actions */}
        {
          conversationId && (
            <div className="flex items-center gap-1 shrink-0">
              {/* Share Button */}
              {conversationId && (
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={handleShare}
                  className="px-2 h-8 w-auto gap-1"
                  aria-label="Share conversation"
                >
                  <Share2 className="w-4 h-4 text-gray-700" />
                  <span className="text-sm">Share</span>
                </Button>
              )}

              {/* More Options Menu */}
              {conversationId && (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8"
                      aria-label="More options"
                    >
                      <MoreVertical className="w-4 h-4 text-gray-700" />
                    </Button>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-52">
                    <DropdownMenuItem onClick={handleArchive}>
                      <Archive className="w-4 h-4 mr-2" />
                      Archive
                    </DropdownMenuItem>
                    <DropdownMenuItem onClick={handleAddToFavorites}>
                      <Star className="w-4 h-4 mr-2" />
                      Add to Favorites
                    </DropdownMenuItem>
                    <DropdownMenuSeparator />
                    <DropdownMenuItem
                      onClick={handleDelete}
                      className="text-red-600 focus:text-red-600"
                    >
                      <Trash2 className="w-4 h-4 mr-2" />
                      Delete Conversation
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              )}
            </div>
          )
        }
      </div>

      {/* Edit Title Dialog */}
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="sm:max-w-106.25">
          <DialogHeader>
            <DialogTitle>Edit Conversation Title</DialogTitle>
            <DialogDescription>
              Update the title for this conversation. Click update when you're done.
            </DialogDescription>
          </DialogHeader>
          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label htmlFor="title" className="text-left">
                Title
              </Label>
              <Input
                id="title"
                value={editedTitle}
                onChange={(e) => setEditedTitle(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    handleTitleUpdate();
                  } else if (e.key === "Escape") {
                    handleTitleCancel();
                  }
                }}
                className="col-span-3"
                placeholder="Enter conversation title"
                autoFocus
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={handleTitleCancel}
            >
              Cancel
            </Button>
            <Button
              type="button"
              onClick={handleTitleUpdate}
            >
              Update
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </header>
  );
}
