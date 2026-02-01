'use client'

import { useEffect, useState } from 'react'
import { useForm, Controller } from 'react-hook-form'
import { useRouter, useSearchParams } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { InputOTP, InputOTPGroup, InputOTPSlot } from '@/components/ui/input-otp'
import { ROUTES } from '@/lib/constants'

type OtpFormData = {
  otp: string
}

export default function VerifyOtpComponent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const [email, setEmail] = useState<string>(() => searchParams.get('email') || '')
  const [resendTimer, setResendTimer] = useState(60)
  const [canResend, setCanResend] = useState(false)

  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
    setError,
    clearErrors,
    watch,
    reset,
  } = useForm<OtpFormData>({
    defaultValues: {
      otp: '',
    },
  })

  const otpValue = watch('otp')

  useEffect(() => {
    // Countdown timer for resend
    if (resendTimer > 0) {
      const timer = setTimeout(() => setResendTimer(resendTimer - 1), 1000)
      return () => clearTimeout(timer)
    } else {
      setCanResend(true)
    }
  }, [resendTimer])

  const onSubmit = async (data: OtpFormData) => {
    clearErrors()

    if (data.otp.length !== 6) {
      setError('otp', {
        type: 'manual',
        message: 'Please enter a complete 6-digit code',
      })
      return
    }

    try {
      // Implement your OTP verification logic here
      // Example: await fetch('/api/auth/verify-otp', { method: 'POST', body: JSON.stringify({ email, otp: data.otp }) })

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1500))

      console.log('OTP verified:', data.otp)

      // No need to clear stored email

      // Redirect to dashboard or home
      router.push(ROUTES.HOME)

    } catch (err) {
      setError('otp', {
        type: 'manual',
        message: 'Invalid code. Please try again.',
      })
    }
  }

  const handleResend = async () => {
    if (!canResend) return

    try {
      // Clear the OTP input
      reset({ otp: '' })
      clearErrors()

      // Implement resend OTP logic
      // Example: await fetch('/api/auth/send-otp', { method: 'POST', body: JSON.stringify({ email }) })

      // Simulate API call
      await new Promise(resolve => setTimeout(resolve, 1000))

      console.log('OTP resent to:', email)

      // Reset timer
      setResendTimer(60)
      setCanResend(false)

    } catch (err) {
      console.error('Failed to resend OTP', err)
    }
  }

  const handleChangeEmail = () => {
    router.push(ROUTES.LOGIN)
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {email && (
        <div className="text-center text-sm text-muted-foreground">
          Code sent to: <span className="font-medium text-foreground">{email}</span>
          <button
            type="button"
            className="ml-2 text-primary hover:underline"
            onClick={handleChangeEmail}
          >
            Change
          </button>
        </div>
      )}

      <div className="space-y-2">
        <Controller
          name="otp"
          control={control}
          rules={{
            required: 'Please enter the verification code',
            minLength: {
              value: 6,
              message: 'Please enter a complete 6-digit code',
            },
          }}
          render={({ field, fieldState: { error } }) => (
            <div className="space-y-2">
              <div className="flex justify-center">
                <InputOTP
                  maxLength={6}
                  pattern="^[0-9]*$"
                  value={field.value}
                  onChange={field.onChange}
                  disabled={isSubmitting}
                >
                  <InputOTPGroup>
                    <InputOTPSlot index={0} />
                    <InputOTPSlot index={1} />
                    <InputOTPSlot index={2} />
                    <InputOTPSlot index={3} />
                    <InputOTPSlot index={4} />
                    <InputOTPSlot index={5} />
                  </InputOTPGroup>
                </InputOTP>
              </div>
              {error && (
                <p className="text-center text-xs text-destructive">
                  {error.message}
                </p>
              )}
            </div>
          )}
        />
      </div>

      <Button
        type="submit"
        className="w-full"
        disabled={isSubmitting || otpValue.length !== 6}
      >
        {isSubmitting ? 'Verifying...' : 'Verify code'}
      </Button>

      <div className="text-center text-sm">
        {!canResend ? (
          <span className="text-muted-foreground">
            Resend code in {resendTimer}s
          </span>
        ) : (
          <button
            type="button"
            className="text-primary hover:underline font-medium"
            onClick={handleResend}
          >
            Resend verification code
          </button>
        )}
      </div>
    </form>
  )
}
