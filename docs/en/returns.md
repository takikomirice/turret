# Send feedback and resolve posting problems

[README](../../README.md) / [Japanese](../returns.md) / [Setup](setup.md) / [Grading](scoring.md) / [Check an unconfirmed post](#check-an-unconfirmed-post)

Saving grades, preparing feedback, and posting it in Classroom are separate steps. **Preparation saves recipients and messages in the Feedback posts sheet. Posting sends each student their own message.** Later changes to grades, conversions, or templates won’t update messages you’ve already prepared.

## Set up your feedback message

1. In **Settings → Set up columns**, choose the email and name columns. For **Column that marks work as graded**, choose a column you always fill in when grading. A score of 0 counts as graded. An email address and a blank grading column count as ungraded.
2. Under **Fields to include in feedback**, choose the response column and placeholder for each field, then select **Save this step**. For example, name the score field `score`. A conversion of `5 → A` displays 5 as A. Unlisted values stay as entered. Choose **Text (as entered)** for fields you want to keep unchanged. Removing a field with **×** leaves the response column intact.
3. Check the connection in **Responses and reminders**. Open **Message** and enter your text. For example, “Your grade is {score}.” Turret saves a greeting with the student’s name at preparation time using **Language for sheet notes and distribution**. You can leave the greeting out of the message. Built-in placeholders include `{student_name}`, `{class_name}`, `{course_id}`, and `{row_no}`. For an optional field, put its placeholder on a line of its own so Turret can omit it when blank. Preview the message with sample data and save it.

After importing JSON, check the proposed columns and reselect any questions that have changed. **Feedback posts** uses the same field names. If the columns conflict with posting history or older data awaiting migration, Turret stops the save. Finish migration and back up your posting records before changing those columns.

## Check before posting

Choose **Settings → Automation → Check saved settings**, then **Show results**. Review columns, roster matches, repeat submissions, and examples of recipients and messages. The check covers unsent posts, older grades awaiting migration, and graded responses awaiting preparation. This check reads data without changing it or posting anything. It checks up to 500 candidates across up to 5,000 data rows and shows up to 10 examples. It can’t verify posting permissions or rows beyond those limits. Run it again after changes.

## Post feedback in bulk

1. Open **Manage → Maintenance → Bulk actions and migration**. Under **Prepare feedback**, select **Prepare**. Turret processes any remaining rows from the old **Grade data** sheet first. If the messages are already prepared, go to the next step.
2. **Check the class, recipient, and message for every unsent row in Feedback posts.** Editing the recipient or message here puts the post on hold. If anything is wrong, stop automation and posting and [check how to correct prepared feedback](#correct-prepared-feedback).
3. Under **Post to students**, select **Review posts** and check the candidate counts. Opening the review doesn’t send anything. Check the confirmation box, then select **Continue** to post all eligible unsent messages. To resend just one, [check that post](#check-an-unconfirmed-post).
4. Choose **Manage → Refresh** and check **Feedback status**. On the response tab, **Ready to post** means the message is prepared. **Posted** means it’s been sent. For **Needs review**, check the reason.

Before preparation, a response normally has a blank posting status. **Ready to post** corresponds to a blank or **Not posted** status in **Feedback posts**. The next run uses the saved message. If the student is excluded or the student ID changes and the recipient no longer matches, Turret puts the post on hold.

For older **Grade data**, Turret processes rows with a blank **Processing status** using the previously converted values and the current message template. It retains those rows. If migration fails, fix the cause. Only after you confirm there’s no post and no corresponding row in **Feedback posts**, clear **Processing status** on the affected old row and prepare again.

## Schedule daily feedback

Under **Settings → Automation**, choose separate hours for preparation, posting, and optional [email reminders](setup.md#set-up-email-reminders), in that order. Choose **Start automation** or **Update automation**, check the recipients and times, then confirm. Tasks run within the selected hours in Japan Standard Time (JST). Grades saved after preparation go into the next preparation run. Prepare manually if they can’t wait. Reminders count each set of repeat submissions awaiting a decision once.

Make changes with the account that started automation. **Stop automation → Stop** also removes any old triggers listed for removal. If you’re unsure whether a change was saved or the page failed to reload after stopping, select **Refresh status** to check what’s running. Once the old triggers are removed, Turret can’t restore their schedules. Any old triggers created by another account need to be stopped by their creator. Check scheduled materials and form availability separately under [Post materials](forms.md#when-students-can-respond).

### Check unfinished runs

Under **Manage → Run history**, check the result and remaining count. Turret won’t automatically resend an unconfirmed post.

- If another task is still running after ten seconds, Turret can retry once that day. For manual runs, wait for the earlier task to finish first.
- After about 270 seconds, scheduled posting pauses. Turret can resume up to three times that day for posts it hasn’t started, including those that timed out just before posting. For a manual run, check the remaining count before continuing. If a single resend never started, go back to its review.
- Starting, changing, or stopping automation invalidates old follow-up runs, as does the change of date. Check run and error history if records changed, preparation didn’t run, scheduling failed, no work was completed, or the retry limit was reached.

## Resolve posting problems

The **Feedback posts** tab and its **Posting status** values stay in English. Open it through **Manage → Maintenance → Feedback posts**. If a status is unclear, leave it unchanged and check Classroom.

Switching languages or removing a pack preserves prepared greetings and messages. If Turret cannot reconstruct a prepared post, leave it on hold and compare the records with Classroom. For new feedback, restore the missing pack or explicitly change the shared language to English in [Manage](setup.md#choose-your-language-and-appearance).

| What happened | What to do |
| --- | --- |
| Preparation stopped | Check the roster, class assignments, dates, repeat submissions, saved grades, and message. Keep cell notes intact. Once you fix the cause, prepare again. Turret rechecks rows with a note recording a failure before preparation and older rows marked **Preparation failed**. |
| Posting unconfirmed | Leave the status unchanged. Follow the steps below. |
| **Error** in Feedback posts and posting definitely failed | Check the **Errors** sheet and fix permission or recipient problems. If the recipient changes, [correct the prepared feedback](#correct-prepared-feedback). Only after confirming there’s no post in Classroom and the recipient, message, and records are correct, set **Posting status** on **that row in Feedback posts** to **Not posted**. This makes it eligible for the next run. If another refusal changes the status to **Posting unconfirmed**, stop bulk posting and check each row individually. |
| Conflicting post IDs or recipients, duplicate or missing rows | Hold off on resending. Compare the original response and posting records with Classroom. Keep the rows and statuses intact until you have verified them. |
| Feedback posts says **Posted** but the response tab is out of date | Check the source tab, status column, and editing permissions. The next preparation run can correct the display. There’s no need to repost. |

**Manage → Maintenance → System status → Error history** includes resolved issues. `FORM_UPDATE_ERROR` means Turret couldn’t write the result back to the original response.

Turret won’t automatically rebuild missing or duplicate posting rows. Back up the records, then match the spreadsheet ID, response tab, and row number to the posting history. Leave duplicate or conflicting rows and their statuses intact.

### Correct prepared feedback

1. Stop automation. Back up the original responses, posting rows, cell notes, system records and error history. Check Classroom and the records. Confirm there’s no post. Proceed only if nobody tried to post the feedback or the first attempt was explicitly rejected and nobody tried again. If any outcome is uncertain or you can’t verify the records, leave the rows and statuses intact.
2. Correct the original response, roster or message settings. If someone edited a posting row directly, restore its exact prepared values only if you can verify them from the backup. Stop if you cannot verify them.
3. [Clearing Feedback posts](#before-clearing-feedback-posts) affects everyone. Use it only after backing up all rows, resolving all outstanding posts and checking that other feedback will be unaffected. If the first rejection left the row in **Error**, set it to **Not posted** immediately before clearing. Don’t run posting in between. Once the posting row is gone, clear the status on the response tab only for the response you verified in step 1 and prepare again. Verify the new recipient and message before posting. If the hold remains, keep all notes and records.

### Check feedback before and after an update

Even with English tabs, stop automation and use the old version to review prepared feedback and resolve errors and unconfirmed posts. Send only correct feedback you have verified was never posted. Wait until all outstanding rows are resolved before updating.

If Turret cannot verify a greeting after an update, stop posting and automation. Back up the current spreadsheet and settings. Restore the old version only if the original spreadsheet and settings still match it. Put back the saved code and manifest, redeploy and reopen the app. If migration has started, first follow [Resume or restore](setup.md#resume-or-restore). Stop if restoring could lose new responses or changes.

Compare the original response, recipient, message, post ID and history with Classroom. If the post exists, correct only the record. Do not resend anything with an unknown outcome. Keep rows, statuses, notes and history intact. Avoid clearing or preparing again to bypass a hold.

### Check an unconfirmed post

Choose **Manage → Refresh** and find the affected row. If there’s a post ID, select **Manage → Maintenance → Recheck post IDs** or wait for the next scheduled posting run. Turret corrects the records once it verifies a published post for the intended student alone in the right class. Leave the status and notes intact during the check.

Open **Manage → Check post** and select **Check Classroom**. If the Classroom home page opens, select the class. Compare the class, recipient, and message.

- **You found the post.** Choose **Mark as posted**. Nothing will be sent to the student.
- **You confirmed the post is missing.** If **Resend this post only** is available, check the recipient and message again before confirming. When there’s a record of a successful post, you can only correct the record.
- **You can’t tell yet.** Select **Decide later**. This closes the review without posting. Return to **Manage → Check post** when you’re ready.

Conflicting class, post ID, publication status, recipient or message details block both corrections and resends. The message check ignores only differences in line endings. If the connection drops or the result is unclear, select **Refresh** and check the records before trying again. **Manage → Manual and automatic repairs** lists the last 25 actions.

### If Classroom limits posting

Only an explicit rate-limit refusal (HTTP 429) lets Turret try up to three times in one run. If the limit persists, Turret stops posting. A row tried for the first time returns to **Not posted**. A row with a prior attempt stays on hold as **Posting unconfirmed**. Don’t resend it. [Check the post and the records](#check-an-unconfirmed-post).

For example, if 4 posts are left, 1 hit the limit and 3 weren’t attempted. Keep the **Feedback posts** sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining **Not posted** items under **Manage → Maintenance → Bulk actions and migration → Review posts**. Completed posts aren’t repeated. The count at the time of the interruption can differ from the current count. If automation is on, you can wait for the next scheduled run.

### Before clearing Feedback posts

**Clearing the sheet also removes unsent rows. Finish posting first.** Turret won’t automatically recreate ordinary unsent rows. It blocks clearing while there are unresolved issues such as unconfirmed posts.

Back up the records you need. Under **Manage → Maintenance → Clear data**, choose **Clear** for **Feedback posts**. Check the counts before selecting **Continue**. You can’t undo this action. Responses, grades, headers, your notes, posting and error history, and Classroom posts remain. Manually deleting rows or resetting them to **Not posted** can prevent Turret from distinguishing past errors from new responses. If you can’t tell whether clearing succeeded, check the sheet before trying again.
