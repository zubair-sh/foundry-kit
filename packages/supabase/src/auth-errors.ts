import type { AuthError } from "@supabase/supabase-js";

/** Why an auth call failed, as a short code the app turns into its own (translated) message. */
export type AuthErrorCode =
  | "invalid_credentials"
  | "email_not_confirmed"
  | "email_exists"
  | "weak_password"
  | "same_password"
  | "rate_limited"
  | "link_invalid"
  | "signup_disabled"
  | "unknown";

export type AuthResult = { error?: AuthErrorCode };

export function toAuthErrorCode(error: AuthError | null | undefined): AuthErrorCode | undefined {
  if (!error) return undefined;
  switch (error.code) {
    case "invalid_credentials":
      return "invalid_credentials";
    case "email_not_confirmed":
      return "email_not_confirmed";
    case "email_exists":
    case "user_already_exists":
      return "email_exists";
    case "weak_password":
      return "weak_password";
    case "same_password":
      return "same_password";
    case "over_request_rate_limit":
    case "over_email_send_rate_limit":
      return "rate_limited";
    case "otp_expired":
    case "flow_state_expired":
    case "flow_state_not_found":
    case "bad_code_verifier":
      return "link_invalid";
    case "signup_disabled":
    case "email_provider_disabled":
      return "signup_disabled";
  }
  return error.status === 429 ? "rate_limited" : "unknown";
}

/** What the auth actions return to the auth forms (when they don't redirect). */
export type AuthFormResult = {
  error?: AuthErrorCode;
  /** Values the server rejected before calling Supabase (the browser normally catches these first). */
  fieldErrors?: Partial<Record<"email" | "password", true>>;
  /** Sign-up succeeded and Supabase emailed a confirmation link. */
  needsConfirmation?: boolean;
};
