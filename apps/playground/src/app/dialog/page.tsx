import { Button, Dialog, Field, HStack, Input, Stack } from "@foundry-kit/ui";
import { Demo, Page, PageTitle } from "@/components/demo";

const sizes = ["sm", "md", "lg", "xl"] as const;

export default function DialogPage() {
  return (
    <Page>
      <PageTitle
        title="Dialog"
        description="Centered modal on Radix Dialog: focus trap, Escape to close, scrolls when tall."
      />

      <Demo title="Form dialog">
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button>Add customer</Button>
          </Dialog.Trigger>
          <Dialog.Content>
            <Dialog.Header>
              <Dialog.Title>Add customer</Dialog.Title>
              <Dialog.Description>They will receive order updates by SMS.</Dialog.Description>
            </Dialog.Header>
            <Dialog.Body>
              <Stack>
                <Field id="customer-name" label="Full name">
                  <Input id="customer-name" />
                </Field>
                <Field id="customer-phone" label="Phone">
                  <Input id="customer-phone" type="tel" />
                </Field>
              </Stack>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.Close asChild>
                <Button variant="outline">Cancel</Button>
              </Dialog.Close>
              <Button>Save</Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
      </Demo>

      <Demo title="Confirmation">
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button variant="destructive">Cancel order</Button>
          </Dialog.Trigger>
          <Dialog.Content size="sm" showCloseButton={false}>
            <Dialog.Header>
              <Dialog.Title>Cancel order #1042?</Dialog.Title>
              <Dialog.Description>The customer will be notified. This can&apos;t be undone.</Dialog.Description>
            </Dialog.Header>
            <Dialog.Footer>
              <Dialog.Close asChild>
                <Button variant="outline">Keep order</Button>
              </Dialog.Close>
              <Dialog.Close asChild>
                <Button variant="destructive">Cancel order</Button>
              </Dialog.Close>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
      </Demo>

      <Demo title="Click outside does not close (closeOnOutsideClick={false})">
        <Dialog.Root>
          <Dialog.Trigger asChild>
            <Button variant="outline">Edit address</Button>
          </Dialog.Trigger>
          <Dialog.Content closeOnOutsideClick={false}>
            <Dialog.Header>
              <Dialog.Title>Edit address</Dialog.Title>
              <Dialog.Description>
                Clicking the backdrop won&apos;t close this; use Cancel, × or Escape.
              </Dialog.Description>
            </Dialog.Header>
            <Dialog.Body>
              <Field id="address-line" label="Address">
                <Input id="address-line" />
              </Field>
            </Dialog.Body>
            <Dialog.Footer>
              <Dialog.Close asChild>
                <Button variant="outline">Cancel</Button>
              </Dialog.Close>
              <Button>Save</Button>
            </Dialog.Footer>
          </Dialog.Content>
        </Dialog.Root>
      </Demo>

      <Demo title="Sizes and long content (header and footer stay fixed)">
        <HStack wrap gap="sm">
          {sizes.map((size) => (
            <Dialog.Root key={size}>
              <Dialog.Trigger asChild>
                <Button variant="outline">Size {size}</Button>
              </Dialog.Trigger>
              <Dialog.Content size={size}>
                <Dialog.Header>
                  <Dialog.Title>Size {size}</Dialog.Title>
                </Dialog.Header>
                <Dialog.Body>
                  <Stack gap="sm">
                    {Array.from({ length: size === "xl" ? 30 : 3 }, (_, i) => (
                      <p key={i} className="text-sm text-muted-foreground">
                        Paragraph {i + 1}. Long dialogs scroll inside the screen.
                      </p>
                    ))}
                  </Stack>
                </Dialog.Body>
                <Dialog.Footer>
                  <Dialog.Close asChild>
                    <Button>Done</Button>
                  </Dialog.Close>
                </Dialog.Footer>
              </Dialog.Content>
            </Dialog.Root>
          ))}
        </HStack>
      </Demo>
    </Page>
  );
}
