// @foundry-kit/supabase/emails: build, write and upload Supabase auth email templates (Node scripts only).
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

export type LinkTemplateName = "confirmation" | "recovery" | "magic_link" | "email_change" | "invite";
export type EmailTemplateName = LinkTemplateName | "reauthentication";

type LinkEmailText = { subject: string; heading: string; body: string; button: string };

/**
 * The words in each email. Supabase fills in `{{ .Email }}`, `{{ .NewEmail }}` (email change) and
 * `{{ .Data.<key> }}` (user metadata); the reauthentication email shows `{{ .Token }}`.
 */
export type EmailTexts = Record<LinkTemplateName, LinkEmailText> & {
  reauthentication: { subject: string; heading: string; body: string };
  /** Under the card: why the reader got this email. */
  footer: string;
  /** Above the plain link, for when the button doesn't work. */
  fallback: string;
};

export type EmailBrand = {
  /** Shown next to the mark: "FulfillX". */
  name: string;
  /** Button and mark color, as hex (email clients don't support oklch). */
  primary: string;
  /** Letter in the square mark (default: first letter of `name`). Ignored with `logoUrl`. */
  mark?: string;
  /** Absolute URL of a logo image (e.g. https://app.example.com/logo.png), instead of the letter mark. */
  logoUrl?: string;
};

export type BuildEmailOptions = {
  brand: EmailBrand;
  texts: EmailTexts;
  /** Route that runs `authCallback` (default "/auth/callback"). */
  callbackPath?: string;
  /** Page each link opens after it's verified. */
  next?: Partial<Record<LinkTemplateName, string>>;
  /** Language and direction of the emails, e.g. "ur" and "rtl". */
  lang?: string;
  dir?: "ltr" | "rtl";
};

export type EmailTemplate = { subject: string; html: string };
export type EmailTemplates = Record<EmailTemplateName, EmailTemplate>;

const defaultNext: Record<LinkTemplateName, string> = {
  confirmation: "/dashboard",
  recovery: "/reset-password",
  magic_link: "/dashboard",
  email_change: "/dashboard",
  invite: "/reset-password",
};

/** The `type` Supabase's verifyOtp expects for each email's token_hash. */
const otpType: Record<LinkTemplateName, string> = {
  confirmation: "email",
  recovery: "recovery",
  magic_link: "magiclink",
  email_change: "email_change",
  invite: "invite",
};

const gray = { text: "#1a1a1a", muted: "#6b6b6b", border: "#e5e5e5", page: "#f6f6f6" };

/**
 * Branded HTML for every Supabase auth email. Links go to your callback route with `token_hash`, so they work
 * in any browser, then open the `next` page. Table layout and inline styles: what email clients render.
 */
export function buildEmailTemplates({
  brand,
  texts,
  callbackPath = "/auth/callback",
  next = {},
  lang = "en",
  dir = "ltr",
}: BuildEmailOptions): EmailTemplates {
  const align = dir === "rtl" ? "right" : "left";
  const mark = brand.logoUrl
    ? `<img src="${brand.logoUrl}" alt="${brand.name}" height="28" style="display:block;height:28px;border:0;" />`
    : `<table role="presentation" cellpadding="0" cellspacing="0"><tr>
                    <td style="width:28px;height:28px;background:${brand.primary};border-radius:6px;color:#ffffff;font-weight:700;font-size:15px;text-align:center;">${brand.mark ?? brand.name.charAt(0)}</td>
                    <td style="padding-${dir === "rtl" ? "right" : "left"}:8px;font-weight:600;font-size:16px;">${brand.name}</td>
                  </tr></table>`;

  const layout = (heading: string, body: string, action: string) => `<!doctype html>
<html lang="${lang}" dir="${dir}">
  <body style="margin:0;padding:0;background:${gray.page};font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:${gray.text};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${gray.page};padding:32px 16px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border:1px solid ${gray.border};border-radius:12px;text-align:${align};">
            <tr><td style="padding:32px 32px 0;">${mark}</td></tr>
            <tr>
              <td style="padding:24px 32px 32px;">
                <h1 style="margin:0 0 12px;font-size:20px;line-height:28px;">${heading}</h1>
                <p style="margin:0 0 24px;font-size:15px;line-height:24px;">${body}</p>
                ${action}
              </td>
            </tr>
          </table>
          <p style="max-width:480px;margin:16px auto 0;font-size:12px;line-height:18px;color:${gray.muted};">${texts.footer}</p>
        </td>
      </tr>
    </table>
  </body>
</html>
`;

  const button = (label: string, href: string) =>
    `<a href="${href}" style="display:inline-block;background:${brand.primary};color:#ffffff;text-decoration:none;font-weight:600;font-size:15px;padding:12px 20px;border-radius:8px;">${label}</a>
                <p style="margin:24px 0 0;font-size:12px;line-height:18px;color:${gray.muted};">${texts.fallback}<br /><a href="${href}" style="color:${brand.primary};word-break:break-all;">${href}</a></p>`;

  const templates = {} as EmailTemplates;
  for (const name of Object.keys(otpType) as LinkTemplateName[]) {
    const text = texts[name];
    // Sign-up and magic links return to the page the person wanted; the callback reads it from redirect_to.
    const redirectTo = name === "confirmation" || name === "magic_link" ? "&amp;redirect_to={{ .RedirectTo }}" : "";
    const href = `{{ .SiteURL }}${callbackPath}?token_hash={{ .TokenHash }}&amp;type=${otpType[name]}&amp;next=${encodeURIComponent(next[name] ?? defaultNext[name])}${redirectTo}`;
    templates[name] = { subject: text.subject, html: layout(text.heading, text.body, button(text.button, href)) };
  }
  templates.reauthentication = {
    subject: texts.reauthentication.subject,
    html: layout(
      texts.reauthentication.heading,
      texts.reauthentication.body,
      `<p style="margin:0;font-size:28px;font-weight:700;letter-spacing:6px;">{{ .Token }}</p>`,
    ),
  };
  return templates;
}

/** Replace generated HTML with hand-written files: `<dir>/<name>.html` (e.g. emails/recovery.html). */
export function withCustomHtml(templates: EmailTemplates, dir = "emails"): EmailTemplates {
  const result = { ...templates };
  for (const name of Object.keys(result) as EmailTemplateName[]) {
    const file = join(dir, `${name}.html`);
    if (existsSync(file)) result[name] = { ...result[name], html: readFileSync(file, "utf8") };
  }
  return result;
}

export type WriteEmailOptions = {
  /** Where the HTML goes (default "supabase/templates"). */
  dir?: string;
  /**
   * Also write supabase/config.toml for local Supabase (`supabase start`). If the file exists, only its
   * `[auth.email.template.*]` sections are replaced; the rest is yours to edit.
   */
  config?: { path?: string; projectId: string; siteUrl?: string; callbackPath?: string; passwordMinLength?: number };
};

/** Write the templates (and optionally config.toml) for local Supabase and for review in git. */
export function writeEmailTemplates(
  templates: EmailTemplates,
  { dir = "supabase/templates", config }: WriteEmailOptions = {},
) {
  mkdirSync(dir, { recursive: true });
  for (const [name, { html }] of Object.entries(templates)) writeFileSync(join(dir, `${name}.html`), html);
  if (!config) return;

  const path = config.path ?? "supabase/config.toml";
  const siteUrl = config.siteUrl ?? "http://localhost:3000";
  const sections = Object.entries(templates)
    .map(
      ([name, { subject }]) =>
        `\n[auth.email.template.${name}]\nsubject = ${JSON.stringify(subject)}\ncontent_path = ${JSON.stringify(`./${join(dir, `${name}.html`)}`)}`,
    )
    .join("\n");
  const settings = existsSync(path)
    ? withoutTemplateSections(readFileSync(path, "utf8"), Object.keys(templates))
    : `# Local Supabase settings. \`[auth.email.template.*]\` sections are generated by @foundry-kit/supabase/emails.
project_id = ${JSON.stringify(config.projectId)}

[auth]
site_url = ${JSON.stringify(siteUrl)}
additional_redirect_urls = [${JSON.stringify(`${siteUrl}${config.callbackPath ?? "/auth/callback"}**`)}]
minimum_password_length = ${config.passwordMinLength ?? 8}

[auth.email]
enable_confirmations = true`;
  writeFileSync(path, `${settings.trimEnd()}\n${sections}\n`);
}

/** Drops the generated `[auth.email.template.<name>]` sections from a config.toml, keeping everything else. */
function withoutTemplateSections(toml: string, names: string[]): string {
  const generated = new Set(names.map((name) => `[auth.email.template.${name}]`));
  let skipping = false;
  return toml
    .split("\n")
    .filter((line) => {
      if (line.startsWith("[")) skipping = generated.has(line.trim());
      // Comments stay: one at the end may belong to the section that follows.
      return !skipping || line.startsWith("#");
    })
    .join("\n");
}

/** The project ref in a Supabase URL: "https://abcd.supabase.co" → "abcd". */
export function projectRefFromUrl(url: string): string {
  return new URL(url).hostname.split(".")[0]!;
}

/**
 * Upload subjects and HTML to a hosted project with the Management API. `accessToken` is a personal access
 * token (supabase.com/dashboard/account/tokens): keep it in your shell or .env.local, never in the app.
 * Free-plan projects created on or after 3 June 2026 need custom SMTP first (the API answers `entitlement_required`).
 */
export async function pushEmailTemplates(
  templates: EmailTemplates,
  { accessToken, projectRef }: { accessToken: string; projectRef: string },
): Promise<void> {
  const body: Record<string, string> = {};
  for (const [name, { subject, html }] of Object.entries(templates)) {
    body[`mailer_subjects_${name}`] = subject;
    body[`mailer_templates_${name}_content`] = html;
  }
  const response = await fetch(`https://api.supabase.com/v1/projects/${projectRef}/config/auth`, {
    method: "PATCH",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  if (!response.ok) {
    const detail = await response.text();
    const hint = detail.includes("entitlement_required")
      ? " The project uses Supabase's built-in email sender on the free plan: set up custom SMTP (Authentication → Emails → SMTP settings) or upgrade."
      : "";
    throw new Error(`Uploading email templates failed (${response.status}): ${detail}.${hint}`);
  }
}
