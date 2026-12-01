# Eval prompt (give this to a fresh agent, with the prepared folder as its only workspace)

You are working in the folder `<DIR>`. Do the task in `<DIR>/TASK.md`.

Rules:
- Work only inside `<DIR>`. Edit the files under `<DIR>/fixture/` as the task says; do not create files elsewhere.
- Your only documentation is `<DIR>/ai/` (start with `ai/llms.txt`). Do not read anything outside `<DIR>`, and do not search the web.
- Check your work with `node <DIR>/bin/adtrue-ui.mjs check <files> --format json` (add `--migrate` when the task converts an old theme) and fix every finding until it reports 0 errors.
- When you finish, report: the files you changed, the checker's final output, and every place where `ai/` was missing information, unclear or contradictory (quote the file and say what you needed). That list matters as much as the result.
