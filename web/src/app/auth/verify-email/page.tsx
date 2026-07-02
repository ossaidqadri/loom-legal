import { SignUp } from '@clerk/nextjs'

export default function VerifyEmailPage() {
  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <SignUp />
    </div>
  )
}
