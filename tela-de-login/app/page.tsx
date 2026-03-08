"use client"

import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import Link from "next/link"
import Image from "next/image"
import { Info, ArrowRight } from "lucide-react"
import { useState } from "react"

export default function SignUpPage() {
  const [isLogin, setIsLogin] = useState(false)

  const handleToggleForm = () => {
    setIsLogin(!isLogin)
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex overflow-hidden">
      
      <div
        className={`w-full lg:w-1/2 flex flex-col items-center justify-center p-8 relative z-10 transition-all duration-700 ease-in-out ${
          isLogin ? "lg:translate-x-full" : "lg:translate-x-0"
        }`}
      >
        <div className="w-full max-w-md space-y-8">
          
          <div className="text-center space-y-2">
            <h1 className="text-3xl font-semibold tracking-tight">{isLogin ? "Welcome back" : "Create an account"}</h1>
            <p className="text-sm text-gray-400">
              {isLogin ? (
                <>
                  Don't have an account?{" "}
                  <button
                    onClick={handleToggleForm}
                    className="text-[#16a34a] underline underline-offset-4 hover:text-[#22c55e] transition-colors"
                  >
                    Sign up
                  </button>
                </>
              ) : (
                <>
                  Already have an account?{" "}
                  <button
                    onClick={handleToggleForm}
                    className="text-[#16a34a] underline underline-offset-4 hover:text-[#22c55e] transition-colors"
                  >
                    Login
                  </button>
                </>
              )}
            </p>
          </div>

          {/* Form */}
          <form className="space-y-6">
            {/* Email Input */}
            <div className="space-y-2">
              <Label htmlFor="email" className="text-xs font-medium uppercase tracking-wider text-gray-400">
                Enter work email
              </Label>
              <Input
                id="email"
                type="email"
                placeholder="me@example.com"
                className="h-12 bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-gray-500 focus-visible:ring-[#16a34a] focus-visible:border-[#16a34a]"
              />
            </div>

            {/* Password Input */}
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <Label htmlFor="password" className="text-xs font-medium uppercase tracking-wider text-gray-400">
                  Enter password
                </Label>
                <Info className="w-3.5 h-3.5 text-gray-500" />
              </div>
              <Input
                id="password"
                type="password"
                placeholder="••••••••••••"
                className="h-12 bg-[#1a1a1a] border-[#2a2a2a] text-white placeholder:text-gray-500 focus-visible:ring-[#16a34a] focus-visible:border-[#16a34a]"
              />
            </div>

            {isLogin && (
              <div className="flex justify-end">
                <Link href="/forgot-password" className="text-sm text-[#16a34a] hover:text-[#22c55e] transition-colors">
                  Forgot password?
                </Link>
              </div>
            )}

            <Button
              type="submit"
              className="w-full h-12 bg-[#16a34a] hover:bg-[#15803d] text-white font-medium uppercase text-sm tracking-wider"
            >
              {isLogin ? "Login" : "Start for free"}
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>

            {/* Divider */}
            <div className="space-y-4">
              {/* GitHub */}
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 bg-[#1a1a1a] border-[#2a2a2a] text-white hover:bg-[#2a2a2a] hover:text-white font-medium uppercase text-sm tracking-wider"
              >
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M12 0c-6.626 0-12 5.373-12 12 0 5.302 3.438 9.8 8.207 11.387.599.111.793-.261.793-.577v-2.234c-3.338.726-4.033-1.416-4.033-1.416-.546-1.387-1.333-1.756-1.333-1.756-1.089-.745.083-.729.083-.729 1.205.084 1.839 1.237 1.839 1.237 1.07 1.834 2.807 1.304 3.492.997.107-.775.418-1.305.762-1.604-2.665-.305-5.467-1.334-5.467-5.931 0-1.311.469-2.381 1.236-3.221-.124-.303-.535-1.524.117-3.176 0 0 1.008-.322 3.301 1.23.957-.266 1.983-.399 3.003-.404 1.02.005 2.047.138 3.006.404 2.291-1.552 3.297-1.23 3.297-1.23.653 1.653.242 2.874.118 3.176.77.84 1.235 1.911 1.235 3.221 0 4.609-2.807 5.624-5.479 5.921.43.372.823 1.102.823 2.222v3.293c0 .319.192.694.801.576 4.765-1.589 8.199-6.086 8.199-11.386 0-6.627-5.373-12-12-12z" />
                </svg>
                {isLogin ? "Login" : "Sign up"} with GitHub
              </Button>

              {/* Apple */}
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 bg-[#1a1a1a] border-[#2a2a2a] text-white hover:bg-[#2a2a2a] hover:text-white font-medium uppercase text-sm tracking-wider"
              >
                <svg className="w-5 h-5 mr-2" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M17.05 20.28c-.98.95-2.05.8-3.08.35-1.09-.46-2.09-.48-3.24 0-1.44.62-2.2.44-3.06-.35C2.79 15.25 3.51 7.59 9.05 7.31c1.35.07 2.29.74 3.08.8 1.18-.24 2.31-.93 3.57-.84 1.51.12 2.65.72 3.4 1.8-3.12 1.87-2.38 5.98.48 7.13-.57 1.5-1.31 2.99-2.54 4.09l.01-.01zM12.03 7.25c-.15-2.23 1.66-4.07 3.74-4.25.29 2.58-2.34 4.5-3.74 4.25z" />
                </svg>
                {isLogin ? "Login" : "Sign up"} with Apple
              </Button>

              {/* Google */}
              <Button
                type="button"
                variant="outline"
                className="w-full h-12 bg-[#1a1a1a] border-[#2a2a2a] text-white hover:bg-[#2a2a2a] hover:text-white font-medium uppercase text-sm tracking-wider"
              >
                <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24" fill="currentColor">
                  <path
                    d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    fill="#4285F4"
                  />
                  <path
                    d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    fill="#34A853"
                  />
                  <path
                    d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    fill="#FBBC05"
                  />
                  <path
                    d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    fill="#EA4335"
                  />
                </svg>
                {isLogin ? "Login" : "Sign up"} with Google
              </Button>
            </div>
          </form>

          {/* Footer */}
          {!isLogin && (
            <p className="text-center text-xs text-gray-500">
              By signing up, you agree to the{" "}
              <Link href="/terms" className="underline underline-offset-2 hover:text-gray-400">
                Terms of Service
              </Link>{" "}
              and{" "}
              <Link href="/privacy" className="underline underline-offset-2 hover:text-gray-400">
                Privacy Policy
              </Link>
              .
            </p>
          )}
        </div>
      </div>

      <div
        className={`hidden lg:block lg:w-1/2 relative overflow-hidden transition-all duration-700 ease-in-out ${
          isLogin ? "lg:-translate-x-full" : "lg:translate-x-0"
        }`}
      >
        <Image
          src="/images/idyllic-20mountain-20cabin-20bavarian-20alps.jpg"
          alt="Mountain cabin landscape"
          fill
          className="object-cover"
          priority
        />
      </div>
    </div>
  )
}
