# Design notes

Patterns taken from Mobbin research (patterns only, nothing copied). No screenshots were in `docs/design-refs/` at build time, so the Aave Pro / Family direction comes from the plan's written description.

- **Grouped sidebar + calm table.** A ~240px sidebar with small uppercase group labels ("Workspaces", "Content"), the user pinned at the bottom; the main column is a quiet table with thin row dividers and no zebra striping. ([Expensify](https://mobbin.com/screens/4f214d7c-99aa-406d-b046-8c5a94cd8bcc), [Productboard](https://mobbin.com/screens/a778dd3e-3626-416f-8af8-f7f13269dd24))
- **Toolbar = search + pill filters.** A search input on the left, then filter pills that show the active value inline ("Status · Published"), and a "Sort by" menu on the right. ([Square](https://mobbin.com/screens/71cc23c7-9736-408f-b6f1-2305c37bd9e0), [Dropbox Dash](https://mobbin.com/screens/4f790b91-14a2-4cd5-ba0a-1c653f6c1918))
- **Row anatomy.** A 40px rounded thumbnail and the title on the left; the status as a soft tinted pill; relative time on the right; a trailing `⋯` menu. ([Square](https://mobbin.com/screens/71cc23c7-9736-408f-b6f1-2305c37bd9e0), [Searchable](https://mobbin.com/screens/47ea7de3-5736-4f5e-ab16-27a5e5c7b7c7))
- **Detail as a right sheet over a dimmed list.** A large title, then a compact metadata row (visibility, last updated, ID), with the actions in the sheet header. The list stays in place behind it. ([Intercom](https://mobbin.com/screens/67498dfd-0079-4b66-9cd4-2ce6d41fc87a), [Jasper](https://mobbin.com/screens/d2b21b15-82e4-4114-9150-2ac9484300b0))
- **Label/value field list** for metadata (an icon, a muted label, then the value) instead of a form, until Edit is pressed. ([Productboard](https://mobbin.com/screens/07d18376-73cc-445f-bb8d-17b0ede47579))
- **Workspace switcher** as a compact list with a check on the current one. ([hilos](https://mobbin.com/screens/31c62342-dc6a-4f0c-ba88-55c60028ded9))
- **Empty state.** A small icon tile, a one-line title, one sentence and at most one action, centred in the table area. ([Air](https://mobbin.com/screens/0a409950-0780-438c-946d-c881e026764a))
- **Roles.** Name the role, then what it can do, in plain words; capability over role name. ([incident.io](https://mobbin.com/screens/1956c3a9-5676-47f2-9d02-957e1e7c66f3))
- **Confirmation toast.** Bottom, short, an icon plus a verb in past tense ("Instruction added"). ([Intercom](https://mobbin.com/screens/67498dfd-0079-4b66-9cd4-2ce6d41fc87a), [Square](https://mobbin.com/screens/a002d6c1-b68a-40c3-bbe7-cc86b367cabc))
