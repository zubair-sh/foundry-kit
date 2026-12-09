import {
  Button,
  Drawer,
  DrawerBody,
  DrawerClose,
  DrawerContent,
  DrawerDescription,
  DrawerFooter,
  DrawerHeader,
  DrawerTitle,
  DrawerTrigger,
  Field,
  HStack,
  Input,
  type DrawerSide,
} from "@foundry-kit/ui";
import { Demo, Page, PageTitle } from "@/components/demo";

const sides: DrawerSide[] = ["start", "end", "top", "bottom"];

export default function DrawerPage() {
  return (
    <Page>
      <PageTitle title="Drawer" description="start and end follow text direction: switch to RTL and they swap edges." />
      <Demo title="Sides">
        <HStack wrap gap="sm">
          {sides.map((side) => (
            <Drawer key={side}>
              <DrawerTrigger asChild>
                <Button variant="outline">Open {side}</Button>
              </DrawerTrigger>
              <DrawerContent side={side}>
                <DrawerHeader>
                  <DrawerTitle>Edit profile</DrawerTitle>
                  <DrawerDescription>Slides in from the {side} edge.</DrawerDescription>
                </DrawerHeader>
                <DrawerBody>
                  <Field id={`drawer-name-${side}`} label="Full name">
                    <Input id={`drawer-name-${side}`} defaultValue="Ayesha Khan" />
                  </Field>
                </DrawerBody>
                <DrawerFooter>
                  <Button>Save</Button>
                  <DrawerClose asChild>
                    <Button variant="outline">Cancel</Button>
                  </DrawerClose>
                </DrawerFooter>
              </DrawerContent>
            </Drawer>
          ))}
        </HStack>
      </Demo>
    </Page>
  );
}
