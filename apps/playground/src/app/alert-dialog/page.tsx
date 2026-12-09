"use client";

import { alertDialog, Button, HStack, Text, toast } from "@foundry-kit/ui";
import { useState } from "react";
import { Demo, Page, PageTitle } from "@/components/demo";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function AlertDialogPage() {
  const [result, setResult] = useState<string>("–");
  const [attempts, setAttempts] = useState(0);

  return (
    <Page>
      <PageTitle
        title="Alert dialog"
        description="SweetAlert-style: call alertDialog(…) from client code and await the answer. Place <AlertDialogHost /> once inside FoundryProvider."
      />

      <Demo title="Alerts">
        <HStack wrap gap="sm">
          <Button
            variant="outline"
            onClick={() => alertDialog.success("Order saved", { description: "Order #1042 is ready to pack." })}
          >
            Success
          </Button>
          <Button
            variant="outline"
            onClick={() => alertDialog.error("Payment failed", { description: "The card was declined." })}
          >
            Error
          </Button>
          <Button
            variant="outline"
            onClick={() => alertDialog.warning("Low stock", { description: "3 products have fewer than 5 units." })}
          >
            Warning
          </Button>
          <Button
            variant="outline"
            onClick={() => alertDialog.info("New feature", { description: "Print packing slips in bulk." })}
          >
            Info
          </Button>
        </HStack>
      </Demo>

      <Demo title="Confirm (awaits the answer)">
        <HStack wrap gap="sm" align="center">
          <Button
            variant="outline"
            onClick={async () => {
              const ok = await alertDialog.confirm({ title: "Mark order as shipped?", confirmLabel: "Mark shipped" });
              setResult(ok ? "confirmed" : "cancelled");
            }}
          >
            Confirm
          </Button>
          <Button
            variant="destructive"
            onClick={async () => {
              const ok = await alertDialog.confirm({
                tone: "warning",
                title: "Delete order #1042?",
                description: "This can't be undone.",
                confirmLabel: "Delete",
                destructive: true,
              });
              setResult(ok ? "deleted" : "kept");
            }}
          >
            Destructive confirm
          </Button>
          <Text variant="small" tone="muted">
            Result: {result}
          </Text>
        </HStack>
      </Demo>

      <Demo title="Async confirm: spinner while working; errors keep it open">
        <HStack wrap gap="sm">
          <Button
            variant="outline"
            onClick={async () => {
              const ok = await alertDialog.confirm({
                title: "Sync with courier?",
                description: "Updates tracking numbers for 24 orders.",
                confirmLabel: "Sync now",
                onConfirm: () => wait(1500),
              });
              if (ok) toast.success("Tracking updated");
            }}
          >
            Async success
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              alertDialog.confirm({
                title: "Retry failed payment?",
                confirmLabel: "Retry",
                onConfirm: async () => {
                  await wait(1000);
                  setAttempts((n) => n + 1);
                  throw new Error("Card declined again. Try another card or cancel.");
                },
              })
            }
          >
            Async error
          </Button>
          <Button
            variant="outline"
            onClick={async () => {
              await alertDialog.info("First");
              await alertDialog.success("Second, after the first closes");
            }}
          >
            Queue two
          </Button>
        </HStack>
        {attempts > 0 && (
          <Text variant="caption" tone="muted" className="mt-2">
            Failed attempts: {attempts}
          </Text>
        )}
      </Demo>
    </Page>
  );
}
