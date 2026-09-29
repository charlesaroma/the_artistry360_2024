/* Studio Auth Schemas */
import { z } from "zod";

// Kept apart from the member schemas so the staff door can add a 2FA code
// without touching the site's login.
export const studioLoginSchema = z.object({
  email: z.string().trim().min(1, "Enter your email address.").email("Enter a valid email address."),
  password: z.string().min(1, "Enter your password."),
});
