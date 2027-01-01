"use client";
// @foundry-kit/supabase/ui: sign-in, sign-up, forgot-password and reset-password forms, plus the Google button.
// Built on @foundry-kit/ui; pass your own server actions (wrapping createServerAuth(...).actions) and text.
import { Alert, Button, Separator, Stack } from "@foundry-kit/ui";
import { Form, FormField, useForm } from "@foundry-kit/ui/form";
import { interpolate } from "@foundry-kit/utils";
import { useSearchParams } from "next/navigation";
import { useState, useTransition, type ReactNode } from "react";
import type { AuthErrorCode, AuthFormResult } from "./auth-errors";

/** Every word the forms show. English by default; pass your translations. */
export type AuthLabels = {
  email: string;
  invalidEmail: string;
  password: string;
  newPassword: string;
  confirmPassword: string;
  passwordMismatch: string;
  /** "{min}" is the minimum length. */
  passwordTooShort: string;
  signIn: string;
  signingIn: string;
  forgotPassword: string;
  signUp: string;
  signingUp: string;
  /** "{email}" is the address. */
  checkEmailTitle: string;
  checkEmail: string;
  sendResetLink: string;
  sending: string;
  resetSentTitle: string;
  resetSent: string;
  updatePassword: string;
  updating: string;
  /** Button on the page email links open. */
  confirmLink: string;
  confirmingLink: string;
  google: string;
  or: string;
  /** A message per error code the actions return. */
  errors: Record<AuthErrorCode, string>;
};

export const englishAuthLabels: AuthLabels = {
  email: "Email",
  invalidEmail: "Enter a valid email address.",
  password: "Password",
  newPassword: "New password",
  confirmPassword: "Confirm password",
  passwordMismatch: "The passwords don't match.",
  passwordTooShort: "Use at least {min} characters.",
  signIn: "Sign in",
  signingIn: "Signing in…",
  forgotPassword: "Forgot password?",
  signUp: "Create account",
  signingUp: "Creating account…",
  checkEmailTitle: "Check your email",
  checkEmail: "We sent a confirmation link to {email}. Open it to finish creating your account.",
  sendResetLink: "Send reset link",
  sending: "Sending…",
  resetSentTitle: "Check your email",
  resetSent: "If an account exists for {email}, a reset link is on its way.",
  updatePassword: "Update password",
  updating: "Updating…",
  confirmLink: "Continue",
  confirmingLink: "Continuing…",
  google: "Continue with Google",
  or: "or",
  errors: {
    invalid_credentials: "That email and password don't match. Check them and try again.",
    email_not_confirmed: "Confirm your email first: open the link we sent you.",
    email_exists: "An account with this email already exists. Sign in instead.",
    weak_password: "Choose a stronger password, mixing letters and numbers.",
    same_password: "Your new password must be different from the old one.",
    rate_limited: "Too many attempts. Wait a minute and try again.",
    link_invalid: "That link is invalid or has expired. Request a new one.",
    signup_disabled: "New accounts can't be created right now.",
    unknown: "Something went wrong. Try again in a moment.",
  },
};

type LabelsProp = { labels?: Partial<Omit<AuthLabels, "errors">> & { errors?: Partial<AuthLabels["errors"]> } };

const useLabels = (labels: LabelsProp["labels"]): AuthLabels => ({
  ...englishAuthLabels,
  ...labels,
  errors: { ...englishAuthLabels.errors, ...labels?.errors },
});

const message = (labels: AuthLabels, code: string | null | undefined) =>
  code ? (labels.errors[code as AuthErrorCode] ?? labels.errors.unknown) : undefined;

function FormError({ children }: { children?: ReactNode }) {
  if (!children) return null;
  return (
    <Alert.Root tone="destructive">
      <Alert.Description>{children}</Alert.Description>
    </Alert.Root>
  );
}

function Sent({ title, children }: { title: string; children: ReactNode }) {
  return (
    <Alert.Root tone="success">
      <Alert.Title>{title}</Alert.Title>
      <Alert.Description>{children}</Alert.Description>
    </Alert.Root>
  );
}

/* ------------------------------------------------------------------------------------------------ */

export type OAuthButtonProps = LabelsProp & {
  /** Server action that starts Google sign-in (redirects; returns only on failure). */
  action: (next?: string) => Promise<AuthFormResult | void>;
  next?: string;
};

/** "Continue with Google", with a line saying "or" underneath. */
export function GoogleSignInButton({ action, next, labels: labelsProp }: OAuthButtonProps) {
  const labels = useLabels(labelsProp);
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  return (
    <Stack gap="md">
      <Button
        type="button"
        variant="outline"
        className="w-full"
        disabled={pending}
        startIcon={<GoogleMark />}
        onClick={() =>
          startTransition(async () => {
            const result = await action(next);
            setError(message(labels, result?.error));
          })
        }
      >
        {labels.google}
      </Button>
      <FormError>{error}</FormError>
      <Separator label={labels.or} />
    </Stack>
  );
}

/** Google's "G" in its brand colors, as Google's sign-in branding rules ask. */
function GoogleMark() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path
        fill="#4285F4"
        d="M23.5 12.3c0-.8-.1-1.6-.2-2.3H12v4.4h6.5a5.6 5.6 0 0 1-2.4 3.6v3h3.9c2.2-2.1 3.5-5.1 3.5-8.7z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.2 0 6-1.1 8-2.9l-3.9-3c-1.1.7-2.5 1.2-4.1 1.2-3.1 0-5.8-2.1-6.7-5H1.3v3.1A12 12 0 0 0 12 24z"
      />
      <path fill="#FBBC05" d="M5.3 14.3a7.2 7.2 0 0 1 0-4.6V6.6H1.3a12 12 0 0 0 0 10.8l4-3.1z" />
      <path fill="#EA4335" d="M12 4.8c1.8 0 3.3.6 4.6 1.8l3.4-3.4A12 12 0 0 0 1.3 6.6l4 3.1c.9-2.9 3.6-4.9 6.7-4.9z" />
    </svg>
  );
}

/* ------------------------------------------------------------------------------------------------ */

export type SignInFormProps = LabelsProp & {
  action: (values: { email: string; password: string }, next?: string) => Promise<AuthFormResult | void>;
  /** Adds "Continue with Google" above the form. */
  googleAction?: OAuthButtonProps["action"];
  /** Link under the password field (default "/forgot-password"); `null` hides it. */
  forgotPasswordHref?: string | null;
};

/**
 * Email and password sign-in. Reads `?next=` (where to go afterwards) and `?error=` (from the callback route)
 * from the URL, so render it inside <Suspense>.
 */
export function SignInForm({
  action,
  googleAction,
  forgotPasswordHref = "/forgot-password",
  labels: labelsProp,
}: SignInFormProps) {
  const labels = useLabels(labelsProp);
  const searchParams = useSearchParams();
  const next = searchParams.get("next") ?? undefined;
  const [formError, setFormError] = useState(() => message(labels, searchParams.get("error")));
  const form = useForm<{ email: string; password: string }>({
    defaultValues: { email: "", password: "" },
    validations: { email: ["required", "email"], password: ["required"] },
  });
  const submitting = form.formState.isSubmitting;

  return (
    <Stack gap="md">
      {googleAction && <GoogleSignInButton action={googleAction} next={next} labels={labelsProp} />}
      <Form
        form={form}
        onSubmit={async (values) => {
          setFormError(undefined);
          const result = await action(values, next);
          if (result?.fieldErrors?.email) form.setError("email", { message: labels.invalidEmail });
          setFormError(message(labels, result?.error));
        }}
      >
        <Stack gap="md">
          <FormError>{formError}</FormError>
          <FormField type="email" name="email" label={labels.email} autoComplete="email" />
          <FormField type="password" name="password" label={labels.password} autoComplete="current-password" />
          {forgotPasswordHref && (
            <div className="-mt-2 text-end text-sm">
              <a href={forgotPasswordHref} className="text-primary underline-offset-4 hover:underline">
                {labels.forgotPassword}
              </a>
            </div>
          )}
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? labels.signingIn : labels.signIn}
          </Button>
        </Stack>
      </Form>
    </Stack>
  );
}

/* ------------------------------------------------------------------------------------------------ */

export type SignUpFormProps = LabelsProp & {
  action: (values: { email: string; password: string }, next?: string) => Promise<AuthFormResult | void>;
  googleAction?: OAuthButtonProps["action"];
  /** Where to go once signed up, e.g. the page's `?next=`; passed to both actions. */
  next?: string;
  /** Minimum password length (default 8); match the config's passwordMinLength. */
  passwordMinLength?: number;
};

/** Email, password and confirmation; then "check your email" while Supabase sends the link. */
export function SignUpForm({ action, googleAction, next, passwordMinLength = 8, labels: labelsProp }: SignUpFormProps) {
  const labels = useLabels(labelsProp);
  const [formError, setFormError] = useState<string>();
  const [sentTo, setSentTo] = useState<string>();
  const tooShort = interpolate(labels.passwordTooShort, { min: passwordMinLength });
  const form = useForm<{ email: string; password: string; confirmPassword: string }>({
    defaultValues: { email: "", password: "", confirmPassword: "" },
    validations: {
      email: ["required", "email"],
      password: ["required", ["minLength", passwordMinLength, tooShort]],
      confirmPassword: ["required", ["matches", "password", labels.passwordMismatch]],
    },
  });
  const submitting = form.formState.isSubmitting;

  if (sentTo) return <Sent title={labels.checkEmailTitle}>{interpolate(labels.checkEmail, { email: sentTo })}</Sent>;

  return (
    <Stack gap="md">
      {googleAction && <GoogleSignInButton action={googleAction} next={next} labels={labelsProp} />}
      <Form
        form={form}
        onSubmit={async ({ email, password }) => {
          setFormError(undefined);
          const result = await action({ email, password }, next);
          if (result?.fieldErrors?.email) form.setError("email", { message: labels.invalidEmail });
          if (result?.fieldErrors?.password) form.setError("password", { message: tooShort });
          if (result?.error === "weak_password") form.setError("password", { message: labels.errors.weak_password });
          else setFormError(message(labels, result?.error));
          if (result?.needsConfirmation) setSentTo(email.trim());
        }}
      >
        <Stack gap="md">
          <FormError>{formError}</FormError>
          <FormField type="email" name="email" label={labels.email} autoComplete="email" />
          <FormField type="password" name="password" label={labels.password} autoComplete="new-password" />
          <FormField
            type="password"
            name="confirmPassword"
            label={labels.confirmPassword}
            autoComplete="new-password"
          />
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting ? labels.signingUp : labels.signUp}
          </Button>
        </Stack>
      </Form>
    </Stack>
  );
}

/* ------------------------------------------------------------------------------------------------ */

export type ForgotPasswordFormProps = LabelsProp & {
  action: (values: { email: string }) => Promise<AuthFormResult | void>;
};

/** Asks for the email and sends the reset link. Says "check your email" whether or not the account exists. */
export function ForgotPasswordForm({ action, labels: labelsProp }: ForgotPasswordFormProps) {
  const labels = useLabels(labelsProp);
  const [formError, setFormError] = useState<string>();
  const [sentTo, setSentTo] = useState<string>();
  const form = useForm<{ email: string }>({
    defaultValues: { email: "" },
    validations: { email: ["required", "email"] },
  });
  const submitting = form.formState.isSubmitting;

  if (sentTo) return <Sent title={labels.resetSentTitle}>{interpolate(labels.resetSent, { email: sentTo })}</Sent>;

  return (
    <Form
      form={form}
      onSubmit={async ({ email }) => {
        setFormError(undefined);
        const result = await action({ email });
        if (result?.fieldErrors?.email) form.setError("email", { message: labels.invalidEmail });
        else if (result?.error) setFormError(message(labels, result.error));
        else setSentTo(email.trim());
      }}
    >
      <Stack gap="md">
        <FormError>{formError}</FormError>
        <FormField type="email" name="email" label={labels.email} autoComplete="email" />
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? labels.sending : labels.sendResetLink}
        </Button>
      </Stack>
    </Form>
  );
}

/* ------------------------------------------------------------------------------------------------ */

export type ResetPasswordFormProps = LabelsProp & {
  action: (values: { password: string }) => Promise<AuthFormResult | void>;
  passwordMinLength?: number;
};

/** New password and confirmation, on the page the reset email opens (the user is signed in by then). */
export function ResetPasswordForm({ action, passwordMinLength = 8, labels: labelsProp }: ResetPasswordFormProps) {
  const labels = useLabels(labelsProp);
  const [formError, setFormError] = useState<string>();
  const tooShort = interpolate(labels.passwordTooShort, { min: passwordMinLength });
  const form = useForm<{ password: string; confirmPassword: string }>({
    defaultValues: { password: "", confirmPassword: "" },
    validations: {
      password: ["required", ["minLength", passwordMinLength, tooShort]],
      confirmPassword: ["required", ["matches", "password", labels.passwordMismatch]],
    },
  });
  const submitting = form.formState.isSubmitting;

  return (
    <Form
      form={form}
      onSubmit={async ({ password }) => {
        setFormError(undefined);
        const result = await action({ password });
        if (result?.fieldErrors?.password) form.setError("password", { message: tooShort });
        else if (result?.error === "weak_password" || result?.error === "same_password")
          form.setError("password", { message: labels.errors[result.error] });
        else setFormError(message(labels, result?.error));
      }}
    >
      <Stack gap="md">
        <FormError>{formError}</FormError>
        <FormField type="password" name="password" label={labels.newPassword} autoComplete="new-password" />
        <FormField type="password" name="confirmPassword" label={labels.confirmPassword} autoComplete="new-password" />
        <Button type="submit" disabled={submitting} className="w-full">
          {submitting ? labels.updating : labels.updatePassword}
        </Button>
      </Stack>
    </Form>
  );
}

/* ------------------------------------------------------------------------------------------------ */

export type ConfirmLinkFormProps = LabelsProp & {
  /** Server action wrapping `actions.confirmLink`. */
  action: (values: { tokenHash: string; type: string }, next?: string) => Promise<AuthFormResult | void>;
};

/**
 * The button on the config's `confirmPath` page: verifies the email link when pressed. Reads `?token_hash=`, `?type=`
 * and `?next=` from the URL, so render it inside <Suspense>.
 */
export function ConfirmLinkForm({ action, labels: labelsProp }: ConfirmLinkFormProps) {
  const labels = useLabels(labelsProp);
  const searchParams = useSearchParams();
  const [pending, startTransition] = useTransition();
  const [error, setError] = useState<string>();

  return (
    <Stack gap="md">
      <FormError>{error}</FormError>
      <Button
        type="button"
        className="w-full"
        disabled={pending}
        onClick={() =>
          startTransition(async () => {
            const result = await action(
              { tokenHash: searchParams.get("token_hash") ?? "", type: searchParams.get("type") ?? "" },
              searchParams.get("next") ?? undefined,
            );
            setError(message(labels, result?.error));
          })
        }
      >
        {pending ? labels.confirmingLink : labels.confirmLink}
      </Button>
    </Stack>
  );
}
