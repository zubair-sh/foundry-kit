import { Button, HStack } from "@foundry-kit/ui";
import { Demo, Page, PageTitle } from "@/components/demo";

const variants = ["default", "secondary", "outline", "ghost", "destructive", "link"] as const;

export default function ButtonPage() {
  return (
    <Page>
      <PageTitle title="Button" />
      <Demo title="Variants">
        <HStack wrap gap="sm">
          {variants.map((v) => (
            <Button key={v} variant={v}>
              {v}
            </Button>
          ))}
        </HStack>
      </Demo>
      <Demo title="Sizes, disabled, asChild">
        <HStack wrap gap="sm">
          <Button size="sm">Small</Button>
          <Button>Default</Button>
          <Button size="lg">Large</Button>
          <Button disabled>Disabled</Button>
          <Button asChild variant="outline">
            <a href="#">As link</a>
          </Button>
        </HStack>
      </Demo>
    </Page>
  );
}
