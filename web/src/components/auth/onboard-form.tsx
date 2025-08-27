import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useStore } from "@nanostores/react"
import { $signUpFormData, $authState, authActions } from "@/state/auth"
import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { useState } from "react"

export function OnboardForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const signUpFormData = useStore($signUpFormData)
  const authState = useStore($authState)
  const [showPassword, setShowPassword] = useState(false)
  const [showConfirmPassword, setShowConfirmPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const success = await authActions.signUp(signUpFormData)
    if (success) {
      window.location.href = "/home"
    }
  }

  const handleInputChange = (field: keyof typeof signUpFormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    authActions.updateSignUpForm(field, e.target.value)
  }

  const passwordsMatch = signUpFormData.password === signUpFormData.confirmPassword
  const isFormValid = signUpFormData.displayName && 
                     signUpFormData.email && 
                     signUpFormData.password && 
                     signUpFormData.confirmPassword && 
                     passwordsMatch

  return (
    <form className={cn("flex flex-col gap-6", className)} onSubmit={handleSubmit} {...props}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Welcome to Lexa</h1>
        <p className="text-muted-foreground text-sm text-balance">
          Let's get you started with your AI-powered workspace
        </p>
      </div>
      
      {authState.error && (
        <div className="bg-destructive/10 text-destructive px-3 py-2 rounded-md text-sm">
          {authState.error}
        </div>
      )}

      <div className="grid gap-6">
        <div className="grid gap-3">
          <Label htmlFor="displayName">Full Name</Label>
          <Input 
            id="displayName" 
            type="text" 
            placeholder="John Doe" 
            required 
            value={signUpFormData.displayName}
            onChange={handleInputChange('displayName')}
            disabled={authState.isLoading}
          />
        </div>

        <div className="grid gap-3">
          <Label htmlFor="email">Email</Label>
          <Input 
            id="email" 
            type="email" 
            placeholder="m@example.com" 
            required 
            value={signUpFormData.email}
            onChange={handleInputChange('email')}
            disabled={authState.isLoading}
          />
        </div>

        <div className="grid gap-3">
          <Label htmlFor="password">Password</Label>
          <Input 
            id="password" 
            type={showPassword ? "text" : "password"} 
            required 
            placeholder="Create a secure password"
            value={signUpFormData.password}
            onChange={handleInputChange('password')}
            disabled={authState.isLoading}
          />
        </div>

        <div className="grid gap-3">
          <Label htmlFor="confirmPassword">Confirm Password</Label>
          <Input 
            id="confirmPassword" 
            type={showConfirmPassword ? "text" : "password"} 
            required 
            placeholder="Confirm your password"
            value={signUpFormData.confirmPassword}
            onChange={handleInputChange('confirmPassword')}
            disabled={authState.isLoading}
            className={cn(
              signUpFormData.confirmPassword && !passwordsMatch && "border-destructive focus-visible:ring-destructive"
            )}
          />
          {signUpFormData.confirmPassword && !passwordsMatch && (
            <p className="text-sm text-destructive">Passwords do not match</p>
          )}
        </div>

        <Button 
          type="submit" 
          className="w-full" 
          disabled={authState.isLoading || !isFormValid}
        >
          {authState.isLoading ? "Getting started..." : "Get started"}
        </Button>

        <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
          <span className=" text-muted-foreground relative z-10 px-2">
            Or continue with
          </span>
        </div>

        <GoogleAuthButton disabled={authState.isLoading} />
      </div>

      <div className="text-center text-sm">
        Already have an account?{" "}
        <a href="/auth/login" className="underline underline-offset-4">
          Sign in
        </a>
      </div>
    </form>
  )
}