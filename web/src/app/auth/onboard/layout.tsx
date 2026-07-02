import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Welcome | Loom Legal",
  description: "Complete your profile setup to start using Loom Legal",
};

export default function OnboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
