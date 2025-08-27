import { cn } from "@/lib/utils"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useStore } from "@nanostores/react"
import { $loginFormData, $authState, authActions } from "@/state/auth"
import { GoogleAuthButton } from "@/components/auth/google-auth-button"
import { useState } from "react"

export function LoginForm({
  className,
  ...props
}: React.ComponentProps<"form">) {
  const loginFormData = useStore($loginFormData)
  const authState = useStore($authState)
  const [showPassword, setShowPassword] = useState(false)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    const success = await authActions.login(loginFormData)
    if (success) {
      window.location.href = "/home"
    }
  }

  const handleInputChange = (field: keyof typeof loginFormData) => (
    e: React.ChangeEvent<HTMLInputElement>
  ) => {
    authActions.updateLoginForm(field, e.target.value)
  }

  return (
    <form className={cn("flex flex-col gap-6", className)} onSubmit={handleSubmit} {...props}>
      <div className="flex flex-col items-center gap-2 text-center">
        <h1 className="text-2xl font-bold">Login to your account</h1>
        <p className="text-muted-foreground text-sm text-balance">
          Enter your email below to login to your account
        </p>
      </div>
      
      {authState.error && (
        <div className="bg-destructive/10 text-destructive px-3 py-2 rounded-md text-sm">
          {authState.error}
        </div>
      )}

      <div className="grid gap-6">
        <div className="grid gap-3">
          <Label htmlFor="email">Email</Label>
          <Input 
            id="email" 
            type="email" 
            placeholder="m@example.com" 
            required 
            value={loginFormData.email}
            onChange={handleInputChange('email')}
            disabled={authState.isLoading}
          />
        </div>
        <div className="grid gap-3">
          <div className="flex items-center">
            <Label htmlFor="password">Password</Label>
            <a
              href="#"
              className="ml-auto text-sm underline-offset-4 hover:underline"
            >
              Forgot your password?
            </a>
          </div>
          <Input 
            id="password" 
            type={showPassword ? "text" : "password"} 
            required 
            value={loginFormData.password}
            onChange={handleInputChange('password')}
            disabled={authState.isLoading}
          />
        </div>
        <Button 
          type="submit" 
          className="w-full" 
          disabled={authState.isLoading}
        >
          {authState.isLoading ? "Signing in..." : "Login"}
        </Button>
        <div className="after:border-border relative text-center text-sm after:absolute after:inset-0 after:top-1/2 after:z-0 after:flex after:items-center after:border-t">
          <span className=" text-muted-foreground relative z-10 px-2">
            Or continue with
          </span>
        </div>
        <GoogleAuthButton disabled={authState.isLoading} />
      </div>
      <div className="text-center text-sm">
        Don&apos;t have an account?{" "}
        <a href="/auth/onboard" className="underline underline-offset-4">
          Sign up
        </a>
      </div>
    </form>
  )
}
