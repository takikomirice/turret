# Add a language to Turret

Install the five files in [English setup](../en/setup.md) for an English-only app. Add [Ja.gs](../../Ja.gs) for Japanese, or use its structure for one other language. Only one file can define `turretLanguagePack_()`. The file name is for your convenience. Keep all five core files unchanged.

## Try a small French pack

Create a script named `Fr` in the same Apps Script project. If you have a Japanese pack, save a copy and remove it first. Paste this example as the entire contents of `Fr.gs`.

```js
function turretLanguagePack_() {
  return {
    language: 'fr',
    label: 'Français',
    messages: {'common.grading': 'Évaluation'}
  };
}
```

Save, redeploy the existing web app as a new version with access limited to yourself, and reopen it. Choose Français with the globe. The grading label should read “Évaluation”. Missing entries still use English. This partial example is for testing with fictional data. Check the wording before using shared notes or preparing student messages.

To revert, remove `Fr.gs`, optionally restore `Ja.gs`, and redeploy again. If you use clasp, prepare a separate deployment directory. For English, include only the five core files. For French, include the sixth file and change the deployment allowlist in `.claspignore` from `!Ja.gs` to `!Fr.gs`. Keep tools, indexes and credentials out of Apps Script.

## Build the dictionary

[The message index](messages.jsonl) joins English entries from `MESSAGE_ROWS_` in [Code.gs](../../Code.gs) with Japanese entries from [Ja.gs](../../Ja.gs) by stable ID. Each UTF-8 line is a JSON object. Edit your own pack to change the app. Regenerating the index overwrites local edits to it.

1. Pick a two- or three-letter lowercase language code other than `en`. Use a nonempty display label in the target language. Use `fr` for a browser locale such as `fr-FR`.
2. Use unique IDs as keys in `messages`. Supply at least one translation. Each value must be a nonempty plain-text string. An unknown ID, invalid value or mismatched placeholder can disable the whole pack. Syntax errors in scripts can prevent startup.
3. Work in batches by `scope`. Use `hint` and `references` to find context. A computed key may have no literal reference. Compare releases by ID and check changes to the English source even if the ID stays the same.
4. Preserve the spelling, case and number of occurrences of each placeholder, including braces. The `variables` list contains distinct names only. For example, keep `{name}` in `sheet.greeting` and `{count}` in `notification.ungraded`. Leave template tokens intact.
5. Some English entries have `by` and `forms`. English uses `one` for 1 and `other` for other counts. The order of counts matters for combinations such as `other_one`. Optional packs accept one string per ID. Use wording that works for every count, test 0, 1 and several, or omit the ID to retain English plural forms.

## Check the result

- Test menus, dialogs, recovery instructions, grading and both template editors on a computer. Check the saved display language and teacher notifications. Removing the pack should temporarily restore English.
- Test **Manage → Update sheet notes** separately. The shared language controls header notes, new form defaults and newly prepared greetings. Preserve custom notes, existing questions, saved feedback, and prepared posts. Review [posting and recovery](../en/returns.md) before testing. Use previews only.
- Leave tab names, physical headers, status values, IDs, settings JSON and user content unchanged. Some entries describe these fields. Keep their literal English names in instructions so readers can find them.
- Compare the pack with the full set of English IDs and check duplicate keys before loading it. The bundled exporter and copy checks cover English and Japanese only. For those two sources, regenerate and verify from the repository root with the following commands.

```sh
node tools/export-localization.mjs
node tools/export-localization.mjs --check
node tools/check-copy.mjs --strict
node --test
git diff --check
```

Ask independent readers to check wording and actions in context, especially recipients, counts and unconfirmed posts. The [AI translation guide](ai-language-pack.md) is a draft.
