# Export class grades as CSV files

[README](../../README.md) / [Japanese](../grade-export.md) / [Grading](scoring.md) / [Partially saved grades](#partially-saved-grades)

Use **Grade export** to create a gradebook for each class. Turret uses Japan Standard Time (JST) to determine class dates. Cells are blank if there’s no response or the selected grade column is empty. A score of 0 is exported as 0.

## Download grades

1. In **Classes and dates**, choose the classes and class date range. The defaults include all classes and dates. The approximate response count excludes headers and covers all dates.
2. In **Columns and order**, select the class date column, grade column, and leading columns. Sort by name (including numeric order), student number, or roster order. The example here uses fictional data.
3. Run **Check grades**. Review dates and repeat submissions. If you edit a sheet, select **Refresh**.
4. In **Preview export**, review each class table and file name. Choose **Review CSV export** or **Review ZIP export**, check the student counts, tick the confirmation box, and download the file. One class gives you a UTF-8 CSV with a byte order mark. Multiple classes give you a ZIP containing one CSV per class.

Resolve all issues before exporting. If responses, rosters, or settings change, choose **Back to checks → Refresh**. Fixed CSV headers use your display language. Names, class dates and grades keep their original values. If you switch display languages, select **Refresh** and check the headers in **Preview export** again.

The export includes everyone on the selected rosters except [excluded students](setup.md#manage-rosters-and-class-assignments). Their past responses are omitted too. Review responses from anyone missing from the roster, including students whose rows you deleted. Turret uses displayed grades and adds an apostrophe before values that could be read as formulas.

## Check dates in the sheet

Check **Response** and the reason for review, then select **Response sheet** in the same row. **Editing the sheet changes the original response.** The check adds conditional formatting to class date cells.

| Reason | What to do |
| --- | --- |
| Unknown date (red) | Check blank or unreadable dates even if they may fall outside your chosen range. |
| Unscheduled class (yellow) | If the class really met that day, select **Keep as unscheduled**. |
| Class date after submission (purple) | Compare the submission time with the class date. Turret skips this check if the submission time is unknown. |
| Repeat submission or session to review (orange) | Choose which response to use and which session it belongs to. |

Check highlighted dates in the response sheet. Correct only mistakes. Unscheduled classes and repeat submissions are highlighted too. In the Turret spreadsheet, the teacher who ran the check can select **Turret → Recheck this sheet**. Turret clears its highlights on corrected cells and shows the remaining count. Existing background colors and other formatting rules stay intact. Reopen the spreadsheet if the menu is missing. Separate response files don’t have this menu. In **Grade export**, select **Refresh**. Once all issues are resolved, preview the export.

In the Turret spreadsheet, the teacher who ran the check can also select one row and choose **Use selected response** or **Keep selected date as unscheduled** from the Turret menu. For a separate file or if the menu is missing, make the choice in Grade export. Check the final count there, especially if formatting failed to update.

## Choose class dates and responses

- In **Class schedule**, import an ICS file. Match each event title to a class. Scheduled dates appear even if nobody responded. Unscheduled dates appear on the right. Without an ICS file, Turret sorts by the class dates in the responses. Use a file up to 2 MB. Expand recurring classes into individual events (`VEVENT`). Turret skips canceled events and supports Japan time (`Asia/Tokyo`, `Japan`, or no zone) and UTC (ending in `Z`). Manual decisions to count dates as scheduled carry over when you change the schedule.
- To correct just the export, open **Individual and bulk changes**. Select a class and choose the correct date or enter it as `YYYY/MM/DD`. For example, enter `2026/10/09` for October 9, 2026. Select **Apply changes for this class**. The original responses stay intact. Check unknown dates and dates after submission individually. If moving a response causes a repeat, choose which one to use.
- **Repeat submissions**. To keep just a revised response, choose **Use this response**. If the class met twice that day, choose **Split sessions**. Assign each response to the first or second session or exclude it, even for students who responded only once. For three or more sessions, use individual corrections. You can undo choices under **Saved decisions**.

Choices in Grade export take priority. If the class met once and you haven’t made a choice here, Turret can use the one response you selected in Grading. The class, date, and set of responses must still match. Review the choice again if prompted after responses or schedules change.

## Partially saved grades

If Turret reports that grading changes were only partially saved, open **Grading** and check the scores and comment for that row. If there’s no draft, re-enter your changes. Select **Save all**, then go back to **Grade export** and select **Refresh**.

Turret checks again at download time. Rechecking a sheet also lists rows to save again separately from date highlights. This check only blocks export for partially saved responses selected for the students and dates in scope. Ordinary ungraded responses, unselected responses, and drafts stored only in your browser don’t trigger this warning. Save any grades you need to the sheet before exporting.

## Reuse export settings

Turret saves a working draft automatically. Under **Presets and settings**, choose **Save** or **Save as**. To reuse the same classes and period, choose **Include classes and dates in the preset**. Use **Grade export** or **Save and export settings** to import or export a dedicated JSON file up to 1 MiB.

- **Grade export · All** adds a preset and loads it into the draft.
- **Grade export · Layout and mapping** replaces columns, sort order, and class assignments while keeping corrections.
- **Grade export · Correction rules** merges schedules, date changes, session counts, response choices, and selections for leading columns. Review any conflicts and choose which values to keep.

JSON files can include class names and email addresses. Protect them like grade files and verify the classes and columns at the destination.

Turret saves these settings in **System records**. Turret renames the old Japanese form management tab to **System records** and keeps its history only when you confirm and run the [spreadsheet migration](setup.md#update-turret) in **Manage**. Saving settings or setting up sheets leaves the tab name unchanged. If both tabs exist, migration stops. If records are incomplete, JSON import can also stop. Back up the tabs and compare them with a known good copy first.
