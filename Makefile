.PHONY: help i dev build typecheck lint test format check changeset clean

help: ## Show available commands
	@grep -E '^[a-z-]+:.*## ' $(MAKEFILE_LIST) | awk -F':.*## ' '{printf "  make %-10s %s\n", $$1, $$2}'

i: ## Install dependencies
	pnpm install

dev: ## Watch packages and run the playground on :3000
	pnpm dev

build: ## Build all packages and the playground
	pnpm build

typecheck: ## Type-check everything
	pnpm typecheck

lint: ## Lint everything (make lint FIX=1 to auto-fix)
	pnpm $(if $(FIX),lint:fix,lint)

test: ## Run the tests
	pnpm test

format: ## Format all files with Prettier
	pnpm format

check: ## Run everything CI runs: format check, lint, typecheck, test, build
	pnpm format:check
	pnpm lint
	pnpm typecheck
	pnpm test
	pnpm build

changeset: ## Describe a change for the next release
	pnpm changeset

clean: ## Remove build output and node_modules
	rm -rf node_modules apps/*/node_modules apps/*/.next packages/*/node_modules packages/*/dist .turbo
