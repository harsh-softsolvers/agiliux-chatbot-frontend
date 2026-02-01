"use client";

import { MessageSquare, MoreVertical, Pencil, Archive, Trash2 } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { useConversationActions } from "@/store/hooks/conversations";
import { ConversationMeta, formatLastActivity } from "@/store/slices/conversations";
import { useSidebar } from "./sidebar-toggle";

interface ConversationItemProps {
  conversation: ConversationMeta;
  isActive?: boolean;
  onClick: () => void;
}

export function ConversationItem({
  conversation,
  isActive = false,
  onClick,
}: ConversationItemProps) {
  const { removeConversation } = useConversationActions();
  const { isOpen } = useSidebar();

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (confirm(`Delete conversation "${conversation.title}"?`)) {
      removeConversation(conversation.id);
    }
  };

  const handleEdit = (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Implement edit functionality
    console.log("Edit conversation:", conversation.id);
  };

  const handleArchive = (e: React.MouseEvent) => {
    e.stopPropagation();
    // TODO: Implement archive functionality
    console.log("Archive conversation:", conversation.id);
  };

  return (
    <div
      onClick={onClick}
      className={`
        group relative flex items-center gap-3 px-3 py-2.5 rounded-lg cursor-pointer
        transition-colors duration-200
        ${
          isActive
            ? "bg-accent shadow-sm text-gray-900"
            : "hover:bg-gray-100 text-gray-700 "
        }
      `}
    >
      {/* Icon */}
      {/* <MessageSquare className={`w-4 h-4 shrink-0 ${isActive ? 'text-gray-900' : 'text-gray-600'}`} /> */}

      {/* Title and metadata */}
      {isOpen && (
        <>
          <div className="flex-1 min-w-0">
            <div className={`text-sm font-medium truncate ${isActive ? 'text-gray-900' : 'text-gray-800'}`}>
              {conversation.title}
            </div>
            {conversation.updatedAt && (
              <div className="text-xs text-gray-600 truncate">
                {formatLastActivity(conversation.updatedAt)}
              </div>
            )}
          </div>

          {/* Dropdown menu */}
          <DropdownMenu>
            <DropdownMenuTrigger
              className="opacity-0 group-hover:opacity-100 focus:opacity-100 data-[state=open]:opacity-100 transition-opacity"
              onClick={(e) => e.stopPropagation()}
            >
              <MoreVertical className="w-4 h-4 text-gray-600 hover:text-gray-900" />
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-48">
              <DropdownMenuItem onClick={handleEdit}>
                <Pencil className="w-4 h-4 mr-2" />
                Edit
              </DropdownMenuItem>
              <DropdownMenuItem onClick={handleArchive}>
                <Archive className="w-4 h-4 mr-2" />
                Archive
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={handleDelete}
                className="text-red-600 focus:text-red-600"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Delete
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        </>
      )}
    </div>
  );
}
