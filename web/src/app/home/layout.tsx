import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Home | Loom Legal",
  description: "Manage and access your legal documents from the dashboard",
};

export default function HomeLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
