# AGENTS.md

## Project Context

This is a Base44 app repository. Treat it as user-owned application code, keep changes focused on the user's request, and preserve existing project conventions.

Start with `README.md` for local setup, environment variables, and publish workflow.

## Base44 References

- CLI overview: https://docs.base44.com/developers/references/cli/get-started/overview.md
- Agent skills: https://docs.base44.com/developers/backend/overview/skills.md

If your agent supports Agent Skills, install or update Base44 skills before Base44-specific work:

```bash
npx skills add base44/skills
```

## Key Files

- `src/`: frontend application source.
- `src/api/base44Client.js`: frontend Base44 SDK client.
- `vite.config.js`: Vite config and Base44 Vite plugin setup.
- `.env.local`: local-only environment values; never commit secrets.

## Working Notes

- Use `base44 dev` as the default local development command when you need the local Base44 backend. It can run the backend and frontend together.
- When docs or code mention the frontend being started automatically, that usually means the Base44 project config includes `site.serveCommand`, for example `"serveCommand": "npm run dev"` in `base44/config.jsonc`.
- Use `npm run dev` only for frontend-only work against the hosted Base44 backend.
- Prefer the existing Base44 CLI workflow over adding new npm scripts for Base44-specific tasks.
- Reuse the existing SDK client and Vite plugin patterns before adding new Base44 integration paths.
- Run the relevant checks from `package.json` before finishing code changes.

## AI Lessons Learned (Avoid Repeated Errors)
1. **Never Escape Backticks (`\``) or Dollar Signs (`\$`) inside `write_to_file` or `replace_file_content` unless literally intended:** The tool automatically handles JSON string escaping. If I manually type `\\\` before a backtick in the tool's ReplacementContent payload, it will insert a literal backslash into the target file, breaking JavaScript syntax.
2. **Double check Replacement bounds:** When targeting multiple lines with same content (like duplicate inputs), always ensure the context window targets the exact redundant block and double check after replacement.
3. **Data Loss Prevention:** Always back up in-memory objects to a `.json` file (`db.json`) before restarting any node server to avoid wiping out user data.
