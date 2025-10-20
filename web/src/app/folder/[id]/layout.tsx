import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Folder | Lexa",
  description: "Browse and manage documents in your folder",
};

export default function FolderLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
