"use client";

import { Button, Field, Input, ThemeToggle } from "@foundry-kit/ui";
import { formatDate, formatMoney, formatRelative } from "@foundry-kit/utils";
import { useState } from "react";

const variants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;

export default function Playground() {
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");

  return (
    <main dir={dir} className="mx-auto grid max-w-3xl gap-10 p-6">
      <header className="flex items-center justify-between gap-4">
        <h1 className="text-2xl font-semibold">foundry-kit playground</h1>
        <div className="flex items-center gap-2">
          <Button variant="outline" size="sm" onClick={() => setDir(dir === "ltr" ? "rtl" : "ltr")}>
            {dir === "ltr" ? "Switch to RTL" : "Switch to LTR"}
          </Button>
          <ThemeToggle />
        </div>
      </header>

      <section className="grid gap-3">
        <h2 className="text-lg font-medium">Button</h2>
        <div className="flex flex-wrap gap-2">
          {variants.map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Button size="sm">Small</Button>
          <Button>Default</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
          <Button asChild variant="outline">
            <a href="#">As link</a>
          </Button>
        </div>
      </section>

      <section className="grid max-w-sm gap-4">
        <h2 className="text-lg font-medium">Field + Input</h2>
        <Field id="name" label="Full name" hint="As it appears on your ID.">
          <Input id="name" placeholder="Ayesha Khan" />
        </Field>
        <Field id="email" label="Email" error="Enter a valid email address.">
          <Input id="email" type="email" aria-invalid aria-describedby="email-error" defaultValue="not-an-email" />
        </Field>
      </section>

      <section className="grid gap-2">
        <h2 className="text-lg font-medium">Utils</h2>
        <ul className="grid gap-1 text-sm text-muted-foreground">
          <li>formatMoney(123450) → {formatMoney(123450)}</li>
          <li>formatMoney(123450, &quot;PKR&quot;, &quot;ur-PK&quot;) → {formatMoney(123450, "PKR", "ur-PK")}</li>
          <li>formatDate(2026-12-10) → {formatDate("2026-12-10")}</li>
          <li>formatRelative(Dec 7, now = Dec 10) → {formatRelative("2026-12-07", "en", Date.parse("2026-12-10"))}</li>
        </ul>
      </section>
    </main>
  );
}
