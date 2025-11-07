import { NodeViewWrapper } from "@tiptap/react";
import { useCallback } from "react";
import { cn } from "@/lib/utils";

interface SignatureMarkComponentProps {
  node: any;
  editor: any;
  selected: boolean;
  extension: any;
  updateAttributes: (attrs: any) => void;
  deleteNode: () => void;
  getPos: () => number;
}

export const SignatureMarkComponent = ({
  node,
  editor,
  selected,
  updateAttributes,
  deleteNode,
  getPos,
}: SignatureMarkComponentProps) => {
  const { id, type, status, signature, assignedTo, label } = node.attrs;
  const isSigned = status === "signed" && signature;

  const handleClick = useCallback(() => {
    // Emit custom event to parent editor component
    if (typeof window !== "undefined") {
      window.dispatchEvent(
        new CustomEvent("signature-mark-click", {
          detail: { markId: id },
        })
      );
    }
  }, [id]);

  if (isSigned && signature) {
    // Signed state - show signature image thumbnail
    return (
      <NodeViewWrapper
        className={cn(
          "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors",
          "bg-green-100 text-green-800 border border-green-300 cursor-pointer",
          selected && "ring-2 ring-green-400"
        )}
        onClick={handleClick}
        title={`Signed by ${signature.signedBy.name}`}
      >
        <img
          src={signature.dataUrl}
          alt="Signature"
          className="max-h-5 object-contain"
          style={{ maxWidth: "40px" }}
        />
        <span className="text-xs">✓</span>
      </NodeViewWrapper>
    );
  }

  // Pending state - show placeholder badge
  return (
    <NodeViewWrapper
      className={cn(
        "inline-flex items-center gap-1 px-2 py-1 rounded text-xs font-medium transition-colors cursor-pointer select-none",
        assignedTo?.email === "unassigned"
          ? "bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200"
          : "bg-blue-100 text-blue-800 border border-blue-300 hover:bg-blue-200",
        selected && "ring-2 ring-offset-1 ring-blue-400"
      )}
      onClick={handleClick}
      title={
        assignedTo?.email === "unassigned"
          ? "Unassigned signature"
          : `Pending signature from ${assignedTo?.email}`
      }
    >
      <span className="font-bold">{type === "signature" ? "S" : "I"}</span>
      {label && <span className="text-xs">{label}</span>}
      {assignedTo?.email !== "unassigned" && (
        <span className="text-xs opacity-70">({assignedTo?.email})</span>
      )}
    </NodeViewWrapper>
  );
};
