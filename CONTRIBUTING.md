# Contributing to Hemalink

Hemalink is a proprietary project (see [LICENSE](./LICENSE)). External contributions are accepted only from authorized collaborators or with prior written agreement from the maintainer.

## Workflow for Authorized Collaborators

1. Create a focused branch from `main`:
   ```bash
   git checkout -b feat/your-feature-name
   ```
2. Keep commits concise and follow Conventional Commits (`feat:`, `fix:`, `docs:`, `refactor:`, `chore:`).
3. Ensure TypeScript compiles and the production build passes before opening a pull request:
   ```bash
   npm run build
   ```
4. Never commit `.env` files, API secrets, database dumps, or temporary Office lock files.
5. Open a Pull Request describing the problem solved, changes made, and verification steps.
