import Link from 'next/link'
import { ReactNode } from 'react'
import type { Metadata } from 'next'
import { LockKeyhole, Mail } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from '@/components/ui/card'

export const metadata: Metadata = {
  title: 'Sign in with Email | Agiliux',
  description: 'Sign in to your Agiliux account using email verification. Get a one-time code sent to your email for secure login.',
  keywords: ['login', 'sign in', 'email verification', 'OTP', 'authentication'],
}

export default function LoginWithEmailLayout({ children }: { children: ReactNode }) {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md">
        <CardHeader className="space-y-1">
          <div className="flex justify-center mb-4">
            <div className="h-12 w-12 rounded-full bg-primary/10 flex items-center justify-center">
              <Mail className="h-6 w-6 text-primary" />
            </div>
          </div>
          <CardTitle className="text-2xl text-center">Sign in with Email</CardTitle>
          <CardDescription className="text-center">
            Enter your email address and we&apos;ll send you a verification code
          </CardDescription>
        </CardHeader>
        <CardContent>
          {children}
        </CardContent>
        <CardFooter className="flex flex-col space-y-4">
          <div className="relative w-full">
            <div className="absolute inset-0 flex items-center">
              <span className="w-full border-t" />
            </div>
            <div className="relative flex justify-center text-xs uppercase">
              <span className="bg-card px-2 text-muted-foreground">
                Or continue with
              </span>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-4 w-full">
            <Button asChild variant="outline" type="button" className="col-span-2 w-full">
              <Link href="/login-password" className="flex items-center justify-center">
                <LockKeyhole className="mr-2 h-4 w-4" />
                Login with Password
              </Link>
            </Button>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
