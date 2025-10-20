import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Sign Document | Lexa",
  description: "Electronically sign your legal document",
};

export default function SignLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
