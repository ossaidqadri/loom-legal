import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Folder | Loom Legal",
  description: "Browse and manage documents in your folder",
};

export default function FolderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
