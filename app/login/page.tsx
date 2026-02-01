'use client'

import { useForm } from 'react-hook-form'
import { useRouter } from 'next/navigation'
import { Suspense, useState } from 'react'
import { Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { ROUTES, buildRoute } from '@/lib/constants'
import { sendOtpAction } from './actions'

type EmailFormData = {
  email: string
}

export function LoginWithEmailPage() {
  const router = useRouter()
  const [serverError, setServerError] = useState<string>('')

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<EmailFormData>({
    defaultValues: {
      email: '',
    },
    mode: 'onBlur',
    reValidateMode: 'onChange',
  })

  const onSubmit = async (data: EmailFormData) => {
    try {
      setServerError('')
      
      // Call server action to send OTP
      const result = await sendOtpAction(data.email);
      console.log(result);
      
      if (!result.success) {
        setServerError(result.error || 'Failed to send verification code')
        return
      }
      
      // Redirect to OTP verification page with email as query param
      router.push(buildRoute(ROUTES.VERIFY_OTP, { email: data.email }))
      
    } catch (err) {
      console.error('Failed to send OTP', err)
      setServerError('An unexpected error occurred. Please try again.')
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      <div className="space-y-2 relative pb-5">
        <Label htmlFor="email">Email Address</Label>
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
      {serverError && (
        <div className="text-sm text-destructive bg-destructive/10 px-3 py-2 rounded-md">
          {serverError}
        </div>
      )}
      <Button 
        type="submit" 
        className="w-full" 
        disabled={isSubmitting}
      >
        {isSubmitting ? 'Sending code...' : 'Send verification code'}
      </Button>
    </form>
  )
}


export default function LoginPage(){
  return (
    <Suspense fallback={<div>Loading...</div>}>
      <LoginWithEmailPage />
    </Suspense>
  )
}