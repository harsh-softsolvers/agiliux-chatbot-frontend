'use server'

import { success } from "zod"

import { apiClient, API_ENDPOINTS } from '@/lib/api-client'

interface SendOtpResponse {
  message: string
  expiresIn?: number
}

/**
 * Server action to send OTP to the user's email
 * This function runs on the server and handles the OTP generation and sending
 */
export async function sendOtpAction(email: string) {
  try {
    // Validate email format
    const emailRegex = /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i
    if (!emailRegex.test(email)) {
      return {
        success: false,
        error: 'Invalid email address',
      }
    }

    // Call backend API to send OTP
    const response = await apiClient.post<SendOtpResponse>(
      API_ENDPOINTS.AUTH.LOGIN_WITH_OTP,
      { email }
    )

    if (!response.success) {
      return {
        success: false,
        error: response.error || 'Failed to send verification code',
      }
    }

    console.log(`[Server Action] OTP sent successfully to ${email}`)

    return response;
  } catch (error) {
    console.error('[Server Action] Failed to send OTP:', error)
    return {
      success: false,
      error: 'Failed to send verification code. Please try again.',
    }
  }
}
