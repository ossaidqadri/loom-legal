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
    <form className={cn("flex flex-col gap-4", className)} onSubmit={handleSubmit} {...props}>
      <div className="flex flex-col items-center gap-1 text-center">
        <h1 className="text-xl font-bold">Login to your account</h1>
        <p className="text-muted-foreground text-xs text-balance">
          Enter your email below to login to your account
        </p>
      </div>
      
      {authState.error && (
        <div className="bg-destructive/10 text-destructive px-3 py-2 rounded-md text-xs">
          {authState.error}
        </div>
      )}

      <div className="grid gap-3">
        <div className="grid gap-1">
          <Label htmlFor="email" className="text-xs font-semibold">Email</Label>
          <Input 
            id="email" 
            type="email" 
            placeholder="m@example.com" 
            required 
            value={loginFormData.email}
            onChange={handleInputChange('email')}
            disabled={authState.isLoading}
            className="h-10 px-3 text-sm border-2 focus:border-primary shadow-sm rounded-xl"
          />
        </div>
        <div className="grid gap-1">
          <div className="flex items-center">
            <Label htmlFor="password" className="text-xs font-semibold">Password</Label>
            <a
              href="#"
              className="ml-auto text-xs underline-offset-4 hover:underline"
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
            className="h-10 px-3 text-sm border-2 focus:border-primary shadow-sm rounded-xl"
          />
        </div>
        <Button 
          type="submit" 
          className="w-full h-10 rounded-xl text-sm" 
          disabled={authState.isLoading}
        >
          {authState.isLoading ? "Signing in..." : "Login"}
        </Button>
        <div className="relative text-center text-xs">
          <div className="absolute inset-0 flex items-center">
            <span className="w-full border-t" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-background px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>
        <GoogleAuthButton disabled={authState.isLoading} />
      </div>
      <div className="text-center text-xs">
        Don&apos;t have an account?{" "}
        <a href="/auth/onboard" className="underline underline-offset-4">
          Sign up
        </a>
      </div>
    </form>
  )
}
