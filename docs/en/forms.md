# Share forms and schedule posts

[README](../../README.md) / [Japanese](../forms.md) / [Setup](setup.md) / [Grading](scoring.md)

Each class gets an unpublished form and a response tab. Use **Post materials** when you’re ready to share the form with students.

## Create class forms

1. Under **Settings → Prepare forms**, enter the template’s edit URL or select **Create a form template**. New templates use the shared language in **Manage**. In English, the required question **Enter the class date** includes the year. Ask for the date the class met, even if students submit their responses later.
2. Select **Edit template**. **Before you create the class forms, open the form template in Google Forms. Under Settings → Responses, manually set “Collect email addresses” to “Verified.”** Add your questions, then check the confirmation box in Turret. Copies inherit this setting. Turret can detect whether email collection is on, but you need to check the collection method yourself.
3. Choose a destination folder, name the forms, and specify who can respond. Use your school’s email domain (the part after @) or individual addresses. Include `{class_label}` in the form name to insert the short label you enter, such as 10A. If you leave the label blank, Turret uses the Classroom class name. The older `{class}` also works. You can use the placeholder in material titles too.
4. Select **Review creation**. Check the classes, form names, and response tabs, then select **Prepare**. Turret connects the response destination and assigns each tab to its class. Select **Open Response mapping** to check the assignments.

### If setup stops partway through

Use **Continue setup** for the affected classes. **Review creation** also skips classes that are ready. If you can’t tell whether a form was created, select **Check creation result** first. If Turret finds one match, select **Continue setup** to use it. Resolve multiple matches or permission problems before trying again. Recreate a form only after confirming that the earlier operation has finished and the form is missing from the destination folder. Keep the creation history to avoid making duplicates.

## Set up columns

Under **Settings → Set up columns**, choose an existing question or select **+ Create new…** in the last row to add a score or comment column. Drag the handle on the left or select it and use the arrow keys to reorder the fields. Choose [which columns to use for feedback](returns.md#set-up-your-feedback-message) and save.

Saving adds missing columns across the classes you’ve set up and reorders grade and comment columns. Turret preserves question order, values, formulas, notes, and validation rules. It uses the same added columns for future classes. If setup stops, select **Resume column setup**. Turret pauses grade saves, feedback, and form updates for affected tabs until setup finishes.

## Use an existing form

In **Responses and reminders**, check whether a response destination is connected. Turret retains saved external spreadsheet URLs and response tab prefixes. For a manually connected response tab, add score and comment columns in the spreadsheet. Make sure the headers for email, name, posting status, and other source columns match your settings exactly. In **Prepare forms**, select **Refresh mappings**, then **Open Response mapping**. Assign any new tabs to classes. Refreshing updates class choices and formulas while retaining assignments and notes.

The English core can grade an existing Japanese form. Keep the original Japanese class date question and email header. If a column is missing or more than one matches, check the original headers and select the right column in **Set up columns**. Leave **Turret records** and **Posting status** at the right of the response tab intact. An existing setup may use a different status header.

## Post materials in Classroom

**Enter all posting and form times in Japan Standard Time (JST). They’re also shown in JST.**

1. In **Settings → Post materials**, choose the classes. Check the title, message, topic, posting time, and when the form opens and closes. To update 10A and 10B together, enter only the changes in the shared row and choose **Apply to selected rows**. To reverse a batch edit before saving, select **Undo last bulk edit**. Each click reverses one batch of changes, starting with the most recent. Later edits to individual fields stay in place.
2. To save without creating new posts, select **Save settings**. This also updates any scheduled or published materials in the selected classes.
3. To share a new item, enter a time to schedule it or leave it blank to post immediately. Choose **Post to classes**. Check the classes and counts, then choose **Save and post or schedule**. Turret updates existing posts and schedules without creating duplicates.
4. If the result is unclear, open the row’s actions menu and select **Verify post**. For an interrupted settings change, choose **Resume settings update**. Use **Repost material** only if you want to post a deleted item again.

Type the title directly and select the other fields to edit them. The last column shows separate statuses for the material and form. Use **+ Create topic** to name a topic. Turret reuses a matching topic in each class or creates it if needed. Google may ask you to authorize topic changes after an update.

### When students can respond

- By default, forms open immediately when you post now. For scheduled posts, Turret waits until it confirms publication. Upgrading Turret leaves forms that are already open as they are. If you set an earlier opening time, authorized students with the link may respond before the material appears. Set the closing time after both publication and opening. Closing a form leaves the material in Classroom.
- A timer checks publication and opens or closes forms about every five minutes. Delays are possible, so avoid relying on this for an exact exam cutoff. Select **Check posting status** in the row. If the timer fails, use the account that set it up and select **Repair timer**.
- **Cancel scheduled post** returns the material to draft. A form set to open at publication will wait. Separate opening and closing times stay scheduled. To reopen after the deadline, change or remove the closing time and select **Start accepting responses**.

### When Turret can’t verify a scheduled post

If Classroom confirms that a material was deleted or its schedule was canceled, Turret stops checking it. That alone won’t trigger a warning or reminder. A changed posting time becomes the new schedule.

If a connection problem prevents verification, check **Manage** for the next check. Email reminders also flag this if enabled. Turret retries after 5 minutes, then 15 minutes, then every hour. The form’s closing timer continues independently.

## Update forms after sharing

In **Prepare forms**, choose **Edit settings** to change the form name, allowed respondents, or class label. Only the fields you edit change across selected forms. Check that every student in the class can respond. Turret pauses submissions while changing access and keeps the form closed if the deadline has passed. Changing a class label updates form names and material titles that use it. The response tab keeps its name.

To change questions, edit the template, then go to **Post materials**. Open the row’s actions menu and select **Update from template**. To review changes across all forms, select **Update all forms**. Turret keeps columns with answers to removed questions at the end. Automatic updates don’t support quizzes, forms with videos or file uploads, or adding or replacing images.

### Delete a post

To remove a material, open the row’s actions menu under **Post materials** and select **Delete post**. For individual feedback, use **Manage → Maintenance → Manage individual posts**. **Deletion is permanent.** Check the message, post ID, and time first. Turret can’t delete older posts with no recorded ID or posts from another project. If you can’t tell whether deletion succeeded, check Classroom before continuing. Forms, responses, grades, and posted status stay intact. Turret won’t automatically resend deleted feedback.
