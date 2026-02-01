import { z } from "zod";

// ============================================================================
// Login Request Schema
// ============================================================================

export const loginSchema = z.object({
  email: z.email({ error: "Invalid email format" }),
  password: z.string({ error: "Password must be a string" }),
});

export type LoginRequest = z.infer<typeof loginSchema>;