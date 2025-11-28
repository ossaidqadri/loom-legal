import { OnboardFormContent } from "./onboard-content";

export default function OnboardPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center p-3 md:p-6 relative">
      <div className="absolute top-4 left-4 md:top-6 md:left-6">
        <a href="/" className="flex items-center gap-2">
          <img src="/logo-black.svg" alt="Lexa" className="h-6 w-auto" />
        </a>
      </div>
      <div className="w-full max-w-sm md:max-w-md">
        <OnboardFormContent />
      </div>
    </div>
  );
}
