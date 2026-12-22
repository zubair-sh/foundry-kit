import { RichTextEditor } from "@foundry-kit/ui/editor";
import { Grid } from "@foundry-kit/ui";
import { Demo, Page, PageTitle } from "@/components/demo";
import { FormDataDemo } from "@/components/form-data-demo";

export default function EditorPage() {
  return (
    <Page>
      <PageTitle
        title="Rich text editor"
        description="@foundry-kit/ui/editor (Tiptap). Reads and writes HTML; works in Field, with React Hook Form, and with plain forms via name."
      />

      <Demo title="With label, hint and placeholder">
        <RichTextEditor
          label="Product description"
          hint="Shown on the product page."
          placeholder="Describe the product…"
          defaultValue="<h2>Cotton kurta</h2><p>Hand-stitched, <strong>breathable</strong> and machine washable.</p><ul><li><p>Sizes S–XL</p></li><li><p>Three colours</p></li></ul>"
        />
      </Demo>

      <Grid columns={{ base: 1, md: 2 }}>
        <Demo title="Fewer tools, error state">
          <RichTextEditor
            label="Delivery note"
            tools={["bold", "italic", "bulletList", "link"]}
            error="Add a note for the courier."
            placeholder="Gate code, landmarks…"
          />
        </Demo>
        <Demo title="Disabled">
          <RichTextEditor label="Terms" disabled defaultValue="<p>These terms can't be edited here.</p>" />
        </Demo>
      </Grid>

      <Demo title="Plain form submission (name)">
        <FormDataDemo>
          <RichTextEditor label="Message" name="message" defaultValue="<p>Hello <em>there</em>!</p>" />
        </FormDataDemo>
      </Demo>
    </Page>
  );
}
