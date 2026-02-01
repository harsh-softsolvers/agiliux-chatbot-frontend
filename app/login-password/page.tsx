'use client'

import Link from 'next/link'
import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { useForm } from 'react-hook-form'
import { LockKeyhole, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { PasswordInput } from '@/components/ui/password-input'
import { Label } from '@/components/ui/label'
import { ROUTES } from '@/lib/constants'

type LoginFormData = {
  email: string
  password: string
}

export default function LoginWithPasswordPage() {
  const [loginError, setLoginError] = useState<string | null>(null)
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<LoginFormData>({
    defaultValues: {
      email: '',
      password: ''
    },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })
  const router = useRouter()

  const onSubmit = async (data: LoginFormData) => {
    try {
      setLoginError(null) // Clear any previous errors

      const response = await fetch('/api/login', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          email: data.email,
          password: data.password,
        }),
      })

      if (response.ok) {
        // Login successful - redirect to main page
        router.push('/')
      } else {
        // Handle error response
        try {
          const errorData = await response.json()
          setLoginError(errorData.message || 'Login failed')
        } catch {
          setLoginError('Login failed')
        }
      }

    } catch (err) {
      console.error('Login failed', err)
      setLoginError('An unexpected error occurred. Please try again.')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Display login error if any */}
      {loginError && (
        <div className="p-3 rounded-md bg-destructive/10 border border-destructive/20">
          <p className="text-sm text-destructive">{loginError}</p>
        </div>
      )}

      <div className="space-y-2 relative pb-5">
        <Label htmlFor="email">Email</Label>
        <div className="relative">
          <Mail className="absolute left-3 top-3 h-4 w-4 text-muted-foreground z-10" />
          <Input
            id="email"
            type="email"
            placeholder="name@example.com"
            {...register('email', {
              required: 'Email is required',
              pattern: {
                value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i,
                message: 'Please enter a valid email address',
              },
            })}
            className={`pl-10 ${errors.email ? 'border-destructive focus-visible:ring-destructive' : ''}`}
            autoComplete="off"
            disabled={isSubmitting}
          />
          {errors.email && (
            <span className="absolute left-0 top-full mt-1 text-xs text-destructive">
              {errors.email.message}
            </span>
          )}
        </div>
      </div>
      <div className="space-y-2 relative pb-5">
        <div className="flex items-center justify-between">
          <Label htmlFor="password">Password</Label>
          <Link
            href={ROUTES.RESET_PASSWORD}
            className="text-xs text-primary hover:underline"
          >
            Forgot password?
          </Link>
        </div>
        <div className="relative">
          <LockKeyhole className="absolute left-3 top-3 h-4 w-4 text-muted-foreground z-10" />
          <PasswordInput
            id="password"
            placeholder="••••••••"
            {...register('password', {
              required: 'Password is required',
              // minLength: {
              //   value: 6,
              //   message: 'Password must be at least 6 characters',
              // },
            })}
            className={`pl-10 ${errors.password ? 'border-destructive focus-visible:ring-destructive' : ''}`}
            autoComplete="off"
            disabled={isSubmitting}
          />
          {errors.password && (
            <span className="absolute left-0 top-full mt-1 text-xs text-destructive">
              {errors.password.message}
            </span>
          )}
        </div>
      </div>
      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Signing in...' : 'Sign in'}
      </Button>
    </form>
  )
}
