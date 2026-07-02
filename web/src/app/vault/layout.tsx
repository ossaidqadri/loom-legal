import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "My Vault | Loom Legal",
  description:
    "Securely store and manage all your legal documents in your personal vault",
};

export default function VaultLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
