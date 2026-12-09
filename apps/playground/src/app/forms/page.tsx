import { Field, Input, Stack } from "@foundry-kit/ui";
import { Demo, Page, PageTitle } from "@/components/demo";

export default function FormsPage() {
  return (
    <Page>
      <PageTitle
        title="Field & Input"
        description="Field links label, hint and error to its control. All text comes from the app."
      />
      <Demo title="States">
        <Stack className="max-w-sm">
          <Field id="name" label="Full name" hint="As it appears on your ID.">
            <Input id="name" placeholder="Ayesha Khan" />
          </Field>
          <Field id="email" label="Email" error="Enter a valid email address.">
            <Input id="email" type="email" aria-invalid aria-describedby="email-error" defaultValue="not-an-email" />
          </Field>
          <Field id="disabled" label="Disabled">
            <Input id="disabled" disabled defaultValue="Read only" />
          </Field>
        </Stack>
      </Demo>
    </Page>
  );
}
