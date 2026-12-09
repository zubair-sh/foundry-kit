import { AlertDialogHost, FoundryProvider, Toaster } from "@foundry-kit/ui";
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { FormMessages } from "@/components/form-messages";
import { Shell } from "@/components/shell";
import "./globals.css";

export const metadata: Metadata = {
  title: "foundry-kit playground",
  description: "Preview foundry-kit components in light, dark and RTL.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body>
        <FoundryProvider>
          <FormMessages>
            <Shell>{children}</Shell>
          </FormMessages>
          <Toaster />
          <AlertDialogHost />
        </FoundryProvider>
      </body>
    </html>
  );
}
