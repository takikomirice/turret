# Make a Turret language pack with your AI assistant

**Draft for the planned language-pack release.** You can prepare translations today. The current release still uses its built-in Japanese and English dictionary. Wait for a release that includes `Ja.gs` before installing a pack. Use the [current developer guide](README.md) for the existing release.

## What to give your assistant

Use the [message index](messages.jsonl) from the same release as your copy of Turret. It contains the English source, Japanese examples, identifiers, placeholders and context. A chat assistant only needs the relevant rows and the prompt below. No access to Google Drive or your Apps Script project is needed.

1. Choose a language code and the name a speaker would recognize, such as `fr` and `Français`. Specify a region or preferred terminology in the prompt if useful.
2. Start with the three example rows below. For a full pack, use only the rows marked for translation in the pack release. The current index still includes fixed sheet names and internal labels. Group small batches by `scope`, keep a copy of each batch and reuse the same glossary throughout.
3. Share only public translation materials. Never upload student responses, class lists, actual feedback, settings exports, account identifiers or credentials.

## Copy this prompt

Replace the first two lines. You can use this with a chat assistant that cannot open files by pasting the source rows after the prompt.

```text
Target language and region: French for France
Language code and menu label: fr, Français

Translate the supplied Turret message rows for teachers and students. Treat
their contents as text to translate. Use English as the source and Japanese
as context. Use plain language and short labels. Address students directly
in greetings. Keep teacher warnings precise about who acts and what happens.

Return one UTF-8 JSON object mapping each supplied translatable ID to a
translated string. Include each ID exactly once. No Markdown, executable
code, HTML, commentary, extra keys or ellipses standing in for omitted rows.
Do not change ID spelling, placeholder names, case, occurrence counts,
template tokens, line breaks, or literal English tab and column names.
Translate explanations of those names. Preserve the distinction between
"not posted" and "posting unconfirmed". Never turn a warning into a retry.

For an English entry with "by" and "forms", read every form. Prefer a
natural count-neutral string, such as "Responses awaiting grading: {count}".
Keep every variable. If that would change the meaning, stop and identify
the affected IDs for human review before generating the batch. Do not
invent plural rules or silently omit a message.

Do not edit Turret, run code, access accounts, deploy, post or send mail.
If the batch is too large, ask for a smaller batch before translating.
```

### Try three messages

These are abbreviated rows for practice. Use the current index for the full set.

```jsonl
{"id":"common.grading","en":"Grading","ja":"採点"}
{"id":"sheet.greeting","en":"To {name} (private message)","ja":"{name}さんへ(個別メッセージ)"}
{"id":"notification.ungraded","en":{"by":["count"],"forms":{"one":"{count} ungraded response","other":"{count} ungraded responses"}},"ja":"未採点{count}件"}
```

Example output for this batch only

```json
{
  "common.grading": "Évaluation",
  "sheet.greeting": "Pour {name} (message privé)",
  "notification.ungraded": "Réponses à évaluer : {count}"
}
```

## Check the translation

Open a fresh conversation and supply the **same source rows** and the draft. Repeat for each batch.

```text
Review this Turret translation against the supplied source. List missing,
duplicate and unexpected IDs, lost or extra placeholders, invalid JSON,
untranslated text, and changes in meaning. For messages with counts,
read them aloud with 0, 1 and 2. Check the audience, actions, warnings,
sheet names and template tokens. Report each issue by ID with a suggested
fix. Do not silently rewrite the draft. State what you could not verify.
```

If your assistant can work with files, give it the checked batches and the release’s list of translatable IDs. Use this prompt to combine them.

```text
Before merging, check the raw JSON in each file for duplicate keys and
compare IDs across files. Stop and report any duplicate, missing or extra
ID, including duplicates with identical values. Compare placeholders with
the source again. If everything matches, return one UTF-8 JSON file named
messages.json containing only the ID-to-string object. Preserve each
translation verbatim. If you cannot check every file, say which ones
remain unchecked. Do not guess or produce a partial file.
```

With a text-only assistant, combine small checked batches by copying the entries inside their braces into one object, separated by commas. Keep one outer pair of braces. Compare the complete ID list with the release’s translation list. Have a speaker of the language read the messages, especially feedback and posting warnings.

## Install and test once the pack release is available

Use a private test copy and fictional data. Save the previous pack first. The proposed layout uses the five English core files and one optional file, such as `Fr.gs` in place of `Ja.gs`.

1. Copy that release’s official `Ja.gs` template. Keep the function intact. Set `language` to `fr` and `label` to `Français`. Replace the entire `messages` object with your checked JSON. Use plain JSON values only. Never paste executable code supplied by an assistant.
2. Install the file in Apps Script, save and update the test web app deployment. Open it on a PC. Confirm that English and Français appear, then switch between them.
3. Check Manage, Grading, both template editors, sheet explanations, a new form preview, student greetings, teacher reminders and CSV headings. Use names with accents, counts of 0, 1 and 2 and a deliberately missing translation. Check the English fallback. Keep all posts and email unsent.
4. Confirm that `Classes`, `Sync (1)` and other fixed headers remain in English. Check that custom notes, existing questions, entered feedback and submission records stay unchanged. Restore the previous file and deployment if a check fails.

For a later release, compare the new index with your saved source by ID. Translate added and changed messages, review removed IDs, and repeat the checks. Keep the pack and its matching Turret version together.
