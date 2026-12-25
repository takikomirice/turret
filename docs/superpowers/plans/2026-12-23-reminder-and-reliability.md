# Turret 定期リマインダーの復帰・拡充と監査対応　実装計画

> **実装担当者へ**　実装の合意後に `superpowers:executing-plans` を使い、Orca の分担表に沿って工程ごとに進める。検証が済んだ項目だけ、この原本の `- [ ]` を `- [x]` に更新する。
>

**目的**　先生がスマホの通知で思い出し、メールを一読すればPCで何をすればよいか分かるようにする。採点・返却・成績出力の取り違えを防ぎ、件数増加時も処理を続けられるようにする。

**構成**　管理画面とメールで、同じ時点の回答・送信記録から未解決件数を集計する。メール処理は集計と通知に限り、採否や送信状況を変更しない。日次の準備・返却・通知は実行結果を個別に記録する。

**技術**　Apps Script V8、SpreadsheetApp、GmailApp、ScriptApp、PropertiesService、LockService、既設の Classroom・Drive、PC 用 HTML、Node.js 標準テスト。

**対象仕様**　2026年12月23日のユーザー指定と Turret 全体監査（0cc3ae3）。基点は `fix/return-status-recovery` の `0cc3ae3`、通知の復帰元は `049285f`。番号は統合監査に合わせる。実装開始の合意を受け、工程ごとに進捗を記録する。

## 決定事項と今回の対象

| 項目 | 取り扱い |
|---|---|
| 定期メール | 登録した自分宛てのリマインダーを復帰する。手動の「担当者に通知」、手動実行タブ、送信前診断は復活させない。 |
| ① クラス対応 | **今回の対象外**。A組・B組の対応関係を照合する新しい処理を成績出力に足さない。既存の返却時の保護は維持する。 |
| ② 採点保存 | **CSVに実際に使う回答に、保存途中の記録がある場合だけ**再保存を求める。空欄・通常の未採点・不採用の重複・期間外・対象外生徒・ブラウザだけの下書きには、この理由で制限をかけない。 |
| ③〜⑦ | 古い下書き、送信行の再利用、投稿前後の編集、定時処理の競合、採点の入力制限を修正する。 |
| その他 | 監査の「次に見直す項目」全5件、軽量化7項目とメモ取得、操作性4項目、旧画面の整理、実機確認が必要な2項目を含める。実機でしか判断できない点は別に記録する。 |

## メールと画面の完成イメージ

「回答先と通知先」で宛先を登録し、「自動実行」で通知の有無・時間帯・「エラーの種類と対処を載せる」を選ぶ。**未指定部分の提案**は、新規の通知はオフ、初期時刻は従来の日本時間16時台、詳細はオン。詳細をオフにすると件数だけにする。種類ごとの細かい配信設定は増やさない。

通知は短いプレーンテキストで送る。件名で全体の件数を把握でき、本文でクラスごとの作業が分かる形にする。同じ作業は件数をまとめる。次回の自動処理が有効で、待てばよいものには「操作不要」と明記する。停止中なら「自動実行の設定を確認」と案内する。

```text
【Turret】未採点7件・送信待ち2件・要確認3件

1年A組 生物基礎
・未採点5件 → 採点する
・授業日不明1件 → 回答シートで日付を確認
・重複1件 → 採点画面で採用する回答を選択

1年B組 生物基礎
・未採点2件 → 採点する
・投稿結果不明1件 → Classroomで確認し、管理で投稿済みか再送を選択

1年A組の送信待ち2件は次回の自動返却を待つ（操作不要）
```

- 1日1通を基本とし、未採点・送信待ち・要確認・元回答のない問題・未解決の運用障害がすべて0件なら送らない。解消済みの過去ログや、通常の返却済み件数だけでは送らない。未解決なら翌日も知らせる。
- 同じ元回答は1回だけ数える。重複の採否待ちは要確認の内訳で、未採点に足さない。採用されなかった回答は除く。送信記録にしか残っていない問題や定時処理全体の失敗は、別欄にまとめる。別欄だけに問題があるときの件名は「【Turret】運用の確認が必要です」とする。集計失敗を0件扱いしない。
- 件名・本文にリンク、URL、ボタンを入れない。HTML版は作らない。クラス名やタブ名にURLを含む場合も本文に転記しない。スマホでは通知を読むだけで、作業はPCから行う。生徒名・個人アドレス・点数・回答・返信本文・投稿ID・例外原文を載せない。自由記述やログをそのまま差し込まない。
- 返却記録の矛盾や自動処理の連続失敗を実行者に知らせる `alertReturnOwner_` は維持する。同一原因の即時通知は既存の24時間抑制を守る。定期メールは未解決なら件数を含める。手動での担当者宛て通知は設けない。

| 現在確認できる原因 | メールに載せる対処 |
|---|---|
| 日付不明・重複の採否待ち・保存途中 | 回答シートの日付確認、採点画面で採用、該当行を再保存 |
| 名簿に宛先がない・対応先不明・返信本文が空・必要列不足 | 名簿、回答先、本文設定、該当タブの見出しを確認 |
| 投稿IDあり・照合未完了 | 稼働中は次の定時照合を待つ（操作不要）。表示だけのずれは自動修復 |
| 結果不明で照合できない | Classroom を確認し、記録だけ直すか1件を再送。判断できなければ保留 |
| 投稿IDの重複・宛先の明確な不一致 | 再送せず管理で記録を確認。重大な矛盾は実行者にも通知 |
| Classroom の拒否・一時的な制限 | 権限や宛先の確認、または次回処理を待つ。識別できた範囲で案内 |
| 日次処理の未実行・継続できない処理・予約確認の継続失敗 | 管理で直近の実行結果と停止理由を確認 |
| 詳細を判定できないもの | 「原因を特定できません。管理で確認」と表示。推測で分類しない |

## 全工程の制約

- 先生1人、PC専用。既存の共通部品・余白・操作手順を使う。スマートフォン向け作業は含めない。
- 配置は既存5ファイルを維持。Cloud 設定変更、追加 API、新しい権限を前提にしない。説明・注釈は日本語。
- 照合はクラスIDと投稿ID。投稿一覧や本文・時刻での検索を追加しない。結果不明の自動再投稿は禁止。準備済みの返信本文は採点変更だけで差し替えない。
- 得点の空欄は既存値を維持、許可された0は保存、講評の空欄は消去。`docs/scoring.md` の仕様を守る。
- ローカルは架空データと偽の時計・メール・APIで検証する。実生徒への操作、メール送信、本番GASへの反映、既存トリガーの変更は今回の計画作成にもローカル実装にも含めない。

## レビューで優先する境界条件

1. 過去の通知先・古いトリガー・設定JSONが残っていても、確認前の宛先にメールを送らない（A2）。
2. 管理と送信記録の双方に同じ問題がある場合、二重に数えない。重複の不採用は0件（A1）。
3. プレビュー直後に採用行が保存途中になったら、古い点数でのダウンロードを防ぐ（B1）。
4. 別タブの採点、行の並べ替え、保存応答の消失で、新しい回答を上書きしない（B3）。
5. 投稿成功直後に手編集・強制終了・再起動が重なっても二重投稿や別行への「済」を防ぐ（C1〜C4）。

## 担当と進行方法

利用枠の希望に合わせ、主実装は Codex の GPT-6.3 Astra、補助検証は Gemini 4 Neon が担当する。Claude Code を各工程で起動する前案を変更し、重大なリスクを絞り込んで追加判断が必要になった場合だけ候補にする。

| 役割 | Orca の指定 | 担当範囲 | 完了条件 |
|---|---|---|---|
| 主実装 | Codex　`--agent codex --model gpt-6.3-astra --effort high` | A1〜D4の全16工程。GAS、PC画面、テスト、手順書の実装と指摘事項の修正 | 工程ごとの再現条件、試験結果、変更ファイル、未確認事項を返す。Dでは負荷の前後差も提出 |
| 補助検証 | Antigravity　`--agent antigravity --model gemini-4-neon --effort high` | 読み取り専用で計画の抜けを事前点検。実装後はA・Bの通知と採点、C・Dの再開と読取負荷をまとめて独立検証 | 現象、根拠、足りないテスト、期待結果を優先順に返す。未確認の点と再現済みの問題を区別する |
| 重大な問題の追加監査（条件付き） | Claude Code　`--agent claude --model claude-opus-5-6 --effort high` | 誤配信、別人への採点、二重投稿、データ消失について、再現試験後も判断が分かれた場合に限り、関連する差分と証拠をまとめて確認 | 争点ごとに根拠と追加検証案を返す。書き込みは行わない |
| 統合 | 親セッションが直接担当 | 工程管理、指摘の判断、全体差分の確認、通し試験、計画の進捗、Git | ①除外・②限定、リンクのない文面、回帰試験を確認し、残る実機確認を明記 |

- 計画段階では Gemini に読み取り専用の確認を依頼できる。実装の合意後に Astra が作業を開始する。共有ファイルは主実装担当だけが編集する。モデルIDと推論強度は起動記録で確認し、担当が変われば理由と実際の担当をこの計画書に残す。
- A・B完了後、C・D完了後に、親が対象の差分と試験結果を Gemini に渡す。親が指摘を確認し、Astra が必要な再現試験と修正を行う。親が解決状況を検証し、統合、コミット、プッシュを担当する。
- Claude Code は希望する Google AI Pro の利用枠に収まると確認できた場合だけ起動する。Orca のモデル一覧だけでは課金先は分からない。確認できない場合は Astra と Gemini の検証を続け、未解決の重大な問題を明示する。他の課金経路や別モデルへの自動切替は行わない。

## 作業ファイルと順序

| ファイル | 変更の責務 |
|---|---|
| `Code.gs` | 状態集計・メール整形、採点保存、送信準備、投稿確認、復旧 |
| `Administration.gs` | 定時実行・設定、CSV集計とシート再確認、予約、管理データ、次期複製 |
| `Setting.html` | 通知設定、成績出力、管理のエラーと結果表示 |
| `Scoring.html` | 下書き、再試行、得点入力、比較と採用 |
| `appsscript.json` | 既存のサービスと権限のまま動くことを確認。変更予定なし |
| `tests/`、`docs/`、`README.md` | 工程別の回帰試験と利用手順。GAS配置対象には加えない |

Aでメールを先に復帰し、Bで採点と出力、Cで返却と再開、Dで読み取り・予約・画面を改善する。各工程は直前の工程までを含む状態で検証する。A1の原因分類にはC・Dで確定する分類を後から追加し、各工程で通知試験も再実行する。A〜Dはリリースを分けず、通し試験後にまとめて判断する。

以下のテスト例は、各ファイルの既存の模擬環境で作る入力と期待値を示す。`actual` はテスト内で指定の操作から取得する検証対象。各コマンドはリポジトリ直下で実行する。各工程の `node --test` に列挙したファイルが試験対象で、必要なケースを該当ファイルへ追加する。親は各コミット前に `git diff --check` を確認し、変更対象だけを個別にステージして `git diff --cached` を確認する。

## 事前レビューの反映と進捗

- [x] Gemini 4 Neon（high）の事前レビューを受領。次の3項目をAの実装・試験条件に追加する。B1の採用条件は維持する。
- [x] A1　重複の採否待ちは回答行数にかかわらず同一グループを1件とし、複数タブにまたがる場合も代表タブに1件だけ計上する。送信行は同じ元回答キーを1件、空キーだけ行別で数える。記録が矛盾する場合は「済」より要確認を優先。不採用は未投稿が確かな問題を除き、結果不明・矛盾など投稿の可能性がある場合は要確認に残す。管理とメールで一致を試験する。
- [x] A2・A3　既存の準備と返却を動かしたまま、通知だけは運用先IDと正規化した確定済み宛先が両方そろい現在と一致する場合に許可する。次期複製の `nextOperationResult_` は通知先を設定JSONへ持ち越さず通知オフで渡す。取込で配信開始や配信先の切替を起こさない。
- [x] A2・A3　`recordAutomationRun_`、`buildAdminHealth_`、`renderReturnOverview` を通して通知対象0件は正常、通知が有効な場合の失敗・結果不明・再確認待ち・トリガー欠損・未実行は管理トップに要確認と表示する。復旧後は警告を解除する。

## 着手前の確認

- [x] 着手前に `git status -sb`、`git rev-parse --short HEAD`、`node --test` を実行する。監査時点は1,306件成功。基点の差分と既存失敗を記録し、既存の `debug.log` など計画外の変更を含めない。　実測　`fix/return-status-recovery` の `0cc3ae3`、Node v24.22.1、1,306件成功・失敗0件・スキップ0件。開始時の未追跡ファイルは `debug.log` のみ。

A・Bの実装は GPT-6.3 Astra（high）が同じ作業ツリーで連続して行った。テストと共有ファイルの変更を分離すると途中の版が動作しないため、親がまとめて記録した。`node --test` は1,340件成功、失敗・スキップ0件。実機の保存負荷は未計測。

## A　定期リマインダー

### A1　日次メールと管理の件数をそろえる

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Code.gs`

**入出力**　`returnOverview_(config,managed,sendRecords)` と `returnIssues_(sheet,values,managed,config,records)` の内部集計を `returnSnapshot_(config,managed,ss) → {overview,issues,countsByCause}` にまとめる。既存の `returnDashboard_(config,managed,ss)` の公開形式を維持。`reminderMessage_(snapshot,runs,details) → {subject,body} | null` を追加。

- [x] 「同じ問題を1件にまとめ、不採用を除外する」の試験を追加する。重複の不採用1行、解消済み1件、同じ投稿結果不明の問題が回答・送信の両方に1件、元回答に結び付かない問題1件を用意する。全解消・読取例外・詳細オフも別々に試す。タブ名にURLが含まれる例と、自動返却停止中に「操作不要」と案内しない例も用意する。

  ```js
  assert.deepEqual([actual.ungraded, actual.review, actual.orphan], [0, 1, 1])
  assert.doesNotMatch(actual.body, /student@example.invalid|架空生徒|返信サンプル/)
  assert.doesNotMatch(actual.subject + actual.body, /https?:|www\.|<a\b|<button\b|管理画面を開く/i)
  assert.match(actual.body, /Classroomで確認/)
  assert.doesNotMatch(actual.pausedBody, /操作不要/)
  assert.equal(c.reminderMessage_(resolved, [], true), null)
  ```

- [x] `node --test tests/return-status.test.mjs tests/scoring-duplicates.test.mjs tests/notification-setup.test.mjs` を実行する。集計・文面の分離がなく、同じ原因をまとめられない。
- [x] `Code.gs` で元回答キーを使い、原因の優先順を「記録矛盾 → 投稿確認 → API拒否 → 採点保存 → 採否 → 日付 → 準備エラー」とする。1回答の主原因は1つ。紐付かない記録は別集計し、紐付け不能の同一行を重複計上しない。管理の集計と同時に内部情報を作り、画面へは既存の表示項目だけ返す。
- [x] `reviewReason_` などで確定できた原因だけを定型文にする。詳細オンは「原因・件数 → PCですること」の一行にまとめ、詳細オフでもリンクは付けない。準備失敗時に原因コードが足りなければ、既存の準備未完了メモと互換な原因情報を記録し、再試行成功時に取り除く。管理画面の表示とメール作成のための集計では書き込み・投稿照会・自動修復をしない。全体障害は直近の同種処理の成功で解除する。
- [x] 同じ試験を再実行して失敗0件を確認。集計一致、全解消時は送信候補なし、個人情報の混入なし。
- [x] 親が「管理と定期メールの未解決件数を共通化」の差分を確認し、前半の統合コミット `91313f9` に記録。

### A2　登録先への定時メールを復帰する

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Administration.gs`、`Code.gs`

**入出力**　`configureAutomation(schedule, expectedRevision, replaceLegacy, expectedConfigRevision)` と `managedAutomationReminder_(event)` を `runManagedAutomation_('reminder',event)` へ接続。`remindUngradedAndErrorsUnlocked_() → {status,count}` からA1を使う。`status` は `sent / empty / uncertain`、送信前の失敗は例外。

- [x] 「有効化後の当日分だけを一度配信する」の試験を追加する。登録済みの有効アドレス、空・不正アドレス、作成途中の失敗、停止、旧トリガー、UID違い、同日二重実行、宛先変更、JSON取込、Gmail呼出後の結果不明を模擬する。旧テストの「指定しても一律拒否」を、明示的な有効化と旧トリガー抑止の2条件に分ける。 メール数は「旧ID、有効化後初回、同日再実行、宛先変更未反映、停止後」の順で確認。

  ```js
  assert.deepEqual(actual.triggerCounts, [2, 3, 2])
  assert.deepEqual(actual.mailsByStep, [0, 1, 0, 0, 0])
  assert.deepEqual(actual.to, ['teacher@example.invalid'])
  assert.equal(actual.gmailArgs.length, 3)
  ```

- [x] `node --test tests/automation.test.mjs tests/notification-setup.test.mjs tests/return-status.test.mjs tests/profiles.test.mjs` を実行する。現在はリマインダー有効化が例外になり、管理用の通知関数も空。
- [x] `Administration.gs` で有効時だけ正しい `reminderTo` と「準備 < 返却 < 通知」を確認。新規は5・8・16時台、通知オフ。旧設定の値を保持し、このブランチで無効になった通知を再開する場合は最初の一度だけ「開始・変更」で宛先を確認する案とする。準備と返却は継続する。停止中・古い公開関数 `remindUngradedAndErrors()`・無関係なトリガーは送信しない。
- [x] 実行時に運用先・所有者・有効なトリガーID・`activeSchedule` と有効化時の宛先の一致を確認する。宛先変更があればメールだけ保留し、再反映を案内。欠けたトリガーや作り直し失敗は画面で通知し、旧トリガーが二重起動しないようにする。
- [x] `Code.gs` で正規化・重複除去した登録先に `GmailApp.sendEmail(to, subject, body)` でプレーンテキストを送る。運用先・日本時間の日付・種別で送信試行と結果を記録。送信処理に入った後の結果不明は同日中の自動再送を抑え、管理に要確認を残す。集計失敗・宛先不備・送信失敗を空振りと分ける。即時障害通知は別扱い。
- [x] 同じ試験を再実行して失敗0件を確認。旧設定の保持、無効化時は0通、有効な当日分は最大1通、失敗時に履歴あり。
- [x] 親が「管理対象の定期リマインダーを安全に復帰」の差分を確認し、前半の統合コミット `91313f9` に記録。

### A3　登録先・時間帯・原因表示を設定できるようにする

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Setting.html`、`Administration.gs`、`docs/setup.md`

**入出力**　`sectionBase(section)`、`readCurrent()`、`renderAutomation()`、`renderLastRuns(runs)` と `getAutomationStateUnlocked_()` の表示をそろえる。`schedule.reminderDetails?: boolean` を追加し、欠落時は `true` とする。

- [x] 「保存時に通知設定を強制オフにしない」の試験を追加する。宛先の追加・削除、保存と再表示、変更取消、時間の逆転、設定JSONの新旧往復、登録だけして通知オフ、稼働時刻と下書きの違い、旧設定で再開待ちの状態を試す。

  ```js
  assert.deepEqual([actual.reminderEnabled, actual.reminderHour, actual.reminderDetails], [true, 17, false])
  assert.equal(actual.defaultJsonHasRecipients, false)
  assert.equal(actual.manualNotifyButton, false)
  ```

- [x] `node --test tests/notification-setup.test.mjs tests/automation.test.mjs tests/settings-help.test.mjs tests/settings-save.test.mjs tests/configuration-files.test.mjs tests/profiles.test.mjs tests/ui-dialog-contract.test.mjs` を実行する。現行画面では有効フラグが常にfalseになり、編集欄がない。
- [x] `Setting.html` の回答先設定に登録欄と宛先の追加・削除、自動実行に通知オン・時刻・詳細を戻す。開始確認に宛先と時間帯を表示し、稼働中・停止中・再反映待ち・対象なし・送信結果不明を区別。通知を使わない人の初期設定は妨げない。手動通知の操作や `runAdminAction('remind')` は追加しない。
- [x] `Administration.gs` の時刻検査・設定JSONのキー検査と出力を更新。旧 `reminderOptOutConfirmed` と時刻を保持し、通知先は明示した場合だけ設定JSONに含める。取込で稼働開始や稼働中の宛先切替を起こさない。`docs/setup.md` に再開方法と即時通知の違いを記す。
- [x] 同じ試験を再実行して失敗0件を確認。PC上で変更→保存→再表示が一致し、通知オフでも準備と返却が動く。
- [x] 親が「定期メールの宛先と詳細表示を設定に復元」の差分を確認し、前半の統合コミット `91313f9` に記録。

## B　成績出力と採点

### B1　② 採用行の保存途中だけをCSVで検出する

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Administration.gs`、`Code.gs`、`Setting.html`、`docs/grade-export.md`

**入出力**　`gradeReadData_(base,strict,focusCourse,sheets)` から `savePending:boolean` を `gradeBuild_(data,profile,splitGroups)` へ渡し、`issues` に `type='savePending'` を追加する。`gradePreparePreview_(profile,compact,courseId,sheets)`、`gradeCheckSheet_(active,action)`、`gradeDownload(profile,expected,storeRevision)` で同じ判定を使う。

- [x] 「採用された保存途中だけを新しい停止理由にする」の試験を追加する。4点を2点に直す途中で旧4点と `save.state='pending'` が残る例を作る。プレビュー後に状態だけが変わる場合も試す。空欄、採否待ち、不採用、期間外、除外生徒、別クラス、管理列の無関係な変更を別々に検証する。 停止数は採用・空欄・採否待ち・不採用・期間外・除外生徒・別クラス・無関係な変更の順。

  ```js
  assert.deepEqual(actual.pendingIssueCounts, [1, 0, 0, 0, 0, 0, 0, 0])
  assert.equal(actual.csvAfterPending, false)
  assert.equal(actual.scoreAfterResave, '2')
  ```

- [x] `node --test tests/grade-export.test.mjs tests/grade-export-review.test.mjs tests/grade-export-ui.test.mjs tests/grade-export-storage.test.mjs tests/grade-sheet-check.test.mjs tests/scoring-management.test.mjs` を実行する。現行は保存途中の採用行を旧4点のまま出力できる。
- [x] `Administration.gs` で読み込み済みの管理列と `Code.gs` の `scoringReadGradeManagement_(raw)` を利用し、明示的な保存途中だけを識別。旧 `_scoring_saves` も同じ回答に確実に対応する記録だけ一括参照し、管理列を優先。行単位の追加取得をしない。回答の指紋やクラス対応の優先順を変えない。
- [x] 単独・重複の最終割当が確定し、`slot > 0` の行を出力セルへ入れる段階で検査する。`Setting.html` に対象シート・行・「採点画面で再保存」を表示。再保存後の再チェックで解除する。通常の未採点は定期メールへ。`docs/grade-export.md` に境界を記載。 回答シートの再チェックでも、日付エラーと保存途中を分けて示し、日付だけを直す案内に混ぜない。
- [x] 同じ試験を再実行して失敗0件を確認。対象の出力だけが保留になり、既存の重複選択・空欄・日付確認は維持。
- [x] 親が「成績出力の保存未完了チェックを採用行に限定」の差分を確認し、前半の統合コミット `91313f9` に記録。

### B2　成績の先頭列と重複の色付けを修正する

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Administration.gs`

**入出力**　`gradeBuild_(data,profile,splitGroups)` の `responsesByEmail` にB1の最終採用集合を使用。`gradeCheckSheet_(active,action)` から `gradeMarkSheets_(entries,result,revision)` へ採否の影響を受けたタブを渡す。

- [x] 「採用した班番号と関連タブの色だけを反映する」の試験を追加する。期間外の旧班番号1、重複で除外した班番号2、採用した班番号3を同一生徒に用意。別タブをまたいで採用し、第三のタブと先生の条件付き書式が変わらないことを試す。

  ```js
  assert.deepEqual(actual.fieldCandidates, ['3'])
  assert.deepEqual(actual.markedCellsAfterChoice, [0, 0])
  assert.equal(actual.unrelatedRulesChanged, false)
  ```

- [x] `node --test tests/grade-export.test.mjs tests/grade-export-review.test.mjs tests/grade-sheet-check.test.mjs tests/grade-export-ui.test.mjs` を実行する。旧班番号の競合と、もう一方のタブに残る重複色を再現。
- [x] `Administration.gs` で対象期間内の採用行だけから `field:` 候補を取得。名簿由来列と、採用行同士で本当に異なる値がある場合の選択を維持する。
- [x] 採否変更前のグループに属するタブを保持し、変更後の結果で該当するタブの Turret 用書式だけを更新。通常の再チェックは選択タブに限定し、色更新の失敗はタブ名とともに表示する。
- [x] 同じ試験を再実行して失敗0件を確認。余分な選択がなくなり、採否確定時に関係する色だけ消える。
- [x] 親が「採用回答と成績の先頭列および関連タブの色を同期」の差分を確認し、前半の統合コミット `91313f9` に記録。

### B3　③ 古い画面や別人の行への上書きを防ぐ

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Code.gs`、`Scoring.html`

**入出力**　`scoringGetInitData(params)` に行別の `answerRevision` と `gradeRevision` を付ける。`scoringSaveRows(payload)` は `rows[]` の同じ2項目を受け、`results[]` に新しい版または `errorCode` を返す。

- [x] 「古い行を保留して他の正常行は保存する」の試験を追加する。2画面で4点と3点を順に保存、行入れ替え、同一生徒の別回答、同時刻の別回答、旧下書き、保存応答消失、保存中の追加入力、保存途中からの再保存を試す。

  ```js
  assert.deepEqual(actual.savedScores, [4, 2])
  assert.equal(actual.movedRowWrites, 0)
  assert.equal(actual.replayedCompletedWrites, 0)
  ```

- [x] `node --test tests/scoring-save.test.mjs tests/scoring-client-save.test.mjs tests/scoring-management.test.mjs tests/scoring-performance.test.mjs` を実行する。現行では古い3点や別の生徒への書き込みが成功する。
- [x] `Code.gs` で対象ブック・タブ・提出時刻・回答者・回答内容を基に回答の版を作り、読込時の点数と講評は別の版にする。行番号やメール単独に依存せず判別不能なら保留。ロック内で保存対象をまとめて再読し、列・行範囲と2種類の版を照合してから `scoringSaveBatch_` に渡す。
- [x] `Scoring.html` の下書きに両方の版を保持する。保存済み内容と同じ再要求は完了済みとして扱い、保存途中の同じ入力は元回答と変更内容の一致を確認して再保存可能とする。版のない旧下書きや競合行だけ残し、元回答と現入力を確認できるようにする。保存中の追加入力を消さない。
- [x] 同じ試験を再実行して失敗0件を確認。別人への書き込み0件、競合のない回答は保存、旧下書きも消失しない。
- [x] 親が「採点保存時に回答の同一性と変更前の採点を確認」の差分を確認し、前半の統合コミット `91313f9` に記録。

### B4　開始行・シート切替と自動保存の復旧

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Scoring.html`、`Code.gs`、`docs/scoring.md`

**入出力**　`persistStartRow_()`、切替操作、`flushPendingEdits(isAuto)` がB3の行別結果を利用。`withAppLock_(operation,waitMilliseconds)` の取得失敗だけを保存側で `BUSY` と識別する。

- [x] 「未反映行を失わず一時競合だけ再試行する」の試験を追加する。2行目に下書きを残して開始行を4へ変更し、別タブへの切替・自動保存中の再編集・ロック競合・恒久的な列設定エラーを試す。

  ```js
  assert.deepEqual(actual.startRowsBeforeAndAfterSave, [2, 4])
  assert.equal(actual.pendingAfterConflict, 1)
  assert.deepEqual(actual.retriesForBusyAndInvalid, [2, 0])
  ```

- [x] `node --test tests/scoring-client-save.test.mjs tests/scoring-config.test.mjs tests/scoring-ui.test.mjs tests/scoring-save.test.mjs` を実行する。変更後は旧下書きが範囲外になり、競合後の保存再試行も止まる。
- [x] `Scoring.html` で旧設定のまま保存を完了するか、変更を保留して元の画面に留まるか選べるようにする。他タブに既に残る下書きには件数と戻り先を示す。失敗した行と理由を表示する。
- [x] `Code.gs` で取得失敗を識別し、`Scoring.html` で自動保存のロック取得失敗だけ1秒・3秒後に最大2回再試行する案とする。最新の対象・入力世代と一致する場合に限る。通常の手動保存で再開でき、競合・入力違反・別の書込エラーは繰り返さない。`docs/scoring.md` を更新。
- [x] 同じ試験を再実行して失敗0件を確認。保存が終わるまで設定は不変、連続失敗後も下書きと理由が残る。
- [x] 親が「開始行変更時の下書きと自動保存の再試行を保護」の差分を確認し、前半の統合コミット `91313f9` に記録。

### B5　⑦ 採点の入力制限とPCキー操作を一致させる

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Code.gs`、`Scoring.html`、`docs/scoring.md`

**入出力**　`handleKeydown(e)`、`saveCurrentRow(callback)`、自動保存、`scoringSaveRows(payload)` で有効テンプレートの `scorePolicy` を使用。サーバーで `scoringNormalizeScorePolicy_(policy,name)` の5枠を照合。

- [x] 「制限違反では点数も講評も書き込まない」の試験を追加する。許容値1・2・3に9を入力。貼付・自動保存・直接RPCも試す。別設定で10、0、負数、小数、IME中の入力、テンプレート差し替え、得点と講評の空欄を試す。

  ```js
  assert.deepEqual(actual.invalidRowWrites, [])
  assert.deepEqual(actual.validInputs, [10, 0, -1, 0.5])
  assert.deepEqual(actual.afterBlankScoreAndComment, [4, ''])
  ```

- [x] `node --test tests/scoring-template-policy.test.mjs tests/scoring-ui.test.mjs tests/scoring-client-save.test.mjs tests/scoring-save.test.mjs` を実行する。警告後も9を送信でき、複数桁の入力が上書きされる。
- [x] `Code.gs` は保存済みの有効テンプレートを要求ごとに一度解決。対象枠の違反を行単位で返し、講評も含め書込対象から外す。クライアントが送った許容値だけを信用しない。制限なしの既存運用も維持する。
- [x] `Scoring.html` は違反行を下書きに残して理由を表示。1桁専用の枠では高速入力を維持し、複数桁・負号・小数点が必要な枠は通常入力と貼付を通す。変換中や入力途中で確定しない。得点空欄は既存値維持と明示し、`docs/scoring.md` に記す。
- [x] 同じ試験を再実行して失敗0件を確認。不正値の保存0件、許可された数値をPCで入力できる。
- [x] 親が「採点の入力制限をキー操作と保存処理で統一」の差分を確認し、前半の統合コミット `91313f9` に記録。

## C　返却と日次処理の復旧

### C1　④ 送信行を再利用しても古い記録を引き継がない

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Code.gs`、`Administration.gs`

**入出力**　`clearSendSheet()` と `runAdminAction('clearSend')` が共通の `clearResolvedSendRows_(sheet,config,managed)` を利用。`previousSendErrors_()` の証拠を `returnIssues_` で検証。

- [x] 「旧IDでは新しい回答を済にできない」の試験を追加する。復旧済みの行をクリアし、同じ生徒の新しい回答に再利用する。先生のメモと未解決行を含め、旧エラー記録にだけ別回答の投稿IDがある例も用意する。

  ```js
  assert.equal(actual.falseRepairs, 0)
  assert.equal(actual.resolvedCellNote, '先生のメモ')
  assert.equal(actual.unresolvedEvidencePreserved, true)
  ```

- [x] `node --test tests/return-status.test.mjs tests/pipeline-reliability.test.mjs tests/admin-console.test.mjs` を実行する。クリア後に古いメモが残るか、旧投稿を使った誤修復が起きる。
- [x] 両方のクリア経路で、未確定の返却がある間は証拠を保護し、対象と解消方法を示す。クリアできる場合は内容と該当する `Turret返却確認` の行だけを取り除く。先生のメモ、別列、投稿済みの確定履歴を保持する。
- [x] 行番号とアドレスだけが一致する旧ログから投稿済みを確定しない。元回答・試行との対応が証明できなければ確認待ちにする。手で状態だけを「未」に戻しても結果不明の証拠を無視しない。
- [x] 同じ試験を再実行して失敗0件を確認。新規回答が通常処理でき、旧記録での誤修復と未確定行の二重投稿が0件。
- [x] 親が「送信シート再利用時の復旧メモと旧ログを分離」を確認し、後半の統合コミット `cdfddad` に記録。

### C2　⑤ 通常・定時・個別の投稿前後を保護する

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Code.gs`

**入出力**　`collectSendPreparationCandidates_(config,cache,guard,sendRecords)` と `legacyReturnConflict_(cache,config,id,name,row,email)` で同じ見出し規則を使う。`sendMessagesUnlocked_(request,scheduled)` の投稿・記録直前に `readCurrentReturn_(expected,phase) → {ok,reason}` を呼ぶ。

- [x] 「手編集後の投稿と誤った書き戻しを防ぐ」の試験を追加する。1件目の投稿中に2件目を済にする。行移動・元タブ削除・宛先変更・旧形式での列不足・本文変更・見出しの空白と重複・投稿成功後に行が入れ替わる例を作る。

  ```js
  assert.equal(actual.postsAfterSecondMarkedDone, 1)
  assert.equal(actual.writesToReplacement, 0)
  assert.deepEqual(actual.preparedForTrimAndCollision, [1, 0])
  ```

- [x] `node --test tests/direct-send-preparation.test.mjs tests/pipeline-reliability.test.mjs tests/return-status.test.mjs tests/pipeline-500.test.mjs` を実行する。定時・一括では2件目も投稿し、余分な空白で準備が無言で止まる。
- [x] `Code.gs` で見出しを前後空白除去後に一意に解決する。重複・不足はタブと対象列を示して保留。旧形式でも元シートや状態列が存在することを確認する。
- [x] 送信行、状態、元回答、クラス、宛先、準備済み本文を直前に読み直す。投稿前に対象と試行を記録し、成功後は元回答に対応する投稿IDを先に保持。元行・送信行への書き戻し前にそれぞれ再照合し、入れ替わっていたら書かずに要確認へ。強制終了を前後で模擬し、再開時の投稿回数を検証する。
- [x] 同じ試験を再実行して失敗0件を確認。手編集された行への投稿・書戻し0件、投稿済みならIDで追跡可能。
- [x] 親が「全返却経路で投稿前後の行と宛先を再確認」を確認し、後半の統合コミット `cdfddad` に記録。

### C3　投稿の拒否・結果不明・記録矛盾を区別する

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Code.gs`、`Setting.html`、`docs/returns.md`

**入出力**　`isClassroomRateLimitError_(error)`、`isClassroomRejectedError_(error)` が共通の分類を使う。`confirmedAnnouncement_(issue)` の結果を一致・一時失敗・不一致に分ける。`recoverReturn(request) → {status,message}` の `status` は `success / pending / error`。一括送信の従来の戻り値は維持。

- [x] 「結果不明を再投稿せず再送失敗を緑にしない」の試験を追加する。文字列・構造化エラー・矛盾した例外に対し、明示的な429・403、通信切断、5xxを模擬。投稿IDなし、一時的な取得失敗、異なる宛先、異なるクラス、重複ID、公開済み一致、再送失敗を試す。 表示色は完了、保留、失敗の順。

  ```js
  assert.deepEqual(actual.attemptsFor429ThenOk403Timeout500, [2, 1, 1, 1])
  assert.equal(actual.mismatchActionsAllowed, false)
  assert.deepEqual(actual.successStyles, [true, false, false])
  ```

- [x] `node --test tests/pipeline-reliability.test.mjs tests/return-status.test.mjs tests/admin-console.test.mjs tests/automation.test.mjs` を実行する。一部の構造化例外が不明に分類され、保留の再送結果も成功色になる。
- [x] `Code.gs` で確定した拒否だけを分類する。429は既存の最大3試行の範囲で待機し、継続する制限は後続の投稿を区切る。権限拒否の403は修正待ち。文脈が不明な数値、矛盾した情報、5xx、タイムアウトでは自動再投稿しない。`error.details.code` の実際の形式は別途検証する。
- [x] `Announcements.get(courseId,postId)` でID・公開状態・個人宛て・対象生徒が一致した時だけ自動修復する。明確な矛盾は次の画面取得まで状態を保持し、手動の「記録だけ直す」「再送」をサーバーでも拒否する。一時的な取得失敗は照合待ち。IDがなく結果不明なら先生が確認後に1件だけ処理できる。
- [x] `Setting.html` と `docs/returns.md` に完了・保留・失敗の文言と許可する操作を反映。返却結果をA1の分類へ渡す。投稿一覧検索を行わない試験、即時通知の24時間抑制、再送失敗時の画面更新も確認する。
- [x] 同じ試験を再実行して失敗0件を確認。一致時だけ自己修復、未確定時は再投稿0件、失敗を成功表示しない。
- [x] 親が「Classroomの照合と個別再送の結果を区別」を確認し、後半の統合コミット `cdfddad` に記録。

### C4　⑥ 日次の競合と時間切れから続行できるようにする

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Administration.gs`、`Code.gs`、`Setting.html`、`docs/returns.md`

**入出力**　`runManagedAutomation_(kind,event)`、`recordAutomationRun_(kind,status,startedAt,deliveryResult,errorDelta)` と `sendMessagesUnlocked_(request,scheduled=false,budget)` を接続。`budget` は締切・完了数・保留数・未着手数を持つ。再開用 `managedAutomationResume_(event)` が同じ実行単位を引き継ぐ。

- [x] 「未実行を記録し再開時に投稿を重複させない」の試験を追加する。準備・返却・通知のロック競合、同時起動、期限直前、投稿直後の中断、再開予約失敗、停止後の古い予約、日付変更、5分タイマーと同時の履歴更新を模擬する。 締切前に2件、再開時に残り3件を投稿できる5件のデータを使う。

  ```js
  assert.equal(actual.historyAfterBusy, '未実行')
  assert.deepEqual(actual.sentBeforeAndAfterResume, [2, 3])
  assert.equal(actual.duplicatePosts, 0)
  assert.equal(actual.runsAfterStop, 0)
  ```

- [x] `node --test tests/automation.test.mjs tests/pipeline-500.test.mjs tests/pipeline-reliability.test.mjs tests/return-status.test.mjs tests/form-deadlines.test.mjs` を実行する。ロック取得前に例外で終了し履歴が残らず、締切後も次の投稿を始める。
- [x] 日次処理だけロック待ちを設け、取得前の例外も捕捉。初期案は10秒待ち、競合時は当日中に1回再試行。未取得時は固有キーに未実行記録を残し、共通履歴をロックなしで上書きしない。有効な運用先・所有者・種別・実行日・トリガーIDだけを処理する。
- [x] 開始時点から270秒を仮の打切り目安として、次の照合・投稿や再試行の待機前に残時間を検査。成功前後の確定処理は維持。件数と状態を保存し、一括・個別の手動処理は残件を表示して終了。自動返却だけ未着手分を続行する。確定済み・結果不明・要確認は自動投稿しない。
- [x] 再開予約は同時に1つ、初期案は当日3回まで。進捗なし・上限・予約失敗では停止理由と残件を管理に出す。停止・設定変更時に予約を失効。準備より返却が先に走った場合の未処理も記録する。再開時は行番号だけに頼らず、元回答と試行を照合する。A1に未解決の運用障害を反映する。 `Setting.html` の直近の履歴と `docs/returns.md` に「未実行・継続待ち・完了・要確認・失敗」と残件の見方を追記する。
- [x] 同じ試験を再実行して失敗0件を確認。多重実行0件、処理前後で対象件数が一致し、停止後は再開しない。
- [x] 親が「定時処理の未実行と中断を記録し残件から再開」を確認し、後半の統合コミット `cdfddad` に記録。

## D　負荷軽減と運用の改善

### D1　名簿・管理履歴・送信準備の読み取りを減らす

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Code.gs`、`Administration.gs`

**入出力**　`readStudentRosterRecords_(sheet,values)`、`getManagedRecords_(operation,cache)`、`getAppSpreadsheet_()` の読取結果を同一処理内だけ共有。`canPrepareResponse_(status,sheet,row,column,key,email,note)` は取得済みメモを受け取れるようにする。

- [x] 「安全確認を保って重複取得を減らす」の試験を追加する。500名の投稿、要確認100件、全員返却済み、過去の投稿・成績履歴が大量にある環境を計測。処理中の名前・宛先・除外・名簿重複の追加、履歴の重複IDや破損も試す。

  ```js
  assert.ok(actual.fullRosterReads < 500)
  assert.equal(actual.noteBatchReadsForOneTab, 1)
  assert.equal(actual.returnedOnlyDisplayReadsForPreparation, 0)
  assert.equal(actual.unsafePosts, 0)
  ```

- [x] `node --test tests/pipeline-500.test.mjs tests/pipeline-reliability.test.mjs tests/direct-send-preparation.test.mjs tests/return-status.test.mjs tests/turret-performance.test.mjs tests/refinement-performance.test.mjs tests/scoring-performance.test.mjs` を実行する。投稿前の名簿全読込が500回、100行のメモは個別取得される。
- [x] 名簿全体を開始時に検証し、投稿直前は対象行と対象キーの一意性・変更を確認する。対象行だけでは見落とす別行の重複も試験し、安全を確認できない場合は必要範囲を再取得。削減できない場合も安全を優先して理由と実測値を残す。
- [x] `getManagedRecords_` の全件版を残し、種別・IDで必要部分だけ読む経路を構築。予約・回答受付・採点保存ごとに必要な種類を試験で固定する。行の物理位置、所有者、ID整合、重複検査を保ち、部分配列を全件前提の書込関数に渡さない。返却時の投稿履歴は省略しない。
- [x] `collectSendPreparationCandidates_` は候補があるタブだけ表示値をまとめて取得。`canPrepareResponse_` にはタブごとの `getNotes()` を渡す。管理・通知も同様にする。`openById` の重複は処理単位で減らす。実行をまたぐキャッシュ、確定処理や待機の一括削除は行わない。
- [x] 同じ試験を再実行して失敗0件を確認。同じ内容・同じ安全判定で読込件数とJSON変換数が減り、処理の前後差を報告できる。
- [x] 親が「返却と定時処理で名簿や履歴の重複取得を削減」を確認し、後半の統合コミット `cdfddad` に記録。

### D2　管理への切替・成績再チェック・採点比較を軽量化する

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Administration.gs`、`Code.gs`、`Setting.html`

**入出力**　`getAdminConsoleSnapshot(options)` に管理用の集計指定を追加。`getFormConsoleData(options)` と内部で共通の読取を使う。`gradeReadData_(base,strict,focusCourse,sheets,read)` には当該操作の読取情報を渡す。

- [x] 「管理集計を欠かさず同一取得を減らす」の試験を追加する。フォーム読込中に管理に移動、管理で情報更新、読込失敗時の自動実行停止、同一クラスの複数タブ、クラス未確定、保存直前の版変更を試す。

  ```js
  assert.deepEqual(actual.readsForGradeAndAdmin, [1, 1])
  assert.equal(actual.missingOverviewAfterSwitch, false)
  assert.equal(actual.stopAvailableOnReadError, true)
  ```

- [x] `node --test tests/console-efficiency.test.mjs tests/web-console.test.mjs tests/grade-sheet-check.test.mjs tests/grade-export-storage.test.mjs tests/scoring-duplicates.test.mjs tests/scoring-performance.test.mjs tests/turret-performance.test.mjs` を実行する。再チェック時に管理記録を3回、管理の更新時に2回読み、切替時には集計が欠ける。
- [x] `Administration.gs` で同じロック内の管理記録・対応表・対象タブ・送信表を共用。通常の読取は各1回を目標とし、保存直前の再検査は別に数える。管理の集計に失敗しても自動実行の状態と停止操作を返す。
- [x] `Setting.html` の `refreshFormsInBackground()` は集計なしの先行通信で足りない情報だけを一度追加取得し、古い結果で上書きしない。`Code.gs` の `scoringGetComparison(params)` と `scoringChooseResponses(payload)` で `focusTarget` を使い、確定した別クラスだけを除く。
- [x] 同じ試験を再実行して失敗0件を確認。管理の集計が初回から出て、同一クラスの別タブや未確定の比較を失わない。
- [x] 親が「管理と成績の重複読込を減らし採点比較の対象を絞る」を確認し、後半の統合コミット `cdfddad` に記録。

### D3　予約確認の繰り返しと次期コピーの失敗に対応する

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Administration.gs`、`Setting.html`、`docs/forms.md`、`docs/setup.md`

**入出力**　`managedFormScheduleTick_(event)` で `applyManagedMaterialState_(record,post)` を使う。`createNextOperation(name,folder,fingerprint)` では `stage`、`copyId` と初期化の失敗箇所から安全な案内を返す。

- [x] 「削除済み資料を照会し続けず複製を再初期化しない」の試験を追加する。削除済み、予約解除、予約変更、通信障害の連続、受付終了時刻の到来を模擬。新期間の複製先で回答タブ削除だけを失敗させ、新回答がある状態で再実行する。

  ```js
  assert.deepEqual(actual.laterPollsForDeletedAndCancelled, [0, 0])
  assert.equal(actual.closedOnTime, true)
  assert.deepEqual(actual.deletesOnSourceAndRetry, [0, 0])
  ```

- [x] `node --test tests/material-scheduling.test.mjs tests/publication-window.test.mjs tests/form-deadlines.test.mjs tests/web-console.test.mjs tests/ui-dialog-contract.test.mjs tests/automation.test.mjs` を実行する。削除済み資料を毎回確認し、コピー途中に失敗すると停止箇所が不明になる。
- [x] 公開・削除・予約解除・変更を区別し、確定済みの照会を止める。通信エラーは削除扱いにしない。連続時は資料の再確認間隔を5分、15分、60分へ延ばす案とし、管理とA1に理由を示す。受付終了は優先し、再確認間隔の影響を受けないようにする。 `Setting.html` では管理画面に停止理由を表示する。
- [x] 次期コピーでは操作前に複製先IDと対象を確認し、失敗時は対象タブ・進行段階・複製先へのリンクと再確認手順を示す。`sanitizing` のまま停止したら再削除も再複製もしない。元の運用先と新しい回答を保護する。`docs/forms.md` と `docs/setup.md` に復旧手順を記す。
- [x] 同じ試験を再実行して失敗0件を確認。繰り返し照会が止まり、受付終了を維持し、コピー失敗時も元データと新回答を保持。
- [x] 親が「公開予約の状態反映と次期複製の復旧案内を改善」を確認し、後半の統合コミット `cdfddad` に記録。

### D4　旧投稿画面の不要な処理だけを整理する

**Orca実装**　GPT-6.3 Astra（high）　　**変更対象**　`Setting.html`

**入出力**　`readCurrent()`、`[data-form-operation]`、投稿ボード、予約・一括変更と再開処理の参照を追う。現行のRPC名・引数・データ属性は維持。

- [x] 「現行ボードの下書きと再開処理を維持する」の試験を追加する。投稿ボードで下書き作成→一括変更→予約→画面切替→再開を行い、保存値と送信要求の一致を固定する。直接参照・動的セレクター・テスト・旧設定からの参照も調べる。

  ```js
  assert.deepEqual(actual.savedDraft, expectedDraft)
  assert.deepEqual(actual.requests, expectedRequests)
  ```

- [x] `node --test tests/publication-board.test.mjs tests/publishing-layout.test.mjs tests/scheduling-ui.test.mjs tests/material-registration-ui.test.mjs tests/form-settings-ui.test.mjs tests/admin-console.test.mjs tests/ui-dialog-contract.test.mjs` を実行する。この工程は挙動維持が目的。変更前に現行ボードのテストが通ることを確認する。
- [x] Ponytail の手順で未使用と証明できた入力取得・描画・分岐だけを削る。参照が残る箇所は残し理由を記載。削減行数は目標にしない。
- [x] 同じ試験を再実行して失敗0件を確認。変更前後で投稿・一括処理・予約・設定保存の結果が同じ。
- [x] 親が「未使用の旧投稿画面処理を整理」を確認し、後半の統合コミット `cdfddad` に記録。

主実装の GPT-6.3 Astra（high）がC・Dと前半指摘の修正を同じファイルで行い、親が共通の処理と回帰テストをまとめて記録した。後半の監査対象は `91313f9..cdfddad`。

## E　統合試験と完了判定

親セッションが統合を担当する。Gemini 4 Neon（high）が補助検証を行い、GPT-6.3 Astra（high）が修正を担当する。

- [x] Aの後、架空の2クラスでメール例の件数を再現する。詳細のオン・オフ両方で件名と本文にURLやボタンがないこと、詳細オンでPCでの対処を読み取れることを確認する。未採点の解消、登録先の変更、重複トリガー、0件、送信結果不明を確認する。
- [x] Bの後、PC版Chromiumで採点入力・保存を確認し、架空データを使ったローカルの通し試験で「採点 → 保存失敗 → 再保存 → 出力前チェック → 採否決定 → 関連タブの色消去 → 情報更新 → CSV」を確認する。①の新しい制約なし、②の新しい停止対象は保存途中の採用行のみ。
- [x] A・Bの差分を Gemini が確認する。未採点と採否待ちの二重集計、旧宛先への誤配信、PCでの対処の分かりやすさ、保存途中の採用行だけで出力を止める条件を検証し、親が結果を確認する。
- [x] Cの後、架空の投稿で「定時送信 → 投稿後の記録だけ失敗 → 次回のID照合 → 表示修復 → 翌日のメールから消える」を確認。IDなしでは先生が選ぶまで投稿0件、再送を選んでも対象の1件だけ。異なる宛先の投稿には確定・再送とも0件。
- [x] Dの後、同じ500名と履歴増加データで前後を比較する。名簿全読込、取得行数、メモ、履歴JSON変換、表示値、ブックを開く回数、`flush`、待機指定、実行途中の残件を `docs/testing.md` に記録。基準はループ内の名簿全読込500回・確定処理1,000回・固定待機指定計60秒。模擬環境での呼出数と実GASの通信時間は分けて扱う。
- [x] C・Dの差分を Gemini が確認する。投稿後の中断・再開、明確な宛先不一致、重複登録、負荷試験の測定条件を検証し、親が結果を確認する。
- [x] 親が基点からの全差分と指摘の解決状況を確認する。追加監査の条件に該当する場合は対象を絞り、担当と判断を記録する。未解決の重大な指摘があれば完了にしない。
- [x] 親が `node --test` の失敗0件と `git diff --check 0cc3ae3..HEAD` を確認する。新規スキップ・配置ファイル追加・マニフェストの権限追加がないことを確認。PCブラウザで入力・タブ切替・エラー表示と復旧後の文言を確認する。
- [x] `README.md`、`docs/setup.md`、`docs/returns.md`、`docs/scoring.md`、`docs/grade-export.md`、`docs/forms.md` の説明が現行画面と一致することを確認し、`README.md` と `docs/testing.md` の統合分をコミットする。変更と照合済みの計画書を残す。
- [x] 実装依頼後のGit作業では、親が今回の変更だけを対象に作業ブランチと追跡先を確認して通常の `git push` を行う。結果・SHA・README更新・未検証事項を記録する。本番GASの更新は含めない。

親による最終再試験は1,453件成功、失敗・スキップ0件。Chromiumの1366×900で宛先と通知設定、警告から通常表示への復帰、設定画面への切替、採点入力と保存を確認した。回答シートとCSV、投稿後の失敗・自動修復はローカルの模擬環境で確認した。

### 実機でのみ検証できる項目

次の3件はローカル検証と別に扱う。検証用の環境と許可がある場合にのみ架空データで行い、未実施ならチェックを付けず、確認した範囲を限定して報告する。

- [ ] Classroom の実際の拒否例外で、ステータスと理由がどの項目に入るか確認する。個人情報を含む例外原文を保存しない。目的のために大量の拒否を発生させない。
- [ ] 実GASで返却件数ごとの経過時間、ロック競合、再開の余裕を計測する。270秒・再試行回数など仮の値は計測結果で調整する。所要時間の短縮率は測定前に断定しない。
- [ ] ダミーフォームを連携した検証用スプレッドシートを複製し、コピー先の連携・残るタブ・失敗時の案内と復旧手順を照合する。

**戻し方**　定期メールだけ止める場合は通知をオフにして時間帯を更新し、準備・返却の稼働を確認する。返却障害が疑われる場合は自動実行を停止し、未確定の証拠と投稿IDを保持して照合する。再開予約の失効を確認してから影響のある変更だけを戻す。旧版に戻すために履歴消去や一括再送は行わない。

## 前半レビューの追加検証記録（2026-12-23）

親が確認したGeminiの指摘を、後半の作業ツリー上で再現した。関連10ファイルを対象にした `node --test` は修正前252件中12件失敗、修正後252件成功。以下は架空データによるローカル試験の結果で、実機確認とEの統合判定は別に行う。

- B3　読込と保存の見出しを生値で統一し、日付と数値の見出しで元回答版が一致することを確認。有限の得点だけを比較時に数値表記に揃えた。`4.0`、`04`、`0.50` を数値として読み戻した場合に、応答消失後の再送は書込0回、直後の再編集と部分保存の再試行は成功。講評の `4.0` と `4` は別の内容として扱い、空欄での得点保持と講評消去を維持。
- A1　氏名・追加の取込列・メール・状態の欠落を個別に再現。必要列不足はタブごとに1件、対応する送信記録の「元回答なし」は0件。氏名・追加列がなくても未採点と結果不明を集計できることを確認。
- A2・A3　通知履歴が壊れたJSON、空オブジェクト、nullの場合はいずれも警告を表示し、送信0件で停止操作を維持。通知トリガー欠損などの警告がある場合は緑の稼働表示を抑止。宛先の確認解除は設定の保存成功後に行い、保存例外で元に戻った場合は元の確認記録と宛先を維持。旧宛先から変更した後、元の宛先に戻しても再確認が必要なことを再試験した。

## 後半の独立監査と追加検証

Gemini 4 Neon（high）が前半3点の修正を確認。後半の指摘を親が確認し、主実装担当 GPT-6.3 Astra（high）へ再現と修正を依頼した。

- [x] 送信表のクリア後、同じ生徒の別の回答を同じ行に準備した場合の誤停止を防ぐ。旧ログの保持と、未解決行の二重投稿防止を両立する。
- [x] 外部で削除・予約解除が確定した資料を毎日の警告から外す。確認できない資料は引き続き案内する。
- [x] 利用制限で止めた当該行と残件を正しく案内する。期限到達時と再開時の未処理件数も検査する。
- [x] 500名の同一データでもう一度計測し、投稿前後の再確認と呼出回数の両面から検証する。

後半の指摘を反映し、クリア前のエラー履歴と新規回答の分離、削除済み・予約解除の通常表示、利用制限で未投稿に戻った行の計上を確認した。投稿直前に時間切れになった場合も投稿を行わず、単独再送では元の確認状態を維持する。架空の500人分の投稿先・本文は前半とすべて一致し、投稿IDを500件記録した。再照合のため前半より読取回数は多いが、`cdfddad` から回答と送信表の重複読取を計2,000回削減した。詳細は [検証記録](https://github.com/takikomirice/turret/blob/e530d34/docs/testing.md) に記載した。

実装と手順書は `0325c13`、`91313f9`、`cdfddad`、`e530d34` の順にコミットし、`turret/fix/return-status-recovery` への通常プッシュと先端の一致を確認した。READMEを更新し、配置対象は5ファイル、マニフェストは変更なし。実機確認3項目に加え、実際のトリガー発火とメールの到達は未確認。本番への反映と実送信は行っていない。
