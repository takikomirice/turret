# Set up Turret

[README](../../README.md) / [Japanese](../setup.md) / [Updates](#update-turret) / [Recovery](#recover-settings)

One teacher manages Turret on a computer. Use one spreadsheet per Apps Script project and the same account for setup and automation.

## Install the English core and optional Japanese pack

1. Create a blank Google spreadsheet. Open **Extensions → Apps Script**. Copy the contents of these five files into the editor and save them. Name the scripts `Code` and `Administration` and the HTML files `Setting` and `Scoring`. In Project Settings, turn on the option to show the manifest file.

   [Code.gs](../../Code.gs) / [Administration.gs](../../Administration.gs) / [Setting.html](../../Setting.html) / [Scoring.html](../../Scoring.html) / [appsscript.json](../../appsscript.json)

   **For Japanese**, create a script named `Ja` in the same project. Paste the contents of [Ja.gs](../../Ja.gs) and save. This makes six files. Install only one optional pack.

2. Reopen the spreadsheet and choose **Turret → Open settings** to connect it. Review the Google permission request. Once you see the connection message, continue even if the web app hasn’t opened yet.
3. In Apps Script, choose **Deploy → New deployment** and select **Web app**. When you deploy the web app, set “Execute as” to “Me” and “Who has access” to “Only myself.”
4. Open the deployment URL ending in `/exec` once. After that, you can use the spreadsheet menu. Give students only the link to fill out their form.

The manifest sets up the advanced Classroom v1 and Drive v3 services. You don’t need a new Cloud project or the Google Forms API. If Forms needs authorization, run `authorizeFormIntegration` in the editor and review the permissions. If your school blocks authorization, check with your administrator.

### If you see Settings → Prepare sheets before connecting

- **Already using Turret?** Open your existing spreadsheet and choose **Turret → Open settings** first. Keep using that spreadsheet.
- **Starting from a standalone Apps Script project?** Skip step 2 above. In the web app, enter a **Spreadsheet name** (1 to 100 characters). Select **Create spreadsheet**. Check the name, select **I checked the targets and what will change**, then **Create**. Turret sets up the tabs in the new spreadsheet.
- **Reusing settings in a new standalone project?** Enter the name, then select **Reuse settings (JSON)**. Confirm creation of the new spreadsheet first. Choose your file on the [import screen](#transfer-settings-using-json) that opens next. If creation is uncertain, look for the spreadsheet in Drive before trying again.

## Choose your language and appearance

- Turret uses your saved display language if available, then your browser language, then English. With a pack installed, use the globe to switch languages. Reopen the spreadsheet to update its menu.
- The appearance button cycles through **Use system setting** (monitor), **Light** (sun), and **Dark** (moon). The information icon shows your version and the full MIT license.
- In **Grading**, open the gear icon and choose the appearance and any available language under **Display settings** at the top. Changes take effect immediately. The template editor inherits both settings whether you open it separately or within Grading.
- **Language for sheet notes and distribution** starts with the display language used during setup. Changing your display later leaves this shared setting alone. In **Manage**, check the language, change it if needed, then choose **Update sheet notes**. Check the spreadsheet and language before confirming. The choice also applies to new forms and newly prepared greetings. Existing forms and prepared messages stay as they were.
- Turret always uses English headers and seven management tabs called **Classes**, **Students**, **Response mapping**, **Grading templates**, **Feedback posts**, **Errors**, and **System records** (hidden). Hover over **Sync (1)** in **Classes** to read the note. Updates fill blank notes and replace recognized standard notes. Turret reports how many custom or unrecognized notes it kept.
- Class names, questions, responses, comments and feedback stay in their original language. For older Japanese tabs, read [Update Turret](#update-turret) first.

## Work through Settings

Work through **Settings** from the top. In confirmation dialogs, check the affected classes and changes, then select **I checked the targets and what will change** to enable the final button. Start automation only if you want daily posting.

| Step | What to do |
| --- | --- |
| Prepare sheets | In a connected blank spreadsheet, select **Set up sheets**. Turret keeps existing rows. |
| Classes and students | Select **Get or refresh**, then **Open classes**. Enter `1` in **Sync (1)** for each class you want to use. Return to Turret and select **Get or refresh students**. |
| Prepare forms | [Make copies of a template](forms.md#create-class-forms) or [check an existing connection](forms.md#use-an-existing-form). |
| Set up columns | Save the email, name, and grading status columns, the fields for feedback, and any grade conversions. |
| Responses and reminders | Check where responses go. Save your own email address if you want reminders. |
| Message | Preview and save the [feedback message](returns.md#set-up-your-feedback-message). Automation requires this step too. |
| Post materials | [Check classes and times, then post or schedule](forms.md#post-materials-in-classroom). |
| Automation | [Check the saved settings](returns.md#check-before-posting). Start automation only if you want to post feedback daily. |

## Manage rosters and class assignments

- For an older Japanese spreadsheet, check [Update Turret](#update-turret) first. To sort, use the header filters in **Classes** or **Students**. Turret keeps class selections by course ID.
- When you add a class, refresh **Classes**, enter `1` for the new class, and refresh the students. Turret numbers rows in **Students** automatically. It matches course IDs and email addresses to keep student numbers and exclusions.
- If a temporary sorting column remains, go to **Settings → Classes and students**. Select **Get or refresh** for classes or **Get or refresh students** for the roster. Check the last column of the sheet again.
- If a student leaves, enter `1` under **Exclude (1)**. This turns off automatic name lookup and feedback for that student and excludes even their past responses from exports. Clear the cell to include them again. If you only delete the row, a student still enrolled in Classroom will reappear on the next refresh.
- In **Prepare forms**, expand **Check or change classes** if needed. Select **Open Response mapping** to see the **Response mapping** sheet. Choose a class for each source spreadsheet and response tab. Turret fills in `courseId`. Check the course ID when classes have the same name, and verify the class when a student belongs to more than one. Avoid renaming response tabs or sorting or deleting their rows.

## Set up email reminders

**Automation also prepares and posts student feedback daily. Reminders can’t run on their own.**

1. Enter your address in **Settings → Responses and reminders** and select **Save this step**. Use **Add recipient** for additional addresses. Saving an email address alone won’t start reminders.
2. In **Settings → Automation**, select **Send email reminders**. Check the address and schedule. All times use Japan Standard Time (JST). By default, the one-hour windows start at 5 a.m. for preparation, 8 a.m. for posting, and 4 p.m. for reminders. Reminders are off by default.
3. Choose **Start automation** if it’s off or **Update automation** if it’s on. Review the details and confirm. Repeat this after changing the address or resuming after an upgrade. To stop just the reminders, clear the checkbox and update automation.

On days with work to do, you’ll get one email with counts by class and suggested actions, without links. If nothing needs your attention, there’s no reminder. For counts only, clear **Include error types and solutions**. Turret skips unconfirmed addresses. If it can’t confirm that an email went through, it won’t resend that email the same day.

> 10A has 7 ungraded responses and 1 additional set of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses.

Reminders and alerts use the saved display language of the account running automation. They use English if that preference is missing or unavailable. The account running automation can also receive separate alerts about conflicting posting records or repeated failures. These alerts omit student names and feedback messages. Turret sends at most one alert per cause every 24 hours.

## Transfer settings using JSON

Save changes on each screen, then open **Save and export settings** and select **Export JSON**. For management settings and full bundles, you can include the template URL and reminder addresses.

After connecting, **Prepare sheets → Reuse settings (JSON)** opens the same screen. Stop automation before applying management settings or a full bundle. Choose the JSON file and review the detected file type and what will change. Select **Apply reviewed settings**, check the summary, and select **Apply**.

| File | Effect of importing |
| --- | --- |
| Everything (for migration) | Replaces management settings, grading settings, and grading templates. |
| Management settings | Replaces columns, conversions, messages, preferred times, and related settings. Check any template URL or reminder addresses included in the file. |
| Grading settings | Replaces display and input columns and template choices. Choose the response tab in the destination. |
| Grading template pack | Adds templates. If a name already exists or appears twice in the file, Turret adds none of the templates. |

Rosters, responses, grades, posting history, triggers, scheduled form closures, and display preferences stay separate. [Grade export uses its own JSON files](grade-export.md#reuse-export-settings). Match columns to the actual headers in the destination language and reopen Grading. Importing settings doesn’t start automation.

### Start a new term

If you installed Turret from a spreadsheet, choose **Manage → Maintenance → Copy for next term**. Enter the name and destination folder, then select **Review copy**. Check the details and select **Copy**. Turret leaves the original intact. The copy retains only **Classes** and **Students**. The new copy has no connection to the old forms, no reminder addresses, and reminders turned off. Connect the copy, deploy its web app, and set up the sheets. Import the settings JSON created with the copy. Check the roster and forms before starting automation if needed. Use a separate project for a standalone installation.

If setup stops partway through, select **Review copy** and verify that its file ID differs from the original. Check the tab where setup stopped and look for old data. Repeating the same request during setup won’t make another copy or repeat the deletion. Back up any new responses and keep automation off until you’ve checked the copy.

## Update Turret

**Upgrading from Turret 7.1.0** Leave the Japanese tabs and headers in place. After the backups and checks below, update the five core files. For Japanese, add `Ja.gs` from the same release as the sixth file. Redeploy and run [Spreadsheet migration](#spreadsheet-migration) on the original spreadsheet.

- If the roster still has six or seven columns, back up your files and prepare the required sheets in the old version. Check the optional student numbers in column 3, the exclusion flags in column 8, and the roster formulas.
- If the posting sheet's column names and order match the saved settings, migration replaces each custom import label with its response header. For example, a column labeled Result for the response field Score becomes Score. Previous scores and messages stay intact. The old evaluation sheet keeps its import labels.
- Automatic headings in feedback keep their old labels. If you change a source column after migration, check the message before posting. If the posting sheet contains only headers from an earlier configuration, the next preparation updates the columns.
- Migration stops if two fields use the same response column or a response header conflicts with a fixed column such as `Name`. Check the settings and posting history in the old version. A mapping may leave both class name and course ID blank. Check any mapping that references a deleted response tab or lists a class without its course ID.
- Keep old deployments and triggers idle throughout migration. They can recreate old tabs and block resume or restore. Check that custom cell validation allows English status values. If you removed the trigger that repairs the name formula, check names on new rows until you prepare another form.
- For responses marked as prepared or with a posting error, compare the feedback row and the Classroom post in the old version. If the row is missing or the outcome is unclear, postpone the update. Keep the status intact and do not resend.
- If a response was imported into the old evaluation sheet, reconcile its response, evaluation and feedback rows and finish processing it in the old version. After a posting error, reset the feedback row to unposted only if you confirmed there is no post, corrected the recipient and intend to send it. Verify both rows after posting. If the student has left and delivery is impossible, keep the history and postpone migration. Never mark undelivered feedback as posted.
- Registered forms use their registered class even with a blank mapping. When a student has the same email address in several classes, check the class and intended recipients before restarting automation.
- Before upgrading, check the names in the first and last response rows on each tab that fills names automatically. If you see `#REF!`, select that tab in the old grading screen and use the automatic name display control to repair the formula. Check the names again. If a custom formula or a roster mismatch prevents repair, investigate before overwriting any cells.

**Check feedback before replacing files, even with English tabs.** Stop automation. In the old version, review all prepared feedback, unconfirmed posts and errors. Match each recipient, message and post ID with Classroom. Send only correct feedback you have confirmed was never posted. Do not resend anything with an unknown outcome. Postpone the update until you have finished all prepared feedback and resolved every outstanding issue.

**If you find old rows after updating**, keep automation and posting off. Turret holds rows whose original greetings it cannot verify. Preserve the rows, notes and history. Follow the [feedback checks](returns.md#check-feedback-before-and-after-an-update). Restore the old version only if the original spreadsheet and settings still match that version. If migration has started, first follow [Resume or restore](#resume-or-restore).

1. Keep a copy of grading drafts and save them in the old version. Go to **Settings → Automation** and stop automation. Before migration, pause edits and resolve follow-up runs, scheduled materials and form opening or closing times. Have every account that created triggers for this project record and remove them. Your trigger list cannot show other creators’ triggers.
2. **Before replacing any files**, manually back up the old scripts, HTML files and manifest (`appsscript.json`). Check that you can read them back. Back up the settings JSON, script properties and posting records privately. Record form connections. Update the five core files and any pack from the same release. Leave out the old `Automation.gs` and `SettingsDialog`.
3. Whenever you add or remove `Ja.gs`, redeploy the web app too. In Apps Script, choose **Deploy → Manage deployments**. Edit the existing deployment, select a new version, verify that only you have access, and deploy. Reopen the spreadsheet and web app.
4. Follow the one-time migration below for older Japanese tabs. Existing English layouts need no conversion. After the update, run **Settings → Automation → Check saved settings**. Check recipients and times before restarting automation if needed.

Removing the pack hides the language switch and displays English. Your Japanese preference returns when you reinstall the pack. Installation alone leaves sheet notes untouched. If the shared language is Japanese, restore the pack before creating forms or preparing feedback or confirm the change to English through **Manage → Update sheet notes**.

Optional background on past versions is available in the [release notes (Japanese)](../releases/).

### Spreadsheet migration

1. As the spreadsheet owner, open **Manage → Spreadsheet migration → Check migration** for the original spreadsheet. If you see a settings recovery warning, use **Check migration** at the top first. The check makes no changes. Leave old settings tabs in place and avoid adding English tabs manually.
2. Check the spreadsheet name, ID and affected tabs. Turret updates management tab names, fixed headers, known statuses, name lookup formulas and settings. It keeps the language for sheet notes and distribution, response tab names and past messages. Migration sends no messages.
3. When **Back up and migrate** appears, verify the old code backup and confirm all triggers have stopped. Select the button, tick **I checked the targets and what will change**, then select **Back up and migrate** again. Turret saves two items in My Drive, a spreadsheet copy and a settings file. It verifies both before changing the original. Record **Backup IDs (spreadsheet / settings)** and keep both files private.
4. After completion, reload the spreadsheet and web app before editing. Avoid saving from old pages. Check response counts, rosters, formulas, form connections, grading columns, recipients, post IDs and statuses. Automation stays off.

**If the check stops**, automatic migration supports responses in this spreadsheet only. Review external response sources, duplicate tabs, mixed languages, unexpected headers, protected ranges and custom formulas referencing renamed tabs with the owner. Keep protections and connections intact. Before migration starts, use the old version to investigate unfinished schedules, column changes, grading saves, unknown statuses or mismatched recipients. Keep [unconfirmed posts](returns.md#check-an-unconfirmed-post) on hold without resending.

**If you see a tab name and row number**, compare that record with the original response. Check prepared but unsent feedback in the old version using the [update instructions](#update-turret). Migration stops if Turret cannot trace an old feedback row, grade, class mapping or post to its response, or if a registered response tab was deleted. This applies even to published posts. Review your backups with the owner and postpone migration until you can verify the original tab ID and response. Do not delete records, change IDs, recreate tabs by name or resend feedback.

### Resume or restore

- If the connection drops, reopen the original spreadsheet’s management screen and select **Check migration**. Keep edits and posting paused. Verify the target and backup IDs. If **Resume migration** appears, review and confirm to finish the remaining changes.
- If the form connections and existing rows are unchanged, responses appended by forms remain in place when you resume or restore. Keep responses from forms that aren’t registered in Turret and responses with a blank email address.
- To roll back during migration or immediately after completion, select **Restore the original spreadsheet** when available. Confirm the target. If restoration stops, repeat the check and use the same restore button. After Turret restores the original spreadsheet and settings, put back the manually saved code and manifest, redeploy the old version and reload. Check form connections and triggers manually.
- If Turret cannot verify existing cells or backups, stop. Protect new responses and compare the original with both backups. The copy has a different ID. It cannot restore triggers or form connections. Keep using the original spreadsheet.
- Editing the spreadsheet or restarting automation after migration can disable restoration. If the check says migration is complete, you don’t need to stop automation or migrate again.

## Recover settings

During migration, follow [Resume or restore](#resume-or-restore) first. Leave script properties unchanged until migration or restoration finishes.

If Turret opens using its internal backup, review and save those settings.

If both copies are damaged, back up the script properties in Apps Script. Restore a verified copy of your settings to both `APP_CONFIG` and `APP_CONFIG_BACKUP`. For a management settings JSON file, use the contents of `config` only. After verifying the restored values, remove `APP_CONFIG_SAVE_ERROR` and `APP_CONFIG_PARSE_ERROR`. Reopen Turret and run the checks.

If the page fails to refresh after you save or apply settings, use **Refresh status** to check what was saved before trying again. If recovery fails too, keep automation off and compare the saved settings with your backup.

If you roll back, choose a version you’ve tested with your sheet language. Never connect an English spreadsheet to a Japanese-only version. Keep the records for [unconfirmed posts](returns.md#check-an-unconfirmed-post) and compare them with Classroom.
