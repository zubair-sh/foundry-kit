"use client";

import { Breadcrumb, Button, Dashboard, HStack, Sidebar, Text, ThemeToggle, useTextDirection } from "@foundry-kit/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import type { ReactNode } from "react";
import { pages } from "./pages";

const groups = [...new Set(pages.map((p) => p.group))];

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const { dir, setDir } = useTextDirection();

  const current = pages.find((p) => p.href === pathname);

  return (
    <Dashboard.Root>
      <Sidebar.Root>
        <Sidebar.Header>
          <div className="grid size-7 shrink-0 place-items-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            F
          </div>
          <Text as="span" weight="semibold" truncate className="in-data-[collapsed=true]:hidden">
            foundry-kit
          </Text>
        </Sidebar.Header>
        <Sidebar.Content>
          {groups.map((group) => (
            <Sidebar.Group key={group} label={group} collapsible={group !== "Start"}>
              <Sidebar.Nav>
                {pages
                  .filter((p) => p.group === group)
                  .map((p) => (
                    <Sidebar.NavItem key={p.href} asChild label={p.label} icon={p.icon} active={pathname === p.href}>
                      <Link href={p.href} />
                    </Sidebar.NavItem>
                  ))}
              </Sidebar.Nav>
            </Sidebar.Group>
          ))}
        </Sidebar.Content>
        <Sidebar.Footer>
          <Text variant="caption" tone="muted" className="in-data-[collapsed=true]:hidden">
            Playground · not published
          </Text>
        </Sidebar.Footer>
      </Sidebar.Root>

      <Dashboard.Inset>
        <Dashboard.Header>
          <Sidebar.Trigger />
          <Breadcrumb.Root className="min-w-0">
            <Breadcrumb.List>
              <Breadcrumb.Item>
                {current && current.href !== "/" ? (
                  <Breadcrumb.Link asChild>
                    <Link href="/">Playground</Link>
                  </Breadcrumb.Link>
                ) : (
                  <Breadcrumb.Page>Playground</Breadcrumb.Page>
                )}
              </Breadcrumb.Item>
              {current && current.href !== "/" && (
                <>
                  <Breadcrumb.Separator className="max-sm:hidden" />
                  <Breadcrumb.Item className="max-sm:hidden">{current.group}</Breadcrumb.Item>
                  <Breadcrumb.Separator />
                  <Breadcrumb.Item>
                    <Breadcrumb.Page>{current.label}</Breadcrumb.Page>
                  </Breadcrumb.Item>
                </>
              )}
            </Breadcrumb.List>
          </Breadcrumb.Root>
          <HStack gap="xs" className="ms-auto">
            <Button variant="ghost" size="sm" onClick={() => setDir(dir === "ltr" ? "rtl" : "ltr")}>
              {dir === "ltr" ? "RTL" : "LTR"}
            </Button>
            <ThemeToggle />
          </HStack>
        </Dashboard.Header>
        <Dashboard.Main>{children}</Dashboard.Main>
      </Dashboard.Inset>
    </Dashboard.Root>
  );
}
