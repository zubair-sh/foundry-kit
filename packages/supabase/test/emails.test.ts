import { mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { expect, it } from "vitest";
import { buildEmailTemplates, writeEmailTemplates, type EmailTexts } from "../src/emails";

const text = { subject: "S", heading: "H", body: "B", button: "Go" };
const texts: EmailTexts = {
  confirmation: text,
  recovery: text,
  magic_link: text,
  email_change: text,
  invite: text,
  reauthentication: text,
  footer: "F",
  fallback: "Or",
};
const templates = buildEmailTemplates({ brand: { name: "Acme", primary: "#000000" }, texts });

it("carries the requested page in sign-up and magic links only", () => {
  expect(templates.confirmation.html).toContain("&amp;redirect_to={{ .RedirectTo }}");
  expect(templates.magic_link.html).toContain("&amp;redirect_to={{ .RedirectTo }}");
  expect(templates.recovery.html).not.toContain("redirect_to");
});

it("keeps other settings in config.toml and is stable when run again", () => {
  const dir = mkdtempSync(join(tmpdir(), "emails-"));
  const path = join(dir, "config.toml");
  const write = () =>
    writeEmailTemplates(templates, { dir: join(dir, "templates"), config: { projectId: "acme", path } });
  write();
  const created = readFileSync(path, "utf8");
  expect(created).toContain("/auth/callback**");
  expect(created).toContain("minimum_password_length = 8");

  writeFileSync(path, `${created}\n# Google\n[auth.external.google]\nenabled = true\n`);
  write();
  const merged = readFileSync(path, "utf8");
  expect(merged).toContain("# Google\n");
  expect(merged).toContain("[auth.external.google]\nenabled = true\n");
  expect(merged.match(/\[auth\.email\.template\.recovery\]/g)).toHaveLength(1);

  write();
  expect(readFileSync(path, "utf8")).toBe(merged);
});
