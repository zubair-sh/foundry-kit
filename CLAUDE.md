# foundry-kit

Follow the rules in [CONTRIBUTING.md](CONTRIBUTING.md), especially:

- Compound components (parts sharing context) are namespaces with an explicit `Root`: `Drawer.Root`, `Drawer.Content`. Parts are written with flat names, exported from `packages/ui/src/client.ts`, and assembled into the namespace object in `packages/ui/src/index.ts`, never in the client bundle, so they work in Server Components.
- No hard-coded user-facing text, logical (RTL-safe) utilities, theme tokens only, literal Tailwind class names.
- Run `make check` before finishing; add a changeset for published package changes.
