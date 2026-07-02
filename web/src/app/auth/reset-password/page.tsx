import { UserProfile } from '@clerk/nextjs'

export default function ResetPasswordPage() {
  return (
    <div className="flex min-h-svh items-center justify-center p-4">
      <UserProfile />
    </div>
  )
}
