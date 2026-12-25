# Add a language to Turret

To prepare translations with your own AI assistant, use the [language-pack draft and copyable prompts](ai-language-pack.md). Pack installation is planned for a future release.

Use this guide with a local copy of the repository and a coding assistant. Turret currently supports English and Japanese. Adding a third language requires source changes. The [message index](messages.jsonl) is generated for reading and translation planning. Editing it alone has no effect on the app.

## Give your assistant a task

Replace the language and locale in this example. Start with display text to keep existing classes and student messages intact.

```text
Add French (fr, fr-FR) to Turret's teacher interface. Read docs/localization/README.md
and docs/localization/messages.jsonl. Inspect the source for each affected path.
Before editing, list which parts affect the teacher, stored data and students.
Keep the existing English and Japanese interfaces. Preserve spreadsheet schemas,
saved settings, template tokens, scheduled jobs and all outbound text.
Add an explicit display selector and a safe fallback for unsupported locales.
Show one end-to-end example first, then cover every teacher-facing surface.
Use fictional data and local tests only. Do not deploy, post or send email.
Report missing translations and untested paths. Do not mark your own work reviewed.
```

For a full localization, add this scope explicitly.

```text
Also support new French spreadsheets, teacher notifications and student-facing
defaults. Keep existing books in their original language. Show the compatibility
tests and sample previews before enabling the new spreadsheet choice.
```

## Read in this order

1. Follow the [English setup](../en/setup.md) and [feedback guide](../en/returns.md) to learn which actions save data, schedule work or post to students. Use the [Japanese setup](../setup.md) for comparison.
2. Read [messages.jsonl](messages.jsonl) one line at a time. Filter by `scope` or `id` for small batches. Each UTF-8 JSON object corresponds to one row in `Code.gs` → `MESSAGE_ROWS_`. The order matches the source. Use IDs to join revisions.
3. For each key, read the code in `references` and follow the paths in the tables below. References are literal matches, including recovery codes. They can include unrelated matches or miss computed keys. An empty list does **not** imply unused text. Use `hint` as a search starting point.
4. Check the [audit ledger](../reports/i18n-copy.md) and [source classifications](../../tools/copy-routes.tsv) for Japanese constants outside the dictionary. They include compatibility checks, historical values and internal keys. Search the four source files for `'ja'`, `'en'`, `ja-JP`, `en-US`, `english()`, `data-copy`, `data-cycle` and the language of the content you are changing.

### How Japanese maps to English

| ID | Japanese | English | Where to look |
| --- | --- | --- | --- |
| `common.grading` | 採点 | Grading | Shared navigation |
| `setting.unresolved` | 未解決の返却があるためクリアできません。「管理」で投稿と記録を確認してください。 | You cannot clear unresolved feedback. Check posts and records in Manage. | `runAdminAction` → `adminFailure` |
| `sheet.greeting` | {name}さんへ(個別メッセージ) | To {name} (private message) | `individualPostText_` and the posting preview |
| `notification.ungraded` | 未採点{count}件 | {count} ungraded response / {count} ungraded responses | Teacher reminders |

The `ja` field is a string. The `en` field holds a string or an object with `by` and `forms`. For `notification.repeats`, the counts are ordered as `ungraded`, then `sets`. Seven ungraded responses and one additional set select `other_one`. English uses `one` for numeric 1 and `other` for 0 and all other counts. Use the target language’s rules on both the server and client. Check every combination, including languages that need more categories.

`variables` lists distinct placeholder names. Preserve spelling, case and occurrence counts in each form. Substitute once and escape at the HTML boundary. Preserve braces intended for template authors, including the special token handling in `text_` and client `text`. Keep user content verbatim even if it looks like a placeholder.

## Teacher interface

| Source | What to change and test |
| --- | --- |
| [Code.gs](../../Code.gs) | Keep the first three columns of each dictionary row in order. Add the new values by stable ID. Teach `messages_` and `text_` how to select them. Keep a readable fallback for unknown keys and missing arguments. Check `adminLanguage_`, `sheetMenuLanguage_`, `onOpen` and error handling. |
| [Administration.gs](../../Administration.gs) | Extend `displayPreferences_`, `getDisplayPreferences`, `saveDisplayPreferences`, `appMessagesJson_` and `createAppHtmlOutput_`. Keep per-user preferences in `TURRET_DISPLAY_V1`. Use `appDataScript_` to embed safe JSON. Deliver only shared and relevant section messages. |
| [Setting.html](../../Setting.html) | The shared `turret-display` script also runs in Grading. Check `createPreferences`, browser locale detection, `text`, `paint`, `nextDisplay`, `paintPreferences` and `refreshAdminLanguage`. Replace the two-language toggle with an explicit choice for three languages. Cover tabs, help, dialogs, tooltips, accessible names, structured failures, dates, grade export and CSV confirmation. |
| [Scoring.html](../../Scoring.html) | Update gear settings, `ui`, comparisons, draft recovery, import warnings and both standalone and embedded template editors. Preserve focus, in-progress input and unsaved drafts. Test keyboard controls and input composition. |

The embedded template editor gets `common.*` messages from its parent grading page. The standalone editor receives its own copy. Check both when adding a language, including error messages and template tokens after switching languages.

The globe and the grading gear share one preference. The sheet picker currently follows the initial display language. Limit that picker to supported book languages and explicitly map a display-only locale to a supported default. Decide how teacher reminders should behave before accepting a third preference. `notificationLanguage_` currently reads the saved display language first. For display-only work, keep an existing supported notification language. Verify that changing the display never starts automation or posts feedback.

## New spreadsheets and outbound text

| Boundary | Where Japanese and English differ | Keep stable |
| --- | --- | --- |
| Physical spreadsheet | `Code.gs` → `buildSheetSchema_`, `SHEET_SCHEMAS_`, `sheetSchema_`, `inspectSheetLanguage_`, `initializeSheetSchema_`, `operationSchema_` | `TURRET_SHEET_LANG_` plus spreadsheet ID. Keep old tab names, headers and conflicting or unidentified books intact. Enable the new choice only after every path can read it. |
| Input and output columns | `resolveColumns_`, `scoringResponseColumns_`, `deliveryHeaderMap_`, `templateHeadersMatch_`, `STATUS_CODES_`, `readStatus_`, `writeStatus_` | Preserve numeric zero, empty cells, unknown states and legacy headers. Test status aliases for collisions. Keep row identity, student IDs and machine fields such as `courseId`. |
| Forms and exports | `Administration.gs` → `buildManagedFormUpdate_`, `gradeCsv_`, `gradeCsvName_`. Inspect the matching controls in Setting. | Actual form questions and collected headers, class names, date keys, timezone (JST), CSV encoding, formulas and sort order. Never infer verified email collection from an on/off flag. |
| Comments and messages | `Code.gs` → `scoringTemplateText_`, `buildTemplateLabelMap_`, `individualPostText_`, `postAnnouncementIndividual_`. Compare the [English sample](../../samples/template-pack-bio-basic.en.json) with the [Japanese sample](../../samples/template-pack-bio-basic.json). | Use the book language for the greeting. Preserve the teacher's body, student answers, stored tokens and saved rules. Check preview and payload together. Never translate post IDs, deduplication keys, fingerprints or recovery codes. |
| Notifications | `notificationLanguage_`, `reminderMessage_`, `notificationTime_` and scheduled handlers in Administration | Test with no browser open. Preserve confirmed recipients, suppression on empty days, send history and the distinction between unconfirmed and unposted feedback. |

## Verify and hand off

- Extend [check-copy.mjs](../../tools/check-copy.mjs) and [the exporter](../../tools/export-localization.mjs) for the new locale. The current checks compare Japanese and English only. Test missing IDs, duplicates, variables, plural forms, unsupported locales and untranslated fixed strings. Keep locale-specific checks separate so legitimate user text passes. For example, a reminder uses a fallback label for class names over 60 characters or outside its allowed character set. Preserve that protection when testing other scripts.
- Add fixtures to [locale journeys](../../tests/locale-journeys.test.mjs). Cross every display language with existing and new book languages and both themes. Check system appearance changes, long names, 0/1/many, and safe handling of a lost post acknowledgement. Confirm that toggling languages leaves data, existing automation and outbound messages unchanged. Match an existing post by ID and assert no second post.
- Run the following from the repository root. Regenerate only after checking the source changes. The first command writes the index. The remaining commands check it and run the local tests.

```sh
node tools/export-localization.mjs
node tools/export-localization.mjs --check
node tools/check-copy.mjs --strict
node --test
git diff --check
```

- Ask independent readers to review the rendered text and actions. A changed translation needs a new review tied to its exact content. Do not carry forward stale approvals. Record any outstanding checks separately.
- Translate help, sample data, README and the five user guides. Extend [capture-readme.mjs](../../tools/capture-readme.mjs) for the locale and use fictional desktop examples. Check the result for private data and labels left in another language.
- Keep the Apps Script installation at five files. Only the two GS files, the two HTML files and `appsscript.json` go into Apps Script. All tools and indexes stay local. Verify actual Forms headers, Google menus, browser appearance in the Apps Script frame, timed runs and rollback in an isolated test environment before release.
