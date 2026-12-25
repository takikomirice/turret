# Turret

English / [Japanese](README.ja.md)

Grade Google Forms responses, send individual grades and feedback in Google Classroom, and export class grades as CSV files.

![Grading view with a student’s response above the score and comment fields](docs/images/en/grading.png)

Read a response, enter up to five scores, and edit the comments your grading template suggests.

## What you need

- One teacher manages Turret on a computer. Keep the spreadsheet and web app private. Give students the link to fill out their form.
- Turret uses the advanced Classroom and Drive services and the built-in Google Forms service in Apps Script. You’ll need to authorize the script the first time you use it. You don’t need a new Google Cloud project or the Google Forms API.
- Class dates, scheduled posts, form availability, and daily tasks use Japan Standard Time (JST).

## Get started

1. Follow the [setup guide](docs/en/setup.md) to install the five English files or add `Ja.gs` as a sixth file for Japanese and connect your spreadsheet. When you deploy the web app, set “Execute as” to “Me” and “Who has access” to “Only myself.”
2. Set up the sheets. Turret uses English tab names and headers even with Japanese forms. With the pack installed, use the globe for your display language. In **Manage**, choose **Language for sheet notes and distribution** separately for shared notes and new student messages.
3. In **Settings**, get your classes and rosters. Set the template to collect **Verified** email addresses in Google Forms before creating class forms. Save the columns and message you’ll use for feedback, then check the recipients and messages.

**Before you turn on email reminders**

Saving an address alone won’t start reminders. [Starting or updating automation](docs/en/setup.md#set-up-email-reminders) also schedules daily preparation and posting of student feedback. Reminders can’t run on their own.

## Everyday tasks

| Task | What to do |
| --- | --- |
| [Share a form](docs/en/forms.md) | In **Post materials**, check the classes, then post now or schedule a post. |
| [Grade responses](docs/en/scoring.md) | Compare repeat submissions for the same class date and choose which to use. Select **Save all** to update the sheet. |
| [Send feedback](docs/en/returns.md) | Check each class under **Manage → Feedback status**. If [posting is unconfirmed](docs/en/returns.md#check-an-unconfirmed-post), check Classroom before resending anything. |
| [Export grades](docs/en/grade-export.md) | Review dates and repeat submissions. Preview the grades, then download a CSV or ZIP file. |

![Post materials view with posting times and form availability for 10A and 10B](docs/images/en/forms.png)

In **Settings → Post materials**, select 10A and 10B. Compare when each class will see the material and when students can submit responses.

![Feedback status by class with counts of posts that need review](docs/images/en/management.png)

Select **Manage → Check post** and compare the record with Classroom. If the post is there, correct the record. If you’re unsure, choose **Decide later**.

![Automation settings for preparing feedback, posting it, and sending email reminders](docs/images/en/automation.png)

In **Settings → Automation**, set separate times for preparing and posting feedback. To get reminders, select **Send email reminders** and start or update automation.

![Grade export preview with a class table and the files to download](docs/images/en/grades.png)

In **Grade export → Preview export**, check grades by class date and review file names. If a grade was only partially saved, save it again in Grading and select **Refresh** in Grade export.

![The same response and score fields in the dark Grading view](docs/images/en/grading-dark.png)

In **Grading**, select the gear icon and choose **Dark** under **Display settings**. On the management screen, use the monitor, sun, or moon button at the right end of the tabs. Grading templates use the same language and appearance.

## Updates and recovery

**[What’s new in v8.0.0](docs/releases/v8.0.0.md)** · If you use an older Japanese spreadsheet, [check the upgrade steps](docs/en/setup.md#update-turret) before replacing the code. Leave the tab names and headers in place for migration.

Select the information icon at the right end of the management tabs to check the installed version and read the MIT license.

[Update Turret](docs/en/setup.md#update-turret) / [Recover settings](docs/en/setup.md#recover-settings) / [Resolve posting problems](docs/en/returns.md#resolve-posting-problems)

Turret uses tab names and row numbers to match responses with past posts. Avoid renaming response tabs or sorting or deleting their rows. Clearing the **Feedback posts** sheet also removes unsent messages.

Developers can run `pnpm test` or `node --test` with Node.js 22 or later. Optional reading includes the [development guide (Japanese)](docs/development.md) and [testing guide (Japanese)](docs/testing.md).

[Add another language](docs/localization/README.md) · [Make a language pack with your AI assistant](docs/localization/ai-language-pack.md) · [Japanese–English message index](docs/localization/messages.jsonl)

[MIT License](LICENSE)
