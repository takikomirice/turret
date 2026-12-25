# Grade responses and create templates

[README](../../README.md) / [Japanese](../scoring.md) / [Feedback](returns.md) / [Grade export](grade-export.md)

Select **Grading** in the web app or **Turret → Open grading** in the spreadsheet. You can also open `/exec?page=scoring` on your deployment. Select the gear icon to change appearance under **Display settings**. With a pack installed, you can also switch languages. Japanese questions and saved comments keep their original wording. **Save all** records scores and comments in the sheet. Posting to students is a separate step, either manual or scheduled.

## Grade a response

1. Choose a response tab and starting row. To begin at the bottom, select **Start at last row**. Select **Load**.
2. Select the gear icon. Choose the name and response columns to display, up to five score columns, up to three comment columns, and a template. Select **Save settings**. These choices control what you see and edit. Use [Settings → Set up columns](returns.md#set-up-your-feedback-message) to decide what counts as graded and what students receive.
3. Enter scores and edit the suggested comments as needed. The checkbox under a score locks that input. Use the up and down arrows to move between students. Select **?** for other keyboard shortcuts.
4. Finish entering text and select **Save all**. Turret also tries to save after about 60 seconds without typing. Before leaving, check each row’s scores, comments, and save status.

**A blank score keeps the previous score. Saving a blank comment erases the previous comment.** If 0 is allowed, it saves as 0. If a score is outside the allowed range, correct it, check the comment, and save that row again.

If a slot accepts only single digits such as `1,2,3`, pressing a digit replaces the current score. You can type or paste normally in unrestricted slots or those allowing two digits, negative values, or decimals. If the rules don’t load, select **Recalculate this comment** or enter a comment yourself.

### Show student names

New forms look up names in **Students** by course ID and email address. For missing names, check for missing, excluded, or duplicate roster entries and refresh the roster. For existing managed tabs, select **Show names automatically** once per tab. This also repairs broken formulas. If Turret stops because of custom formulas or conflicting names, back up those formulas and check the roster before trying again.

## Compare repeat submissions

Turret groups responses with the same email address, class, and class date. It detects the date question on new templates automatically. If you use a different date question from the template, select that column in the grading settings. Choose **Turn off repeat checks** if you don’t use class dates.

1. Select **Save all** first. The comparison shows grades saved in the sheet.
2. Open the comparison for the repeated responses. Check answers, submission times, grades, and feedback status. Check the responses you want to keep and choose **Use selected responses**. You can choose more than one if the class met more than once that day. Other responses stay in the sheet.
3. If you’re unsure, select **Put decision on hold**. **Feedback stays on hold until you choose which responses to use.** Review the choice again if responses change or new ones arrive.

Turret holds feedback for unresolved repeats and responses with an unclear class or class date. Save the scores and comments for the selected responses. With automation on, the next preparation and posting runs handle them. Otherwise, [post feedback manually](returns.md#post-feedback-in-bulk). If you choose a different response after posting feedback, students get another post and the earlier post stays in Classroom. Leave **Turret records** and the order of response rows intact.

## If grades don’t save

Before changing tabs or starting rows, save with your current settings or cancel to keep editing. If drafts remain on another tab, look for the tab name and draft count.

| What you see | What to do |
| --- | --- |
| Draft saved in this browser | The changes haven’t reached the sheet yet. Return to the response tab and select **Save all**. If another task is running, wait for it to finish. |
| The response changed | Select **Load** to reload the sheet and compare any draft with the latest response. Copy any edits you need before selecting **Discard this row’s draft and reload**. Re-enter them on the correct response. Other rows may already have saved. |
| Partially saved grades | Check the scores and comment for that row. If there’s no draft, re-enter your changes. Select **Save all**. If you’re exporting grades, return to Grade export and select **Refresh**. |
| Only the display failed to refresh | Select **Load** and check the values in the sheet. |

Feedback for a partially saved response stays on hold until you save it again. If another task blocks autosave, Turret retries after one second and then three seconds while your input stays unchanged. If only the confirmation was lost, check the sheet and save the same input again. If you can’t confirm a change to grading settings, copy your drafts and reopen the page to check the settings. To undo a grading settings import, open the gear menu and choose **Export or import grading settings → Restore pre-import settings**.

Feedback and exports can’t use changes that exist only in your browser. They may still use earlier grades saved in the sheet.

## Create grading templates

Open **Grading templates** in Grading, **Turret → Create grading templates** in the spreadsheet, or `/exec?page=templates` on your deployment. The editor uses the language and appearance you chose in the management or grading screen.

### Try the biology example

1. Download the [biology template pack](../../samples/template-pack-bio-basic.en.json) as a JSON file. Save any template edits before importing.
2. In **Grading**, select the gear icon, choose **Import template pack**, and open the JSON file. Review the summary, then confirm. This adds one template. If you already have a template with that name, the import stops.
3. Open **Grading templates**. If the editor was already open, choose **More actions → Reload from sheet**. Choose **Biology short answer**, then open **Try scores**. Enter one score in each of the first three slots and leave the last two blank. Select **Try** to preview a comment without saving a grade or posting it.

The first three slots score scientific accuracy, terminology, and evidence on a scale of 1 to 3. Try `3, 2, 2` for a comment that includes the total of 7 points. Change the last score to `1` to see a suggestion about using evidence. To use this template in class, select it under **Grading template** in the grading settings and choose **Save settings**.

### Write your own rules

Choose **New** or **Duplicate**. Select the pencil to rename the template, then the check mark to confirm. Select **Help** for instructions and a sample AI prompt. The three-dot **More actions** menu includes **Reload from sheet**, **Open spreadsheet**, and **Delete**.

**Save to sheet** applies your template changes, including copies, name changes, row order and deletions. Save before reloading. **Save all** in Grading saves grades separately.

- Every condition in a row must match. A number means an exact match, `>=2` means at least two points, and a blank condition accepts any score. You can also use `>1`, `<3`, and `<=2`. Put alternatives on separate rows. A missing score doesn’t match a numeric condition.
- Turret checks rows from top to bottom. For each output, it uses the first nonblank comment from a matching row. `0` counts as text. Put a default comment last with all conditions blank. Use `{slot1}`, `{slot2}`, `{slot3}`, `{slot4}`, and `{slot5}` to insert individual scores. Use `{sum}` for the total.
- Hiding an output in the list of conditions still generates and saves the comment. Clear **Use** to skip a rule. Rename or duplicate templates in the editor to keep score restrictions.

Use the icons on each row to move it up or down, duplicate it, or delete it. **Undo** and **Redo** let you revisit table edits. Paste five condition columns and three output columns, or import an eight-column CSV (up to 5 MB, UTF-8 or Shift_JIS). Select **Review import**, then **Append rows**. Use **Check rules** and **Try scores**, then choose **Save to sheet**. Check the selected template in Grading.

### Migrate older templates and grades

- The **Grading templates** sheet has 13 columns for the name, five conditions, three outputs, three visibility flags, and **Enabled**. Use `1` or a blank for on and `0` for off. Use a version 2 template pack to transfer score restrictions and visibility settings.
- Turret can’t convert older 16- or 17-column tables or version 1 packs automatically. Back up the sheet and settings, rename the old table, open the gear menu in Grading, choose **Prepare template sheet**, and recreate the rules in the new table. Turret keeps the old `_templates` and `_rules` tabs.
- Save any drafts in the old standalone grading app before switching. **Set up sheets** moves records from `_scoring_decisions` and `_scoring_saves` into **Turret records** on response tabs. Turret keeps the old tabs until it verifies all records.
- You can have 100 templates, 500 rules per template, 2,000 rules overall, and 20 allowed values per slot. To check every combination, list allowed scores for every slot. The limit is 50,000 combinations. The number of combinations multiplied by the number of active rules must also be at most 5 million.
