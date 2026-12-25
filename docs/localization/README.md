# Add a language to Turret

Install the five files in [English setup](../en/setup.md) for an English-only app. Add [Ja.gs](../../Ja.gs) for Japanese, or use its structure for one other language. Only one file can define `turretLanguagePack_()`. The file name is for your convenience. Keep all five core files unchanged.

The [AI translation guide](ai-language-pack.md) includes sample rows, a glossary, prompts, checks for a partial or full pack and steps to restore a working version.

## Try a small French pack

Start with a blank private spreadsheet and the five files in [English setup](../en/setup.md). Use fictional data and leave automation off. Create a script named `Fr` in the same Apps Script project. If you have a Japanese pack, save a copy and remove it first. Paste this unofficial example as the entire contents of `Fr.gs`.

```js
function turretLanguagePack_() {
  return {
    "language": "fr",
    "label": "Français",
    "messages": {
      "common.grading": "Évaluation",
      "common.gradingLink": "Évaluation"
    }
  };
}
```

Save, redeploy the existing web app as a new version with access limited to yourself, and reopen it. Choose Français with the globe. In Settings, the Grading link should read “Évaluation”. Missing entries such as `common.refresh` still use English.

To revert, remove `Fr.gs`, optionally restore `Ja.gs`, and redeploy again. If you use clasp, prepare a separate deployment directory. For English, include only the five core files. For French, include the sixth file and change the deployment allowlist in `.claspignore` from `!Ja.gs` to `!Fr.gs`. Keep tools, indexes and credentials out of Apps Script.

## Build the dictionary

[The message index](messages.jsonl) joins English entries from `MESSAGE_ROWS_` in [Code.gs](../../Code.gs) with Japanese entries from [Ja.gs](../../Ja.gs) by stable ID. Each UTF-8 line is a JSON object. Edit your own pack to change the app. Regenerating the index overwrites local edits to it.

Use only rows with `"translatable":true`. Rows marked `false` keep fixed sheet names, headers, stored statuses, internal values, template tokens, retired controls and documentation available for comparison. Check the ID even when two English strings match. For example, translate `sheet.menu.templatesLink` for the menu and leave `sheet.templates` out of the pack so the tab name stays literal. CSV labels such as `sheet.email` can be translated independently of the physical header.

1. Pick a two- or three-letter lowercase language code other than `en`. Use a nonempty display label in the target language. Use `fr` for a browser locale such as `fr-FR`.
2. Use unique IDs as keys in `messages`. Supply at least one translation. Each value must be a nonempty plain-text string. An unknown ID, invalid value or mismatched placeholder disables the whole pack. Syntax errors in scripts can prevent startup.
3. Work in batches by `scope`. Use `hint` and `references` to find context. A computed key may have no literal reference. Compare releases by ID and check changes to the English source even if the ID stays the same.
4. Preserve the spelling, case and number of occurrences of each placeholder, including braces. The `variables` list contains distinct names only. For example, keep `{name}` in `sheet.greeting` and `{count}` in `notification.ungraded`. Leave template tokens intact. Preserve leading and trailing spaces and line breaks. Check how fragments join.
5. Some English entries have `by` and `forms`. English uses `one` for 1 and `other` for other counts. The order of counts matters for combinations such as `other_one`. Optional packs accept one string per ID. Use wording that works for every count, test 0, 1 and several, or omit the ID to retain English plural forms.

## Check the result

- Test menus, dialogs, recovery instructions, grading and both template editors on a computer. Check the saved display language and teacher notifications. Removing the pack should temporarily restore English.
- Test **Manage → Update sheet notes** separately. The shared language controls header notes, new form defaults and newly prepared greetings. Preserve custom notes, existing questions, saved feedback, and prepared posts. Review [posting and recovery](../en/returns.md) before testing. Use previews only.
- Leave tab names, physical headers, status values, IDs, settings JSON and user content unchanged. Follow the [glossary](ai-language-pack.md) for literal English names and match instructions to the translated recovery buttons.
- Before loading a custom pack, [check the raw JSON](ai-language-pack.md) against your selected source rows. For a full translation, run `node tools/export-localization.mjs --check-pack docs/localization/messages.jsonl pack-work/messages.json` from the release root with Node.js 22 or later. For a partial pack, substitute a JSONL file containing just the intended source rows. A pass checks structure, IDs and placeholders. Review wording, spacing and character encoding separately.

## Maintain the English and Japanese sources

Regenerate and audit the full bilingual index from the repository root. These checks cover both values of `translatable`. They do not approve translations in a custom pack.

```sh
node tools/export-localization.mjs
node tools/export-localization.mjs --check
node tools/check-copy.mjs --strict
node --test
git diff --check
```

Ask independent readers to check wording and actions in context, especially recipients, counts and unconfirmed posts.
