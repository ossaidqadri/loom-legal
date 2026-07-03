import { SignUp } from '@clerk/nextjs'

export default function OnboardPage() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center p-3 md:p-6 relative">
      <div className="absolute top-4 left-4 md:top-6 md:left-6">
        <a href="/" className="flex items-center gap-2">
          <img src="/otherdev-chat-logo-32.webp" alt="Loom Legal" className="h-6 w-auto" />
        </a>
      </div>
      <SignUp />
    </div>
  )
}
