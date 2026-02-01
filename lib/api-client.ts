/**
 * API Client for making HTTP requests to the backend
 * Uses cookie-based authentication - cookies are automatically sent with requests
 * Centralized error handling and request configuration
 */

const API_BASE_URL = process.env.API_BASE_URL || "http://localhost:3001/api";

/**
 * Backend API response format
 */
interface BackendApiResponse<T = any> {
  code: string; // "000" = success, other codes = various errors
  message: string;
  data: T;
}

/**
 * Normalized API response for client use
 */
export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  error?: string;
  message?: string;
  code?: string;
}

export interface ApiError {
  message: string;
  status?: number;
  code?: string;
}

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string) {
    this.baseUrl = baseUrl;
  }

  private async handleResponse<T>(response: Response): Promise<ApiResponse<T>> {
    const contentType = response.headers.get("content-type");
    const isJson = contentType?.includes("application/json");

    // If response is not OK (network/HTTP error)
    if (!response.ok) {
      let errorMessage = "An error occurred";

      if (isJson) {
        try {
          const errorData: BackendApiResponse = await response.json();
          errorMessage = errorData.message || errorMessage;
          return {
            success: false,
            error: errorMessage,
            code: errorData.code,
            message: errorData.message,
          };
        } catch {
          errorMessage = await response.text();
        }
      } else {
        errorMessage = await response.text();
      }

      return {
        success: false,
        error: errorMessage,
      };
    }

    // Parse JSON response
    if (isJson) {
      const backendResponse: BackendApiResponse<T> = await response.json();

      // Check if backend returned success code
      const isSuccess = backendResponse.code === "000";

      if (isSuccess) {
        return {
          success: true,
          data: backendResponse.data,
          message: backendResponse.message,
          code: backendResponse.code,
        };
      } else {
        // Backend returned an error code
        return {
          success: false,
          error: backendResponse.message,
          code: backendResponse.code,
          message: backendResponse.message,
          data: backendResponse.data,
        };
      }
    }

    return {
      success: true,
      data: null as T,
    };
  }

  async get<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: "GET",
        headers: {
          "Content-Type": "application/json",
          ...options?.headers,
        },
        credentials: "include", // Send cookies with request
        ...options,
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      console.error("[API Client] GET request failed:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Network error occurred",
      };
    }
  }

  async post<T>(
    endpoint: string,
    body?: any,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...options?.headers,
        },
        credentials: "include", // Send cookies with request
        body: body ? JSON.stringify(body) : undefined,
        ...options,
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      console.error("[API Client] POST request failed:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Network error occurred",
      };
    }
  }

  async put<T>(
    endpoint: string,
    body?: any,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          ...options?.headers,
        },
        credentials: "include", // Send cookies with request
        body: body ? JSON.stringify(body) : undefined,
        ...options,
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      console.error("[API Client] PUT request failed:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Network error occurred",
      };
    }
  }

  async delete<T>(
    endpoint: string,
    options?: RequestInit
  ): Promise<ApiResponse<T>> {
    try {
      const response = await fetch(`${this.baseUrl}${endpoint}`, {
        method: "DELETE",
        headers: {
          "Content-Type": "application/json",
          ...options?.headers,
        },
        credentials: "include", // Send cookies with request
        ...options,
      });

      return this.handleResponse<T>(response);
    } catch (error) {
      console.error("[API Client] DELETE request failed:", error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : "Network error occurred",
      };
    }
  }

  /**
   * Create a client instance with custom headers
   * Useful for adding custom headers like X-Request-ID, etc.
   */
  withHeaders(headers: HeadersInit) {
    return {
      get: <T>(endpoint: string, options?: RequestInit) =>
        this.get<T>(endpoint, {
          ...options,
          headers: {
            ...options?.headers,
            ...headers,
          },
        }),
      post: <T>(endpoint: string, body?: any, options?: RequestInit) =>
        this.post<T>(endpoint, body, {
          ...options,
          headers: {
            ...options?.headers,
            ...headers,
          },
        }),
      put: <T>(endpoint: string, body?: any, options?: RequestInit) =>
        this.put<T>(endpoint, body, {
          ...options,
          headers: {
            ...options?.headers,
            ...headers,
          },
        }),
      delete: <T>(endpoint: string, options?: RequestInit) =>
        this.delete<T>(endpoint, {
          ...options,
          headers: {
            ...options?.headers,
            ...headers,
          },
        }),
    };
  }
}

// Export a singleton instance
export const apiClient = new ApiClient(API_BASE_URL);

// Export API endpoints as constants
export const API_ENDPOINTS = {
  AUTH: {
    SEND_OTP: "/auth/send-otp",
    VERIFY_OTP: "/auth/verify-otp",
    LOGIN_WITH_OTP: "/auth/login-otp/send",
    LOGOUT: "/auth/logout",
    REFRESH: "/auth/refresh",
    SESSION: "/auth/session",
  },
  USER: {
    PROFILE: "/user/profile",
    UPDATE: "/user/update",
  },
} as const;
