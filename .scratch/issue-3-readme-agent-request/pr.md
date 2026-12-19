## Add "how to hand a request to the agent" to the README

Closes #3

Adds one short paragraph to the "Working with Claude" section of `README.md`: open an issue with the Feature, Bug or Chore form, then add the `claude` label. It points to `docs/afk.md` for the full steps.

### Explained simply
The README now tells a visitor how to ask the agent for work.

### Checks
- `npm run build`: see result in the issue comment
- Browser tests (`/test-e2e`): not run on GitHub; needs the owner (no site pages changed)
