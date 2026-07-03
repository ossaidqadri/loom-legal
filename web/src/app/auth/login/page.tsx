import type { Metadata } from 'next'
import { SignIn } from '@clerk/nextjs'

export const metadata: Metadata = {
  title: 'Login | Loom Legal',
  description: 'Sign in to your Loom Legal account to access legal document management tools',
}

export default function LoginPage() {
  return (
    <div className="flex min-h-svh items-center justify-center bg-muted p-4 relative">
      <div className="absolute top-4 left-4 md:top-6 md:left-6">
        <a href="/" className="flex items-center gap-2">
          <img src="/otherdev-chat-logo-32.webp" alt="Loom Legal" className="h-6 w-auto" />
        </a>
      </div>
      <SignIn />
    </div>
  )
}
