import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Welcome | Lexa",
  description: "Complete your profile setup to start using Lexa",
};

export default function OnboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <>{children}</>;
}
