import { Suspense } from "react";
import { TemplatesPageContent } from "./templates-page-content";

// Main page component
export default async function DocumentTemplatesPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  // Await params in Next.js 15+
  const { id } = await params;

  return (
    <Suspense
      fallback={
        <div className="flex items-center justify-center h-screen">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary" />
        </div>
      }
    >
      <TemplatesPageContent id={id} />
    </Suspense>
  );
}
