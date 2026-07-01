import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Shared with Me | Loom Legal",
  description: "Access documents that have been shared with you by other users",
};

export default function SharedLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
