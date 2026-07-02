import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Legal Assistant | Loom Legal",
  description:
    "Get legal document assistance and answers to legal questions with our AI assistant",
};

export default function ChatLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
