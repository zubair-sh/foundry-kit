import { Grid } from "@foundry-kit/ui";
import { Demo, Page, PageTitle } from "@/components/demo";
import { OrderForm } from "./order-form";
import { SignupForm } from "./signup-form";

export default function ReactHookFormPage() {
  return (
    <Page>
      <PageTitle
        title="Forms with validation"
        description="@foundry-kit/ui/form: useForm with rule lists per field (validations). Required fields get the asterisk automatically. Submit empty to see the messages."
      />
      <Demo title='useForm({ validations }): rules like ["required", "email"]'>
        <OrderForm />
      </Demo>
      <Grid columns={{ base: 1, lg: 2 }}>
        <Demo title='Sign-up: ["matches", "password"]'>
          <SignupForm />
        </Demo>
      </Grid>
    </Page>
  );
}
