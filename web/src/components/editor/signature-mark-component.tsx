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
        }),
      );
    }
  }, [id]);

  if (isSigned && signature) {
    // Signed state - show signature image thumbnail
    return (
      <NodeViewWrapper
        className={cn(
          "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors text-white cursor-pointer",
          selected && "ring-2 ring-offset-1",
        )}
        style={{
          backgroundColor: "var(--lexa-primary)",
          ...(selected && {
            boxShadow: `0 0 0 2px white, 0 0 0 4px var(--lexa-primary)`,
          }),
        }}
        onClick={handleClick}
        title={`Signed by ${signature.signedBy.name}`}
      >
        <img
          src={signature.dataUrl}
          alt="Signature"
          className="max-h-7 object-contain"
          style={{ maxWidth: "50px" }}
        />
        <span className="text-base">✓</span>
      </NodeViewWrapper>
    );
  }

  // Pending state - show placeholder badge
  return (
    <NodeViewWrapper
      className={cn(
        "inline-flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-medium transition-colors cursor-pointer select-none",
        assignedTo?.email === "unassigned"
          ? "bg-gray-100 text-gray-700 border border-gray-300 hover:bg-gray-200"
          : "bg-blue-100 text-blue-800 border border-blue-300 hover:bg-blue-200",
        selected && "ring-2 ring-offset-1 ring-blue-400",
      )}
      onClick={handleClick}
      title={
        assignedTo?.email === "unassigned"
          ? "Unassigned signature"
          : `Pending signature from ${assignedTo?.email}`
      }
    >
      <span className="font-bold text-base">
        {type === "signature" ? "S" : "I"}
      </span>
      {label && <span className="text-sm">{label}</span>}
      {assignedTo?.email !== "unassigned" && (
        <span className="text-sm opacity-70">({assignedTo?.email})</span>
      )}
    </NodeViewWrapper>
  );
};
