import type React from "react";
import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Button } from "@/components/ui/button";
import { MessageSquare, Check } from "lucide-react";

interface CommentTooltipProps {
  element: HTMLElement;
  commentId: string;
  content: string;
  authorName: string;
  authorEmail: string;
  resolved: boolean;
  onClick: (commentId: string) => void;
  onResolve: (commentId: string) => void;
  onOpenSidebar: () => void;
}

export const CommentTooltip: React.FC<CommentTooltipProps> = ({
  element,
  commentId,
  content,
  authorName,
  authorEmail,
  resolved,
  onClick,
  onResolve,
  onOpenSidebar,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const tooltipRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    let timeoutId: NodeJS.Timeout;

    const handleMouseEnter = () => {
      clearTimeout(timeoutId);
      setIsVisible(true);
    };

    const handleMouseLeave = () => {
      timeoutId = setTimeout(() => setIsVisible(false), 300);
    };

    // Attach event listeners to the element
    element.addEventListener("mouseenter", handleMouseEnter);
    element.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      element.removeEventListener("mouseenter", handleMouseEnter);
      element.removeEventListener("mouseleave", handleMouseLeave);
      clearTimeout(timeoutId);
    };
  }, [element]);

  // Position tooltip near the marked element
  const position = {
    left: element.getBoundingClientRect().left,
    top: element.getBoundingClientRect().bottom + 10,
  };

  // Only render the portal when tooltip is visible
  if (!isVisible) {
    return null;
  }

  return createPortal(
    <div
      ref={tooltipRef}
      className="fixed z-50 bg-white border border-gray-200 rounded-lg shadow-lg p-3 max-w-xs w-auto"
      style={{
        position: "fixed",
        left: `${position.left}px`,
        top: `${position.top}px`,
        zIndex: 50,
      }}
      onMouseEnter={() => setIsVisible(true)}
      onMouseLeave={() => setIsVisible(false)}
    >
      <div className="flex items-start gap-2">
        <div className="flex-shrink-0">
          <div className={`w-3 h-3 rounded-full mt-2 ${resolved ? "bg-green-500" : "bg-blue-500"}`}></div>
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between mb-1">
            <span className="text-sm font-medium text-gray-900 truncate">
              {authorName}
            </span>
            <span className="text-xs text-gray-500 ml-2">
              {resolved ? "Resolved" : "Pending"}
            </span>
          </div>
          <p className="text-sm text-gray-700 break-words">
            {content}
          </p>
        </div>
      </div>
      <div className="flex items-center justify-end gap-2 mt-3">
        {!resolved && (
          <Button
            variant="outline"
            size="sm"
            onClick={() => onResolve(commentId)}
            className="h-7 px-2"
          >
            <Check className="w-3 h-3" />
          </Button>
        )}
        <Button
          variant="outline"
          size="sm"
          onClick={() => {
            onClick(commentId);
            onOpenSidebar();
          }}
          className="h-7 px-2"
        >
          <MessageSquare className="w-3 h-3 mr-1" />
          View
        </Button>
      </div>
    </div>,
    document.body,
  );
};