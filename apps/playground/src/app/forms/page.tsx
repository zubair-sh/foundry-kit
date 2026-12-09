import {
  Checkbox,
  DateInput,
  DateTimeInput,
  Field,
  FileInput,
  Grid,
  Input,
  NumberInput,
  PasswordInput,
  PhoneInput,
  RadioGroup,
  Select,
  Stack,
  Switch,
  Textarea,
  TimeInput,
  type Option,
} from "@foundry-kit/ui";
import { AtSign, Search } from "lucide-react";
import { Demo, Page, PageTitle } from "@/components/demo";
import { FormDataDemo } from "@/components/form-data-demo";

const couriers: Option[] = [
  { value: "tcs", label: "TCS" },
  { value: "leopards", label: "Leopards" },
  { value: "mp", label: "M&P", disabled: true },
];

const paymentMethods: Option[] = [
  { value: "cod", label: "Cash on delivery" },
  { value: "card", label: "Card", description: "Visa or Mastercard." },
  { value: "wallet", label: "JazzCash / Easypaisa", disabled: true },
];

const channels: Option[] = [
  { value: "sms", label: "SMS" },
  { value: "email", label: "Email" },
  { value: "whatsapp", label: "WhatsApp", description: "Order updates only." },
];

export default function FormsPage() {
  return (
    <Page>
      <PageTitle
        title="Forms"
        description="Every field type. Give a control label, hint or error directly; or wrap custom layouts in Field. Either way the id, aria-describedby, aria-invalid, required and disabled are wired automatically."
      />

      <Demo title="One component: Field with type">
        <Grid columns={{ base: 1, md: 2 }} gap="lg">
          <Field type="text" name="customer" label="Customer" placeholder="Ayesha Khan" required />
          <Field type="email" name="email" label="Email" hint="Receipts go here." />
          <Field type="tel" name="phone" label="Phone" placeholder="3001234567" />
          <Field type="number" name="qty" label="Quantity" min={1} defaultValue={1} />
          <Field type="date" name="deliverOn" label="Deliver on" min="2026-12-10" />
          <Field type="select" name="courier" label="Courier" placeholder="Choose a courier" options={couriers} />
          <Field type="radio" name="payment" label="Payment" options={paymentMethods} defaultValue="cod" />
          <Field
            type="checkbox"
            name="channels"
            label="Notify me by"
            hint="Pick any."
            options={channels}
            defaultValue={["sms"]}
          />
          <Field type="switch" name="giftWrap" label="Gift wrap" description="Rs 150 extra." />
          <Field type="file" name="receipt" label="Receipt" accept="image/*,application/pdf" />
          <Field type="textarea" name="notes" label="Notes" fieldClassName="md:col-span-2" />
        </Grid>
      </Demo>

      <Demo title="Text, email, phone, number, password">
        <Grid columns={{ base: 1, md: 2 }} gap="lg">
          <Input
            label="Full name"
            hint="As it appears on your ID."
            required
            name="name"
            autoComplete="name"
            placeholder="Ayesha Khan"
          />
          <Input
            label="Email"
            error="Enter a valid email address."
            type="email"
            defaultValue="not-an-email"
            start={<AtSign />}
          />
          <PhoneInput label="Phone" hint="Always left-to-right, even in Urdu." name="phone" placeholder="300 1234567" />
          <NumberInput label="Quantity" name="qty" defaultValue={1} min={0} max={99} />
          <NumberInput label="Price" name="price" step={50} min={0} start="Rs" hideStepper placeholder="0" />
          <PasswordInput label="Password" name="password" autoComplete="new-password" />
          <Input label="Search" type="search" placeholder="Orders, customers…" start={<Search />} />
          <Input label="Disabled" disabled defaultValue="Read only" />
        </Grid>
      </Demo>

      <Demo title="Date and time (native pickers, ISO values)">
        <Grid columns={{ base: 1, md: 3 }} gap="lg">
          <DateInput label="Delivery date" name="date" min="2026-12-10" />
          <TimeInput label="Pickup time" name="time" />
          <DateTimeInput label="Scheduled for" name="datetime" />
        </Grid>
      </Demo>

      <Demo title="Textarea">
        <Grid columns={{ base: 1, md: 2 }} gap="lg">
          <Textarea label="Notes" placeholder="Leave at the gate…" />
          <Textarea label="Auto-resize" hint="Grows as you type." autoResize placeholder="Type several lines…" />
        </Grid>
      </Demo>

      <Demo title="Select">
        <Grid columns={{ base: 1, md: 2 }} gap="lg">
          <Select.Root label="City" name="city">
            <Select.Trigger>
              <Select.Value placeholder="Choose a city" />
            </Select.Trigger>
            <Select.Content>
              <Select.Group>
                <Select.Label>Punjab</Select.Label>
                <Select.Item value="lahore">Lahore</Select.Item>
                <Select.Item value="faisalabad">Faisalabad</Select.Item>
              </Select.Group>
              <Select.Separator />
              <Select.Group>
                <Select.Label>Sindh</Select.Label>
                <Select.Item value="karachi">Karachi</Select.Item>
                <Select.Item value="hyderabad" disabled>
                  Hyderabad (unavailable)
                </Select.Item>
              </Select.Group>
            </Select.Content>
          </Select.Root>
          <Select.Root
            label="Courier (from options)"
            error="Choose a courier."
            placeholder="Choose a courier"
            options={couriers}
          />
        </Grid>
      </Demo>

      <Demo title="Checkbox, radio group, switch">
        <Grid columns={{ base: 1, md: 3 }} gap="lg">
          <Stack gap="sm">
            <Checkbox label="Send order updates by SMS" defaultChecked />
            <Checkbox label="Gift wrap" description="Rs 150 extra." />
            <Checkbox label="Select all (indeterminate)" checked="indeterminate" />
            <Checkbox label="Disabled" disabled />
          </Stack>
          <RadioGroup.Root label="Payment method" options={paymentMethods} defaultValue="cod" />
          <Stack gap="sm">
            <Switch label="Auto-confirm orders" defaultChecked />
            <Switch label="Low-stock alerts" description="Email when under 5 units." />
            <Switch label="Disabled" disabled />
          </Stack>
        </Grid>
      </Demo>

      <Demo title="File: single and multiple">
        <Grid columns={{ base: 1, md: 2 }} gap="lg">
          <FileInput
            label="Invoice (PDF)"
            hint="One PDF, up to 5 MB."
            accept=".pdf,application/pdf"
            maxSize={5 * 1024 * 1024}
          />
          <FileInput
            label="Product photos"
            hint="Up to 3 images, 2 MB each."
            multiple
            accept="image/*"
            maxSize={2 * 1024 * 1024}
            maxFiles={3}
          />
        </Grid>
      </Demo>

      <Demo title="Real form submission (FormData, files included)">
        <FormDataDemo>
          <Grid columns={{ base: 1, md: 2 }} gap="lg">
            <Input label="Customer" required name="customer" defaultValue="Ayesha Khan" />
            <PhoneInput label="Phone" name="phone" defaultValue="3001234567" />
            <NumberInput label="Items" name="items" defaultValue={2} min={1} />
            <DateInput label="Deliver on" name="deliverOn" defaultValue="2026-12-12" />
            <Select.Root label="City" name="city" defaultValue="lahore">
              <Select.Trigger>
                <Select.Value />
              </Select.Trigger>
              <Select.Content>
                <Select.Item value="lahore">Lahore</Select.Item>
                <Select.Item value="karachi">Karachi</Select.Item>
              </Select.Content>
            </Select.Root>
            <RadioGroup.Root label="Payment" name="payment" defaultValue="cod">
              <RadioGroup.Item value="cod" label="Cash on delivery" />
              <RadioGroup.Item value="card" label="Card" />
            </RadioGroup.Root>
            <Stack gap="sm">
              <Checkbox name="giftWrap" label="Gift wrap" />
              <Switch name="notify" label="Notify customer" defaultChecked />
            </Stack>
            <FileInput label="Attachments" name="attachments" multiple />
          </Grid>
        </FormDataDemo>
      </Demo>
    </Page>
  );
}
