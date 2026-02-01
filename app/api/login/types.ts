// ============================================================================
// Response Types
// ============================================================================

export interface LoginSuccessResponse {
  code: string;
  message: string;
  data: unknown;
}

export interface LoginErrorResponse {
  code: string;
  message: string;
  errors?: unknown;
}

// ============================================================================
// External API Response Types
// ============================================================================

export interface ExternalApiResponse {
  code: string;
  message: string;
  data: {
    sessionId: string;
    user: {
      userId: string;
      email: string;
      firstName: string;
      lastName: string;
      roleId: string;
    };
    expiresAt: number;
    rotationInterval: number;
  };
  meta: {
    timestamp: string;
    correlationId: string;
    requestId: string;
    apiVersion: string;
  };
}