"use client";

import { Button, HStack, toast } from "@foundry-kit/ui";
import { Demo, Page, PageTitle } from "@/components/demo";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

export default function ToastPage() {
  return (
    <Page>
      <PageTitle
        title="Toast"
        description="Place <Toaster /> once inside FoundryProvider; call toast() from client code. Follows theme and RTL."
      />
      <Demo title="Types">
        <HStack wrap gap="sm">
          <Button variant="outline" onClick={() => toast("Order saved")}>
            Default
          </Button>
          <Button variant="outline" onClick={() => toast.success("Payment received", { description: "Order #1042" })}>
            Success
          </Button>
          <Button variant="outline" onClick={() => toast.warning("Low stock on 3 products")}>
            Warning
          </Button>
          <Button variant="outline" onClick={() => toast.error("Courier sync failed")}>
            Error
          </Button>
          <Button variant="outline" onClick={() => toast.info("New: bulk packing slips")}>
            Info
          </Button>
        </HStack>
      </Demo>
      <Demo title="Action and promise">
        <HStack wrap gap="sm">
          <Button
            variant="outline"
            onClick={() => toast("Order archived", { action: { label: "Undo", onClick: () => toast("Restored") } })}
          >
            With action
          </Button>
          <Button
            variant="outline"
            onClick={() =>
              toast.promise(wait(1500), {
                loading: "Syncing with courier…",
                success: "Tracking updated",
                error: "Sync failed",
              })
            }
          >
            Promise
          </Button>
        </HStack>
      </Demo>
    </Page>
  );
}
