"use client";

import {
  Button,
  DashboardHeader,
  DashboardInset,
  DashboardLayout,
  DashboardMain,
  HStack,
  Sidebar,
  SidebarContent,
  SidebarFooter,
  SidebarGroup,
  SidebarHeader,
  SidebarNav,
  SidebarNavItem,
  SidebarTrigger,
  Text,
  ThemeToggle,
} from "@foundry-kit/ui";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";
import { pages } from "./pages";

const groups = [...new Set(pages.map((p) => p.group))];

export function Shell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const [dir, setDir] = useState<"ltr" | "rtl">("ltr");

  // dir goes on <html> so portaled content (drawers) flips too.
  useEffect(() => {
    document.documentElement.dir = dir;
  }, [dir]);

  const current = pages.find((p) => p.href === pathname);

  return (
    <DashboardLayout>
      <Sidebar>
        <SidebarHeader>
          <div className="grid size-7 shrink-0 place-items-center rounded-md bg-primary text-sm font-bold text-primary-foreground">
            F
          </div>
          <Text as="span" weight="semibold" truncate className="in-data-[collapsed=true]:hidden">
            foundry-kit
          </Text>
        </SidebarHeader>
        <SidebarContent>
          {groups.map((group) => (
            <SidebarGroup key={group} label={group}>
              <SidebarNav>
                {pages
                  .filter((p) => p.group === group)
                  .map((p) => (
                    <SidebarNavItem key={p.href} asChild label={p.label} icon={p.icon} active={pathname === p.href}>
                      <Link href={p.href} />
                    </SidebarNavItem>
                  ))}
              </SidebarNav>
            </SidebarGroup>
          ))}
        </SidebarContent>
        <SidebarFooter>
          <Text variant="caption" tone="muted" className="in-data-[collapsed=true]:hidden">
            Playground · not published
          </Text>
        </SidebarFooter>
      </Sidebar>

      <DashboardInset>
        <DashboardHeader>
          <SidebarTrigger />
          <Text as="span" variant="small" weight="medium" truncate>
            {current?.label ?? "Playground"}
          </Text>
          <HStack gap="xs" className="ms-auto">
            <Button variant="ghost" size="sm" onClick={() => setDir(dir === "ltr" ? "rtl" : "ltr")}>
              {dir === "ltr" ? "RTL" : "LTR"}
            </Button>
            <ThemeToggle />
          </HStack>
        </DashboardHeader>
        <DashboardMain>{children}</DashboardMain>
      </DashboardInset>
    </DashboardLayout>
  );
}
