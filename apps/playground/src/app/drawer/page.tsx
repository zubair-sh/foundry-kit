import { Button, Drawer, Field, HStack, Input, type DrawerSide } from "@foundry-kit/ui";
import { Demo, Page, PageTitle } from "@/components/demo";

const sides: DrawerSide[] = ["start", "end", "top", "bottom"];

export default function DrawerPage() {
  return (
    <Page>
      <PageTitle title="Drawer" description="start and end follow text direction: switch to RTL and they swap edges." />
      <Demo title="Sides">
        <HStack wrap gap="sm">
          {sides.map((side) => (
            <Drawer.Root key={side}>
              <Drawer.Trigger asChild>
                <Button variant="outline">Open {side}</Button>
              </Drawer.Trigger>
              <Drawer.Content side={side}>
                <Drawer.Header>
                  <Drawer.Title>Edit profile</Drawer.Title>
                  <Drawer.Description>Slides in from the {side} edge.</Drawer.Description>
                </Drawer.Header>
                <Drawer.Body>
                  <Field id={`drawer-name-${side}`} label="Full name">
                    <Input id={`drawer-name-${side}`} defaultValue="Ayesha Khan" />
                  </Field>
                </Drawer.Body>
                <Drawer.Footer>
                  <Button>Save</Button>
                  <Drawer.Close asChild>
                    <Button variant="outline">Cancel</Button>
                  </Drawer.Close>
                </Drawer.Footer>
              </Drawer.Content>
            </Drawer.Root>
          ))}
        </HStack>
      </Demo>
    </Page>
  );
}
