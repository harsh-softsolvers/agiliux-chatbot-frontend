import { generateUUID } from '@/lib/utils';
import type { ExternalApiResponse } from './types';

// ============================================================================
// External API Service
// ============================================================================

/**
 * Simulates the external API response for login
 * Replace this with actual API call when ready
 * 
 * @param email - User email address
 * @returns Simulated external API response
 */
export function getDummyExternalApiResponse(email: string): ExternalApiResponse {
  const now = Date.now();
  const expiresAt = now + 24 * 60 * 60 * 1000; // 24 hours from now

  return {
    code: "000",
    message: "The operation was successful.",
    data: {
      sessionId: `ses_a1b2c3d4e5f6789012345678901234567890abcdef1234567890abcdef123456`,
      user: {
        userId: "user_abc123",
        email: email,
        firstName: "John",
        lastName: "Doe",
        roleId: "role_standard_user",
      },
      expiresAt: expiresAt,
      rotationInterval: 3600, // 1 hour in seconds
    },
    meta: {
      timestamp: new Date().toISOString(),
      correlationId: generateUUID(),
      requestId: generateUUID(),
      apiVersion: "1.0.0",
    },
  };
}

/**
 * Call external authentication API
 * This function should replace getDummyExternalApiResponse when integrating with real API
 * 
 * @param email - User email
 * @param password - User password
 * @returns Promise<ExternalApiResponse>
 */
export async function callExternalAuthApi(
  email: string, 
  password: string
): Promise<ExternalApiResponse> {
  // TODO: Replace with actual API call
  // const response = await fetch('https://external-api.com/auth/login', {
  //   method: 'POST',
  //   headers: { 'Content-Type': 'application/json' },
  //   body: JSON.stringify({ email, password })
  // });
  // return response.json();
  
  // For now, return dummy response
  return getDummyExternalApiResponse(email);
}