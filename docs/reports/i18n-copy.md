# Turret 日英の文言台帳

原稿一致 18/18場面・用語 22/22、辞書 1240キー・1249対訳、未翻訳候補 1826件、辞書の未監査 1204件

## 読み方

- [原稿と用語表](../superpowers/specs/2026-12-24-turret-i18n.md)と[採否](2026-12-24-turret-copy-review.md)に対応する。判定は原稿の静的読解に限る。画面での利用と実機検証は別途確認する。
- 04・11・12 と用語はラベル単位に分割。13 と 15 は例示のクラス名と数値だけを変数に置き換え、原稿と一致する単複だけに元の判定を適用する。# 以降は英語の件数順（13 は残件・未着手、15 は未採点・重複組）。
- 通常検査は node tools/check-copy.mjs。更新は --write。末尾の追加監査記録に ID と照合値・版・両者の判定・採否を記入して再生成する。--strict は未翻訳・未監査も拒否する。
- 旧文言は同じファイル・種類・原文・変数の候補をまとめ、初出直前の関数名と現行の行番号を示す。場所ごとの辞書移行までは既訳と同文でも候補に残す。訳が必要な全文数とは異なる。
- 日本語を含む固定文字列と、画面本文・表示属性・代表的な出力先の英語を簡易走査する。HTML断片と連結は分割され、隣接する識別子は変数候補、複雑な式は value となる。正規表現、エスケープ、複数行、間接参照、英語だけの値、記号には漏れや誤検出がある。内部判定との兼用・語順・単複の自然さは移行時に確認する。

## 対象外と理由

- 利用者の氏名・クラス名・回答・質問・講評・返却本文や外部の列名は本人の原文を保つ。実データは読み込まない。
- ID・内部キー・関数名・数式・署名・差し込み識別子は互換性を保つ。表示と兼用の日本語定数は判別できるまで候補に残す。
- 採点の Enter・Esc はキーボード上のキー名を保つ。
- 過去ログ・既存シートの値は履歴を保存する。実行ログ専用の直接出力、開発用注釈とスタイルは画面文言の対象外。
- MIT ライセンスと著作権表示は英語原文を維持する。辞書自体は二重計上を避けて別表にする。

## 登録済み対訳

|ID|出典|利用場面|原文|変数|日本語修正|英語案|監査版|Neon|Opus|採否|
|---|---|---|---|---|---|---|---|---|---|---|
|sheet.logNeeded|Code.gs ef62bef25d9951be|sheet.logNeeded|投稿結果の確認に必要なエラー履歴が残っています。管理画面で送信記録を確認してからクリアしてください。|—|投稿結果の確認に必要なエラー履歴が残っています。管理画面で送信記録を確認してからクリアしてください。|Some errors are the only record of a posting attempt. Resolve those posts in Manage before clearing the log.|—|未|未|未監査|
|sheet.ready|Code.gs b1ef1ddc58e4e64a|sheet.ready|必要なシートを準備しました（クラス一覧・生徒一覧・採点テンプレ・対応表・送信シート・エラー・システム管理）。|—|必要なシートを準備しました（クラス一覧・生徒一覧・採点テンプレ・対応表・送信シート・エラー・システム管理）。|The Turret sheets are ready.|—|未|未|未監査|
|setting.sheetLanguageLabel|Code.gs e3373d8ff89d98ba|setting.sheetLanguageLabel|シートの言語|—|シートの言語|Sheet language|—|未|未|未監査|
|setting.prepareSheets|Code.gs cb93d8d7e74a8baf|setting.prepareSheets|必要なシートを準備|—|必要なシートを準備|Set up sheets|—|未|未|未監査|
|setting.createBook|Code.gs 8c84c75efa88db05|setting.createBook|スプレッドシートを作成|—|スプレッドシートを作成|Create spreadsheet|—|未|未|未監査|
|setting.operationName|Code.gs f8166fea398201cf|setting.operationName|運用名|—|運用名|Spreadsheet name|—|未|未|未監査|
|setting.operationExample|Code.gs 1b7541359abaa741|setting.operationExample|例：化学・1学期中間|—|例：化学・1学期中間|Example: Chemistry midterm|—|未|未|未監査|
|setting.createIntro|Code.gs 8e15a63b925e540c|setting.createIntro|この管理画面用のスプレッドシートを作成します。|—|この管理画面用のスプレッドシートを作成します。|Create a spreadsheet for this Turret setup.|—|未|未|未監査|
|setting.existingBook|Code.gs de90e8ebb8bf025d|setting.existingBook|既存のturretスプシがある場合は、そのメニューの「管理画面を開く」を先に実行してください。|—|既存のturretスプシがある場合は、そのメニューの「管理画面を開く」を先に実行してください。|If you already use Turret, open that spreadsheet and select Turret → Open settings first.|—|未|未|未監査|
|setting.separateProject|Code.gs dc1f90929df8b020|setting.separateProject|独立GASから新規作成する場合は1プロジェクト1運用です。次期間は別GASへ5ファイルを配置し、設定JSONを再利用します。|—|独立GASから新規作成する場合は1プロジェクト1運用です。次期間は別GASへ5ファイルを配置し、設定JSONを再利用します。|Each standalone Apps Script project manages one spreadsheet. For the next term, add the five files to another project and import your settings JSON.|—|未|未|未監査|
|sheet.menu.title|Code.gs 19079dddc11ee98f|sheet.menu.title|操作画面|—|操作画面|Turret|—|未|未|未監査|
|sheet.menu.settings|Code.gs 08b66ddfc936fb1d|sheet.menu.settings|管理画面を開く|—|管理画面を開く|Open settings|—|未|未|未監査|
|sheet.menu.scoring|Code.gs 07e7a7fb0a6fa681|sheet.menu.scoring|採点画面を開く|—|採点画面を開く|Open grading|—|未|未|未監査|
|sheet.menu.templates|Code.gs 8888aaae5822f0c2|sheet.menu.templates|採点テンプレ作成画面へ|—|採点テンプレ作成画面へ|Create grading templates|—|未|未|未監査|
|sheet.menu.recheck|Code.gs 12de5254b70eddcf|sheet.menu.recheck|このシートを再チェック|—|このシートを再チェック|Recheck this sheet|—|未|未|未監査|
|sheet.menu.adopt|Code.gs d560750228ed1db7|sheet.menu.adopt|選択した回答を採用|—|選択した回答を採用|Use selected response|—|未|未|未監査|
|sheet.menu.extra|Code.gs a84e76a8c77f96cf|sheet.menu.extra|選択した授業日を予定外として残す|—|選択した授業日を予定外として残す|Keep selected date as unscheduled|—|未|未|未監査|
|sheet.gradeNumber|Code.gs c09e5333b68afa9f|sheet.gradeNumber|出席番号|—|出席番号|Student number|—|未|未|未監査|
|sheet.gradeExtra|Code.gs 315e7f68a484b61b|sheet.gradeExtra|（予定外）|—|（予定外）| (Unscheduled)|—|未|未|未監査|
|sheet.gradeSlot|Code.gs b8b40b12f2afe030|sheet.gradeSlot|（{slot}回目）|slot|（{slot}回目）| (Session {slot})|—|未|未|未監査|
|sheet.materialRetry|Code.gs 4ab593228f769197|sheet.materialRetry|資料の予約状態を確認できません。{minutes}分後に再確認します。|minutes|資料の予約状態を確認できません。{minutes}分後に再確認します。|Couldn’t check the scheduled material. Turret will retry in {minutes} minutes.|—|未|未|未監査|
|sheet.classes|Code.gs d6ee22336956208d|sheet.classes|クラス一覧|—|クラス一覧|Classes|—|未|未|未監査|
|sheet.mapping|Code.gs 1f217bacb57a2e24|sheet.mapping|対応表|—|対応表|Response mapping|—|未|未|未監査|
|sheet.errors|Code.gs 7dd14acdc55adabc|sheet.errors|エラー|—|エラー|Errors|—|未|未|未監査|
|sheet.system|Code.gs 9ac74be773e621b5|sheet.system|システム管理|—|システム管理|System records|—|未|未|未監査|
|sheet.evaluation|Code.gs 243dae321b506e44|sheet.evaluation|評価データ|—|評価データ|Grade data|—|未|未|未監査|
|sheet.templates|Code.gs 3d60139d30e27cf8|sheet.templates|採点テンプレ|—|採点テンプレ|Grading templates|—|未|未|未監査|
|sheet.oldSystem|Code.gs 02da3f204daa50c1|sheet.oldSystem|フォーム管理|—|フォーム管理|Form records|—|未|未|未監査|
|sheet.className|Code.gs c29cba9691f183ea|sheet.className|クラス名|—|クラス名|Class name|—|未|未|未監査|
|sheet.courseId|Code.gs ad99a9dedeecda72|sheet.courseId|コースID|—|コースID|Course ID|—|未|未|未監査|
|sheet.sync|Code.gs e195a9c631b1b673|sheet.sync|同期対象(1)|—|同期対象(1)|Sync (1)|—|未|未|未監査|
|sheet.number|Code.gs 9532372b115200df|sheet.number|出席番号（任意）|—|出席番号（任意）|Student number (optional)|—|未|未|未監査|
|sheet.name|Code.gs 50ba8ca993578109|sheet.name|名前|—|名前|Name|—|未|未|未監査|
|sheet.exclude|Code.gs fbd5638a70ca3d6a|sheet.exclude|除外(1)|—|除外(1)|Exclude (1)|—|未|未|未監査|
|sheet.sourceId|Code.gs 0610848bcc83ce5a|sheet.sourceId|元SS_ID|—|元SS_ID|Source spreadsheet ID|—|未|未|未監査|
|sheet.sourceBook|Code.gs 50fba14b26204784|sheet.sourceBook|元スプシ名|—|元スプシ名|Source spreadsheet|—|未|未|未監査|
|sheet.sourceName|Code.gs b0a523fb313cce05|sheet.sourceName|元シート名|—|元シート名|Source sheet|—|未|未|未監査|
|sheet.sourceRow|Code.gs 877b220b670b4453|sheet.sourceRow|元行番号|—|元行番号|Source row|—|未|未|未監査|
|sheet.note|Code.gs 2a27f19dea3280a2|sheet.note|メモ|—|メモ|Notes|—|未|未|未監査|
|sheet.time|Code.gs 342e00b2067637a8|sheet.time|タイムスタンプ|—|タイムスタンプ|Timestamp|—|未|未|未監査|
|sheet.tab|Code.gs d92178454ba71839|sheet.tab|シート名|—|シート名|Sheet name|—|未|未|未監査|
|sheet.row|Code.gs be46abcc9b72f412|sheet.row|行番号|—|行番号|Row number|—|未|未|未監査|
|sheet.errorType|Code.gs a195e9a34e8c36ca|sheet.errorType|エラー種別|—|エラー種別|Error type|—|未|未|未監査|
|sheet.errorMessage|Code.gs 37da9dee201f713f|sheet.errorMessage|エラーメッセージ|—|エラーメッセージ|Error message|—|未|未|未監査|
|sheet.kind|Code.gs 433ca44f8b36f028|sheet.kind|種別|—|種別|Type|—|未|未|未監査|
|sheet.content|Code.gs fb4e7b9432127ef5|sheet.content|内容(JSON)|—|内容(JSON)|Content (JSON)|—|未|未|未監査|
|sheet.process|Code.gs dec451879ee23e12|sheet.process|処理状態|—|処理状態|Processing status|—|未|未|未監査|
|sheet.body|Code.gs ae897232c6b9545d|sheet.body|返信本文|—|返信本文|Feedback message|—|未|未|未監査|
|sheet.management|Code.gs cbc8bb77bb860d48|sheet.management|管理|—|管理|Turret records|—|未|未|未監査|
|sheet.review|Code.gs ba1982e2b3e0b6ff|sheet.review|要確認|—|要確認|Needs review|—|未|未|未監査|
|sheet.waiting|Code.gs 4f8a726c8ba9a0a0|sheet.waiting|送信待ち|—|送信待ち|Ready to post|—|未|未|未監査|
|sheet.prepared|Code.gs 96168237160cc94c|sheet.prepared|準備〇|—|準備〇|Prepared|—|未|未|未監査|
|sheet.failed|Code.gs 3671b52e66f3e814|sheet.failed|準備×|—|準備×|Preparation failed|—|未|未|未監査|
|sheet.error|Code.gs 4eb9cf85ca1c3214|sheet.error|エラー|—|エラー|Error|—|未|未|未監査|
|sheet.templateName|Code.gs c90ae50dada93483|sheet.templateName|テンプレート名|—|テンプレート名|Template name|—|未|未|未監査|
|sheet.slot|Code.gs 69a3ebcc119df042|sheet.slot|枠{index}|index|枠{index}|Score {index}|—|未|未|未監査|
|sheet.output|Code.gs f42810a1886f038a|sheet.output|出力{index}|index|出力{index}|Output {index}|—|未|未|未監査|
|sheet.visible|Code.gs d9aca63e4e16ae80|sheet.visible|出力{index}を表示|index|出力{index}を表示|Show output {index}|—|未|未|未監査|
|sheet.enabled|Code.gs 9cee2bd91d60e203|sheet.enabled|使用する|—|使用する|Enabled|—|未|未|未監査|
|sheet.templateNote|Code.gs 5494663124cf36a2|sheet.templateNote|同じ名前の行が1つのテンプレートです。名前変更・複製は編集画面で行うと入力制限も引き継ぎます。|—|同じ名前の行が1つのテンプレートです。名前変更・複製は編集画面で行うと入力制限も引き継ぎます。|Rows with the same name form one template. Rename or duplicate it in the editor to keep score restrictions.|—|未|未|未監査|
|sheet.slotNote|Code.gs 00f135e574726072|sheet.slotNote|枠{index}の条件。空欄は条件なし。数値の一致、&gt;、&gt;=、&lt;、&lt;= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。|index|枠{index}の条件。空欄は条件なし。数値の一致、&gt;、&gt;=、&lt;、&lt;= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。|Condition for score {index}. Leave blank for no condition. Use a number, &gt;, &gt;=, &lt; or &lt;=. All conditions in a row must match. A blank score is different from 0 and matches no numeric condition. Set score restrictions in the editor.|—|未|未|未監査|
|sheet.outputNote|Code.gs c5ef4fcff353d45f|sheet.outputNote|出力{index}の文言。上から最初に一致する空欄でない文言を採用します。空欄ならその出力だけ次の行へ進み、0は文言として出力します。該当なしは空欄です。{枠1}〜{枠5}、{合計}が使えます。|index|出力{index}の文言。上から最初に一致する空欄でない文言を採用します。空欄ならその出力だけ次の行へ進み、0は文言として出力します。該当なしは空欄です。{枠1}〜{枠5}、{合計}が使えます。|Text for output {index}. Use the first nonblank match from the top. Skip blanks for this output only and keep 0 as text. If nothing matches, leave blank. Use {枠1} through {枠5} and {合計} to insert scores.|—|未|未|未監査|
|sheet.visibleNote|Code.gs 46e52defce44515f|sheet.visibleNote|出力{index}を採点画面の条件一覧に表示するか。空欄・1・はいは表示、0・いいえは非表示。非表示でも出力の生成と保存は行います。|index|出力{index}を採点画面の条件一覧に表示するか。空欄・1・はいは表示、0・いいえは非表示。非表示でも出力の生成と保存は行います。|Show output {index} in the list of grading conditions. Blank, 1 or はい shows it. 0 or いいえ hides it. Hidden outputs are still generated and saved.|—|未|未|未監査|
|sheet.enabledNote|Code.gs 84c8fc57ccdf39d3|sheet.enabledNote|この行を使うか。空欄・1・はいは使用、0・いいえは不使用。不使用の行は採点に使いません。|—|この行を使うか。空欄・1・はいは使用、0・いいえは不使用。不使用の行は採点に使いません。|Use this row if blank, 1 or はい. Skip the row if 0 or いいえ.|—|未|未|未監査|
|sheet.conflict|Code.gs 82821b91cf0c09be|sheet.conflict|候補：{names}。シートの言語または構成を確認してください。変更せずに停止しました。|names|候補：{names}。シートの言語または構成を確認してください。変更せずに停止しました。|Check the sheet language and headers for {names}. No changes were made.|—|未|未|未監査|
|sheet.languageSave|Code.gs 7940054ec741e3a3|sheet.languageSave|シート言語の保存を確認できません。ブックの設定を確認してください。|—|シート言語の保存を確認できません。ブックの設定を確認してください。|Couldn’t confirm the sheet language was saved. Check the spreadsheet settings.|—|未|未|未監査|
|sheet.recoverConfig|Code.gs 7577f11bb2978b22|sheet.recoverConfig|内部設定を復旧してからシートを準備してください。|—|内部設定を復旧してからシートを準備してください。|Restore the saved settings before setting up the sheets.|—|未|未|未監査|
|setting.unknownBook|Code.gs b1585f5d07f81edc|setting.unknownBook|Turret の管理タブが見つかりません。元の回答はそのまま残してください。新しく始める場合は空のブックでシートの言語を選んでください。元の回答は自動では接続されません。|—|Turret の管理タブが見つかりません。元の回答はそのまま残してください。新しく始める場合は空のブックでシートの言語を選んでください。元の回答は自動では接続されません。|No Turret sheets were found. Leave the original responses in place. For a new setup, choose the sheet language in a blank spreadsheet. Turret won’t automatically connect to your existing responses.|—|未|未|未監査|
|sheet.bindingConflict|Code.gs e0da733041935667|sheet.bindingConflict|列が見つからないか重複しています。列の設定と見出しを確認してください。候補：{names}|names|列が見つからないか重複しています。列の設定と見出しを確認してください。候補：{names}|A column is missing or ambiguous. Check the column settings and headers for {names}.|—|未|未|未監査|
|sheet.dateQuestion|Code.gs 24bf7ec246071c0f|sheet.dateQuestion|授業の日付を入力してください|—|授業の日付を入力してください|Enter the class date|—|未|未|未監査|
|setting.fixedColumns|Code.gs 46072e79d798ab42|setting.fixedColumns|システム専用列：{management} / {status}（自動作成・列名変更不可）　本文の保存列：{body}（固定）|body, management, status|システム専用列：{management} / {status}（自動作成・列名変更不可）　本文の保存列：{body}（固定）|Turret creates and manages {management} / {status}. The message column is {body}. These column names are fixed.|—|未|未|未監査|
|sheet.formTemplate|Code.gs bea4e1128bbcea9d|sheet.formTemplate|turret ひな形|—|turret ひな形|Turret template|—|未|未|未監査|
|sheet.dateHelp|Code.gs 182e5a9113f087c4|sheet.dateHelp|回答する日ではなく、振り返りの対象となる授業の日付を入力してください。|—|回答する日ではなく、振り返りの対象となる授業の日付を入力してください。|Enter the date of the class you are reflecting on, even if you are responding on a different day.|—|未|未|未監査|
|sheet.importColumns|Code.gs fdb4e24feac14b0b|sheet.importColumns|読み込み先の列を確認し、異なる見出しは列の設定で指定し直してください。対象：{names}|names|読み込み先の列を確認し、異なる見出しは列の設定で指定し直してください。対象：{names}|Check the destination columns. Update the column settings for any headings that differ. Check {names}.|—|未|未|未監査|
|setting.next|Code.gs bb18caeaf590c433|setting.next|次へ：{step}|step|次へ：{step}|Next: {step}|—|未|未|未監査|
|setting.back|Code.gs 558f8f00d0c24924|setting.back|戻る|—|戻る|Back|—|未|未|未監査|
|setting.backToPrevious|Code.gs 9bca6c7116fb5c2d|setting.backToPrevious|前の画面に戻る|—|前の画面に戻る|Back to previous screen|—|未|未|未監査|
|setting.backToCheck|Code.gs e118ffa9f030138a|setting.backToCheck|出力前チェックへ戻る|—|出力前チェックへ戻る|Back to checks|—|未|未|未監査|
|setting.gradeNext1|Code.gs e58ebbb452775ecd|setting.gradeNext1|列と並び順へ →|—|列と並び順へ →|Columns and order →|—|未|未|未監査|
|setting.gradeNext2|Code.gs c8119e1d9e378999|setting.gradeNext2|出力前チェックを実行 →|—|出力前チェックを実行 →|Check grades →|—|未|未|未監査|
|setting.gradeNext3|Code.gs b199b15f9c667861|setting.gradeNext3|出力プレビューへ →|—|出力プレビューへ →|Preview export →|—|未|未|未監査|
|setting.maintenance|Code.gs 079cf25f145fd588|setting.maintenance|メンテナンス|—|メンテナンス|Maintenance|—|未|未|未監査|
|setting.automationSettings|Code.gs 4dd8016381d021a2|setting.automationSettings|自動実行の設定|—|自動実行の設定|Automation settings|—|未|未|未監査|
|scoring.saveHint|Code.gs c543cad883ab93cf|scoring.saveHint|未送信の差分をまとめてGASへ保存|—|未送信の差分をまとめてGASへ保存|Save all pending grading changes to the sheet|—|未|未|未監査|
|scoring.namesHint|Code.gs df9d4a87f67e34a2|scoring.namesHint|名前の自動表示を設定・修復（初回・異常時のみ）|—|名前の自動表示を設定・修復（初回・異常時のみ）|Set up or repair automatic names at first use or if names are missing|—|未|未|未監査|
|common.language|Code.gs 799d627a27cf9439|common.language|言語|—|言語|Language|—|未|未|未監査|
|common.japanese|Code.gs 1229f8f6c132b13c|common.japanese|日本語|—|日本語|日本語|—|未|未|未監査|
|common.english|Code.gs 0f0dbcc702ec062e|common.english|English|—|English|English|—|未|未|未監査|
|common.theme|Code.gs bd5ba110bf2ce3c5|common.theme|外観|—|外観|Appearance|—|未|未|未監査|
|common.unsaved|Code.gs 8686c5f0e7b78897|common.unsaved|表示設定は未保存です。|—|表示設定は未保存です。|Display settings haven’t been saved.|—|未|未|未監査|
|common.loadFailed|Code.gs f38d98e2155dcff2|common.loadFailed|表示設定を読み込めません。|—|表示設定を読み込めません。|Couldn’t load display settings.|—|未|未|未監査|
|common.retry|Code.gs d0dc0233296183c9|common.retry|再試行|—|再試行|Try again|—|未|未|未監査|
|common.close|Code.gs d4ad70fccc0ae075|common.close|閉じる|—|閉じる|Close|—|未|未|未監査|
|common.navigation|Code.gs 4ca902919ca2cd21|common.navigation|画面の移動|—|画面の移動|Navigation|—|未|未|未監査|
|common.adminLink|Code.gs 240ab7a61eb75fdf|common.adminLink|管理画面|—|管理画面|Manage|—|未|未|未監査|
|common.gradingLink|Code.gs 16e29f929d9a3eb4|common.gradingLink|採点画面|—|採点画面|Grading|—|未|未|未監査|
|common.workbook|Code.gs dd17d6119b44c81b|common.workbook|運用スプレッドシート|—|運用スプレッドシート|Turret spreadsheet|—|未|未|未監査|
|setting.title|Code.gs 7533a4698d8bea95|setting.title|自動送信の設定と管理|—|自動送信の設定と管理|Turret – Settings and management|—|未|未|未監査|
|setting.nav|Code.gs 35c1ef652c15ae95|setting.nav|管理メニュー|—|管理メニュー|Main menu|—|未|未|未監査|
|setting.profile|Code.gs 35de62498ddb1103|setting.profile|設定を保存・出力|—|設定を保存・出力|Save and export settings|—|未|未|未監査|
|setting.refresh|Code.gs 9ebf5e4af493e82f|setting.refresh|状態を更新|—|状態を更新|Refresh status|—|未|未|未監査|
|setting.guide|Code.gs 42b1328ee33ff950|setting.guide|セットアップガイド|—|セットアップガイド|Setup guide|—|未|未|未監査|
|setting.steps|Code.gs 6aff49ed0147778c|setting.steps|設定の手順|—|設定の手順|Setup steps|—|未|未|未監査|
|setting.note|Code.gs 818454bf023509e0|setting.note|途中まででも保存できます。毎日の操作は必要ありません。|—|途中まででも保存できます。毎日の操作は必要ありません。|You can save your progress. Daily action isn’t required.|—|未|未|未監査|
|setting.welcome|Code.gs 999df81d01b1074d|setting.welcome|運用をはじめる|—|運用をはじめる|Get started|—|未|未|未監査|
|setting.exportSteps|Code.gs b64a0cc14caaa5ad|setting.exportSteps|出力の手順|—|出力の手順|Grade export steps|—|未|未|未監査|
|setting.grade1|Code.gs dfe74ef6d0163c8e|setting.grade1|対象と期間|—|対象と期間|Classes and dates|—|未|未|未監査|
|setting.grade2|Code.gs 8220347f4f30cb08|setting.grade2|列と並び順|—|列と並び順|Columns and order|—|未|未|未監査|
|setting.grade3|Code.gs a11443534f4f51b3|setting.grade3|出力前チェック|—|出力前チェック|Check grades|—|未|未|未監査|
|setting.grade4|Code.gs 9db635a97eb75954|setting.grade4|出力プレビュー|—|出力プレビュー|Preview export|—|未|未|未監査|
|setting.presets|Code.gs 92a811c11f9869f3|setting.presets|プリセット・設定|—|プリセット・設定|Presets and settings|—|未|未|未監査|
|scoring.title|Code.gs 7293fea1b2cbe50a|scoring.title|turret 採点|—|turret 採点|Turret Grading|—|未|未|未監査|
|scoring.names|Code.gs c38e83ce63df9fa3|scoring.names|名前の自動表示|—|名前の自動表示|Show names automatically|—|未|未|未監査|
|scoring.keys|Code.gs 72853d5ac4e6af23|scoring.keys|キー操作|—|キー操作|Keyboard shortcuts|—|未|未|未監査|
|scoring.templates|Code.gs 552b5e81028cb9e9|scoring.templates|採点テンプレ|—|採点テンプレ|Grading templates|—|未|未|未監査|
|scoring.editTemplates|Code.gs 43ed052a32795211|scoring.editTemplates|採点テンプレの編集|—|採点テンプレの編集|Edit grading templates|—|未|未|未監査|
|templates.new|Code.gs 0c07973e2e225365|templates.new|新規|—|新規|New|—|未|未|未監査|
|templates.duplicate|Code.gs 21be728eb256f2c0|templates.duplicate|複製|—|複製|Duplicate|—|未|未|未監査|
|templates.help|Code.gs 5da6b9a27867973d|templates.help|書き方・AIへの依頼文|—|書き方・AIへの依頼文|Instructions and AI prompt|—|未|未|未監査|
|templates.save|Code.gs 408fa0c2f3779b22|templates.save|シートに保存|—|シートに保存|Save to sheet|—|未|未|未監査|
|templates.reload|Code.gs 3fa5133a3e9aef14|templates.reload|シートから再読込|—|シートから再読込|Reload from sheet|—|未|未|未監査|
|templates.sheet|Code.gs 6d37d5d6ca304915|templates.sheet|スプシを開く|—|スプシを開く|Open spreadsheet|—|未|未|未監査|
|templates.select|Code.gs 03ee4f4d7defe77a|templates.select|編集するテンプレート|—|編集するテンプレート|Template to edit|—|未|未|未監査|
|setting.step.prepare|Code.gs 8e43397605e281e8|setting.step.prepare|シートを準備|—|シートを準備|Prepare sheets|—|未|未|未監査|
|setting.hint.prepare|Code.gs 17aea5423d17474d|setting.hint.prepare|新規作成・JSONの再利用|—|新規作成・JSONの再利用|Create sheets or reuse JSON|—|未|未|未監査|
|setting.step.classes|Code.gs 6f9f158d20323bf2|setting.step.classes|クラスと生徒|—|クラスと生徒|Classes and students|—|未|未|未監査|
|setting.hint.classes|Code.gs a3734c78942f4d71|setting.hint.classes|対象の選択・名簿の取得|—|対象の選択・名簿の取得|Choose classes and get rosters|—|未|未|未監査|
|setting.step.forms|Code.gs f5397bc3bb813161|setting.step.forms|フォームを準備|—|フォームを準備|Prepare forms|—|未|未|未監査|
|setting.hint.forms|Code.gs a66bbe87293f35aa|setting.hint.forms|ひな形・クラス別作成|—|ひな形・クラス別作成|Template and class forms|—|未|未|未監査|
|setting.step.fields|Code.gs 44f5befee01fa241|setting.step.fields|列の設定|—|列の設定|Set up columns|—|未|未|未監査|
|setting.hint.fields|Code.gs bdd913ff70b20cc0|setting.hint.fields|追加・順序・変換|—|追加・順序・変換|Add, order and convert|—|未|未|未監査|
|setting.step.sources|Code.gs edfe950dc58ede18|setting.step.sources|回答先と通知先|—|回答先と通知先|Responses and reminders|—|未|未|未監査|
|setting.hint.sources|Code.gs e0a2e0e9185a2ba0|setting.hint.sources|接続状況と定期メール|—|接続状況と定期メール|Connections and email|—|未|未|未監査|
|setting.step.template|Code.gs fb3fcda124adfaec|setting.step.template|メッセージ|—|メッセージ|Message|—|未|未|未監査|
|setting.hint.template|Code.gs 00c7c8d38e3cb7f0|setting.hint.template|本文と差し込み|—|本文と差し込み|Text and placeholders|—|未|未|未監査|
|setting.hint.publish|Code.gs cd056ba87c55587f|setting.hint.publish|配布・受付管理|—|配布・受付管理|Posting and form access|—|未|未|未監査|
|setting.hint.automation|Code.gs fdd8f586997c8e36|setting.hint.automation|日本時間・開始と停止|—|日本時間・開始と停止|Start and stop times in JST|—|未|未|未監査|
|common.error|Code.gs ff7d8233a9a7987c|common.error|メッセージを表示できません。|—|メッセージを表示できません。|Unable to display this message.|—|未|未|未監査|
|templates.title|Code.gs 083d5996580c3277|templates.title|採点テンプレ作成|—|採点テンプレ作成|Create grading templates|—|未|未|未監査|
|guide.intro|Code.gs a23acb0aa3fc2e4c|01 README 冒頭|Google フォームの回答を採点し、評価や講評を生徒ごとに Google Classroom で返却できます。クラス別の成績は CSV で出力できます。|—|Google フォームの回答を採点し、評価や講評を生徒ごとに Google Classroom で返却できます。クラス別の成績は CSV で出力できます。|Grade Google Forms responses, send individual grades and feedback in Google Classroom, and export class grades as CSV files.|第2稿|承認|承認|採用|
|guide.deploy|Code.gs 9a497b6b5e359636|02 導入|ウェブアプリのデプロイでは、「次のユーザーとして実行」を「自分」、「アクセスできるユーザー」を「自分のみ」に設定してください。|—|ウェブアプリのデプロイでは、「次のユーザーとして実行」を「自分」、「アクセスできるユーザー」を「自分のみ」に設定してください。|When you deploy the web app, set “Execute as” to “Me” and “Who has access” to “Only myself.”|第3稿|承認|承認|採用|
|setting.sheetLanguage|Code.gs cf45fedbc409e72c|03 初回|新しく作るシートの言語を選んでください。作成後は変更できません。画面の言語はいつでも変更できます。既存のシート名や列名は変わりません。|—|新しく作るシートの言語を選んでください。作成後は変更できません。画面の言語はいつでも変更できます。既存のシート名や列名は変わりません。|Choose a language for your new sheets. You can’t change it after the sheets are created. You can change the display language at any time without renaming sheets or column headers.|第2稿|承認|承認|採用|
|common.display|Code.gs 886030d37dc863b3|04 外観|表示設定|—|表示設定|Display settings|第2稿|承認|承認|採用|
|common.system|Code.gs acea68a3fa8662ce|04 外観|システムに従う|—|システムに従う|Use system setting|第2稿|承認|承認|採用|
|common.light|Code.gs ac60d95626453f49|04 外観|ライト|—|ライト|Light|第2稿|承認|承認|採用|
|common.dark|Code.gs 7cb9fe2cb1054d07|04 外観|ダーク|—|ダーク|Dark|第2稿|承認|承認|採用|
|setting.verified|Code.gs 3f33e6f55dc5dcfa|05 配布前|クラス別フォームを作る前に、ひな形を Google フォームで開き、「設定 → 回答」でメールアドレスの収集を「確認済み」にしてください。|—|クラス別フォームを作る前に、ひな形を Google フォームで開き、「設定 → 回答」でメールアドレスの収集を「確認済み」にしてください。|Before you create the class forms, open the form template in Google Forms. Under Settings → Responses, set “Collect email addresses” to “Verified.”|第2稿|承認|承認|採用|
|setting.requiredGrade|Code.gs dfa6fe2e49933a36|06 採点の判定|採点時に必ず入力する列を選んでください。0点も採点済みとして扱います。|—|採点時に必ず入力する列を選んでください。0点も採点済みとして扱います。|Choose a column you always fill in when grading. A score of 0 counts as graded.|第2稿|承認|承認|採用|
|scoring.duplicates|Code.gs 3e106f33c929323e|07 重複|同じ生徒が同じ授業日に複数回回答しています。比較して、採用する回答を選んでください。授業が複数回あった日は複数選べます。選ぶまで返却は保留され、選ばなかった回答もシートに残ります。|—|同じ生徒が同じ授業日に複数回回答しています。比較して、採用する回答を選んでください。授業が複数回あった日は複数選べます。選ぶまで返却は保留され、選ばなかった回答もシートに残ります。|This student submitted several responses for the same class date. Compare them and choose which to use. You can choose more than one if the class met more than once that day. Feedback stays on hold until you decide. Other responses stay in the sheet.|第2稿|承認|承認|採用|
|setting.partialSave|Code.gs ec13244b58132167|08 保存途中|採用した回答の採点が保存途中です。採点画面で該当行の点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押します。成績出力に戻り「情報更新」を押してください。|—|採用した回答の採点が保存途中です。採点画面で該当行の点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押します。成績出力に戻り「情報更新」を押してください。|Grading changes for a response in this export were only partially saved. In Grading, check the scores and comment for that row. If there’s no draft, re-enter your changes. Select Save all, then go back to Grade export and select Refresh.|第2稿|承認|承認|採用|
|setting.dates|Code.gs c30f19bac6880a3c|09 日付|回答シートで色の付いた日付を確認し、誤記だけ直します。予定外の授業や重複にも色が付きます。運用ブック内なら「操作画面 → このシートを再チェック」を選びます。別ファイルならこの操作は不要です。成績出力で「情報更新」を押し、要確認がなくなったら出力プレビューに進みます。|—|回答シートで色の付いた日付を確認し、誤記だけ直します。予定外の授業や重複にも色が付きます。運用ブック内なら「操作画面 → このシートを再チェック」を選びます。別ファイルならこの操作は不要です。成績出力で「情報更新」を押し、要確認がなくなったら出力プレビューに進みます。|Check highlighted dates in the response sheet. Correct only mistakes. Unscheduled classes and repeat submissions are highlighted too. In the Turret spreadsheet, choose Turret → Recheck this sheet. Skip that step for a separate file. In Grade export, select Refresh. Once all issues are resolved, preview the export.|第2稿|承認|承認|採用|
|setting.checkPost|Code.gs 39ed6cd91d0e020a|10 返却の確認|Classroom に投稿されたか確認してください。自動では再送しません。今は確認できない場合は「保留にする」を選び、後で「管理 → 投稿を確認」から再開します。|—|Classroom に投稿されたか確認してください。自動では再送しません。今は確認できない場合は「保留にする」を選び、後で「管理 → 投稿を確認」から再開します。|Turret couldn’t confirm whether this was posted. Check Classroom. Turret won’t resend it automatically. If you can’t check now, select Decide later. Return to Manage → Check post when you’re ready.|第2稿|承認|承認|採用|
|setting.markPosted|Code.gs 71b40319bf04c30c|11 投稿あり|投稿済みとして記録する|—|投稿済みとして記録する|Mark as posted|第2稿|承認|承認|採用|
|setting.markPostedHint|Code.gs d9271eb7b762bf61|11 投稿あり|Classroom に投稿がある場合だけ選んでください。生徒には再送しません。|—|Classroom に投稿がある場合だけ選んでください。生徒には再送しません。|Choose this only if you found the post in Classroom. Nothing will be sent to the student.|第2稿|承認|承認|採用|
|setting.resend|Code.gs a712147080905f27|12 投稿なし|この1件だけ再送|—|この1件だけ再送|Resend this post only|第2稿|承認|承認|採用|
|setting.resendHint|Code.gs 0f34c2df2e0af4d8|12 投稿なし|Classroom に投稿がないと確認した場合のみ実行してください。|—|Classroom に投稿がないと確認した場合のみ実行してください。|Continue only if you’ve confirmed the post isn’t in Classroom.|第2稿|承認|承認|採用|
|setting.rateLimit#one_one|Code.gs 5c4625810315c136|13 利用制限|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|limited, pending, remaining|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|Classroom’s rate limit stopped posting. {remaining} post is left. {limited} hit the limit and {pending} wasn’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.|—|未|未|未監査|
|setting.rateLimit#one_other|Code.gs e4ad07b694db4107|13 利用制限|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|limited, pending, remaining|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|Classroom’s rate limit stopped posting. {remaining} post is left. {limited} hit the limit and {pending} weren’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.|—|未|未|未監査|
|setting.rateLimit#other_one|Code.gs 826c44180885cacf|13 利用制限|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|limited, pending, remaining|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|Classroom’s rate limit stopped posting. Of the {remaining} posts left, {limited} hit the limit and {pending} wasn’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.|—|未|未|未監査|
|setting.rateLimit#other_other|Code.gs 4fa9781f86ae999c|13 利用制限|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|limited, pending, remaining|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|Classroom’s rate limit stopped posting. Of the {remaining} posts left, {limited} hit the limit and {pending} weren’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.|第3稿|承認|承認|採用|
|setting.reminderSetup|Code.gs 703be349960c618b|14 定期メール設定|宛先を保存しただけでは通知は始まりません。「設定 → 自動実行」で「定期メールを送る」を選び、宛先と時間帯を確認します。停止中なら「自動実行を開始」、稼働中なら「自動実行を更新」を押します。開始すると毎日、生徒への返却準備と送信も行います。定期メールだけの利用はできません。|—|宛先を保存しただけでは通知は始まりません。「設定 → 自動実行」で「定期メールを送る」を選び、宛先と時間帯を確認します。停止中なら「自動実行を開始」、稼働中なら「自動実行を更新」を押します。開始すると毎日、生徒への返却準備と送信も行います。定期メールだけの利用はできません。|Saving an email address alone won’t start reminders. In Settings → Automation, select Send email reminders. Check the address and schedule. Choose Start automation if it’s off or Update automation if it’s on. Automation also prepares and posts student feedback daily. Reminders can’t run on their own.|第2稿|承認|承認|採用|
|notification.repeats#one_one|Code.gs 578e4f65e800d16e|15 定期メール本文例|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|className, sets, ungraded|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|{className} has {ungraded} ungraded response and {sets} additional set of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses.|—|未|未|未監査|
|notification.repeats#one_other|Code.gs 481420f90e6f5f1b|15 定期メール本文例|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|className, sets, ungraded|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|{className} has {ungraded} ungraded response and {sets} additional sets of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses.|—|未|未|未監査|
|notification.repeats#other_one|Code.gs 181e98e648251b38|15 定期メール本文例|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|className, sets, ungraded|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|{className} has {ungraded} ungraded responses and {sets} additional set of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses.|第3稿|承認|承認|採用|
|notification.repeats#other_other|Code.gs 1fb2016ecef3af44|15 定期メール本文例|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|className, sets, ungraded|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|{className} has {ungraded} ungraded responses and {sets} additional sets of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses.|—|未|未|未監査|
|setting.jst|Code.gs 577b8d1b5547a399|16 投稿予定|公開と受付の日時は、入力も表示も日本時間です。|—|公開と受付の日時は、入力も表示も日本時間です。|Enter all posting and form times in Japan Standard Time (JST). They’re also shown in JST.|第2稿|承認|承認|採用|
|scoring.draftConflict|Code.gs eec5911670d2f2f8|17 回答変更・下書き保持時|回答が変わったため、この行の採点は保存できませんでした。下書きはこのブラウザに残っています。「適用」で読み直し、最新の回答と見比べてください。|—|回答が変わったため、この行の採点は保存できませんでした。下書きはこのブラウザに残っています。「適用」で読み直し、最新の回答と見比べてください。|This row wasn’t saved because the response changed. Your draft is still in this browser. Select Load to reload the sheet and compare your draft with the latest response.|第2稿|承認|承認|採用|
|setting.blankGrades|Code.gs 5e00c0e62252b79f|18 成績出力|未回答の場合と、選んだ評価列に値がない場合は空欄になります。0点は0で出力します。|—|未回答の場合と、選んだ評価列に値がない場合は空欄になります。0点は0で出力します。|Cells are blank if there’s no response or the selected grade column is empty. A score of 0 is exported as 0.|第2稿|承認|承認|採用|
|common.settings|Code.gs 6f4df3ae4953e22d|上部メニュー|設定|—|設定|Settings|第2稿|承認|承認|採用|
|common.manage|Code.gs e50d92807cf6f02e|上部メニュー|管理|—|管理|Manage|第2稿|承認|承認|採用|
|common.gradeExport|Code.gs a6cda139cb5cdbb1|上部メニュー|成績出力|—|成績出力|Grade export|第2稿|承認|承認|採用|
|common.grading|Code.gs 30ee3efa11226022|採点・比較|採点|—|採点|Grading|第2稿|承認|承認|採用|
|common.templates|Code.gs 70ecb50e8e8e9a70|採点・比較|採点テンプレート|—|採点テンプレート|Grading templates|第2稿|承認|承認|採用|
|scoring.useResponse|Code.gs bf33a71bfc652211|採点・比較|この回答を採用|—|この回答を採用|Use this response|第2稿|承認|承認|採用|
|scoring.selected|Code.gs 942760ef50d99ddd|採点・比較|採用済み|—|採用済み|Selected|第2稿|承認|承認|採用|
|setting.postMaterials|Code.gs 27f8222ad3e27556|配布と返却|資料を投稿|—|資料を投稿|Post materials|第2稿|承認|承認|採用|
|setting.feedbackStatus|Code.gs 88b81d74b471a0fb|配布と返却|返却状況|—|返却状況|Feedback status|第2稿|承認|承認|採用|
|common.postingUnconfirmed|Code.gs e4e5f6302ee9fb6c|配布と返却|送信確認待ち|—|送信確認待ち|Posting unconfirmed|第2稿|承認|承認|採用|
|sheet.students|Code.gs dab46abdd0386d21|名簿・送信|生徒一覧|—|生徒一覧|Students|第2稿|承認|承認|採用|
|sheet.feedbackPosts|Code.gs ab34e128a13d90e3|名簿・送信|送信シート|—|送信シート|Feedback posts|第2稿|承認|承認|採用|
|sheet.postingStatus|Code.gs 38461a34f1021d43|名簿・送信|送信状態|—|送信状態|Posting status|第2稿|承認|承認|採用|
|sheet.email|Code.gs 1186644dfbdb9413|列と状態|メールアドレス|—|メールアドレス|Email address|第2稿|承認|承認|採用|
|sheet.classDate|Code.gs 2eaff89790e3931e|列と状態|授業日|—|授業日|Class date|第2稿|承認|承認|採用|
|sheet.notPosted|Code.gs 00d408bd564fa04b|列と状態|未|—|未|Not posted|第2稿|承認|承認|採用|
|sheet.posted|Code.gs f94ac4628e541da5|列と状態|済|—|済|Posted|第2稿|承認|承認|採用|
|common.menu|Code.gs 6ada27265a767f8d|操作例|操作画面|—|操作画面|Turret|第2稿|承認|承認|採用|
|common.automation|Code.gs 81aae9eb6b065303|操作例|自動実行|—|自動実行|Automation|第2稿|承認|承認|採用|
|common.load|Code.gs 501acc6f0deffcc2|操作例|適用|—|適用|Load|第2稿|承認|承認|採用|
|common.saveAll|Code.gs a4868b9d77cbf333|操作例|まとめて保存|—|まとめて保存|Save all|第2稿|承認|承認|採用|
|common.refresh|Code.gs 6d2fa0546308ee0e|操作例|情報更新|—|情報更新|Refresh|第2稿|承認|承認|採用|
|setting.progressFor.notChecked|Code.gs 37ba942af0a257d9|setting.progressFor.notChecked|未確認|—|未確認|Not checked|—|未|未|未監査|
|setting.visibleProgress.resumeColumnSetup|Code.gs e882f4922696414d|setting.visibleProgress.resumeColumnSetup|列の設定を再開してください。|—|列の設定を再開してください。|Resume column setup.|—|未|未|未監査|
|setting.visibleProgress.openThisStepToTry|Code.gs 04e089fe3d048811|setting.visibleProgress.openThisStepToTry|最新情報を取得できません。手順を開いて再取得してください。|—|最新情報を取得できません。手順を開いて再取得してください。|Open this step to try loading again.|—|未|未|未監査|
|setting.updateTemplatePreview.theMessageIsEmpty|Code.gs 6ba530b339684b7f|setting.updateTemplatePreview.theMessageIsEmpty|本文は空です。|—|本文は空です。|The message is empty.|—|未|未|未監査|
|setting.updateTemplatePreview.couldnTRefreshThePreview|Code.gs d6cdac8fea148bfd|setting.updateTemplatePreview.couldnTRefreshThePreview|プレビューを更新できませんでした。|—|プレビューを更新できませんでした。|Couldn’t refresh the preview.|—|未|未|未監査|
|setting.updateTemplatePreview.updatingThePreview|Code.gs a4242669e0847cab|setting.updateTemplatePreview.updatingThePreview|仕上がりを更新しています…|—|仕上がりを更新しています…|Updating the preview…|—|未|未|未監査|
|setting.updateTemplatePreview.thePreviewUpdatesAsYou|Code.gs de8c06ce23603726|setting.updateTemplatePreview.thePreviewUpdatesAsYou|入力に合わせて自動更新します。|—|入力に合わせて自動更新します。|The preview updates as you type.|—|未|未|未監査|
|setting.updateTemplatePreview.updatingPreview|Code.gs 53c14eb043bae86b|setting.updateTemplatePreview.updatingPreview|プレビューを更新中…|—|プレビューを更新中…|Updating preview…|—|未|未|未監査|
|setting.runTemplatePreview.couldnTUpdatePreview|Code.gs 8477feb2cb479299|setting.runTemplatePreview.couldnTUpdatePreview|プレビューを更新できませんでした：|—|プレビューを更新できませんでした：|Couldn’t update preview. |—|未|未|未監査|
|setting.runTemplatePreview.selectRefreshPreviewToTry|Code.gs 8692bed7c2b19808|setting.runTemplatePreview.selectRefreshPreviewToTry|。「プレビューを更新」で再試行できます。|—|。「プレビューを更新」で再試行できます。| Select Refresh preview to try again.|—|未|未|未監査|
|setting.offerSettingsDownload.saveSettingsAsJSON|Code.gs 35b3aa58637ce7a3|setting.offerSettingsDownload.saveSettingsAsJSON|設定JSONを保存|—|設定JSONを保存|Save settings as JSON|—|未|未|未監査|
|setting.task.yourInputIsStillHere|Code.gs 12343240acc9c0c9|setting.task.yourInputIsStillHere|入力中の内容は保持しています。内容を確認して再実行してください。|—|入力中の内容は保持しています。内容を確認して再実行してください。|Your input is still here. Check it and try again.|—|未|未|未監査|
|setting.helpButton.help|Code.gs 10ca4a602133929c|setting.helpButton.help|の説明|—|の説明| — help|—|未|未|未監査|
|setting.sheetButton.openSheet|Code.gs bbb266b3afb625dc|setting.sheetButton.openSheet|シートを開く|—|シートを開く|Open sheet|—|未|未|未監査|
|setting.sheetButton.createTheSheetFirst|Code.gs 5c5f90de67f0d49e|setting.sheetButton.createTheSheetFirst|先に対象シートを作成してください|—|先に対象シートを作成してください|Create the sheet first|—|未|未|未監査|
|setting.saveFooter.saveThisStep|Code.gs e75232e692152c90|setting.saveFooter.saveThisStep|この手順を保存|—|この手順を保存|Save this step|—|未|未|未監査|
|setting.saveFooter.saveSettings|Code.gs 5bc9e106b4297909|setting.saveFooter.saveSettings|設定の保存|—|設定の保存|Save settings|—|未|未|未監査|
|setting.saveFooter.youCanSaveUnfinishedSettings|Code.gs 20f3f811aed542e8|setting.saveFooter.youCanSaveUnfinishedSettings|未完成でも保存できます。|—|未完成でも保存できます。|You can save unfinished settings.|—|未|未|未監査|
|setting.saveFooter.undoChanges|Code.gs 00061ec3e6c4de3c|setting.saveFooter.undoChanges|入力を戻す|—|入力を戻す|Undo changes|—|未|未|未監査|
|setting.headerOptions.chooseAColumn|Code.gs 27c09f3bf28a4753|setting.headerOptions.chooseAColumn|列を選択|—|列を選択|Choose a column|—|未|未|未監査|
|setting.headerOptions.createNew|Code.gs 9c5baa4a6a4f74d2|setting.headerOptions.createNew|＋ 新規作成…|—|＋ 新規作成…|＋ Create new…|—|未|未|未監査|
|setting.pageStatus.unsaved|Code.gs 11279e9b7d08633e|setting.pageStatus.unsaved|未保存|—|未保存|Unsaved|—|未|未|未監査|
|setting.pageStatus.complete|Code.gs 9b0fd7f6d717ed7c|setting.pageStatus.complete|設定済み|—|設定済み|Complete|—|未|未|未監査|
|setting.pageStatus.incomplete|Code.gs 2de6505a37a77a6f|setting.pageStatus.incomplete|未完了|—|未完了|Incomplete|—|未|未|未監査|
|setting.pageStatus.needsReview|Code.gs 295ea213bb46251a|setting.pageStatus.needsReview|要確認|—|要確認|Needs review|—|未|未|未監査|
|setting.pageStatus.next|Code.gs 48cc97b4a516bb3f|setting.pageStatus.next|次へ：|—|次へ：|Next: |—|未|未|未監査|
|setting.pageStatus.restoreYourSettings|Code.gs d200e841c3e5acdd|setting.pageStatus.restoreYourSettings|設定の復旧が必要です|—|設定の復旧が必要です|Restore your settings|—|未|未|未監査|
|setting.pageStatus.theLastSaveCouldnT|Code.gs 750cc3b8eb531ad7|setting.pageStatus.theLastSaveCouldnT|直前の保存を完全に復旧できませんでした。内部設定と設定JSONを確認してください。|—|直前の保存を完全に復旧できませんでした。内部設定と設定JSONを確認してください。|The last save couldn’t be fully restored. Check the stored settings and your JSON backup.|—|未|未|未監査|
|setting.pageStatus.toStopAutomationGoTo|Code.gs e19eadad8a517a0b|setting.pageStatus.toStopAutomationGoTo|「設定 → 自動実行」から自動実行を停止できます。|—|「設定 → 自動実行」から自動実行を停止できます。|To stop automation, go to Settings → Automation.|—|未|未|未監査|
|setting.step.reuseSettingsJSON|Code.gs 33371f95e169cbcd|setting.step.reuseSettingsJSON|前の設定を再利用(JSON)|—|前の設定を再利用(JSON)|Reuse settings (JSON)|—|未|未|未監査|
|setting.step.classes2|Code.gs 2760ef834f73666f|setting.step.classes2|クラス|—|クラス|Classes|—|未|未|未監査|
|setting.step.selected|Code.gs c597a27f5524dc72|setting.step.selected|選択中|—|選択中|Selected|—|未|未|未監査|
|setting.step.students|Code.gs 8a7b7cf4aed927ff|setting.step.students|生徒|—|生徒|Students|—|未|未|未監査|
|setting.step.getClasses|Code.gs 4b2fc888e9fd4463|setting.step.getClasses|1　クラス一覧を取得|—|1　クラス一覧を取得|1  Get classes|—|未|未|未監査|
|setting.step.classesAreSortedByThe|Code.gs 21dc511a31bf14de|setting.step.classesAreSortedByThe|取得時にクラス名の数字順で整列します。|—|取得時にクラス名の数字順で整列します。|Classes are sorted by the numbers in their names.|—|未|未|未監査|
|setting.step.getOrRefresh|Code.gs 89fd2ac606f6e16d|setting.step.getOrRefresh|取得・更新|—|取得・更新|Get or refresh|—|未|未|未監査|
|setting.step.selectClasses|Code.gs b672771103dbec70|setting.step.selectClasses|2　対象クラスを選択|—|2　対象クラスを選択|2  Select classes|—|未|未|未監査|
|setting.step.enterInTheSyncColumn|Code.gs e222383abe6e8b47|setting.step.enterInTheSyncColumn|シートの「同期対象(1)」または「Sync (1)」に 1 を入力|—|シートの「同期対象(1)」または「Sync (1)」に 1 を入力|Enter 1 in the sync column for each class.|—|未|未|未監査|
|setting.step.openClasses|Code.gs d3512911315cc7bc|setting.step.openClasses|クラス一覧を開く|—|クラス一覧を開く|Open classes|—|未|未|未監査|
|setting.step.getStudentsForSelectedClasses|Code.gs e259086d59c11c80|setting.step.getStudentsForSelectedClasses|3　選んだクラスの生徒を取得|—|3　選んだクラスの生徒を取得|3  Get students for selected classes|—|未|未|未監査|
|setting.step.getOrRefreshStudents|Code.gs 979dd4a9926a335d|setting.step.getOrRefreshStudents|生徒を取得・更新|—|生徒を取得・更新|Get or refresh students|—|未|未|未監査|
|setting.step.studentsAreSortedByClass|Code.gs f7494486ac6cb2b4|setting.step.studentsAreSortedByClass|生徒はクラス別・出席番号順（空欄は名前順）で整列します。転退学者は生徒一覧の「除外(1)」に 1 を入力してください。再取得後も除外を保持し、送信・名前補完・成績出力の対象から外します。行を削除しただけの場合は、Classroomに登録が残っていると再取得で戻ります。|—|生徒はクラス別・出席番号順（空欄は名前順）で整列します。転退学者は生徒一覧の「除外(1)」に 1 を入力してください。再取得後も除外を保持し、送信・名前補完・成績出力の対象から外します。行を削除しただけの場合は、Classroomに登録が残っていると再取得で戻ります。|Students are sorted by class and student number, then by name for missing numbers. Enter 1 in the exclusion column for students who have left. They stay excluded from posting, name lookup and grade exports even after a refresh. If you delete a row, the student will reappear if still enrolled in Classroom.|—|未|未|未監査|
|setting.step.checkStudents|Code.gs a8361606f094cb81|setting.step.checkStudents|生徒一覧を確認|—|生徒一覧を確認|Check students|—|未|未|未監査|
|setting.step.refreshSelection|Code.gs f2dec3bcefd00c82|setting.step.refreshSelection|選択状態を更新|—|選択状態を更新|Refresh selection|—|未|未|未監査|
|setting.step.sortRowsOnTheSheets|Code.gs ae3ff4f2459a2b98|setting.step.sortRowsOnTheSheets|並べ替えは各シート上で行ってください。手編集後は「選択状態を更新」で管理画面へ反映します。生徒の再取得時はNoを連番で振り直します。|—|並べ替えは各シート上で行ってください。手編集後は「選択状態を更新」で管理画面へ反映します。生徒の再取得時はNoを連番で振り直します。|Sort rows on the sheets. After editing, choose Refresh selection. Importing students renumbers the rows.|—|未|未|未監査|
|setting.step.responseConnections|Code.gs e1b1da4ef485d2a8|setting.step.responseConnections|回答先の接続|—|回答先の接続|Response connections|—|未|未|未監査|
|setting.step.checkUngradedResponsesPendingPosts|Code.gs ca4e4053f23d3993|setting.step.checkUngradedResponsesPendingPosts|未採点・送信待ち・要確認は管理画面で確認します。返却記録の不整合や連続失敗は自動実行した本人にメールで通知します。|—|未採点・送信待ち・要確認は管理画面で確認します。返却記録の不整合や連続失敗は自動実行した本人にメールで通知します。|Check ungraded responses, pending posts and issues in Manage. Turret emails the automation owner about inconsistent records or repeated failures.|—|未|未|未監査|
|setting.mapping.responseSheetsAndClasses|Code.gs 00566323c279da11|setting.mapping.responseSheetsAndClasses|回答シートとクラスの対応表|—|回答シートとクラスの対応表|Response sheets and classes|—|未|未|未監査|
|setting.mapping.matchEachResponseSheetTo|Code.gs 3962440c24420af7|setting.mapping.matchEachResponseSheetTo|回答の送信先クラスを指定します。フォーム作成時に自動登録され、クラス名を選ぶとcourseIdが自動反映されます。|—|回答の送信先クラスを指定します。フォーム作成時に自動登録され、クラス名を選ぶとcourseIdが自動反映されます。|Match each response sheet to a class. Creating a form adds a row. Choosing a class fills in its course ID.|—|未|未|未監査|
|setting.mapping.openMappings|Code.gs 4b13d67f108f8d16|setting.mapping.openMappings|対応表シートへ|—|対応表シートへ|Open mappings|—|未|未|未監査|
|setting.mapping.refreshMappings|Code.gs 46b522e6fd6e1857|setting.mapping.refreshMappings|対応表を更新|—|対応表を更新|Refresh mappings|—|未|未|未監査|
|setting.mapping.refreshAfterAddingClassesOr|Code.gs d359d684c5efc7ea|setting.mapping.refreshAfterAddingClassesOr|クラス追加後や既存行の自動反映を整えるときに更新してください。割り当てとメモは保持します。|—|クラス追加後や既存行の自動反映を整えるときに更新してください。割り当てとメモは保持します。|Refresh after adding classes or to restore automatic lookups. Assignments and notes are kept.|—|未|未|未監査|
|setting.mapping.prepareFormsAndConnectResponses|Code.gs d65c5aaf02360ce1|setting.mapping.prepareFormsAndConnectResponses|先にフォームを準備して回答先を接続してください。|—|先にフォームを準備して回答先を接続してください。|Prepare forms and connect responses first.|—|未|未|未監査|
|setting.mapping.checkOrChangeClasses|Code.gs 9a445e7c3f90c076|setting.mapping.checkOrChangeClasses|クラスの割り当てを確認・変更|—|クラスの割り当てを確認・変更|Check or change classes|—|未|未|未監査|
|setting.sheetHelp.moveThisWindowToEdit|Code.gs 6acb6ee911708324|setting.sheetHelp.moveThisWindowToEdit|シートを編集後、「状態を更新」を押します。閉じた場合は、スプレッドシートの「操作画面 → 管理画面を開く」から開き直してください。|—|シートを編集後、「状態を更新」を押します。閉じた場合は、スプレッドシートの「操作画面 → 管理画面を開く」から開き直してください。|After editing the sheet, choose Refresh status. To reopen, select Turret → Open settings in the spreadsheet.|—|未|未|未監査|
|setting.columnMessages.someClassesStillNeedColumn|Code.gs 2458d3c7a82bfd30|setting.columnMessages.someClassesStillNeedColumn|全クラスへの反映が途中です。|—|全クラスへの反映が途中です。|Some classes still need column updates.|—|未|未|未監査|
|setting.columnMessages.resumeColumnSetup|Code.gs 3ead5517bf0498bc|setting.columnMessages.resumeColumnSetup|列の設定を再開|—|列の設定を再開|Resume column setup|—|未|未|未監査|
|setting.columnMessages.toCreateOnSaveMissing|Code.gs f7494ab3a3f75c0d|setting.columnMessages.toCreateOnSaveMissing|作成予定（保存時に不足分のみ追加）|—|作成予定（保存時に不足分のみ追加）|To create on save (missing columns only)|—|未|未|未監査|
|setting.fields.studentEmailColumn|Code.gs 24ca93775244b7d5|setting.fields.studentEmailColumn|生徒メールの列|—|生徒メールの列|Student email column|—|未|未|未監査|
|setting.fields.matchesRespondentsToTheRoster|Code.gs 902345b8dd1d1747|setting.fields.matchesRespondentsToTheRoster|回答者を名簿と照合します。|—|回答者を名簿と照合します。|Matches respondents to the roster.|—|未|未|未監査|
|setting.fields.studentNameColumn|Code.gs 8cd0240a121b0028|setting.fields.studentNameColumn|生徒名の列|—|生徒名の列|Student name column|—|未|未|未監査|
|setting.fields.showsStudentNamesInImported|Code.gs 3794fd3e34e6a251|setting.fields.showsStudentNamesInImported|取り込んだ回答の名前表示に使います。|—|取り込んだ回答の名前表示に使います。|Shows student names in imported responses.|—|未|未|未監査|
|setting.fields.columnThatMarksWorkAs|Code.gs c46475ffd66797b7|setting.fields.columnThatMarksWorkAs|採点済みを判定する列|—|採点済みを判定する列|Column that marks work as graded|—|未|未|未監査|
|setting.fields.aNonemptyValueIncludesThe|Code.gs 0cb2425adafba520|setting.fields.aNonemptyValueIncludesThe|空でない回答を取り込みます。項目に未登録なら自動で追加します。|—|空でない回答を取り込みます。項目に未登録なら自動で追加します。|A nonempty value includes the response. Turret adds this field automatically if needed.|—|未|未|未監査|
|setting.fields.addField|Code.gs a6b81cd3827d8b75|setting.fields.addField|取り込み項目を追加|—|取り込み項目を追加|Add field|—|未|未|未監査|
|setting.fields.columnRoles|Code.gs fce0c8b1da1e0caa|setting.fields.columnRoles|列の役割|—|列の役割|Column roles|—|未|未|未監査|
|setting.fields.allClassesUseTheSame|Code.gs d42f92b0049c5b11|setting.fields.allClassesUseTheSame|全クラスで共通の列を使います。保存済みの列名も候補に残します。|—|全クラスで共通の列を使います。保存済みの列名も候補に残します。|All classes use the same columns. Previously saved names are still available.|—|未|未|未監査|
|setting.fields.getColumnNamesFromResponses|Code.gs 6e878f497cbb423d|setting.fields.getColumnNamesFromResponses|回答シートから列名候補を取得|—|回答シートから列名候補を取得|Get column names from responses|—|未|未|未監査|
|setting.fields.loadingColumnNames|Code.gs 1c89042ea748609f|setting.fields.loadingColumnNames|列名候補を取得しています…|—|列名候補を取得しています…|Loading column names…|—|未|未|未監査|
|setting.fields.createdAutomaticallyFixedNamesMessage|Code.gs 854b5eda2e2edb82|setting.fields.createdAutomaticallyFixedNamesMessage|（自動作成・列名変更不可）　本文の保存列：|—|（自動作成・列名変更不可）　本文の保存列：| (created automatically, fixed names). Message column: |—|未|未|未監査|
|setting.fields.fixed|Code.gs 84dc81f4f06019d1|setting.fields.fixed|（固定）|—|（固定）| (fixed)|—|未|未|未監査|
|setting.fields.fieldsToIncludeInFeedback|Code.gs a4bc91b239b9f77f|setting.fields.fieldsToIncludeInFeedback|各列のメッセージへの取り込みルール|—|各列のメッセージへの取り込みルール|Fields to include in feedback|—|未|未|未監査|
|setting.fields.inTheBottomRowChoose|Code.gs 9fbb2b509cd8c11d|setting.fields.inTheBottomRowChoose|最下行で既存の列を選ぶか「新規作成」で列名を入力します。差し込み名は半角英数字とアンダースコアで指定します。同名の既存列と回答・採点値・入力規則は保持します。× は取り込みの解除だけで、作成済みの列と回答は残ります。|—|最下行で既存の列を選ぶか「新規作成」で列名を入力します。差し込み名は半角英数字とアンダースコアで指定します。同名の既存列と回答・採点値・入力規則は保持します。× は取り込みの解除だけで、作成済みの列と回答は残ります。|In the bottom row, choose a column or select Create new and type its name. Use letters, digits and underscores for placeholders. Existing answers, grades and validation rules are kept. × removes the field from feedback only. It keeps the column and answers.|—|未|未|未監査|
|setting.fields.addAFieldInThe|Code.gs 7144d722500b9576|setting.fields.addAFieldInThe|最下行で項目を追加できます。左端をドラッグして並べ替えると、保存時に全クラスの追加列がこの順に並びます。フォームの質問順は変わりません。|—|最下行で項目を追加できます。左端をドラッグして並べ替えると、保存時に全クラスの追加列がこの順に並びます。フォームの質問順は変わりません。|Add a field in the bottom row. Drag the left edge to reorder added columns for all classes on save. Form questions stay in their original order.|—|未|未|未監査|
|setting.fields.feedbackFieldRules|Code.gs 9dcf6b84454ae8e9|setting.fields.feedbackFieldRules|列の取り込みルール|—|列の取り込みルール|Feedback field rules|—|未|未|未監査|
|setting.fields.responseColumn|Code.gs 8a15c9300afba0ea|setting.fields.responseColumn|回答シートの列名|—|回答シートの列名|Response column|—|未|未|未監査|
|setting.fields.placeholder|Code.gs da4765b7e03de7f1|setting.fields.placeholder|差し込み名|—|差し込み名|Placeholder|—|未|未|未監査|
|setting.fields.format|Code.gs a80c9c3690b2997e|setting.fields.format|値の扱い|—|値の扱い|Format|—|未|未|未監査|
|setting.gradeExample.originalGrade|Code.gs ae4a18e35eea3fc9|setting.gradeExample.originalGrade|元の評価値|—|元の評価値|Original grade|—|未|未|未監査|
|setting.scaleSummary.more|Code.gs da38b8c18e699dab|setting.scaleSummary.more|/ ほか|—|/ ほか|/ more: |—|未|未|未監査|
|setting.scaleSummary.noConversionsYet|Code.gs 110e02ed01a3a0ab|setting.scaleSummary.noConversionsYet|変換表は未設定です|—|変換表は未設定です|No conversions yet|—|未|未|未監査|
|setting.gradeRows.originalValue|Code.gs c54e57094e482950|setting.gradeRows.originalValue|元の値|—|元の値|Original value|—|未|未|未監査|
|setting.gradeRows.displayAs|Code.gs da1ba94707c5b44d|setting.gradeRows.displayAs|表示する値|—|表示する値|Display as|—|未|未|未監査|
|setting.gradeRows.delete|Code.gs 5932d9388e740437|setting.gradeRows.delete|削除|—|削除|Delete|—|未|未|未監査|
|setting.gradeScale.sharedConversionsForLinkedFields|Code.gs b4d1b7f5fc93bd90|setting.gradeScale.sharedConversionsForLinkedFields|共通の変換表（継承する項目用）：|—|共通の変換表（継承する項目用）：|Shared conversions for linked fields: |—|未|未|未監査|
|setting.gradeScale.sharedConversions|Code.gs 0db167d04219233b|setting.gradeScale.sharedConversions|共通の変換表|—|共通の変換表|Shared conversions|—|未|未|未監査|
|setting.gradeScale.unmatchedValuesStayUnchangedNumbers|Code.gs e3ae23c4e6617639|setting.gradeScale.unmatchedValuesStayUnchangedNumbers|一致しない値はそのまま使用。数値の 5・05・+5.0 は同じ値です。|—|一致しない値はそのまま使用。数値の 5・05・+5.0 は同じ値です。|Unmatched values stay unchanged. Numbers such as 5, 05 and +5.0 are equivalent.|—|未|未|未監査|
|setting.gradeScale.addConversion|Code.gs 3b6d19c90141d85f|setting.gradeScale.addConversion|＋ 変換を追加|—|＋ 変換を追加|＋ Add conversion|—|未|未|未監査|
|setting.fieldScale.gradeConversion|Code.gs 929d4232a5bad338|setting.fieldScale.gradeConversion|評価の変換：|—|評価の変換：|Grade conversion: |—|未|未|未監査|
|setting.fieldScale.shared|Code.gs 998371d22e9df757|setting.fieldScale.shared|（共通）|—|（共通）| (shared)|—|未|未|未監査|
|setting.fieldScale.useSharedConversions|Code.gs cd3ecd3ea885fa2a|setting.fieldScale.useSharedConversions|共通の変換表を使う|—|共通の変換表を使う|Use shared conversions|—|未|未|未監査|
|setting.fieldScale.customizeThisField|Code.gs cafdc42b0e670a24|setting.fieldScale.customizeThisField|この項目専用に変更|—|この項目専用に変更|Customize this field|—|未|未|未監査|
|setting.fieldScale.conversionsByField|Code.gs 0407e13a305b2a07|setting.fieldScale.conversionsByField|項目別の評価変換|—|項目別の評価変換|Conversions by field|—|未|未|未監査|
|setting.fieldScale.thisFieldUsesTheShared|Code.gs 29cce04c4867f7a7|setting.fieldScale.thisFieldUsesTheShared|下の共通の変換表を使います。専用に変更すると、項目ごとに編集できます。|—|下の共通の変換表を使います。専用に変更すると、項目ごとに編集できます。|This field uses the shared table below. Choose Customize this field to edit it separately.|—|未|未|未監査|
|setting.fieldCard.newColumnName|Code.gs 7595874af5bdec7b|setting.fieldCard.newColumnName|新しい列名|—|新しい列名|New column name|—|未|未|未監査|
|setting.fieldCard.toCreate|Code.gs 0ed593d8e4e3b27d|setting.fieldCard.toCreate|作成予定|—|作成予定|To create|—|未|未|未監査|
|setting.fieldCard.textAsEntered|Code.gs 2c99496dc2a09d9d|setting.fieldCard.textAsEntered|文字（そのまま）|—|文字（そのまま）|Text (as entered)|—|未|未|未監査|
|setting.fieldCard.date|Code.gs 75049d1fa88130ba|setting.fieldCard.date|日付|—|日付|Date|—|未|未|未監査|
|setting.fieldCard.gradeConvertToALevel|Code.gs 310bbc02bf638da8|setting.fieldCard.gradeConvertToALevel|評価（段階に変換）|—|評価（段階に変換）|Grade (convert to a level)|—|未|未|未監査|
|setting.fieldCard.field|Code.gs 23d0cb28b3327c6f|setting.fieldCard.field|項目|—|項目|Field |—|未|未|未監査|
|setting.fieldCard.move|Code.gs a1173b8882bf6569|setting.fieldCard.move|を移動|—|を移動| — move|—|未|未|未監査|
|setting.fieldCard.dragOrUseTheUp|Code.gs 808b228e84b5374d|setting.fieldCard.dragOrUseTheUp|ドラッグまたは上下キーで移動|—|ドラッグまたは上下キーで移動|Drag or use the up and down arrows|—|未|未|未監査|
|setting.fieldCard.eGFeedback|Code.gs a00dda0e8c7d645a|setting.fieldCard.eGFeedback|例：feedback|—|例：feedback|e.g. feedback|—|未|未|未監査|
|setting.fieldCard.removeFromFeedback|Code.gs 0d5adb25d58e75e0|setting.fieldCard.removeFromFeedback|を取り込みから外す|—|を取り込みから外す| — remove from feedback|—|未|未|未監査|
|setting.tokenItems.studentName|Code.gs ff56bee6da8224bd|setting.tokenItems.studentName|生徒の名前|—|生徒の名前|Student name|—|未|未|未監査|
|setting.tokenItems.studentsName|Code.gs 164856a7c3932194|setting.tokenItems.studentsName|生徒一覧・名前|—|生徒一覧・名前|Students · Name|—|未|未|未監査|
|setting.tokenItems.hanaYamada|Code.gs fe16165c7c643ce7|setting.tokenItems.hanaYamada|山田 はな|—|山田 はな|Hana Yamada|—|未|未|未監査|
|setting.tokenItems.className|Code.gs 0ad7b55ce9897926|setting.tokenItems.className|クラス名|—|クラス名|Class name|—|未|未|未監査|
|setting.tokenItems.studentsClass|Code.gs 30e51d49f417ef11|setting.tokenItems.studentsClass|生徒一覧・クラス名|—|生徒一覧・クラス名|Students · Class|—|未|未|未監査|
|setting.tokenItems.classA|Code.gs e80ae794d3363a76|setting.tokenItems.classA|1年A組|—|1年A組|Class 1A|—|未|未|未監査|
|setting.tokenItems.classroomCourseID|Code.gs b4b54b4a871d3685|setting.tokenItems.classroomCourseID|ClassroomのコースID|—|ClassroomのコースID|Classroom course ID|—|未|未|未監査|
|setting.tokenItems.studentsCourseID|Code.gs daa03b2e9c1c80cf|setting.tokenItems.studentsCourseID|生徒一覧・コースID|—|生徒一覧・コースID|Students · Course ID|—|未|未|未監査|
|setting.tokenItems.postNumber|Code.gs 6ac632a7fc2008c4|setting.tokenItems.postNumber|送信の通し番号|—|送信の通し番号|Post number|—|未|未|未監査|
|setting.tokenItems.feedbackPostsNo|Code.gs e2d12bdf3ec7e367|setting.tokenItems.feedbackPostsNo|送信シート・No|—|送信シート・No|Feedback posts · No.|—|未|未|未監査|
|setting.tokenItems.feedbackField|Code.gs 03fecef47f90af12|setting.tokenItems.feedbackField|取り込み項目|—|取り込み項目|Feedback field|—|未|未|未監査|
|setting.tokenItems.responseSheet|Code.gs 8db655061674e0b3|setting.tokenItems.responseSheet|回答シート・|—|回答シート・|Response sheet · |—|未|未|未監査|
|setting.tokenItems.sampleValue|Code.gs 978de804b000b9e0|setting.tokenItems.sampleValue|確認用の値|—|確認用の値|Sample value|—|未|未|未監査|
|setting.template.messageToStudents|Code.gs fea7b0ce8d3cc5bb|setting.template.messageToStudents|生徒に送る本文|—|生徒に送る本文|Message to students|—|未|未|未監査|
|setting.template.insertPlaceholdersSuchAsStudent|Code.gs a10d66aaaf2a081d|setting.template.insertPlaceholdersSuchAsStudent|候補から {student_name} などを挿入できます。値が空の項目は対応する行が省略されます。|student_name|候補から {student_name} などを挿入できます。値が空の項目は対応する行が省略されます。|Insert placeholders such as {student_name}. Lines for empty fields are omitted.|—|未|未|未監査|
|setting.template.typeYourMessageHere|Code.gs c28d3a0aa9650893|setting.template.typeYourMessageHere|ここに本文を入力してください|—|ここに本文を入力してください|Type your message here|—|未|未|未監査|
|setting.template.thePreviewUpdatesAsYou|Code.gs 01174b04e3a83c1d|setting.template.thePreviewUpdatesAsYou|入力に合わせて仕上がりを自動更新します。|—|入力に合わせて仕上がりを自動更新します。|The preview updates as you type.|—|未|未|未監査|
|setting.template.refreshPreview|Code.gs a138e7d3836872e7|setting.template.refreshPreview|プレビューを更新|—|プレビューを更新|Refresh preview|—|未|未|未監査|
|setting.template.insertAPlaceholder|Code.gs 8a03ca4deac6609d|setting.template.insertAPlaceholder|差し込み候補|—|差し込み候補|Insert a placeholder|—|未|未|未監査|
|setting.template.selectAPlaceholderToInsert|Code.gs 7b898eaec11d270a|setting.template.selectAPlaceholderToInsert|候補を押すと、本文のカーソル位置に挿入します。|—|候補を押すと、本文のカーソル位置に挿入します。|Select a placeholder to insert it at the cursor.|—|未|未|未監査|
|setting.template.placeholder|Code.gs 82cfd1f4014fa574|setting.template.placeholder|差し込み名：{|—|差し込み名：{|Placeholder: {|—|未|未|未監査|
|setting.template.source|Code.gs c35876128496331d|setting.template.source|取得元：|—|取得元：|Source: |—|未|未|未監査|
|setting.template.example|Code.gs 371c1fd30d4678d8|setting.template.example|例：|—|例：|Example:|—|未|未|未監査|
|setting.template.messagePreview|Code.gs ff3bff0b26863934|setting.template.messagePreview|仕上がりの確認|—|仕上がりの確認|Message preview|—|未|未|未監査|
|setting.template.sampleDataOnlyNothingWill|Code.gs 3fadd371b53b07db|setting.template.sampleDataOnlyNothingWill|架空のデータ・送信しません|—|架空のデータ・送信しません|Sample data only. Nothing will be sent.|—|未|未|未監査|
|setting.recipients.emailReminderRecipientsOptional|Code.gs 3d62e35e72bdc4e7|setting.recipients.emailReminderRecipientsOptional|定期メールの通知先（任意）|—|定期メールの通知先（任意）|Email reminder recipients (optional)|—|未|未|未監査|
|setting.recipients.recipients|Code.gs e94a0f130f1d0d75|setting.recipients.recipients|通知先|—|通知先|Recipients|—|未|未|未監査|
|setting.recipients.addRecipient|Code.gs 1765a825330b27dd|setting.recipients.addRecipient|宛先を追加|—|宛先を追加|Add recipient|—|未|未|未監査|
|setting.automation.dailySchedule|Code.gs effc4a217db4f783|setting.automation.dailySchedule|毎日の時間帯|—|毎日の時間帯|Daily schedule|—|未|未|未監査|
|setting.automation.japanStandardTimeJSTEach|Code.gs efb152a4fabd8c83|setting.automation.japanStandardTimeJSTEach|日本時間。指定した1時間の間に実行（分単位の定刻指定ではありません）|—|日本時間。指定した1時間の間に実行（分単位の定刻指定ではありません）|Japan Standard Time (JST). Each task runs within the selected hour, not at an exact minute.|—|未|未|未監査|
|setting.automation.checkAutomation|Code.gs 72381fd6eceb82b0|setting.automation.checkAutomation|稼働状況を確認|—|稼働状況を確認|Check automation|—|未|未|未監査|
|setting.automation.automationOn|Code.gs 5479fe84d5592f8d|setting.automation.automationOn|自動実行中|—|自動実行中|Automation on|—|未|未|未監査|
|setting.automation.off|Code.gs 96e363c00d473907|setting.automation.off|停止中|—|停止中|Off|—|未|未|未監査|
|setting.automation.prepareFeedback|Code.gs 3e39d1a995cee3f9|setting.automation.prepareFeedback|① 送信データを準備|—|① 送信データを準備|① Prepare feedback|—|未|未|未監査|
|setting.automation.postToStudents|Code.gs a6fa906e3de477dc|setting.automation.postToStudents|② 生徒に送信|—|② 生徒に送信|② Post to students|—|未|未|未監査|
|setting.automation.emailReminders|Code.gs 6f8527fc721eb27a|setting.automation.emailReminders|③ 定期メール|—|③ 定期メール|③ Email reminders|—|未|未|未監査|
|setting.automation.sendEmailReminders|Code.gs b1b1448cb9ede251|setting.automation.sendEmailReminders|定期メールを送る|—|定期メールを送る|Send email reminders|—|未|未|未監査|
|setting.automation.includeErrorTypesAndSolutions|Code.gs 92d1f6d4db4c588a|setting.automation.includeErrorTypesAndSolutions|エラーの種類と対処を載せる|—|エラーの種類と対処を載せる|Include error types and solutions|—|未|未|未監査|
|setting.automation.none|Code.gs c3ab19ae987cc4af|setting.automation.none|未登録|—|未登録|None|—|未|未|未監査|
|setting.automation.currentReminders|Code.gs 4b4b3e4ce6547160|setting.automation.currentReminders|稼働中の通知|—|稼働中の通知|Current reminders|—|未|未|未監査|
|setting.automation.jstWithinTheHour|Code.gs 4070e7697c5d4f58|setting.automation.jstWithinTheHour|時台|—|時台|:00 JST (within the hour)|—|未|未|未監査|
|setting.automation.updateAutomation|Code.gs 0941819710e44e3f|setting.automation.updateAutomation|自動実行を更新|—|自動実行を更新|Update automation|—|未|未|未監査|
|setting.automation.startAutomation|Code.gs d10c09383c3093cf|setting.automation.startAutomation|自動実行を開始|—|自動実行を開始|Start automation|—|未|未|未監査|
|setting.automation.stopAutomation|Code.gs 97f6186054da56f0|setting.automation.stopAutomation|自動実行を停止|—|自動実行を停止|Stop automation|—|未|未|未監査|
|setting.automation.resetScheduleInputs|Code.gs db2b9039171eea5e|setting.automation.resetScheduleInputs|時間帯の入力を戻す|—|時間帯の入力を戻す|Reset schedule inputs|—|未|未|未監査|
|setting.automation.legacyTriggers|Code.gs 9ee9ea4edbfd0e94|setting.automation.legacyTriggers|以前の処理のトリガーが|—|以前の処理のトリガーが|Legacy triggers: |—|未|未|未監査|
|setting.automation.reviewThemWhenStartingOr|Code.gs 7bbb8175c46b9591|setting.automation.reviewThemWhenStartingOr|件あります。開始・停止時に対象を確認します。|—|件あります。開始・停止時に対象を確認します。|. Review them when starting or stopping automation.|—|未|未|未監査|
|setting.automation.triggerManagement|Code.gs c30b0f49460e673d|setting.automation.triggerManagement|トリガーの管理|—|トリガーの管理|Trigger management|—|未|未|未監査|
|setting.automation.youCanManageOnlyThis|Code.gs 91ceb05b0c6028ad|setting.automation.youCanManageOnlyThis|このアカウントの管理対象トリガーだけを操作します。別の管理者のトリガーは表示できません。管理者を1人に決めて運用してください。|—|このアカウントの管理対象トリガーだけを操作します。別の管理者のトリガーは表示できません。管理者を1人に決めて運用してください。|You can manage only this account’s triggers. Other accounts’ triggers are hidden. Assign one person to manage automation.|—|未|未|未監査|
|setting.automation.automationNotes|Code.gs a94cf2baa6bd3412|setting.automation.automationNotes|自動実行の補足（|—|自動実行の補足（|Automation notes (|—|未|未|未監査|
|setting.automation.suffix|Code.gs f104809a54bcc7cc|setting.automation.suffix|件）|—|件）|)|—|未|未|未監査|
|setting.automation.recentActivity|Code.gs 7eb9cfbf256b48ed|setting.automation.recentActivity|直近の実行|—|直近の実行|Recent activity|—|未|未|未監査|
|setting.lastRuns.prepareFeedback|Code.gs cebf7504a90d1d50|setting.lastRuns.prepareFeedback|送信データ準備|—|送信データ準備|Prepare feedback|—|未|未|未監査|
|setting.lastRuns.post|Code.gs e3bdc3e3f37ce232|setting.lastRuns.post|送信|—|送信|Post|—|未|未|未監査|
|setting.lastRuns.reminders|Code.gs d89cb364b7d002fc|setting.lastRuns.reminders|通知|—|通知|Reminders|—|未|未|未監査|
|setting.lastRuns.complete|Code.gs 003b944fd2b48d2d|setting.lastRuns.complete|完了|—|完了|Complete|—|未|未|未監査|
|setting.lastRuns.failed|Code.gs cc93e74639234686|setting.lastRuns.failed|失敗|—|失敗|Failed|—|未|未|未監査|
|setting.lastRuns.posted|Code.gs 9ef6dc6be932124f|setting.lastRuns.posted|送信済み|—|送信済み|Posted|—|未|未|未監査|
|setting.lastRuns.nothingToDo|Code.gs f3deb8d913d38c80|setting.lastRuns.nothingToDo|対象なし|—|対象なし|Nothing to do|—|未|未|未監査|
|setting.lastRuns.postingResultUnknown|Code.gs 1e8c837e2ffb0c1e|setting.lastRuns.postingResultUnknown|送信結果不明|—|送信結果不明|Posting result unknown|—|未|未|未監査|
|setting.lastRuns.awaitingVerification|Code.gs 245149fd636dd3c2|setting.lastRuns.awaitingVerification|再確認待ち|—|再確認待ち|Awaiting verification|—|未|未|未監査|
|setting.lastRuns.didnTRun|Code.gs 25425365802488e8|setting.lastRuns.didnTRun|未実行|—|未実行|Didn’t run|—|未|未|未監査|
|setting.lastRuns.waitingToResume|Code.gs 3e796077ab41e4ce|setting.lastRuns.waitingToResume|継続待ち|—|継続待ち|Waiting to resume|—|未|未|未監査|
|setting.lastRuns.duration|Code.gs 5dc76bba458cc64f|setting.lastRuns.duration|· 所要時間|—|· 所要時間|· Duration: |—|未|未|未監査|
|setting.lastRuns.s|Code.gs c1592e4f1b3cb02f|setting.lastRuns.s|秒|—|秒| s|—|未|未|未監査|
|setting.lastRuns.noActivityYet|Code.gs bb14697f769e3cd2|setting.lastRuns.noActivityYet|まだ実行記録はありません。|—|まだ実行記録はありません。|No activity yet.|—|未|未|未監査|
|setting.diagnostics.noIssuesFoundInThe|Code.gs c202f70a8a76dddb|setting.diagnostics.noIssuesFoundInThe|今回の確認範囲では問題なし|—|今回の確認範囲では問題なし|No issues found in the data checked|—|未|未|未監査|
|setting.diagnostics.reviewNeeded|Code.gs be660802f47c7f94|setting.diagnostics.reviewNeeded|確認が必要|—|確認が必要|Review needed|—|未|未|未監査|
|setting.diagnostics.issuesFound|Code.gs 1f574908d7d617bb|setting.diagnostics.issuesFound|問題があります|—|問題があります|Issues found|—|未|未|未監査|
|setting.diagnostics.results|Code.gs 4285bd7e41e891f5|setting.diagnostics.results|確認結果|—|確認結果|Results|—|未|未|未監査|
|setting.diagnostics.sources|Code.gs 669c9a9f108255da|setting.diagnostics.sources|参照元|—|参照元|Sources|—|未|未|未監査|
|setting.diagnostics.sheets|Code.gs 9e9a290c6627f7fa|setting.diagnostics.sheets|対象シート|—|対象シート|Sheets|—|未|未|未監査|
|setting.diagnostics.candidates|Code.gs 286e9c4df18754bb|setting.diagnostics.candidates|処理候補|—|処理候補|Candidates|—|未|未|未監査|
|setting.diagnostics.messagesChecked|Code.gs bfb2570f84179447|setting.diagnostics.messagesChecked|本文確認|—|本文確認|Messages checked|—|未|未|未監査|
|setting.diagnostics.excluded|Code.gs 36ba2095eb011c03|setting.diagnostics.excluded|対象外|—|対象外|Excluded|—|未|未|未監査|
|setting.diagnostics.checked|Code.gs 3afa9d48db8203ac|setting.diagnostics.checked|確認済み|—|確認済み|Checked|—|未|未|未監査|
|setting.diagnostics.issues|Code.gs e8a00db64830c1c9|setting.diagnostics.issues|問題あり|—|問題あり|Issues|—|未|未|未監査|
|setting.diagnostics.review|Code.gs f9e7c2b47dcb6bb7|setting.diagnostics.review|確認|—|確認|Review|—|未|未|未監査|
|setting.diagnostics.next|Code.gs 035adb41d7e127fd|setting.diagnostics.next|次にすること：|—|次にすること：|Next: |—|未|未|未監査|
|setting.diagnostics.theCheckReachedItsLimit|Code.gs d0ee1b295968cd47|setting.diagnostics.theCheckReachedItsLimit|確認件数が上限に達しました。結果は一部のデータに限られます。未確認のデータが残っています。|—|確認件数が上限に達しました。結果は一部のデータに限られます。未確認のデータが残っています。|The check reached its limit. These are partial results. Some data hasn’t been checked.|—|未|未|未監査|
|setting.diagnostics.sampleRecipientsAndMessages|Code.gs 357e2d066d5368f3|setting.diagnostics.sampleRecipientsAndMessages|宛先と本文の確認例|—|宛先と本文の確認例|Sample recipients and messages|—|未|未|未監査|
|setting.diagnostics.actualDataUpToExamples|Code.gs 21d0a1b4f0d8c8b8|setting.diagnostics.actualDataUpToExamples|実データ・最大10件|—|実データ・最大10件|Actual data, up to 10 examples|—|未|未|未監査|
|setting.diagnostics.nameMissing|Code.gs 5db885eba53db455|setting.diagnostics.nameMissing|名前未設定|—|名前未設定|Name missing|—|未|未|未監査|
|setting.diagnostics.classMissing|Code.gs 2ea8a8c6f7c5d474|setting.diagnostics.classMissing|クラス未設定|—|クラス未設定|Class missing|—|未|未|未監査|
|setting.diagnostics.recipient|Code.gs 7420445c9b2abca5|setting.diagnostics.recipient|宛先|—|宛先|Recipient|—|未|未|未監査|
|setting.diagnostics.notSet|Code.gs b82044bc0eb99f9b|setting.diagnostics.notSet|未設定|—|未設定|Not set|—|未|未|未監査|
|setting.diagnostics.courseID|Code.gs 89d2fa4299209802|setting.diagnostics.courseID|コースID|—|コースID|Course ID|—|未|未|未監査|
|setting.diagnostics.row|Code.gs d8cf9f2081c81477|setting.diagnostics.row|行目|—|行目| (row)|—|未|未|未監査|
|setting.diagnostics.readyToPost|Code.gs 2db12102adfc1a87|setting.diagnostics.readyToPost|送信待ち|—|送信待ち|Ready to post|—|未|未|未監査|
|setting.diagnostics.savedMessageFromTheFeedback|Code.gs 0da7b14e5d8c1420|setting.diagnostics.savedMessageFromTheFeedback|送信シートに保存されている本文です。|—|送信シートに保存されている本文です。|Saved message from the feedback sheet.|—|未|未|未監査|
|setting.diagnostics.previewGeneratedFromYourCurrent|Code.gs dfc6d86d6a72f00a|setting.diagnostics.previewGeneratedFromYourCurrent|現在の設定で確認用に生成した本文です。|—|現在の設定で確認用に生成した本文です。|Preview generated from your current settings.|—|未|未|未監査|
|setting.diagnostics.emptyMessage|Code.gs ebc6f31f70f9889d|setting.diagnostics.emptyMessage|（本文なし）|—|（本文なし）|(Empty message)|—|未|未|未監査|
|setting.diagnostics.noMessagesToShowCheck|Code.gs 0c6a6561f717c3c3|setting.diagnostics.noMessagesToShowCheck|表示できる本文はありません。上の確認結果をご覧ください。|—|表示できる本文はありません。上の確認結果をご覧ください。|No messages to show. Check the results above.|—|未|未|未監査|
|setting.diagnostics.preflightCheck|Code.gs a653a324b0f147b2|setting.diagnostics.preflightCheck|送信前の診断|—|送信前の診断|Preflight check|—|未|未|未監査|
|setting.diagnostics.readsActualDataWithoutChanging|Code.gs 64a0d697d5975293|setting.diagnostics.readsActualDataWithoutChanging|実データを読み取り専用で確認します。|—|実データを読み取り専用で確認します。|Reads actual data without changing it.|—|未|未|未監査|
|setting.diagnostics.thisChecksCurrentDataOnly|Code.gs a700566c47797c02|setting.diagnostics.thisChecksCurrentDataOnly|診断時点のデータを確認する機能です。Google Classroomへの投稿権限や、今後の送信成功を保証するものではありません。設定やデータを変更したら、再度診断してください。|—|診断時点のデータを確認する機能です。Google Classroomへの投稿権限や、今後の送信成功を保証するものではありません。設定やデータを変更したら、再度診断してください。|This checks current data only. It can’t guarantee Classroom posting permission or future success. Run it again after changing settings or data.|—|未|未|未監査|
|setting.diagnostics.checkSavedSettings|Code.gs b35c6a9e4ab1168a|setting.diagnostics.checkSavedSettings|保存済み設定で診断する|—|保存済み設定で診断する|Check saved settings|—|未|未|未監査|
|setting.diagnostics.showResults|Code.gs 3ce1ec398ae7c0d2|setting.diagnostics.showResults|診断結果を表示|—|診断結果を表示|Show results|—|未|未|未監査|
|setting.health.systemStatus|Code.gs 51b17fe526fd8085|setting.health.systemStatus|運用の状態|—|運用の状態|System status|—|未|未|未監査|
|setting.health.causeAndNextSteps|Code.gs 294b7c961c751777|setting.health.causeAndNextSteps|原因・次にすること|—|原因・次にすること|Cause and next steps|—|未|未|未監査|
|setting.health.checkSheet|Code.gs 10fabc8c81d42cce|setting.health.checkSheet|シートを確認|—|シートを確認|Check sheet|—|未|未|未監査|
|setting.health.settingsFeedbackRecordsAndRecent|Code.gs 5135e75046678a0d|setting.health.settingsFeedbackRecordsAndRecent|設定・送信シート・直近の実行に問題はありません。|—|設定・送信シート・直近の実行に問題はありません。|Settings, feedback records and recent runs look good.|—|未|未|未監査|
|setting.health.refreshAndCheckErrorsAnd|Code.gs 125691c0a3861853|setting.health.refreshAndCheckErrorsAnd|状態を更新し、エラーと直近の実行を確認してください。|—|状態を更新し、エラーと直近の実行を確認してください。|Refresh and check errors and recent activity.|—|未|未|未監査|
|setting.health.errorHistory|Code.gs 9b2ee7be42626262|setting.health.errorHistory|過去のエラー履歴|—|過去のエラー履歴|Error history|—|未|未|未監査|
|setting.health.suffix|Code.gs 0954504cfaac3705|setting.health.suffix|件 ·|—|件 ·| ·|—|未|未|未監査|
|setting.health.viewHistory|Code.gs 309ed280db0458a2|setting.health.viewHistory|履歴を確認|—|履歴を確認|View history|—|未|未|未監査|
|setting.runDiagnostics.settingsChangedDuringTheCheck|Code.gs d40efc9bce05e864|setting.runDiagnostics.settingsChangedDuringTheCheck|診断中に設定が変更されました。状態を更新して再診断してください。|—|診断中に設定が変更されました。状態を更新して再診断してください。|Settings changed during the check. Refresh and run it again.|—|未|未|未監査|
|setting.runDiagnostics.checkCompleteReviewTheScope|Code.gs e0586f5d32cfcde6|setting.runDiagnostics.checkCompleteReviewTheScope|診断が完了しました。確認範囲と本文をご確認ください。|—|診断が完了しました。確認範囲と本文をご確認ください。|Check complete. Review the scope and messages.|—|未|未|未監査|
|setting.runDiagnostics.checkCompleteReviewTheSuggested|Code.gs 0fd5e570cf8f8674|setting.runDiagnostics.checkCompleteReviewTheSuggested|診断が完了しました。確認結果の「次にすること」をご確認ください。|—|診断が完了しました。確認結果の「次にすること」をご確認ください。|Check complete. Review the suggested next steps.|—|未|未|未監査|
|setting.maintenanceSheetLinks.openSpreadsheet|Code.gs bb6ad2c67202d190|setting.maintenanceSheetLinks.openSpreadsheet|スプレッドシートを開く|—|スプレッドシートを開く|Open spreadsheet|—|未|未|未監査|
|setting.maintenanceSheetLinks.noSpreadsheetConnected|Code.gs f42956f6acf441bb|setting.maintenanceSheetLinks.noSpreadsheetConnected|スプレッドシート未接続|—|スプレッドシート未接続|No spreadsheet connected|—|未|未|未監査|
|setting.returnOverview.automationOff|Code.gs 2cc99355300d83fa|setting.returnOverview.automationOff|自動実行停止中|—|自動実行停止中|Automation off|—|未|未|未監査|
|setting.returnOverview.automationStatusUnknown|Code.gs 1d28c619692231b1|setting.returnOverview.automationStatusUnknown|自動実行の状態不明|—|自動実行の状態不明|Automation status unknown|—|未|未|未監査|
|setting.returnOverview.checkingFeedbackStatus|Code.gs f3c6b01d20a4945e|setting.returnOverview.checkingFeedbackStatus|返却状況を集計しています…|—|返却状況を集計しています…|Checking feedback status…|—|未|未|未監査|
|setting.returnOverview.selectRefreshForTheLatest|Code.gs 1f85f67c357e747c|setting.returnOverview.selectRefreshForTheLatest|情報更新で最新の返却状況を確認してください。|—|情報更新で最新の返却状況を確認してください。|Select Refresh for the latest feedback status.|—|未|未|未監査|
|setting.returnOverview.checkWhetherFeedbackWasPosted|Code.gs 7edf6cc878b8ec2c|setting.returnOverview.checkWhetherFeedbackWasPosted|投稿結果を確認してください|—|投稿結果を確認してください|Check whether feedback was posted|—|未|未|未監査|
|setting.returnOverview.reviewNeeded|Code.gs 7a69c0dff8b7cd4e|setting.returnOverview.reviewNeeded|確認が必要です|—|確認が必要です|Review needed|—|未|未|未監査|
|setting.returnOverview.runningNormally|Code.gs 214e0e69d11b94dd|setting.returnOverview.runningNormally|正常に稼働しています|—|正常に稼働しています|Running normally|—|未|未|未監査|
|setting.returnOverview.thesePostsWonTBe|Code.gs 985ef697cbbea29e|setting.returnOverview.thesePostsWonTBe|対象の送信行は自動で再送しません。|—|対象の送信行は自動で再送しません。|These posts won’t be retried automatically.|—|未|未|未監査|
|setting.returnOverview.checkTheClassBreakdownFor|Code.gs bc4d154e6963b206|setting.returnOverview.checkTheClassBreakdownFor|クラスの内訳から原因を確認してください。|—|クラスの内訳から原因を確認してください。|Check the class breakdown for details.|—|未|未|未監査|
|setting.returnOverview.checkAutomationSettings|Code.gs db4b61c2f6b12951|setting.returnOverview.checkAutomationSettings|自動実行の設定を確認してください。|—|自動実行の設定を確認してください。|Check automation settings.|—|未|未|未監査|
|setting.returnOverview.checkRunResultsInMaintenance|Code.gs 9abde50be877f05f|setting.returnOverview.checkRunResultsInMaintenance|メンテナンスで実行結果を確認してください。|—|メンテナンスで実行結果を確認してください。|Check run results in Maintenance.|—|未|未|未監査|
|setting.returnOverview.noActionNeeded|Code.gs c86d16b15d3774c0|setting.returnOverview.noActionNeeded|手動で対応する問題はありません。|—|手動で対応する問題はありません。|No action needed.|—|未|未|未監査|
|setting.returnOverview.daily|Code.gs b41150fccefd60ff|setting.returnOverview.daily|毎日|—|毎日|Daily |—|未|未|未監査|
|setting.returnOverview.runHistory|Code.gs 43afac634f4dccef|setting.returnOverview.runHistory|実行履歴|—|実行履歴|Run history|—|未|未|未監査|
|setting.returnOverview.preparation|Code.gs b56aeb2ebc7cd10b|setting.returnOverview.preparation|送信準備|—|送信準備|Preparation|—|未|未|未監査|
|setting.returnOverview.individualFeedback|Code.gs 8fc7dfe511597ec1|setting.returnOverview.individualFeedback|個別返却|—|個別返却|Individual feedback|—|未|未|未監査|
|setting.returnOverview.postingResultUnknown|Code.gs fbf5509df0b6b799|setting.returnOverview.postingResultUnknown|投稿結果不明|—|投稿結果不明|Posting result unknown|—|未|未|未監査|
|setting.returnOverview.waitingToVerifyPostID|Code.gs ceb988e7165b8eff|setting.returnOverview.waitingToVerifyPostID|投稿IDの照合待ち|—|投稿IDの照合待ち|Waiting to verify post ID|—|未|未|未監査|
|setting.returnOverview.postedCheckRecords|Code.gs 790df02d99ad42ba|setting.returnOverview.postedCheckRecords|投稿済み・記録を確認|—|投稿済み・記録を確認|Posted. Check records|—|未|未|未監査|
|setting.returnOverview.postingFailed|Code.gs 97e6e28f61779627|setting.returnOverview.postingFailed|送信エラー|—|送信エラー|Posting failed|—|未|未|未監査|
|setting.returnOverview.conflictingRecords|Code.gs 8715821007b7a648|setting.returnOverview.conflictingRecords|記録の不整合|—|記録の不整合|Conflicting records|—|未|未|未監査|
|setting.returnOverview.checkRecipientAndOriginalResponse|Code.gs cf3c226daabaafb9|setting.returnOverview.checkRecipientAndOriginalResponse|送信先・元回答を確認|—|送信先・元回答を確認|Check recipient and original response|—|未|未|未監査|
|setting.returnOverview.checkPost|Code.gs a7c45840dde2ea04|setting.returnOverview.checkPost|投稿を確認 →|—|投稿を確認 →|Check post →|—|未|未|未監査|
|setting.returnOverview.openFeedbackSheet|Code.gs 8fbe759a3bfaee56|setting.returnOverview.openFeedbackSheet|送信シートへ|—|送信シートへ|Open feedback sheet|—|未|未|未監査|
|setting.returnOverview.viewBreakdown|Code.gs 9a55b499bc47c8d6|setting.returnOverview.viewBreakdown|内訳を見る|—|内訳を見る|View breakdown|—|未|未|未監査|
|setting.returnOverview.issuesWithoutASourceResponse|Code.gs 1ab41628337af4b2|setting.returnOverview.issuesWithoutASourceResponse|元回答のない問題|—|元回答のない問題|Issues without a source response: |—|未|未|未監査|
|setting.returnOverview.checkThePostingRecords|Code.gs 4fff1c59da457da2|setting.returnOverview.checkThePostingRecords|件。送信記録を確認してください。|—|件。送信記録を確認してください。|. Check the posting records.|—|未|未|未監査|
|setting.returnOverview.postingRecordsToReview|Code.gs 93ad981cfddfea3e|setting.returnOverview.postingRecordsToReview|確認が必要な送信記録|—|確認が必要な送信記録|Posting records to review|—|未|未|未監査|
|setting.returnOverview.feedbackPosts|Code.gs ed97fb4fb1666882|setting.returnOverview.feedbackPosts|送信シート|—|送信シート|Feedback posts|—|未|未|未監査|
|setting.returnOverview.rows|Code.gs 9fee9ca4eb56cfaa|setting.returnOverview.rows|行|—|行| (row)|—|未|未|未監査|
|setting.returnOverview.noRecoveryHistoryYet|Code.gs be2853683198aa6b|setting.returnOverview.noRecoveryHistoryYet|まだ復旧履歴はありません。|—|まだ復旧履歴はありません。|No recovery history yet.|—|未|未|未監査|
|setting.returnOverview.feedbackByClass|Code.gs 7d2409c7cf6be75b|setting.returnOverview.feedbackByClass|クラス別の返却状況|—|クラス別の返却状況|Feedback by class|—|未|未|未監査|
|setting.returnOverview.classAndResponseTab|Code.gs 6e96b37fa4e8ea63|setting.returnOverview.classAndResponseTab|クラス・回答タブ|—|クラス・回答タブ|Class and response tab|—|未|未|未監査|
|setting.returnOverview.ungraded|Code.gs a3f7a784a7708745|setting.returnOverview.ungraded|未採点|—|未採点|Ungraded|—|未|未|未監査|
|setting.returnOverview.returned|Code.gs 4faccd67c37ebdd8|setting.returnOverview.returned|返却済み|—|返却済み|Returned|—|未|未|未監査|
|setting.returnOverview.total|Code.gs f52086c245750540|setting.returnOverview.total|合計|—|合計|Total|—|未|未|未監査|
|setting.returnOverview.manualAndAutomaticRepairs|Code.gs 6566908394640afd|setting.returnOverview.manualAndAutomaticRepairs|対応・自動修復の履歴|—|対応・自動修復の履歴|Manual and automatic repairs|—|未|未|未監査|
|setting.maintenance.recheckPostIDs|Code.gs 97b55bfaead593d4|setting.maintenance.recheckPostIDs|投稿IDを再照合|—|投稿IDを再照合|Recheck post IDs|—|未|未|未監査|
|setting.maintenance.errorHistory|Code.gs 565526b0eb705108|setting.maintenance.errorHistory|エラー履歴|—|エラー履歴|Error history|—|未|未|未監査|
|setting.maintenance.formAvailabilityAndMaterials|Code.gs f373b0bb0ef31f53|setting.maintenance.formAvailabilityAndMaterials|フォームの受付・資料投稿|—|フォームの受付・資料投稿|Form availability and materials|—|未|未|未監査|
|setting.maintenance.recheckingRepairsRecordsOnlyNothing|Code.gs b348827f227c85d9|setting.maintenance.recheckingRepairsRecordsOnlyNothing|再照合は記録の修復だけを行います。Classroomへの投稿はありません。|—|再照合は記録の修復だけを行います。Classroomへの投稿はありません。|Rechecking repairs records only. Nothing is posted to Classroom.|—|未|未|未監査|
|setting.maintenance.bulkActionsAndMigration|Code.gs 229d123ef3ec833d|setting.maintenance.bulkActionsAndMigration|一括操作・旧データの移行|—|一括操作・旧データの移行|Bulk actions and migration|—|未|未|未監査|
|setting.maintenance.clearData|Code.gs 6f5c75804feb8c1d|setting.maintenance.clearData|データのクリア|—|データのクリア|Clear data|—|未|未|未監査|
|setting.maintenance.legacyGradesSource|Code.gs fc3bf43ee09f70e5|setting.maintenance.legacyGradesSource|旧評価データ（移行元）|—|旧評価データ（移行元）|Legacy grades (source)|—|未|未|未監査|
|setting.maintenance.migrateBeforeClearing|Code.gs f40e894bf5f585ff|setting.maintenance.migrateBeforeClearing|件。移行前にクリアしないでください。|—|件。移行前にクリアしないでください。|. Migrate before clearing.|—|未|未|未監査|
|setting.maintenance.clear|Code.gs d9e69cf6412e6a72|setting.maintenance.clear|クリア|—|クリア|Clear|—|未|未|未監査|
|setting.maintenance.awaitingReview|Code.gs f7d4900feb88b3c4|setting.maintenance.awaitingReview|件 · 確認待ち|—|件 · 確認待ち| · Awaiting review: |—|未|未|未監査|
|setting.maintenance.errorLog|Code.gs 37d5d27ff526c561|setting.maintenance.errorLog|エラーログ|—|エラーログ|Error log|—|未|未|未監査|
|setting.recoveryAction.automationHistory|Code.gs 2a671102baaefe74|setting.recoveryAction.automationHistory|自動実行の履歴|—|自動実行の履歴|Automation history|—|未|未|未監査|
|setting.recoveryAction.noResponsesNeedReview|Code.gs 0732cc62df2a3e8d|setting.recoveryAction.noResponsesNeedReview|確認が必要な回答はありません。|—|確認が必要な回答はありません。|No responses need review.|—|未|未|未監査|
|setting.recoveryAction.checkPost|Code.gs 82f1d8348cf6e58d|setting.recoveryAction.checkPost|投稿結果の確認|—|投稿結果の確認|Check post|—|未|未|未監査|
|setting.recoveryAction.aPostIDExistsIf|Code.gs d996563357a2f75c|setting.recoveryAction.aPostIDExistsIf|投稿IDがあります。保留にすると次回の定時送信で再照合します。|—|投稿IDがあります。保留にすると次回の定時送信で再照合します。|A post ID exists. If you decide later, the next scheduled run will check it again.|—|未|未|未監査|
|setting.recoveryAction.plannedMessage|Code.gs f2ebed0968ac7ff8|setting.recoveryAction.plannedMessage|送信予定だった内容|—|送信予定だった内容|Planned message|—|未|未|未監査|
|setting.recoveryAction.checkClassroom|Code.gs f7b72c82f4d36711|setting.recoveryAction.checkClassroom|Classroomで確認 ↗|—|Classroomで確認 ↗|Check Classroom ↗|—|未|未|未監査|
|setting.recoveryAction.decideLater|Code.gs e253f9d55a7daff0|setting.recoveryAction.decideLater|保留にする|—|保留にする|Decide later|—|未|未|未監査|
|setting.recoveryAction.recheckAllPostIDs|Code.gs 8e5b38b9b558934d|setting.recoveryAction.recheckAllPostIDs|全件の投稿IDを再照合|—|全件の投稿IDを再照合|Recheck all post IDs|—|未|未|未監査|
|setting.recoveryAction.checkClassroomHome|Code.gs 2d722271c9379aa1|setting.recoveryAction.checkClassroomHome|Classroomのホームで確認 ↗|—|Classroomのホームで確認 ↗|Check Classroom home ↗|—|未|未|未監査|
|setting.recoveryAction.resendThisPostOnly|Code.gs a63b8df5edb12fab|setting.recoveryAction.resendThisPostOnly|この1件を再送しますか？|—|この1件を再送しますか？|Resend this post only?|—|未|未|未監査|
|setting.recoveryAction.markAsPosted|Code.gs ef38ba7e41ab892e|setting.recoveryAction.markAsPosted|投稿済みとして記録しますか？|—|投稿済みとして記録しますか？|Mark as posted?|—|未|未|未監査|
|setting.recoveryAction.couldnTConfirmTheRecovery|Code.gs 89050e8cd6e49576|setting.recoveryAction.couldnTConfirmTheRecovery|復旧結果を確認できませんでした。情報更新してから状態を確認してください。|—|復旧結果を確認できませんでした。情報更新してから状態を確認してください。|Couldn’t confirm the recovery result. Refresh and check before continuing. |—|未|未|未監査|
|setting.recoveryAction.couldnTReloadSelectRefresh|Code.gs 6f798de385af4439|setting.recoveryAction.couldnTReloadSelectRefresh|画面の更新に失敗しました。情報更新してください。|—|画面の更新に失敗しました。情報更新してください。|Couldn’t reload. Select Refresh.|—|未|未|未監査|
|setting.settings.everythingForMigration|Code.gs 6e394b312c30427b|setting.settings.everythingForMigration|全部まとめて（引っ越し用）|—|全部まとめて（引っ越し用）|Everything (for migration)|—|未|未|未監査|
|setting.settings.oneFileWithManagementSettings|Code.gs 3e020e20610d909a|setting.settings.oneFileWithManagementSettings|管理設定・採点設定・採点テンプレパックを1ファイルにまとめます。読み込みでは3種類とも置き換えます。|—|管理設定・採点設定・採点テンプレパックを1ファイルにまとめます。読み込みでは3種類とも置き換えます。|One file with management settings, grading settings and grading templates. Importing replaces all three.|—|未|未|未監査|
|setting.settings.managementSettings|Code.gs 152ec1d12e3eb32d|setting.settings.managementSettings|管理設定|—|管理設定|Management settings|—|未|未|未監査|
|setting.settings.includesFeedbackFieldsMessageGraded|Code.gs 1241790ef4d6ffaa|setting.settings.includesFeedbackFieldsMessageGraded|取り込み項目・返信本文・採点済みの判定列・自動実行の希望時刻を保存します。読み込みでは管理設定を置き換えます。|—|取り込み項目・返信本文・採点済みの判定列・自動実行の希望時刻を保存します。読み込みでは管理設定を置き換えます。|Includes feedback fields, message, graded indicator and preferred schedule. Importing replaces management settings.|—|未|未|未監査|
|setting.settings.gradingSettings|Code.gs 3ccfb8e98f320b18|setting.settings.gradingSettings|採点設定|—|採点設定|Grading settings|—|未|未|未監査|
|setting.settings.includesDisplayedColumnsScoresComments|Code.gs d599cdcf776917dd|setting.settings.includesDisplayedColumnsScoresComments|表示列・得点列・講評列・テンプレートの選択を保存します。読み込みでは採点設定を置き換えます。テンプレート本体は含みません。|—|表示列・得点列・講評列・テンプレートの選択を保存します。読み込みでは採点設定を置き換えます。テンプレート本体は含みません。|Includes displayed columns, scores, comments and template choices. Importing replaces grading settings. Templates are separate.|—|未|未|未監査|
|setting.settings.gradingTemplatePack|Code.gs 5aa8d954baa2bbc6|setting.settings.gradingTemplatePack|採点テンプレパック|—|採点テンプレパック|Grading template pack|—|未|未|未監査|
|setting.settings.includesConditionsCommentsOutputVisibility|Code.gs c1f27a7cf783bd27|setting.settings.includesConditionsCommentsOutputVisibility|テンプレートの条件・講評文・出力ごとの表示・各枠の入力制限を保存します。読み込みでは追加し、同名のテンプレートがある場合は取り込みません。|—|テンプレートの条件・講評文・出力ごとの表示・各枠の入力制限を保存します。読み込みでは追加し、同名のテンプレートがある場合は取り込みません。|Includes conditions, comments, output visibility and input limits. Importing adds templates and skips duplicate names.|—|未|未|未監査|
|setting.settings.currentSettings|Code.gs 3aad46aa549346ae|setting.settings.currentSettings|編集中の設定|—|編集中の設定|Current settings|—|未|未|未監査|
|setting.settings.saveFormsFieldsAndMessage|Code.gs ec167e4a50da909b|setting.settings.saveFormsFieldsAndMessage|フォーム・項目・本文をまとめて保存|—|フォーム・項目・本文をまとめて保存|Save forms, fields and message together|—|未|未|未監査|
|setting.settings.saveChanges|Code.gs eed25c8d8853558d|setting.settings.saveChanges|変更を保存|—|変更を保存|Save changes|—|未|未|未監査|
|setting.settings.scheduleChangesArePendingSaving|Code.gs 2f3e1b94d8a21149|setting.settings.scheduleChangesArePendingSaving|時間帯の入力は未確定です。ここで保存しても自動実行は変わりません。|—|時間帯の入力は未確定です。ここで保存しても自動実行は変わりません。|Schedule changes are pending. Saving here won’t change automation.|—|未|未|未監査|
|setting.settings.confirmScheduleInAutomation|Code.gs d6a437b66d526e54|setting.settings.confirmScheduleInAutomation|自動実行で時間帯を確定|—|自動実行で時間帯を確定|Confirm schedule in Automation|—|未|未|未監査|
|setting.settings.onlySavedSettingsAreExported|Code.gs fb43f2e5c470ec8f|setting.settings.onlySavedSettingsAreExported|書き出しは保存済みの内容が対象です。管理・採点・テンプレ編集の各画面で変更を保存してください。時間帯は自動実行画面で確定します。|—|書き出しは保存済みの内容が対象です。管理・採点・テンプレ編集の各画面で変更を保存してください。時間帯は自動実行画面で確定します。|Only saved settings are exported. Save your changes in management, grading and template editing first. Confirm schedules in Automation.|—|未|未|未監査|
|setting.settings.importAndExportJSON|Code.gs 14357204df931d72|setting.settings.importAndExportJSON|JSONの入出力|—|JSONの入出力|Import and export JSON|—|未|未|未監査|
|setting.settings.excludesRostersPostsActiveAutomation|Code.gs f4166ec83b74511e|setting.settings.excludesRostersPostsActiveAutomation|名簿・送信履歴・自動実行の有効状態に加え、回答・採点結果・フォーム受付終了予約も含みません。|—|名簿・送信履歴・自動実行の有効状態に加え、回答・採点結果・フォーム受付終了予約も含みません。|Excludes rosters, posts, active automation, responses, grades and scheduled form closing times.|—|未|未|未監査|
|setting.settings.moveRostersResponsesGradesAnd|Code.gs 48704be1e1a3666c|setting.settings.moveRostersResponsesGradesAnd|名簿・回答・採点結果・送信履歴の移行はスプレッドシート側で行ってください。|—|名簿・回答・採点結果・送信履歴の移行はスプレッドシート側で行ってください。|Move rosters, responses, grades and posting history in the spreadsheet.|—|未|未|未監査|
|setting.settings.export|Code.gs 6224657a5d4fc7a9|setting.settings.export|出力|—|出力|Export|—|未|未|未監査|
|setting.settings.exportType|Code.gs 27c09f7a74df8cbc|setting.settings.exportType|出力する種類|—|出力する種類|Export type|—|未|未|未監査|
|setting.settings.includeTheFormTemplateURL|Code.gs b5d8a52d0d21b158|setting.settings.includeTheFormTemplateURL|ひな形フォームのURLを含める|—|ひな形フォームのURLを含める|Include the form template URL|—|未|未|未監査|
|setting.settings.includeReminderEmailAddresses|Code.gs 3924acfee7b7df17|setting.settings.includeReminderEmailAddresses|通知先メールを含める|—|通知先メールを含める|Include reminder email addresses|—|未|未|未監査|
|setting.settings.exportJSON|Code.gs 24eb523988b8b677|setting.settings.exportJSON|JSONを書き出す|—|JSONを書き出す|Export JSON|—|未|未|未監査|
|setting.settings.import|Code.gs 0eaa3519486fa8ec|setting.settings.import|入力|—|入力|Import|—|未|未|未監査|
|setting.settings.jsonFile|Code.gs b010d1597e9bcead|setting.settings.jsonFile|読み込むJSONファイル|—|読み込むJSONファイル|JSON file|—|未|未|未監査|
|setting.settings.turretDetectsTheFileType|Code.gs 5415210666443b58|setting.settings.turretDetectsTheFileType|種類はファイルの内容から自動判定します。内容を確認してから適用してください。|—|種類はファイルの内容から自動判定します。内容を確認してから適用してください。|Turret detects the file type. Review before applying.|—|未|未|未監査|
|setting.settings.detected|Code.gs a48605ae344e27bd|setting.settings.detected|判定結果：|—|判定結果：|Detected:|—|未|未|未監査|
|setting.settings.applyReviewedSettings|Code.gs 1e6908b0e35e1c31|setting.settings.applyReviewedSettings|確認した設定を適用|—|確認した設定を適用|Apply reviewed settings|—|未|未|未監査|
|setting.settings.cancelImport|Code.gs a7217a2811bec76a|setting.settings.cancelImport|読み込みを取り消す|—|読み込みを取り消す|Cancel import|—|未|未|未監査|
|setting.legacyMigration.migrateLegacyGrades|Code.gs c557de8e7a0a9dbe|setting.legacyMigration.migrateLegacyGrades|旧評価データの移行|—|旧評価データの移行|Migrate legacy grades|—|未|未|未監査|
|setting.legacyMigration.prepareFeedbackUsesPreviouslyImported|Code.gs 4fd4b3b494cc1afd|setting.legacyMigration.prepareFeedbackUsesPreviouslyImported|「送信データを準備」で、旧取り込み値を優先して引き継ぎます。旧シートは確認用に残ります。|—|「送信データを準備」で、旧取り込み値を優先して引き継ぎます。旧シートは確認用に残ります。|Prepare feedback uses previously imported values first. The old sheet stays available for review.|—|未|未|未監査|
|setting.legacyMigration.notMigrated|Code.gs 5da5ac20c43b4c38|setting.legacyMigration.notMigrated|未移行|—|未移行|Not migrated: |—|未|未|未監査|
|setting.legacyMigration.checkLegacyGrades|Code.gs 0f02d0e436c65b49|setting.legacyMigration.checkLegacyGrades|旧評価データを確認|—|旧評価データを確認|Check legacy grades|—|未|未|未監査|
|setting.bulkReturn.feedbackRecords|Code.gs 66cd9af9482f5255|setting.bulkReturn.feedbackRecords|送信データ|—|送信データ|Feedback records|—|未|未|未監査|
|setting.bulkReturn.prepareFeedback|Code.gs b661eb0259e11d5d|setting.bulkReturn.prepareFeedback|1　送信データを準備|—|1　送信データを準備|1  Prepare feedback|—|未|未|未監査|
|setting.bulkReturn.gradedResponsesSaveMessagesAnd|Code.gs 53b331d4929536bb|setting.bulkReturn.gradedResponsesSaveMessagesAnd|採点済みの回答 → 返信本文と宛先を送信シートに保存|—|採点済みの回答 → 返信本文と宛先を送信シートに保存|Graded responses → Save messages and recipients to the feedback sheet|—|未|未|未監査|
|setting.bulkReturn.prepare|Code.gs 8f6c293bbd0e29a8|setting.bulkReturn.prepare|準備する|—|準備する|Prepare|—|未|未|未監査|
|setting.bulkReturn.postToStudents|Code.gs 75b025b816fa16ff|setting.bulkReturn.postToStudents|2　生徒に送信|—|2　生徒に送信|2  Post to students|—|未|未|未監査|
|setting.bulkReturn.savedUnpostedMessagesClassroom|Code.gs 12fab3de51336150|setting.bulkReturn.savedUnpostedMessagesClassroom|保存済みの未送信本文 → Classroom|—|保存済みの未送信本文 → Classroom|Saved, unposted messages → Classroom|—|未|未|未監査|
|setting.bulkReturn.reviewPosts|Code.gs bdcf11ce273e55f1|setting.bulkReturn.reviewPosts|送信内容を確認|—|送信内容を確認|Review posts|—|未|未|未監査|
|setting.bulkReturn.changingGradesOrTemplatesAfter|Code.gs 03053bcbfe75f5cc|setting.bulkReturn.changingGradesOrTemplatesAfter|準備後の採点・テンプレート変更で、保存済みの本文は自動更新されません。|—|準備後の採点・テンプレート変更で、保存済みの本文は自動更新されません。|Changing grades or templates after preparation won’t update saved messages.|—|未|未|未監査|
|setting.updateDirtyStatus.unsaved|Code.gs 0d2535a438668997|setting.updateDirtyStatus.unsaved|未保存：|—|未保存：|Unsaved: |—|未|未|未監査|
|setting.updateDirtyStatus.inputIsKeptWhenSwitching|Code.gs 260a3a1c7d8f41c4|setting.updateDirtyStatus.inputIsKeptWhenSwitching|（画面の切り替え・状態の更新でも入力を保持）|—|（画面の切り替え・状態の更新でも入力を保持）| (input is kept when switching screens or refreshing)|—|未|未|未監査|
|setting.updateDirtyStatus.showingSavedSettings|Code.gs 92d518b6e6262b43|setting.updateDirtyStatus.showingSavedSettings|保存済みの設定を表示しています|—|保存済みの設定を表示しています|Showing saved settings|—|未|未|未監査|
|setting.requireSaved.saveTheseStepsFirstOr|Code.gs 688fcccac2a32ad6|setting.requireSaved.saveTheseStepsFirstOr|先に未保存の手順を保存するか「入力を戻す」を選んでください：|—|先に未保存の手順を保存するか「入力を戻す」を選んでください：|Save these steps first or choose Undo changes: |—|未|未|未監査|
|setting.requireSaved.yourInputIsStillHere|Code.gs dae9895a4ae68829|setting.requireSaved.yourInputIsStillHere|入力内容は保持しています。|—|入力内容は保持しています。|Your input is still here.|—|未|未|未監査|
|setting.refresh.couldnTLoadSettingsSelect|Code.gs 0e860a42b2b114c4|setting.refresh.couldnTLoadSettingsSelect|現在の設定を取得できませんでした。「状態を更新」で再試行してください。自動実行の停止はできます。|—|現在の設定を取得できませんでした。「状態を更新」で再試行してください。自動実行の停止はできます。|Couldn’t load settings. Select Refresh to try again. You can still stop automation.|—|未|未|未監査|
|setting.saveWithColumns.couldnTCheckResponseColumns|Code.gs 989d628fa3a1578f|setting.saveWithColumns.couldnTCheckResponseColumns|回答列を確認できません。候補を再取得してください。|—|回答列を確認できません。候補を再取得してください。|Couldn’t check response columns. Load the names again.|—|未|未|未監査|
|setting.saveWithColumns.resumeColumnSetupFirst|Code.gs 14c1017339addf99|setting.saveWithColumns.resumeColumnSetupFirst|先に列の設定を再開してください。|—|先に列の設定を再開してください。|Resume column setup first.|—|未|未|未監査|
|setting.saveWithColumns.enterANewColumnName|Code.gs a7a6ac3198579a79|setting.saveWithColumns.enterANewColumnName|新しい列名を入力してください。|—|新しい列名を入力してください。|Enter a new column name.|—|未|未|未監査|
|setting.saveWithColumns.reviewColumnsToAdd|Code.gs 72a1c344098411e7|setting.saveWithColumns.reviewColumnsToAdd|追加する列を確認|—|追加する列を確認|Review columns to add|—|未|未|未監査|
|setting.saveWithColumns.across|Code.gs 17b166cb19320701|setting.saveWithColumns.across|全|—|全|Across |—|未|未|未監査|
|setting.saveWithColumns.theseColumnsWillBeAdded|Code.gs 5b91be218a6ebde0|setting.saveWithColumns.theseColumnsWillBeAdded|今後作成するフォームの回答タブに追加します。|—|今後作成するフォームの回答タブに追加します。|These columns will be added to new response tabs.|—|未|未|未監査|
|setting.saveWithColumns.existingResponsesAndGradesAre|Code.gs 3a286a11760a2540|setting.saveWithColumns.existingResponsesAndGradesAre|既存の回答と採点値は保持します。|—|既存の回答と採点値は保持します。|Existing responses and grades are kept.|—|未|未|未監査|
|setting.saveWithColumns.save|Code.gs add24dedb7a47226|setting.saveWithColumns.save|保存する|—|保存する|Save|—|未|未|未監査|
|setting.saveWithColumns.settingsSaved|Code.gs 8860748ed5d3ac98|setting.saveWithColumns.settingsSaved|設定を保存しました。|—|設定を保存しました。|Settings saved.|—|未|未|未監査|
|setting.saveWithColumns.yourScheduleEditsAreStill|Code.gs 758c4bf310cd7d4b|setting.saveWithColumns.yourScheduleEditsAreStill|時間帯の入力は保持しています。|—|時間帯の入力は保持しています。|Your schedule edits are still here.|—|未|未|未監査|
|setting.saveAllSettings.confirmTheScheduleInAutomation|Code.gs 28430d555ab5554d|setting.saveAllSettings.confirmTheScheduleInAutomation|時間帯は「自動実行」で確定してください。入力は保持しています。|—|時間帯は「自動実行」で確定してください。入力は保持しています。|Confirm the schedule in Automation. Your edits are still here.|—|未|未|未監査|
|setting.saveAllSettings.noChangesToSave|Code.gs 26e568b09d25c256|setting.saveAllSettings.noChangesToSave|保存する変更はありません。|—|保存する変更はありません。|No changes to save.|—|未|未|未監査|
|setting.saveAllSettings.settingsChangedElsewhereCheckEach|Code.gs d7218f7751c70b77|setting.saveAllSettings.settingsChangedElsewhereCheckEach|外部で設定が変更されています。各手順の入力を確認し、競合を解消してから保存してください。入力は保持しています。|—|外部で設定が変更されています。各手順の入力を確認し、競合を解消してから保存してください。入力は保持しています。|Settings changed elsewhere. Check each step and resolve conflicts before saving. Your input is still here.|—|未|未|未監査|
|setting.confirmAction.continue|Code.gs 1bfa5ce0f9fa2991|setting.confirmAction.continue|実行する|—|実行する|Continue|—|未|未|未監査|
|setting.actionSummary.recipientsStudentsListedOnThe|Code.gs 6b5b6e76caba67f6|setting.actionSummary.recipientsStudentsListedOnThe|送信先：送信シートの生徒（Classroom）|—|送信先：送信シートの生徒（Classroom）|Recipients: students listed on the feedback sheet (Classroom)|—|未|未|未監査|
|setting.actionSummary.notPosted|Code.gs 7de38aa8ba666cac|setting.actionSummary.notPosted|未送信：|—|未送信：|Not posted: |—|未|未|未監査|
|setting.actionSummary.awaitingConfirmation|Code.gs fe2fe7b0d864b0fd|setting.actionSummary.awaitingConfirmation|送信確認待ち：|—|送信確認待ち：|Posting unconfirmed: |—|未|未|未監査|
|setting.actionSummary.noAutomaticRetry|Code.gs 7c3d177371d4baab|setting.actionSummary.noAutomaticRetry|件（自動再送しません）|—|件（自動再送しません）| (no automatic retry)|—|未|未|未監査|
|setting.actionSummary.youCanTUndoPosts|Code.gs fe48a9394e6ecff4|setting.actionSummary.youCanTUndoPosts|送信後のメッセージは取り消せません。先に送信シートの本文と宛先をご確認ください。|—|送信後のメッセージは取り消せません。先に送信シートの本文と宛先をご確認ください。|You can’t undo posts. Check the saved messages and recipients on the feedback sheet first.|—|未|未|未監査|
|setting.actionSummary.legacyGrades|Code.gs 769b056e165a09d1|setting.actionSummary.legacyGrades|対象：評価データ|—|対象：評価データ|Legacy grades: |—|未|未|未監査|
|setting.actionSummary.thisPermanentlyRemovesDataRows|Code.gs 44caca9e9f5f1b3a|setting.actionSummary.thisPermanentlyRemovesDataRows|データ行を削除します。元のフォーム回答と送信シートは残ります。削除は元に戻せません。|—|データ行を削除します。元のフォーム回答と送信シートは残ります。削除は元に戻せません。|This permanently removes data rows. Original responses and the feedback sheet are kept.|—|未|未|未監査|
|setting.actionSummary.notPosted2|Code.gs 58417b441d5b979b|setting.actionSummary.notPosted2|未送信|—|未送信|Not posted: |—|未|未|未監査|
|setting.actionSummary.errorLog|Code.gs 30947b18027c754e|setting.actionSummary.errorLog|対象：エラーシート|—|対象：エラーシート|Error log: |—|未|未|未監査|
|setting.actionSummary.thisPermanentlyClearsTheLog|Code.gs 879ced36c4e31491|setting.actionSummary.thisPermanentlyClearsTheLog|エラーログを削除します。原因そのものは解消されません。削除は元に戻せません。|—|エラーログを削除します。原因そのものは解消されません。削除は元に戻せません。|This permanently clears the log. It won’t fix the underlying issues.|—|未|未|未監査|
|setting.runAction.postToStudents|Code.gs dab18dae046e5a2b|setting.runAction.postToStudents|生徒への送信|—|生徒への送信|Post to students|—|未|未|未監査|
|setting.runAction.clearLegacyGrades|Code.gs 3ba684593d3ebd73|setting.runAction.clearLegacyGrades|評価データの削除|—|評価データの削除|Clear legacy grades|—|未|未|未監査|
|setting.runAction.clearFeedbackRows|Code.gs 88c8de6741b741ad|setting.runAction.clearFeedbackRows|送信シートのクリア|—|送信シートのクリア|Clear feedback rows|—|未|未|未監査|
|setting.runAction.clearErrorLog|Code.gs 9a842b88f49978c0|setting.runAction.clearErrorLog|エラーログの削除|—|エラーログの削除|Clear error log|—|未|未|未監査|
|setting.runAction.done|Code.gs e4701cfbf400565c|setting.runAction.done|処理が完了しました。|—|処理が完了しました。|Done.|—|未|未|未監査|
|setting.configureSchedule.saveRecipientsInResponsesAnd|Code.gs 6250a982ee001e98|setting.configureSchedule.saveRecipientsInResponsesAnd|回答先と通知先で通知先を登録してください。|—|回答先と通知先で通知先を登録してください。|Save recipients in Responses and reminders first.|—|未|未|未監査|
|setting.configureSchedule.schedulePreparationFirstThenPosting|Code.gs da4560d4a32d1e8b|setting.configureSchedule.schedulePreparationFirstThenPosting|準備、送信、通知の順に時間帯を設定してください。|—|準備、送信、通知の順に時間帯を設定してください。|Schedule preparation first, then posting, then reminders.|—|未|未|未監査|
|setting.configureSchedule.thisStopsManagedAutomationCreated|Code.gs 39f25a3de157f8b1|setting.configureSchedule.thisStopsManagedAutomationCreated|このアカウントが作成した管理対象の自動実行を停止します。|—|このアカウントが作成した管理対象の自動実行を停止します。|This stops managed automation created by this account.|—|未|未|未監査|
|setting.configureSchedule.legacyTriggers|Code.gs a953570ab87342f2|setting.configureSchedule.legacyTriggers|以前の処理のトリガー|—|以前の処理のトリガー|Legacy triggers: |—|未|未|未監査|
|setting.configureSchedule.willAlsoBeRemoved|Code.gs 6507a7aab3c48a2f|setting.configureSchedule.willAlsoBeRemoved|件も削除します。|—|件も削除します。| will also be removed.|—|未|未|未監査|
|setting.configureSchedule.otherTriggersAndAccountsAre|Code.gs a69b4b887304ae5d|setting.configureSchedule.otherTriggersAndAccountsAre|他の用途や別アカウントのトリガーは対象外です。|—|他の用途や別アカウントのトリガーは対象外です。|Other triggers and accounts are unaffected.|—|未|未|未監査|
|setting.configureSchedule.dailyJST|Code.gs 65548df7d5dfaaec|setting.configureSchedule.dailyJST|毎日・日本時間|—|毎日・日本時間|Daily (JST)|—|未|未|未監査|
|setting.configureSchedule.prepareFeedback|Code.gs e7146d5a36cb8e64|setting.configureSchedule.prepareFeedback|送信データの準備：|—|送信データの準備：|Prepare feedback: |—|未|未|未監査|
|setting.configureSchedule.postToStudents|Code.gs b230e9877c54898b|setting.configureSchedule.postToStudents|生徒への送信：|—|生徒への送信：|Post to students: |—|未|未|未監査|
|setting.configureSchedule.emailReminders|Code.gs 3170517d125e279f|setting.configureSchedule.emailReminders|定期メール：|—|定期メール：|Email reminders: |—|未|未|未監査|
|setting.configureSchedule.emailRemindersOff|Code.gs 902ec92ab9ceba10|setting.configureSchedule.emailRemindersOff|定期メール：オフ|—|定期メール：オフ|Email reminders: off|—|未|未|未監査|
|setting.configureSchedule.willBeRemovedWhenSwitching|Code.gs 666ea0bf51316bdb|setting.configureSchedule.willBeRemovedWhenSwitching|件を削除して切り替えます。|—|件を削除して切り替えます。| will be removed when switching.|—|未|未|未監査|
|setting.configureSchedule.onceStartedFeedbackIsPosted|Code.gs 5041ec7f183ecf52|setting.configureSchedule.onceStartedFeedbackIsPosted|開始後は生徒へ自動的に送信されます。|—|開始後は生徒へ自動的に送信されます。|Once started, feedback is posted to students automatically.|—|未|未|未監査|
|setting.configureSchedule.stopAutomation|Code.gs 545fef35022620d4|setting.configureSchedule.stopAutomation|自動実行を停止する|—|自動実行を停止する|Stop automation|—|未|未|未監査|
|setting.configureSchedule.updateAutomation|Code.gs 3ea14749cacb0878|setting.configureSchedule.updateAutomation|自動実行の時間帯を変更する|—|自動実行の時間帯を変更する|Update automation|—|未|未|未監査|
|setting.configureSchedule.startAutomation|Code.gs a94e5285a471a7db|setting.configureSchedule.startAutomation|自動実行を開始する|—|自動実行を開始する|Start automation|—|未|未|未監査|
|setting.configureSchedule.stop|Code.gs 11bc9b4da0ea83e4|setting.configureSchedule.stop|停止する|—|停止する|Stop|—|未|未|未監査|
|setting.configureSchedule.automationSaved|Code.gs 24267357d1cae4ae|setting.configureSchedule.automationSaved|自動実行を設定しました。|—|自動実行を設定しました。|Automation saved.|—|未|未|未監査|
|setting.configureSchedule.managedAutomationStoppedLegacyTriggers|Code.gs 80ecc3479a6789ab|setting.configureSchedule.managedAutomationStoppedLegacyTriggers|管理対象の自動実行は停止しましたが、以前の処理のトリガーが残っています。自動実行画面の注意事項を確認してください。|—|管理対象の自動実行は停止しましたが、以前の処理のトリガーが残っています。自動実行画面の注意事項を確認してください。|Managed automation stopped. Legacy triggers remain. Check the notes under Automation.|—|未|未|未監査|
|setting.configureSchedule.automationStopped|Code.gs 1c97be908bd65308|setting.configureSchedule.automationStopped|自動実行を停止しました。|—|自動実行を停止しました。|Automation stopped.|—|未|未|未監査|
|setting.configureSchedule.couldnTReloadAfterStopping|Code.gs f5c0864e53b8fd17|setting.configureSchedule.couldnTReloadAfterStopping|ただし、停止後の画面更新に失敗しました。「状態を更新」で再取得してください。|—|ただし、停止後の画面更新に失敗しました。「状態を更新」で再取得してください。|Couldn’t reload after stopping. Select Refresh.|—|未|未|未監査|
|setting.profileSummary.review|Code.gs c283876d92b49e62|setting.profileSummary.review|確認事項：|—|確認事項：|Review: |—|未|未|未監査|
|setting.inspectFile.chooseAJSONFileUp|Code.gs 4cd33529433f4796|setting.inspectFile.chooseAJSONFileUp|設定ファイルは|—|設定ファイルは|Choose a JSON file up to |—|未|未|未監査|
|setting.inspectFile.inSize|Code.gs 608867fab16f7782|setting.inspectFile.inSize|以下のJSONを選んでください。|—|以下のJSONを選んでください。| in size.|—|未|未|未監査|
|setting.inspectFile.reviewTheImportedSettingsNothing|Code.gs bd8a08c566745885|setting.inspectFile.reviewTheImportedSettingsNothing|読み込んだ設定の内容を確認してください。まだ適用していません。|—|読み込んだ設定の内容を確認してください。まだ適用していません。|Review the imported settings. Nothing has been applied yet.|—|未|未|未監査|
|setting.applyProfile.applyImportedSettings|Code.gs dbdb844003efd95c|setting.applyProfile.applyImportedSettings|読み込んだ設定を適用する|—|読み込んだ設定を適用する|Apply imported settings|—|未|未|未監査|
|setting.applyProfile.apply|Code.gs 2ebf9c4473008c8b|setting.applyProfile.apply|適用する|—|適用する|Apply|—|未|未|未監査|
|setting.applyProfile.settingsApplied|Code.gs 3afc02d9149047dd|setting.applyProfile.settingsApplied|設定を適用しました。|—|設定を適用しました。|Settings applied.|—|未|未|未監査|
|setting.applyProfile.settingsAppliedSelectRefreshTo|Code.gs c9672ce9ff27ce91|setting.applyProfile.settingsAppliedSelectRefreshTo|設定は適用しましたが、画面の更新に失敗しました。「状態を更新」で再取得してください。|—|設定は適用しましたが、画面の更新に失敗しました。「状態を更新」で再取得してください。|Settings applied. Select Refresh to reload the screen.|—|未|未|未監査|
|setting.command.youHaveUnsavedChanges|Code.gs b92423cdaa319a8e|setting.command.youHaveUnsavedChanges|未保存の入力があります|—|未保存の入力があります|You have unsaved changes|—|未|未|未監査|
|setting.command.closingThisWindowWillDiscard|Code.gs dda4e73913cfa434|setting.command.closingThisWindowWillDiscard|画面を閉じると、未保存の入力は失われます。|—|画面を閉じると、未保存の入力は失われます。|Closing this window will discard unsaved input.|—|未|未|未監査|
|setting.command.toSaveYourChangesCancel|Code.gs 3b0077a42f59b421|setting.command.toSaveYourChangesCancel|保存する場合はキャンセルして、各手順の保存ボタンを押してください。|—|保存する場合はキャンセルして、各手順の保存ボタンを押してください。|To save your changes, cancel and save each step.|—|未|未|未監査|
|setting.command.closeWithoutSaving|Code.gs b5be8efe46ac17e0|setting.command.closeWithoutSaving|保存せず閉じる|—|保存せず閉じる|Close without saving|—|未|未|未監査|
|setting.command.closeThisBrowserTab|Code.gs 3db9777cc8ffb136|setting.command.closeThisBrowserTab|このブラウザーのタブを閉じてください。|—|このブラウザーのタブを閉じてください。|Close this browser tab.|—|未|未|未監査|
|setting.command.refreshedYourInputIsStill|Code.gs c1c4005b704e42ed|setting.command.refreshedYourInputIsStill|状態を更新しました。未保存の入力は保持しています。外部で設定が変わった場合、保存時に競合をお知らせします。|—|状態を更新しました。未保存の入力は保持しています。外部で設定が変わった場合、保存時に競合をお知らせします。|Refreshed. Your input is still here. You’ll see any conflicts when you save.|—|未|未|未監査|
|setting.command.loadedTheLatestData|Code.gs 89d501552ca3d27c|setting.command.loadedTheLatestData|最新の状態を読み込みました。|—|最新の状態を読み込みました。|Loaded the latest data.|—|未|未|未監査|
|setting.command.columnNamesComeFromSaved|Code.gs 5e3dc6dd208e476c|setting.command.columnNamesComeFromSaved|列名候補は保存済みの参照元から取得します。先に「回答先」を保存してください。|—|列名候補は保存済みの参照元から取得します。先に「回答先」を保存してください。|Column names come from saved sources. Save response sources first.|—|未|未|未監査|
|setting.command.columnNamesLoaded|Code.gs 0bddfd3eae93307a|setting.command.columnNamesLoaded|件の列名候補を取得しました。|—|件の列名候補を取得しました。| column names loaded.|—|未|未|未監査|
|setting.command.columnsUpdatedForAllClasses|Code.gs 1c91bfe68f7e83d0|setting.command.columnsUpdatedForAllClasses|全クラスの列設定を完了しました。|—|全クラスの列設定を完了しました。|Columns updated for all classes.|—|未|未|未監査|
|setting.command.settingsExportedUseTheLink|Code.gs b2ac0aa7e58afaf1|setting.command.settingsExportedUseTheLink|設定ファイルを書き出しました。自動で保存されない場合はリンクから保存してください。|—|設定ファイルを書き出しました。自動で保存されない場合はリンクから保存してください。|Settings exported. Use the link if the download didn’t start.|—|未|未|未監査|
|setting.handleClick.undoChangesForThisStep|Code.gs 58636a51274ab1bd|setting.handleClick.undoChangesForThisStep|この手順の入力を戻す|—|この手順の入力を戻す|Undo changes for this step|—|未|未|未監査|
|setting.handleClick.discardChangesTo|Code.gs 42818865ef81f6c0|setting.handleClick.discardChangesTo|未保存の「|—|未保存の「|Discard changes to “|—|未|未|未監査|
|setting.handleClick.andRestoreTheLastLoaded|Code.gs ef8b7702e20daac2|setting.handleClick.andRestoreTheLastLoaded|」の入力を破棄し、最後に読み込んだ設定に戻します。|—|」の入力を破棄し、最後に読み込んだ設定に戻します。|” and restore the last loaded settings.|—|未|未|未監査|
|setting.handleClick.changesToThisStepDiscarded|Code.gs f00f5f97c150a2fe|setting.handleClick.changesToThisStepDiscarded|この手順の入力を戻しました。|—|この手順の入力を戻しました。|Changes to this step discarded.|—|未|未|未監査|
|setting.handleClick.sheetOpened|Code.gs c239d38236a741a0|setting.handleClick.sheetOpened|シートを開きました。|—|シートを開きました。|Sheet opened.|—|未|未|未監査|
|setting.handleClick.selectRefreshAfterEditingYour|Code.gs ed65d247757a99fe|setting.handleClick.selectRefreshAfterEditingYour|シートを編集したら「状態を更新」を押してください。入力中の内容は保持しています。|—|シートを編集したら「状態を更新」を押してください。入力中の内容は保持しています。|Select Refresh after editing. Your input is kept.|—|未|未|未監査|
|setting.formSettingsEditor.shortLabel|Code.gs 3133b48ce8ae45d8|setting.formSettingsEditor.shortLabel|の短い表記|—|の短い表記| — short label|—|未|未|未監査|
|setting.formSettingsEditor.editSettings|Code.gs f1a638aa75aeebcb|setting.formSettingsEditor.editSettings|設定を編集：|—|設定を編集：|Edit settings: |—|未|未|未監査|
|setting.formSettingsEditor.loadedSavedSettingsOnlyChanged|Code.gs 13dbde467dc0a161|setting.formSettingsEditor.loadedSavedSettingsOnlyChanged|保存済み設定を読み込みました。変更した項目だけを、選択したフォームへ反映します。各クラスの変更していない設定は保持します。|—|保存済み設定を読み込みました。変更した項目だけを、選択したフォームへ反映します。各クラスの変更していない設定は保持します。|Loaded saved settings. Only changed fields will be applied to the selected forms. Other class settings are kept.|—|未|未|未監査|
|setting.formSettingsEditor.formTitleClassLabelIs|Code.gs 5c68c820832964a1|setting.formSettingsEditor.formTitleClassLabelIs|フォーム名（{class_label} は短い表記）|class_label|フォーム名（{class_label} は短い表記）|Form title ({class_label} is the short label)|—|未|未|未監査|
|setting.formSettingsEditor.allowedDomainsOmit|Code.gs 68b39d3f32cfd240|setting.formSettingsEditor.allowedDomainsOmit|回答許可ドメイン（@なし）|—|回答許可ドメイン（@なし）|Allowed domains (omit @)|—|未|未|未監査|
|setting.formSettingsEditor.additionalEmailAddresses|Code.gs 5c26cd35aa235fce|setting.formSettingsEditor.additionalEmailAddresses|個別に許可するメール|—|個別に許可するメール|Additional email addresses|—|未|未|未監査|
|setting.formSettingsEditor.editShortClassLabels|Code.gs f692b73783c24013|setting.formSettingsEditor.editShortClassLabels|クラスの短い表記を編集|—|クラスの短い表記を編集|Edit short class labels|—|未|未|未監査|
|setting.formSettingsEditor.updatesFormAndMaterialTitles|Code.gs 3811d78cc00a8aa9|setting.formSettingsEditor.updatesFormAndMaterialTitles|フォーム名と資料タイトルへ反映します。回答タブ名は返却履歴を保持するため変更しません。|—|フォーム名と資料タイトルへ反映します。回答タブ名は返却履歴を保持するため変更しません。|Updates form and material titles. Response tab names stay unchanged to keep feedback history.|—|未|未|未監査|
|setting.formSettingsEditor.templateFolderAndResponseColumns|Code.gs a85b413b1fe5e3b5|setting.formSettingsEditor.templateFolderAndResponseColumns|ひな形・保存先・回答列の設定|—|ひな形・保存先・回答列の設定|Template, folder and response columns|—|未|未|未監査|
|setting.formSettingsEditor.template|Code.gs 5d7ffe16f52353bb|setting.formSettingsEditor.template|ひな形：|—|ひな形：|Template: |—|未|未|未監査|
|setting.formSettingsEditor.folder|Code.gs 896f27910fc673cd|setting.formSettingsEditor.folder|保存先：|—|保存先：|Folder: |—|未|未|未監査|
|setting.formSettingsEditor.emailColumn|Code.gs 2800011d14995946|setting.formSettingsEditor.emailColumn|メール列：|—|メール列：|Email column: |—|未|未|未監査|
|setting.formSettingsEditor.nameColumn|Code.gs c263eb7a2ace1345|setting.formSettingsEditor.nameColumn|／ 名前列：|—|／ 名前列：|/ Name column: |—|未|未|未監査|
|setting.formSettingsEditor.theseApplyWhenCreatingForms|Code.gs 121b9f868f9926da|setting.formSettingsEditor.theseApplyWhenCreatingForms|これらは作成時の設定です。設問はひな形を編集して「ひな形から更新」、評価・コメント列は専用の手順で追加できます。|—|これらは作成時の設定です。設問はひな形を編集して「ひな形から更新」、評価・コメント列は専用の手順で追加できます。|These apply when creating forms. Edit the template and choose Update from template for questions. Use Set up columns for grades and comments.|—|未|未|未監査|
|setting.formSettingsEditor.formsToUpdate|Code.gs c6ae3957325d23ba|setting.formSettingsEditor.formsToUpdate|変更を適用するフォーム|—|変更を適用するフォーム|Forms to update|—|未|未|未監査|
|setting.formSettingsEditor.saveTitlesAndTextUnder|Code.gs 8bfe6590cdd9ea68|setting.formSettingsEditor.saveTitlesAndTextUnder|投稿タイトルと投稿文は「資料を投稿」で保存してください。公開状態・予約日時・回答・採点結果は保持します。回答許可先を変更する場合は受付を一時停止し、完了後に元の状態へ戻します。|—|投稿タイトルと投稿文は「資料を投稿」で保存してください。公開状態・予約日時・回答・採点結果は保持します。回答許可先を変更する場合は受付を一時停止し、完了後に元の状態へ戻します。|Save titles and text under Post materials. Publication, schedules, answers and grades are kept. Changing access temporarily pauses responses, then restores the previous state.|—|未|未|未監査|
|setting.formSettingsEditor.reviewAndSaveChanges|Code.gs 940afc18163eebd6|setting.formSettingsEditor.reviewAndSaveChanges|変更内容を確認して保存|—|変更内容を確認して保存|Review and save changes|—|未|未|未監査|
|setting.formSettingsEditor.cancelEdits|Code.gs eec44a65f7e6a04d|setting.formSettingsEditor.cancelEdits|編集を取り消す|—|編集を取り消す|Cancel edits|—|未|未|未監査|
|setting.templateFormInput.editTemplate|Code.gs 193fedecd87c89cb|setting.templateFormInput.editTemplate|ひな形を編集|—|ひな形を編集|Edit template|—|未|未|未監査|
|setting.templateFormInput.loadSavedSettings|Code.gs 297793a9964bf08a|setting.templateFormInput.loadSavedSettings|保存済み設定を読み込む|—|保存済み設定を読み込む|Load saved settings|—|未|未|未監査|
|setting.templateFormInput.formTemplateURL|Code.gs b1cb46f573aeb15b|setting.templateFormInput.formTemplateURL|ひな形フォームURL|—|ひな形フォームURL|Form template URL|—|未|未|未監査|
|setting.templateFormInput.createsATemplateInThe|Code.gs 83c6d557b8ff3fe7|setting.templateFormInput.createsATemplateInThe|このスプレッドシートと同じフォルダに、必須の「授業の日付」を入れたひな形を作成し、URLを自動入力します。その他の設問を追加し、メール収集はフォーム側で必ず「確認済み」に設定してください。|—|このスプレッドシートと同じフォルダに、必須の「授業の日付」を入れたひな形を作成し、URLを自動入力します。その他の設問を追加し、メール収集はフォーム側で必ず「確認済み」に設定してください。|Creates a template in the spreadsheet folder with a required lesson date and fills in its URL. Add other questions and set email collection to Verified in Google Forms.|—|未|未|未監査|
|setting.templateFormInput.createAFormTemplate|Code.gs a1ef11fe41d75636|setting.templateFormInput.createAFormTemplate|ひな形フォームを新規作成|—|ひな形フォームを新規作成|Create a form template|—|未|未|未監査|
|setting.templateFormInput.iSetSettingsResponsesCollect|Code.gs 7a7ccb5412b134b9|setting.templateFormInput.iSetSettingsResponsesCollect|ひな形の「設定 → 回答 → メールアドレスを収集する」を「確認済み」に設定した|—|ひな形の「設定 → 回答 → メールアドレスを収集する」を「確認済み」に設定した|I set Settings → Responses → Collect email addresses to Verified in the template|—|未|未|未監査|
|setting.templateFormInput.checkEmailCollection|Code.gs 8d96ee69ce8470e4|setting.templateFormInput.checkEmailCollection|メール収集の確認|—|メール収集の確認|Check email collection|—|未|未|未監査|
|setting.templateFormInput.turretChecksOnlyWhetherCollection|Code.gs ce04d5f2fd76dc4e|setting.templateFormInput.turretChecksOnlyWhetherCollection|メール収集の有効・無効は自動確認します。収集方式は自動判定できないため、フォーム画面で確認してください。|—|メール収集の有効・無効は自動確認します。収集方式は自動判定できないため、フォーム画面で確認してください。|Turret checks only whether collection is on. Check the collection method yourself in Google Forms.|—|未|未|未監査|
|setting.materialSettingsChanges.enterANewTopicName|Code.gs 787f24bd2212e967|setting.materialSettingsChanges.enterANewTopicName|新しいトピック名を入力してください。|—|新しいトピック名を入力してください。|Enter a new topic name.|—|未|未|未監査|
|setting.materialSettingsChanges.useUpToCharactersFor|Code.gs f7cc714517a90243|setting.materialSettingsChanges.useUpToCharactersFor|トピック名は100文字以内で指定してください。|—|トピック名は100文字以内で指定してください。|Use up to 100 characters for a topic.|—|未|未|未監査|
|setting.materialTopicSummary.keepExistingTopic|Code.gs c4ab6e54c55c6a83|setting.materialTopicSummary.keepExistingTopic|変更しない（既存のまま）|—|変更しない（既存のまま）|Keep existing topic|—|未|未|未監査|
|setting.materialTopicSummary.topic|Code.gs 38f95606f34470e3|setting.materialTopicSummary.topic|トピック：|—|トピック：|Topic: |—|未|未|未監査|
|setting.materialTopicSummary.noneRemoveAssignedTopic|Code.gs 6eae05b3aaf463af|setting.materialTopicSummary.noneRemoveAssignedTopic|（なし・登録済みのトピックを解除）|—|（なし・登録済みのトピックを解除）| (none, remove assigned topic)|—|未|未|未監査|
|setting.refreshMaterialTopics.couldnTLoadTopics|Code.gs d6ac21667c416350|setting.refreshMaterialTopics.couldnTLoadTopics|トピックを取得できませんでした：|—|トピックを取得できませんでした：|Couldn’t load topics. |—|未|未|未監査|
|setting.missingMaterialTopicsSummary.classesMissingThisTopic|Code.gs 68501a9e82f0ae2d|setting.missingMaterialTopicsSummary.classesMissingThisTopic|同名トピックがないクラス：|—|同名トピックがないクラス：|Classes missing this topic: |—|未|未|未監査|
|setting.missingMaterialTopicsSummary.turretWillCreateTheSame|Code.gs 5f12cebe81d789cb|setting.missingMaterialTopicsSummary.turretWillCreateTheSame|上記のクラスに同名トピックを作成して反映します。|—|上記のクラスに同名トピックを作成して反映します。|Turret will create the same topic for these classes.|—|未|未|未監査|
|setting.remoteMaterialDifferencesSummary.textDifferencesInClassroom|Code.gs 3f63031a6eb4796a|setting.remoteMaterialDifferencesSummary.textDifferencesInClassroom|Classroom側の文面の差分：|—|Classroom側の文面の差分：|Text differences in Classroom: |—|未|未|未監査|
|setting.batchMaterialSaveStatus.saved|Code.gs ca26fa48aed67bf1|setting.batchMaterialSaveStatus.saved|保存済み|—|保存済み|Saved|—|未|未|未監査|
|setting.requireMaterialSettings.selectTheseClassesAndChoose|Code.gs 51c1d95f8b1464d2|setting.requireMaterialSettings.selectTheseClassesAndChoose|先に対象のクラスを選択して「設定を保存」を押してください：|—|先に対象のクラスを選択して「設定を保存」を押してください：|Select these classes and choose Save settings first: |—|未|未|未監査|
|setting.updateMaterialSettingsControls.thisSavesOnlyTheTitle|Code.gs 90159aaffcdc5c37|setting.updateMaterialSettingsControls.thisSavesOnlyTheTitle|：このボタンは投稿タイトル・投稿文・トピックだけを保存します。|—|：このボタンは投稿タイトル・投稿文・トピックだけを保存します。|. This saves only the title, text and topic.|—|未|未|未監査|
|setting.updateMaterialSettingsControls.unsavedSaveBeforePosting|Code.gs 2ddeec2a65da6097|setting.updateMaterialSettingsControls.unsavedSaveBeforePosting|未保存：保存してから投稿してください。|—|未保存：保存してから投稿してください。|Unsaved. Save before posting.|—|未|未|未監査|
|setting.scheduleInputToIso.enterADateAndTime|Code.gs 609b6758dc293ba2|setting.scheduleInputToIso.enterADateAndTime|日本時間の日時を入力してください。|—|日本時間の日時を入力してください。|Enter a date and time in JST.|—|未|未|未監査|
|setting.scheduleInputToIso.invalidDateOrTime|Code.gs 72953a96fa5c6cab|setting.scheduleInputToIso.invalidDateOrTime|日時が不正です。|—|日時が不正です。|Invalid date or time.|—|未|未|未監査|
|setting.scheduleDisplay.jst|Code.gs 93613f617a4d89c7|setting.scheduleDisplay.jst|（日本時間）|—|（日本時間）| (JST)|—|未|未|未監査|
|setting.parseDateInputText.useYYYYMMDDOr|Code.gs 3a4c969fe3944eb0|setting.parseDateInputText.useYYYYMMDDOr|日付は年/月/日、日時は年/月/日 時:分で入力してください。|—|日付は年/月/日、日時は年/月/日 時:分で入力してください。|Use YYYY/MM/DD or YYYY/MM/DD HH:mm.|—|未|未|未監査|
|setting.parseDateInputText.invalidDateOrTime|Code.gs 7eb7e2b1472616aa|setting.parseDateInputText.invalidDateOrTime|日付・日時が不正です。|—|日付・日時が不正です。|Invalid date or time.|—|未|未|未監査|
|setting.dateInputControl.yyyyMMDD|Code.gs 643924ed26336a2c|setting.dateInputControl.yyyyMMDD|年/月/日|—|年/月/日|YYYY/MM/DD|—|未|未|未監査|
|setting.dateInputControl.yyyyMMDDHHMm|Code.gs aa210c5e6f8ba555|setting.dateInputControl.yyyyMMDDHHMm|年/月/日 時:分|—|年/月/日 時:分|YYYY/MM/DD HH:mm|—|未|未|未監査|
|setting.dateInputControl.chooseFromCalendar|Code.gs 39932fa99936eab0|setting.dateInputControl.chooseFromCalendar|をカレンダーで選択|—|をカレンダーで選択| — choose from calendar|—|未|未|未監査|
|setting.validatePublishingDates.enterAFutureDateAnd|Code.gs f3df2aecdd5c9461|setting.validatePublishingDates.enterAFutureDateAnd|未来の日時を入力してください。|—|未来の日時を入力してください。|Enter a future date and time.|—|未|未|未監査|
|setting.validatePublishingDates.responseClosingMustBeAfter|Code.gs 9ec69e081fb4ce22|setting.validatePublishingDates.responseClosingMustBeAfter|：受付終了日時は資料の公開予定より後にしてください。|—|：受付終了日時は資料の公開予定より後にしてください。|. Response closing must be after scheduled publication.|—|未|未|未監査|
|setting.savePublishingDates.datesSavedInIndividualClass|Code.gs 347cecb76831eda3|setting.savePublishingDates.datesSavedInIndividualClass|日時を各クラスの個別設定に保存しました。|—|日時を各クラスの個別設定に保存しました。|Dates saved in individual class settings.|—|未|未|未監査|
|setting.individualOperations.resumeSettingsUpdate|Code.gs 52b1853f6b420d53|setting.individualOperations.resumeSettingsUpdate|設定の更新を再開|—|設定の更新を再開|Resume settings update|—|未|未|未監査|
|setting.individualOperations.closeForm|Code.gs bc2bacbaf2cd75a3|setting.individualOperations.closeForm|回答受付を停止|—|回答受付を停止|Close form|—|未|未|未監査|
|setting.individualOperations.resumeUpdate|Code.gs f4b87a6ae2ef6856|setting.individualOperations.resumeUpdate|更新を再開|—|更新を再開|Resume update|—|未|未|未監査|
|setting.individualOperations.repostMaterial|Code.gs e895d45f279d40e3|setting.individualOperations.repostMaterial|資料を再投稿|—|資料を再投稿|Repost material|—|未|未|未監査|
|setting.individualOperations.openForm|Code.gs ae9f8964e6b6efdb|setting.individualOperations.openForm|回答受付を開始|—|回答受付を開始|Open form|—|未|未|未監査|
|setting.individualOperations.updateFromTemplate|Code.gs 6d189c463c087731|setting.individualOperations.updateFromTemplate|ひな形から更新|—|ひな形から更新|Update from template|—|未|未|未監査|
|setting.individualOperations.cancelScheduledPost|Code.gs 24b929e7a7210feb|setting.individualOperations.cancelScheduledPost|資料の予約を取消|—|資料の予約を取消|Cancel scheduled post|—|未|未|未監査|
|setting.individualOperations.applyPostingTime|Code.gs 17201671acb9f629|setting.individualOperations.applyPostingTime|資料の予約日時を反映|—|資料の予約日時を反映|Apply posting time|—|未|未|未監査|
|setting.individualOperations.applyClosingTime|Code.gs 47c1a65df70d566a|setting.individualOperations.applyClosingTime|受付終了日時を反映|—|受付終了日時を反映|Apply closing time|—|未|未|未監査|
|setting.individualOperations.cancelScheduledClosing|Code.gs fcfb75602c1b7924|setting.individualOperations.cancelScheduledClosing|受付終了予約を取消|—|受付終了予約を取消|Cancel scheduled closing|—|未|未|未監査|
|setting.individualOperations.verifyPost|Code.gs 00bf2af32def2d3e|setting.individualOperations.verifyPost|投稿結果を照合|—|投稿結果を照合|Verify post|—|未|未|未監査|
|setting.individualOperations.checkPostingStatus|Code.gs c5199c76b299c386|setting.individualOperations.checkPostingStatus|投稿状態を確認|—|投稿状態を確認|Check posting status|—|未|未|未監査|
|setting.individualOperations.deletePost|Code.gs 85f2f23070ccf71c|setting.individualOperations.deletePost|投稿を削除|—|投稿を削除|Delete post|—|未|未|未監査|
|setting.individualOperations.loadSavedPostText|Code.gs b2b4647da5b41050|setting.individualOperations.loadSavedPostText|保存済みの投稿文面を読み込む|—|保存済みの投稿文面を読み込む|Load saved post text|—|未|未|未監査|
|setting.managedActionLabel.scheduleMaterial|Code.gs 6b76298cb4ae14d8|setting.managedActionLabel.scheduleMaterial|資料を予約|—|資料を予約|Schedule material|—|未|未|未監査|
|setting.managedActionLabel.changeScheduledTime|Code.gs ca544349af1c37e6|setting.managedActionLabel.changeScheduledTime|予約日時を変更|—|予約日時を変更|Change scheduled time|—|未|未|未監査|
|setting.managedActionLabel.setClosingTime|Code.gs 7fae3dd2d8256eb5|setting.managedActionLabel.setClosingTime|受付終了日時を設定|—|受付終了日時を設定|Set closing time|—|未|未|未監査|
|setting.managedActionSummary.publication|Code.gs 24ea63bbc5d0573b|setting.managedActionSummary.publication|資料公開：|—|資料公開：|Publication: |—|未|未|未監査|
|setting.managedActionSummary.responsesClose|Code.gs 84dc4b09365408ad|setting.managedActionSummary.responsesClose|受付終了：|—|受付終了：|Responses close: |—|未|未|未監査|
|setting.managedActionSummary.currentForm|Code.gs 8c16bbaa545661dd|setting.managedActionSummary.currentForm|現在のフォーム：|—|現在のフォーム：|Current form: |—|未|未|未監査|
|setting.managedActionSummary.acceptingResponses|Code.gs 96c74b85740d8fd2|setting.managedActionSummary.acceptingResponses|受付中|—|受付中|Accepting responses|—|未|未|未監査|
|setting.managedActionSummary.closed|Code.gs 230277734a5d0ef9|setting.managedActionSummary.closed|受付停止|—|受付停止|Closed|—|未|未|未監査|
|setting.managedActionSummary.responsesOpen|Code.gs cc158e2a5ccda02b|setting.managedActionSummary.responsesOpen|回答受付開始：|—|回答受付開始：|Responses open: |—|未|未|未監査|
|setting.managedActionSummary.theFormOpensAfterPublication|Code.gs f90f8b392f9e702b|setting.managedActionSummary.theFormOpensAfterPublication|Classroomでの公開を確認してからフォームの受付を開始します。|—|Classroomでの公開を確認してからフォームの受付を開始します。|The form opens after publication in Classroom is confirmed.|—|未|未|未監査|
|setting.managedActionSummary.theTimerChecksAboutEvery|Code.gs c3395276832bcdfa|setting.managedActionSummary.theTimerChecksAboutEvery|約5分間隔で期限を確認し、受付を停止します。実行時刻は遅れる場合があります。|—|約5分間隔で期限を確認し、受付を停止します。実行時刻は遅れる場合があります。|The timer checks about every five minutes. Closing may be delayed.|—|未|未|未監査|
|setting.managedActionSummary.keepsTheMaterialAsA|Code.gs f05ac035a46c8ad5|setting.managedActionSummary.keepsTheMaterialAsA|資料を下書きとして保持します。フォーム受付と受付終了予約は変更しません。|—|資料を下書きとして保持します。フォーム受付と受付終了予約は変更しません。|Keeps the material as a draft. Form availability and scheduled closing are unchanged.|—|未|未|未監査|
|setting.managedActionSummary.cancelsClosingOnlyPublicationStays|Code.gs 0a3ca13ea6b9ce24|setting.managedActionSummary.cancelsClosingOnlyPublicationStays|受付終了の予約だけを取り消します。資料の公開予定は変更せず、フォーム受付も自動再開しません。|—|受付終了の予約だけを取り消します。資料の公開予定は変更せず、フォーム受付も自動再開しません。|Cancels closing only. Publication stays scheduled. The form won’t reopen automatically.|—|未|未|未監査|
|setting.managedActionSummary.postID|Code.gs a6403d36d530168f|setting.managedActionSummary.postID|投稿ID：|—|投稿ID：|Post ID: |—|未|未|未監査|
|setting.managedActionSummary.postedAt|Code.gs d2f580447bc433bc|setting.managedActionSummary.postedAt|投稿日時：|—|投稿日時：|Posted at: |—|未|未|未監査|
|setting.managedActionSummary.unavailable|Code.gs fb6ca63f177b78a7|setting.managedActionSummary.unavailable|未取得|—|未取得|Unavailable|—|未|未|未監査|
|setting.managedActionSummary.permanentlyDeletesThePostOnly|Code.gs 70356f5bc25a6250|setting.managedActionSummary.permanentlyDeletesThePostOnly|投稿だけを削除します。回答・採点・送信済み状態は保持されます。削除した投稿は元に戻せません。|—|投稿だけを削除します。回答・採点・送信済み状態は保持されます。削除した投稿は元に戻せません。|Permanently deletes the post only. Responses, grades and posting records are kept.|—|未|未|未監査|
|setting.managedStage.waitingForSetup|Code.gs 7261ab486666635b|setting.managedStage.waitingForSetup|準備待ち|—|準備待ち|Waiting for setup|—|未|未|未監査|
|setting.managedStage.checkingCreation|Code.gs 9fba939f1e2057ae|setting.managedStage.checkingCreation|作成結果の確認待ち|—|作成結果の確認待ち|Checking creation|—|未|未|未監査|
|setting.managedStage.formCreated|Code.gs 03de2553aa87223d|setting.managedStage.formCreated|フォーム作成済み|—|フォーム作成済み|Form created|—|未|未|未監査|
|setting.managedStage.connectingResponses|Code.gs 6d968b3c3010472f|setting.managedStage.connectingResponses|回答先を設定中|—|回答先を設定中|Connecting responses|—|未|未|未監査|
|setting.managedStage.preparingColumns|Code.gs d8550f0f4861c6e3|setting.managedStage.preparingColumns|列を準備中|—|列を準備中|Preparing columns|—|未|未|未監査|
|setting.managedStage.readyToShare|Code.gs d7d38e2c96b0a81f|setting.managedStage.readyToShare|配布準備完了|—|配布準備完了|Ready to share|—|未|未|未監査|
|setting.managedStage.checkingPost|Code.gs 188269a7ae79d8ec|setting.managedStage.checkingPost|投稿結果の確認待ち|—|投稿結果の確認待ち|Checking post|—|未|未|未監査|
|setting.managedStage.checkingScheduleChange|Code.gs b851188d85465e4b|setting.managedStage.checkingScheduleChange|予約変更結果の確認待ち|—|予約変更結果の確認待ち|Checking schedule change|—|未|未|未監査|
|setting.managedStage.scheduled|Code.gs e9a9da21be9140af|setting.managedStage.scheduled|予約済み|—|予約済み|Scheduled|—|未|未|未監査|
|setting.managedStage.draftMaterial|Code.gs 6f49e5a34525a3c7|setting.managedStage.draftMaterial|資料は下書き|—|資料は下書き|Draft material|—|未|未|未監査|
|setting.managedStage.posted|Code.gs ba8c640b56920bc9|setting.managedStage.posted|投稿済み|—|投稿済み|Posted|—|未|未|未監査|
|setting.managedStage.checkingDeletion|Code.gs c162dbf57bd40a90|setting.managedStage.checkingDeletion|削除結果の確認待ち|—|削除結果の確認待ち|Checking deletion|—|未|未|未監査|
|setting.managedStage.postDeleted|Code.gs 2ccb72008df61e3c|setting.managedStage.postDeleted|投稿を削除済み|—|投稿を削除済み|Post deleted|—|未|未|未監査|
|setting.page.title|Code.gs 888e670bd83e2add|setting.page.title|タイトル|—|タイトル|Title|—|未|未|未監査|
|setting.page.postText|Code.gs 6818807dc1c6fe70|setting.page.postText|投稿文|—|投稿文|Post text|—|未|未|未監査|
|setting.page.topic|Code.gs a1c0ccb4912afb97|setting.page.topic|トピック|—|トピック|Topic|—|未|未|未監査|
|setting.page.publicationTime|Code.gs 234db162bd393e5f|setting.page.publicationTime|公開日時|—|公開日時|Publication time|—|未|未|未監査|
|setting.page.open|Code.gs cba8460dbc693b40|setting.page.open|受付開始|—|受付開始|Open|—|未|未|未監査|
|setting.page.close|Code.gs 3866ce20870132fd|setting.page.close|受付終了|—|受付終了|Close|—|未|未|未監査|
|setting.job.checkStatus|Code.gs 2e866c91abbc94fc|setting.job.checkStatus|の状態を確認してください。|—|の状態を確認してください。| — check status.|—|未|未|未監査|
|setting.publicationPanel.postNowOrScheduleMaterials|Code.gs a3ed7b80884f6f96|setting.publicationPanel.postNowOrScheduleMaterials|Classroomの「授業」に資料を即時投稿、または日時を指定して予約します。タイトルには {class_label} を使えます。受付開始の「公開と同時」は公開確認後に開始します。タイマーは約5分間隔で、実行が遅れることがあります。|class_label|Classroomの「授業」に資料を即時投稿、または日時を指定して予約します。タイトルには {class_label} を使えます。受付開始の「公開と同時」は公開確認後に開始します。タイマーは約5分間隔で、実行が遅れることがあります。|Post now or schedule materials in Classroom Classwork. Use {class_label} in the title. Opening at publication waits for confirmation. The timer checks about every five minutes and may run late.|—|未|未|未監査|
|setting.publicationPanel.createClassFormsInPrepare|Code.gs f3dd2bdf4bba2fca|setting.publicationPanel.createClassFormsInPrepare|「フォームを準備」でクラス別のフォームを作成してください。|—|「フォームを準備」でクラス別のフォームを作成してください。|Create class forms in Prepare forms.|—|未|未|未監査|
|setting.publicationPanel.repairTimer|Code.gs 5354ddd966ee3808|setting.publicationPanel.repairTimer|タイマーを修復|—|タイマーを修復|Repair timer|—|未|未|未監査|
|setting.publicationPanel.reloadTopics|Code.gs 9c9038d8cba66fa9|setting.publicationPanel.reloadTopics|トピックを再取得|—|トピックを再取得|Reload topics|—|未|未|未監査|
|setting.publicationPanel.updateAllForms|Code.gs 1f90f200f3532e5f|setting.publicationPanel.updateAllForms|すべてのフォームを更新|—|すべてのフォームを更新|Update all forms|—|未|未|未監査|
|setting.publicationPanel.refreshStatus|Code.gs 5c9c4c3cfa45b2d0|setting.publicationPanel.refreshStatus|状態を再取得|—|状態を再取得|Refresh status|—|未|未|未監査|
|setting.mountPublicationBoard.selectMultipleClassesToEdit|Code.gs c870a26bae8f36cf|setting.mountPublicationBoard.selectMultipleClassesToEdit|複数選択で表の先頭に共通の入力欄が開きます。色付きの編集箇所は未保存です。|—|複数選択で表の先頭に共通の入力欄が開きます。色付きの編集箇所は未保存です。|Select multiple classes to edit them together at the top. Highlighted edits are unsaved.|—|未|未|未監査|
|setting.mountPublicationBoard.selectUnposted|Code.gs e922c1f6ffcc77da|setting.mountPublicationBoard.selectUnposted|未投稿だけ選択|—|未投稿だけ選択|Select unposted|—|未|未|未監査|
|setting.mountPublicationBoard.clearSelection|Code.gs c4eb2cffcae3103d|setting.mountPublicationBoard.clearSelection|選択解除|—|選択解除|Clear selection|—|未|未|未監査|
|setting.mountPublicationBoard.undoApplication|Code.gs 99ce972bc107be92|setting.mountPublicationBoard.undoApplication|適用を取り消す|—|適用を取り消す|Undo application|—|未|未|未監査|
|setting.mountPublicationBoard.saveSettings|Code.gs 8bd9d658fb1f7a56|setting.mountPublicationBoard.saveSettings|設定を保存|—|設定を保存|Save settings|—|未|未|未監査|
|setting.mountPublicationBoard.postToClasses|Code.gs a26808c49eae1249|setting.mountPublicationBoard.postToClasses|クラスに投稿|—|クラスに投稿|Post to classes|—|未|未|未監査|
|setting.mountPublicationBoard.postsByClass|Code.gs 37057c68c8897dce|setting.mountPublicationBoard.postsByClass|クラス別の投稿一覧|—|クラス別の投稿一覧|Posts by class|—|未|未|未監査|
|setting.mountPublicationBoard.classPostsAndFormAvailability|Code.gs 63d9cdf6baa1fced|setting.mountPublicationBoard.classPostsAndFormAvailability|クラス別の投稿とフォーム受付|—|クラス別の投稿とフォーム受付|Class posts and form availability|—|未|未|未監査|
|setting.mountPublicationBoard.selectAllClasses|Code.gs ccc558e688da3d77|setting.mountPublicationBoard.selectAllClasses|全クラスを選択|—|全クラスを選択|Select all classes|—|未|未|未監査|
|setting.mountPublicationBoard.content|Code.gs 23d1b3ff51ac4e50|setting.mountPublicationBoard.content|投稿内容|—|投稿内容|Content|—|未|未|未監査|
|setting.mountPublicationBoard.classroomPost|Code.gs 5beb2b4be635a05a|setting.mountPublicationBoard.classroomPost|Classroom投稿|—|Classroom投稿|Classroom post|—|未|未|未監査|
|setting.mountPublicationBoard.responses|Code.gs 16721d650ca96556|setting.mountPublicationBoard.responses|フォーム受付|—|フォーム受付|Responses|—|未|未|未監査|
|setting.mountPublicationBoard.status|Code.gs 8121e60bc5af19d4|setting.mountPublicationBoard.status|状態|—|状態|Status|—|未|未|未監査|
|setting.mountPublicationBoard.cancel|Code.gs 4788d3bc9fde3bc7|setting.mountPublicationBoard.cancel|キャンセル|—|キャンセル|Cancel|—|未|未|未監査|
|setting.mountPublicationBoard.deleted|Code.gs 6c44410a1f467d79|setting.mountPublicationBoard.deleted|削除済み|—|削除済み|Deleted|—|未|未|未監査|
|setting.mountPublicationBoard.scheduleCanceled|Code.gs 3bc39abbcbfac07a|setting.mountPublicationBoard.scheduleCanceled|予約解除|—|予約解除|Schedule canceled|—|未|未|未監査|
|setting.mountPublicationBoard.notPosted|Code.gs 290d34880c366b7e|setting.mountPublicationBoard.notPosted|未投稿|—|未投稿|Not posted|—|未|未|未監査|
|setting.mountPublicationBoard.target|Code.gs fdfb90addd3d9ecb|setting.mountPublicationBoard.target|対象|—|対象|Target|—|未|未|未監査|
|setting.mountPublicationBoard.postNow|Code.gs 736c084777067060|setting.mountPublicationBoard.postNow|今すぐ投稿|—|今すぐ投稿|Post now|—|未|未|未監査|
|setting.mountPublicationBoard.atPublication|Code.gs 32c4b0b68ce5369c|setting.mountPublicationBoard.atPublication|公開と同時|—|公開と同時|At publication|—|未|未|未監査|
|setting.mountPublicationBoard.noClosingTime|Code.gs 0ebcee2b7e3231f8|setting.mountPublicationBoard.noClosingTime|終了なし|—|終了なし|No closing time|—|未|未|未監査|
|setting.mountPublicationBoard.notSpecified|Code.gs 4cb3b21055aec2bd|setting.mountPublicationBoard.notSpecified|指定なし|—|指定なし|Not specified|—|未|未|未監査|
|setting.mountPublicationBoard.blank|Code.gs 243f45cb7dabd4f0|setting.mountPublicationBoard.blank|（空欄）|—|（空欄）|(blank)|—|未|未|未監査|
|setting.badges.notYetOpen|Code.gs 7fba401c66d0afb6|setting.badges.notYetOpen|受付前|—|受付前|Not yet open|—|未|未|未監査|
|setting.badges.savedDataChangedReviewUnsaved|Code.gs 4b5acad56cca64d3|setting.badges.savedDataChangedReviewUnsaved|登録内容が変わりました。未保存の変更を確認してください。|—|登録内容が変わりました。未保存の変更を確認してください。|Saved data changed. Review unsaved edits.|—|未|未|未監査|
|setting.badges.form|Code.gs b439532beaac9bde|setting.badges.form|フォーム|—|フォーム|Form|—|未|未|未監査|
|setting.content.selectedRows|Code.gs 42888d90fdb50e6d|setting.content.selectedRows|選択行|—|選択行|Selected rows|—|未|未|未監査|
|setting.content.textEdited|Code.gs 1863c45bca8748f7|setting.content.textEdited|本文を編集済み|—|本文を編集済み|Text edited|—|未|未|未監査|
|setting.content.deleteText|Code.gs ef57bd889f8200dc|setting.content.deleteText|本文を削除|—|本文を削除|Delete text|—|未|未|未監査|
|setting.content.editText|Code.gs b233fd77ef7c53eb|setting.content.editText|本文を編集|—|本文を編集|Edit text|—|未|未|未監査|
|setting.content.addText|Code.gs 51cfe871d9f99111|setting.content.addText|本文を追加|—|本文を追加|Add text|—|未|未|未監査|
|setting.content.title|Code.gs 7b4d5cf7d77bdd36|setting.content.title|のタイトル|—|のタイトル| — title|—|未|未|未監査|
|setting.content.suffix|Code.gs c732993a3e5ce2b0|setting.content.suffix|の|—|の| — |—|未|未|未監査|
|setting.cell.edit|Code.gs 8bb49b6c2ffa896e|setting.cell.edit|を編集|—|を編集| — edit|—|未|未|未監査|
|setting.dates.open|Code.gs 48acdff219de5e37|setting.dates.open|開始|—|開始|Open|—|未|未|未監査|
|setting.dates.close|Code.gs 53b71ddbbda2f9b7|setting.dates.close|終了|—|終了|Close|—|未|未|未監査|
|setting.pageStatus.alreadyPublishedTimeCanT|Code.gs 739fe6e1a83ba38b|setting.pageStatus.alreadyPublishedTimeCanT|公開済みのため日時は変更できません|—|公開済みのため日時は変更できません|Already published. Time can’t be changed.|—|未|未|未監査|
|setting.pageStatus.select|Code.gs 0ee8518c1c35e0ce|setting.pageStatus.select|を選択|—|を選択| — select|—|未|未|未監査|
|setting.pageStatus.actions|Code.gs f5e59280fb9e10d6|setting.pageStatus.actions|の個別操作|—|の個別操作| — actions|—|未|未|未監査|
|setting.mountPublicationBoard.restored|Code.gs 288c84d9d51303ef|setting.mountPublicationBoard.restored|を適用前に戻しました。|—|を適用前に戻しました。| restored.|—|未|未|未監査|
|setting.bulkCell.published|Code.gs 61af332a2506449c|setting.bulkCell.published|公開済み|—|公開済み|Published|—|未|未|未監査|
|setting.bulkCell.noChange|Code.gs ae1015e47ac14b3e|setting.bulkCell.noChange|変更しない|—|変更しない|No change|—|未|未|未監査|
|setting.bulkCell.bulkEdit|Code.gs 1b360a0461a4dea4|setting.bulkCell.bulkEdit|まとめて|—|まとめて|Bulk edit|—|未|未|未監査|
|setting.sync.willBeRestored|Code.gs 07ec3b6f0091dfa0|setting.sync.willBeRestored|を適用前に戻します。|—|を適用前に戻します。| will be restored.|—|未|未|未監査|
|setting.sync.youCanUndoApplyTo|Code.gs 04f2ac6d7f025de6|setting.sync.youCanUndoApplyTo|「選択行に適用」で変更した内容を保存前に取り消せます。|—|「選択行に適用」で変更した内容を保存前に取り消せます。|You can undo Apply to selected rows before saving.|—|未|未|未監査|
|setting.sync.bulkInputsResetBecauseFewer|Code.gs c3501cd6b2a5ac03|setting.sync.bulkInputsResetBecauseFewer|選択が2クラス未満になったため、まとめて変更する欄をリセットしました。|—|選択が2クラス未満になったため、まとめて変更する欄をリセットしました。|Bulk inputs reset because fewer than two classes are selected.|—|未|未|未監査|
|setting.sync.applyToSelectedRows|Code.gs 653a2dfee1ee494f|setting.sync.applyToSelectedRows|選択行に適用|—|選択行に適用|Apply to selected rows|—|未|未|未監査|
|setting.sync.saveChangesToSelectedClasses|Code.gs 8b043d0228aa066b|setting.sync.saveChangesToSelectedClasses|選択したクラスの変更を保存します。新しい投稿は行いません。|—|選択したクラスの変更を保存します。新しい投稿は行いません。|Save changes to selected classes without creating posts.|—|未|未|未監査|
|setting.sync.saveSelectedChangesAndPost|Code.gs c79442aaaec5d165|setting.sync.saveSelectedChangesAndPost|選択したクラスの変更を保存し、未投稿のクラスに投稿・予約します。|—|選択したクラスの変更を保存し、未投稿のクラスに投稿・予約します。|Save selected changes and post or schedule for classes with no posts yet.|—|未|未|未監査|
|setting.sync.bulkEditsPending|Code.gs 498ffea401d52809|setting.sync.bulkEditsPending|まとめて変更を編集中|—|まとめて変更を編集中|Bulk edits pending|—|未|未|未監査|
|setting.sync.chooseApplyToSelectedRows|Code.gs 1160d1b8ba284f61|setting.sync.chooseApplyToSelectedRows|選択行に適用してください|—|選択行に適用してください|Choose Apply to selected rows|—|未|未|未監査|
|setting.sync.scheduled|Code.gs 23bb0909d011c651|setting.sync.scheduled|件　予約|—|件　予約| · Scheduled: |—|未|未|未監査|
|setting.sync.alsoUpdatingExistingPostsOr|Code.gs ae40ca860de1a552|setting.sync.alsoUpdatingExistingPostsOr|既存の投稿・予約も|—|既存の投稿・予約も|Also updating existing posts or schedules: |—|未|未|未監査|
|setting.sync.toUpdate|Code.gs f49981c984a28632|setting.sync.toUpdate|件更新|—|件更新| to update|—|未|未|未監査|
|setting.sync.postingAlsoSavesSettings|Code.gs 883d9b32f0b0159d|setting.sync.postingAlsoSavesSettings|投稿時に設定も保存します|—|投稿時に設定も保存します|Posting also saves settings|—|未|未|未監査|
|setting.sync.settingsChanges|Code.gs 60dc9c12cb31319b|setting.sync.settingsChanges|設定の変更|—|設定の変更|Settings changes|—|未|未|未監査|
|setting.sync.noNewPosts|Code.gs 16253cb410be8839|setting.sync.noNewPosts|新規投稿なし|—|新規投稿なし|No new posts|—|未|未|未監査|
|setting.sync.existingMaterialsWonTBe|Code.gs a1f278789965c2a6|setting.sync.existingMaterialsWonTBe|既存の資料は再投稿しません|—|既存の資料は再投稿しません|Existing materials won’t be reposted|—|未|未|未監査|
|setting.sync.selectClasses|Code.gs 6e859bf366949534|setting.sync.selectClasses|クラスを選択してください|—|クラスを選択してください|Select classes|—|未|未|未監査|
|setting.mountPublicationBoard.addedToSelection|Code.gs f626dc8b71f5c152|setting.mountPublicationBoard.addedToSelection|を選択に追加しました。|—|を選択に追加しました。| added to selection.|—|未|未|未監査|
|setting.calendar.unpublished|Code.gs b6b50ab480619782|setting.calendar.unpublished|公開前の|—|公開前の|Unpublished: |—|未|未|未監査|
|setting.calendar.previousMonth|Code.gs c51f0a11a06c1522|setting.calendar.previousMonth|前の月|—|前の月|Previous month|—|未|未|未監査|
|setting.calendar.nextMonth|Code.gs 2819fcf9ff437f49|setting.calendar.nextMonth|次の月|—|次の月|Next month|—|未|未|未監査|
|setting.calendar.today|Code.gs 9f0516ed8f2a6e24|setting.calendar.today|今日|—|今日|Today|—|未|未|未監査|
|setting.calendar.time|Code.gs fc73a1856f97ddb7|setting.calendar.time|時刻|—|時刻|Time|—|未|未|未監査|
|setting.calendar.done|Code.gs f4f366d8c966e45a|setting.calendar.done|決定|—|決定|Done|—|未|未|未監査|
|setting.calendar.chooseDate|Code.gs b82ab6daad66c3d6|setting.calendar.chooseDate|日付を選択|—|日付を選択|Choose date|—|未|未|未監査|
|setting.calendar.enterTime|Code.gs e2034d9259a21995|setting.calendar.enterTime|時刻を入力|—|時刻を入力|Enter time|—|未|未|未監査|
|setting.calendar.chooseADate|Code.gs 529410872264bf06|setting.calendar.chooseADate|適用する日付を選んでください。|—|適用する日付を選んでください。|Choose a date.|—|未|未|未監査|
|setting.calendar.selectAFutureDateAnd|Code.gs c4acd8501f79029b|setting.calendar.selectAFutureDateAnd|未来の日時を指定してください。|—|未来の日時を指定してください。|Select a future date and time.|—|未|未|未監査|
|setting.calendar.chooseATimeAfterPublication|Code.gs 0ab3e523c4363992|setting.calendar.chooseATimeAfterPublication|の公開・受付開始より後を選んでください。|—|の公開・受付開始より後を選んでください。| — choose a time after publication and opening.|—|未|未|未監査|
|setting.writing.applyToSelectedRowsReplaces|Code.gs d46efe0cfd9e4005|setting.writing.applyToSelectedRowsReplaces|「選択行に適用」を押すと、選択中のクラスの本文が置き換わります。|—|「選択行に適用」を押すと、選択中のクラスの本文が置き換わります。|Apply to selected rows replaces the text for selected classes.|—|未|未|未監査|
|setting.writing.changesTheTextOnlyTitles|Code.gs a2f82cbf766f6fcd|setting.writing.changesTheTextOnlyTitles|タイトルや公開日時はそのままに、本文だけを変更します。|—|タイトルや公開日時はそのままに、本文だけを変更します。|Changes the text only. Titles and publication times stay unchanged.|—|未|未|未監査|
|setting.writing.postText|Code.gs 7c539aa2458ae577|setting.writing.postText|投稿本文|—|投稿本文|Post text|—|未|未|未監査|
|setting.writing.typeAMessageToStudents|Code.gs 2de0cf20595fe11d|setting.writing.typeAMessageToStudents|生徒に伝えたい内容を入力|—|生徒に伝えたい内容を入力|Type a message to students|—|未|未|未監査|
|setting.writing.textVariesByClass|Code.gs e6e9d30956ca7532|setting.writing.textVariesByClass|各クラスの本文は異なります|—|各クラスの本文は異なります|Text varies by class|—|未|未|未監査|
|setting.writing.applyToList|Code.gs ccbff4427604231b|setting.writing.applyToList|一覧に反映|—|一覧に反映|Apply to list|—|未|未|未監査|
|setting.writing.enterSharedText|Code.gs 95e8d4a26c1ad74b|setting.writing.enterSharedText|共通の本文を入力してください。|—|共通の本文を入力してください。|Enter shared text.|—|未|未|未監査|
|setting.topicMenu.createTopic|Code.gs 6b734dbe27f6b0a5|setting.topicMenu.createTopic|＋ 新しいトピックを作成|—|＋ 新しいトピックを作成|＋ Create topic|—|未|未|未監査|
|setting.topicMenu.createTopic2|Code.gs e993fc0fb84b802c|setting.topicMenu.createTopic2|新しいトピックを作成|—|新しいトピックを作成|Create topic|—|未|未|未監査|
|setting.topicMenu.topicName|Code.gs 3a8fbd6e513e3b89|setting.topicMenu.topicName|トピック名|—|トピック名|Topic name|—|未|未|未監査|
|setting.topicMenu.eGGeneExpression|Code.gs ca7384a8f29370a7|setting.topicMenu.eGGeneExpression|例　遺伝情報の発現|—|例　遺伝情報の発現|e.g. Gene expression|—|未|未|未監査|
|setting.topicMenu.createdOnSaveOrPost|Code.gs 73a2e9243de0b519|setting.topicMenu.createdOnSaveOrPost|設定の保存または投稿の確定時に作成します。同名のトピックがあるクラスでは既存のものを使います。|—|設定の保存または投稿の確定時に作成します。同名のトピックがあるクラスでは既存のものを使います。|Created on save or post confirmation. Classes with a matching topic will reuse it.|—|未|未|未監査|
|setting.topicMenu.enterToCharacters|Code.gs d0e7d5fccd5e8e9e|setting.topicMenu.enterToCharacters|1〜100文字のトピック名を入力してください。|—|1〜100文字のトピック名を入力してください。|Enter 1 to 100 characters.|—|未|未|未監査|
|setting.individual.undoUnsavedChanges|Code.gs 34edccd743e27d7c|setting.individual.undoUnsavedChanges|未保存の変更を戻す|—|未保存の変更を戻す|Undo unsaved changes|—|未|未|未監査|
|setting.individual.saveSettingsOrUndoUnsaved|Code.gs 0e0fba243a5e9dd3|setting.individual.saveSettingsOrUndoUnsaved|先に設定を保存するか、未保存の変更を戻してください。|—|先に設定を保存するか、未保存の変更を戻してください。|Save settings or undo unsaved changes first.|—|未|未|未監査|
|setting.individual.savedDataChanged|Code.gs 63f7645c120d6174|setting.individual.savedDataChanged|保存内容が更新されています|—|保存内容が更新されています|Saved data changed|—|未|未|未監査|
|setting.individual.responsesAndGrades|Code.gs 466aecdbd510a21c|setting.individual.responsesAndGrades|回答・採点|—|回答・採点|Responses and grades|—|未|未|未監査|
|setting.individual.openPost|Code.gs b9c4601145a1244b|setting.individual.openPost|投稿を開く|—|投稿を開く|Open post|—|未|未|未監査|
|setting.mountPublicationBoard.appliedToListNothingSaved|Code.gs 1f61d745dd2f281e|setting.mountPublicationBoard.appliedToListNothingSaved|一覧に適用しました。保存・投稿はまだ行っていません。|—|一覧に適用しました。保存・投稿はまだ行っていません。|Applied to list. Nothing saved or posted yet.|—|未|未|未監査|
|setting.mountPublicationBoard.noChanges|Code.gs bdf4642c2d27a325|setting.mountPublicationBoard.noChanges|変更はありません。|—|変更はありません。|No changes.|—|未|未|未監査|
|setting.submit.theSelectionNoLongerMatches|Code.gs 5d2ccb2e5926cc13|setting.submit.theSelectionNoLongerMatches|確認対象が一致しません。|—|確認対象が一致しません。|The selection no longer matches.|—|未|未|未監査|
|setting.submit.couldnTVerifyTheSelected|Code.gs d391227167b5ec2c|setting.submit.couldnTVerifyTheSelected|対象クラスを確認できませんでした。|—|対象クラスを確認できませんでした。|Couldn’t verify the selected classes.|—|未|未|未監査|
|setting.submit.schedulePost|Code.gs 8717499274c7a1f1|setting.submit.schedulePost|予約投稿|—|予約投稿|Schedule post|—|未|未|未監査|
|setting.submit.updateScheduledMaterial|Code.gs a12997f62aec9f7b|setting.submit.updateScheduledMaterial|予約済みの資料を更新|—|予約済みの資料を更新|Update scheduled material|—|未|未|未監査|
|setting.submit.updatePublishedSettings|Code.gs 40e2e4f0c0d04e71|setting.submit.updatePublishedSettings|公開中の設定を更新|—|公開中の設定を更新|Update published settings|—|未|未|未監査|
|setting.submit.newTopicForThisClass|Code.gs 6c80fb005d4ed0e0|setting.submit.newTopicForThisClass|このクラスにトピックを新規作成：|—|このクラスにトピックを新規作成：|New topic for this class: |—|未|未|未監査|
|setting.submit.checkThatTheSelectedForms|Code.gs 4499dfc82b1ddf7c|setting.submit.checkThatTheSelectedForms|対象フォームでメールアドレスの収集が「確認済み」に設定されていることを確認してください。|—|対象フォームでメールアドレスの収集が「確認済み」に設定されていることを確認してください。|Check that the selected forms collect Verified email addresses.|—|未|未|未監査|
|setting.submit.reviewSettingsAndPosts|Code.gs 1cfe997230294ab4|setting.submit.reviewSettingsAndPosts|保存と投稿の確認|—|保存と投稿の確認|Review settings and posts|—|未|未|未監査|
|setting.submit.reviewSettings|Code.gs 9553d93982679657|setting.submit.reviewSettings|設定の保存内容を確認|—|設定の保存内容を確認|Review settings|—|未|未|未監査|
|setting.submit.saveAndPostOrSchedule|Code.gs 3f6fe261dc6e61d0|setting.submit.saveAndPostOrSchedule|保存して投稿・予約|—|保存して投稿・予約|Save and post or schedule|—|未|未|未監査|
|setting.submit.working|Code.gs 22aea3f6e6283577|setting.submit.working|処理中|—|処理中|Working|—|未|未|未監査|
|setting.forms.loadingUpdates|Code.gs 6e495b0964f7ee1d|setting.forms.loadingUpdates|最新情報を取得中…|—|最新情報を取得中…|Loading updates…|—|未|未|未監査|
|setting.forms.showingPreviousData|Code.gs 92cecf3db84177ba|setting.forms.showingPreviousData|前回取得した内容を表示しています。|—|前回取得した内容を表示しています。|Showing previous data.|—|未|未|未監査|
|setting.forms.couldnTGetUpdates|Code.gs 8d338897617fb27f|setting.forms.couldnTGetUpdates|最新情報を取得できませんでした。|—|最新情報を取得できませんでした。|Couldn’t get updates.|—|未|未|未監査|
|setting.forms.retry|Code.gs b87b66174e72bc00|setting.forms.retry|再取得|—|再取得|Retry|—|未|未|未監査|
|setting.forms.loadingForms|Code.gs 92b8c883f1aecec3|setting.forms.loadingForms|フォーム情報を取得しています…|—|フォーム情報を取得しています…|Loading forms…|—|未|未|未監査|
|setting.forms.destinationFolderURL|Code.gs 2fb6812cdd4164a5|setting.forms.destinationFolderURL|保存先フォルダURL|—|保存先フォルダURL|Destination folder URL|—|未|未|未監査|
|setting.forms.formTitleClassLabelUses|Code.gs e333e2aa83a9116c|setting.forms.formTitleClassLabelUses|フォーム名（{class_label} は下の短い表記）|class_label|フォーム名（{class_label} は下の短い表記）|Form title ({class_label} uses the short label below)|—|未|未|未監査|
|setting.forms.schoolDomainsOmitEG|Code.gs 83791d7740b5dca4|setting.forms.schoolDomainsOmitEG|回答を許可する学校ドメイン（@なし・例：school.example）|—|回答を許可する学校ドメイン（@なし・例：school.example）|School domains (omit @, e.g. school.example)|—|未|未|未監査|
|setting.forms.otherAllowedEmailAddressesE|Code.gs 7b1fd072b1aa7afb|setting.forms.otherAllowedEmailAddressesE|個別に許可するメール（個人テスト用など）|—|個別に許可するメール（個人テスト用など）|Other allowed email addresses (e.g. test accounts)|—|未|未|未監査|
|setting.forms.existingEmailColumn|Code.gs 25962c51620c2168|setting.forms.existingEmailColumn|既存のメール列名|—|既存のメール列名|Existing email column|—|未|未|未監査|
|setting.forms.columnForStudentNames|Code.gs 7d2ba9b6de9ab766|setting.forms.columnForStudentNames|名前を補完する列|—|名前を補完する列|Column for student names|—|未|未|未監査|
|setting.forms.namesTrackingAnd|Code.gs 99828fbf1811ae7f|setting.forms.namesTrackingAnd|名前補完・管理・|—|名前補完・管理・|Names, tracking and |—|未|未|未監査|
|setting.forms.columnsAreCreatedAutomaticallyTracking|Code.gs 86bf525f92ed7ce9|setting.forms.columnsAreCreatedAutomaticallyTracking|の列は自動作成します。管理・送信状態の列名は変更できません。評価・コメント列は全クラス共通です。|—|の列は自動作成します。管理・送信状態の列名は変更できません。評価・コメント列は全クラス共通です。| columns are created automatically. Tracking and posting status names are fixed. Grades and comments use the same columns across classes.|—|未|未|未監査|
|setting.forms.setUpColumns|Code.gs 203bc33d82ee6243|setting.forms.setUpColumns|列の設定へ|—|列の設定へ|Set up columns|—|未|未|未監査|
|setting.forms.createFormsFromATemplate|Code.gs c461fa96c101dbdb|setting.forms.createFormsFromATemplate|ひな形からフォームを作成|—|ひな形からフォームを作成|Create forms from a template|—|未|未|未監査|
|setting.forms.responseTabsAndTrackingColumns|Code.gs 49a85e3a6c110235|setting.forms.responseTabsAndTrackingColumns|回答タブと管理用の列|—|回答タブと管理用の列|Response tabs and tracking columns|—|未|未|未監査|
|setting.forms.classLabels|Code.gs 066507c122ccf87a|setting.forms.classLabels|クラスの表記|—|クラスの表記|Class labels|—|未|未|未監査|
|setting.forms.chooseTheClassesFirst|Code.gs 1190efffa380015a|setting.forms.chooseTheClassesFirst|対象クラスを選択してください。|—|対象クラスを選択してください。|Choose the classes first.|—|未|未|未監査|
|setting.forms.selectClasses|Code.gs 253e1728c9cb01a1|setting.forms.selectClasses|クラスを選択する|—|クラスを選択する|Select classes|—|未|未|未監査|
|setting.forms.reviewCreation|Code.gs e8466563b29da844|setting.forms.reviewCreation|作成内容を確認|—|作成内容を確認|Review creation|—|未|未|未監査|
|setting.formRecords.continueSetup|Code.gs 26882c86be320b64|setting.formRecords.continueSetup|準備を続ける|—|準備を続ける|Continue setup|—|未|未|未監査|
|setting.formRecords.checkCreationResult|Code.gs 6d0bb711eddadeda|setting.formRecords.checkCreationResult|作成結果を照合|—|作成結果を照合|Check creation result|—|未|未|未監査|
|setting.formRecords.recreateThisFormOnly|Code.gs ad7c265d21a0bbf1|setting.formRecords.recreateThisFormOnly|このフォームだけ再作成|—|このフォームだけ再作成|Recreate this form only|—|未|未|未監査|
|setting.formRecords.post|Code.gs 08ce94ef19679424|setting.formRecords.post|投稿|—|投稿|Post|—|未|未|未監査|
|setting.formRecords.editSettings|Code.gs ff866a7d1c0466e1|setting.formRecords.editSettings|設定を編集|—|設定を編集|Edit settings|—|未|未|未監査|
|setting.formRecords.publicationScheduledFor|Code.gs 2dc44fd16e53424f|setting.formRecords.publicationScheduledFor|資料公開予定：|—|資料公開予定：|Publication scheduled for: |—|未|未|未監査|
|setting.formRecords.closed|Code.gs bfd55bbac46a526a|setting.formRecords.closed|停止確認済み|—|停止確認済み|Closed|—|未|未|未監査|
|setting.formRecords.closingFailedAwaitingRetry|Code.gs 9a298f8419fa9f2d|setting.formRecords.closingFailedAwaitingRetry|停止失敗・再試行待ち|—|停止失敗・再試行待ち|Closing failed, awaiting retry|—|未|未|未監査|
|setting.formRecords.awaitingConfirmation|Code.gs 3abe3dc80806cc68|setting.formRecords.awaitingConfirmation|確認待ち|—|確認待ち|Awaiting confirmation|—|未|未|未監査|
|setting.formRecords.settingsUpdateIncomplete|Code.gs 94a2047c087df16a|setting.formRecords.settingsUpdateIncomplete|設定の更新途中|—|設定の更新途中|Settings update incomplete|—|未|未|未監査|
|setting.formRecords.updateIncomplete|Code.gs 24eac30b54fc1bab|setting.formRecords.updateIncomplete|更新途中|—|更新途中|Update incomplete|—|未|未|未監査|
|setting.formRecords.atLastCheck|Code.gs 1528778a2df2b609|setting.formRecords.atLastCheck|最終確認時：回答受付|—|最終確認時：回答受付|At last check: |—|未|未|未監査|
|setting.formRecords.open|Code.gs a80c338ace0cb2a6|setting.formRecords.open|中|—|中|open|—|未|未|未監査|
|setting.formRecords.closed2|Code.gs 683144ad2bc0b51b|setting.formRecords.closed2|停止|—|停止|closed|—|未|未|未監査|
|setting.formRecords.preparedForms|Code.gs 7b87e939d5fe729e|setting.formRecords.preparedForms|準備したフォーム|—|準備したフォーム|Prepared forms|—|未|未|未監査|
|setting.formRecords.individualFeedbackHistory|Code.gs 273542fc9265cba6|setting.formRecords.individualFeedbackHistory|個別返却の履歴|—|個別返却の履歴|Individual feedback history|—|未|未|未監査|
|setting.formRecords.actions|Code.gs 529d07ec51e1dbf3|setting.formRecords.actions|操作|—|操作|Actions|—|未|未|未監査|
|setting.formRecords.previous|Code.gs e8b83d99aa7dc472|setting.formRecords.previous|前の50件|—|前の50件|Previous 50|—|未|未|未監査|
|setting.formRecords.feedback|Code.gs 830556ac85a6a225|setting.formRecords.feedback|返却|—|返却|Feedback|—|未|未|未監査|
|setting.formRecords.next|Code.gs 1d298c970e7a833e|setting.formRecords.next|次の50件|—|次の50件|Next 50|—|未|未|未監査|
|setting.formRecords.noFormsCreatedYet|Code.gs 45ba5f53a298a3a2|setting.formRecords.noFormsCreatedYet|まだ作成履歴がありません。|—|まだ作成履歴がありません。|No forms created yet.|—|未|未|未監査|
|setting.operationCopy.copyForNextTerm|Code.gs 4e260732bc50ec8d|setting.operationCopy.copyForNextTerm|次の期間用に複製|—|次の期間用に複製|Copy for next term|—|未|未|未監査|
|setting.operationCopy.copiesRostersAndExportsSettings|Code.gs 7947a634ea90c47c|setting.operationCopy.copiesRostersAndExportsSettings|名簿を複製し、設定JSONを出力します。複製先でJSONを読み込み、Webデプロイと自動実行を設定してください。|—|名簿を複製し、設定JSONを出力します。複製先でJSONを読み込み、Webデプロイと自動実行を設定してください。|Copies rosters and exports settings as JSON. Import the file in the copy, deploy the web app and set up automation.|—|未|未|未監査|
|setting.operationCopy.newSpreadsheetName|Code.gs 138952bec735c00a|setting.operationCopy.newSpreadsheetName|新しい運用名|—|新しい運用名|New spreadsheet name|—|未|未|未監査|
|setting.operationCopy.reviewCopy|Code.gs 9343d80e9f08a4bd|setting.operationCopy.reviewCopy|複製内容を確認|—|複製内容を確認|Review copy|—|未|未|未監査|
|setting.returnHistory.manageIndividualPosts|Code.gs 4514d94c3951e0c4|setting.returnHistory.manageIndividualPosts|個別返却の投稿を管理|—|個別返却の投稿を管理|Manage individual posts|—|未|未|未監査|
|setting.returnHistory.individualFeedbackPosts|Code.gs e72030dde896eb56|setting.returnHistory.individualFeedbackPosts|個別返却の投稿管理|—|個別返却の投稿管理|Individual feedback posts|—|未|未|未監査|
|setting.returnHistory.deletingKeepsResponsesGradesAnd|Code.gs 958e40c706fde523|setting.returnHistory.deletingKeepsResponsesGradesAnd|削除しても回答・採点・送信済み状態は保持され、再送しません。|—|削除しても回答・採点・送信済み状態は保持され、再送しません。|Deleting keeps responses, grades and sent status. Nothing is resent.|—|未|未|未監査|
|setting.registerAllPublishingSettings.closeResponsesAfterScheduledPublication|Code.gs 4044489de656a80a|setting.registerAllPublishingSettings.closeResponsesAfterScheduledPublication|受付終了日時は資料の公開予定より後にしてください。|—|受付終了日時は資料の公開予定より後にしてください。|Close responses after scheduled publication.|—|未|未|未監査|
|setting.registerAllPublishingSettings.noEligibleForms|Code.gs 3c524d15ffa3a8d4|setting.registerAllPublishingSettings.noEligibleForms|登録できる対象がありません。|—|登録できる対象がありません。|No eligible forms.|—|未|未|未監査|
|setting.registerAllPublishingSettings.target|Code.gs ac4b4243e9c0b2dc|setting.registerAllPublishingSettings.target|対象：|—|対象：|Target: |—|未|未|未監査|
|setting.registerAllPublishingSettings.materialPublication|Code.gs 0f5abe6dbb72ea86|setting.registerAllPublishingSettings.materialPublication|資料の公開日時：|—|資料の公開日時：|Material publication: |—|未|未|未監査|
|setting.registerAllPublishingSettings.responsesClose|Code.gs 47e776c4fb2922b4|setting.registerAllPublishingSettings.responsesClose|フォームの受付終了日時：|—|フォームの受付終了日時：|Responses close: |—|未|未|未監査|
|setting.registerAllPublishingSettings.savesTextTopicsAndEntered|Code.gs 92df4882105e57ae|setting.registerAllPublishingSettings.savesTextTopicsAndEntered|文面・トピックと入力済みの日時を各クラスの個別設定へ保存します。日時の登録では投稿・受付開始・終了タイマーの有効化を行いません。途中で失敗した場合、成功済みの登録は保持されます。|—|文面・トピックと入力済みの日時を各クラスの個別設定へ保存します。日時の登録では投稿・受付開始・終了タイマーの有効化を行いません。途中で失敗した場合、成功済みの登録は保持されます。|Saves text, topics and entered times per class. This won’t post, open forms or activate closing timers. Completed saves are kept if a later one fails.|—|未|未|未監査|
|setting.registerAllPublishingSettings.classesChangedSelectRefresh|Code.gs 6412b78f0620e9c6|setting.registerAllPublishingSettings.classesChangedSelectRefresh|対象クラスが変わりました。状態を更新してください。|—|対象クラスが変わりました。状態を更新してください。|Classes changed. Select Refresh.|—|未|未|未監査|
|setting.registerAllPublishingSettings.bulkSaveComplete|Code.gs d61de7f57805dcd3|setting.registerAllPublishingSettings.bulkSaveComplete|一括登録が完了しました。|—|一括登録が完了しました。|Bulk save complete.|—|未|未|未監査|
|setting.formCommand.reloadSavedTimes|Code.gs f104efd923ceee4f|setting.formCommand.reloadSavedTimes|保存済みの日時を読み直す|—|保存済みの日時を読み直す|Reload saved times|—|未|未|未監査|
|setting.formCommand.restoreSavedTimesForThis|Code.gs 2394188a5f659587|setting.formCommand.restoreSavedTimesForThis|このクラスの入力中の日時を、保存済みの日時に戻します。|—|このクラスの入力中の日時を、保存済みの日時に戻します。|Restore saved times for this class.|—|未|未|未監査|
|setting.formCommand.reload|Code.gs 7145011dd5ac3045|setting.formCommand.reload|読み直す|—|読み直す|Reload|—|未|未|未監査|
|setting.formCommand.noEligibleFormsForScheduling|Code.gs e97bb378929fe932|setting.formCommand.noEligibleFormsForScheduling|日時を登録できる対象がありません。|—|日時を登録できる対象がありません。|No eligible forms for scheduling.|—|未|未|未監査|
|setting.formCommand.enterTimesToApplyBlank|Code.gs 05bf065a99f7a8a4|setting.formCommand.enterTimesToApplyBlank|一括登録する日時を入力してください。空欄は変更しません。|—|一括登録する日時を入力してください。空欄は変更しません。|Enter times to apply. Blank fields stay unchanged.|—|未|未|未監査|
|setting.formCommand.saveTimes|Code.gs 5cc826c535e5b4fb|setting.formCommand.saveTimes|日時を保存|—|日時を保存|Save times|—|未|未|未監査|
|setting.formCommand.closeResponses|Code.gs 5b3d95cf17cd6b89|setting.formCommand.closeResponses|受付終了日時：|—|受付終了日時：|Close responses: |—|未|未|未監査|
|setting.formCommand.savesTimesPerClassWithout|Code.gs 21331cac6fbcf533|setting.formCommand.savesTimesPerClassWithout|各クラスの個別設定へ保存します。投稿・受付開始・終了タイマーの有効化は行いません。|—|各クラスの個別設定へ保存します。投稿・受付開始・終了タイマーの有効化は行いません。|Saves times per class without posting, opening forms or activating closing timers.|—|未|未|未監査|
|setting.formCommand.save|Code.gs 035a429acf46e011|setting.formCommand.save|保存|—|保存|Save|—|未|未|未監査|
|setting.formCommand.statusChangedCheckAgain|Code.gs 9f7011a13000f68e|setting.formCommand.statusChangedCheckAgain|対象の状態が更新されました。再確認してください。|—|対象の状態が更新されました。再確認してください。|Status changed. Check again.|—|未|未|未監査|
|setting.formCommand.selectAnAvailableAction|Code.gs 8dbfd928c2763d3a|setting.formCommand.selectAnAvailableAction|現在の状態で実行できる操作を選択してください。|—|現在の状態で実行できる操作を選択してください。|Select an available action.|—|未|未|未監査|
|setting.formCommand.noEditablePosts|Code.gs f043003664e168fa|setting.formCommand.noEditablePosts|投稿設定を編集できる対象がありません。|—|投稿設定を編集できる対象がありません。|No editable posts.|—|未|未|未監査|
|setting.formCommand.enterATitle|Code.gs d94b71f3dfcce50b|setting.formCommand.enterATitle|投稿タイトルを入力してください。|—|投稿タイトルを入力してください。|Enter a title.|—|未|未|未監査|
|setting.formCommand.chooseResumeSettingsUpdateFor|Code.gs e0343737492ed99c|setting.formCommand.chooseResumeSettingsUpdateFor|更新が途中のクラスで「設定の更新を再開」を完了してください：|—|更新が途中のクラスで「設定の更新を再開」を完了してください：|Choose Resume settings update for these classes first: |—|未|未|未監査|
|setting.formCommand.bulkSave|Code.gs 6271fe758ebdf4bc|setting.formCommand.bulkSave|一括登録|—|一括登録|Bulk save|—|未|未|未監査|
|setting.formCommand.alreadySavedForAllClasses|Code.gs e2e525b0126413ee|setting.formCommand.alreadySavedForAllClasses|すべてのクラスに登録済みです。|—|すべてのクラスに登録済みです。|Already saved for all classes.|—|未|未|未監査|
|setting.formCommand.noPostText|Code.gs 6697c85f6a64872f|setting.formCommand.noPostText|（投稿文なし）|—|（投稿文なし）|(No post text)|—|未|未|未監査|
|setting.formCommand.savesTitlesTextAndTopics|Code.gs f810a0a0a5531fac|setting.formCommand.savesTitlesTextAndTopics|各クラスの投稿タイトル・投稿文・トピックを保存します。個別の文面も置き換わり、投稿済み・予約済みの資料にも反映します。|—|各クラスの投稿タイトル・投稿文・トピックを保存します。個別の文面も置き換わり、投稿済み・予約済みの資料にも反映します。|Saves titles, text and topics for each class. Replaces individual text and updates posted and scheduled materials.|—|未|未|未監査|
|setting.formCommand.bulkClassroomSettings|Code.gs 0cd5c4ff94917d59|setting.formCommand.bulkClassroomSettings|クラスルーム投稿の一括登録|—|クラスルーム投稿の一括登録|Bulk Classroom settings|—|未|未|未監査|
|setting.formCommand.applyToClasses|Code.gs 5b963bf029214d18|setting.formCommand.applyToClasses|各クラスに反映|—|各クラスに反映|Apply to classes|—|未|未|未監査|
|setting.formCommand.statusChangedCheckAgainBefore|Code.gs cfb67ee041a6af2b|setting.formCommand.statusChangedCheckAgainBefore|対象の状態が更新されました。内容を再確認して、もう一度反映してください。|—|対象の状態が更新されました。内容を再確認して、もう一度反映してください。|Status changed. Check again before applying.|—|未|未|未監査|
|setting.formCommand.remainingSavesStopped|Code.gs 45c83a15e15658fc|setting.formCommand.remainingSavesStopped|。残りの登録を停止しました。|—|。残りの登録を停止しました。| Remaining saves stopped.|—|未|未|未監査|
|setting.formCommand.applied|Code.gs da41f31c499bbbe3|setting.formCommand.applied|反映完了|—|反映完了|Applied|—|未|未|未監査|
|setting.formCommand.reloadPostSettings|Code.gs 72d93117d35f5485|setting.formCommand.reloadPostSettings|投稿設定を読み直す|—|投稿設定を読み直す|Reload post settings|—|未|未|未監査|
|setting.formCommand.replaceUnsavedTitlesAndText|Code.gs 31fe57c359140292|setting.formCommand.replaceUnsavedTitlesAndText|未保存の投稿タイトル・投稿文を、保存済みの内容に戻します。|—|未保存の投稿タイトル・投稿文を、保存済みの内容に戻します。|Replace unsaved titles and text with saved values.|—|未|未|未監査|
|setting.formCommand.load|Code.gs 05f8552f5850e927|setting.formCommand.load|読み込む|—|読み込む|Load|—|未|未|未監査|
|setting.formCommand.savesTheTitleTextAnd|Code.gs 904bf6f77f5229d9|setting.formCommand.savesTheTitleTextAnd|投稿タイトル・投稿文・トピックを保存します。投稿済み・予約済みの資料にも反映します。|—|投稿タイトル・投稿文・トピックを保存します。投稿済み・予約済みの資料にも反映します。|Saves the title, text and topic. Updates posted and scheduled materials too.|—|未|未|未監査|
|setting.formCommand.savePostSettings|Code.gs 3c5dd518c7e3b89d|setting.formCommand.savePostSettings|投稿設定を保存|—|投稿設定を保存|Save post settings|—|未|未|未監査|
|setting.formCommand.postSettingsSaved|Code.gs 9a17795210f04230|setting.formCommand.postSettingsSaved|投稿設定を保存しました。|—|投稿設定を保存しました。|Post settings saved.|—|未|未|未監査|
|setting.formCommand.loadSavedSettingsForNew|Code.gs de47f5a74d4f3286|setting.formCommand.loadSavedSettingsForNew|保存済み設定を新規作成欄へ読み込む|—|保存済み設定を新規作成欄へ読み込む|Load saved settings for new forms|—|未|未|未監査|
|setting.formCommand.replaceTheCurrentInputsWith|Code.gs 1d3e3d5357cd8822|setting.formCommand.replaceTheCurrentInputsWith|入力中の新規作成設定を、直近の保存済み設定に置き換えます。既存フォームは変更しません。|—|入力中の新規作成設定を、直近の保存済み設定に置き換えます。既存フォームは変更しません。|Replace the current inputs with the latest saved settings. Existing forms stay unchanged.|—|未|未|未監査|
|setting.formCommand.replaceEdits|Code.gs 5d71269609be39bc|setting.formCommand.replaceEdits|編集中の設定を置き換える|—|編集中の設定を置き換える|Replace edits|—|未|未|未監査|
|setting.formCommand.discardUnsavedEditsAndLoad|Code.gs 38e21bc5204adcb5|setting.formCommand.discardUnsavedEditsAndLoad|保存していないフォーム設定の編集を取り消し、選択したフォームの設定を読み込みます。|—|保存していないフォーム設定の編集を取り消し、選択したフォームの設定を読み込みます。|Discard unsaved edits and load the selected form’s settings.|—|未|未|未監査|
|setting.formCommand.cancelSettingsEdits|Code.gs 79c5430c162acce5|setting.formCommand.cancelSettingsEdits|設定の編集を取り消す|—|設定の編集を取り消す|Cancel settings edits|—|未|未|未監査|
|setting.formCommand.discardUnsavedFormSettings|Code.gs e18df5024e876175|setting.formCommand.discardUnsavedFormSettings|保存していないフォーム設定の変更を取り消します。|—|保存していないフォーム設定の変更を取り消します。|Discard unsaved form settings.|—|未|未|未監査|
|setting.formCommand.discard|Code.gs 85ca201bad9a05d6|setting.formCommand.discard|取り消す|—|取り消す|Discard|—|未|未|未監査|
|setting.formCommand.selectFormsToUpdate|Code.gs 0b784630f52e53a1|setting.formCommand.selectFormsToUpdate|適用するフォームを選択してください。|—|適用するフォームを選択してください。|Select forms to update.|—|未|未|未監査|
|setting.formCommand.settingsAreUnchanged|Code.gs 021ee3671b491388|setting.formCommand.settingsAreUnchanged|設定は変更されていません。|—|設定は変更されていません。|Settings are unchanged.|—|未|未|未監査|
|setting.formCommand.noChange|Code.gs cb7629de7e5a4356|setting.formCommand.noChange|変更なし|—|変更なし|No change|—|未|未|未監査|
|setting.formCommand.appliesOnlyChangedFieldsKeeps|Code.gs 134c7db2d2a34202|setting.formCommand.appliesOnlyChangedFieldsKeeps|選択したフォームの変更項目だけを反映します。回答タブ名・回答・採点・投稿ID・公開予約は保持します。回答許可先の変更中は受付を一時停止します。|—|選択したフォームの変更項目だけを反映します。回答タブ名・回答・採点・投稿ID・公開予約は保持します。回答許可先の変更中は受付を一時停止します。|Applies only changed fields. Keeps tab names, responses, grades, post IDs and schedules. Responses pause during access changes.|—|未|未|未監査|
|setting.formCommand.saveFormSettings|Code.gs 6aefbdf96ed1b596|setting.formCommand.saveFormSettings|フォーム設定の変更を保存|—|フォーム設定の変更を保存|Save form settings|—|未|未|未監査|
|setting.formCommand.settingsUpdated|Code.gs 5bac65971c555065|setting.formCommand.settingsUpdated|設定変更完了|—|設定変更完了|Settings updated|—|未|未|未監査|
|setting.formCommand.chooseResumeSettingsUpdateFor2|Code.gs 8fac1ccce11386d8|setting.formCommand.chooseResumeSettingsUpdateFor2|途中の設定は一覧の「設定の更新を再開」で続けられます。確認後の競合は編集を開き直してください。|—|途中の設定は一覧の「設定の更新を再開」で続けられます。確認後の競合は編集を開き直してください。|Choose Resume settings update for incomplete changes. Reopen editing if there’s a conflict.|—|未|未|未監査|
|setting.formCommand.resumeEarlierSettingsUpdate|Code.gs 0d9a75f5c7d715a2|setting.formCommand.resumeEarlierSettingsUpdate|旧バージョンの設定更新を再開|—|旧バージョンの設定更新を再開|Resume earlier settings update|—|未|未|未監査|
|setting.formCommand.keepTheCurrentClassroomTopic|Code.gs bb06a10e71d80688|setting.formCommand.keepTheCurrentClassroomTopic|トピックは変更せず、現在のClassroomの設定を保持して他の変更を再開します。トピックを変更する場合は、再開完了後に「トピックを変更する」をチェックして保存してください。|—|トピックは変更せず、現在のClassroomの設定を保持して他の変更を再開します。トピックを変更する場合は、再開完了後に「トピックを変更する」をチェックして保存してください。|Keep the current Classroom topic and resume other changes. To change topics, save the topic after resuming.|—|未|未|未監査|
|setting.formCommand.resume|Code.gs 2d6e7c69ac1d5046|setting.formCommand.resume|再開する|—|再開する|Resume|—|未|未|未監査|
|setting.formCommand.settingsUpdateComplete|Code.gs a25b453fa2c43644|setting.formCommand.settingsUpdateComplete|設定の更新が完了しました。|—|設定の更新が完了しました。|Settings update complete.|—|未|未|未監査|
|setting.formCommand.columnSetupComplete|Code.gs 10d97618508ab033|setting.formCommand.columnSetupComplete|列の設定を完了しました。|—|列の設定を完了しました。|Column setup complete.|—|未|未|未監査|
|setting.formCommand.repairPublicationAndClosingTimer|Code.gs 2ae728199f8f149b|setting.formCommand.repairPublicationAndClosingTimer|予約確認・受付終了タイマーを修復|—|予約確認・受付終了タイマーを修復|Repair publication and closing timer|—|未|未|未監査|
|setting.formCommand.restoresChecksForScheduledPublication|Code.gs 35b2a805e7dfc8ea|setting.formCommand.restoresChecksForScheduledPublication|予約投稿の公開状態と受付終了の確認を復旧します。|—|予約投稿の公開状態と受付終了の確認を復旧します。|Restores checks for scheduled publication and closing times.|—|未|未|未監査|
|setting.formCommand.repair|Code.gs d2cefd1b6233c884|setting.formCommand.repair|修復する|—|修復する|Repair|—|未|未|未監査|
|setting.formCommand.saveClassScheduleEditsBefore|Code.gs e9005533cd05c4ea|setting.formCommand.saveClassScheduleEditsBefore|個別設定の日時を保存してから投稿してください。|—|個別設定の日時を保存してから投稿してください。|Save class schedule edits before posting.|—|未|未|未監査|
|setting.formCommand.noApplicableForms|Code.gs e75618e6a5e28d07|setting.formCommand.noApplicableForms|操作対象のフォームがありません。|—|操作対象のフォームがありません。|No applicable forms.|—|未|未|未監査|
|setting.formCommand.bulkPosting|Code.gs b3e1f0d9bfc012a0|setting.formCommand.bulkPosting|一括投稿|—|一括投稿|Bulk posting|—|未|未|未監査|
|setting.formCommand.excluded|Code.gs 10cb7fe58da39ba0|setting.formCommand.excluded|対象外：|—|対象外：|Excluded: |—|未|未|未監査|
|setting.formCommand.confirmAndContinue|Code.gs b30219931a035283|setting.formCommand.confirmAndContinue|確認済み・実行する|—|確認済み・実行する|Confirm and continue|—|未|未|未監査|
|setting.formCommand.remainingPostsStoppedCheckEach|Code.gs 33e5ee1b0eeccbc2|setting.formCommand.remainingPostsStoppedCheckEach|。残りの送信を停止しました。各クラスの投稿状態を確認してください。|—|。残りの送信を停止しました。各クラスの投稿状態を確認してください。| Remaining posts stopped. Check each class’s posting status.|—|未|未|未監査|
|setting.formCommand.couldnTRefreshStatus|Code.gs d023b089ae3f487c|setting.formCommand.couldnTRefreshStatus|状態の再取得に失敗しました。|—|状態の再取得に失敗しました。|Couldn’t refresh status. |—|未|未|未監査|
|setting.formCommand.confirmedComplete|Code.gs b1a6ac75dd72dedb|setting.formCommand.confirmedComplete|完了応答を確認|—|完了応答を確認|Confirmed complete|—|未|未|未監査|
|setting.formCommand.noQuestionsAddedRemovedOr|Code.gs 706311b84d62cbcc|setting.formCommand.noQuestionsAddedRemovedOr|質問の追加・削除・内容変更なし|—|質問の追加・削除・内容変更なし|No questions added, removed or changed|—|未|未|未監査|
|setting.formCommand.updatedColumns|Code.gs c85ddbdef6ceea96|setting.formCommand.updatedColumns|更新後の列：|—|更新後の列：|Updated columns: |—|未|未|未監査|
|setting.formCommand.keptAtTheRight|Code.gs 24ab2b9e7e8678e7|setting.formCommand.keptAtTheRight|右端に保存：|—|右端に保存：|Kept at the right: |—|未|未|未監査|
|setting.formCommand.none|Code.gs 71755cd90fe05c58|setting.formCommand.none|なし|—|なし|None|—|未|未|未監査|
|setting.formCommand.removedBecauseEmpty|Code.gs a87da631ce3654c7|setting.formCommand.removedBecauseEmpty|空のため削除：|—|空のため削除：|Removed because empty: |—|未|未|未監査|
|setting.formCommand.originalColumnNamesKeptFor|Code.gs 8e263e8c853e9fe1|setting.formCommand.originalColumnNamesKeptFor|質問文変更後も既存の回答列名を維持：|—|質問文変更後も既存の回答列名を維持：|Original column names kept for renamed questions: |—|未|未|未監査|
|setting.formCommand.responsesPauseDuringUpdatesAnd|Code.gs b6c78bfba4e05e47|setting.formCommand.responsesPauseDuringUpdatesAnd|回答受付を一時停止して更新し、完了後に元の受付状態へ戻します。ただし、受付終了日時を過ぎたフォームは停止したままにします。質問の削除はフォーム内の回答にも影響します。回答シートの既存データは保持します。テーマ・公開範囲・クラス別タイトルは変更しません。|—|回答受付を一時停止して更新し、完了後に元の受付状態へ戻します。ただし、受付終了日時を過ぎたフォームは停止したままにします。質問の削除はフォーム内の回答にも影響します。回答シートの既存データは保持します。テーマ・公開範囲・クラス別タイトルは変更しません。|Responses pause during updates and return to their previous state unless closing time has passed. Deleting questions affects answers in Forms. Existing sheet data, theme, access and class titles are kept.|—|未|未|未監査|
|setting.formCommand.applyTemplateChanges|Code.gs 5b41c982a7c4358d|setting.formCommand.applyTemplateChanges|ひな形の変更を反映|—|ひな形の変更を反映|Apply template changes|—|未|未|未監査|
|setting.formCommand.update|Code.gs afe48f6dc98bed83|setting.formCommand.update|更新する|—|更新する|Update|—|未|未|未監査|
|setting.formCommand.updatingFormAndResponseColumns|Code.gs ec011db6cb20d394|setting.formCommand.updatingFormAndResponseColumns|のフォームと回答列を更新しています…|—|のフォームと回答列を更新しています…| — updating form and response columns…|—|未|未|未監査|
|setting.formCommand.updated|Code.gs 5831c08ba9e75ec8|setting.formCommand.updated|更新完了|—|更新完了|Updated|—|未|未|未監査|
|setting.formCommand.formsAndResponseColumnsUpdated|Code.gs f09be5faf77cafa2|setting.formCommand.formsAndResponseColumnsUpdated|フォーム更新と回答列の整理が完了しました。|—|フォーム更新と回答列の整理が完了しました。|Forms and response columns updated.|—|未|未|未監査|
|setting.formCommand.createTemplate|Code.gs 5ed4193d4f746767|setting.formCommand.createTemplate|ひな形を新規作成|—|ひな形を新規作成|Create template|—|未|未|未監査|
|setting.formCommand.replaceTheEnteredURLWith|Code.gs d4dea1334348688d|setting.formCommand.replaceTheEnteredURLWith|入力中のひな形URLを、新しく作成するフォームのURLに置き換えます。既存のフォームは残ります。|—|入力中のひな形URLを、新しく作成するフォームのURLに置き換えます。既存のフォームは残ります。|Replace the entered URL with the new template URL. Existing forms stay unchanged.|—|未|未|未監査|
|setting.formCommand.createAndReplace|Code.gs 40910e7a63dd8e7b|setting.formCommand.createAndReplace|作成して置き換える|—|作成して置き換える|Create and replace|—|未|未|未監査|
|setting.formCommand.templateCreatedWithALesson|Code.gs 3748b8dcb6780c35|setting.formCommand.templateCreatedWithALesson|授業日の項目があるひな形を作成し、URLを入力しました。「ひな形を編集」でその他の設問を追加し、メール収集を必ず「確認済み」に設定してください。|—|授業日の項目があるひな形を作成し、URLを入力しました。「ひな形を編集」でその他の設問を追加し、メール収集を必ず「確認済み」に設定してください。|Template created with a lesson date. URL filled in. Choose Edit template to add questions and set email collection to Verified.|—|未|未|未監査|
|setting.formCommand.createWorkspace|Code.gs 5d4681fae9af54f7|setting.formCommand.createWorkspace|運用を作成する|—|運用を作成する|Create workspace|—|未|未|未監査|
|setting.formCommand.createsANewSpreadsheet|Code.gs fac49703ff316080|setting.formCommand.createsANewSpreadsheet|新しいスプレッドシートを作成します。|—|新しいスプレッドシートを作成します。|Creates a new spreadsheet.|—|未|未|未監査|
|setting.formCommand.create|Code.gs 4015da2d5dbb8f24|setting.formCommand.create|作成する|—|作成する|Create|—|未|未|未監査|
|setting.formCommand.spreadsheetCreated|Code.gs 3a5beb80b9456944|setting.formCommand.spreadsheetCreated|運用スプレッドシートを作成しました。|—|運用スプレッドシートを作成しました。|Spreadsheet created.|—|未|未|未監査|
|setting.formCommand.copiesRostersAndExportsSettings|Code.gs 08a23d9a589a16cb|setting.formCommand.copiesRostersAndExportsSettings|名簿を複製し、設定JSONを出力します。複製先でJSONを読み込んでください。回答・送信待ち・旧フォームへの接続は引き継ぎません。元の運用は保持します。|—|名簿を複製し、設定JSONを出力します。複製先でJSONを読み込んでください。回答・送信待ち・旧フォームへの接続は引き継ぎません。元の運用は保持します。|Copies rosters and exports settings. Import the JSON file in the copy. Responses, pending posts and old form connections aren’t copied. The original stays unchanged.|—|未|未|未監査|
|setting.formCommand.copy|Code.gs a2fb8e34c5d83c4e|setting.formCommand.copy|複製する|—|複製する|Copy|—|未|未|未監査|
|setting.formCommand.reviewCopy|Code.gs 0fa15dcaf59fd3ea|setting.formCommand.reviewCopy|複製先を確認|—|複製先を確認|Review copy|—|未|未|未監査|
|setting.formCommand.copyCompleteSaveTheJSON|Code.gs dd782f5fec8e3508|setting.formCommand.copyCompleteSaveTheJSON|複製しました。設定JSONを保存し、新しい運用の管理画面で読み込んでください。|—|複製しました。設定JSONを保存し、新しい運用の管理画面で読み込んでください。|Copy complete. Save the JSON file and import it from the new management screen.|—|未|未|未監査|
|setting.formCommand.openNewWorkspace|Code.gs e1306965a697e334|setting.formCommand.openNewWorkspace|新しい運用を開く|—|新しい運用を開く|Open new workspace|—|未|未|未監査|
|setting.formCommand.allSelectedClassesAreReady|Code.gs e5219104515ea7b5|setting.formCommand.allSelectedClassesAreReady|選択したクラスはすべて準備済みです。作成済みのフォームをスキップしました。|—|選択したクラスはすべて準備済みです。作成済みのフォームをスキップしました。|All selected classes are ready. Existing forms were skipped.|—|未|未|未監査|
|setting.formCommand.createNew|Code.gs ca24d444a1be079b|setting.formCommand.createNew|新規作成|—|新規作成|Create new|—|未|未|未監査|
|setting.formCommand.resumeSetup|Code.gs e7caa84d3f35efac|setting.formCommand.resumeSetup|準備を再開|—|準備を再開|Resume setup|—|未|未|未監査|
|setting.formCommand.checkAndResume|Code.gs b9bfa87933b71763|setting.formCommand.checkAndResume|照合して再開|—|照合して再開|Check and resume|—|未|未|未監査|
|setting.formCommand.recreate|Code.gs e18363e22927d066|setting.formCommand.recreate|再作成|—|再作成|Recreate|—|未|未|未監査|
|setting.formCommand.skipReady|Code.gs 2ed5eda08a2e6731|setting.formCommand.skipReady|スキップ（準備済み）|—|スキップ（準備済み）|Skip (ready)|—|未|未|未監査|
|setting.formCommand.readyFormsStayUnchangedIncomplete|Code.gs e555683abf864703|setting.formCommand.readyFormsStayUnchangedIncomplete|準備済みのフォームは変更しません。途中のフォームは保存済みの設定で再開します。|—|準備済みのフォームは変更しません。途中のフォームは保存済みの設定で再開します。|Ready forms stay unchanged. Incomplete forms resume with saved settings.|—|未|未|未監査|
|setting.formCommand.nameTrackingAnd|Code.gs 710ec8b1d18b8933|setting.formCommand.nameTrackingAnd|名前・管理・|—|名前・管理・|Name, tracking and |—|未|未|未監査|
|setting.formCommand.columnsAreCreatedAutomatically|Code.gs 8dd359232e8ce92c|setting.formCommand.columnsAreCreatedAutomatically|は自動作成します。|—|は自動作成します。| columns are created automatically.|—|未|未|未監査|
|setting.formCommand.checkGradeAndCommentColumns|Code.gs a6d9b70f2cfeb274|setting.formCommand.checkGradeAndCommentColumns|評価・コメント列は「列の設定」で確認できます。|—|評価・コメント列は「列の設定」で確認できます。|Check grade and comment columns in Set up columns.|—|未|未|未監査|
|setting.formCommand.preparesUnpublishedFormsAndResponse|Code.gs 000542e217f456fc|setting.formCommand.preparesUnpublishedFormsAndResponse|非公開のフォームと回答タブを準備します。資料投稿は別操作です。|—|非公開のフォームと回答タブを準備します。資料投稿は別操作です。|Prepares unpublished forms and response tabs. Posting materials is a separate action.|—|未|未|未監査|
|setting.formCommand.recreate2|Code.gs d7e9c02cb3b2b6a5|setting.formCommand.recreate2|再作成の対象：|—|再作成の対象：|Recreate: |—|未|未|未監査|
|setting.formCommand.checkThatThePreviousCreation|Code.gs a93c1a18a818a7fc|setting.formCommand.checkThatThePreviousCreation|前回の作成処理が終了し、Driveの保存先フォルダにも対象のフォームがないことを確認してください。実行直前にも照合し、見つかったフォームは再作成せず利用します。|—|前回の作成処理が終了し、Driveの保存先フォルダにも対象のフォームがないことを確認してください。実行直前にも照合し、見つかったフォームは再作成せず利用します。|Check that the previous creation process has ended and no matching form exists in the Drive folder. Turret checks again and reuses any form it finds.|—|未|未|未監査|
|setting.formCommand.prepareForms|Code.gs 12803a54384b79ba|setting.formCommand.prepareForms|フォームを準備する|—|フォームを準備する|Prepare forms|—|未|未|未監査|
|setting.formCommand.preparing|Code.gs dff0186bb065850c|setting.formCommand.preparing|を準備しています…|—|を準備しています…| — preparing…|—|未|未|未監査|
|setting.formCommand.couldnTFindAnExisting|Code.gs 144f83cd0f2a0e5c|setting.formCommand.couldnTFindAnExisting|作成済みフォームが見つかりません。作成内容を再確認してください。|—|作成済みフォームが見つかりません。作成内容を再確認してください。|Couldn’t find an existing form. Review the creation details.|—|未|未|未監査|
|setting.formCommand.setupIsIncompleteChooseContinue|Code.gs 26c506c4452919c5|setting.formCommand.setupIsIncompleteChooseContinue|準備が途中です。「準備を続ける」で再開してください。|—|準備が途中です。「準備を続ける」で再開してください。|Setup is incomplete. Choose Continue setup.|—|未|未|未監査|
|setting.formCommand.preparedUnfinishedFormsAndResponse|Code.gs 6fa2c765d4f21a68|setting.formCommand.preparedUnfinishedFormsAndResponse|未完了のフォームと回答先を準備しました。準備済みのフォームはスキップしました。次の「列の設定」で必要な列を設定してください。|—|未完了のフォームと回答先を準備しました。準備済みのフォームはスキップしました。次の「列の設定」で必要な列を設定してください。|Prepared unfinished forms and response tabs. Ready forms were skipped. Continue to Set up columns.|—|未|未|未監査|
|setting.formCommand.checkThatNoMatchingForm|Code.gs 6f0934be03c6ee7b|setting.formCommand.checkThatNoMatchingForm|Driveの保存先フォルダに対象のフォームがないことと、前回の作成処理が終了していることを確認してください。少し待って再度照合すると、作成済みフォームが見つかる場合があります。|—|Driveの保存先フォルダに対象のフォームがないことと、前回の作成処理が終了していることを確認してください。少し待って再度照合すると、作成済みフォームが見つかる場合があります。|Check that no matching form exists in the Drive folder and the previous process has ended. Wait and check again in case the form appears.|—|未|未|未監査|
|setting.formCommand.turretWillCheckAgainAnd|Code.gs 8c01b24dc15c91d5|setting.formCommand.turretWillCheckAgainAnd|再度照合し、見つかればそのフォームを使います。見つからない場合だけ、保存済みの設定でこの1件を再作成します。ほかのクラスのフォームは変更しません。|—|再度照合し、見つかればそのフォームを使います。見つからない場合だけ、保存済みの設定でこの1件を再作成します。ほかのクラスのフォームは変更しません。|Turret will check again and reuse any matching form. Only if none exists will it recreate this form from saved settings. Other classes stay unchanged.|—|未|未|未監査|
|setting.formCommand.confirmMissingAndRecreate|Code.gs feb360f93fac05cc|setting.formCommand.confirmMissingAndRecreate|存在しないことを確認して再作成|—|存在しないことを確認して再作成|Confirm missing and recreate|—|未|未|未監査|
|setting.formCommand.formAndResponseTabReady|Code.gs d913f1b8f1626b75|setting.formCommand.formAndResponseTabReady|フォームと回答先を準備しました。|—|フォームと回答先を準備しました。|Form and response tab ready.|—|未|未|未監査|
|setting.formCommand.resultsUpdated|Code.gs 6c58d368f350163a|setting.formCommand.resultsUpdated|処理結果を更新しました。|—|処理結果を更新しました。|Results updated.|—|未|未|未監査|
|setting.formCommand.saveIndividualSchedulesFirst|Code.gs b503527e67b4f2b8|setting.formCommand.saveIndividualSchedulesFirst|個別設定の日時を保存してから実行してください。|—|個別設定の日時を保存してから実行してください。|Save individual schedules first.|—|未|未|未監査|
|setting.formCommand.confirm|Code.gs b5cbeaf61cd8b154|setting.formCommand.confirm|確認済み・|—|確認済み・|Confirm: |—|未|未|未監査|
|setting.formCommand.complete|Code.gs 6a0d11c5f3f1c583|setting.formCommand.complete|しました。|—|しました。| complete.|—|未|未|未監査|
|setting.confirmScope|Code.gs 2543755924411e9d|setting.confirmScope|対象と影響を確認しました|—|対象と影響を確認しました|I checked the targets and what will change|—|未|未|未監査|
|setting.loading|Code.gs 948a5c306c08e68a|setting.loading|設定とシートの状態を読み込んでいます…|—|設定とシートの状態を読み込んでいます…|Loading settings and sheets…|—|未|未|未監査|
|setting.checking|Code.gs 1e9df9e68489c47b|setting.checking|保存済みの設定を確認しています|—|保存済みの設定を確認しています|Checking saved settings|—|未|未|未監査|
|setting.footer|Code.gs dd2e91e00d473594|setting.footer|Classroom 自動送信|—|Classroom 自動送信|Classroom automation|—|未|未|未監査|
|setting.weekdays|Code.gs 9f70aa6763169c69|setting.weekdays|日 月 火 水 木 金 土|—|日 月 火 水 木 金 土|Sun Mon Tue Wed Thu Fri Sat|—|未|未|未監査|
|setting.getStudents|Code.gs 12cea0aba6ed8b58|setting.getStudents|クラスと生徒（生徒を取得・更新）|—|クラスと生徒（生徒を取得・更新）|Classes and students (Get or refresh students)|—|未|未|未監査|
|setting.linkClasses|Code.gs f50ff8bbf83881ac|setting.linkClasses|フォームを準備（クラスの割り当て）|—|フォームを準備（クラスの割り当て）|Prepare forms (check class mappings)|—|未|未|未監査|
|setting.required|Code.gs 5263625ea5fa1516|setting.required|開始するには、次の設定を完了してください。|—|開始するには、次の設定を完了してください。|Before starting, complete these settings. |—|未|未|未監査|
|setting.checkSettings|Code.gs c3f2ba6626c44dce|setting.checkSettings|設定の復旧と送信前の診断を確認してください。|—|設定の復旧と送信前の診断を確認してください。|Check settings recovery and run the preflight check.|—|未|未|未監査|
|setting.clearRows|Code.gs f37664a3b707737d|setting.clearRows|送信シートのデータ行をクリアします。|—|送信シートのデータ行をクリアします。|Clear data rows in the feedback sheet.|—|未|未|未監査|
|setting.rows|Code.gs a4ee4a737e07a49f|setting.rows|データ行数|—|データ行数|Rows|—|未|未|未監査|
|setting.clearUnsent|Code.gs c01253b6337212ac|setting.clearUnsent|未送信の行も消えます。先に送信を済ませてください。消した行は自動で再作成されません。元に戻せません。|—|未送信の行も消えます。先に送信を済ませてください。消した行は自動で再作成されません。元に戻せません。|Unposted rows will be deleted too. Post them first. Deleted rows are not automatically recreated. You can’t undo this.|—|未|未|未監査|
|setting.keepPosts|Code.gs 443232648ab58c4f|setting.keepPosts|回答、採点、Classroom の投稿、投稿IDの履歴、エラー履歴は残ります。未解決の返却がある場合はクリアできません。「管理」で投稿と記録を確認してください。|—|回答、採点、Classroom の投稿、投稿IDの履歴、エラー履歴は残ります。未解決の返却がある場合はクリアできません。「管理」で投稿と記録を確認してください。|Responses, grades, Classroom posts, post ID history and error history are kept. Clearing stops if any feedback is unresolved. Check posts and records in Manage.|—|未|未|未監査|
|setting.stale|Code.gs 29b2fc17d5ffd426|setting.stale|設定が変更されたか、データの競合があります。「状態を更新」で対象と内容を再確認してください。|—|設定が変更されたか、データの競合があります。「状態を更新」で対象と内容を再確認してください。|Data changed after review. Select Refresh status and check the targets and content again.|—|未|未|未監査|
|setting.unresolved|Code.gs f864356e80073ede|setting.unresolved|未解決の返却があるためクリアできません。「管理」で投稿と記録を確認してください。|—|未解決の返却があるためクリアできません。「管理」で投稿と記録を確認してください。|You cannot clear unresolved feedback. Check posts and records in Manage.|—|未|未|未監査|
|setting.permissions|Code.gs 59dad9d70156cc64|setting.permissions|操作するアカウントとアクセス権を確認してください。|—|操作するアカウントとアクセス権を確認してください。|Check the account and its permissions.|—|未|未|未監査|
|setting.invalid|Code.gs b81b69ff8b92057e|setting.invalid|入力内容と対象を確認してください。|—|入力内容と対象を確認してください。|Check your input and selection.|—|未|未|未監査|
|setting.limit|Code.gs 1b5e0fffba0660e5|setting.limit|利用制限に達しました。しばらく待ち、投稿状態を確認してください。|—|利用制限に達しました。しばらく待ち、投稿状態を確認してください。|Usage limit reached. Wait and check posting status before trying again.|—|未|未|未監査|
|setting.failure|Code.gs 3584ab8c0cc35b0c|setting.failure|処理結果を確認できません。「状態を更新」で結果を確認し、投稿の有無が分かるまで再送しないでください。|—|処理結果を確認できません。「状態を更新」で結果を確認し、投稿の有無が分かるまで再送しないでください。|Couldn’t confirm the result. Select Refresh status and check what happened. Don’t retry a post until you know whether it was posted.|—|未|未|未監査|
|setting.conflict|Code.gs f8c1fda2ab044fcf|setting.conflict|再送せず管理で記録を確認|—|再送せず管理で記録を確認|Don’t resend. Check the records in Manage.|—|未|未|未監査|
|setting.verify|Code.gs f79fcc109b791f0f|setting.verify|管理で投稿IDを再照合|—|管理で投稿IDを再照合|In Manage → Maintenance, recheck post IDs.|—|未|未|未監査|
|setting.unknown|Code.gs 2bdd5b313f43660a|setting.unknown|管理で投稿を確認。不明なら保留にする|—|管理で投稿を確認。不明なら保留にする|In Manage, choose Check post. If unsure, choose Decide later.|—|未|未|未監査|
|setting.postError|Code.gs cdc9a5b685560552|setting.postError|Classroomの権限と宛先を確認|—|Classroomの権限と宛先を確認|Check Classroom permissions and recipient.|—|未|未|未監査|
|setting.saveAgain|Code.gs 150fdb044df76ec6|setting.saveAgain|採点画面で該当行を再保存|—|採点画面で該当行を再保存|Save the row again in Grading.|—|未|未|未監査|
|setting.duplicate|Code.gs f192c320346cde5f|setting.duplicate|採点画面で採用する回答を選択|—|採点画面で採用する回答を選択|Choose the response in Grading.|—|未|未|未監査|
|setting.date|Code.gs 3683ae188f890be0|setting.date|回答シートで日付を確認|—|回答シートで日付を確認|Check dates on the response sheet.|—|未|未|未監査|
|setting.mapping|Code.gs c11b383480cd8377|setting.mapping|回答先とクラスの割り当てを確認|—|回答先とクラスの割り当てを確認|Check response and class mappings.|—|未|未|未監査|
|setting.roster|Code.gs 5a420aff526c551c|setting.roster|名簿とクラスを確認|—|名簿とクラスを確認|Check the roster and class.|—|未|未|未監査|
|setting.body|Code.gs 8ae8e5a5d5f563a4|setting.body|本文設定を確認|—|本文設定を確認|Check the message settings.|—|未|未|未監査|
|setting.header|Code.gs 01d7609ee374e467|setting.header|回答タブの見出しを確認|—|回答タブの見出しを確認|Check the response tab headers.|—|未|未|未監査|
|setting.other|Code.gs 8eb2d7c996cbc60e|setting.other|原因を特定できません。管理で確認|—|原因を特定できません。管理で確認|Cause unknown. Check Manage.|—|未|未|未監査|
|setting.runAttention|Code.gs 29412aef2a02dbe1|setting.runAttention|実行履歴とエラー履歴を確認してください。|—|実行履歴とエラー履歴を確認してください。|Check run history and error history.|—|未|未|未監査|
|setting.readFailed|Code.gs 9db684b7bbdefb7b|setting.readFailed|取得失敗。「状態を更新」で再試行してください。|—|取得失敗。「状態を更新」で再試行してください。|Load failed. Select Refresh status to try again.|—|未|未|未監査|
|setting.saveFailed|Code.gs b7a6cd61451aec17|setting.saveFailed|保存失敗。設定を確認してください。|—|保存失敗。設定を確認してください。|Save failed. Check your settings.|—|未|未|未監査|
|setting.sheetsReady|Code.gs 7824404d7a3743a6|setting.sheetsReady|必要なシートを作成済み|—|必要なシートを作成済み|Sheets ready.|—|未|未|未監査|
|setting.sheetsFirst|Code.gs 076adae36317f689|setting.sheetsFirst|最初に管理用シートを準備します|—|最初に管理用シートを準備します|Start by preparing the sheets.|—|未|未|未監査|
|setting.rosterReady|Code.gs 09caceff82f1f03b|setting.rosterReady|取得済みの生徒数|—|取得済みの生徒数|Students imported: |—|未|未|未監査|
|setting.rosterFirst|Code.gs 8d00d73e7fc02b5a|setting.rosterFirst|対象クラスの生徒一覧を取得・確認してください|—|対象クラスの生徒一覧を取得・確認してください|Get and check students for the selected classes.|—|未|未|未監査|
|setting.connected|Code.gs 0235fb336fe0dd5f|setting.connected|回答先を登録済みです。|—|回答先を登録済みです。|Responses connected.|—|未|未|未監査|
|setting.connect|Code.gs 5f936d0255affa8b|setting.connect|「フォームを準備」で回答先を自動接続します|—|「フォームを準備」で回答先を自動接続します|Use Prepare forms to connect responses.|—|未|未|未監査|
|setting.mapped|Code.gs a448ef736214782a|setting.mapped|割り当て済み|—|割り当て済み|Mappings: |—|未|未|未監査|
|setting.mapFirst|Code.gs 16c71f2c3b56899e|setting.mapFirst|生徒一覧を取得し、対応表で各フォームの送信先クラスを選んでください。|—|生徒一覧を取得し、対応表で各フォームの送信先クラスを選んでください。|Get students, then check the class for each form in the mappings sheet.|—|未|未|未監査|
|setting.previewReady|Code.gs 11f1f72fd2dcbcef|setting.previewReady|本文を登録済み。プレビューで内容を確認できます|—|本文を登録済み。プレビューで内容を確認できます|Message saved. Check the preview.|—|未|未|未監査|
|setting.unknownToken|Code.gs 6a7931e06a03273e|setting.unknownToken|差し込み名を確認してください。|—|差し込み名を確認してください。|Check the placeholders.|—|未|未|未監査|
|setting.write|Code.gs bd270ca32a8fea84|setting.write|送る文面を作成します|—|送る文面を作成します|Write the message to students.|—|未|未|未監査|
|setting.running|Code.gs fb1db721fbf91989|setting.running|自動実行画面で稼働状態を確認してください|—|自動実行画面で稼働状態を確認してください|Check the active schedule below.|—|未|未|未監査|
|setting.start|Code.gs 08ea45f740b2ca82|setting.start|希望の時間帯を選び、確認して開始します|—|希望の時間帯を選び、確認して開始します|Choose times and review before starting.|—|未|未|未監査|
|setting.checkForms|Code.gs 760fb725f76aaa2f|setting.checkForms|準備・更新途中のフォームとクラスの割り当てを確認してください。|—|準備・更新途中のフォームとクラスの割り当てを確認してください。|Check incomplete forms, updates and class mappings.|—|未|未|未監査|
|setting.readyForms|Code.gs 57fbb8e967da7fb8|setting.readyForms|回答先を準備済み|—|回答先を準備済み|Responses connected.|—|未|未|未監査|
|setting.newForms|Code.gs 8b8a7dfaca9c4d1b|setting.newForms|ひな形からフォームを準備します。|—|ひな形からフォームを準備します。|Prepare class forms from a template.|—|未|未|未監査|
|setting.resetStatus|Code.gs dd6f4361d1c4279d|setting.resetStatus|明確な失敗の場合だけ、原因を解消し、宛先と本文を照合し、Classroom に投稿がないことを確認してから該当行の状態を戻します。シート / 列 / 値|—|明確な失敗の場合だけ、原因を解消し、宛先と本文を照合し、Classroom に投稿がないことを確認してから該当行の状態を戻します。シート / 列 / 値|Only for a confirmed failure, fix the cause, check recipient and text, and confirm there is no Classroom post. Then reset that row. Sheet / column / value|—|未|未|未監査|
|setting.restore|Code.gs cecc4acf5db6ea9e|setting.restore|設定の復旧が必要|—|設定の復旧が必要|Settings recovery needed|—|未|未|未監査|
|setting.compare|Code.gs e7bdcf8b7ee50d3a|setting.compare|保存内容を読み取れません。|—|保存内容を読み取れません。|Couldn’t read saved settings.|—|未|未|未監査|
|setting.stopFirst|Code.gs f163c9115db02d58|setting.stopFirst|自動実行を停止し、バックアップと設定を照合してください。|—|自動実行を停止し、バックアップと設定を照合してください。|Stop automation and compare settings with the backup.|—|未|未|未監査|
|setting.reviewPosts|Code.gs 76dba3c1c4b728cf|setting.reviewPosts|投稿結果を確認する|—|投稿結果を確認する|Check posts|—|未|未|未監査|
|setting.noRetry|Code.gs 9dc56b05397f0670|setting.noRetry|自動再送を止めている行です。|—|自動再送を止めている行です。|Automatic retries are blocked.|—|未|未|未監査|
|setting.reviewAction|Code.gs 1f7b416c2a9ac4f3|setting.reviewAction|投稿済みなら記録のみ。未投稿と確認できる場合だけ再送します。|—|投稿済みなら記録のみ。未投稿と確認できる場合だけ再送します。|In Manage, select Check post. Mark existing posts as posted. Resend only after confirming there’s no post.|—|未|未|未監査|
|setting.postingFailed|Code.gs 75b6f34efe917b10|setting.postingFailed|送信できなかった行|—|送信できなかった行|Posting failed|—|未|未|未監査|
|setting.postingCause|Code.gs 6dbb17956b736c47|setting.postingCause|宛先や権限などの確認が必要です。|—|宛先や権限などの確認が必要です。|Check recipients and permissions.|—|未|未|未監査|
|setting.legacyError|Code.gs e01c4582fc72d21f|setting.legacyError|旧評価データの移行で準備できなかった行|—|旧評価データの移行で準備できなかった行|Legacy migration failed|—|未|未|未監査|
|setting.checkLegacy|Code.gs 1647476230924c0d|setting.checkLegacy|生徒・対応表・本文を確認してください。|—|生徒・対応表・本文を確認してください。|Check students, mappings and messages.|—|未|未|未監査|
|setting.repairLegacy|Code.gs 881dc30bdc3f5821|setting.repairLegacy|送信行と照合してから移行を再開してください。|—|送信行と照合してから移行を再開してください。|Run the preflight check. Match existing posts before resuming migration.|—|未|未|未監査|
|setting.writeback|Code.gs 84efa4647d98a9e3|setting.writeback|元フォームへの書き戻しの記録|—|元フォームへの書き戻しの記録|Response status updates|—|未|未|未監査|
|setting.past|Code.gs 163842190ac058f5|setting.past|復旧済みの記録も残ります。|—|復旧済みの記録も残ります。|Includes resolved issues.|—|未|未|未監査|
|setting.repairWrite|Code.gs 47b7e3b4b50f18c7|setting.repairWrite|元の回答タブと権限を確認してください。|—|元の回答タブと権限を確認してください。|Check tab names, status columns and permissions, then prepare feedback to sync matched rows.|—|未|未|未監査|
|setting.pastErrors|Code.gs 58669a61160655a3|setting.pastErrors|エラー履歴|—|エラー履歴|Error history|—|未|未|未監査|
|setting.old|Code.gs 72671fa49b2502dd|setting.old|現在の未解決件数とは異なります。|—|現在の未解決件数とは異なります。|Historical count, including resolved errors.|—|未|未|未監査|
|setting.compareRows|Code.gs 3c815ef97bbe219b|setting.compareRows|日時と対象行を照合してください。|—|日時と対象行を照合してください。|Check dates and rows. Clearing the log doesn’t fix issues.|—|未|未|未監査|
|setting.checkReminders|Code.gs 04d33acdf835caef|setting.checkReminders|定期メールは要確認|—|定期メールは要確認|Check reminders|—|未|未|未監査|
|setting.confirmReminder|Code.gs aaa5d90a5b8691cb|setting.confirmReminder|自動実行で宛先・時間帯と直近の結果を確認してください。|—|自動実行で宛先・時間帯と直近の結果を確認してください。|Check recipients, times and recent activity in Automation.|—|未|未|未監査|
|setting.lastRun|Code.gs b4124e2d7223fd9a|setting.lastRun|直近の自動実行を確認|—|直近の自動実行を確認|Review recent runs|—|未|未|未監査|
|setting.runIssue|Code.gs 65a47955d45c4d52|setting.runIssue|直近の結果に問題があります。|—|直近の結果に問題があります。|A recent run needs attention.|—|未|未|未監査|
|setting.checkLogs|Code.gs 8b9fcd55964e6b0c|setting.checkLogs|自動実行と Apps Script の実行履歴を確認してください。|—|自動実行と Apps Script の実行履歴を確認してください。|Compare Automation with Apps Script executions and error history.|—|未|未|未監査|
|setting.runMissing|Code.gs ac91c069338f544b|setting.runMissing|実行履歴を読み取れません|—|実行履歴を読み取れません|Run history unavailable|—|未|未|未監査|
|setting.checkApps|Code.gs 38b7609b22cbd831|setting.checkApps|Apps Script の実行履歴を確認してください。|—|Apps Script の実行履歴を確認してください。|Check Apps Script executions.|—|未|未|未監査|
|setting.reminderNotice|Code.gs cc6d98f05807931f|setting.reminderNotice|通知先と定期メールの履歴を確認してください。|—|通知先と定期メールの履歴を確認してください。|Check recipients, the reminder trigger and run history. If delivery is uncertain, check sent mail. Don’t resend today.|—|未|未|未監査|
|setting.initialFormState|Code.gs 60d516381b899c19|setting.initialFormState|作成時は非公開で準備します。|—|作成時は非公開で準備します。|New forms start unpublished.|—|未|未|未監査|
|setting.repair|Code.gs 6ca8a25d64a2f762|setting.repair|自動修復|—|自動修復|Automatic repair|—|未|未|未監査|
|setting.record|Code.gs 6f80be7bdee7cf8d|setting.record|記録修正|—|記録修正|Marked as posted|—|未|未|未監査|
|setting.resent|Code.gs 5a49691b8abaa2c8|setting.resent|再送完了|—|再送完了|Resent|—|未|未|未監査|
|setting.recoveryWarning|Code.gs bca0e39ecefaff3d|setting.recoveryWarning|設定を復旧してください。|—|設定を復旧してください。|Settings could not be loaded safely. Empty inputs may be missing saved data. Compare with your JSON backup before saving.|—|未|未|未監査|
|setting.overviewFailed|Code.gs 7868037c0f979ee9|setting.overviewFailed|設定、回答列、アクセス権を確認し、情報更新してください。|—|設定、回答列、アクセス権を確認し、情報更新してください。|Check settings, response columns and access, then select Refresh.|—|未|未|未監査|
|setting.publicationWarning|Code.gs 30f06aa5fd8cc18c|setting.publicationWarning|投稿の状態を確認してください。|—|投稿の状態を確認してください。|Check the material status in Post materials.|—|未|未|未監査|
|setting.blocked|Code.gs 77e77a74174cbe97|setting.blocked|再送や状態の変更はせず、元回答、名簿、送信先、Classroom の投稿と送信記録を照合してください。|—|再送や状態の変更はせず、元回答、名簿、送信先、Classroom の投稿と送信記録を照合してください。|Don’t resend or edit the status. Compare the original response, roster, recipient, Classroom post and posting record.|—|未|未|未監査|
|setting.automationImpact|Code.gs 4a59a829ecb6c1bc|setting.automationImpact|定期メールだけの利用はできません。毎日、生徒への返却準備と送信も行います。|—|定期メールだけの利用はできません。毎日、生徒への返却準備と送信も行います。|Reminders can’t run alone. Automation prepares and posts feedback to students every day.|—|未|未|未監査|
|setting.restoreAlert|Code.gs f2d2af1400b5b250|setting.restoreAlert|設定の復旧が必要です。自動実行を停止し、内部設定と設定JSONを確認してください。|—|設定の復旧が必要です。自動実行を停止し、内部設定と設定JSONを確認してください。|Stop automation and check internal settings and the JSON backup.|—|未|未|未監査|
|setting.rowSuffix|Code.gs 4d5261601692b07d|setting.rowSuffix|行|—|行| (row)|—|未|未|未監査|
|setting.diagnose.columns|Code.gs 4af090fe1fab6da2|setting.diagnose.columns|の列|—|の列| columns|—|未|未|未監査|
|setting.diagnose.missingColumns|Code.gs e5e4afd8b682b6ba|setting.diagnose.missingColumns|不足している列: |—|不足している列: |Missing columns: |—|未|未|未監査|
|setting.diagnose.checkYourColumnSettingsOr|Code.gs 03b083ab4b6af6bf|setting.diagnose.checkYourColumnSettingsOr|列の設定、またはシートの見出しを確認してください。|—|列の設定、またはシートの見出しを確認してください。|Check your column settings or the sheet headers.|—|未|未|未監査|
|setting.diagnose.duplicateColumns|Code.gs 9fd5edbb55f54977|setting.diagnose.duplicateColumns|重複した列名: |—|重複した列名: |Duplicate columns: |—|未|未|未監査|
|setting.diagnose.resolveDuplicateColumnNames|Code.gs ae72cb9184999cba|setting.diagnose.resolveDuplicateColumnNames|同じ名前の列を整理してください。|—|同じ名前の列を整理してください。|Resolve duplicate column names.|—|未|未|未監査|
|setting.diagnose.columnOrder|Code.gs 5cc6b5c7cf2ce109|setting.diagnose.columnOrder|の列順|—|の列順| column order|—|未|未|未監査|
|setting.diagnose.theColumnOrderOrCount|Code.gs 79b3c71763eab9e1|setting.diagnose.theColumnOrderOrCount|保存された設定と列の順序・数が一致しません。|—|保存された設定と列の順序・数が一致しません。|The column order or count differs from saved settings.|—|未|未|未監査|
|setting.diagnose.backUpDataFirstThen|Code.gs fb1bf8f50e566a52|setting.diagnose.backUpDataFirstThen|データを退避し、設定とシートの見出しを照合してください。|—|データを退避し、設定とシートの見出しを照合してください。|Back up data first, then compare settings and headers.|—|未|未|未監査|
|setting.diagnose.savedSettings|Code.gs 10ac3c3ad1dbd2d7|setting.diagnose.savedSettings|保存済み設定の読み取り|—|保存済み設定の読み取り|Saved settings|—|未|未|未監査|
|setting.diagnose.aSettingsReadFailed|Code.gs 68aab7a792ae9a70|setting.diagnose.aSettingsReadFailed|設定の読み取りに失敗した記録があります。|—|設定の読み取りに失敗した記録があります。|A settings read failed.|—|未|未|未監査|
|setting.diagnose.compareSettingsAndBackupBefore|Code.gs b41e7a5f7c79db83|setting.diagnose.compareSettingsAndBackupBefore|設定とバックアップを確認してから設定を保存してください。|—|設定とバックアップを確認してから設定を保存してください。|Compare settings and backup before saving.|—|未|未|未監査|
|setting.diagnose.setup|Code.gs 5b415277c473bfcd|setting.diagnose.setup|設定の入力|—|設定の入力|Setup|—|未|未|未監査|
|setting.diagnose.saveEachSetupStep|Code.gs 9e5f1e9a122ff1c7|setting.diagnose.saveEachSetupStep|設定の各手順を保存してください。|—|設定の各手順を保存してください。|Save each setup step.|—|未|未|未監査|
|setting.diagnose.messagePlaceholders|Code.gs 801c06f92a204af7|setting.diagnose.messagePlaceholders|本文の差し込み|—|本文の差し込み|Message placeholders|—|未|未|未監査|
|setting.diagnose.choosePlaceholdersFromTheSuggestions|Code.gs 0939ebaab34d8c84|setting.diagnose.choosePlaceholdersFromTheSuggestions|本文の候補から差し込み名を選び直してください。|—|本文の候補から差し込み名を選び直してください。|Choose placeholders from the suggestions.|—|未|未|未監査|
|setting.diagnose.students|Code.gs 3af002899dc99f3e|setting.diagnose.students|生徒一覧|—|生徒一覧|Students|—|未|未|未監査|
|setting.diagnose.noMatchingStudents|Code.gs 54b7fbb022fc62c0|setting.diagnose.noMatchingStudents|照合できる生徒がいません。|—|照合できる生徒がいません。|No matching students.|—|未|未|未監査|
|setting.diagnose.selectClassesAndImportStudents|Code.gs 051a722c2d607ab7|setting.diagnose.selectClassesAndImportStudents|クラスを選択して生徒一覧を取得してください。|—|クラスを選択して生徒一覧を取得してください。|Select classes and import students.|—|未|未|未監査|
|setting.diagnose.classMappings|Code.gs 36046c2d686a3fb0|setting.diagnose.classMappings|対応表|—|対応表|Class mappings|—|未|未|未監査|
|setting.diagnose.aSourceSheetHasMultiple|Code.gs 4e3eae69b37dfe1b|setting.diagnose.aSourceSheetHasMultiple|同じ元シートの割り当てが重複しています。|—|同じ元シートの割り当てが重複しています。|A source sheet has multiple assignments.|—|未|未|未監査|
|setting.diagnose.keepOneMappingPerSheet|Code.gs b0764ad9c9b542af|setting.diagnose.keepOneMappingPerSheet|対応表を1シートにつき1行に整理してください。|—|対応表を1シートにつき1行に整理してください。|Keep one mapping per sheet.|—|未|未|未監査|
|setting.diagnose.legacyGrades|Code.gs a7a0bdc5254a42bf|setting.diagnose.legacyGrades|旧評価データ|—|旧評価データ|Legacy grades|—|未|未|未監査|
|setting.diagnose.legacyGradeColumns|Code.gs 9056e8df787e1320|setting.diagnose.legacyGradeColumns|旧評価データの項目列|—|旧評価データの項目列|Legacy grade columns|—|未|未|未監査|
|setting.diagnose.checkMappedFieldsAndFinish|Code.gs e943362d496e18e4|setting.diagnose.checkMappedFieldsAndFinish|旧項目の列対応を確認し、移行を完了してから項目を変更してください。|—|旧項目の列対応を確認し、移行を完了してから項目を変更してください。|Check mapped fields and finish migration before changing them.|—|未|未|未監査|
|setting.diagnose.feedbackPosts|Code.gs e1c226ac38c58f31|setting.diagnose.feedbackPosts|送信シート|—|送信シート|Feedback posts|—|未|未|未監査|
|setting.diagnose.feedbackColumns|Code.gs 6847f25295e4385c|setting.diagnose.feedbackColumns|送信シートの列|—|送信シートの列|Feedback columns|—|未|未|未監査|
|setting.diagnose.noDataRowsPreparingFeedback|Code.gs 011d925f1c338351|setting.diagnose.noDataRowsPreparingFeedback|データ行はありません。送信データを準備すると、現在の設定に合わせて見出しを更新します。|—|データ行はありません。送信データを準備すると、現在の設定に合わせて見出しを更新します。|No data rows. Preparing feedback updates the headers for the current settings.|—|未|未|未監査|
|setting.diagnose.formConnectionAndFeedbackRequirements|Code.gs d8e55aba4c990c6c|setting.diagnose.formConnectionAndFeedbackRequirements|フォームの接続・返却条件|—|フォームの接続・返却条件|Form connection and feedback requirements|—|未|未|未監査|
|setting.diagnose.checkResponseTabsTrackingColumns|Code.gs ffa999f9430ae55a|setting.diagnose.checkResponseTabsTrackingColumns|回答タブ・管理列・対応表とアクセス権を確認してください。|—|回答タブ・管理列・対応表とアクセス権を確認してください。|Check response tabs, tracking columns, mappings and access.|—|未|未|未監査|
|setting.diagnose.row|Code.gs 83a70455b521cdfc|setting.diagnose.row|行|—|行| (row)|—|未|未|未監査|
|setting.diagnose.checkStudentsMappingsAndThe|Code.gs 076808433d142207|setting.diagnose.checkStudentsMappingsAndThe|生徒一覧・対応表と対象行を確認してください。|—|生徒一覧・対応表と対象行を確認してください。|Check students, mappings and the affected row.|—|未|未|未監査|
|setting.diagnose.invalidSourceResponse|Code.gs da7a461b7ca5f87b|setting.diagnose.invalidSourceResponse|元回答の情報が不正です。|—|元回答の情報が不正です。|Invalid source response.|—|未|未|未監査|
|setting.diagnose.couldnTVerifyTheSource|Code.gs ad9d885a8cc5bf3b|setting.diagnose.couldnTVerifyTheSource|元回答を確認できません。|—|元回答を確認できません。|Couldn’t verify the source response.|—|未|未|未監査|
|setting.diagnose.checkTheResponseAndSaved|Code.gs e88a035b9c1cf6e5|setting.diagnose.checkTheResponseAndSaved|採点画面で回答と保存状態を確認してください。|—|採点画面で回答と保存状態を確認してください。|Check the response and saved grades in Grading.|—|未|未|未監査|
|setting.diagnose.alreadyReturnedOrTheSaved|Code.gs e9865b001f004622|setting.diagnose.alreadyReturnedOrTheSaved|返却済み、または保存済みの宛先と元回答が一致しません。|—|返却済み、または保存済みの宛先と元回答が一致しません。|Already returned or the saved recipient no longer matches the source.|—|未|未|未監査|
|setting.diagnose.compareTheFeedbackSheetAnd|Code.gs ce6bef03776c54c3|setting.diagnose.compareTheFeedbackSheetAnd|送信シートと投稿を照合してください。|—|送信シートと投稿を照合してください。|Compare the feedback sheet and existing posts.|—|未|未|未監査|
|setting.diagnose.theStudentOrClassCannot|Code.gs 480bd1b524a690c3|setting.diagnose.theStudentOrClassCannot|送信先の生徒・クラスを一意に特定できません。|—|送信先の生徒・クラスを一意に特定できません。|The student or class cannot be identified uniquely.|—|未|未|未監査|
|setting.diagnose.theRecipientDoesnTMatch|Code.gs 45b265600064d97d|setting.diagnose.theRecipientDoesnTMatch|生徒一覧と宛先が一致しません。|—|生徒一覧と宛先が一致しません。|The recipient doesn’t match the roster.|—|未|未|未監査|
|setting.diagnose.thisStudentIsExcludedFrom|Code.gs 18ad31a915312d3c|setting.diagnose.thisStudentIsExcludedFrom|このクラスの生徒は名簿で除外されています。|—|このクラスの生徒は名簿で除外されています。|This student is excluded from the class roster.|—|未|未|未監査|
|setting.diagnose.checkTheStudentIDAnd|Code.gs 5b2150cc24109c33|setting.diagnose.checkTheStudentIDAnd|studentIdまたはコースIDを確認してください。|—|studentIdまたはコースIDを確認してください。|Check the student ID and course ID.|—|未|未|未監査|
|setting.diagnose.theNameOrGeneratedMessage|Code.gs ed5d67ba4611adbe|setting.diagnose.theNameOrGeneratedMessage|名前または生成される本文が空です。|—|名前または生成される本文が空です。|The name or generated message is empty.|—|未|未|未監査|
|setting.diagnose.checkTheMessagePlaceholdersAnd|Code.gs 3fe3b3c31c50d8fb|setting.diagnose.checkTheMessagePlaceholdersAnd|本文・差し込み項目と生徒名を確認してください。|—|本文・差し込み項目と生徒名を確認してください。|Check the message, placeholders and student name.|—|未|未|未監査|
|setting.diagnose.checkThePostingResult|Code.gs e79dfd1eb7fe8413|setting.diagnose.checkThePostingResult|投稿結果の確認が必要です。|—|投稿結果の確認が必要です。|Check the posting result.|—|未|未|未監査|
|setting.diagnose.compareClassroomPostsWithThe|Code.gs 3704e946e54cdae9|setting.diagnose.compareClassroomPostsWithThe|Classroomの投稿と送信先を照合してください。|—|Classroomの投稿と送信先を照合してください。|Compare Classroom posts with the intended recipients.|—|未|未|未監査|
|setting.diagnose.readyToPost|Code.gs 6abcefb78fe48b67|setting.diagnose.readyToPost|送信待ち|—|送信待ち|Ready to post|—|未|未|未監査|
|setting.diagnose.multipleFeedbackRowsReferTo|Code.gs bf118ed3c77f442d|setting.diagnose.multipleFeedbackRowsReferTo|同じ元回答の送信行が重複しています。|—|同じ元回答の送信行が重複しています。|Multiple feedback rows refer to the same response.|—|未|未|未監査|
|setting.diagnose.checkWhetherFeedbackWasPosted|Code.gs 1f2e93f6f1a2a531|setting.diagnose.checkWhetherFeedbackWasPosted|投稿の有無を確認し、重複行を整理してください。|—|投稿の有無を確認し、重複行を整理してください。|Check whether feedback was posted and resolve duplicate rows.|—|未|未|未監査|
|setting.diagnose.theSavedRecipientIsIncomplete|Code.gs 99de27845aa56ee9|setting.diagnose.theSavedRecipientIsIncomplete|保存済みの宛先が不完全です。|—|保存済みの宛先が不完全です。|The saved recipient is incomplete.|—|未|未|未監査|
|setting.diagnose.checkCourseAndStudentIDs|Code.gs f6744b6983a1085e|setting.diagnose.checkCourseAndStudentIDs|送信シートのコースIDとstudentIdを確認してください。|—|送信シートのコースIDとstudentIdを確認してください。|Check course and student IDs on the feedback sheet.|—|未|未|未監査|
|setting.diagnose.awaitingLegacyMigration|Code.gs 40b2db1605bbfbf5|setting.diagnose.awaitingLegacyMigration|旧評価データの移行待ち|—|旧評価データの移行待ち|Awaiting legacy migration|—|未|未|未監査|
|setting.diagnose.formResponseSheets|Code.gs 945aa050ba253985|setting.diagnose.formResponseSheets|フォームの対象シート|—|フォームの対象シート|Form response sheets|—|未|未|未監査|
|setting.diagnose.noSheetsMatchTheConfigured|Code.gs 9b434a10370b669c|setting.diagnose.noSheetsMatchTheConfigured|設定した先頭文字に一致するシートがありません。|—|設定した先頭文字に一致するシートがありません。|No sheets match the configured prefix.|—|未|未|未監査|
|setting.diagnose.checkTheSheetNamePrefix|Code.gs 83058b808fdef0e5|setting.diagnose.checkTheSheetNamePrefix|対象シート名の先頭文字を確認してください。|—|対象シート名の先頭文字を確認してください。|Check the sheet name prefix.|—|未|未|未監査|
|setting.diagnose.connectionAndColumns|Code.gs 3a59b2ea7c3005ba|setting.diagnose.connectionAndColumns|の接続と列|—|の接続と列| connection and columns|—|未|未|未監査|
|setting.diagnose.accessibleWithAllRequiredColumns|Code.gs 13ea49abb183c8a1|setting.diagnose.accessibleWithAllRequiredColumns|参照でき、必要な列が揃っています。|—|参照でき、必要な列が揃っています。|Accessible with all required columns.|—|未|未|未監査|
|setting.diagnose.couldnTVerifyThePosting|Code.gs 99f15eb149e677bc|setting.diagnose.couldnTVerifyThePosting|送信行を確認できません。|—|送信行を確認できません。|Couldn’t verify the posting record.|—|未|未|未監査|
|setting.diagnose.compareWithClassroomPostingHistory|Code.gs 74489ee26be3e814|setting.diagnose.compareWithClassroomPostingHistory|Classroomの投稿履歴と照合してください。|—|Classroomの投稿履歴と照合してください。|Compare with Classroom posting history.|—|未|未|未監査|
|setting.diagnose.awaitingPreparation|Code.gs 6865f63fabe417da|setting.diagnose.awaitingPreparation|送信データ準備待ち|—|送信データ準備待ち|Awaiting preparation|—|未|未|未監査|
|setting.diagnose.formAccess|Code.gs 3a79cb1250415d69|setting.diagnose.formAccess|フォームの接続・読み取り|—|フォームの接続・読み取り|Form access|—|未|未|未監査|
|setting.diagnose.checkSourceURLAccessAnd|Code.gs f317fa50191ec8ec|setting.diagnose.checkSourceURLAccessAnd|参照元URL・アクセス権・列の設定を確認してください。|—|参照元URL・アクセス権・列の設定を確認してください。|Check source URL, access and column settings.|—|未|未|未監査|
|setting.diagnose.gradeConversion|Code.gs 287c5d8cac0e913b|setting.diagnose.gradeConversion|評価変換 / |—|評価変換 / |Grade conversion / |—|未|未|未監査|
|setting.diagnose.unmatchedOriginalValuesWillAppear|Code.gs e39b57da1852c4bb|setting.diagnose.unmatchedOriginalValuesWillAppear|件は変換表にないため、そのまま本文に使います。|—|件は変換表にないため、そのまま本文に使います。| unmatched. Original values will appear in feedback.|—|未|未|未監査|
|setting.diagnose.keepTheOriginalValuesOr|Code.gs 3faad5c680ca8e28|setting.diagnose.keepTheOriginalValuesOr|元の値を使うか、評価変換表に追加するか確認してください。|—|元の値を使うか、評価変換表に追加するか確認してください。|Keep the original values or add them to the conversion table.|—|未|未|未監査|
|setting.diagnose.preflightLimit|Code.gs 61bc95c547570ea5|setting.diagnose.preflightLimit|診断範囲の上限|—|診断範囲の上限|Preflight limit|—|未|未|未監査|
|setting.diagnose.checkedUpToCandidatesAnd|Code.gs d6093efcac3c5320|setting.diagnose.checkedUpToCandidatesAnd|対象候補500件・読取データ行5000行までを確認しました。未確認の行があります。|—|対象候補500件・読取データ行5000行までを確認しました。未確認の行があります。|Checked up to 500 candidates and 5,000 data rows. Some rows are unchecked.|—|未|未|未監査|
|setting.diagnose.organizeOlderDataAndCheck|Code.gs c9eb819f634d2740|setting.diagnose.organizeOlderDataAndCheck|対象や過去データを整理し、分けて確認してください。|—|対象や過去データを整理し、分けて確認してください。|Organize older data and check smaller batches.|—|未|未|未監査|
|setting.diagnose.currentCandidates|Code.gs 6715372196b530fe|setting.diagnose.currentCandidates|今回の処理対象|—|今回の処理対象|Current candidates|—|未|未|未監査|
|setting.diagnose.noOutstandingGradedResponsesOr|Code.gs fc2eb5e535ae59a9|setting.diagnose.noOutstandingGradedResponsesOr|確認できる未処理の採点済み回答・送信待ち行がありません。|—|確認できる未処理の採点済み回答・送信待ち行がありません。|No outstanding graded responses or pending posts found.|—|未|未|未監査|
|setting.diagnose.checkResponsesTheGradedIndicator|Code.gs 1683b02839f8b5dd|setting.diagnose.checkResponsesTheGradedIndicator|回答・採点済み判定列・処理状態を確認してください。|—|回答・採点済み判定列・処理状態を確認してください。|Check responses, the graded indicator and processing status.|—|未|未|未監査|
|setting.import.responseSpreadsheetURL|Code.gs fb5b04f7efa899ec|setting.import.responseSpreadsheetURL|フォーム回答スプレッドシートのURL|—|フォーム回答スプレッドシートのURL|response spreadsheet URL|—|未|未|未監査|
|setting.import.formTemplateURL|Code.gs beb0426991087eb9|setting.import.formTemplateURL|ひな形フォームのURL|—|ひな形フォームのURL|form template URL|—|未|未|未監査|
|setting.import.reminderRecipients|Code.gs 3771e1f562dad892|setting.import.reminderRecipients|通知先メール|—|通知先メール|reminder recipients|—|未|未|未監査|
|setting.import.replaceManagementSettingsFields|Code.gs d59acff00233e6b9|setting.import.replaceManagementSettingsFields|管理設定を置き換えます。取り込み項目 |—|管理設定を置き換えます。取り込み項目 |Replace management settings. Fields: |—|未|未|未監査|
|setting.import.messageLength|Code.gs d0e645e7c52c74f5|setting.import.messageLength|件／本文 |—|件／本文 |. Message length: |—|未|未|未監査|
|setting.import.characters|Code.gs ceaef7f2b0ee45de|setting.import.characters|文字／|—|文字／| characters. |—|未|未|未監査|
|setting.import.willAlsoBeReplaced|Code.gs e2561b56802b2002|setting.import.willAlsoBeReplaced|も置き換えます。|—|も置き換えます。| will also be replaced.|—|未|未|未監査|
|setting.import.formURLsAndReminderRecipients|Code.gs 09ea11221efa9257|setting.import.formURLsAndReminderRecipients|フォームのURL・通知先メールは保持します。|—|フォームのURL・通知先メールは保持します。|Form URLs and reminder recipients are kept.|—|未|未|未監査|
|setting.import.stopAutomationBeforeApplyingImporting|Code.gs 64b12e09ed33b3a0|setting.import.stopAutomationBeforeApplyingImporting|自動実行を停止してから適用してください。適用しても自動実行は開始しません。|—|自動実行を停止してから適用してください。適用しても自動実行は開始しません。|Stop automation before applying. Importing won’t start it.|—|未|未|未監査|
|setting.import.replaceGradingSettingsTemplate|Code.gs df4f210f16bd5d51|setting.import.replaceGradingSettingsTemplate|採点設定を置き換えます。テンプレート：|—|採点設定を置き換えます。テンプレート：|Replace grading settings. Template: |—|未|未|未監査|
|setting.import.none|Code.gs b176fd2d768d91c5|setting.import.none|未選択|—|未選択|none|—|未|未|未監査|
|setting.import.saveGradingEditsFirstReopen|Code.gs a4b6944be7dadd31|setting.import.saveGradingEditsFirstReopen|採点画面の未保存の設定を先に保存してください。適用後は採点画面を開き直し、列設定を確認してください。|—|採点画面の未保存の設定を先に保存してください。適用後は採点画面を開き直し、列設定を確認してください。|Save grading edits first. Reopen Grading after import and check columns.|—|未|未|未監査|
|setting.import.thisTemplateIsnTAvailable|Code.gs 1b098dd9e783f746|setting.import.thisTemplateIsnTAvailable|選択したテンプレートは読み込み先にありません。テンプレパックも読み込んでください。|—|選択したテンプレートは読み込み先にありません。テンプレパックも読み込んでください。|This template isn’t available here. Import the template pack too.|—|未|未|未監査|
|setting.import.gradingTemplates|Code.gs 9eaa69c2a7c0a3f0|setting.import.gradingTemplates|採点テンプレート |—|採点テンプレート |Grading templates: |—|未|未|未監査|
|setting.import.break|Code.gs d4984515f82f3825|setting.import.break|件を|—|件を|. |—|未|未|未監査|
|setting.import.replaceAllExistingTemplates|Code.gs 5f3b67190b3f00d0|setting.import.replaceAllExistingTemplates|適用し、既存のテンプレートをすべて置き換えます。|—|適用し、既存のテンプレートをすべて置き換えます。|Replace all existing templates.|—|未|未|未監査|
|setting.import.addTemplatesDuplicateNamesAre|Code.gs e67d5944c5cc10d3|setting.import.addTemplatesDuplicateNamesAre|追加します。同名のテンプレートは追加できません。|—|追加します。同名のテンプレートは追加できません。|Add templates. Duplicate names are not allowed.|—|未|未|未監査|
|setting.import.saveTemplateEditsBeforeImporting|Code.gs 4050f5fc9bb9ec5f|setting.import.saveTemplateEditsBeforeImporting|テンプレ編集画面の未保存の内容を先に保存してください。適用後はシートから再読込してください。|—|テンプレ編集画面の未保存の内容を先に保存してください。適用後はシートから再読込してください。|Save template edits before importing. Reload from the sheet afterwards.|—|未|未|未監査|
|setting.timer.couldnTStartThePublication|Code.gs b702de843fe5c13b|setting.timer.couldnTStartThePublication|予約投稿の確認タイマーを起動できません。「タイマーを修復」を実行してください。|—|予約投稿の確認タイマーを起動できません。「タイマーを修復」を実行してください。|Couldn’t start the publication timer. Choose Repair timer.|—|未|未|未監査|
|setting.timer.theTimerStartsWhenYou|Code.gs babed79f069b2610|setting.timer.theTimerStartsWhenYou|予約投稿または受付終了の実行時に専用タイマーを登録します。|—|予約投稿または受付終了の実行時に専用タイマーを登録します。|The timer starts when you schedule a post or closing time.|—|未|未|未監査|
|setting.timer.useTheAccountAndSpreadsheet|Code.gs 39c7c58096748196|setting.timer.useTheAccountAndSpreadsheet|受付終了タイマーを設定した管理者・運用で確認してください。|—|受付終了タイマーを設定した管理者・運用で確認してください。|Use the account and spreadsheet that set the closing timer.|—|未|未|未監査|
|setting.timer.checkingPublicationAndFormTimes|Code.gs c9ba6b2e54e955fe|setting.timer.checkingPublicationAndFormTimes|予約投稿の公開状態と受付開始・終了を約5分間隔で確認します。実行時刻は遅れる場合があります。|—|予約投稿の公開状態と受付開始・終了を約5分間隔で確認します。実行時刻は遅れる場合があります。|Checking publication and form times about every five minutes. Execution may be delayed.|—|未|未|未監査|
|setting.timer.timerMissingChooseRepairTimer|Code.gs 4ec25d5d07f4629a|setting.timer.timerMissingChooseRepairTimer|予約確認・受付終了タイマーが見つかりません。「タイマーを修復」を実行してください。|—|予約確認・受付終了タイマーが見つかりません。「タイマーを修復」を実行してください。|Timer missing. Choose Repair timer.|—|未|未|未監査|
|setting.warning.confirmRecipientsAgainUnderSettings|Code.gs f18edbcc70fda036|setting.warning.confirmRecipientsAgainUnderSettings|通知先の再確認が必要です。「自動実行を更新」で反映してください。|—|通知先の再確認が必要です。「自動実行を更新」で反映してください。|Confirm recipients again under Settings → Automation. Choose Update automation.|—|未|未|未監査|
|setting.warning.reminderTriggerMissingChooseUpdate|Code.gs b541396b5660e011|setting.warning.reminderTriggerMissingChooseUpdate|通知トリガーが見つかりません。「自動実行を更新」で作り直してください。|—|通知トリガーが見つかりません。「自動実行を更新」で作り直してください。|Reminder trigger missing. Choose Update automation.|—|未|未|未監査|
|setting.warning.reminderHistoryUnavailableRetriesAre|Code.gs 3b93755699f15b48|setting.warning.reminderHistoryUnavailableRetriesAre|通知の送信記録を確認できないため、再送を停止しています。実行履歴と送信済みメールを確認してください。|—|通知の送信記録を確認できないため、再送を停止しています。実行履歴と送信済みメールを確認してください。|Reminder history unavailable. Retries are blocked. Check run history and sent mail.|—|未|未|未監査|
|setting.warning.reminderDeliveryUncertainNoMore|Code.gs 683884cce8d09cef|setting.warning.reminderDeliveryUncertainNoMore|通知の送信結果不明です。同日中の再送を止めています。|—|通知の送信結果不明です。同日中の再送を止めています。|Reminder delivery uncertain. No more attempts today.|—|未|未|未監査|
|setting.warning.reminderFailed|Code.gs dee1ab76e3d2d3ad|setting.warning.reminderFailed|通知の実行に失敗しました。|—|通知の実行に失敗しました。|Reminder failed.|—|未|未|未監査|
|setting.warning.theLastReminderDidnT|Code.gs 6875ab8b210453ec|setting.warning.theLastReminderDidnT|直近の通知が未実行です。|—|直近の通知が未実行です。|The last reminder didn’t run.|—|未|未|未監査|
|setting.warning.timesAreInJSTTasks|Code.gs ace95b4e9274c566|setting.warning.timesAreInJSTTasks|実行時刻はAsia/Tokyoの指定した時台です。分単位の定刻は保証されません。|—|実行時刻はAsia/Tokyoの指定した時台です。分単位の定刻は保証されません。|Times are in JST. Tasks run within the selected hour.|—|未|未|未監査|
|setting.warning.otherAccountsTriggersAreHidden|Code.gs e1510b4c1e28a820|setting.warning.otherAccountsTriggersAreHidden|他のアカウントが作成したトリガーは確認できません。管理者を一人に決め、他のアカウントの旧トリガーは各作成者が停止してください。|—|他のアカウントが作成したトリガーは確認できません。管理者を一人に決め、他のアカウントの旧トリガーは各作成者が停止してください。|Other accounts’ triggers are hidden. Assign one owner and have other owners stop their old triggers.|—|未|未|未監査|
|setting.warning.onlyTheOwnerCanStart|Code.gs 2e975a79225db088|setting.warning.onlyTheOwnerCanStart|別の管理者の自動実行設定です。自動実行を更新・停止はその管理者アカウントで行ってください。|—|別の管理者の自動実行設定です。自動実行を更新・停止はその管理者アカウントで行ってください。|Only the owner can start, update or stop this automation.|—|未|未|未監査|
|setting.warning.theSavedAndActiveSchedules|Code.gs dc1a197d032d510e|setting.warning.theSavedAndActiveSchedules|保存した時間帯と稼働中の時間帯が異なります。「自動実行を更新」で反映してください。|—|保存した時間帯と稼働中の時間帯が異なります。「自動実行を更新」で反映してください。|The saved and active schedules differ. Choose Update automation.|—|未|未|未監査|
|setting.warning.inactiveTriggersRemainChooseUpdate|Code.gs f98c21d255a1d779|setting.warning.inactiveTriggersRemainChooseUpdate|無効な管理用トリガーが残っています。実行は抑止されています。自動実行を更新または停止で削除を再試行できます。|—|無効な管理用トリガーが残っています。実行は抑止されています。自動実行を更新または停止で削除を再試行できます。|Inactive triggers remain. Choose Update automation or Stop automation to retry removal.|—|未|未|未監査|
|setting.warning.triggerMissingChooseUpdateAutomation|Code.gs 17f7e5d36cfe4316|setting.warning.triggerMissingChooseUpdateAutomation|稼働予定のトリガーが見つかりません。「自動実行を更新」で作り直してください。|—|稼働予定のトリガーが見つかりません。「自動実行を更新」で作り直してください。|Trigger missing. Choose Update automation to restore it.|—|未|未|未監査|
|setting.warning.recentActivityUnavailable|Code.gs 018283845c42c83b|setting.warning.recentActivityUnavailable|最近の実行結果を読み取れませんでした。|—|最近の実行結果を読み取れませんでした。|Recent activity unavailable.|—|未|未|未監査|
|setting.warning.legacy|Code.gs efccb254152a4474|setting.warning.legacy|旧処理のトリガーが{count}件あります。切り替える場合は旧トリガーの置換を確認してください。|count|旧処理のトリガーが{count}件あります。切り替える場合は旧トリガーの置換を確認してください。|Legacy triggers: {count}. Confirm replacement when switching.|—|未|未|未監査|
|setting.exportKind1|Code.gs a2a4d79da31b8a62|setting.exportKind1|【成績出力】すべて|—|【成績出力】すべて|Grade export · All|—|未|未|未監査|
|setting.exportKind2|Code.gs e6c144740fe4df0b|setting.exportKind2|出力設定・授業日・補正ルールを保存します。読み込みでは新しいプリセットを追加します。|—|出力設定・授業日・補正ルールを保存します。読み込みでは新しいプリセットを追加します。|Exports settings, class dates and corrections. Import creates a new preset.|—|未|未|未監査|
|setting.exportKind3|Code.gs 8e33777d0ef26721|setting.exportKind3|【成績出力】並び順＋対応関係|—|【成績出力】並び順＋対応関係|Grade export · Layout and mapping|—|未|未|未監査|
|setting.exportKind4|Code.gs f7a699941afd3510|setting.exportKind4|出力列・並び順・クラスと授業の対応を保存します。|—|出力列・並び順・クラスと授業の対応を保存します。|Exports columns, order and class mappings.|—|未|未|未監査|
|setting.exportKind5|Code.gs ec6a37e05d1ae8dc|setting.exportKind5|【成績出力】補正ルール|—|【成績出力】補正ルール|Grade export · Correction rules|—|未|未|未監査|
|setting.exportKind6|Code.gs e8334718e49bcae8|setting.exportKind6|基準となる授業日と補正・採否の判断を保存します。競合は確認して統合します。|—|基準となる授業日と補正・採否の判断を保存します。競合は確認して統合します。|Exports class dates, corrections and response decisions. Review conflicts before merging.|—|未|未|未監査|
|setting.restoreGuide|Code.gs 6a6b19a2b87a6622|setting.restoreGuide|「設定 → 自動実行」で停止し、バックアップと設定を照合してください。docs/setup.md の設定復旧手順を参照してください。|—|「設定 → 自動実行」で停止し、バックアップと設定を照合してください。docs/setup.md の設定復旧手順を参照してください。|Stop automation under Settings → Automation. Compare settings and backup, then follow the recovery steps in docs/setup.md.|—|未|未|未監査|
|setting.configInvalid|Code.gs 8f90570295d0778c|setting.configInvalid|フォーム接続、列、メッセージと差し込み名を確認してください。|—|フォーム接続、列、メッセージと差し込み名を確認してください。|Check form connections, columns, message and placeholders.|—|未|未|未監査|
|setting.legacyInvalid|Code.gs 6d333d6eb7004547|setting.legacyInvalid|旧評価データの列が不足または重複しています。|—|旧評価データの列が不足または重複しています。|Legacy grade columns are missing or duplicated.|—|未|未|未監査|
|setting.unavailable|Code.gs eb085660d15d340c|setting.unavailable|回答の状態を取得できません。|—|回答の状態を取得できません。|Couldn’t load response status.|—|未|未|未監査|
|setting.sourceUnavailable|Code.gs f517c0f69ac47c7c|setting.sourceUnavailable|回答先の読み取りに失敗しました。|—|回答先の読み取りに失敗しました。|Couldn’t read the response spreadsheet.|—|未|未|未監査|
|setting.unmappedField|Code.gs 3d91e5943779983b|setting.unmappedField|差し込み「{field}」に対応する項目がありません。|field|差し込み「{field}」に対応する項目がありません。|No field matches the placeholder “{field}”.|—|未|未|未監査|
|setting.formNotice|Code.gs 09a346091fe67d55|setting.formNotice|各フォームの「設定 → 回答 → メールアドレスを収集する」が「確認済み」になっていることを確認してください。収集方式の自動判定はできません。|—|各フォームの「設定 → 回答 → メールアドレスを収集する」が「確認済み」になっていることを確認してください。収集方式の自動判定はできません。|Check Settings → Responses → Collect email addresses in each form. It must be set to Verified. Turret can’t detect this method.|—|未|未|未監査|
|setting.staleConfig|Code.gs f91a8a5ae8abca88|setting.staleConfig|画面を開いた後に設定が変更されました。再読込して確認してください。|—|画面を開いた後に設定が変更されました。再読込して確認してください。|Settings changed. Refresh and check again.|—|未|未|未監査|
|setting.staleRows|Code.gs f4eb33a893eae591|setting.staleRows|確認対象のデータが変更されました。再読込して件数と内容を確認してください。|—|確認対象のデータが変更されました。再読込して件数と内容を確認してください。|The selected data changed. Refresh and check the count and content.|—|未|未|未監査|
|setting.classesUpdated|Code.gs 0b96bdb6df41d988|setting.classesUpdated|クラス一覧を更新しました。シートで同期対象に1を入力してください。|—|クラス一覧を更新しました。シートで同期対象に1を入力してください。|Classes updated. Enter 1 in the sync column for each class to include.|—|未|未|未監査|
|setting.classesSorted|Code.gs cfc4cbf95715256f|setting.classesSorted|クラス一覧を整列しました。|—|クラス一覧を整列しました。|Classes sorted.|—|未|未|未監査|
|setting.studentsSorted|Code.gs 08d54e508c99bca9|setting.studentsSorted|生徒一覧を整列しました。転退学者は除外(1)に1を入力すると再取得後も除外します。|—|生徒一覧を整列しました。転退学者は除外(1)に1を入力すると再取得後も除外します。|Students sorted. Enter 1 in the exclusion column to keep students excluded after refresh.|—|未|未|未監査|
|setting.prepared|Code.gs 41501a2d36e25c21|setting.prepared|送信データの準備が終了しました。送信シートとエラーを確認してください。|—|送信データの準備が終了しました。送信シートとエラーを確認してください。|Preparation complete. Check the feedback sheet and errors. No feedback was posted.|—|未|未|未監査|
|setting.dataCleared|Code.gs 25abff191d91931c|setting.dataCleared|「{name}」のデータ行をクリアしました。|name|「{name}」のデータ行をクリアしました。|Cleared the data rows in “{name}”.|—|未|未|未監査|
|setting.mappingUpdated|Code.gs 432e9821385d1fd4|setting.mappingUpdated|対応表を更新しました（{count}件）。既存の割り当てとメモは保持しています。|count|対応表を更新しました（{count}件）。既存の割り当てとメモは保持しています。|Mappings updated: {count}. Existing assignments and notes are kept.|—|未|未|未監査|
|setting.emptyClasses|Code.gs c10f14abbb412b23|setting.emptyClasses|クラス一覧が空です。既存の生徒一覧は保持しています。|—|クラス一覧が空です。既存の生徒一覧は保持しています。|No classes. Existing students are kept.|—|未|未|未監査|
|setting.noSync|Code.gs 709a3976978f37d3|setting.noSync|同期対象クラスがありません。クラス一覧の同期対象に1を入力してください。既存の生徒一覧は保持しています。|—|同期対象クラスがありません。クラス一覧の同期対象に1を入力してください。既存の生徒一覧は保持しています。|No classes selected. Enter 1 in the sync column. Existing students are kept.|—|未|未|未監査|
|setting.rosterUpdated|Code.gs 8347569c4991cad4|setting.rosterUpdated|生徒一覧を更新しました（対象{included}名、除外{excluded}名）。|excluded, included|生徒一覧を更新しました（対象{included}名、除外{excluded}名）。|Roster updated. Included: {included}. Excluded: {excluded}.|—|未|未|未監査|
|setting.deliverySummary|Code.gs 3673bfec0b88a2c3|setting.deliverySummary|投稿済み {posted}、エラー {errors}、要確認 {review}、残り {remaining}。管理で記録を確認してください。|errors, posted, remaining, review|投稿済み {posted}、エラー {errors}、要確認 {review}、残り {remaining}。管理で記録を確認してください。|Posted: {posted}. Errors: {errors}. Review: {review}. Remaining: {remaining}. Check the records in Manage.|—|未|未|未監査|
|setting.repairSummary|Code.gs 8bdb12ccd1ba46d2|setting.repairSummary|照合結果　修復 {fixed} 件、保留 {review} 件。|fixed, review|照合結果　修復 {fixed} 件、保留 {review} 件。|Records repaired: {fixed}. Pending: {review}. Nothing posted.|—|未|未|未監査|
|setting.marked|Code.gs d824749a5284efb7|setting.marked|送信済みに修正しました。再送はしていません。|—|送信済みに修正しました。再送はしていません。|Marked as posted. Nothing was resent.|—|未|未|未監査|
|setting.postedOne|Code.gs 53205a73b8c97d64|setting.postedOne|対象の1件を再送しました。|—|対象の1件を再送しました。|Resent this post only.|—|未|未|未監査|
|setting.checkAgain|Code.gs e28b3dd4474795e2|setting.checkAgain|再送結果を確認してください。|—|再送結果を確認してください。|Check Classroom and the posting record before continuing.|—|未|未|未監査|
|setting.timerFailed|Code.gs 26c58886527bb2ab|setting.timerFailed|タイマーの状態を確認できません。|—|タイマーの状態を確認できません。|Couldn’t check timer status.|—|未|未|未監査|
|setting.intakeFailed|Code.gs f6c1b23e47cab097|setting.intakeFailed|受付の状態を確認できません。フォームの受付とタイマーを確認してください。|—|受付の状態を確認できません。フォームの受付とタイマーを確認してください。|Check form availability and timer status.|—|未|未|未監査|
|setting.formMissing|Code.gs 0cabcbbf6ff57962|setting.formMissing|作成済みフォームが見つかりません。少し待って再度照合してください。前回の実行が終了し、保存先にもない場合だけ「このフォームだけ再作成」を選んでください。|—|作成済みフォームが見つかりません。少し待って再度照合してください。前回の実行が終了し、保存先にもない場合だけ「このフォームだけ再作成」を選んでください。|Wait and check again. Choose Recreate this form only after confirming that the previous run has ended and there is no form in the destination folder.|—|未|未|未監査|
|setting.formStopped|Code.gs 25383b26dc25e9d6|setting.formStopped|フォームの処理が途中です。状態を再取得し、対象のフォームと回答タブを確認してください。|—|フォームの処理が途中です。状態を再取得し、対象のフォームと回答タブを確認してください。|Form setup incomplete. Refresh status and check the form and response tab.|—|未|未|未監査|
|setting.checkHeaders|Code.gs 2a5fc2a28972095c|setting.checkHeaders|列名を取得できない回答先があります。接続、対象タブ、権限を確認してください。|—|列名を取得できない回答先があります。接続、対象タブ、権限を確認してください。|Some column names could not be loaded. Check response connections, tab names and permissions.|—|未|未|未監査|
|setting.verifyCopy|Code.gs 2539ce52f527b670|setting.verifyCopy|複製先を確認してください。新しい回答、名簿、残ったタブを確認するまで再実行しないでください。|—|複製先を確認してください。新しい回答、名簿、残ったタブを確認するまで再実行しないでください。|Check the copy. Review new responses, rosters and remaining tabs before retrying.|—|未|未|未監査|
|setting.formName|Code.gs 1a5c5432e5781329|setting.formName|フォーム名|—|フォーム名|Form name|—|未|未|未監査|
|setting.materialName|Code.gs 5e96f1ce19197ada|setting.materialName|資料タイトル|—|資料タイトル|Material title|—|未|未|未監査|
|setting.materialText|Code.gs 412caf60aebcdbdc|setting.materialText|資料の本文|—|資料の本文|Material text|—|未|未|未監査|
|setting.topicLabel|Code.gs 2c3e41debccd9fa7|setting.topicLabel|トピック|—|トピック|Topic|—|未|未|未監査|
|setting.shortLabel|Code.gs 7b58b1aaf597a0d2|setting.shortLabel|クラスの表記|—|クラスの表記|Class label|—|未|未|未監査|
|setting.domains|Code.gs 6d8fdce8c6e385be|setting.domains|回答許可ドメイン|—|回答許可ドメイン|Allowed domains|—|未|未|未監査|
|setting.emails|Code.gs 9c998a36f37612dc|setting.emails|回答許可メール|—|回答許可メール|Allowed email addresses|—|未|未|未監査|
|setting.remoteTitle|Code.gs a5857ef14c214b94|setting.remoteTitle|Classroom の資料タイトル|—|Classroom の資料タイトル|Classroom title|—|未|未|未監査|
|setting.remoteBody|Code.gs 68e4631f84dfb215|setting.remoteBody|Classroom の資料本文|—|Classroom の資料本文|Classroom text|—|未|未|未監査|
|setting.empty|Code.gs 074e987178e5acdf|setting.empty|（空欄）|—|（空欄）|(blank)|—|未|未|未監査|
|setting.checkColumns|Code.gs f3f8d4fca40a100a|setting.checkColumns|列の設定と実際の見出しを照合し、重複や不足がないか確認してください。|—|列の設定と実際の見出しを照合し、重複や不足がないか確認してください。|Compare column settings with the actual headers. Check for missing or duplicate columns.|—|未|未|未監査|
|setting.ownerCheck|Code.gs 27ecb3021ec79aa5|setting.ownerCheck|自動実行を設定したアカウントでトリガーと稼働状況を確認してください。|—|自動実行を設定したアカウントでトリガーと稼働状況を確認してください。|Check triggers and automation status using the account that set up automation.|—|未|未|未監査|
|setting.reviewBlocked|Code.gs 57d1ed17d0a1de7c|setting.reviewBlocked|再送せず、管理で宛先、投稿、記録を照合してください。|—|再送せず、管理で宛先、投稿、記録を照合してください。|Don’t resend. Check recipients, posts and records in Manage.|—|未|未|未監査|
|setting.importFailed|Code.gs f2f467d7cf49d1a5|setting.importFailed|設定ファイルの種類と内容を確認し、状態を更新してください。|—|設定ファイルの種類と内容を確認し、状態を更新してください。|Check the file type and contents, then refresh status.|—|未|未|未監査|
|setting.checkWindow|Code.gs 115c38b43eed2994|setting.checkWindow|公開予定と受付時間を日本時間で確認してください。|—|公開予定と受付時間を日本時間で確認してください。|Check publication and form availability times in JST.|—|未|未|未監査|
|setting.opened|Code.gs 267ff6ab2c93a438|setting.opened|「{label}」を開きました。シートを編集後、管理画面で再読込してください。|label|「{label}」を開きました。シートを編集後、管理画面で再読込してください。|Opened “{label}”. Select Refresh status after editing.|—|未|未|未監査|
|setting.example.studentName|Code.gs 4a8a60d33f49c5e5|setting.example.studentName|生徒の名前|—|生徒の名前|Student name|—|未|未|未監査|
|setting.example.studentLookup|Code.gs 972a1326519ee29d|setting.example.studentLookup|生徒一覧の名前|—|生徒一覧の名前|Student name from the roster|—|未|未|未監査|
|setting.example.exampleName|Code.gs a4cf90a2c2cd18a1|setting.example.exampleName|山田 太郎（例）|—|山田 太郎（例）|Alex Sample|—|未|未|未監査|
|setting.example.className|Code.gs 32ceeece29b10142|setting.example.className|クラス名|—|クラス名|Class name|—|未|未|未監査|
|setting.example.destination|Code.gs 3512354a425fc2a6|setting.example.destination|送信先のクラス|—|送信先のクラス|Destination class|—|未|未|未監査|
|setting.example.sampleClass|Code.gs 785f478c4dc95b6b|setting.example.sampleClass|サンプル授業|—|サンプル授業|Sample class|—|未|未|未監査|
|setting.example.course|Code.gs db763a5440bc285c|setting.example.course|ClassroomのコースID|—|ClassroomのコースID|Classroom course ID|—|未|未|未監査|
|setting.example.id|Code.gs e413a8e430f4828d|setting.example.id|クラス一覧のコースID|—|クラス一覧のコースID|Course ID from the class list|—|未|未|未監査|
|setting.example.number|Code.gs ceb66fc2235611da|setting.example.number|送信データの番号|—|送信データの番号|Post number|—|未|未|未監査|
|setting.example.sourceNumber|Code.gs 83cd4d7066e7c9d3|setting.example.sourceNumber|送信シートのNo|—|送信シートのNo|Feedback row number|—|未|未|未監査|
|setting.example.missingConversion|Code.gs 468892697abdef5d|setting.example.missingConversion|（変換先未設定）|—|（変換先未設定）|(No conversion)|—|未|未|未監査|
|setting.example.column|Code.gs 25be88326cff957a|setting.example.column|フォームの「{column}」列|column|フォームの「{column}」列|Form column “{column}”|—|未|未|未監査|
|setting.example.value|Code.gs a2584ab8ba84b818|setting.example.value|「{column}」の回答例|column|「{column}」の回答例|Sample answer for “{column}”|—|未|未|未監査|
|setting.formUpdate.added|Code.gs d027a58ff2ed8186|setting.formUpdate.added|追加: |—|追加: |Add: |—|未|未|未監査|
|setting.formUpdate.changed|Code.gs 374c56b23c56da5e|setting.formUpdate.changed|変更: |—|変更: |Change: |—|未|未|未監査|
|setting.formUpdate.removed|Code.gs f02520180654f82f|setting.formUpdate.removed|削除: |—|削除: |Remove: |—|未|未|未監査|
|setting.formUpdate.intro|Code.gs b57656f3e464775e|setting.formUpdate.intro|説明・セクション|—|説明・セクション|Description or section|—|未|未|未監査|
|setting.formUpdate.description|Code.gs 82fa72aa44b76340|setting.formUpdate.description|フォームの説明文を変更|—|フォームの説明文を変更|Change the form description|—|未|未|未監査|
|setting.formUpdate.skip|Code.gs d099a5b68c42f827|setting.formUpdate.skip|回答の検証ルール・質問内の画像・選択肢の画像・シャッフル設定は同期対象外です。既存の設定は保持します。追加した質問では必要に応じて各フォームで設定してください。|—|回答の検証ルール・質問内の画像・選択肢の画像・シャッフル設定は同期対象外です。既存の設定は保持します。追加した質問では必要に応じて各フォームで設定してください。|Validation, question images, option images and shuffling are not synced. Existing settings stay in place. Configure new questions in each form as needed.|—|未|未|未監査|
|setting.formUpdate.doNotEdit|Code.gs 01a54a7405c242a2|setting.formUpdate.doNotEdit|更新中はひな形・配付先フォーム・回答シートを手動編集しないでください。|—|更新中はひな形・配付先フォーム・回答シートを手動編集しないでください。|Don’t edit the template, class forms or response sheets during the update.|—|未|未|未監査|
|setting.historyMissing|Code.gs 4d0a3dc8b430cea1|setting.historyMissing| エラー記録を確認できませんでした。管理 → メンテナンスで確認してください。|—| エラー記録を確認できませんでした。管理 → メンテナンスで確認してください。| Check error history in Manage → Maintenance.|—|未|未|未監査|
|setting.runErrors|Code.gs bf0d982db91ff251|setting.runErrors| 新しいエラー記録が{count}件あります。管理 → メンテナンスで確認してください。|count| 新しいエラー記録が{count}件あります。管理 → メンテナンスで確認してください。| New errors: {count}. Check Manage → Maintenance.|—|未|未|未監査|
|setting.runCounts|Code.gs 6160cbc3b6dc9348|setting.runCounts|完了 {done}、保留 {held}、残り {left}。|done, held, left|完了 {done}、保留 {held}、残り {left}。|Complete: {done}. Pending: {held}. Remaining: {left}.|—|未|未|未監査|
|setting.columnsPurpose|Code.gs 2d9789d6edbe4287|setting.columnsPurpose|ここでは返却するメッセージに使う列を選びます。採点画面で表示・入力する列は「採点画面」で設定します。|—|ここでは返却するメッセージに使う列を選びます。採点画面で表示・入力する列は「採点画面」で設定します。|Choose columns for feedback messages here. Choose which columns to display and edit in Grading.|—|未|未|未監査|
|setting.savedData|Code.gs 68ed6b760950cfaa|setting.savedData|設定を保存しました。既存データは保持しています。|—|設定を保存しました。既存データは保持しています。|Settings saved. Existing data kept.|—|未|未|未監査|
|setting.jsonSaved|Code.gs 05c4502e794d622a|setting.jsonSaved|設定を適用しました。各画面で確認してください。自動実行は開始していません。|—|設定を適用しました。各画面で確認してください。自動実行は開始していません。|Settings applied. Review each screen. Automation hasn’t been started.|—|未|未|未監査|
|setting.repairTimer|Code.gs 70fbaa3b1bb7ffc7|setting.repairTimer|タイマーが正常に動いていません。設定したアカウントで「タイマーを修復」を押してください。|—|タイマーが正常に動いていません。設定したアカウントで「タイマーを修復」を押してください。|Timer unavailable. Use the owner account and choose Repair timer.|—|未|未|未監査|
|setting.intakeConnection|Code.gs 95438980375e0017|setting.intakeConnection|接続失敗。フォームの権限と受付状況を確認してください。|—|接続失敗。フォームの権限と受付状況を確認してください。|Connection failed. Check form access and availability.|—|未|未|未監査|
|setting.folderCheck|Code.gs 5dbf838642a9f26c|setting.folderCheck|保存先フォルダを確認してください|—|保存先フォルダを確認してください|Check the destination folder.|—|未|未|未監査|
|setting.waitingForTab|Code.gs c30059f065fe0697|setting.waitingForTab|回答タブの生成待ちです。「準備を続ける」で再確認してください。|—|回答タブの生成待ちです。「準備を続ける」で再確認してください。|Waiting for the response tab. Choose Continue setup to check again.|—|未|未|未監査|
|setting.classCount#one|Code.gs 2101a2bb494ae761|setting.classCount|{count}クラス|count|{count}クラス|{count} class|—|未|未|未監査|
|setting.classCount#other|Code.gs db08312964055ce7|setting.classCount|{count}クラス|count|{count}クラス|{count} classes|—|未|未|未監査|
|setting.rowCount#one|Code.gs 1d498ef8bde426b4|setting.rowCount|{count} 行|count|{count} 行|{count} row|—|未|未|未監査|
|setting.rowCount#other|Code.gs 8b59f157e3a48623|setting.rowCount|{count} 行|count|{count} 行|{count} rows|—|未|未|未監査|
|setting.selectedClasses#one|Code.gs 339a13a12cc0aaf1|setting.selectedClasses|{count}クラスを選択中|count|{count}クラスを選択中|{count} class selected|—|未|未|未監査|
|setting.selectedClasses#other|Code.gs 507cbde0dd3ccfb8|setting.selectedClasses|{count}クラスを選択中|count|{count}クラスを選択中|{count} classes selected|—|未|未|未監査|
|setting.truncated|Code.gs 2020bb82e50b05db|setting.truncated|（表示を省略）|—|（表示を省略）|(Preview truncated)|—|未|未|未監査|
|setting.missingColumn|Code.gs 96c4a979576e5ef6|setting.missingColumn|で不足しています。質問名を選び直すか、追加列なら「新規作成」を選んでください。|—|で不足しています。質問名を選び直すか、追加列なら「新規作成」を選んでください。| missing this column. Choose the question again, or select Create new for an added column.|—|未|未|未監査|
|setting.migrationRemaining|Code.gs 6fb4cf899ac0a34f|setting.migrationRemaining| · 未移行|—| · 未移行| · Still to migrate: |—|未|未|未監査|
|setting.postRemaining|Code.gs d85d61b42ce65ea8|setting.postRemaining| · 未送信|—| · 未送信| · Not posted: |—|未|未|未監査|
|setting.reviewRecord|Code.gs 7912bb11245ad51e|setting.reviewRecord|Classroom で宛先と本文を確認します。投稿がある場合だけ記録を修正します。今は「保留にする」で閉じ、後で「管理 → 投稿を確認」から再開できます。|—|Classroom で宛先と本文を確認します。投稿がある場合だけ記録を修正します。今は「保留にする」で閉じ、後で「管理 → 投稿を確認」から再開できます。|Check the recipient and text in Classroom. Only correct the record if the post exists. Choose Decide later to close. Resume in Manage → Check post.|—|未|未|未監査|
|setting.addMissing|Code.gs ddc1acd6330a5df0|setting.addMissing|の不足分を追加します。|—|の不足分を追加します。|, only missing columns will be added. |—|未|未|未監査|
|setting.recheckBeforePosting|Code.gs 540e0ed65b3139c0|setting.recheckBeforePosting|未送信の件数は候補です。投稿直前に照合し、宛先の変更や記録の不整合がある行は送信しません。|—|未送信の件数は候補です。投稿直前に照合し、宛先の変更や記録の不整合がある行は送信しません。|The unposted count is an estimate. Turret checks again before posting and skips changed recipients and conflicting records.|—|未|未|未監査|

## Code.gs の移行候補（457件）

|ID|出典|利用場面|原文|変数|日本語修正|英語案|監査版|Neon|Opus|採否|
|---|---|---|---|---|---|---|---|---|---|---|
|b817d074c10dd1fa|Code.gs:9|文字列|設定(編集不可)|—|—|—|—|未|未|未翻訳|
|4ca8bf43e60945fc|Code.gs:10|文字列|設定シート|—|—|—|—|未|未|未翻訳|
|b9764eae5742f899|Code.gs:12|文字列|送信シート|—|—|—|—|未|未|未翻訳|
|3990602661100d3b|Code.gs:13|文字列|生徒一覧|—|—|—|—|未|未|未翻訳|
|86548aed866cdb9c|Code.gs:15,16,1405,1984,1986,2012,2012,2110,2209,3512,3640,3734,3881,3937,4124,4174,4248|文字列|メールアドレス|—|—|—|—|未|未|未翻訳|
|3f0552145d176458|Code.gs:15,16,1992,2011,2011,2210,2918,3513,3640,3735,3881,3966,4125,4175|文字列|名前|—|—|—|—|未|未|未翻訳|
|fc486ce7319b096e|Code.gs:15,16,19,1992,2007,2007,2009,2009,2919,3189,3195,3208,3640,3736,3966|文字列|クラス名|—|—|—|—|未|未|未翻訳|
|92dc5317b45c9209|Code.gs:15,16,1405,1984,1986,2007,2007,2009,2009,2111,2920,3640,3737,3881,3937,4126,4176|文字列|コースID|—|—|—|—|未|未|未翻訳|
|9eae9c5d7f4abcd0|Code.gs:16,1993,2008,2008|文字列|出席番号（任意）|—|—|—|—|未|未|未翻訳|
|f3ba72963a349cea|Code.gs:17,1988,2010,2010,2846|文字列|除外(1)|—|—|—|—|未|未|未翻訳|
|12889388c9c2ecac|Code.gs:19,2062,2105,3189,3195,3201,3511,3730,3881,3936,4089,4121|文字列|元SS_ID|—|—|—|—|未|未|未翻訳|
|a0904968071741f0|Code.gs:19|文字列|元スプシ名|—|—|—|—|未|未|未翻訳|
|de1953c42f33979d|Code.gs:19,2062,2105,3189,3195,3202,3511,3731,3881,3936,3964,3966,4089,4122|文字列|元シート名|—|—|—|—|未|未|未翻訳|
|3a8482a602a358ad|Code.gs:19,3189,3195,3210|文字列|メモ|—|—|—|—|未|未|未翻訳|
|0abc09b0920e1bac|Code.gs:20|文字列|管理|—|—|—|—|未|未|未翻訳|
|95dd3ebdae88482f|Code.gs:221|エラー managementIndex_|管理列が重複しています。|—|—|—|—|未|未|未翻訳|
|7972baa63efb01bd|Code.gs:290|エラー scoringSnapshot_|回答シートが変更されました。読み直してください。|—|—|—|—|未|未|未翻訳|
|71244b613bcea566|Code.gs:307|エラー managedResponseTabs_|回答タブの管理登録が重複しています。フォームの登録を確認してください。|—|—|—|—|未|未|未翻訳|
|3194dfddd120734c|Code.gs:321|エラー isReturnSheet_|登録された回答タブとシートIDが違います。|name|—|—|—|未|未|未翻訳|
|bff1390bc5b393fc|Code.gs:351|文字列 getScoringTargets_|返却対象の登録または接頭辞が一致していません。管理画面で確認してください。|—|—|—|—|未|未|未翻訳|
|41b09172652c3614|Code.gs:363|エラー resolveScoringTarget_|採点対象の回答シートを選択してください。|—|—|—|—|未|未|未翻訳|
|dcbda4737f1af872|Code.gs:365|エラー resolveScoringTarget_|登録された採点対象ではありません。対象一覧を読み直してください。|—|—|—|—|未|未|未翻訳|
|372f9c7f3c8e33cf|Code.gs:368|エラー resolveScoringTarget_|採点対象が変更されました。一覧を読み直してください。|—|—|—|—|未|未|未翻訳|
|576db7a532ae0389|Code.gs:384|エラー scoringRefreshNames|名前補完はturretで管理しているフォームの回答シートで利用できます。|—|—|—|—|未|未|未翻訳|
|b4b54689383c1267|Code.gs:386|エラー scoringRefreshNames|フォーム・列・設定の更新を完了してから名前を補完してください。|—|—|—|—|未|未|未翻訳|
|ea1e88cfba92f46c|Code.gs:475|文字列 scoringCheckEdit_|元回答を特定できません。下書きと回答を確認してください。|—|—|—|—|未|未|未翻訳|
|04a44d0563f080df|Code.gs:477|文字列 scoringCheckEdit_|回答が変更されました。元回答と下書きを確認してください。|—|—|—|—|未|未|未翻訳|
|8660f3da12a91027|Code.gs:491|文字列 scoringCheckEdit_|採点が変更されました。最新の点数・講評と下書きを確認してください。|—|—|—|—|未|未|未翻訳|
|6850abc33e730083|Code.gs:497|エラー scoringSaveRows|保存する行は100件以内で指定してください。|—|—|—|—|未|未|未翻訳|
|59f5321b77fdd9ee|Code.gs:505|エラー scoringSaveRows|採点テンプレが変更されました。選択し直して設定を保存してください。|—|—|—|—|未|未|未翻訳|
|36634e1789fd1601|Code.gs:520|エラー scoringSaveRows|採点の列設定が変更されました。元の列設定に戻して保存するか、下書きの内容と保存先を確認してください。|—|—|—|—|未|未|未翻訳|
|6214aac769b89f22|Code.gs:522|エラー scoringSaveRows|保存する回答行が不正です。|—|—|—|—|未|未|未翻訳|
|e3d089716032f3a6|Code.gs:524|エラー scoringSaveRows|採点テンプレが変更されました。選択と設定を確認してください。|—|—|—|—|未|未|未翻訳|
|4d75cea87461047e|Code.gs:688|エラー scoringImportTemplatePack|同名のテンプレートがあります:|name|—|—|—|未|未|未翻訳|
|7dc0c2a8b8232230|Code.gs:712|エラー scoringTemplateOldFormatError_|採点テンプレは旧形式、またはヘッダ構成が異なります。元のシートと設定JSONをバックアップした後、採点テンプレシートを別名で保管し、新しい13列の表を作り直してください。旧パックはバージョン2の形式で作り直してください。自動変換は行いません。|—|—|—|—|未|未|未翻訳|
|3eca8beca40df8c4|Code.gs:715|エラー scoringAssertTemplatePackV2_|採点テンプレパックはバージョン2を指定してください。旧形式は取り込めません。元のJSONをバックアップし、入力制限と出力別表示を含むバージョン2で作り直してください。|—|—|—|—|未|未|未翻訳|
|d70c7be58389deee|Code.gs:716|エラー scoringAssertTemplatePackV2_|採点テンプレートを配列で指定してください。|—|—|—|—|未|未|未翻訳|
|f535c6e442988bbf|Code.gs:718|エラー scoringAssertTemplatePackV2_|バージョン2の各テンプレートには枠1〜5の入力制限を含めてください。|—|—|—|—|未|未|未翻訳|
|6c75ea74679ed3a7|Code.gs:719|エラー scoringAssertTemplatePackV2_|バージョン2の各ルールには出力1〜3の表示設定を含めてください。|—|—|—|—|未|未|未翻訳|
|4c237176ce4fff00|Code.gs:726|エラー scoringParseCondition_|条件は数値、&gt;1、&gt;=2、&lt;3、&lt;=2 の形式で入力してください:|text|—|—|—|未|未|未翻訳|
|f1e3b2e3eaa8eaac|Code.gs:737|文字列 scoringTemplateText_|合計|—|—|—|—|未|未|未翻訳|
|9b7993222208cccf|Code.gs:745|文字列 scoringTemplateFlag_|は 1（はい）または 0（いいえ）で入力してください。|label|—|—|—|未|未|未翻訳|
|c0b72707c489c38f|Code.gs:749|文字列 scoringNormalizeScorePolicy_|: 枠1〜5の入力制限を5件で指定してください。|name|—|—|—|未|未|未翻訳|
|98e9107e83e3e660|Code.gs:751|文字列 scoringNormalizeScorePolicy_|: 枠|name|—|—|—|未|未|未翻訳|
|0fadbee5414665a8|Code.gs:751|文字列 scoringNormalizeScorePolicy_|の入力制限|—|—|—|—|未|未|未翻訳|
|0f4839e58509341d|Code.gs:752|文字列 scoringNormalizeScorePolicy_|は任意の数値または数値一覧で指定してください。|label|—|—|—|未|未|未翻訳|
|5942fca9b162ee72|Code.gs:754|文字列 scoringNormalizeScorePolicy_|の点数は1〜20種類で指定してください。|label|—|—|—|未|未|未翻訳|
|8f3170c7cb79cd8c|Code.gs:755|文字列 scoringNormalizeScorePolicy_|には有限の数値を指定してください。|label|—|—|—|未|未|未翻訳|
|68adb49fc6cfd29b|Code.gs:756|文字列 scoringNormalizeScorePolicy_|の点数が重複しています。|label|—|—|—|未|未|未翻訳|
|434418ba1d008a8f|Code.gs:761|エラー scoringNormalizeTemplates_|テンプレートは100件以内で指定してください。|—|—|—|—|未|未|未翻訳|
|c799605dc8c296cf|Code.gs:764|エラー scoringNormalizeTemplates_|テンプレート名が空欄です。|—|—|—|—|未|未|未翻訳|
|8f47cc73d27029d0|Code.gs:767|エラー scoringNormalizeTemplates_|テンプレート名が重複、または長すぎます:|name|—|—|—|未|未|未翻訳|
|c6e77a74dac5db7d|Code.gs:770|文字列 scoringNormalizeTemplates_|: ルールは500行以内で指定してください。|name|—|—|—|未|未|未翻訳|
|2c9e9cafb74211d5|Code.gs:771|エラー scoringNormalizeTemplates_|表全体のルールは2000行以内で指定してください。|—|—|—|—|未|未|未翻訳|
|7fc5f122aaab2800|Code.gs:773|文字列 scoringNormalizeTemplates_|: ルール|name|—|—|—|未|未|未翻訳|
|5f09903dd162b6c4|Code.gs:773|文字列 scoringNormalizeTemplates_|は枠5列・出力3列で指定してください。|—|—|—|—|未|未|未翻訳|
|51abd04c1d460120|Code.gs:775|エラー scoringNormalizeTemplates_|条件は100文字以内で入力してください。|—|—|—|—|未|未|未翻訳|
|00eebb06cf912416|Code.gs:776|エラー scoringNormalizeTemplates_|出力は10000文字以内で入力してください。|—|—|—|—|未|未|未翻訳|
|2f568983eb046bd4|Code.gs:778|文字列 scoringNormalizeTemplates_|: 出力1〜3の表示設定を3件で指定してください。|name|—|—|—|未|未|未翻訳|
|ebfc862ca343c91d|Code.gs:779,1021,1052|文字列 scoringNormalizeTemplates_|出力|—|—|—|—|未|未|未翻訳|
|9d9fe5f764d36519|Code.gs:779|文字列 scoringNormalizeTemplates_|を表示|—|—|—|—|未|未|未翻訳|
|23a4456b61cbe76b|Code.gs:779|文字列 scoringNormalizeTemplates_|使用する|—|—|—|—|未|未|未翻訳|
|59fc7213a2191691|Code.gs:796|エラー scoringReadTemplatePolicies_|採点テンプレの入力制限を読み取れません。設定JSONと内部設定を確認してください。|—|—|—|—|未|未|未翻訳|
|5d62f24c33eef613|Code.gs:797|エラー scoringReadTemplatePolicies_|採点テンプレの入力制限と名前が一致しません。設定JSONと内部設定を確認してください。|—|—|—|—|未|未|未翻訳|
|a30edec7a677eafb|Code.gs:799|エラー scoringReadTemplatePolicies_|入力制限があるテンプレート「|name|—|—|—|未|未|未翻訳|
|9a1238344b413fc7|Code.gs:799|文字列 scoringReadTemplatePolicies_|」がシートにありません。シートで改名・削除した場合は元の名前に戻し、編集画面で名前変更・削除してください。入力制限を別の名前へ自動で引き継ぐことはできません。|name|—|—|—|未|未|未翻訳|
|9a139244397fd8c7|Code.gs:808|エラー scoringReadTemplateTable_|採点テンプレの保存処理中、または保存からの復旧が未完了です。シートと入力制限を設定JSONから確認し、復旧してから再開してください。|recovery|—|—|—|未|未|未翻訳|
|ef6cb45a8cc55751|Code.gs:814|エラー scoringReadTemplateTable_|採点テンプレ|—|—|—|—|未|未|未翻訳|
|4d2d800e16919569|Code.gs:814|文字列 scoringReadTemplateTable_|行: テンプレート名が空欄です。|—|—|—|—|未|未|未翻訳|
|3fdaa733f46fe84b|Code.gs:846|文字列 scoringTemplatePolicyValues_|: 入力制限は8,000バイト以内にしてください。|name|—|—|—|未|未|未翻訳|
|0bb6588b2c4e1f69|Code.gs:854|エラー scoringTemplatePolicyValues_|内部設定の容量が不足しています。不要なテンプレートや設定をバックアップして整理してください（450,000バイト以内）。|—|—|—|—|未|未|未翻訳|
|fe1871e1c92d99a9|Code.gs:863|エラー scoringReplaceTemplatePolicies_|採点テンプレの入力制限の保存を確認できません。|—|—|—|—|未|未|未翻訳|
|dd16029aa35b048e|Code.gs:873|エラー scoringClearTemplateWriteMarker_|採点テンプレの保存中マーカーを解除できません。|—|—|—|—|未|未|未翻訳|
|589101dac32f8fba|Code.gs:895|エラー scoringRestoreTemplateSnapshot_|採点テンプレートの復元値が一致しません。|—|—|—|—|未|未|未翻訳|
|46fdd3eadacbf808|Code.gs:906|エラー scoringWriteTemplateTable_|シートが変更されています。入力制限も含めて編集内容をコピーしてから再読込してください。|—|—|—|—|未|未|未翻訳|
|6e4b8ac436fdffe7|Code.gs:913,920|エラー scoringWriteTemplateTable_|シートが変更されています。編集内容をコピーしてから再読込してください。|—|—|—|—|未|未|未翻訳|
|1e2e735ecdd70648|Code.gs:917|文字列 scoringWriteTemplateTable_|保存処理中です。完了しない場合はシートと入力制限をバックアップから確認してください。|—|—|—|—|未|未|未翻訳|
|983f468680d57733|Code.gs:919|エラー scoringWriteTemplateTable_|採点テンプレの保存中マーカーを確認できません。|—|—|—|—|未|未|未翻訳|
|0cf685aa72077826|Code.gs:930|エラー scoringWriteTemplateTable_|採点テンプレの保存結果が一致しません。|—|—|—|—|未|未|未翻訳|
|a9bdb78393f08f92|Code.gs:938|エラー scoringWriteTemplateTable_|採点テンプレの保存に失敗し、復旧も完了していません。シートと入力制限をバックアップから確認してください。|detail|—|—|—|未|未|未翻訳|
|d43cc9c7b2eae309|Code.gs:988,992,993,1002,1003,1020|文字列 scoringValidateTemplateTable_|ルール|—|—|—|—|未|未|未翻訳|
|668876f48b638846|Code.gs:988,1053|文字列 scoringValidateTemplateTable_|枠|—|—|—|—|未|未|未翻訳|
|41b92075ae91951d|Code.gs:992|文字列 scoringValidateTemplateTable_|は設定した点数では成立しません。|—|—|—|—|未|未|未翻訳|
|e540d3345bdb150f|Code.gs:993|文字列 scoringValidateTemplateTable_|には出力がありません。|—|—|—|—|未|未|未翻訳|
|505bdd4c6fa8b7fa|Code.gs:1002|文字列 scoringValidateTemplateTable_|と|—|—|—|—|未|未|未翻訳|
|d81a9b2db3b96ee6|Code.gs:1002,1003,1020|文字列 scoringValidateTemplateTable_|の出力|—|—|—|—|未|未|未翻訳|
|27404e8f793ffb19|Code.gs:1002|文字列 scoringValidateTemplateTable_|が重複します。上の行を優先します。|—|—|—|—|未|未|未翻訳|
|6af012767b7ce6ed|Code.gs:1003|文字列 scoringValidateTemplateTable_|は上のルール|—|—|—|—|未|未|未翻訳|
|06f7560ed5e6c529|Code.gs:1003|文字列 scoringValidateTemplateTable_|に覆われ、一度も使われません。|—|—|—|—|未|未|未翻訳|
|883e22a2196cd93d|Code.gs:1006|文字列 scoringValidateTemplateTable_|重複の表示は最初の200件です（全|overlapCount|—|—|—|未|未|未翻訳|
|a5809a54f81301a5|Code.gs:1006|文字列 scoringValidateTemplateTable_|件）。|overlapCount|—|—|—|未|未|未翻訳|
|03c018a072525250|Code.gs:1007|文字列 scoringValidateTemplateTable_|任意の数値を使う枠があるため、書式・条件区間の重複・単一の上位行による被覆のみを確認しました。条件漏れや複数行による被覆の網羅性は保証しません。|—|—|—|—|未|未|未翻訳|
|73265a2a96cb8340|Code.gs:1009|文字列 scoringValidateTemplateTable_|組合せが多いため、条件漏れと到達不能の全件検査を省略しました。点数の種類かルール数を減らしてください。|—|—|—|—|未|未|未翻訳|
|3cb209c7b1d696fd|Code.gs:1020|文字列 scoringValidateTemplateTable_|は上のルールに覆われ、一度も使われません。|—|—|—|—|未|未|未翻訳|
|b60231a879daa513|Code.gs:1021|文字列 scoringValidateTemplateTable_|に当てはまるルールがない点数の組合せがあります。|—|—|—|—|未|未|未翻訳|
|dd17e3582be9d6ed|Code.gs:1028,1029|エラー scoringValidateScores_|枠|—|—|—|—|未|未|未翻訳|
|79dad288c3c53553|Code.gs:1028|文字列 scoringValidateScores_|には有限の数値を入力してください。|—|—|—|—|未|未|未翻訳|
|35615b088b441b3b|Code.gs:1029|文字列 scoringValidateScores_|は設定した点数から選んでください。|—|—|—|—|未|未|未翻訳|
|4fe1cbddd0926b0e|Code.gs:1034|エラー scoringPreviewTemplate|枠1〜5の点数は5要素以内の配列で指定してください。|—|—|—|—|未|未|未翻訳|
|c0cf5baaa840e9db|Code.gs:1048|エラー scoringTableRules_|採点テンプレが見つかりません。|—|—|—|—|未|未|未翻訳|
|4b27e672f235a994|Code.gs:1053|文字列 scoringTableRules_|条件なし|—|—|—|—|未|未|未翻訳|
|fc1d4de6e0dc790f|Code.gs:1059|エラー scoringValidateConfigInput_|採点設定が不正です。|—|—|—|—|未|未|未翻訳|
|2ac1ba8b7d156327|Code.gs:1060|文字列 scoringValidateConfigInput_|は1以上の整数で指定してください。|key|—|—|—|未|未|未翻訳|
|e520da376c645523|Code.gs:1061|エラー scoringValidateConfigInput_|授業日の列はヘッダ名で指定してください。|—|—|—|—|未|未|未翻訳|
|138c1c0e17019740|Code.gs:1063|エラー scoringValidateConfigInput_|列は A、AA のような列記号で指定してください。|—|—|—|—|未|未|未翻訳|
|0c851d1d0350538f|Code.gs:1079|エラー scoringValidateResolvedConfig_|設定したヘッダがありません:|header|—|—|—|未|未|未翻訳|
|e0ccf5e6ce8a0dc9|Code.gs:1079|文字列 scoringValidateResolvedConfig_|。列設定を確認してください。|header|—|—|—|未|未|未翻訳|
|5c01eeb28877843e|Code.gs:1087,1424,1487,1515|文字列 scoringValidateResolvedConfig_|タイムスタンプ|—|—|—|—|未|未|未翻訳|
|438e49c83134a4d8|Code.gs:1092|エラー scoringValidateResolvedConfig_|採点列がシートの範囲外です:|col|—|—|—|未|未|未翻訳|
|5955397b1ccc520d|Code.gs:1093|エラー scoringValidateResolvedConfig_|回答の識別・送信状態の列へ採点値は保存できません:|headers|—|—|—|未|未|未翻訳|
|0dc4ddb3df124d29|Code.gs:1095|エラー scoringValidateResolvedConfig_|講評の出力列が重複しています。|—|—|—|—|未|未|未翻訳|
|649054512d5c23f6|Code.gs:1096|エラー scoringValidateResolvedConfig_|講評列と採点列が重複しています。|—|—|—|—|未|未|未翻訳|
|70d64b8f5f4a7a7f|Code.gs:1105|文字列 scoringReadRecords_|識別子|—|—|—|—|未|未|未翻訳|
|f9cb9d1f2565ce06|Code.gs:1105|文字列 scoringReadRecords_|内容(JSON)|—|—|—|—|未|未|未翻訳|
|209f91604cc6c651|Code.gs:1105|文字列 scoringReadRecords_|の構成が異なります。記録を確認してください。|name|—|—|—|未|未|未翻訳|
|2a2c8009600f0a41|Code.gs:1107|文字列 scoringReadRecords_|の記録が重複または破損しています。|name|—|—|—|未|未|未翻訳|
|cc040517247d70fb|Code.gs:1108|文字列 scoringReadRecords_|の記録を読み取れません。|name|—|—|—|未|未|未翻訳|
|b78a5ad4dbe9b42c|Code.gs:1109|文字列 scoringReadRecords_|の記録形式が不正です。|name|—|—|—|未|未|未翻訳|
|01973bd79f45c042|Code.gs:1117|エラー scoringParseManagement_|管理列のJSONを読み取れません。既存データを確認してください。|—|—|—|—|未|未|未翻訳|
|ee0686f9dcc5466a|Code.gs:1122|エラー scoringParseManagement_|管理列の記録形式が不正です。既存データを確認してください。|—|—|—|—|未|未|未翻訳|
|cf9ecba5ffe64fb5|Code.gs:1156|エラー scoringManagementLayout_|管理列ヘッダのメモを確認してください。|—|—|—|—|未|未|未翻訳|
|a64fc233c45d1591|Code.gs:1159|エラー scoringManagementLayout_|管理列ヘッダのメモの形式が不正です。|—|—|—|—|未|未|未翻訳|
|0c30c348196c5922|Code.gs:1182|エラー scoringRememberLayout_|管理列の移行前情報を保存確認できません。|—|—|—|—|未|未|未翻訳|
|28ccad8e58947a38|Code.gs:1187|エラー scoringArrangeManagement_|送信状態列を一意に確認できません。管理列は送信状態と分けてください。|—|—|—|—|未|未|未翻訳|
|0a7e1e98ea3459dc|Code.gs:1198|エラー scoringArrangeManagement_|管理列と送信状態の配置を確認できません。再実行してください。|—|—|—|—|未|未|未翻訳|
|37ae633c612a2660|Code.gs:1232|エラー scoringPatchManagement_|管理列の保存を確認できません。再実行してください。|—|—|—|—|未|未|未翻訳|
|e54c776a05e2e498|Code.gs:1253|エラー scoringMigrateLegacyRecords_|旧採点保存記録の回答を特定できません。旧シートを保持します。|—|—|—|—|未|未|未翻訳|
|f96ea5c82bdff227|Code.gs:1256|エラー scoringMigrateLegacyRecords_|旧採点保存記録の移行先を確認できません。旧シートを保持します。|—|—|—|—|未|未|未翻訳|
|e726ce6a646901df|Code.gs:1261|エラー scoringMigrateLegacyRecords_|旧重複判断の移行先を確認できません。旧シートを保持します。|—|—|—|—|未|未|未翻訳|
|2fd3d795e1faea70|Code.gs:1272|エラー scoringMigrateLegacyRecords_|旧重複判断の形式を確認してください。|—|—|—|—|未|未|未翻訳|
|c4373226a52d46bb|Code.gs:1394|エラー scoringBuildReviewIndex_|対応表と登録済みフォームのクラスが一致しません。|sheetName|—|—|—|未|未|未翻訳|
|c0520ce112b9b3fe|Code.gs:1504|エラー scoringGetComparison|重複回答が変更されました。採点画面を読み直してください。|—|—|—|—|未|未|未翻訳|
|13e1ff03a377ae4a|Code.gs:1523|エラー scoringChooseResponses|回答が更新されました。比較画面を読み直してください。|—|—|—|—|未|未|未翻訳|
|fa1017eb4a37f30d|Code.gs:1524|エラー scoringChooseResponses|採用する回答を選択してください。|—|—|—|—|未|未|未翻訳|
|bbd1326072fbebc3|Code.gs:1563|エラー scoringPasteToRuleCell|運用スプレッドシートの式作成サイドバーから実行してください。|—|—|—|—|未|未|未翻訳|
|a61832d58a18b36e|Code.gs:1565|エラー scoringPasteToRuleCell|_rules の条件式または本文のセルを選択してください。|—|—|—|—|未|未|未翻訳|
|81e6f8956f9e0f15|Code.gs:1567|エラー scoringPasteToRuleCell|条件式または本文の列を選択してください。|—|—|—|—|未|未|未翻訳|
|1609b2316ef1c99d|Code.gs:1570|画面 scoringPasteToRuleCell|貼り付けました（1行下へ移動）。|—|—|—|—|未|未|未翻訳|
|bd93db1a9cc66510|Code.gs:1580|エラー getAppSpreadsheet_|運用スプレッドシートが未接続です。Web画面で新規作成するか、スプシのメニューから接続してください。|—|—|—|—|未|未|未翻訳|
|7b04bdb45d24d8df|Code.gs:1591|エラー withAppLock_|別の処理を実行中です。終了してからもう一度実行してください。|—|—|—|—|未|未|未翻訳|
|a96d85f0fbd0ab37|Code.gs:1638|文字列 initializeSheets|シートを作成しました（クラス一覧・生徒一覧・採点テンプレ・対応表・送信シート・エラー・システム管理）|—|—|—|—|未|未|未翻訳|
|f4d2c06f7e6e5aa5|Code.gs:1684|文字列 getSettingsDialogDataUnlocked_|差し込みは {score} です。例: 評価：{score}|score, score|—|—|—|未|未|未翻訳|
|322d1dea7b947479|Code.gs:1685|文字列 getSettingsDialogDataUnlocked_|固定トークンも同じ書き方です。例: {student_name}, {class_name}, {course_id}, {row_no}|class_name, course_id, row_no, student_name|—|—|—|未|未|未翻訳|
|e2db721e27872b21|Code.gs:1686|文字列 getSettingsDialogDataUnlocked_|値だけの行は、値が空なら自動で非表示になります。|—|—|—|—|未|未|未翻訳|
|f32aeb676567746a|Code.gs:1687|文字列 getSettingsDialogDataUnlocked_|括弧や見出しを付けた行も、対応する値が空ならその行は自動で消えます。|—|—|—|—|未|未|未翻訳|
|6460ffa5ebb3bc27|Code.gs:1725|エラー saveSetupSections|保存する設定項目の形式が不正です。|—|—|—|—|未|未|未翻訳|
|5b924b1bdbc3c0bc|Code.gs:1731|エラー saveSetupSections|保存する設定項目の形式が不正です:|section|—|—|—|未|未|未翻訳|
|2913365ad5ac822d|Code.gs:1734|エラー saveSetupSections|この手順では保存できない設定です:|key|—|—|—|未|未|未翻訳|
|7de1ae1befbd5d61|Code.gs:1735|エラー saveSetupSections|送信状態はシステム専用列です。列名は変更できません。|—|—|—|—|未|未|未翻訳|
|f69b5635af475ef3|Code.gs:1736,2199,2214|文字列 saveSetupSections|返信本文|—|—|—|—|未|未|未翻訳|
|af1c237f44d0f74a|Code.gs:1736|エラー saveSetupSections|送信シートの本文列名は固定です。変更できません。|—|—|—|—|未|未|未翻訳|
|441b367f9ef01b03|Code.gs:1750|エラー applyConfigDraft_|画面を開いた後に設定が変更されました。再読込してから保存してください。|—|—|—|—|未|未|未翻訳|
|cc8d693df5e01695|Code.gs:1758|画面 applyConfigDraft_|設定を保存しました。既存データは保持しています。|—|—|—|—|未|未|未翻訳|
|8db98abdf66e5f77|Code.gs:1773|文字列 validateConfigSheetLayouts_|」の既存データと列構成が一致しません。管理画面で必要なデータを退避・クリアしてから保存してください。|—|—|—|—|未|未|未翻訳|
|615a06e24460d2d2|Code.gs:1794|シート collectAvailableSourceHeaders_|フォーム回答スプレッドシートが未設定です。|—|—|—|—|未|未|未翻訳|
|cd1a1d97ac441bb3|Code.gs:1798|シート collectAvailableSourceHeaders_|対象シート名の接頭辞が未設定です。管理画面の「フォームを準備」で回答先を接続してください。|—|—|—|—|未|未|未翻訳|
|37c04d5247aff7f6|Code.gs:1808|シート collectAvailableSourceHeaders_|URLの形式が不正です:|trunc_|—|—|—|未|未|未翻訳|
|3834cea57e5cbf56|Code.gs:1813|シート collectAvailableSourceHeaders_|URLの解析に失敗しました:|trunc_|—|—|—|未|未|未翻訳|
|fde43b7800cf4e0b|Code.gs:1826|シート collectAvailableSourceHeaders_|に対象シートがありません。|—|—|—|—|未|未|未翻訳|
|7804ac550ff62f7f|Code.gs:1828|シート collectAvailableSourceHeaders_|接頭辞「|join|—|—|—|未|未|未翻訳|
|15e8c70ba90fbca3|Code.gs:1828|シート collectAvailableSourceHeaders_|」を確認してください。|—|—|—|—|未|未|未翻訳|
|5e87a7aaa24e93bd|Code.gs:1847|シート collectAvailableSourceHeaders_|のヘッダー取得に失敗しました:|sourceId, trunc_|—|—|—|未|未|未翻訳|
|b5a717f8cf596283|Code.gs:1852|シート collectAvailableSourceHeaders_|対象シートからヘッダー候補を取得できませんでした。|—|—|—|—|未|未|未翻訳|
|1f618c6bc24b4e70|Code.gs:1903|文字列 ensureSheet_|」の見出しが空です。既存データを確認してください。|name|—|—|—|未|未|未翻訳|
|5ef75038cc306eae|Code.gs:1984|エラー readStudentRosterRecords_|生徒一覧に必要な列がありません:|key|—|—|—|未|未|未翻訳|
|5942d90b9ad764af|Code.gs:1987|エラー readStudentRosterRecords_|生徒一覧のメールアドレス・コースIDが空欄です。|—|—|—|—|未|未|未翻訳|
|10d1406036d8b1a2|Code.gs:1989|エラー readStudentRosterRecords_|同じ生徒・クラスの行が重複しています。出席番号が一致する場合も重複行を整理してください:|email|—|—|—|未|未|未翻訳|
|cf22bace14d0159d|Code.gs:1990|エラー readStudentRosterRecords_|生徒一覧の除外(1)は、空欄または1にしてください:|email|—|—|—|未|未|未翻訳|
|48f2af928af8d553|Code.gs:2017|文字列 sortRosterSheet_|クラス一覧|—|—|—|—|未|未|未翻訳|
|026ec8b17f026138|Code.gs:2017|エラー sortRosterSheet_|整列対象が不正です。|—|—|—|—|未|未|未翻訳|
|e6584b18d4401f7f|Code.gs:2020|エラー sortRosterSheet_|一覧を取得してから整列してください。|—|—|—|—|未|未|未翻訳|
|c4a28b88ec7d3d4a|Code.gs:2023,3384|エラー sortRosterSheet_|クラス一覧の構成が一致しません。|—|—|—|—|未|未|未翻訳|
|2522a3f6be6f01f3|Code.gs:2041|エラー sortRosterSheet_|整列の一時列を削除できませんでした。管理画面で一覧の整列を再実行してください。|—|—|—|—|未|未|未翻訳|
|3e7e6855559e1439|Code.gs:2062,2105,3512,3732,3881,3936,3964,4089,4123|文字列 collectResponseKeys_|元行番号|—|—|—|—|未|未|未翻訳|
|f71e0940aaca2a95|Code.gs:2112,2112,2211,3739,3918,3930,4086,4117,4130,4136,4578|文字列 indexSendRowsByResponse_|送信状態|—|—|—|—|未|未|未翻訳|
|b6434aa054a976f0|Code.gs:2130|文字列 reviewReason_|採点の保存を完了してください|—|—|—|—|未|未|未翻訳|
|b461aeca3de9832e|Code.gs:2131|文字列 reviewReason_|重複回答を採点画面で選んでください|—|—|—|—|未|未|未翻訳|
|a1cb01158adb608e|Code.gs:2132|文字列 reviewReason_|授業日を確認してください|—|—|—|—|未|未|未翻訳|
|8bb38989f52170b2|Code.gs:2133|文字列 reviewReason_|名簿とクラスの割り当てを確認してください|—|—|—|—|未|未|未翻訳|
|a1c05c81a9bcbb4f|Code.gs:2208|文字列 buildLegacyDefaultConfig_|フォームの回答|—|—|—|—|未|未|未翻訳|
|7904e3150c13bb10|Code.gs:2212,2231,2232|文字列 buildLegacyDefaultConfig_|評価|—|—|—|—|未|未|未翻訳|
|28a7feee9306fb99|Code.gs:2219|文字列 buildLegacyDefaultConfig_|授業の日付を入力してください。|—|—|—|—|未|未|未翻訳|
|45e4434c4c0a50ff|Code.gs:2220|文字列 buildLegacyDefaultConfig_|授業日付|—|—|—|—|未|未|未翻訳|
|2efbada1deee104b|Code.gs:2225|文字列 buildLegacyDefaultConfig_|改行除去|—|—|—|—|未|未|未翻訳|
|34a78ce9cda04242|Code.gs:2226|文字列 buildLegacyDefaultConfig_|提出内容|—|—|—|—|未|未|未翻訳|
|be05f70211ab9a78|Code.gs:2237,2238|文字列 buildLegacyDefaultConfig_|評価理由|—|—|—|—|未|未|未翻訳|
|d940e449174e608d|Code.gs:2243,2244|文字列 buildLegacyDefaultConfig_|改善点|—|—|—|—|未|未|未翻訳|
|fae1c9af03693c1f|Code.gs:2249|文字列 buildLegacyDefaultConfig_|評価：＜score＞\n\n|—|—|—|—|未|未|未翻訳|
|444cb82140062641|Code.gs:2250|文字列 buildLegacyDefaultConfig_|【理由】\n＜reason＞\n\n|—|—|—|—|未|未|未翻訳|
|07752cfc333ff554|Code.gs:2251|文字列 buildLegacyDefaultConfig_|【改善】\n＜advice＞\n\n|—|—|—|—|未|未|未翻訳|
|320ade7080f591da|Code.gs:2252|文字列 buildLegacyDefaultConfig_|【提出内容（抜粋）】\n授業日付：＜lesson_date＞\n＜submission＞|—|—|—|—|未|未|未翻訳|
|7dd05bc90b4cfb57|Code.gs:2358|エラー validateAppConfig_|回答先が未設定です。管理画面の「フォームを準備」で回答先を接続してください。|—|—|—|—|未|未|未翻訳|
|5ca41831840fc484|Code.gs:2361|エラー validateAppConfig_|対象シート名の接頭辞が未設定です。「フォームを準備」で回答先を接続してください。|—|—|—|—|未|未|未翻訳|
|e8c233db0cd6de70|Code.gs:2364|エラー validateAppConfig_|返信本文の列名が送信シートの固定列名と重複しています:|replyBodyHeader|—|—|—|未|未|未翻訳|
|96e1d9eb5919bdd3|Code.gs:2367|エラー validateAppConfig_|取り込み項目を1件以上設定してください。|—|—|—|—|未|未|未翻訳|
|503cd9f3c7de8ba2|Code.gs:2370|エラー validateAppConfig_|返信テンプレートを入力してください。|—|—|—|—|未|未|未翻訳|
|85d744e362e73b95|Code.gs:2374|文字列 validateAppConfig_|」の評価変換表を1件以上設定してください。|sourceHeader|—|—|—|未|未|未翻訳|
|f09e5c4fad7289f6|Code.gs:2378|エラー validateAppConfig_|必要な列名が未設定です:|key|—|—|—|未|未|未翻訳|
|bd43258996d6c8a8|Code.gs:2390|エラー validateAppConfig_|項目キーは半角英数字とアンダースコアで入力してください:|key|—|—|—|未|未|未翻訳|
|4b67aaf5b4d1c832|Code.gs:2393,2460|エラー validateAppConfig_|フォーム側ヘッダを入力してください:|key|—|—|—|未|未|未翻訳|
|5641904b227ca044|Code.gs:2396|エラー validateAppConfig_|項目キーが重複しています:|key|—|—|—|未|未|未翻訳|
|0a70a10978cb3dc3|Code.gs:2399,2459|エラー validateAppConfig_|未対応の項目タイプです:|type|—|—|—|未|未|未翻訳|
|1f6d1fd9bf26d961|Code.gs:2405|エラー validateAppConfig_|送信シートの列名が重複しています:|sendHeader|—|—|—|未|未|未翻訳|
|a61ac2aa15515c51|Code.gs:2413|エラー validateAppConfig_|採点済み判定に使うフォーム側ヘッダが fields に存在しません:|scoreSourceHeader|—|—|—|未|未|未翻訳|
|f6194ff82fb9bcf5|Code.gs:2419,2613|エラー validateConfigDraft_|設定の形式が不正です。|—|—|—|—|未|未|未翻訳|
|ffaf02f04fd37f7a|Code.gs:2420|エラー validateConfigDraft_|メール通知を利用しない確認は真偽値で指定してください。|—|—|—|—|未|未|未翻訳|
|f432ad6bc029c7ab|Code.gs:2422|エラー validateConfigDraft_|文字列で入力してください:|key|—|—|—|未|未|未翻訳|
|bc3230ae142b0ee9|Code.gs:2424|エラー validateConfigDraft_|「管理」はシステム専用列です。列の用途には指定できません。|—|—|—|—|未|未|未翻訳|
|2af1361a4870778b|Code.gs:2426|エラー validateConfigDraft_|配列で入力してください:|key|—|—|—|未|未|未翻訳|
|3a818b22f90188a3|Code.gs:2430|エラー validateConfigDraft_|通知先メールアドレスが不正です。|—|—|—|—|未|未|未翻訳|
|6f96527057495a0c|Code.gs:2433|エラー validateConfigDraft_|対象シート名の接頭辞が不正です。|—|—|—|—|未|未|未翻訳|
|41b9437515e9fe78|Code.gs:2437,2439|エラー validateConfigDraft_|参照元URLの形式が不正です。|—|—|—|—|未|未|未翻訳|
|7aae19839ff7e0f6|Code.gs:2442|エラー validateConfigDraft_|参照元URLが空です。|—|—|—|—|未|未|未翻訳|
|dd5b8e78e313c2b3|Code.gs:2447|エラー validateConfigDraft_|返信本文の列名が固定列名と重複しています:|reply|—|—|—|未|未|未翻訳|
|38def93ac4954d81|Code.gs:2450|エラー validateConfigDraft_|項目の形式が不正です。|—|—|—|—|未|未|未翻訳|
|d0a4f6f792150bcd|Code.gs:2452|エラー validateConfigDraft_|項目は文字列で入力してください:|key|—|—|—|未|未|未翻訳|
|40250cee9a308965|Code.gs:2456|エラー validateConfigDraft_|項目キーが不正です:|key|—|—|—|未|未|未翻訳|
|79ac5abd63a7704a|Code.gs:2457|エラー validateConfigDraft_|項目キーが重複または予約済みです:|key|—|—|—|未|未|未翻訳|
|8b7a14272d722835|Code.gs:2461|エラー validateConfigDraft_|「管理」はシステム専用列です。本文の項目には指定できません。|—|—|—|—|未|未|未翻訳|
|12d635fd744207ff|Code.gs:2463|エラー validateConfigDraft_|項目の列名が重複しています:|key|—|—|—|未|未|未翻訳|
|cf0cf588278badae|Code.gs:2479|エラー extractSpreadsheetId_|スプレッドシートURLまたはIDが空です。|—|—|—|—|未|未|未翻訳|
|6b7bafe4d7a1f1df|Code.gs:2489|エラー extractSpreadsheetId_|スプレッドシートURLまたはIDの形式が不正です:|trunc_|—|—|—|未|未|未翻訳|
|25e15b508535e9bd|Code.gs:2512|エラー migrateConfigStorageUnlocked_|内部設定の保存確認ができないため、旧設定シートを保持しています。|—|—|—|—|未|未|未翻訳|
|f14b0d18334a742f|Code.gs:2540|エラー readConfigSheet_|旧Configの設定を読み取れません。旧シートを保持して復旧してください。|e|—|—|—|未|未|未翻訳|
|ade1bc13b139f0ad|Code.gs:2603|エラー loadConfig_|内部設定を読み取れません。設定JSONまたは内部バックアップから復旧してください。|—|—|—|—|未|未|未翻訳|
|502905eabce2e98a|Code.gs:2607|エラー loadConfig_|保存済み設定を読み取れません。旧設定を保持して復旧してください。|—|—|—|—|未|未|未翻訳|
|43bb48e619e23b5a|Code.gs:2646|エラー validateGradeScaleDraft_|評価変換表は配列で入力してください。|—|—|—|—|未|未|未翻訳|
|a364aab8e515512f|Code.gs:2651|エラー validateGradeScaleDraft_|評価変換表の変換前・変換後は空でない文字列を入力してください。|—|—|—|—|未|未|未翻訳|
|bb2e95d69b44e792|Code.gs:2654|エラー validateGradeScaleDraft_|評価変換表の変換前が重複しています:|from|—|—|—|未|未|未翻訳|
|db48af9c513ab195|Code.gs:2662|エラー saveConfig_|設定データが大きすぎます（|byteLength|—|—|—|未|未|未翻訳|
|b10de91319b1c61f|Code.gs:2662|文字列 saveConfig_|バイト）。フォーム回答スプレッドシートの件数や取り込み項目の数を減らしてください。|byteLength|—|—|—|未|未|未翻訳|
|91165149aa1f7cfe|Code.gs:2669|エラー saveConfig_|内部設定の保存を確認できません。|—|—|—|—|未|未|未翻訳|
|f7d1a50fe1721340|Code.gs:2671|エラー saveConfig_|内部設定の移行を確認できません。|—|—|—|—|未|未|未翻訳|
|9d1b820b98b02702|Code.gs:2680|エラー saveConfig_|復元値が一致しません|—|—|—|—|未|未|未翻訳|
|f909f63d8e56b6c8|Code.gs:2685|エラー saveConfig_|設定保存に失敗し、復旧も完了していません。自動実行を停止し、内部設定と設定JSONを確認してください。|error|—|—|—|未|未|未翻訳|
|fe65c23c547324ba|Code.gs:2719|エラー getConfig_|前回の設定保存からの復旧が未完了です。内部設定と設定JSONを確認してください。|saveError|—|—|—|未|未|未翻訳|
|a52d8dfe807ebba5|Code.gs:2797|文字列 ensureConfiguredSheet_|」シートの構成が設定と一致しません。管理画面で必要なデータを退避・クリアしてから再実行してください。|name|—|—|—|未|未|未翻訳|
|b84da6826b2c515b|Code.gs:2814|エラー studentRosterLayout_|「生徒一覧」の構成が一致しません。既存データを退避してから見出しを確認してください。|—|—|—|—|未|未|未翻訳|
|3b57c2d22d35d9dc|Code.gs:2826|エラー migrateStudentAttendanceColumn_|出席番号列の移行と復旧に失敗しました。生徒一覧を確認してください。|error|—|—|—|未|未|未翻訳|
|eb2693e7c38a6746|Code.gs:2853|エラー ensureStudentSheetForSync_|名簿の除外列移行からの復旧が未完了です。列構成を確認してください。|error|—|—|—|未|未|未翻訳|
|2bc27959e026f462|Code.gs:3068|エラー updateFormStatus_|元回答シートが見つかりません:|sheetName|—|—|—|未|未|未翻訳|
|7a6cee08806b39e7|Code.gs:3069|エラー updateFormStatus_|元回答シートの状態列が見つかりません:|formStatusHeader|—|—|—|未|未|未翻訳|
|b81847692e3df57d|Code.gs:3074|エラー updateFormStatus_|元回答と送信シートのメールアドレスが一致しません。|—|—|—|—|未|未|未翻訳|
|da240ff62d58941a|Code.gs:3089|文字列 updateFormStatus_|Form更新|—|—|—|—|未|未|未翻訳|
|945627fe6e271494|Code.gs:3103|エラー getStudentSheet_|生徒一覧シートが見つかりません:|STUDENT_SHEET_NAME|—|—|—|未|未|未翻訳|
|1a5852cfdc3c3370|Code.gs:3113|エラー getSelectedClassRecords_|クラス一覧が空です。設定の「クラスと生徒」で一覧を取得してください。|—|—|—|—|未|未|未翻訳|
|d892d75c43e92065|Code.gs:3128|エラー getSelectedClassRecords_|クラス一覧で「同期対象(1)」が選択されていません。先に対象クラスへ 1 を入れてください。|—|—|—|—|未|未|未翻訳|
|f42447255d1fbc00|Code.gs:3138|エラー collectFormTargetSheets_|管理画面の「フォームを準備」で回答先スプレッドシートを接続してください。|—|—|—|—|未|未|未翻訳|
|7ed974a9f27dfc6b|Code.gs:3168|エラー collectFormTargetSheets_|FORM_SS に対象シートがありません。|—|—|—|—|未|未|未翻訳|
|f887729679c38f80|Code.gs:3170|文字列 collectFormTargetSheets_|接頭辞「|join|—|—|—|未|未|未翻訳|
|55df2ee828775f4d|Code.gs:3170|文字列 collectFormTargetSheets_|」を確認してください。|—|—|—|—|未|未|未翻訳|
|cb650d6d757ab70e|Code.gs:3192|エラー readMappingEntries_|対応表シートのヘッダが不正です。設定の「フォームを準備」で対応表を確認してください。|—|—|—|—|未|未|未翻訳|
|e2436f6ae640a50d|Code.gs:3206|エラー readMappingEntries_|対応表の割り当てが重複しています。|sheetName|—|—|—|未|未|未翻訳|
|5a8b3fa59f9ccff3|Code.gs:3206|文字列 readMappingEntries_|を1行に整理してください。|sheetName|—|—|—|未|未|未翻訳|
|9e35186f935962f9|Code.gs:3234|エラー updateMappingSheet_|対応表の見出しを確認してください。設定の「フォームを準備」から対応表シートを開けます。|—|—|—|—|未|未|未翻訳|
|bfe7481f45573377|Code.gs:3242|エラー updateMappingSheet_|対応表が重複しています。同じ回答シートの行を1行に整理してください。|—|—|—|—|未|未|未翻訳|
|e0f0e86aa519b695|Code.gs:3253|エラー updateMappingSheet_|クラス一覧の名前の空欄・コースIDの重複を確認してください。|—|—|—|—|未|未|未翻訳|
|c1ddaba3bd2c2d96|Code.gs:3279|エラー updateMappingSheet_|対応表の|—|—|—|—|未|未|未翻訳|
|00edd7e0254f53df|Code.gs:3279|文字列 updateMappingSheet_|行目のクラスを特定できません。同名クラスはコースIDを確認してください。|—|—|—|—|未|未|未翻訳|
|a67922be1faccb05|Code.gs:3307|エラー updateMappingSheet_|対応表の更新と復旧に失敗しました。対応表を確認してください。|error|—|—|—|未|未|未翻訳|
|86fa5468ed86040c|Code.gs:3334|エラー classroomdataUnlocked_|クラス一覧の構成が一致しません。見出しを確認してください。|—|—|—|—|未|未|未翻訳|
|fd644a615fa1396e|Code.gs:3341|エラー classroomdataUnlocked_|クラス一覧の取得結果が不正です。|—|—|—|—|未|未|未翻訳|
|385e6e6a30e37e4a|Code.gs:3346|エラー classroomdataUnlocked_|取得したクラス一覧に空欄または重複があります。既存一覧は保持しています。|—|—|—|—|未|未|未翻訳|
|450cf07996b97f6e|Code.gs:3352|文字列 classroomdataUnlocked_|クラス一覧を更新しました（|length|—|—|—|未|未|未翻訳|
|fc1d735cd8132f1d|Code.gs:3352|文字列 classroomdataUnlocked_|件）。同期対象は保持しています。|length|—|—|—|未|未|未翻訳|
|27858e1c75f0fbe2|Code.gs:3370|エラー replaceRosterRows_|名簿更新と復旧に失敗しました。シートを確認してください。|error|—|—|—|未|未|未翻訳|
|d30e0a23f0ad5b16|Code.gs:3401|エラー studentdataMultiUnlocked_|取得した生徒一覧に空欄または重複があります。既存名簿は保持しています。|—|—|—|—|未|未|未翻訳|
|83a32da218a7f85f|Code.gs:3418|エラー studentdataMultiUnlocked_|名簿更新後の列構成を復旧できませんでした。生徒一覧を確認してください。|error|—|—|—|未|未|未翻訳|
|d593ff6b56d0bc4b|Code.gs:3432|エラー getStudentListMax|生徒一覧の取得結果が不正です。|—|—|—|—|未|未|未翻訳|
|d2a6ef48f9887bfb|Code.gs:3459|エラー validateLegacyEvaluationFields_|旧評価データの項目列が重複しています:|header|—|—|—|未|未|未翻訳|
|f5cceeabb16afcf8|Code.gs:3459|文字列 validateLegacyEvaluationFields_|。移行を完了するか、旧列の対応を確認してください。|header|—|—|—|未|未|未翻訳|
|ca212ef8cab0fa3e|Code.gs:3482|エラー readLegacyEvaluation_|旧評価データの列名が重複または空欄です。移行前に列を確認してください。|—|—|—|—|未|未|未翻訳|
|128d72197261df78|Code.gs:3488|エラー readLegacyEvaluation_|旧評価データの移行に必要な列がありません:|join|—|—|—|未|未|未翻訳|
|6d989403a0cfa74e|Code.gs:3488|文字列 readLegacyEvaluation_|。旧設定・列を確認してください。|—|—|—|—|未|未|未翻訳|
|49edac62ff97be7c|Code.gs:3495|文字列 preparationMarker_|turret:準備未完了|stringify|—|—|—|未|未|未翻訳|
|b25821c0cfc4d7dd|Code.gs:3510,3758|文字列 collectSendPreparationCandidates_|処理状態|—|—|—|—|未|未|未翻訳|
|d4cada801eac0047|Code.gs:3519|エラー collectSendPreparationCandidates_|scoreSourceHeader に対応する項目が見つかりません。|—|—|—|—|未|未|未翻訳|
|5bc1893a6388b510|Code.gs:3538|文字列 collectSendPreparationCandidates_|重複ヘッダ:|join|—|—|—|未|未|未翻訳|
|90105002179b8c48|Code.gs:3541|文字列 collectSendPreparationCandidates_|不足ヘッダ:|join|—|—|—|未|未|未翻訳|
|57e58fa8cf1d6fff|Code.gs:3615|文字列 writePreparationStatuses_|回答表示を修復|—|—|—|—|未|未|未翻訳|
|f38b73d44dcf6d4f|Code.gs:3635|エラー prepareSendDataUnlocked_|生徒一覧にデータがありません。|—|—|—|—|未|未|未翻訳|
|dd52873d683605cb|Code.gs:3642|エラー prepareSendDataUnlocked_|生徒一覧のヘッダに「|header|—|—|—|未|未|未翻訳|
|6833b5721cc56acc|Code.gs:3642,4056|文字列 prepareSendDataUnlocked_|」が必要です。|header|—|—|—|未|未|未翻訳|
|34820518d6b24503|Code.gs:3677|エラー prepareSendDataUnlocked_|旧評価データの元回答情報が不正です。行|legacyRow|—|—|—|未|未|未翻訳|
|29668769d5fd461d|Code.gs:3677|文字列 prepareSendDataUnlocked_|の元SS_ID・元シート名・元行番号を確認してください。|legacyRow|—|—|—|未|未|未翻訳|
|686fa80b75a59e59|Code.gs:3691|文字列 prepareSendDataUnlocked_|メールアドレスが空のため本文を準備できません。元回答または旧評価データを確認してください。|—|—|—|—|未|未|未翻訳|
|24778a2deecf3e38|Code.gs:3697|文字列 prepareSendDataUnlocked_|同じメールアドレスが複数クラスに存在するため送信先クラスを特定できません。対応表シートで元シート名にクラスを割り当ててください|—|—|—|—|未|未|未翻訳|
|4caca2b040c39b54|Code.gs:3699|文字列 prepareSendDataUnlocked_|対応表の courseId と生徒一覧が一致しません:|srcSheetName|—|—|—|未|未|未翻訳|
|079261614f85117b|Code.gs:3700|文字列 prepareSendDataUnlocked_|生徒一覧にメールアドレスが存在しません|—|—|—|—|未|未|未翻訳|
|d2ee49036e79a08d|Code.gs:3703|文字列 prepareSendDataUnlocked_|このクラスの生徒は名簿で除外されています。別クラスへの振り替えは行いません。|—|—|—|—|未|未|未翻訳|
|cf9f1a9b163123ef|Code.gs:3704|文字列 prepareSendDataUnlocked_|生徒一覧に studentId がありません。生徒一覧取得をやり直してください|—|—|—|—|未|未|未翻訳|
|76c76cabe5c9393d|Code.gs:3719|文字列 prepareSendDataUnlocked_|返信テンプレートの結果が空になりました|—|—|—|—|未|未|未翻訳|
|5a18e34979c11721|Code.gs:3766|文字列 postAnnouncementIndividual_|さんへ(個別メッセージ)\n\n|name, text|—|—|—|未|未|未翻訳|
|9080e445a0ac51ee|Code.gs:3835|文字列 readCurrentReturn_|送信行が変更されました。|—|—|—|—|未|未|未翻訳|
|64cdec1dd4fd17e8|Code.gs:3838|文字列 readCurrentReturn_|投稿の試行が変わりました。|—|—|—|—|未|未|未翻訳|
|0540c9e564270c9b|Code.gs:3841|文字列 readCurrentReturn_|クラスの対応が変更されました。|—|—|—|—|未|未|未翻訳|
|f3b3b14eaec0b4be|Code.gs:3843|文字列 readCurrentReturn_|元回答タブ・行を確認してください。|—|—|—|—|未|未|未翻訳|
|855bc17254fa5a64|Code.gs:3847|文字列 readCurrentReturn_|元回答タブが変更されました。|—|—|—|—|未|未|未翻訳|
|52715e68b32efb8a|Code.gs:3849|文字列 readCurrentReturn_|元回答の見出しを確認してください。|—|—|—|—|未|未|未翻訳|
|8714a684b37f8fd0|Code.gs:3856|文字列 readCurrentReturn_|元回答または状態・メール列を確認してください。|—|—|—|—|未|未|未翻訳|
|9b8fb0134310258d|Code.gs:3861|文字列 readCurrentReturn_|元回答が投稿時から変わりました。|—|—|—|—|未|未|未翻訳|
|57aa7d312ae6eaf5|Code.gs:3869|文字列 readCurrentReturn_|Turret返却確認|—|—|—|—|未|未|未翻訳|
|bc4908ffd7479a89|Code.gs:3918|エラー returnIssues_|送信シートに「送信状態」列が必要です。|—|—|—|—|未|未|未翻訳|
|a7a1f69e1db872de|Code.gs:3990|エラー recoverReturn|確認対象を選び直してください。|—|—|—|—|未|未|未翻訳|
|8b0d5ec9ec3b9ff0|Code.gs:4011|通知 alertReturnOwner_|【Turret】個別返却の確認が必要です|—|—|—|—|未|未|未翻訳|
|f3f95f51aa8d505d|Code.gs:4011|通知 alertReturnOwner_|\n管理画面の「管理」で実行履歴と送信記録を確認してください。|detail|—|—|—|未|未|未翻訳|
|9572d682de97bab7|Code.gs:4029|通知 remainingDeliveryText_|再処理対象|remaining|—|—|—|未|未|未翻訳|
|f5e9f8e82e2fb217|Code.gs:4029|通知 remainingDeliveryText_|件（利用制限で未投稿 1件、未着手|remaining|—|—|—|未|未|未翻訳|
|d9f1620e9bfd38c8|Code.gs:4029|通知 remainingDeliveryText_|件）。|—|—|—|—|未|未|未翻訳|
|e632284d3b4fd771|Code.gs:4029|通知 remainingDeliveryText_|未着手|remaining|—|—|—|未|未|未翻訳|
|2d304ce95890f90a|Code.gs:4029|通知 remainingDeliveryText_|件。|remaining|—|—|—|未|未|未翻訳|
|5ea557eaa28abf92|Code.gs:4044|エラー sendMessagesUnlocked_|送信シートが変更されました。情報を更新してください。|—|—|—|—|未|未|未翻訳|
|8b6c94cc6452ce26|Code.gs:4045|画面 sendMessagesUnlocked_|照合する送信行はありません。|—|—|—|—|未|未|未翻訳|
|2872763ccf38f59b|Code.gs:4046|文字列 sendMessagesUnlocked_|送信シートにデータがありません。|—|—|—|—|未|未|未翻訳|
|249c41c8bd011a87|Code.gs:4056|エラー sendMessagesUnlocked_|送信シートのヘッダに「|header|—|—|—|未|未|未翻訳|
|d9870d458401e131|Code.gs:4070|エラー sendMessagesUnlocked_|確認対象が変更されました。情報を更新してください。|—|—|—|—|未|未|未翻訳|
|8d270ce340edbe48|Code.gs:4073|文字列 sendMessagesUnlocked_|投稿IDや送信記録に不整合があります。該当行の送信を停止しました。|—|—|—|—|未|未|未翻訳|
|306a01a1844645bc|Code.gs:4103|文字列 sendMessagesUnlocked_|未着手の回答・試行または送信内容が変更されました。|—|—|—|—|未|未|未翻訳|
|c1493ec2cbdc1369|Code.gs:4152|文字列 sendMessagesUnlocked_|投稿IDと公開状態・宛先の照合に失敗しました。|—|—|—|—|未|未|未翻訳|
|1353bc8400e617cf|Code.gs:4153|エラー sendMessagesUnlocked_|投稿先との矛盾があるため、記録を変更できません。|—|—|—|—|未|未|未翻訳|
|d67cfe7ec5b88f5c|Code.gs:4168|文字列 sendMessagesUnlocked_|自動修復|—|—|—|—|未|未|未翻訳|
|c8b45ead578d017b|Code.gs:4173|文字列 sendMessagesUnlocked_|有効な元SS_ID・元シート名・元行番号（2以上の整数）|—|—|—|—|未|未|未翻訳|
|32ea8a237a16332c|Code.gs:4189|文字列 sendMessagesUnlocked_|送信に必要な値が不足しています:|join|—|—|—|未|未|未翻訳|
|b3f0b5ae166df9d8|Code.gs:4204|文字列 sendMessagesUnlocked_|同じ元回答の送信行が複数あります。Classroomの投稿と各行を確認してください。|—|—|—|—|未|未|未翻訳|
|8a9afd0e79198ad9|Code.gs:4214|エラー sendMessagesUnlocked_|元回答とクラスの対応を確認してください。|—|—|—|—|未|未|未翻訳|
|77d9f231ad1fcbc8|Code.gs:4218|エラー sendMessagesUnlocked_|元回答を更新できませんでした。回答シートを確認してください。|—|—|—|—|未|未|未翻訳|
|610f0c1d62f1f66f|Code.gs:4220|エラー sendMessagesUnlocked_|送信行が変更されました。|—|—|—|—|未|未|未翻訳|
|ecb90e8eb461660b|Code.gs:4223|文字列 sendMessagesUnlocked_|記録修正|—|—|—|—|未|未|未翻訳|
|93cf5fed5e88d759|Code.gs:4224|画面 sendMessagesUnlocked_|送信済みに修正しました。再送はしていません。|—|—|—|—|未|未|未翻訳|
|805b2d410f1d7b76|Code.gs:4233|文字列 sendMessagesUnlocked_|回答の返却状況と送信先クラスを照合してください。|—|—|—|—|未|未|未翻訳|
|1ac7f3c98396172f|Code.gs:4258|文字列 sendMessagesUnlocked_|生徒が名簿から削除・除外されたか、studentIdが変更されています。宛先を確認してください。|—|—|—|—|未|未|未翻訳|
|362c54512505eda6|Code.gs:4281|文字列 sendMessagesUnlocked_|名簿の重複・変更を確認してください。|—|—|—|—|未|未|未翻訳|
|b8d35f1512fb6bc8|Code.gs:4296|エラー sendMessagesUnlocked_|投稿IDが返されず、結果を確認できません。|—|—|—|—|未|未|未翻訳|
|f138768271b7a32b|Code.gs:4325|文字列 sendMessagesUnlocked_|Classroomの利用制限が続いています。時間をおいて再実行してください。|—|—|—|—|未|未|未翻訳|
|2d55f2aaaf5ffd74|Code.gs:4351|文字列 sendMessagesUnlocked_|Classroom投稿は成功。投稿ID:|String|—|—|—|未|未|未翻訳|
|ab742a5033212348|Code.gs:4351|文字列 sendMessagesUnlocked_|不明|—|—|—|—|未|未|未翻訳|
|b2a2546abd5be8d2|Code.gs:4352|文字列 sendMessagesUnlocked_|。送信状態の保存を確認してください。|String|—|—|—|未|未|未翻訳|
|df0b170e82c82968|Code.gs:4357|文字列 sendMessagesUnlocked_|再送完了|—|—|—|—|未|未|未翻訳|
|5aa685ec5df9d353|Code.gs:4367|文字列 sendMessagesUnlocked_|時間の上限に達しました。|remaining|—|—|—|未|未|未翻訳|
|24a799223a07ea5b|Code.gs:4367|文字列 sendMessagesUnlocked_|情報更新して続きを確認してください。|remaining|—|—|—|未|未|未翻訳|
|2c6bfd0569fdd83c|Code.gs:4368|画面 sendMessagesUnlocked_|照合結果　修復|repaired|—|—|—|未|未|未翻訳|
|d3723234b584ed74|Code.gs:4368|文字列 sendMessagesUnlocked_|件、保留|repaired, reviewCount|—|—|—|未|未|未翻訳|
|467738e6403f8b87|Code.gs:4368|文字列 sendMessagesUnlocked_|件。|reviewCount|—|—|—|未|未|未翻訳|
|9f6af28924af269b|Code.gs:4369|画面 sendMessagesUnlocked_|対象の1件を再送しました。|—|—|—|—|未|未|未翻訳|
|7a49238e090850ea|Code.gs:4370|画面 sendMessagesUnlocked_|再送に失敗しました。権限・宛先とエラーを確認してください。|—|—|—|—|未|未|未翻訳|
|a1393dc2206b7a5c|Code.gs:4371|画面 sendMessagesUnlocked_|再送を保留しました。投稿と送信記録を確認してください。|—|—|—|—|未|未|未翻訳|
|64891d0a3b46a5a5|Code.gs:4372|文字列 sendMessagesUnlocked_|送信処理が終了しました。\n|—|—|—|—|未|未|未翻訳|
|d39b5c34264489c5|Code.gs:4373|文字列 sendMessagesUnlocked_|送信成功：|sentCount|—|—|—|未|未|未翻訳|
|23e2f580a79713c4|Code.gs:4373|文字列 sendMessagesUnlocked_|件\n|sentCount|—|—|—|未|未|未翻訳|
|776161cea8943b23|Code.gs:4374|文字列 sendMessagesUnlocked_|エラー　：|errorCount|—|—|—|未|未|未翻訳|
|501cfe2dedf5cff6|Code.gs:4374|文字列 sendMessagesUnlocked_|件（エラーシート参照）\n|errorCount|—|—|—|未|未|未翻訳|
|91ae1d846f80fe06|Code.gs:4375|文字列 sendMessagesUnlocked_|要確認　：|reviewCount|—|—|—|未|未|未翻訳|
|e10767e7cc55b89b|Code.gs:4375|文字列 sendMessagesUnlocked_|件（送信確認待ち・エラーシート参照）|reviewCount, remaining|—|—|—|未|未|未翻訳|
|73145a6866055cba|Code.gs:4380|通知 remindUngradedAndErrors|未採点・送信待ち・要確認は「管理」で確認してください。|—|—|—|—|未|未|未翻訳|
|a28d1a3854a01287|Code.gs:4406|通知 remindUngradedAndErrorsUnlocked_|返却記録の矛盾|—|—|—|—|未|未|未翻訳|
|2b01ed83d0c00b39|Code.gs:4406|通知 remindUngradedAndErrorsUnlocked_|再送せず管理で記録を確認|—|—|—|—|未|未|未翻訳|
|c5c1741ac9456e72|Code.gs:4407|通知 remindUngradedAndErrorsUnlocked_|投稿IDの照合待ち|—|—|—|—|未|未|未翻訳|
|e68f0f5883de5668|Code.gs:4407|通知 remindUngradedAndErrorsUnlocked_|管理で投稿IDを再照合|—|—|—|—|未|未|未翻訳|
|6223b957541b4da1|Code.gs:4408|通知 remindUngradedAndErrorsUnlocked_|投稿結果不明|—|—|—|—|未|未|未翻訳|
|4b397b1e01e5ccbd|Code.gs:4408|通知 remindUngradedAndErrorsUnlocked_|Classroomで確認し、管理で記録だけ直すか再送を選択。判断できなければ保留|—|—|—|—|未|未|未翻訳|
|51574ae9f5b2c9b9|Code.gs:4409|通知 remindUngradedAndErrorsUnlocked_|投稿エラー|—|—|—|—|未|未|未翻訳|
|d19c516611498874|Code.gs:4409|通知 remindUngradedAndErrorsUnlocked_|Classroomの権限と宛先を確認|—|—|—|—|未|未|未翻訳|
|d113e8bb16e47191|Code.gs:4410|通知 remindUngradedAndErrorsUnlocked_|保存途中|—|—|—|—|未|未|未翻訳|
|6de857309495716f|Code.gs:4410|通知 remindUngradedAndErrorsUnlocked_|採点画面で該当行を再保存|—|—|—|—|未|未|未翻訳|
|cfd464148c5bdb2b|Code.gs:4411|通知 remindUngradedAndErrorsUnlocked_|重複|—|—|—|—|未|未|未翻訳|
|fd5a9b6a60cbed71|Code.gs:4411|通知 remindUngradedAndErrorsUnlocked_|採点画面で採用する回答を選択|—|—|—|—|未|未|未翻訳|
|cdd95cbcb6c63aa9|Code.gs:4412|通知 remindUngradedAndErrorsUnlocked_|授業日不明|—|—|—|—|未|未|未翻訳|
|6db618944f6906f5|Code.gs:4412|通知 remindUngradedAndErrorsUnlocked_|回答シートで日付を確認|—|—|—|—|未|未|未翻訳|
|3f6be00cf660a243|Code.gs:4413|通知 remindUngradedAndErrorsUnlocked_|対応先不明|—|—|—|—|未|未|未翻訳|
|8128a43244a3ffbd|Code.gs:4413|通知 remindUngradedAndErrorsUnlocked_|回答先とクラスの割り当てを確認|—|—|—|—|未|未|未翻訳|
|3e7ad7f9529e9c22|Code.gs:4414|通知 remindUngradedAndErrorsUnlocked_|宛先不備|—|—|—|—|未|未|未翻訳|
|3095c4f8d3fc99d3|Code.gs:4414|通知 remindUngradedAndErrorsUnlocked_|名簿とクラスを確認|—|—|—|—|未|未|未翻訳|
|85367941e81f8ee2|Code.gs:4415|通知 remindUngradedAndErrorsUnlocked_|返信本文なし|—|—|—|—|未|未|未翻訳|
|81f10156ddab5afa|Code.gs:4415|通知 remindUngradedAndErrorsUnlocked_|本文設定を確認|—|—|—|—|未|未|未翻訳|
|3893c573840114c1|Code.gs:4416|通知 remindUngradedAndErrorsUnlocked_|必要列不足|—|—|—|—|未|未|未翻訳|
|0d7f5c805af3ab71|Code.gs:4416|通知 remindUngradedAndErrorsUnlocked_|回答タブの見出しを確認|—|—|—|—|未|未|未翻訳|
|6311b99687f26b04|Code.gs:4417,4425|通知 remindUngradedAndErrorsUnlocked_|要確認|—|—|—|—|未|未|未翻訳|
|b2466addf66342c8|Code.gs:4417|通知 remindUngradedAndErrorsUnlocked_|原因を特定できません。管理で確認|—|—|—|—|未|未|未翻訳|
|4c34693609dd3064|Code.gs:4425,4436|通知 reminderMessage_|未採点|—|—|—|—|未|未|未翻訳|
|c17301cec686ca48|Code.gs:4425,4437|通知 reminderMessage_|送信待ち|—|—|—|—|未|未|未翻訳|
|65128da0d31b503f|Code.gs:4426,4428|通知 reminderMessage_|件|count|—|—|—|未|未|未翻訳|
|3d2660a4e1ee0fb3|Code.gs:4433|通知 reminderMessage_|回答クラス|—|—|—|—|未|未|未翻訳|
|b4fb2b9667426eaf|Code.gs:4436|通知 reminderMessage_|採点する|—|—|—|—|未|未|未翻訳|
|852f357e0b58e428|Code.gs:4437|通知 reminderMessage_|次回の自動返却を待つ（操作不要）|—|—|—|—|未|未|未翻訳|
|cb765ac4f5996809|Code.gs:4437|通知 reminderMessage_|利用制限の解除後に再実行|—|—|—|—|未|未|未翻訳|
|5f1d8d7267913550|Code.gs:4437,4440|通知 reminderMessage_|自動実行の設定を確認|—|—|—|—|未|未|未翻訳|
|b0dce3478337336e|Code.gs:4440|通知 reminderMessage_|次回の自動照合を待つ（操作不要）|—|—|—|—|未|未|未翻訳|
|e65c0b386a1f5f5d|Code.gs:4445|通知 reminderMessage_|前回の自動返却停止時|remainingDeliveryText_|—|—|—|未|未|未翻訳|
|302c688c21597909|Code.gs:4446|通知 reminderMessage_|資料の予約確認|—|—|—|—|未|未|未翻訳|
|039a838a3c944469|Code.gs:4446|通知 reminderMessage_|管理で再確認の予定と通信状況を確認|—|—|—|—|未|未|未翻訳|
|0cfe8834e07d2967|Code.gs:4447|通知 reminderMessage_|元回答のない問題|—|—|—|—|未|未|未翻訳|
|763717b9343cd28e|Code.gs:4447|通知 reminderMessage_|管理で送信記録を確認|—|—|—|—|未|未|未翻訳|
|353cc4bdca472fd1|Code.gs:4450|通知 reminderMessage_|自動実行の問題|—|—|—|—|未|未|未翻訳|
|6e2e76d65dbae1b4|Code.gs:4450|通知 reminderMessage_|管理で直近の実行結果と停止理由を確認|—|—|—|—|未|未|未翻訳|
|c66fee270fc25c94|Code.gs:4452|通知 reminderMessage_|運用の確認が必要です|—|—|—|—|未|未|未翻訳|
|a6639969d9ab0f11|Code.gs:4477|エラー returnOverview_|採点済み判定列を確認してください。|—|—|—|—|未|未|未翻訳|
|91f287fbc608bff8|Code.gs:4543|文字列 clearEvaluationData|「評価データ」シートが存在しません。|—|—|—|—|未|未|未翻訳|
|60b62551e03d769b|Code.gs:4550|文字列 clearEvaluationData|「評価データ」にはクリアする行がありません。|—|—|—|—|未|未|未翻訳|
|ece86e40f0443967|Code.gs:4556,4609,4644|エラー clearEvaluationData|確認|—|—|—|—|未|未|未翻訳|
|01ad9f643d8a5123|Code.gs:4557|文字列 clearEvaluationData|「評価データ」シートの 2 行目以降をすべて削除します。\nこの操作は取り消しできません。\n実行しますか？|—|—|—|—|未|未|未翻訳|
|d531a4aa424d4c12|Code.gs:4569|文字列 clearEvaluationData|「評価データ」シートをクリアしました。|—|—|—|—|未|未|未翻訳|
|ae90524a6ca628cc|Code.gs:4577|エラー clearResolvedSendRows_|送信シートの|—|—|—|—|未|未|未翻訳|
|afd30c3edfd2e43a|Code.gs:4577|文字列 clearResolvedSendRows_|行目などに未解決の返却があります。管理画面で投稿と記録を確認し、解消してからクリアしてください。|—|—|—|—|未|未|未翻訳|
|a7d609d4ad555146|Code.gs:4596|文字列 clearSendSheet|「送信シート」が存在しません。|—|—|—|—|未|未|未翻訳|
|455e90bb10ae4f67|Code.gs:4603|文字列 clearSendSheet|「送信シート」にはクリアする行がありません。|—|—|—|—|未|未|未翻訳|
|258980b9f1e3576d|Code.gs:4610|文字列 clearSendSheet|「送信シート」の 2 行目以降をすべて削除します。\nこの操作は取り消せません。\nよろしいですか？|—|—|—|—|未|未|未翻訳|
|46e6026600c4e914|Code.gs:4619|文字列 clearSendSheet|「送信シート」をクリアしました。|—|—|—|—|未|未|未翻訳|
|6ddfd46b1ede8bcf|Code.gs:4638|文字列 clearErrorLog|「エラー」シートは存在しません。|—|—|—|—|未|未|未翻訳|
|73286d5600a73b49|Code.gs:4645|文字列 clearErrorLog|「エラー」シートを削除します。\nこの操作は取り消せません。\n実行しますか？|—|—|—|—|未|未|未翻訳|
|498b01083c13b9e3|Code.gs:4656|文字列 clearErrorLog|「エラー」シートを削除しました。|—|—|—|—|未|未|未翻訳|
|5156fd9729f30a76|Code.gs:4745|エラー scoringLegacyColA1ToIndex_|列記号が空です|—|—|—|—|未|未|未翻訳|
|7a87a6e1ddd8ba2f|Code.gs:4749|エラー scoringLegacyColA1ToIndex_|不正な列記号:|col|—|—|—|未|未|未翻訳|
|c08617d33a993af8|Code.gs:4758|エラー scoringLegacyIndexToColA1_|列番号が不正です:|index|—|—|—|未|未|未翻訳|
|120f94c2a2275ae7|Code.gs:4949|エラー scoringLegacyAssertUniqueScoreCols_|採点値入力列が重複しています:|join|—|—|—|未|未|未翻訳|
|844624171f99c6eb|Code.gs:4967|エラー scoringLegacyAssertNoDeprecatedKeys_|旧設定キーが検出されました。再設定が必要です。検出されたキー:|join|—|—|—|未|未|未翻訳|
|543d7ba80987ea1b|Code.gs:5005|エラー scoringLegacyApiGetConfig_|保存済みの採点設定を読み取れません。設定JSONを確認・復元してください。|—|—|—|—|未|未|未翻訳|
|d4318937a01cc63b|Code.gs:5011|エラー scoringLegacyApiSetConfig_|config が空です|—|—|—|—|未|未|未翻訳|
|4e52d556039d3f4f|Code.gs:5428|エラー scoringLegacyNormalizeRowPayload_|row payload が空です|—|—|—|—|未|未|未翻訳|
|824780fddb2d323f|Code.gs:5431|エラー scoringLegacyNormalizeRowPayload_|rowNumber が不正です:|rowNumber|—|—|—|未|未|未翻訳|
|70fcf1ace7f170d2|Code.gs:5436|エラー scoringLegacyNormalizeRowPayload_|scores の配列長が SCORE_COLS と一致しません|—|—|—|—|未|未|未翻訳|
|efee15cf26b9729a|Code.gs:5509,5515,5521,5527,5530,5534,5543|エラー scoringLegacyEnsureString_|インポートデータが不正です:|key|—|—|—|未|未|未翻訳|
|451c45e557c72fdc|Code.gs:5509|文字列 scoringLegacyEnsureString_|は文字列で指定してください|key|—|—|—|未|未|未翻訳|
|ecd2c7032e914935|Code.gs:5515|文字列 scoringLegacyEnsureBool_|は true/false で指定してください|key|—|—|—|未|未|未翻訳|
|c0605cc3c57ee636|Code.gs:5521|文字列 scoringLegacyEnsureNumberMin_|は|key, minValue|—|—|—|未|未|未翻訳|
|161f3381a98ef6dd|Code.gs:5521|文字列 scoringLegacyEnsureNumberMin_|以上の数値で指定してください|minValue|—|—|—|未|未|未翻訳|
|5c1739742d96a347|Code.gs:5527|文字列 scoringLegacyEnsureStringArray_|は配列で指定してください|key|—|—|—|未|未|未翻訳|
|dd0cbce1d8f52c93|Code.gs:5530|文字列 scoringLegacyEnsureStringArray_|は長さ|key, len|—|—|—|未|未|未翻訳|
|ec95c9fc3b6f24d6|Code.gs:5530|文字列 scoringLegacyEnsureStringArray_|で指定してください|len|—|—|—|未|未|未翻訳|
|f3e8949b07844278|Code.gs:5534|文字列 scoringLegacyEnsureStringArray_|] は文字列で指定してください|i|—|—|—|未|未|未翻訳|
|c40a40ba4d7e5847|Code.gs:5543|文字列 scoringLegacyEnsureColArray_|] は列記号（A, AA など）で指定してください|i|—|—|—|未|未|未翻訳|
|3e7d350c081afdd3|Code.gs:5550|エラー scoringLegacyValidateMergeRulesStrict_|インポートデータが不正です: mergeRules はオブジェクトで指定してください|—|—|—|—|未|未|未翻訳|
|dddacf4e1c46049b|Code.gs:5555|エラー scoringLegacyValidateMergeRulesStrict_|インポートデータが不正です: mergeRules のキーは列記号で指定してください|—|—|—|—|未|未|未翻訳|
|c06ad9372d62d2e8|Code.gs:5558|動的HTML scoringLegacyValidateMergeRulesStrict_|インポートデータが不正です: mergeRules[|col|—|—|—|未|未|未翻訳|
|93fa3bf811ab4dec|Code.gs:5558|文字列 scoringLegacyValidateMergeRulesStrict_|"] は空でない文字列で指定してください|col|—|—|—|未|未|未翻訳|
|d2e0485e45fa4726|Code.gs:5565|エラー scoringLegacyValidateRuleOutputSlotsStrict_|インポートデータが不正です: ruleOutputSlots は配列で指定してください|—|—|—|—|未|未|未翻訳|
|3a92017a4a4da937|Code.gs:5568|エラー scoringLegacyValidateRuleOutputSlotsStrict_|インポートデータが不正です: ruleOutputSlots は最大3件です|—|—|—|—|未|未|未翻訳|
|ef6b5036467bd75c|Code.gs:5573,5578,5586|エラー scoringLegacyValidateRuleOutputSlotsStrict_|インポートデータが不正です: ruleOutputSlots[|i|—|—|—|未|未|未翻訳|
|2ded30f36ac5efc1|Code.gs:5573|文字列 scoringLegacyValidateRuleOutputSlotsStrict_|] はオブジェクトで指定してください|i|—|—|—|未|未|未翻訳|
|491d0c4006be0b61|Code.gs:5578,5598,5620|文字列 scoringLegacyValidateRuleOutputSlotsStrict_|は許可されていません|key|—|—|—|未|未|未翻訳|
|0387dfdaae6c6c1f|Code.gs:5586|文字列 scoringLegacyValidateRuleOutputSlotsStrict_|].col は列記号（A, AA など）で指定してください|i|—|—|—|未|未|未翻訳|
|f61d476579e85d5a|Code.gs:5593|エラー scoringLegacyValidateCommentTemplateStrict_|インポートデータが不正です: commentTemplate はオブジェクトで指定してください|—|—|—|—|未|未|未翻訳|
|711fdc4bae6251f7|Code.gs:5598|エラー scoringLegacyValidateCommentTemplateStrict_|インポートデータが不正です: commentTemplate.|key|—|—|—|未|未|未翻訳|
|414c0becac261096|Code.gs:5608|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config はオブジェクトで指定してください|—|—|—|—|未|未|未翻訳|
|d57a88ee3d3d72ac|Code.gs:5620|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config.|key|—|—|—|未|未|未翻訳|
|8ab2c8eee52209f9|Code.gs:5625|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config.|req|—|—|—|未|未|未翻訳|
|3e819c973f9f4b6a|Code.gs:5625|文字列 scoringLegacyValidateImportedConfigStrict_|がありません|req|—|—|—|未|未|未翻訳|
|b2beb8d6c6a84ae5|Code.gs:5643|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config.colChecks は長さ5の配列で指定してください|—|—|—|—|未|未|未翻訳|
|3ea53c07375707b4|Code.gs:5653|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config.nameCol は列記号（A, AA など）で指定してください|—|—|—|—|未|未|未翻訳|
|172861645d93e8d8|Code.gs:5656|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config.commentCol は列記号（A, AA など）で指定してください|—|—|—|—|未|未|未翻訳|
|4778b9b9f159ab18|Code.gs:5687|エラー scoringParseImportedConfig_|インポートデータが不正です|—|—|—|—|未|未|未翻訳|
|9e482dfc3b6040fc|Code.gs:5693|エラー scoringParseImportedConfig_|インポートデータが不正です: meta はオブジェクトで指定してください|—|—|—|—|未|未|未翻訳|
|dcdfb63a26575b2f|Code.gs:5698|エラー scoringParseImportedConfig_|インポートデータが不正です: top-level の|topKey|—|—|—|未|未|未翻訳|
|5201e255506bf71c|Code.gs:5698|文字列 scoringParseImportedConfig_|は許可されていません|topKey|—|—|—|未|未|未翻訳|
|76f4b47d8169fc4b|Code.gs:5707|エラー scoringParseImportedConfig_|config が見つかりません|—|—|—|—|未|未|未翻訳|
|8fd946151867e3b8|Code.gs:5711|エラー scoringParseImportedConfig_|採点設定はUTF-8で8,000バイト以内にしてください。|—|—|—|—|未|未|未翻訳|
|b778daf0fc67b21e|Code.gs:5723|エラー scoringLegacyApiRestoreLatestConfigBackup_|復元可能なバックアップがありません|—|—|—|—|未|未|未翻訳|
|bc5029e206af005b|Code.gs:5729|エラー scoringLegacyApiRestoreLatestConfigBackup_|バックアップが破損しています|—|—|—|—|未|未|未翻訳|

## Administration.gs の移行候補（622件）

|ID|出典|利用場面|原文|変数|日本語修正|英語案|監査版|Neon|Opus|採否|
|---|---|---|---|---|---|---|---|---|---|---|
|7101a73c91e6c116|Administration.gs:3|画面|クラス一覧|—|—|—|—|未|未|未翻訳|
|1e0cdf67d9633af5|Administration.gs:3|画面|生徒一覧|—|—|—|—|未|未|未翻訳|
|eecc5ff2ea9085e7|Administration.gs:4|画面|対応表|—|—|—|—|未|未|未翻訳|
|9754e2099ae2c37e|Administration.gs:5|画面|評価データ|—|—|—|—|未|未|未翻訳|
|1ae5cb6f0263bf47|Administration.gs:5|画面|送信シート|—|—|—|—|未|未|未翻訳|
|edcd626fc8202b88|Administration.gs:5|画面|エラー|—|—|—|—|未|未|未翻訳|
|d1fade7f40f90353|Administration.gs:10|文字列|システム管理|—|—|—|—|未|未|未翻訳|
|ae769bd287306959|Administration.gs:11|文字列|種別|—|—|—|—|未|未|未翻訳|
|f5919af3f5de229e|Administration.gs:11|文字列|内容(JSON)|—|—|—|—|未|未|未翻訳|
|fa53ceb3d97f4b69|Administration.gs:30|エラー gradeParseIcs_|ICSは2MB以内で指定してください。|—|—|—|—|未|未|未翻訳|
|49e0bc07a5beb886|Administration.gs:32|エラー gradeParseIcs_|iCalendar形式ではありません。|—|—|—|—|未|未|未翻訳|
|1486a5f0be2bde7c|Administration.gs:35,37|エラー gradeParseIcs_|ICSの予定が不正です。|—|—|—|—|未|未|未翻訳|
|ffcbe12e4e69bb92|Administration.gs:39|エラー gradeParseIcs_|授業名または開始日時のない予定です。|—|—|—|—|未|未|未翻訳|
|fbf2fd3c5f34dc8b|Administration.gs:41|エラー gradeParseIcs_|ICSの日時が不正です。|—|—|—|—|未|未|未翻訳|
|b949e2f5def1eef1|Administration.gs:54|エラー gradeParseIcs_|繰り返し予定には未対応です。各授業を個別予定として書き出してください。|—|—|—|—|未|未|未翻訳|
|28a8cb21a0187501|Administration.gs:55|エラー gradeParseIcs_|ICSのタイムゾーンに対応していません。日本時間またはUTCで書き出してください。|—|—|—|—|未|未|未翻訳|
|1bcbc702d95ce1ac|Administration.gs:58|エラー gradeParseIcs_|ICSの予定が閉じられていません。|—|—|—|—|未|未|未翻訳|
|75221b131a6dedec|Administration.gs:59|エラー gradeParseIcs_|ICSに同じIDの異なる予定があります。|—|—|—|—|未|未|未翻訳|
|c5f07127e3a1937e|Administration.gs:80|画面 gradeBuild_|対象クラスが見つかりません:|id|—|—|—|未|未|未翻訳|
|f49fd0d14873fba6|Administration.gs:83|画面 gradeBuild_|対応するICS授業がありません。対応を選び直すか「ICSを使わない」を選んでください。|—|—|—|—|未|未|未翻訳|
|fdbb1e9aadaa30ee|Administration.gs:85|画面 gradeBuild_|名簿に同じメールの生徒が重複しています:|email|—|—|—|未|未|未翻訳|
|e2fc3704d039b5e0|Administration.gs:96|画面 gradeBuild_|以前の個別補正後に回答が変更されました。この回答の補正を再確認してください。|—|—|—|—|未|未|未翻訳|
|e1195e5fd900f424|Administration.gs:100|画面 gradeBuild_|生徒一覧にない回答です。名簿を確認してください:|email|—|—|—|未|未|未翻訳|
|f31815e417588591|Administration.gs:107|文字列 gradeBuild_|授業日が不明です。|—|—|—|—|未|未|未翻訳|
|748ba20bfed56831|Administration.gs:107|文字列 gradeBuild_|授業日が提出日より後です。|—|—|—|—|未|未|未翻訳|
|df7e5f8d1a2bf8b1|Administration.gs:107|文字列 gradeBuild_|ICSにない授業日です。扱いを選んでください。|—|—|—|—|未|未|未翻訳|
|2d312a117c64b479|Administration.gs:113|文字列 gradeBuild_|日付不明|—|—|—|—|未|未|未翻訳|
|981959d3bb7167d3|Administration.gs:155|文字列 gradeBuild_|重複した回答の採否と授業回を選んでください。|—|—|—|—|未|未|未翻訳|
|eaee8a45fcc8fb7a|Administration.gs:155|文字列 gradeBuild_|この日は複数の授業があるため、回答を使う授業回を選んでください。|—|—|—|—|未|未|未翻訳|
|17063467e09d296c|Administration.gs:155|文字列 gradeBuild_|以前の採否を見直し、この回答を使うか確認してください。|—|—|—|—|未|未|未翻訳|
|f9e7fd241e6fa880|Administration.gs:165|文字列 gradeBuild_|は保存途中です。採点画面で再保存し、情報更新してください。|source|—|—|—|未|未|未翻訳|
|31f562d26c548af8|Administration.gs:197|画面 gradeBuild_|先頭列「|header|—|—|—|未|未|未翻訳|
|7c000bca39cdc2d6|Administration.gs:197|文字列 gradeBuild_|」の値が回答ごとに異なります。出力値を選んでください。|header|—|—|—|未|未|未翻訳|
|45beb5463e6821c8|Administration.gs:203|画面 gradeBuild_|生徒一覧に対象クラスがありません。生徒一覧を取得してください。|—|—|—|—|未|未|未翻訳|
|ce5f595303cb1d9e|Administration.gs:216|文字列 gradeValidate_|成績出力の形式|—|—|—|—|未|未|未翻訳|
|cd4d6e52e269d648|Administration.gs:218|文字列 gradeValidate_|成績出力設定|—|—|—|—|未|未|未翻訳|
|b081d28515318406|Administration.gs:219|エラー gradeValidate_|対象クラス・並び順が不正です。|—|—|—|—|未|未|未翻訳|
|fe9fef7249b604d6|Administration.gs:220|エラー gradeValidate_|列または日付の形式が不正です。|—|—|—|—|未|未|未翻訳|
|1669912d2f76011c|Administration.gs:221|エラー gradeValidate_|期間の日付が不正です。|—|—|—|—|未|未|未翻訳|
|04c3096e5f7a1b9f|Administration.gs:222|エラー gradeValidate_|先頭列が不正です。|—|—|—|—|未|未|未翻訳|
|4009b00ffee8c7b2|Administration.gs:223|文字列 gradeValidate_|クラスの対応|—|—|—|—|未|未|未翻訳|
|4c2757af642bdff2|Administration.gs:224|エラー gradeValidate_|対応関係の形式が不正です。|—|—|—|—|未|未|未翻訳|
|bd64dc74abb59780|Administration.gs:225|エラー gradeValidate_|授業日一覧が不正です。|—|—|—|—|未|未|未翻訳|
|a1d98e7a769b4c60|Administration.gs:226|文字列 gradeValidate_|授業日|—|—|—|—|未|未|未翻訳|
|e906528d23c7b4d0|Administration.gs:226|エラー gradeValidate_|授業日の形式が不正です。|—|—|—|—|未|未|未翻訳|
|83c849772f06f310|Administration.gs:227|文字列 gradeValidate_|補正ルール|—|—|—|—|未|未|未翻訳|
|9f467c9ad6134ff2|Administration.gs:229|エラー gradeValidate_|授業回数が不正です。|—|—|—|—|未|未|未翻訳|
|c0acc2bfdde1d8bb|Administration.gs:230|文字列 gradeValidate_|授業回数|—|—|—|—|未|未|未翻訳|
|b6b0e7febbca7cbb|Administration.gs:230|エラー gradeValidate_|授業回数・日付が不正です。|—|—|—|—|未|未|未翻訳|
|6be8cd6e3f489f77|Administration.gs:231|エラー gradeValidate_|補正ルールが不正です。|—|—|—|—|未|未|未翻訳|
|315090ae0ac0e7e7|Administration.gs:232|エラー gradeValidate_|個別回答の識別情報が不正です。|—|—|—|—|未|未|未翻訳|
|2c99fc8021a16a32|Administration.gs:233|エラー gradeValidate_|クラス日付補正の形式が不正です。|—|—|—|—|未|未|未翻訳|
|977312ba9c55724e|Administration.gs:235|文字列 gradeValidate_|日付補正|—|—|—|—|未|未|未翻訳|
|5a696bbac2032b37|Administration.gs:236|エラー gradeValidate_|補正先の日付が不正です。|—|—|—|—|未|未|未翻訳|
|95ac0dc5195148cf|Administration.gs:237|エラー gradeValidate_|回答の形式が不正です。|—|—|—|—|未|未|未翻訳|
|c8eff422d72e862f|Administration.gs:238|エラー gradeValidate_|補正元が不正です。|—|—|—|—|未|未|未翻訳|
|f6f5506fe3f67308|Administration.gs:240|文字列 gradeValidate_|重複判断|—|—|—|—|未|未|未翻訳|
|66b4f9bbbdc73a78|Administration.gs:240|エラー gradeValidate_|重複判断が不正です。|—|—|—|—|未|未|未翻訳|
|938d9253642bca73|Administration.gs:240|文字列 gradeValidate_|授業割り当て|—|—|—|—|未|未|未翻訳|
|621690b0e5fdaee4|Administration.gs:240|エラー gradeValidate_|授業割り当てが不正です。|—|—|—|—|未|未|未翻訳|
|e93fa4afbe6dcd96|Administration.gs:241|文字列 gradeValidate_|先頭列の判断|—|—|—|—|未|未|未翻訳|
|c451490b425d6130|Administration.gs:241|エラー gradeValidate_|先頭列の判断が不正です。|—|—|—|—|未|未|未翻訳|
|d8154f4782350408|Administration.gs:242|エラー gradeValidate_|補正ルールの対象が重複しています。|—|—|—|—|未|未|未翻訳|
|ac0192a0e28d209a|Administration.gs:243|エラー gradeValidate_|成績出力設定が大きすぎます。期間別のプリセットに分けてください。|—|—|—|—|未|未|未翻訳|
|dd449e03d9f3fa9b|Administration.gs:253|エラー gradeReadStore_|成績出力の管理行が不正です。|—|—|—|—|未|未|未翻訳|
|3b43455c3a0add1c|Administration.gs:257|エラー gradeReadStore_|成績出力の保存内容が不完全です。JSONから復元してください。|—|—|—|—|未|未|未翻訳|
|0cd570eca20c60b1|Administration.gs:259|エラー gradeReadStore_|成績出力の保存内容が一致しません。|—|—|—|—|未|未|未翻訳|
|9f049e3f0aba75d2|Administration.gs:265|エラー gradeWriteStore_|成績出力設定が別の画面で変更されました。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|fab3604ddd698d3f|Administration.gs:266|エラー gradeWriteStore_|保存量が上限を超えました。不要なプリセットをJSONに退避して削除してください。|—|—|—|—|未|未|未翻訳|
|ed7118a8de0957e9|Administration.gs:289|エラー gradeWriteStore_|管理記録が移動または変更されました。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|b8e88172458b7c4e|Administration.gs:293|エラー gradeWriteStore_|管理記録の行数が変更されました。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|e29075fbdc915488|Administration.gs:300|エラー gradeWriteStore_|成績出力設定の保存を確認できません。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|dcf61ad60c92a65f|Administration.gs:342,1235,1238,3323,3328,3496,3594|文字列 gradeReadData_|メールアドレス|—|—|—|—|未|未|未翻訳|
|80c8b22c25d9d227|Administration.gs:342,1235,1238,3323,3499,3594|文字列 gradeReadData_|名前|—|—|—|—|未|未|未翻訳|
|5494b232434c90d4|Administration.gs:342,1235,1237,3319,3323,3329,3500,3604|文字列 gradeReadData_|コースID|—|—|—|—|未|未|未翻訳|
|f31ca211bc2ba394|Administration.gs:342|エラー gradeReadData_|生徒一覧に必要な列がありません:|k|—|—|—|未|未|未翻訳|
|b8c75e77d72993ad|Administration.gs:371|文字列 gradeReadData_|のクラス対応を設定の「対応表」で指定してください。|label|—|—|—|未|未|未翻訳|
|6c2da6ec49e25234|Administration.gs:372|文字列 gradeReadData_|のクラスが生徒一覧にありません。|label|—|—|—|未|未|未翻訳|
|af2f1a0143fdf889|Administration.gs:377|文字列 gradeReadData_|に選択した列がないか、列名が重複しています。|label|—|—|—|未|未|未翻訳|
|49ec2fa39084d73c|Administration.gs:379,1864,1988|文字列 gradeReadData_|タイムスタンプ|—|—|—|—|未|未|未翻訳|
|1acdddad917f0c51|Administration.gs:396|文字列 gradeReadData_|行|—|—|—|—|未|未|未翻訳|
|a49620e9d97cf8cb|Administration.gs:414|エラー gradeSave|補正する対象クラスを確認してください。|—|—|—|—|未|未|未翻訳|
|44e9d13315f5b9de|Administration.gs:425|エラー gradeSave|設定が変更されました。読み込み直してください。|—|—|—|—|未|未|未翻訳|
|e773eb7e33ab68a7|Administration.gs:430|エラー gradeSave|プリセット名は1〜100文字で入力してください。|—|—|—|—|未|未|未翻訳|
|64e8dadb7ab5e6fa|Administration.gs:436|エラー gradeSave|保存操作が不正です。|—|—|—|—|未|未|未翻訳|
|2987c105de6ddcb5|Administration.gs:451|エラー gradePreparePreview_|補正するクラスが生徒一覧にありません。|—|—|—|—|未|未|未翻訳|
|9f081bb757488d06|Administration.gs:484|エラー gradePreview|出力条件が変更されました。保存済みの設定を再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|587aa8a1d3376b8b|Administration.gs:487|エラー gradePreview|確認中に設定が変更されました。情報更新してください。|—|—|—|—|未|未|未翻訳|
|453ad1520a1580b5|Administration.gs:534|文字列 gradeMarkSheets_|の色付けを更新できませんでした。|label, message|—|—|—|未|未|未翻訳|
|39a837fa31cdced0|Administration.gs:544|エラー gradeCheckSheet_|成績出力の「出力前チェック」で情報更新してから再実行してください。|—|—|—|—|未|未|未翻訳|
|8502f4ced6a42504|Administration.gs:548|エラー gradeCheckSheet_|先に成績出力の対象と列を設定してください。|—|—|—|—|未|未|未翻訳|
|4d827b1cc1590939|Administration.gs:550|エラー gradeCheckSheet_|成績出力の回答シートを開いてください。|—|—|—|—|未|未|未翻訳|
|1eec924014db45ec|Administration.gs:553|エラー gradeCheckSheet_|この回答シートは成績出力の対象外です。|—|—|—|—|未|未|未翻訳|
|1602f96e27707bc8|Administration.gs:557|エラー gradeCheckSheet_|回答シートの列とクラスの対応を確認してください。|—|—|—|—|未|未|未翻訳|
|b0461b01ed6ed14d|Administration.gs:565|エラー gradeCheckSheet_|同日重複の回答行を選択してください。複数回の授業は出力前チェックで割り当ててください。|—|—|—|—|未|未|未翻訳|
|0194c70a4186fecf|Administration.gs:571|エラー gradeCheckSheet_|授業予定外の回答行を選択してください。|—|—|—|—|未|未|未翻訳|
|9c0572513ccfb324|Administration.gs:574|エラー gradeCheckSheet_|操作を確認してください。|—|—|—|—|未|未|未翻訳|
|feca17a8241459d2|Administration.gs:595|エラー gradeSheetMenu_|回答を1行選択してください。|—|—|—|—|未|未|未翻訳|
|da103a0a2d24844b|Administration.gs:597|文字列 gradeSheetMenu_|要確認|count|—|—|—|未|未|未翻訳|
|f0bd0bc09b61b2fe|Administration.gs:597|文字列 gradeSheetMenu_|件。色の付いた授業日を確認してください。|count|—|—|—|未|未|未翻訳|
|269bdad5b689f669|Administration.gs:597|文字列 gradeSheetMenu_|授業日の要確認 0件。|—|—|—|—|未|未|未翻訳|
|f5642449880a6e5e|Administration.gs:598|文字列 gradeSheetMenu_|｜ 成績出力|—|—|—|—|未|未|未翻訳|
|d7b86e96c865deb5|Administration.gs:599|文字列 gradeSheetMenu_|成績出力の確認ができませんでした|—|—|—|—|未|未|未翻訳|
|78fdab12bb0659cd|Administration.gs:608|エラー gradeResponseDetails|回答を指定してください。|—|—|—|—|未|未|未翻訳|
|814b93fef5053160|Administration.gs:610,612|エラー gradeResponseDetails|回答が変更されました。最新データで再確認してください。|—|—|—|—|未|未|未翻訳|
|cefa8c8bad9318e1|Administration.gs:616|文字列 gradeCsvName_|クラス|—|—|—|—|未|未|未翻訳|
|177259c1b482b2d3|Administration.gs:622|エラー gradeDownload|出力設定や採否が変更されました。出力前チェックで情報更新してください。|—|—|—|—|未|未|未翻訳|
|6cbc0aabf94a2256|Administration.gs:623|エラー gradeDownload|プレビュー後に回答・名簿・成績が変更されました。もう一度確認してください。|—|—|—|—|未|未|未翻訳|
|b8e143aaadbb79e0|Administration.gs:627|エラー gradeDownload|未解決の確認事項があります。先に確認してください。|—|—|—|—|未|未|未翻訳|
|fb3aa94b045ec7ad|Administration.gs:629|文字列 gradeDownload|成績出力.zip|—|—|—|—|未|未|未翻訳|
|f392604455413695|Administration.gs:637|エラー gradeExportConfiguration_|JSONが1MiBを超えました。プリセットを分けてください。|—|—|—|—|未|未|未翻訳|
|4ccb779583f6f156|Administration.gs:641|エラー gradeParseConfiguration_|成績出力JSONは1MiB以内で指定してください。|—|—|—|—|未|未|未翻訳|
|b693e86f52f509db|Administration.gs:642|文字列 gradeParseConfiguration_|成績出力JSON|—|—|—|—|未|未|未翻訳|
|6deefb355267817e|Administration.gs:643|エラー gradeParseConfiguration_|成績出力JSONの種類または版が不正です。|—|—|—|—|未|未|未翻訳|
|887a59da7f2153cb|Administration.gs:650|文字列 gradeMergeRules_|授業日:|id|—|—|—|未|未|未翻訳|
|e33a201e4d87c2d0|Administration.gs:650|画面 gradeMergeRules_|授業日|title|—|—|—|未|未|未翻訳|
|e865c15548c454a3|Administration.gs:656|文字列 gradeInspectConfiguration_|成績出力の新しいプリセットとして追加し、作業下書きに読み込みます。|—|—|—|—|未|未|未翻訳|
|b0208575f446d911|Administration.gs:656|文字列 gradeInspectConfiguration_|出力列・並び順・クラス対応を置き換えます。補正ルールは保持します。|—|—|—|—|未|未|未翻訳|
|7f33be35ce542560|Administration.gs:656|文字列 gradeInspectConfiguration_|授業日と補正ルールを追加・統合します。競合する対象は選択してください。|—|—|—|—|未|未|未翻訳|
|f0a5743e1c939884|Administration.gs:656|文字列 gradeInspectConfiguration_|名簿・回答・採点結果は含みません。クラス・列の対応を確認してから出力してください。|—|—|—|—|未|未|未翻訳|
|0b7ad86396e3c49c|Administration.gs:660|エラー gradeApplyConfiguration_|確認後に成績出力設定が変更されました。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|4ba884b83ba5b105|Administration.gs:661|文字列 gradeApplyConfiguration_|読み込み|new|—|—|—|未|未|未翻訳|
|ca6e79224091c081|Administration.gs:663|エラー gradeApplyConfiguration_|競合する補正ルールの扱いを選んでください。|—|—|—|—|未|未|未翻訳|
|9e2ee7982df1c201|Administration.gs:664|画面 gradeApplyConfiguration_|成績出力設定を読み込みました。成績出力タブで対応を確認してください。|—|—|—|—|未|未|未翻訳|
|eabb3b0cf00ed602|Administration.gs:690|エラー normalizeTemplateFormUrl_|ひな形フォームのURLが不正です。|—|—|—|—|未|未|未翻訳|
|e35281d64cc4d0da|Administration.gs:692|エラー normalizeTemplateFormUrl_|ひな形フォームの編集URLを指定してください。|—|—|—|—|未|未|未翻訳|
|bc5f21e2e7418f19|Administration.gs:711|文字列 managedSheet_|フォーム管理|—|—|—|—|未|未|未翻訳|
|9d2f01745bfdf4cb|Administration.gs:712|エラー managedSheet_|システム管理とフォーム管理が両方あります。自動統合はできません。内容を確認してください。|—|—|—|—|未|未|未翻訳|
|671b541bcb243aad|Administration.gs:714|エラー managedSheet_|フォーム管理シートの構成が異なります。|—|—|—|—|未|未|未翻訳|
|fe3fdb7918a0bd08|Administration.gs:724|エラー managedSheet_|システム管理シートの構成が異なります。既存データは変更していません。|—|—|—|—|未|未|未翻訳|
|70fb33a8df4a320b|Administration.gs:739,755|エラー getManagedRecords_|システム管理の記録形式・IDが不正です。|—|—|—|—|未|未|未翻訳|
|64dfd905f29d7045|Administration.gs:753|エラー getManagedRecords_|システム管理の記録を読み取れません。|—|—|—|—|未|未|未翻訳|
|f2bad1dfe7ef1a13|Administration.gs:759|文字列 getManagedRecords_|資料が削除されたため予約確認を停止しました。|—|—|—|—|未|未|未翻訳|
|4078afb40585b6c7|Administration.gs:760|文字列 getManagedRecords_|資料の予約が解除されたため予約確認を停止しました。|—|—|—|—|未|未|未翻訳|
|fe890841a4c22659|Administration.gs:771|エラー assertManagedOwner_|別の運用の記録です。複製元のフォーム・投稿は操作できません。|—|—|—|—|未|未|未翻訳|
|256e0ce713a1c76c|Administration.gs:777,1673,2706|エラー loadManagedRecord_|管理対象の記録がありません。|—|—|—|—|未|未|未翻訳|
|14babedec5524d2e|Administration.gs:779,2707|エラー loadManagedRecord_|記録が更新されました。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|2a07e091c944f5c2|Administration.gs:793|エラー saveManagedRecord_|管理情報が大きすぎます。説明文・対象を短くしてください。|—|—|—|—|未|未|未翻訳|
|3389429ab66f7e85|Administration.gs:800|エラー saveManagedRecord_|システム管理の記録位置が変更されました。|—|—|—|—|未|未|未翻訳|
|6acfe897930433c2|Administration.gs:812|エラー createTemplateForm|ひな形作成の識別情報が不正です。画面を開き直してください。|—|—|—|—|未|未|未翻訳|
|71c6cd5976d6dd7b|Administration.gs:828|エラー createTemplateForm|ひな形の作成結果を確認できません。二重作成を防ぐため停止しました。マイドライブの「turret ひな形」を確認し、作成済みなら編集URLを入力してください。|—|—|—|—|未|未|未翻訳|
|b7d590bf7dc4a5ae|Administration.gs:831|エラー createTemplateForm|turretスプレッドシートの保存先フォルダを取得できません。Driveの配置とアクセス権を確認してください。|—|—|—|—|未|未|未翻訳|
|c484e9b6632af76d|Administration.gs:840|エラー createTemplateForm|ひな形は作成済みですが履歴を保存できませんでした。次の編集URLを入力してください：|editUrl|—|—|—|未|未|未翻訳|
|7190dc93ac02c696|Administration.gs:860|エラー initializeTemplateForm_|ひな形の設問が変更されています。編集画面で授業日の項目を確認してください。|—|—|—|—|未|未|未翻訳|
|1be13c45d5f0425e|Administration.gs:870|エラー initializeTemplateForm_|ひな形は作成済みですが初期設定が完了していません。同じ画面から再試行してください。編集URL：https://docs.google.com/forms/d/|formId|—|—|—|未|未|未翻訳|
|1749a33e2ce04447|Administration.gs:888|エラー placeTemplateForm_|ひな形は作成済みですが、同じフォルダへの配置完了を確認できません。フォルダのアクセス権を確認し、同じ画面で再試行してください。編集URL：|editUrl|—|—|—|未|未|未翻訳|
|1fb52b223bc995b2|Administration.gs:895|エラー getReturnCourseLink|対象クラスを確認してください。|—|—|—|—|未|未|未翻訳|
|b480ab12d0dbfb83|Administration.gs:915|エラー formConsoleDataUnlocked_|履歴のページ番号が不正です。|—|—|—|—|未|未|未翻訳|
|b499522c119d6a9b|Administration.gs:945|エラー getManagedPublicationStatus|確認する資料の指定が不正です。|—|—|—|—|未|未|未翻訳|
|145c4a097ea463ac|Administration.gs:960|画面 getFormSetupProgress_|フォームを準備|—|—|—|—|未|未|未翻訳|
|5b4e58b72f0a23fc|Administration.gs:961|画面 getFormSetupProgress_|資料を投稿|—|—|—|—|未|未|未翻訳|
|86bc5fd693db376e|Administration.gs:963|文字列 getFormSetupProgress_|既存の回答先を登録済み|—|—|—|—|未|未|未翻訳|
|46734afb0066fda8|Administration.gs:964|文字列 getFormSetupProgress_|既存フォームの共有はClassroom側で確認してください|—|—|—|—|未|未|未翻訳|
|3cbfe71155bb9512|Administration.gs:964|文字列 getFormSetupProgress_|フォームの準備後に投稿します|—|—|—|—|未|未|未翻訳|
|5c838567fa36433c|Administration.gs:966|文字列 getFormSetupProgress_|件のフォームが更新途中です|updating|—|—|—|未|未|未翻訳|
|1be1e1b3b488f2a6|Administration.gs:966|文字列 getFormSetupProgress_|一覧の更新再開ボタンでフォーム・設定の更新を完了してください|—|—|—|—|未|未|未翻訳|
|51001ed7fa47f5ea|Administration.gs:971|文字列 getFormSetupProgress_|件のフォームが準備途中です|unfinished|—|—|—|未|未|未翻訳|
|c6453ccc074414cc|Administration.gs:971|文字列 getFormSetupProgress_|フォームと回答先を準備済み|—|—|—|—|未|未|未翻訳|
|874f56bd48601004|Administration.gs:971|文字列 getFormSetupProgress_|回答先の登録を確認してください|—|—|—|—|未|未|未翻訳|
|033533deb17fff21|Administration.gs:972|文字列 getFormSetupProgress_|件の資料を投稿済み|length|—|—|—|未|未|未翻訳|
|ff62a9a6b1adeeca|Administration.gs:972|文字列 getFormSetupProgress_|件を予約済み|scheduled|—|—|—|未|未|未翻訳|
|506b1e73ee97e8f1|Administration.gs:972|文字列 getFormSetupProgress_|・結果の照合が必要です|—|—|—|—|未|未|未翻訳|
|6505a4b74ebc56ab|Administration.gs:979|エラー managedId_|フォーム・フォルダのURLまたはIDを確認してください。|—|—|—|—|未|未|未翻訳|
|03f994d2726f524c|Administration.gs:984|エラー normalizeFormSetup_|作成設定がありません。|—|—|—|—|未|未|未翻訳|
|4f433cce21dd40fe|Administration.gs:986|エラー normalizeFormSetup_|ひな形の設定画面でメールアドレスの収集が「確認済み」であることを確認し、確認欄にチェックしてください。|—|—|—|—|未|未|未翻訳|
|e214f5fafd234ad1|Administration.gs:996|エラー normalizeFormSetup_|入力を確認してください:|key|—|—|—|未|未|未翻訳|
|2c1594413db113b2|Administration.gs:998,1580|エラー normalizeFormSetup_|フォーム名に {class_label} を含めてください。|class_label|—|—|—|未|未|未翻訳|
|acd03ec2a104be15|Administration.gs:1002|エラー normalizeFormSetup_|列名が重複しています。|—|—|—|—|未|未|未翻訳|
|b46f646ef66c441c|Administration.gs:1005|エラー normalizeFormSetup_|学校ドメインまたは回答を許可するメールを入力してください。|—|—|—|—|未|未|未翻訳|
|c5b3ccdacc0adf41|Administration.gs:1007|エラー normalizeFormSetup_|回答者の指定が不正です。個人アカウントはメールで指定してください。|—|—|—|—|未|未|未翻訳|
|f3b2f3193946bf36|Administration.gs:1015|エラー normalizeManagedChoices_|入力用プルダウンの選択肢は文字列または配列で指定してください。|—|—|—|—|未|未|未翻訳|
|555522ac3beed05e|Administration.gs:1017|エラー normalizeManagedChoices_|選択肢は文字列で入力してください。|—|—|—|—|未|未|未翻訳|
|b05111251a17d73d|Administration.gs:1019|エラー normalizeManagedChoices_|選択肢は30個以内・各150文字以内にしてください。|—|—|—|—|未|未|未翻訳|
|23755a06cb7438a3|Administration.gs:1026|エラー publicationJob_|記録の版を確認できません。|—|—|—|—|未|未|未翻訳|
|6b459af91a2bdc13|Administration.gs:1030|エラー publicationJob_|新規投稿できません。投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|d5045d95c66c38da|Administration.gs:1033|エラー publicationJob_|日時の項目が不正です。|—|—|—|—|未|未|未翻訳|
|5a3736f12c7c271c|Administration.gs:1036|エラー publicationJob_|公開済みの日時変更はできません。予約取消は個別操作で実行してください。|—|—|—|—|未|未|未翻訳|
|c44722b1f46ae303|Administration.gs:1058|エラー publicationBatch_|対象クラスの件数・重複を確認してください。|—|—|—|—|未|未|未翻訳|
|415bd0bc686ca1a1|Administration.gs:1092|エラー runPublicationEdits|確認内容が変わりました。再確認してください。|—|—|—|—|未|未|未翻訳|
|e69927183c9f5031|Administration.gs:1093|エラー runPublicationEdits|フォームのメール収集が「確認済み」であることを確認してください。|—|—|—|—|未|未|未翻訳|
|ffefc2d1cdbf48a0|Administration.gs:1111|エラー normalizeManagedColumns_|追加列は50列以内の配列で指定してください。|—|—|—|—|未|未|未翻訳|
|1b098cbf9db0466d|Administration.gs:1113|エラー normalizeManagedColumns_|追加列の名前を1〜150文字で入力してください。|—|—|—|—|未|未|未翻訳|
|035e111f7d52f7b4|Administration.gs:1130|エラー managedSourceConfig_|既存の列設定と一致しません:|pair|—|—|—|未|未|未翻訳|
|780c33950afb63fe|Administration.gs:1130|文字列 managedSourceConfig_|。「列と項目」で確認してください。|—|—|—|—|未|未|未翻訳|
|87b4f15e7f4be9d5|Administration.gs:1219,1637,1777|エラー validateResponderAccess_|フォームのメール収集を有効にしてください。|—|—|—|—|未|未|未翻訳|
|1a78cd7e3912d989|Administration.gs:1224|エラー validateResponderAccess_|指定外または確認できない回答者権限があります。回答範囲を確認してください。|—|—|—|—|未|未|未翻訳|
|713f59fe2e2703fa|Administration.gs:1227|エラー validateResponderAccess_|対象クラスの生徒全員に回答権限がありません。生徒一覧と回答範囲を確認してください。|—|—|—|—|未|未|未翻訳|
|f817e6c67d6d7b12|Administration.gs:1235|エラー managedRoster_|生徒一覧を取得してください。|—|—|—|—|未|未|未翻訳|
|e98637a88050d211|Administration.gs:1237,3318,3500|文字列 managedRoster_|除外(1)|—|—|—|—|未|未|未翻訳|
|3c8e16a7607f1734|Administration.gs:1248,1999|エラー previewFormSetupUnlocked_|設定が更新されました。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|d58279e89a72fb73|Administration.gs:1253|エラー previewFormSetupUnlocked_|列の設定が途中です。列の設定を再開してください。|—|—|—|—|未|未|未翻訳|
|54373fc3bec92ec0|Administration.gs:1261|エラー previewFormSetupUnlocked_|ひな形を新しい公開方式のフォームへ更新してください。|—|—|—|—|未|未|未翻訳|
|e41c15fc4ac64d13|Administration.gs:1262|エラー previewFormSetupUnlocked_|ひな形のメール収集を有効にしてください。|—|—|—|—|未|未|未翻訳|
|17d151b2b241eb20|Administration.gs:1268|エラー previewFormSetupUnlocked_|回答タブ名が重複または不正です:|sheetName|—|—|—|未|未|未翻訳|
|d8aec3344017359a|Administration.gs:1273|エラー previewFormSetupUnlocked_|回答タブ名が別の作成記録と重複しています:|sheetName|—|—|—|未|未|未翻訳|
|a83ac941ee26c62a|Administration.gs:1278|エラー previewFormSetupUnlocked_|回答タブ名が重複または作成記録と一致しません:|sheetName|—|—|—|未|未|未翻訳|
|9c29775c57c565e8|Administration.gs:1286|文字列 previewFormSetupUnlocked_|の作成・投稿結果を一覧から照合してください。|className|—|—|—|未|未|未翻訳|
|3e6b9f088266bcfd|Administration.gs:1291|文字列 previewFormSetupUnlocked_|の生徒一覧を取得してください。|className|—|—|—|未|未|未翻訳|
|0249b237dbbb8e76|Administration.gs:1294|文字列 previewFormSetupUnlocked_|の生徒を回答許可の範囲に含めてください。|className|—|—|—|未|未|未翻訳|
|7e23b1d6ce00fbaf|Administration.gs:1312|エラー beginFormSetup|プレビュー後に設定が更新されました。再確認してください。|—|—|—|—|未|未|未翻訳|
|56a633bfadc3f20b|Administration.gs:1320|エラー beginFormSetup|管理対象の記録がありません。作成内容を再確認してください。|—|—|—|—|未|未|未翻訳|
|922dfcb8206251f5|Administration.gs:1353|エラー managedAnswerSheet_|登録済み回答タブが見つかりません。|—|—|—|—|未|未|未翻訳|
|227b7bf123ef69d1|Administration.gs:1381|エラー prepareFormTarget|フォーム作成結果が未確認です。Driveを確認し、作成済みフォームIDを照合してください。|—|—|—|—|未|未|未翻訳|
|f01b38f98ed4b943|Administration.gs:1386|エラー prepareFormTarget|作成したフォームIDを確認できません。作成結果の照合が必要です。|—|—|—|—|未|未|未翻訳|
|ce584d60f61c257b|Administration.gs:1390|エラー prepareFormTarget|フォームの公開方式を確認してください。|—|—|—|—|未|未|未翻訳|
|856441b8c840057b|Administration.gs:1400|エラー prepareFormTarget|回答先が別のスプシです。フォームの設定を確認してください。|—|—|—|—|未|未|未翻訳|
|f06c5bb860044514|Administration.gs:1408|文字列 prepareFormTarget|回答タブの生成待ちです。「準備を続ける」で再確認してください。|—|—|—|—|未|未|未翻訳|
|f5ff76bb5d7a7a54|Administration.gs:1411|エラー prepareFormTarget|同名の回答タブがあります。|—|—|—|—|未|未|未翻訳|
|ed2ffc03a4801d08|Administration.gs:1414|エラー prepareFormTarget|回答タブにメール列「|emailHeader|—|—|—|未|未|未翻訳|
|ec9d75d061860fc5|Administration.gs:1414|文字列 prepareFormTarget|」がありません。列名を確認してください。|emailHeader|—|—|—|未|未|未翻訳|
|7faa9fea38b8fcf4|Administration.gs:1415|エラー prepareFormTarget|フォームの質問見出しが重複しています。|—|—|—|—|未|未|未翻訳|
|df0db2c1c85614f2|Administration.gs:1422|エラー prepareFormTarget|追加列と質問名が重複しています。|—|—|—|—|未|未|未翻訳|
|ec830c0f4ebf2cad|Administration.gs:1425|エラー prepareFormTarget|準備中にフォームの質問列が変更されました。回答タブを確認してください。|—|—|—|—|未|未|未翻訳|
|01180ad60529da70|Administration.gs:1428|エラー prepareFormTarget|追加列の配置が変わっています。|—|—|—|—|未|未|未翻訳|
|ecfdb34de92f2b92|Administration.gs:1454|エラー managedFormCopyMatches_|作成結果の検索が未完了、または複数のフォームが見つかりました。一意に確認できないため再作成しません。Driveを確認してから再度照合してください。|—|—|—|—|未|未|未翻訳|
|8ad987681db1ff3f|Administration.gs:1455|エラー managedFormCopyMatches_|保存済みのフォームIDがあります。再作成せず、Driveのフォームを確認してください。|—|—|—|—|未|未|未翻訳|
|3c734a405d1a19bd|Administration.gs:1462|エラー reconcileManagedForm|フォームの作成記録ではありません。|—|—|—|—|未|未|未翻訳|
|ba254be3a48be282|Administration.gs:1464|エラー reconcileManagedForm|先に作成結果を照合し、最新の状態で再作成を確認してください。|—|—|—|—|未|未|未翻訳|
|4dc68d846244136e|Administration.gs:1472|文字列 reconcileManagedForm|作成済みフォームが見つかりません。少し待って再度照合してください。保存先フォルダにもフォームがなく、前回の実行が終了している場合は「このフォームだけ再作成」を選んでください。|—|—|—|—|未|未|未翻訳|
|f9b4f05fd2bb316e|Administration.gs:1486|文字列 registerManagedSource_|turret作成|—|—|—|—|未|未|未翻訳|
|5aaf0bdfd741bc02|Administration.gs:1493,1575|エラー managedTopicName_|トピックの入力を確認してください。|—|—|—|—|未|未|未翻訳|
|9528be3ca0538f6f|Administration.gs:1495|エラー managedTopicName_|トピック名は100文字以内で指定してください。|—|—|—|—|未|未|未翻訳|
|4ca6ecdbbac45b8e|Administration.gs:1508|エラー managedMaterialTopics_|トピック一覧を確認できません。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|7c69594b17a5f5e0|Administration.gs:1510|エラー managedMaterialTopics_|トピック一覧の形式を確認できません。|—|—|—|—|未|未|未翻訳|
|a42604dbcff6b478|Administration.gs:1512|エラー managedMaterialTopics_|トピック名またはIDが重複しています。Classroomで一意にしてから再確認してください。|—|—|—|—|未|未|未翻訳|
|d574067d60ee2e2d|Administration.gs:1516|エラー managedMaterialTopics_|トピック一覧の続きが不正です。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|0344e25ef10cc635|Administration.gs:1526,1529|エラー getManagedMaterialTopics|先に対象クラスを選択してください。|—|—|—|—|未|未|未翻訳|
|b752147bb8a5cb95|Administration.gs:1553|エラー resolveManagedSettingsTopic_|トピックが更新されています。Classroomのトピックを確認してください。|—|—|—|—|未|未|未翻訳|
|54d5f9618908455f|Administration.gs:1558|エラー resolveManagedSettingsTopic_|選択したトピックが見つかりません。Classroomのトピックを確認してください。|—|—|—|—|未|未|未翻訳|
|ff0df1655f2196da|Administration.gs:1559|エラー resolveManagedSettingsTopic_|トピック作成の確認が必要です。|—|—|—|—|未|未|未翻訳|
|4dc6490415ee392c|Administration.gs:1560|エラー resolveManagedSettingsTopic_|トピックの作成結果が未確認です。Classroomで同名トピックを確認し、設定の更新を再開してください。自動では再作成しません。|—|—|—|—|未|未|未翻訳|
|c48348dcc0c15581|Administration.gs:1563|エラー resolveManagedSettingsTopic_|作成したトピックを確認できません。設定の更新を再開して結果を照合してください。|—|—|—|—|未|未|未翻訳|
|48be64d750dc486c|Administration.gs:1570|エラー managedSettingsPlan_|変更する設定がありません。|—|—|—|—|未|未|未翻訳|
|d497949b65b9d58b|Administration.gs:1572|エラー managedSettingsPlan_|変更できない設定が含まれています。|—|—|—|—|未|未|未翻訳|
|be964f38f2050029|Administration.gs:1573|エラー managedSettingsPlan_|トピックの変更指定を確認してください。|—|—|—|—|未|未|未翻訳|
|e260d1f0191dff8e|Administration.gs:1577,1577,1653,1653|文字列 managedSettingsPlan_|（空欄）|—|—|—|—|未|未|未翻訳|
|c2a890baeec9807c|Administration.gs:1579|エラー managedSettingsPlan_|入力を確認してください：|k|—|—|—|未|未|未翻訳|
|f1bb6482bf01ac81|Administration.gs:1585|文字列 managedSettingsPlan_|フォーム名|—|—|—|—|未|未|未翻訳|
|21c4d21ca4cd9124|Administration.gs:1585|文字列 managedSettingsPlan_|資料タイトル|—|—|—|—|未|未|未翻訳|
|21917938b4c0b5bc|Administration.gs:1585|文字列 managedSettingsPlan_|資料の本文|—|—|—|—|未|未|未翻訳|
|9bf205399c8c6509|Administration.gs:1585|文字列 managedSettingsPlan_|トピック|—|—|—|—|未|未|未翻訳|
|47fd2fff67d1dcd8|Administration.gs:1589|エラー managedSettingsPlan_|クラスの表記を確認してください。|—|—|—|—|未|未|未翻訳|
|e5c5f01326da12e7|Administration.gs:1591|文字列 managedSettingsPlan_|クラスの表記|—|—|—|—|未|未|未翻訳|
|10c86e8eae5df00d|Administration.gs:1597|エラー managedSettingsPlan_|展開後のタイトルを確認してください。|—|—|—|—|未|未|未翻訳|
|522df89bafcc8cff|Administration.gs:1601|エラー managedSettingsPlan_|回答者の指定が不正です。学校ドメインまたは個別メールを指定してください。|—|—|—|—|未|未|未翻訳|
|0346506b938d562f|Administration.gs:1602|文字列 managedSettingsPlan_|回答許可ドメイン|—|—|—|—|未|未|未翻訳|
|3b604621d619be3e|Administration.gs:1602|文字列 managedSettingsPlan_|回答許可メール|—|—|—|—|未|未|未翻訳|
|ad570077e6455a4a|Administration.gs:1617|エラー assertManagedSettingsEditable_|フォームの準備と投稿結果の照合を完了してください。|—|—|—|—|未|未|未翻訳|
|4f0ea8dab48ee9af|Administration.gs:1618|エラー assertManagedSettingsEditable_|更新が途中です。フォーム・列・設定の更新を再開して完了してください。|—|—|—|—|未|未|未翻訳|
|c1c8e85149e702b5|Administration.gs:1623|エラー managedSettingsAccess_|対象クラスの生徒全員を回答許可の範囲に含めてください。|—|—|—|—|未|未|未翻訳|
|1bd815fc4a85d36c|Administration.gs:1640|エラー managedSettingsSnapshot_|回答者権限を安全に変更できません。フォーム画面で権限を確認してください。|—|—|—|—|未|未|未翻訳|
|37201ef4f06e37dd|Administration.gs:1645,1788|エラー managedSettingsSnapshot_|資料の投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|00a3deacdf9bec37|Administration.gs:1653|文字列 managedSettingsSnapshot_|Classroom の資料タイトル|—|—|—|—|未|未|未翻訳|
|0b7ec073ee382137|Administration.gs:1653|文字列 managedSettingsSnapshot_|Classroom の資料本文|—|—|—|—|未|未|未翻訳|
|9939fcaabcbaeb86|Administration.gs:1662|文字列 managedSettingsSnapshot_|トピック：Classroom トピックID|topicId|—|—|—|未|未|未翻訳|
|3aab14fd2e7035f3|Administration.gs:1662|文字列 managedSettingsSnapshot_|→ （空欄）|topicId|—|—|—|未|未|未翻訳|
|5824f440038d7188|Administration.gs:1670|エラー previewManagedFormSettings|対象フォームを1〜100件選択してください。|—|—|—|—|未|未|未翻訳|
|7ba6ad7d32eee258|Administration.gs:1674|エラー previewManagedFormSettings|記録が更新されました。編集を開き直してください。|—|—|—|—|未|未|未翻訳|
|e08551745c9b5c2f|Administration.gs:1678,1712|エラー previewManagedFormSettings|共通文面は投稿設定の保存と同時に登録してください。|—|—|—|—|未|未|未翻訳|
|cc0e93025311e9c9|Administration.gs:1689|エラー assertManagedMaterialSettingsPatch_|投稿設定では投稿タイトル・投稿文・トピックだけを保存してください。|—|—|—|—|未|未|未翻訳|
|3b3ae256c49b0fd1|Administration.gs:1693|エラー runManagedMaterialSettingsBatch|一括登録の対象を1〜10件指定してください。|—|—|—|—|未|未|未翻訳|
|1153084a5031128f|Administration.gs:1696|エラー runManagedMaterialSettingsBatch|一括登録の対象または確認内容が不正です。|—|—|—|—|未|未|未翻訳|
|b9ce081548374e65|Administration.gs:1723|エラー runManagedFormSettings|確認後に設定・フォーム・資料・トピックが更新されました。再確認してください。|—|—|—|—|未|未|未翻訳|
|e416c2f962d5ed87|Administration.gs:1724|エラー runManagedFormSettings|不足するトピックを作成する確認が必要です。|—|—|—|—|未|未|未翻訳|
|23e726984cbd002e|Administration.gs:1769|エラー resumeManagedFormSettingsUnlocked_|更新途中に手動変更されています。元の値または確認した値へ戻してから設定の更新を再開してください。|—|—|—|—|未|未|未翻訳|
|3d11d2d43ea2167a|Administration.gs:1781|エラー resumeManagedFormSettingsUnlocked_|更新途中に回答者権限が変更されています。フォーム画面で確認してください。|—|—|—|—|未|未|未翻訳|
|9a72cf250b806a74|Administration.gs:1826|エラー assertNoPendingColumns_|列の設定が途中です。「列の設定」で再開してください。|—|—|—|—|未|未|未翻訳|
|c11e76c31b44525c|Administration.gs:1850|エラー saveCommonColumns_|設定が変更されました。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|888c3e3f85899398|Administration.gs:1854|エラー saveCommonColumns_|turretで作成した回答タブがありません。手動接続の回答シートにはスプレッドシートで列を追加してください。|—|—|—|—|未|未|未翻訳|
|eccbf2fd2d6b369a|Administration.gs:1855|エラー saveCommonColumns_|回答列が変更されました。列名候補を再取得してください。|—|—|—|—|未|未|未翻訳|
|f4226d74cf5b780c|Administration.gs:1857|エラー saveCommonColumns_|新しい列名が不正です。|—|—|—|—|未|未|未翻訳|
|290e6a28f4a9f629|Administration.gs:1859|エラー saveCommonColumns_|回答シートの列名が重複しています。|—|—|—|—|未|未|未翻訳|
|cabadf94e137958c|Administration.gs:1860|エラー saveCommonColumns_|採点済み判定に使う列を取り込み項目にも登録してください。|—|—|—|—|未|未|未翻訳|
|e9f30570649a0171|Administration.gs:1861|エラー saveCommonColumns_|評価変換表を設定してください。|—|—|—|—|未|未|未翻訳|
|d6264f271c975d9d|Administration.gs:1863|エラー saveCommonColumns_|作成候補の列を登録してください：|h|—|—|—|未|未|未翻訳|
|91321a980140ab3e|Administration.gs:1865|エラー saveCommonColumns_|既存列・質問列・システム列と重複しています：|h|—|—|—|未|未|未翻訳|
|ca6e83ddfc202112|Administration.gs:1880|エラー resumeCommonColumns|列設定の記録が更新されました。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|4956e7c9cea095cf|Administration.gs:1890|エラー finishCommonColumns_|列設定の途中で管理設定が変更されました。以前の設定を確認してください。|—|—|—|—|未|未|未翻訳|
|23816f5de6ba9f38|Administration.gs:1892|エラー finishCommonColumns_|設定データが大きすぎます。取り込み項目を減らしてください。|—|—|—|—|未|未|未翻訳|
|aa7984de441c6f39|Administration.gs:1902|エラー finishCommonColumns_|送信履歴がある列は削除・改名できません。既存の送信シートの列名を確認してください。|—|—|—|—|未|未|未翻訳|
|00982a05dba4bb70|Administration.gs:1907|エラー finishCommonColumns_|準備または投稿確認が途中の回答タブがあります。「フォームを準備」「資料を投稿」で状態を確認してください。|—|—|—|—|未|未|未翻訳|
|c3c11551671c2581|Administration.gs:1911|文字列 finishCommonColumns_|の更新を再開してください。|sheetName|—|—|—|未|未|未翻訳|
|55ba5f9e2a0b61a2|Administration.gs:1912|エラー finishCommonColumns_|回答タブが重複しています。|—|—|—|—|未|未|未翻訳|
|afe5f0305920731f|Administration.gs:1914|エラー finishCommonColumns_|送信状態列が設定と一致しません。|—|—|—|—|未|未|未翻訳|
|2a5075404ad03ca0|Administration.gs:1918|文字列 finishCommonColumns_|の列がありません：|sheetName, join|—|—|—|未|未|未翻訳|
|5e91cb5f3c638ba5|Administration.gs:1918|文字列 finishCommonColumns_|。既存の質問を選ぶか「新規作成」で追加してください。|—|—|—|—|未|未|未翻訳|
|e060eacac8ce11ad|Administration.gs:1919|文字列 finishCommonColumns_|の質問列が変更されました。|sheetName|—|—|—|未|未|未翻訳|
|226aa1d311e719af|Administration.gs:1924|文字列 finishCommonColumns_|の管理情報が大きすぎます。追加列を減らしてください。|sheetName|—|—|—|未|未|未翻訳|
|cb14a177b1c13921|Administration.gs:1933|エラー finishCommonColumns_|対象フォームまたは質問列が変更されました。元の構成を確認してください。|—|—|—|—|未|未|未翻訳|
|3b7674a9885adc86|Administration.gs:1942|エラー finishCommonColumns_|保存中に回答列が変更されました。|—|—|—|—|未|未|未翻訳|
|1d5b6590a91c6246|Administration.gs:1958|エラー finishCommonColumns_|列の設定が途中です。「列の設定を再開」で続けてください。|String|—|—|—|未|未|未翻訳|
|658c5d788b40fe17|Administration.gs:1980,2453|エラー responseColumnsContext_|設定の更新を再開して完了してください。|—|—|—|—|未|未|未翻訳|
|e329855924a1bcc3|Administration.gs:1981|エラー responseColumnsContext_|フォーム更新を完了してから列を設定してください。|—|—|—|—|未|未|未翻訳|
|42a08dff9cf30d1e|Administration.gs:1989|エラー validateResponseColumns_|名前・送信状態などの必要な列を確認してください。|—|—|—|—|未|未|未翻訳|
|f6acadd9b5b0495b|Administration.gs:1992|エラー validateResponseColumns_|追加する列名が重複しています。|—|—|—|—|未|未|未翻訳|
|1f00ad4f6e7de94f|Administration.gs:1993|エラー validateResponseColumns_|システム列やフォームの質問列は追加列に指定できません。|—|—|—|—|未|未|未翻訳|
|2eda93eefc897ae3|Administration.gs:2000|エラー previewResponseColumnsUnlocked_|対象の回答タブを1〜100件選択してください。|—|—|—|—|未|未|未翻訳|
|2376e89d024cd278|Administration.gs:2002|エラー previewResponseColumnsUnlocked_|列名のみの設定は真偽値で指定してください。|—|—|—|—|未|未|未翻訳|
|ad336f793f346e0b|Administration.gs:2003|エラー previewResponseColumnsUnlocked_|列名のみの設定では入力用の選択肢は指定できません。|—|—|—|—|未|未|未翻訳|
|45b9df7ccf482c66|Administration.gs:2004|エラー previewResponseColumnsUnlocked_|追加する列を入力してください。|—|—|—|—|未|未|未翻訳|
|6c5984a0fe94a5e1|Administration.gs:2007|エラー previewResponseColumnsUnlocked_|列の設定が途中です。「列の設定を再開」を実行してください。|—|—|—|—|未|未|未翻訳|
|7087e61e2fa35822|Administration.gs:2022|エラー applyResponseColumns|確認後に回答列や設定が変更されました。再確認してください。|—|—|—|—|未|未|未翻訳|
|c2976d8f58c63a05|Administration.gs:2052|エラー finishResponseColumns_|列の設定中に回答列が変更されました。見出しを確認してください。|—|—|—|—|未|未|未翻訳|
|74be7adacffa22d4|Administration.gs:2080|エラー finishResponseColumns_|追加列の保存結果を確認できません。列の設定を再開してください。|—|—|—|—|未|未|未翻訳|
|5d88325caa33569f|Administration.gs:2107|エラー managedNameColumns_|名前の自動表示に必要な列が不足または重複しています:|header|—|—|—|未|未|未翻訳|
|4babf2f7a85f7abb|Administration.gs:2109|エラー managedNameColumns_|メール列と名前列は別の列を指定してください。|—|—|—|—|未|未|未翻訳|
|1c86be27b708431d|Administration.gs:2131|エラー installManagedNameFormula_|生徒一覧の列が不足または重複しています:|header|—|—|—|未|未|未翻訳|
|e6a88f72618761a1|Administration.gs:2154|エラー installManagedNameFormula_|名前列の|slice|—|—|—|未|未|未翻訳|
|7ac47c46cc390666|Administration.gs:2154|文字列 installManagedNameFormula_|行に、独自の数式または名簿と異なる名前があります。既存の内容は変更していません。必要な名前を生徒一覧へ反映し、独自数式は別の場所へ保管してから再実行してください。|—|—|—|—|未|未|未翻訳|
|4754d7fbae82b719|Administration.gs:2163|エラー installManagedNameFormula_|名前の自動表示の設定と復旧を確認できません。回答タブの名前列を確認してください。|—|—|—|—|未|未|未翻訳|
|b33f7ba403808c97|Administration.gs:2165|エラー installManagedNameFormula_|名前の自動表示を設定できませんでした。名前列の数式・テーブル設定を確認してください。|—|—|—|—|未|未|未翻訳|
|0f1090661621848a|Administration.gs:2172|エラー refreshManagedNames|フォーム・列・設定の更新を完了してから名前の自動表示を設定してください。|—|—|—|—|未|未|未翻訳|
|3e8aa7b89e624048|Administration.gs:2194|エラー captureManagedFormSync_|複製中にひな形が変更されました。質問の対応を確認してください。|—|—|—|—|未|未|未翻訳|
|24013d424436bb63|Administration.gs:2197,2200|エラー captureManagedFormSync_|複製した質問の対応を確認できません。|—|—|—|—|未|未|未翻訳|
|fdd43fe03608790a|Administration.gs:2204|エラー captureManagedFormSync_|回答列の反映待ちです。「準備を続ける」で再確認してください:|header|—|—|—|未|未|未翻訳|
|b00610128219c7ea|Administration.gs:2224|エラー managedItemKind_|未対応のフォーム項目です。|—|—|—|—|未|未|未翻訳|
|b2b732554b4df8a1|Administration.gs:2269|エラー managedUniqueHeaders_|回答列の見出しが空欄または重複しています。列名を確認してください。|—|—|—|—|未|未|未翻訳|
|a13b338325b88c72|Administration.gs:2281|エラー buildManagedFormUpdate_|既存の回答列を確認できません:|header|—|—|—|未|未|未翻訳|
|bb3f9fe9acd97e4d|Administration.gs:2286|エラー buildManagedFormUpdate_|管理用の回答列がありません:|h|—|—|—|未|未|未翻訳|
|aa1e9790622081fe|Administration.gs:2289|エラー buildManagedFormUpdate_|ひな形の質問IDを取得できません。|—|—|—|—|未|未|未翻訳|
|fa3d085dcfcb2043|Administration.gs:2290|エラー buildManagedFormUpdate_|未対応の質問種類があります。動画・ファイルアップロードなどを含むフォームはフォーム画面で編集してください。|—|—|—|—|未|未|未翻訳|
|ddd2bdbc6b2dbcb9|Administration.gs:2296|エラー buildManagedFormUpdate_|ひな形と配付先の質問の対応が重複しています。|—|—|—|—|未|未|未翻訳|
|a8485fc738e343a4|Administration.gs:2299|エラー buildManagedFormUpdate_|質問の対応が重複しています。|—|—|—|—|未|未|未翻訳|
|2207d30aacaef29e|Administration.gs:2300|エラー buildManagedFormUpdate_|質問の種類を変更する場合は、ひな形で別の質問として追加してください:|title|—|—|—|未|未|未翻訳|
|0540ff5f3dad9a24|Administration.gs:2301|エラー buildManagedFormUpdate_|画像の追加・差し替えは自動更新の対象外です。各フォームの画面で設定してください。初回複製では画像も引き継ぎます。|—|—|—|—|未|未|未翻訳|
|51bfb8def4ab669e|Administration.gs:2305,2317|エラー buildManagedFormUpdate_|追加する質問のIDが配付先と衝突しています。|—|—|—|—|未|未|未翻訳|
|9035931952a7a526|Administration.gs:2328,2334|エラー buildManagedFormUpdate_|分岐先のセクションがありません。|—|—|—|—|未|未|未翻訳|
|94db6e4a4dcc671a|Administration.gs:2341|エラー buildManagedFormUpdate_|質問IDが重複しています。|—|—|—|—|未|未|未翻訳|
|8369eaf977fd8f3e|Administration.gs:2346|エラー buildManagedFormUpdate_|質問名が既存の回答列・管理列と衝突しています:|header|—|—|—|未|未|未翻訳|
|aceb152fa4e7fcfb|Administration.gs:2399|エラー arrangeManagedFormColumns_|回答列の反映待ちです。「更新を再開」で再確認してください。|—|—|—|—|未|未|未翻訳|
|e83b4b8cdac559a5|Administration.gs:2400|エラー arrangeManagedFormColumns_|更新中に回答列が変更されました。列名を確認してください。|—|—|—|—|未|未|未翻訳|
|5f6b66489f1564cb|Administration.gs:2421|エラー arrangeManagedFormColumns_|並べ替え対象の回答列がありません:|header|—|—|—|未|未|未翻訳|
|7e604f343b5cdd54|Administration.gs:2428|エラー arrangeManagedFormColumns_|回答列の並べ替え結果を確認できません。「更新を再開」で再確認してください。|—|—|—|—|未|未|未翻訳|
|6723383ef9e3f88b|Administration.gs:2435|エラー assertNoManagedFormUpdate_|回答列の設定が途中です。「列の設定」の「列の設定を再開」を完了してから処理してください。|—|—|—|—|未|未|未翻訳|
|bd4447c1d0c56483|Administration.gs:2436|エラー assertNoManagedFormUpdate_|フォームの更新が途中です。「資料を投稿」の「更新を再開」を完了してから処理してください。|—|—|—|—|未|未|未翻訳|
|c53a018e78445123|Administration.gs:2441|エラー managedUpdateContext_|フォームの準備・投稿結果の確認を完了してください。|—|—|—|—|未|未|未翻訳|
|68d58d3b82c3d58c|Administration.gs:2443|エラー managedUpdateContext_|フォームと回答先の対応が変更されています。|—|—|—|—|未|未|未翻訳|
|74dc02fc2f0b878a|Administration.gs:2455|エラー previewManagedFormUpdateUnlocked_|回答列の設定を再開し、完了してからフォームを更新してください。|—|—|—|—|未|未|未翻訳|
|51ebef37966fe719|Administration.gs:2456|エラー previewManagedFormUpdateUnlocked_|フォームの更新が途中です。「更新を再開」を実行してください。|—|—|—|—|未|未|未翻訳|
|3fdf8ccc049c6a30|Administration.gs:2458|エラー previewManagedFormUpdateUnlocked_|フォームの更新版を確認できません。|—|—|—|—|未|未|未翻訳|
|621937faa15b161c|Administration.gs:2459|エラー previewManagedFormUpdateUnlocked_|配付済みフォームのメール収集を有効にしてください。|—|—|—|—|未|未|未翻訳|
|f3ab85511623d8fa|Administration.gs:2460|エラー previewManagedFormUpdateUnlocked_|ひな形と配付先のテスト設定が異なります。採点履歴を保護するため更新を停止しました。|—|—|—|—|未|未|未翻訳|
|488566678d6224b5|Administration.gs:2461|エラー previewManagedFormUpdateUnlocked_|テスト形式のフォームは正解・採点設定を完全に取得できないため、自動更新の対象外です。複製・配付は利用できます。|—|—|—|—|未|未|未翻訳|
|e505cd6cb36ba47a|Administration.gs:2462|エラー previewManagedFormUpdateUnlocked_|配付先に未対応の質問種類があります。動画・ファイルアップロードなどを含むフォームはフォーム画面で編集してください。|—|—|—|—|未|未|未翻訳|
|4c3c44ae07b419b1|Administration.gs:2496|エラー nativeNextChange_|更新対象の質問がなくなりました。フォームの外部変更を確認してください。|—|—|—|—|未|未|未翻訳|
|8c0a04a472c952f2|Administration.gs:2529|エラー nativeApplyChange_|ひな形の画像が変更されました。元の画像に戻してから再開してください。|—|—|—|—|未|未|未翻訳|
|acd25082b81d0121|Administration.gs:2532|エラー nativeApplyChange_|未対応の更新項目です:|key|—|—|—|未|未|未翻訳|
|25676127425b0536|Administration.gs:2549|エラー applyNativeFormUpdate_|旧方式の更新が途中です。保存済みの更新計画を確認してください。|—|—|—|—|未|未|未翻訳|
|193040ecb052ce0d|Administration.gs:2555,2607|エラー applyNativeFormUpdate_|フォームが更新計画と一致しません。外部での変更を確認してください。|—|—|—|—|未|未|未翻訳|
|cdda00e9c36191b0|Administration.gs:2565|エラー applyNativeFormUpdate_|追加した質問の結果を一意に確認できません。フォームの外部変更を確認してください。|—|—|—|—|未|未|未翻訳|
|160fd3b2aad5d90b|Administration.gs:2569|エラー applyNativeFormUpdate_|フォームの更新結果が計画と一致しません。外部での変更を確認してください。|—|—|—|—|未|未|未翻訳|
|e9ccbd0b021358c4|Administration.gs:2573|エラー applyNativeFormUpdate_|更新を分割して保存しました。「更新を再開」で続きを反映してください。|—|—|—|—|未|未|未翻訳|
|cd7c18c61353f306|Administration.gs:2579|エラー runManagedFormUpdate|確認後にフォーム・回答列が更新されました。変更内容を再確認してください。|—|—|—|—|未|未|未翻訳|
|cd9e863aa20f8cfa|Administration.gs:2604|エラー resumeManagedFormUpdateUnlocked_|フォームの更新結果を確認できません。「更新を再開」で照合してください。|—|—|—|—|未|未|未翻訳|
|bc8bcdcd88d1bc34|Administration.gs:2641|エラー managedFutureTime_|日時はタイムゾーンを含む正しい形式で指定してください。|—|—|—|—|未|未|未翻訳|
|3b5ef8a7f633e7f7|Administration.gs:2644,2646|エラー managedFutureTime_|日時が不正です。|—|—|—|—|未|未|未翻訳|
|2e708139833ff21c|Administration.gs:2647|エラー managedFutureTime_|未来の日時を指定してください。|—|—|—|—|未|未|未翻訳|
|f0e69859d472a2ac|Administration.gs:2657|エラー validateIntakeWindow_|受付終了日時は資料の公開予定より後にしてください。|—|—|—|—|未|未|未翻訳|
|525fa4fe3e9d466f|Administration.gs:2658|エラー validateIntakeWindow_|受付終了日時は受付開始より後にしてください。|—|—|—|—|未|未|未翻訳|
|b3d8e80ded780b5c|Administration.gs:2670|エラー openManagedIntake_|フォームの受付を開始できませんでした。|—|—|—|—|未|未|未翻訳|
|fbff36353eb60c65|Administration.gs:2686|エラー setIntakeWindow_|フォームの受付を停止できませんでした。|—|—|—|—|未|未|未翻訳|
|840aa322f925415e|Administration.gs:2700|エラー saveManagedPublishingSettings|対象を1〜100件指定してください。|—|—|—|—|未|未|未翻訳|
|6ecaacd96d8c3d4b|Administration.gs:2701|エラー saveManagedPublishingSettings|登録する日時の形式が不正です。|—|—|—|—|未|未|未翻訳|
|ac0a89cd871dfcdf|Administration.gs:2704|エラー saveManagedPublishingSettings|対象の更新情報がありません。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|e7a167db845a32a0|Administration.gs:2708|エラー saveManagedPublishingSettings|フォームの準備・更新・投稿結果の確認を完了してください。|—|—|—|—|未|未|未翻訳|
|e85745f78b05d034|Administration.gs:2714|エラー saveManagedPublishingSettings|管理情報が大きすぎます。|—|—|—|—|未|未|未翻訳|
|1b9ea9b1afe5736d|Administration.gs:2718|エラー saveManagedPublishingSettings|日時の保存結果を確認できません。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|872000358ba14085|Administration.gs:2724|エラー applyManagedMaterialState_|資料の状態を確認できません。投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|2bc99f998245112b|Administration.gs:2725|エラー applyManagedMaterialState_|資料IDが一致しません。|—|—|—|—|未|未|未翻訳|
|0d7bf15975293d4f|Administration.gs:2751|エラー previewManagedFormActionUnlocked_|記録が更新されました。最新の状態を確認してください。|—|—|—|—|未|未|未翻訳|
|6f3399e1b27c9e73|Administration.gs:2752|エラー previewManagedFormActionUnlocked_|一括投稿できる状態ではありません。フォームの準備と投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|90741eb3726b9106|Administration.gs:2753|エラー previewManagedFormActionUnlocked_|設定の更新が途中です。「設定の更新を再開」を完了してください。|—|—|—|—|未|未|未翻訳|
|dc730e14c7b3028f|Administration.gs:2754|エラー previewManagedFormActionUnlocked_|フォームの更新が途中です。「更新を再開」を完了してください。|—|—|—|—|未|未|未翻訳|
|6ebe0fa7894f50be|Administration.gs:2756|エラー previewManagedFormActionUnlocked_|投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|4365dd124aaa5c64|Administration.gs:2766|エラー previewManagedFormActionUnlocked_|受付終了日時を過ぎています。終了予約を変更・取消してください。|—|—|—|—|未|未|未翻訳|
|2fdc49727b1bae2b|Administration.gs:2769|エラー previewManagedFormActionUnlocked_|フォームの準備を完了してください。|—|—|—|—|未|未|未翻訳|
|d7283c2fb2b7fd32|Administration.gs:2776|エラー previewManagedFormActionUnlocked_|受付終了の予約がありません。|—|—|—|—|未|未|未翻訳|
|9fe74cd969d47465|Administration.gs:2779|エラー previewManagedFormActionUnlocked_|削除対象の投稿がありません。|—|—|—|—|未|未|未翻訳|
|129e449e79e5d0ef|Administration.gs:2782|エラー previewManagedFormActionUnlocked_|投稿タイトルと投稿文の「設定を保存」を押してから投稿・予約してください。|—|—|—|—|未|未|未翻訳|
|4dd218e9fa100f62|Administration.gs:2783|エラー previewManagedFormActionUnlocked_|フォームの準備が完了していません。|—|—|—|—|未|未|未翻訳|
|9712c7c4a7e45c18|Administration.gs:2784|エラー previewManagedFormActionUnlocked_|投稿済み・予約済み、または投稿結果の確認待ちです。投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|efbae71bd4033b23|Administration.gs:2785|エラー previewManagedFormActionUnlocked_|予約を変更できません。公開状態・投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|e723b401c5d81280|Administration.gs:2786|エラー previewManagedFormActionUnlocked_|資料の予約がありません。|—|—|—|—|未|未|未翻訳|
|e084fbb40e3cac2d|Administration.gs:2787|エラー previewManagedFormActionUnlocked_|受付終了日時を過ぎています。終了予約を変更・取消してから受付を開始してください。|—|—|—|—|未|未|未翻訳|
|0081965d8204d265|Administration.gs:2792|エラー previewManagedFormActionUnlocked_|資料はすでに公開または削除されています。投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|c5f2f963329859a7|Administration.gs:2796|エラー previewManagedFormActionUnlocked_|公開予約が変わりました。投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|e82a6d567e4740fc|Administration.gs:2803|エラー previewManagedFormActionUnlocked_|操作が不正です。|—|—|—|—|未|未|未翻訳|
|4025e85aae863441|Administration.gs:2820|エラー runManagedFormAction_|確認後に内容が更新されました。再確認してください。|—|—|—|—|未|未|未翻訳|
|9d4c7361c73c7072|Administration.gs:2821,2918|エラー runManagedFormAction_|フォームのメール収集が「確認済み」であることを確認してから実行してください。|—|—|—|—|未|未|未翻訳|
|130211245ed53dd2|Administration.gs:2831|エラー runManagedFormAction_|記録が更新されました。状態を更新して投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|38392c2f9c767e23|Administration.gs:2880|エラー runManagedFormAction_|投稿IDを確認できません。Classroomの投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|7598325fcd2a068b|Administration.gs:2895|エラー validateManagedPostingBatch_|対象を1〜|limit|—|—|—|未|未|未翻訳|
|dbfc277eec899015|Administration.gs:2895|文字列 validateManagedPostingBatch_|件指定してください。|limit|—|—|—|未|未|未翻訳|
|bc2bdcc5bfa291a2|Administration.gs:2899|エラー validateManagedPostingBatch_|一括投稿の対象または操作が不正です。|—|—|—|—|未|未|未翻訳|
|328572be0662b3ff|Administration.gs:2900|エラー validateManagedPostingBatch_|一括投稿の対象が重複しています。|—|—|—|—|未|未|未翻訳|
|d2e7d47f1c06f610|Administration.gs:2954|エラー reconcileManagedPost|投稿結果を一意に照合できません。Classroomで確認してください。自動では再投稿しません。|—|—|—|—|未|未|未翻訳|
|a0e47e68377a620c|Administration.gs:2960|エラー reconcileManagedPost|投稿が残っています。対象を確認して削除を再実行できます。|—|—|—|—|未|未|未翻訳|
|4e55ca24f05861c2|Administration.gs:2972|エラー recordManagedAnnouncement_|投稿IDを取得できませんでした。|—|—|—|—|未|未|未翻訳|
|b7c6ab32bd713fa3|Administration.gs:2974|文字列 recordManagedAnnouncement_|さんへの返却|name|—|—|—|未|未|未翻訳|
|bb00d85e11bc1ff8|Administration.gs:2981|エラー assertWebOperator_|この管理画面はデプロイした管理者本人として開いてください。|—|—|—|—|未|未|未翻訳|
|bf92c790bdbcd734|Administration.gs:3021|エラー createAppHtmlOutput_|採点テンプレ作成画面が見つかりません。Scoring.html を更新してください。|—|—|—|—|未|未|未翻訳|
|322880a57d2e6e09|Administration.gs:3023|動的HTML createAppHtmlOutput_|管理画面|escapeWebLink_|—|—|—|未|未|未翻訳|
|6a32d63cf4292a42|Administration.gs:3023|動的HTML createAppHtmlOutput_|採点画面|—|—|—|—|未|未|未翻訳|
|40b22a42dfc68c62|Administration.gs:3029|エラー createAppHtmlOutput_|共通スタイルが見つかりません。Setting.html を更新してください。|—|—|—|—|未|未|未翻訳|
|41f779df425cdb39|Administration.gs:3068|文字列 connectWebScreen_|採点画面|—|—|—|—|未|未|未翻訳|
|3d673981cf6e5470|Administration.gs:3068|文字列 connectWebScreen_|採点テンプレ作成画面|—|—|—|—|未|未|未翻訳|
|5b5077a4ff7873d7|Administration.gs:3068|文字列 connectWebScreen_|管理画面|—|—|—|—|未|未|未翻訳|
|b07e31172bb9d515|Administration.gs:3071|エラー connectWebScreen_|接続するスプシのメニューから実行してください。|—|—|—|—|未|未|未翻訳|
|85a81aeb990fbd4c|Administration.gs:3078|動的HTML connectWebScreen_|を別のタブで開いています。開かない場合は下のリンクを押してください。|label|—|—|—|未|未|未翻訳|
|0748f4d1b67f2647|Administration.gs:3079|動的HTML connectWebScreen_|を開く|label|—|—|—|未|未|未翻訳|
|4ee4072ef627752c|Administration.gs:3080|動的HTML connectWebScreen_|WebアプリのURL|escapeWebLink_|—|—|—|未|未|未翻訳|
|5e6a69177ebd6af5|Administration.gs:3081|動的HTML connectWebScreen_|URLをコピー|—|—|—|—|未|未|未翻訳|
|f1e81ccd4f76545f|Administration.gs:3084|動的HTML connectWebScreen_|コピーしました|—|—|—|—|未|未|未翻訳|
|f63429de5da112cf|Administration.gs:3084|動的HTML connectWebScreen_|選択したURLを Ctrl+C / ⌘C でコピーしてください|—|—|—|—|未|未|未翻訳|
|6b09726991f1bd25|Administration.gs:3086|動的HTML connectWebScreen_|自動で開けませんでした。下のリンクから|label|—|—|—|未|未|未翻訳|
|0eac72eb961f130b|Administration.gs:3086,3087|動的HTML connectWebScreen_|を開いてください。|label|—|—|—|未|未|未翻訳|
|540221545345517a|Administration.gs:3087|動的HTML connectWebScreen_|下のリンクから|label|—|—|—|未|未|未翻訳|
|a67f0b70e59f7a96|Administration.gs:3088|動的HTML connectWebScreen_|このスプシを接続しました。公開したWeb管理画面を一度開くと、ここに正しいURLが登録されます。|—|—|—|—|未|未|未翻訳|
|ad27b184812cdf30|Administration.gs:3089|動的HTML connectWebScreen_|Apps Scriptの「デプロイ → デプロイを管理」でWebアプリのURLを開いてください。未公開なら「新しいデプロイ → ウェブアプリ」で作成します。|—|—|—|—|未|未|未翻訳|
|b3feab5b2b64af80|Administration.gs:3090|動的HTML connectWebScreen_|実行ユーザー：自分 ／ アクセスできるユーザー：自分のみ|—|—|—|—|未|未|未翻訳|
|306196c4e920784d|Administration.gs:3155|エラー createWebOperation_|既存の運用に接続済みです。別の運用は別のGASプロジェクトで作成してください。|—|—|—|—|未|未|未翻訳|
|6759685da9e6215a|Administration.gs:3159|エラー createWebOperation_|運用名を1〜100文字で入力してください。|—|—|—|—|未|未|未翻訳|
|62cda4dfe9fb0ae3|Administration.gs:3161|エラー createWebOperation_|前回の作成結果を確認してください。Driveに作成されたスプシを確認し、重複作成を避けてください。|—|—|—|—|未|未|未翻訳|
|aa336ebf5ac11fe9|Administration.gs:3176|エラー previewNextOperationUnlocked_|この運用は独立GASから作成されています。次期間用には別GASへ5ファイルを配置し、設定JSONを再利用してください。|—|—|—|—|未|未|未翻訳|
|518ae040c4f85a2c|Administration.gs:3177|エラー previewNextOperationUnlocked_|新しい運用名を1〜100文字で入力してください。|—|—|—|—|未|未|未翻訳|
|a821ab2b743c20b0|Administration.gs:3187|エラー createNextOperation|確認後に設定が更新されました。|—|—|—|—|未|未|未翻訳|
|525845952d3e950b|Administration.gs:3190|エラー createNextOperation|複製先の初期化結果を確認してください。新しい回答を消さないよう、初期化を自動で繰り返しません。複製先: https://docs.google.com/spreadsheets/d/|copyId|—|—|—|未|未|未翻訳|
|5f50b5aacb9ec518|Administration.gs:3191|エラー createNextOperation|複製結果をDriveで確認してください。自動では再複製しません。|—|—|—|—|未|未|未翻訳|
|d747f2d590c01746|Administration.gs:3195|エラー createNextOperation|複製したスプシIDを確認できません。Driveで作成結果を確認してください。|—|—|—|—|未|未|未翻訳|
|e2f63fd5b8520238|Administration.gs:3198|エラー createNextOperation|複製元は変更できません。複製先IDを確認してください。|—|—|—|—|未|未|未翻訳|
|b43cb9df2732cc08|Administration.gs:3200|エラー createNextOperation|複製先のIDが一致しません。Driveで確認してください。|—|—|—|—|未|未|未翻訳|
|cf1e95fd3be0d5d7|Administration.gs:3202|文字列 createNextOperation|名簿の確認|—|—|—|—|未|未|未翻訳|
|27dcbf7a32262a9b|Administration.gs:3217|文字列 createNextOperation|タブ「|name|—|—|—|未|未|未翻訳|
|1a0bf5eb518d7a80|Administration.gs:3217|文字列 createNextOperation|」の削除|name|—|—|—|未|未|未翻訳|
|7271ccb5d39484a4|Administration.gs:3219|エラー createNextOperation|複製先の対象タブが変更されました。|—|—|—|—|未|未|未翻訳|
|0148c0beddf8b72d|Administration.gs:3222|文字列 createNextOperation|削除結果の確認|—|—|—|—|未|未|未翻訳|
|b4d1f60a7c6b23e5|Administration.gs:3224|文字列 createNextOperation|完了記録の保存|—|—|—|—|未|未|未翻訳|
|b895839ac5e7f650|Administration.gs:3229|エラー createNextOperation|次期コピーの初期化を停止しました。|stage|—|—|—|未|未|未翻訳|
|eb82f89d00642145|Administration.gs:3229|文字列 createNextOperation|で失敗しました。複製先の名簿・残ったタブ・新回答を確認してください。|stage, url|—|—|—|未|未|未翻訳|
|ad42a63341ace44b|Administration.gs:3301|文字列 getAdminConsoleDataUnlocked_|現在の設定を表示できないため、入力欄は空です。空欄を保存済み設定とみなさないでください。|—|—|—|—|未|未|未翻訳|
|045f7110dbd7f1cb|Administration.gs:3346|文字列 getAdminConsoleDataUnlocked_|確認用|—|—|—|—|未|未|未翻訳|
|2b122699b383f61c|Administration.gs:3356|文字列 getAdminConsoleDataUnlocked_|自動実行の情報を読み取れません。Apps Scriptのトリガー画面で状態を確認してください。|—|—|—|—|未|未|未翻訳|
|ad32924540fa0ee5|Administration.gs:3363,3417,3613|文字列 getAdminConsoleDataUnlocked_|処理状態|—|—|—|—|未|未|未翻訳|
|c8a238dd5403ff1e|Administration.gs:3364,3365,3412,3598|文字列 getAdminConsoleDataUnlocked_|送信状態|—|—|—|—|未|未|未翻訳|
|4ee12536b04ab6ce|Administration.gs:3369|画面 getAdminConsoleDataUnlocked_|シートの準備|—|—|—|—|未|未|未翻訳|
|7e0d8a8963eeaf49|Administration.gs:3369|文字列 getAdminConsoleDataUnlocked_|必要なシートを作成済み|—|—|—|—|未|未|未翻訳|
|b08b4f21053dbba5|Administration.gs:3369|文字列 getAdminConsoleDataUnlocked_|最初に管理用シートを準備します|—|—|—|—|未|未|未翻訳|
|b8c8173a0ba3c4a6|Administration.gs:3370|画面 getAdminConsoleDataUnlocked_|クラスの選択|—|—|—|—|未|未|未翻訳|
|6a43c38612c0366f|Administration.gs:3370|文字列 getAdminConsoleDataUnlocked_|クラスを選択中|length|—|—|—|未|未|未翻訳|
|e8bae553aca41cbc|Administration.gs:3370|文字列 getAdminConsoleDataUnlocked_|一覧を取得し、同期対象に1を入力します|—|—|—|—|未|未|未翻訳|
|c0181288eaa79801|Administration.gs:3371|画面 getAdminConsoleDataUnlocked_|生徒の取得|—|—|—|—|未|未|未翻訳|
|aa2b6354c5107d98|Administration.gs:3371|文字列 getAdminConsoleDataUnlocked_|名の名簿を取得済み|length|—|—|—|未|未|未翻訳|
|f2ac23f8ddfb61d4|Administration.gs:3371|文字列 getAdminConsoleDataUnlocked_|対象クラスの生徒一覧を取得・確認してください|—|—|—|—|未|未|未翻訳|
|fac56ce4d598cdd3|Administration.gs:3372|画面 getAdminConsoleDataUnlocked_|回答先|—|—|—|—|未|未|未翻訳|
|0b6aed2beeeb2690|Administration.gs:3372|文字列 getAdminConsoleDataUnlocked_|回答先を登録済みです。|—|—|—|—|未|未|未翻訳|
|dbe409764a54dcb9|Administration.gs:3372|文字列 getAdminConsoleDataUnlocked_|「フォームを準備」で回答先を自動接続します|—|—|—|—|未|未|未翻訳|
|57f8b1220a713bf9|Administration.gs:3373|画面 getAdminConsoleDataUnlocked_|クラスとの対応|—|—|—|—|未|未|未翻訳|
|8f5d72017ef792f7|Administration.gs:3373|文字列 getAdminConsoleDataUnlocked_|生徒一覧を取得すると、対応表が必要か確認できます|—|—|—|—|未|未|未翻訳|
|2e55b31425d6db12|Administration.gs:3373|文字列 getAdminConsoleDataUnlocked_|任意。同じ生徒が複数クラスにいなければ省略できます|—|—|—|—|未|未|未翻訳|
|28203fddd083dc4c|Administration.gs:3373|文字列 getAdminConsoleDataUnlocked_|件を割り当て済み|length|—|—|—|未|未|未翻訳|
|23419af4c2277718|Administration.gs:3373|文字列 getAdminConsoleDataUnlocked_|対応表で各フォームの送信先クラスを選んでください|—|—|—|—|未|未|未翻訳|
|b56cb4626d7d5a90|Administration.gs:3374|画面 getAdminConsoleDataUnlocked_|列と取り込み項目|—|—|—|—|未|未|未翻訳|
|0919f7ed6cfa8307|Administration.gs:3374|文字列 getAdminConsoleDataUnlocked_|項目を登録済み|length|—|—|—|未|未|未翻訳|
|1d2b7869e6dff6e8|Administration.gs:3374|文字列 getAdminConsoleDataUnlocked_|フォームの列と、その用途を指定します|—|—|—|—|未|未|未翻訳|
|26c6a42a2b6fbac2|Administration.gs:3375|画面 getAdminConsoleDataUnlocked_|返信本文|—|—|—|—|未|未|未翻訳|
|2630ed31c521819c|Administration.gs:3375|文字列 getAdminConsoleDataUnlocked_|本文を登録済み。プレビューで内容を確認できます|—|—|—|—|未|未|未翻訳|
|6970fa0034e15db0|Administration.gs:3375|文字列 getAdminConsoleDataUnlocked_|送る文面を作成します|—|—|—|—|未|未|未翻訳|
|c2f1808f3973b657|Administration.gs:3376|画面 getAdminConsoleDataUnlocked_|自動実行|—|—|—|—|未|未|未翻訳|
|6dbc11eca1e38f87|Administration.gs:3376|文字列 getAdminConsoleDataUnlocked_|管理トリガーを設定済み。自動実行画面で稼働状態を確認してください|—|—|—|—|未|未|未翻訳|
|5390c2ba3780a693|Administration.gs:3376|文字列 getAdminConsoleDataUnlocked_|希望の時間帯を選び、確認して開始します|—|—|—|—|未|未|未翻訳|
|0f6e8d7c66c3b4b3|Administration.gs:3381|文字列 getAdminConsoleDataUnlocked_|列の設定が途中です。列の設定を再開してください。|—|—|—|—|未|未|未翻訳|
|949db127a43a3eab|Administration.gs:3386|文字列 getAdminConsoleDataUnlocked_|フォームを準備|—|—|—|—|未|未|未翻訳|
|2de1bcd2d8b7616b|Administration.gs:3386|文字列 getAdminConsoleDataUnlocked_|資料を投稿|—|—|—|—|未|未|未翻訳|
|b6ded5666ffe3130|Administration.gs:3386|文字列 getAdminConsoleDataUnlocked_|フォームの履歴を確認できません。該当手順で再取得してください。|—|—|—|—|未|未|未翻訳|
|0a1fca098e2b247b|Administration.gs:3391|文字列 getAdminConsoleDataUnlocked_|保存済み設定の読み込みに失敗しました。内部バックアップから表示した設定と設定JSONを確認してから保存してください。|—|—|—|—|未|未|未翻訳|
|a0e38a1de51431f9|Administration.gs:3413|文字列 buildAdminHealth_|設定の復旧が必要|—|—|—|—|未|未|未翻訳|
|e45b272571b0a0b5|Administration.gs:3413|文字列 buildAdminHealth_|保存または読み取りに問題があります。|—|—|—|—|未|未|未翻訳|
|9bb42a9ab3ab38be|Administration.gs:3414|文字列 buildAdminHealth_|投稿結果を確認する|—|—|—|—|未|未|未翻訳|
|4a4ab7653ddb41d5|Administration.gs:3414|文字列 buildAdminHealth_|自動再送を止めている行です。|—|—|—|—|未|未|未翻訳|
|de38a425c5e730f5|Administration.gs:3414|文字列 buildAdminHealth_|「管理」の送信記録から投稿を確認します。投稿済みなら記録だけ修正し、未投稿と確認できた場合だけ再送してください。|—|—|—|—|未|未|未翻訳|
|4468db6a2567c678|Administration.gs:3415|文字列 buildAdminHealth_|送信できなかった行|—|—|—|—|未|未|未翻訳|
|b11372b00b5b4bdb|Administration.gs:3415|文字列 buildAdminHealth_|宛先や権限などの確認が必要です。|—|—|—|—|未|未|未翻訳|
|36980f1fa009d43b|Administration.gs:3415|文字列 buildAdminHealth_|エラーシートの原因を解消し、宛先・本文と未投稿を確認してから対象の送信状態を「未」に戻します。|—|—|—|—|未|未|未翻訳|
|39246d968c2569de|Administration.gs:3417|文字列 buildAdminHealth_|旧評価データの移行で準備できなかった行|—|—|—|—|未|未|未翻訳|
|61a8e8d9e16ab171|Administration.gs:3418|文字列 buildAdminHealth_|生徒・対応表・本文を確認してください。|—|—|—|—|未|未|未翻訳|
|316215acce62654a|Administration.gs:3418|文字列 buildAdminHealth_|設定診断で原因を確認し、修正後に対象の評価データの処理状態を空欄にして本文を再生成します。既存の送信行がある場合は先に照合してください。|—|—|—|—|未|未|未翻訳|
|ee671edcdf2a8aa6|Administration.gs:3421|文字列 buildAdminHealth_|元フォームへの書き戻しの記録|—|—|—|—|未|未|未翻訳|
|f295891f808df539|Administration.gs:3422|文字列 buildAdminHealth_|過去の失敗ログです。すでに復旧済みの場合も残ります。|—|—|—|—|未|未|未翻訳|
|fc4d3d41d741db8d|Administration.gs:3422|文字列 buildAdminHealth_|元フォームのシート名・状態列・アクセス権を確認し、「送信データを準備」を実行すると、照合できた送信行の状態を回答タブに反映します。|—|—|—|—|未|未|未翻訳|
|b154820153b50895|Administration.gs:3423|文字列 buildAdminHealth_|エラー履歴|—|—|—|—|未|未|未翻訳|
|4a2c0e574d3ac04f|Administration.gs:3423|文字列 buildAdminHealth_|過去のログ件数です。現在の未解決件数とは異なります。|—|—|—|—|未|未|未翻訳|
|629de0cd7cc43e0d|Administration.gs:3423|文字列 buildAdminHealth_|日時と対象行を照合してください。ログのクリアだけでは原因や送信状態は修復されません。|—|—|—|—|未|未|未翻訳|
|dd976d430f238ee3|Administration.gs:3428|エラー buildAdminHealth_|履歴の形式|—|—|—|—|未|未|未翻訳|
|45f02c7a754e0e09|Administration.gs:3437|文字列 buildAdminHealth_|定期メールは要確認|—|—|—|—|未|未|未翻訳|
|8b0a823052831330|Administration.gs:3437|文字列 buildAdminHealth_|自動実行で宛先・時間帯と直近の結果を確認してください。|—|—|—|—|未|未|未翻訳|
|4fe2338f29e9f7c9|Administration.gs:3439|文字列 buildAdminHealth_|直近の自動実行を確認|—|—|—|—|未|未|未翻訳|
|14398ccf7ea736ea|Administration.gs:3440|文字列 buildAdminHealth_|処理ごとの直近の実行に失敗・要確認の記録があります。|—|—|—|—|未|未|未翻訳|
|a506c883beaee62a|Administration.gs:3440|文字列 buildAdminHealth_|自動実行画面の実行結果とApps Scriptの実行履歴を確認し、対象行とエラーを照合してください。|—|—|—|—|未|未|未翻訳|
|6687bbd0288c71a3|Administration.gs:3442|文字列 buildAdminHealth_|実行履歴を読み取れません|—|—|—|—|未|未|未翻訳|
|8676061bee69c3ba|Administration.gs:3442|文字列 buildAdminHealth_|履歴の保存内容を確認できません。|—|—|—|—|未|未|未翻訳|
|1817a61c533e940f|Administration.gs:3442|文字列 buildAdminHealth_|Apps Scriptの実行履歴から直近の処理結果を確認してください。|—|—|—|—|未|未|未翻訳|
|c06fae919f9ecac2|Administration.gs:3451|エラー diagnoseSetup|設定が変更されました。再読込してから診断してください。|—|—|—|—|未|未|未翻訳|
|389968f6d012bdec|Administration.gs:3499,3605|文字列 diagnoseSetup|クラス名|—|—|—|—|未|未|未翻訳|
|b81b6de7b2757c1e|Administration.gs:3510,3593,3599|文字列 diagnoseSetup|元SS_ID|—|—|—|—|未|未|未翻訳|
|df8a14b766013b9d|Administration.gs:3510,3593,3599|文字列 diagnoseSetup|元シート名|—|—|—|—|未|未|未翻訳|
|175cd728d56acfbc|Administration.gs:3589|文字列 diagnoseSetup|さんへ(個別メッセージ)\n\n|name, String|—|—|—|未|未|未翻訳|
|d64a28c155659649|Administration.gs:3593,3599|文字列 diagnoseSetup|元行番号|—|—|—|—|未|未|未翻訳|
|7f7773f1b01aa78f|Administration.gs:3670|エラー assertAdminReadyForAutomation_|自動実行を開始する準備ができていません。|—|—|—|—|未|未|未翻訳|
|d2c7437cf9eff745|Administration.gs:3671|文字列 assertAdminReadyForAutomation_|設定の復旧と確認が必要です。|—|—|—|—|未|未|未翻訳|
|a2f343c679c5dbea|Administration.gs:3671|文字列 assertAdminReadyForAutomation_|を確認してください。|—|—|—|—|未|未|未翻訳|
|3fab6fa8ef0f751e|Administration.gs:3677|エラー openAdminSheet|対象のシート操作が不正です。|—|—|—|—|未|未|未翻訳|
|6b8785c0d7e4d824|Administration.gs:3679|文字列 openAdminSheet|」がありません。先に該当手順で作成してください。|label|—|—|—|未|未|未翻訳|
|31e36a2b1619062b|Administration.gs:3691|エラー runAdminAction|未対応の操作です。|—|—|—|—|未|未|未翻訳|
|ac62a7b56258574d|Administration.gs:3696|エラー runAdminAction|操作内容の確認が必要です。|—|—|—|—|未|未|未翻訳|
|fe751d6801e58767|Administration.gs:3709|文字列 runAdminAction|クラス一覧|—|—|—|—|未|未|未翻訳|
|a103ecd44770edf8|Administration.gs:3768|文字列 previewReplyTemplate|さんへ(個別メッセージ)\n\n|student_name, body|—|—|—|未|未|未翻訳|
|797e182b6abaa2d3|Administration.gs:3785|エラー buildSettingsProfile_|保存済みのひな形フォームURLがありません。「フォームを準備」でひな形からフォームを作成してください。|—|—|—|—|未|未|未翻訳|
|ffb6b670572da857|Administration.gs:3794,3795,3795|文字列 configurationFilename_|運用|—|—|—|—|未|未|未翻訳|
|b34555898f1e818b|Administration.gs:3802|エラー requireConfigurationKind_|設定ファイルの種類を選んでください。|—|—|—|—|未|未|未翻訳|
|3da42e222d6bc697|Administration.gs:3807|エラー detectConfigurationKind_|設定JSONは1MiB以内にしてください。|—|—|—|—|未|未|未翻訳|
|6f62fe1f0cee3c7d|Administration.gs:3809,3878|エラー detectConfigurationKind_|JSONを読み取れません。書き出したファイルを選んでください。|—|—|—|—|未|未|未翻訳|
|af554169f6ed5cd3|Administration.gs:3810,3879,4033,4034|文字列 detectConfigurationKind_|設定JSON|—|—|—|—|未|未|未翻訳|
|f8193279768d23dc|Administration.gs:3811|文字列 detectConfigurationKind_|設定JSONの種類を判定できません。turretから書き出したファイルを選んでください。|—|—|—|—|未|未|未翻訳|
|5e23d971e2e39b26|Administration.gs:3846|エラー exportConfigurationFile|設定ファイルが大きすぎます。個別の出力、または内容の整理を行ってください。|—|—|—|—|未|未|未翻訳|
|23a570ad812bd750|Administration.gs:3854,3857|文字列 parseConfigurationScoring_|採点設定|—|—|—|—|未|未|未翻訳|
|ae8ed274ca2abc31|Administration.gs:3865,3866|文字列 parseConfigurationTemplates_|採点テンプレパック|—|—|—|—|未|未|未翻訳|
|40d570aa16ab41ee|Administration.gs:3876|文字列 parseConfigurationFile_|管理設定JSONは128KiB以内にしてください。|—|—|—|—|未|未|未翻訳|
|5db021c584f71b82|Administration.gs:3876|文字列 parseConfigurationFile_|設定JSONは1MiB以内にしてください。|—|—|—|—|未|未|未翻訳|
|9dfc81290a352972|Administration.gs:3882|文字列 parseConfigurationFile_|一括設定JSON|—|—|—|—|未|未|未翻訳|
|cae80611fe1dad10|Administration.gs:3883|エラー parseConfigurationFile_|未対応の一括設定JSONの形式またはバージョンです。|—|—|—|—|未|未|未翻訳|
|bf21d858acc57497|Administration.gs:3888|エラー parseConfigurationFile_|採点設定で選択したテンプレートがパッケージにありません:|ruleTemplateId|—|—|—|未|未|未翻訳|
|038c373f3d2b3b18|Administration.gs:3911|エラー configurationIncomingTemplates_|同名のテンプレートがあります:|name|—|—|—|未|未|未翻訳|
|e8cb23c8f6ec4f37|Administration.gs:3959|エラー applyConfigurationFile|確認後にファイルまたは設定が変更されました。再読み込みしてから適用してください。|—|—|—|—|未|未|未翻訳|
|d027c796ef5dbe53|Administration.gs:3965,4094|エラー applyConfigurationFile|別の管理者が自動実行を管理しています。同じ管理者アカウントで設定を適用してください。|—|—|—|—|未|未|未翻訳|
|5528bcf6635815e5|Administration.gs:3966,4096|エラー applyConfigurationFile|設定JSONを適用する前に、自動実行を停止してください。|—|—|—|—|未|未|未翻訳|
|9b56a9fe20820033|Administration.gs:3969|エラー applyConfigurationFile|管理設定はUTF-8で8,000バイト以内にしてください。|—|—|—|—|未|未|未翻訳|
|cb885c83ad3f9d7d|Administration.gs:3975|エラー applyConfigurationFile|採点テンプレートに不正な条件があります。|—|—|—|—|未|未|未翻訳|
|3501f60351e4f1ac|Administration.gs:3992,4109|エラー applyConfigurationFile|ひな形フォームURLの保存を確認できません。|—|—|—|—|未|未|未翻訳|
|7756281f0acdecba|Administration.gs:3998|エラー applyConfigurationFile|採点設定の保存を確認できません。|—|—|—|—|未|未|未翻訳|
|73509132ac62e55c|Administration.gs:4006|エラー applyConfigurationFile|復元値が一致しません|—|—|—|—|未|未|未翻訳|
|d7767259025c413c|Administration.gs:4011|エラー applyConfigurationFile|設定JSONの適用に失敗し、復旧も完了していません。自動実行を停止し、設定JSONと内部設定を確認してください。|error|—|—|—|未|未|未翻訳|
|88d939790ed70903|Administration.gs:4015|画面 applyConfigurationFile|設定JSONを適用しました。|—|—|—|—|未|未|未翻訳|
|3c0e421bfdc52d08|Administration.gs:4015|文字列 applyConfigurationFile|自動実行は開始していません。|—|—|—|—|未|未|未翻訳|
|90981a31a67cf32f|Administration.gs:4015|文字列 applyConfigurationFile|各画面で設定を再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|b813d4a7bcbb60ed|Administration.gs:4020|文字列 requireProfileObject_|はオブジェクトで指定してください。|label|—|—|—|未|未|未翻訳|
|1e1f333fb771d4c2|Administration.gs:4025|文字列 profileKeys_|に未対応の項目があります:|label, key|—|—|—|未|未|未翻訳|
|34848f939b974f62|Administration.gs:4030|エラー parseSettingsProfile_|設定JSONは128KB以内のテキストで指定してください。|—|—|—|—|未|未|未翻訳|
|0d3a30de682a6e6d|Administration.gs:4032|エラー parseSettingsProfile_|JSONを読み取れません。設定書き出しで作成したファイルを選んでください。|—|—|—|—|未|未|未翻訳|
|fbc9544c72475ae4|Administration.gs:4036|エラー parseSettingsProfile_|未対応の設定ファイル、またはバージョンです。|—|—|—|—|未|未|未翻訳|
|246c206e26524fd0|Administration.gs:4037|エラー parseSettingsProfile_|接続先を含む設定か指定されていません。|—|—|—|—|未|未|未翻訳|
|55abd7f015caf2b2|Administration.gs:4038|エラー parseSettingsProfile_|新しい設定JSONでは接続先を個別に選んでください。|—|—|—|—|未|未|未翻訳|
|1a12b72db0eb4cd1|Administration.gs:4040,4044|文字列 parseSettingsProfile_|設定|—|—|—|—|未|未|未翻訳|
|a50fffaa978d5fa7|Administration.gs:4046|エラー parseSettingsProfile_|設定の項目がありません:|key|—|—|—|未|未|未翻訳|
|7235c8b3d30a8abf|Administration.gs:4048|エラー parseSettingsProfile_|取り込み項目fieldsは配列で指定してください。|—|—|—|—|未|未|未翻訳|
|e7d68a3a247aa61e|Administration.gs:4050,4051|文字列 parseSettingsProfile_|取り込み項目|—|—|—|—|未|未|未翻訳|
|548ecc95d648d7cd|Administration.gs:4054|エラー parseSettingsProfile_|フォームURLと通知先は配列で指定してください。|—|—|—|—|未|未|未翻訳|
|344d1de0649944b9|Administration.gs:4057|エラー parseSettingsProfile_|通知先メールは配列で指定してください。|—|—|—|—|未|未|未翻訳|
|8b07a5f536d65076|Administration.gs:4059,4060|文字列 parseSettingsProfile_|自動実行時間|—|—|—|—|未|未|未翻訳|
|b170924697dad73d|Administration.gs:4078|文字列 inspectSettingsProfile|フォーム回答スプレッドシートのURL|—|—|—|—|未|未|未翻訳|
|7b8840a2a57105cd|Administration.gs:4079|文字列 inspectSettingsProfile|ひな形フォームのURL|—|—|—|—|未|未|未翻訳|
|d203795bd138adb5|Administration.gs:4080|文字列 inspectSettingsProfile|通知先メール|—|—|—|—|未|未|未翻訳|
|2fec3e3babe04d37|Administration.gs:4081|文字列 inspectSettingsProfile|取り込み項目|length|—|—|—|未|未|未翻訳|
|0385e0a155d0602b|Administration.gs:4081|文字列 inspectSettingsProfile|件／本文|length, length|—|—|—|未|未|未翻訳|
|be18541364516312|Administration.gs:4081|文字列 inspectSettingsProfile|文字／|length|—|—|—|未|未|未翻訳|
|5be164edd1178728|Administration.gs:4082|文字列 inspectSettingsProfile|も置き換えます|—|—|—|—|未|未|未翻訳|
|74a71d17ed3fd30e|Administration.gs:4082|文字列 inspectSettingsProfile|フォームのURL・通知先メールは保持します|—|—|—|—|未|未|未翻訳|
|478150f2e060ff34|Administration.gs:4084|文字列 inspectSettingsProfile|適用しても自動実行は開始しません。実行中の自動処理がある場合は、先に停止してください。|—|—|—|—|未|未|未翻訳|
|08e5a7e7147e6fc2|Administration.gs:4091|エラー applySettingsProfile|設定が変更されました。再読込してから適用してください。|—|—|—|—|未|未|未翻訳|
|5ba62b78509d0c8c|Administration.gs:4115|文字列 applySettingsProfile|。ひな形フォームURLの復元にも失敗しました。設定を確認してください。|—|—|—|—|未|未|未翻訳|
|f746739850f3b599|Administration.gs:4118|文字列 applySettingsProfile|。希望時刻の復元にも失敗しました。再読込して自動実行設定を確認してください。|—|—|—|—|未|未|未翻訳|
|4a2a60337790ea19|Administration.gs:4122|画面 applySettingsProfile|設定JSONを適用しました。自動実行は開始していません。各手順の設定を確認してください。|—|—|—|—|未|未|未翻訳|
|cbdebd84de490a29|Administration.gs:4146|エラー readManagedFormSchedule_|受付終了タイマーの登録情報を読めません。|—|—|—|—|未|未|未翻訳|
|dbe7dfcdd5c24357|Administration.gs:4147|エラー readManagedFormSchedule_|受付終了タイマーの登録情報が不正です。|—|—|—|—|未|未|未翻訳|
|4cbdc328ecccdeba|Administration.gs:4153|エラー assertManagedFormScheduleOwner_|別の運用の受付終了タイマーです。|—|—|—|—|未|未|未翻訳|
|8f6f606295cca51b|Administration.gs:4162|エラー ensureManagedFormScheduleTrigger_|受付終了タイマーの作成結果が未確認です。Apps Scriptの未登録トリガーを確認してから修復してください。|—|—|—|—|未|未|未翻訳|
|78b4b3ee11056417|Administration.gs:4168|エラー ensureManagedFormScheduleTrigger_|受付終了タイマーの保存結果が未確認です。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|4fcb296d751b775c|Administration.gs:4209|エラー managedFormScheduleTick_|フォームが受付中のままです。|—|—|—|—|未|未|未翻訳|
|005a50667afbf401|Administration.gs:4255|エラー ensureManagedResponseTrigger_|別の運用の回答トリガーが登録されています。|—|—|—|—|未|未|未翻訳|
|9a9cf76e5f418c6d|Administration.gs:4258|エラー ensureManagedResponseTrigger_|回答トリガーの作成結果を確認してください。Apps Scriptで残った未登録トリガーを確認・削除してから再実行してください。|—|—|—|—|未|未|未翻訳|
|f7a8952ec6bc9906|Administration.gs:4293|エラー validateAutomationSchedule_|自動実行の時刻設定が不正です。|—|—|—|—|未|未|未翻訳|
|867f4d6cc58b20db|Administration.gs:4296|エラー validateAutomationSchedule_|時刻は0〜23の整数で入力してください。|—|—|—|—|未|未|未翻訳|
|bf5ea115cf5952e7|Administration.gs:4299|エラー validateAutomationSchedule_|リマインダーの有効・無効を選択してください。|—|—|—|—|未|未|未翻訳|
|139e8cd6b7e66485|Administration.gs:4301|エラー validateAutomationSchedule_|時間帯は送信データ準備、送信、リマインダーの順に重ならないよう設定してください。|—|—|—|—|未|未|未翻訳|
|1a76efc316eb1cce|Administration.gs:4303|エラー validateAutomationSchedule_|通知詳細の設定が不正です。|—|—|—|—|未|未|未翻訳|
|ce6209e390cf877a|Administration.gs:4315|エラー readAutomationRecord_|自動実行の保存情報を読めません。管理者に確認してください。|—|—|—|—|未|未|未翻訳|
|78f99b783e879809|Administration.gs:4317|エラー readAutomationRecord_|自動実行の保存情報が不正です。管理者に確認してください。|—|—|—|—|未|未|未翻訳|
|de98bceab960cf6a|Administration.gs:4352|エラー writeAutomationRecord_|自動実行の保存結果を確認できません。画面を再読込して状態を確認してください。|—|—|—|—|未|未|未翻訳|
|92714ea707624a79|Administration.gs:4356|エラー writeAutomationRecord_|自動実行の設定を保存できませんでした。画面を再読込して再実行してください。|—|—|—|—|未|未|未翻訳|
|48935e6b42fce3e0|Administration.gs:4361|エラー assertAutomationRevision_|自動実行の設定が別の操作で変更されました。画面を再読込してください。|—|—|—|—|未|未|未翻訳|
|cb7a5687d47e9b33|Administration.gs:4366|エラー assertAutomationOwner_|別の管理者が自動実行を管理しています。同じ管理者アカウントで操作してください。|—|—|—|—|未|未|未翻訳|
|b2d1bd77e3c00023|Administration.gs:4390|エラー reminderRecipients_|通知先メールアドレスを確認してください。|—|—|—|—|未|未|未翻訳|
|b7fc780743474352|Administration.gs:4488|エラー configureAutomation|画面を開いた後に送信設定が変更されました。再読込して内容を確認してください。|—|—|—|—|未|未|未翻訳|
|4c2737f7b2bb28fe|Administration.gs:4497|エラー configureAutomation|通知の運用先を確認してください。|—|—|—|—|未|未|未翻訳|
|30534be6aad2229e|Administration.gs:4500|エラー configureAutomation|旧トリガーの置換確認が必要です。対象を確認してから切り替えてください。|—|—|—|—|未|未|未翻訳|
|0bf5d0d3d94be9f4|Administration.gs:4509|エラー configureAutomation|自動実行トリガーの作成に失敗しました。新しいトリガーは有効化していません。画面を再読込してください。|—|—|—|—|未|未|未翻訳|
|9724e7713e831c8c|Administration.gs:4514|エラー configureAutomation|旧トリガーを一部削除できませんでした。新しい自動実行は有効化していません。削除済みの旧時間帯は復元できないため、残った旧トリガーを確認して切り替えを再実行してください。|—|—|—|—|未|未|未翻訳|
|4446ff3a1f4ae5d8|Administration.gs:4525|文字列 configureAutomation|旧トリガーは削除済みで時間帯を復元できません。状態を確認して開始を再実行してください。|message|—|—|—|未|未|未翻訳|
|6c1d79820d7fb68f|Administration.gs:4551|文字列 stopAutomation|旧トリガーを一部停止できませんでした。旧処理が動く可能性があります。残った旧トリガーを停止してください。|—|—|—|—|未|未|未翻訳|
|de36f97f39cdc0f2|Administration.gs:4569|文字列 recordAutomationRun_|処理が完了しました。処理対象の状態とエラーシートも確認してください。|—|—|—|—|未|未|未翻訳|
|706bdc283f589702|Administration.gs:4569|文字列 recordAutomationRun_|処理に失敗しました。Apps Scriptの実行履歴とエラーシートを確認してください。|—|—|—|—|未|未|未翻訳|
|3afc91603f964f1c|Administration.gs:4577|文字列 recordAutomationRun_|送信成功：|sent|—|—|—|未|未|未翻訳|
|e282d2ca65929154|Administration.gs:4577|文字列 recordAutomationRun_|件、エラー：|errors|—|—|—|未|未|未翻訳|
|f185d2427b14ca32|Administration.gs:4577|文字列 recordAutomationRun_|件、要確認：|reviews|—|—|—|未|未|未翻訳|
|3d61117166f263c4|Administration.gs:4577|文字列 recordAutomationRun_|件。送信シートとエラーシートで確認してください。|—|—|—|—|未|未|未翻訳|
|0ecb4a52135ff56e|Administration.gs:4582|文字列 recordAutomationRun_|定期メールを送信しました。|—|—|—|—|未|未|未翻訳|
|a3dd893d36d97e45|Administration.gs:4582|文字列 recordAutomationRun_|通知対象なし（0件）。|—|—|—|—|未|未|未翻訳|
|bf1675306a78a1e9|Administration.gs:4582|文字列 recordAutomationRun_|送信結果不明のため同日中の再送を止めています。|—|—|—|—|未|未|未翻訳|
|d52ea9b751d2a041|Administration.gs:4585|文字列 recordAutomationRun_|ロック競合のため未実行です。|—|—|—|—|未|未|未翻訳|
|6c63c13f1d6d2fca|Administration.gs:4587|文字列 recordAutomationRun_|完了|completed|—|—|—|未|未|未翻訳|
|a7d7baba28feb181|Administration.gs:4587|文字列 recordAutomationRun_|件、保留|completed, pending|—|—|—|未|未|未翻訳|
|409c7d456bb86ddb|Administration.gs:4587|文字列 recordAutomationRun_|件、|pending, remainingDeliveryText_|—|—|—|未|未|未翻訳|
|16b6009d04ef2ffa|Administration.gs:4588|文字列 recordAutomationRun_|当日の準備が未実行です。|—|—|—|—|未|未|未翻訳|
|785946a7432d945a|Administration.gs:4619|文字列 automationRuns_|日付が変わったため当日の再開を停止しました。未着手|—|—|—|—|未|未|未翻訳|
|d50fbc7823a123de|Administration.gs:4619|文字列 automationRuns_|件。|—|—|—|—|未|未|未翻訳|
|09154ce479dae542|Administration.gs:4634|エラー scheduleDailyTicket_|日付変更|—|—|—|—|未|未|未翻訳|
|1f99c33186f0fa44|Administration.gs:4642|文字列 scheduleDailyTicket_|再試行の予約に失敗しました。|—|—|—|—|未|未|未翻訳|
|52c0f2437f652aca|Administration.gs:4681|画面 runManagedAutomation_|ロック競合のため未実行です。|—|—|—|—|未|未|未翻訳|
|e47d5b48038cc3cd|Administration.gs:4687|文字列 runManagedAutomation_|再試行の上限です。|—|—|—|—|未|未|未翻訳|
|371f514eefd5ff61|Administration.gs:4728|文字列 runManagedAutomation_|進捗がないため停止しました。|—|—|—|—|未|未|未翻訳|
|62040684f0cc1ead|Administration.gs:4729|文字列 runManagedAutomation_|同日の再開上限です。|—|—|—|—|未|未|未翻訳|
|0fa42fc5ff013255|Administration.gs:4731|文字列 runManagedAutomation_|再開予約に失敗しました。|—|—|—|—|未|未|未翻訳|
|ac925ce590755261|Administration.gs:4741|文字列 runManagedAutomation_|同じ自動処理が連続して失敗しています。|—|—|—|—|未|未|未翻訳|

## Setting.html の移行候補（244件）

|ID|出典|利用場面|原文|変数|日本語修正|英語案|監査版|Neon|Opus|採否|
|---|---|---|---|---|---|---|---|---|---|---|
|ae688e698ef2e8b1|Setting.html:4,542|画面|自動送信の設定と管理|—|—|—|—|未|未|未翻訳|
|109eedce84479c2c|Setting.html:542|aria-label|管理メニュー|—|—|—|—|未|未|未翻訳|
|bb710d142533955a|Setting.html:543|aria-label|設定の手順|—|—|—|—|未|未|未翻訳|
|bd59fed4c8b6f93c|Setting.html:542|画面|採点画面|—|—|—|—|未|未|未翻訳|
|97c6f76da6139ed4|Setting.html:542|画面|運用スプレッドシート|—|—|—|—|未|未|未翻訳|
|eb01ce50cc5e7f37|Setting.html:542|画面|設定を保存・出力|—|—|—|—|未|未|未翻訳|
|ef0fd13e9febbea3|Setting.html:542|画面|状態を更新|—|—|—|—|未|未|未翻訳|
|d877170afe2ed7b0|Setting.html:542,3018|画面|閉じる|—|—|—|—|未|未|未翻訳|
|94ce03a76a42502a|Setting.html:542|画面|設定|—|—|—|—|未|未|未翻訳|
|e825b1e8bf4f9cb0|Setting.html:542|画面|管理|—|—|—|—|未|未|未翻訳|
|29ce302d5ded9bd8|Setting.html:542|画面|成績出力|—|—|—|—|未|未|未翻訳|
|7942e7d5f0ab8cf0|Setting.html:543|画面|セットアップガイド|—|—|—|—|未|未|未翻訳|
|45a44a97b0267f10|Setting.html:543|画面|途中まででも保存できます。|—|—|—|—|未|未|未翻訳|
|bc448723894df06f|Setting.html:543|画面|毎日の操作は必要ありません。|—|—|—|—|未|未|未翻訳|
|9698cce069ffba92|Setting.html:543|画面|設定とシートの状態を読み込んでいます…|—|—|—|—|未|未|未翻訳|
|99c5e181bf314fc4|Setting.html:544|画面|保存済みの設定を確認しています|—|—|—|—|未|未|未翻訳|
|acc4244a276f854f|Setting.html:544|画面|Classroom 自動送信|—|—|—|—|未|未|未翻訳|
|c495f0cbd7f91da3|Setting.html:545|画面|対象と影響を確認しました|—|—|—|—|未|未|未翻訳|
|3e5d3a2e05e82412|Setting.html:545|画面|キャンセル|—|—|—|—|未|未|未翻訳|
|2666097d471d80da|Setting.html:545|画面|実行する|—|—|—|—|未|未|未翻訳|
|ea51e254519fde46|Setting.html:558|文字列 unitCount|件|—|—|—|—|未|未|未翻訳|
|18868e560caa358f|Setting.html:869|文字列 headerOptions|管理|—|—|—|—|未|未|未翻訳|
|10f9d97d1d0a1c54|Setting.html:869,949,1485,1522,2811|文字列 headerOptions|送信状態|—|—|—|—|未|未|未翻訳|
|0652387c9092fd32|Setting.html:949,1278|文字列 renderFields|返信本文|—|—|—|—|未|未|未翻訳|
|ceceac33a0a0e336|Setting.html:1221|動的HTML showReturnDialog|{name}さんへ(個別メッセージ)\n\n{body}|body, name|—|—|—|未|未|未翻訳|
|51b357d8c9f9f1dc|Setting.html:1485,1485,1539,1599,1829|文字列 defaultFormDraft|{class_label} 授業の振り返り|class_label|—|—|—|未|未|未翻訳|
|403850863b45c504|Setting.html:1485|文字列 defaultFormDraft|フォーム回答|—|—|—|—|未|未|未翻訳|
|984ca7c76e34eab1|Setting.html:1485|文字列 defaultFormDraft|メールアドレス|—|—|—|—|未|未|未翻訳|
|a409bcbd165e35ea|Setting.html:1485|文字列 defaultFormDraft|名前|—|—|—|—|未|未|未翻訳|
|7dd9d69176577dbb|Setting.html:2079|aria-label badges|Classroom|post|—|—|—|未|未|未翻訳|
|3713e51325227102|Setting.html:2226|文字列 draw|年|y|—|—|—|未|未|未翻訳|
|277b2bbd65a358db|Setting.html:2226|文字列 draw|月|—|—|—|—|未|未|未翻訳|
|11365bec9b966f55|Setting.html:2885|画面 gradeSelect|見つからない項目：|value|—|—|—|未|未|未翻訳|
|7476ff53170eb90b|Setting.html:2891|画面 gradeOptions|生徒一覧：出席番号|—|—|—|—|未|未|未翻訳|
|25172c587e2919d6|Setting.html:2891|画面 gradeOptions|生徒一覧：名前|—|—|—|—|未|未|未翻訳|
|397448016db06d93|Setting.html:2891|画面 gradeOptions|生徒一覧：メールアドレス|—|—|—|—|未|未|未翻訳|
|e008a6735f4ddc58|Setting.html:2891|画面 gradeOptions|生徒一覧：No|—|—|—|—|未|未|未翻訳|
|233732e9e2d1dc59|Setting.html:2891|画面 gradeOptions|回答：|h|—|—|—|未|未|未翻訳|
|a2aa28c4c8135250|Setting.html:2898|画面 gradeChanged|下書きの保存に失敗しました。入力は画面に残っています。|message|—|—|—|未|未|未翻訳|
|d7ea57aaa6235038|Setting.html:2929|文字列 renderGradeResponse|/ 提出|source|—|—|—|未|未|未翻訳|
|6829df6f5a1cfd78|Setting.html:2929|文字列 renderGradeResponse|不明|—|—|—|—|未|未|未翻訳|
|85f3e8a181847a27|Setting.html:2929|文字列 renderGradeResponse|/ 評価|value|—|—|—|未|未|未翻訳|
|73a057ec7ce0144e|Setting.html:2933|動的HTML gradeRuleControls|近い授業日の候補|gradeSelect|—|—|—|未|未|未翻訳|
|966f288ef660f899|Setting.html:2933|画面 gradeRuleControls|候補から選ぶ（任意）|—|—|—|—|未|未|未翻訳|
|5fb7cfb99ffc4702|Setting.html:2933|画面 gradeRuleControls|予定内にする／日付を補正|—|—|—|—|未|未|未翻訳|
|b025331ff5eab3c4|Setting.html:2933|画面 gradeRuleControls|予定外として右端に残す|—|—|—|—|未|未|未翻訳|
|60dc718304055741|Setting.html:2933|aria-label gradeRuleControls|日付の扱い|—|—|—|—|未|未|未翻訳|
|e696720bf6979408|Setting.html:2933|動的HTML gradeRuleControls|出力に使う日付|dateInputControl|—|—|—|未|未|未翻訳|
|7f5cc89afd2d7d3d|Setting.html:2933|文字列 gradeRuleControls|出力に使う日付|—|—|—|—|未|未|未翻訳|
|90fbacf4cd264c8d|Setting.html:2967|画面 renderGradeCorrection|扱いを選択|—|—|—|—|未|未|未翻訳|
|e82f42970b66d6d4|Setting.html:2968|画面 renderGradeCorrection|この回答を除外|—|—|—|—|未|未|未翻訳|
|639412c64dd8b244|Setting.html:2969|文字列 renderGradeCorrection|回目の授業に使う|n|—|—|—|未|未|未翻訳|
|b903d044344f0faf|Setting.html:2970|画面 renderGradeCorrection|表示順に授業回を入れる|—|—|—|—|未|未|未翻訳|
|eb8c4d7ca7237099|Setting.html:2971|aria-label renderGradeCorrection|回答|—|—|—|—|未|未|未翻訳|
|e0b3a6b47b47917a|Setting.html:2971|動的HTML renderGradeCorrection|の扱い|—|—|—|—|未|未|未翻訳|
|061512fcc6914ef5|Setting.html:2976|動的HTML renderGradeCorrection|一括適用に含める|—|—|—|—|未|未|未翻訳|
|fde0cfa0973ea03c|Setting.html:2991|画面 renderGradeCorrection|回答を読み込んでいます…|—|—|—|—|未|未|未翻訳|
|eb6498b2d136367e|Setting.html:3000|文字列 gradeScope|全期間|—|—|—|—|未|未|未翻訳|
|dd37d9fdf71d9e56|Setting.html:3000,3000|文字列 gradeScope|指定なし|—|—|—|—|未|未|未翻訳|
|b95f821b42b1fc60|Setting.html:3003|動的HTML renderGrades|成績出力|—|—|—|—|未|未|未翻訳|
|f5475e9118479597|Setting.html:3003|文字列 renderGrades|設定と名簿を読み込んでいます…|—|—|—|—|未|未|未翻訳|
|429214f08b52e0e1|Setting.html:3003|文字列 renderGrades|出力条件と保存済みプリセットを読み込みます。|—|—|—|—|未|未|未翻訳|
|fd2bc3103e289ba5|Setting.html:3003|画面 renderGrades|読み込み|—|—|—|—|未|未|未翻訳|
|86caa07ee0c62e03|Setting.html:3005|文字列 renderGrades|対象と期間|—|—|—|—|未|未|未翻訳|
|7050e52a997e3e29|Setting.html:3005|文字列 renderGrades|列と並び順|—|—|—|—|未|未|未翻訳|
|d63884421e979bc5|Setting.html:3005|文字列 renderGrades|出力前チェック|—|—|—|—|未|未|未翻訳|
|b4a2a0e53dad284d|Setting.html:3005|文字列 renderGrades|出力プレビュー|—|—|—|—|未|未|未翻訳|
|14ce8a2996c34255|Setting.html:3008|画面 renderGrades|授業予定の設定|—|—|—|—|未|未|未翻訳|
|c3dc19d3b5b1a796|Setting.html:3008,3098|画面 renderGrades|情報更新|—|—|—|—|未|未|未翻訳|
|81048b3ee61f8689|Setting.html:3008|画面 renderGrades|出力前チェックへ戻る|—|—|—|—|未|未|未翻訳|
|29dd51988a32796e|Setting.html:3010|画面 renderGrades|プリセット・設定|—|—|—|—|未|未|未翻訳|
|8e2a9222d7be6698|Setting.html:3012|文字列 renderGrades|出力するクラスと授業日の範囲を選びます。変更は下書きに自動保存されます。|—|—|—|—|未|未|未翻訳|
|e07c02ac09de92cc|Setting.html:3010|aria-label renderGrades|出力の手順|—|—|—|—|未|未|未翻訳|
|b703459120f025da|Setting.html:3018|動的HTML renderGradeSettings|プリセット・設定|gradeButton|—|—|—|未|未|未翻訳|
|88b77549eff00d45|Setting.html:3018|画面 renderGradeSettings|プリセットを選択|—|—|—|—|未|未|未翻訳|
|c7b3ab72e786f713|Setting.html:3018|画面 renderGradeSettings|呼び出す|—|—|—|—|未|未|未翻訳|
|1ed3d75c69cd8680|Setting.html:3018|aria-label renderGradeSettings|プリセット名|esc|—|—|—|未|未|未翻訳|
|59ee5064925e9339|Setting.html:3018|placeholder renderGradeSettings|プリセット名|esc|—|—|—|未|未|未翻訳|
|271b1f2907c77c10|Setting.html:3018|画面 renderGradeSettings|保存|—|—|—|—|未|未|未翻訳|
|5152f90fe920820d|Setting.html:3018|画面 renderGradeSettings|別名保存|—|—|—|—|未|未|未翻訳|
|374cb9ce96488491|Setting.html:3018,3045|画面 renderGradeSettings|削除|—|—|—|—|未|未|未翻訳|
|5b9cb381ea7df65e|Setting.html:3018|動的HTML renderGradeSettings|対象クラス・期間もプリセットに含める|gradeButton|—|—|—|未|未|未翻訳|
|e5b61047f9db14ab|Setting.html:3018|画面 renderGradeSettings|下書きを保存|—|—|—|—|未|未|未翻訳|
|02439f28cfab153d|Setting.html:3018|画面 renderGradeSettings|保存済みを再読み込み|—|—|—|—|未|未|未翻訳|
|be00a57f06d4d0f5|Setting.html:3018|文字列 renderGradeSettings|下書き保存待ち|—|—|—|—|未|未|未翻訳|
|a43614fc380d854e|Setting.html:3018|文字列 renderGradeSettings|下書き保存済み|—|—|—|—|未|未|未翻訳|
|e35001cd501cda58|Setting.html:3018|動的HTML renderGradeSettings|成績出力設定のJSON入出力|gradeSelect|—|—|—|未|未|未翻訳|
|5fbeecd5408b36be|Setting.html:3018|画面 renderGradeSettings|JSONを書き出す|—|—|—|—|未|未|未翻訳|
|3f41dc1813ddeb42|Setting.html:3018|動的HTML renderGradeSettings|JSONを読み込む|—|—|—|—|未|未|未翻訳|
|1ac82d0c109f1af0|Setting.html:3018|画面 renderGradeSettings|確認した設定を適用|—|—|—|—|未|未|未翻訳|
|ea0038246db4e44b|Setting.html:3021,3082|画面 gradeFooter|戻る|—|—|—|—|未|未|未翻訳|
|2f6501429d319467|Setting.html:3027|文字列 gradeTargets|選択を解除|—|—|—|—|未|未|未翻訳|
|9ddf2e4133f4a361|Setting.html:3027|文字列 gradeTargets|すべて選択|—|—|—|—|未|未|未翻訳|
|f531daca170f0726|Setting.html:3030|動的HTML gradeTargets|{length}人|length|—|—|—|未|未|未翻訳|
|75c144675d5d7214|Setting.html:3030|動的HTML gradeTargets|{value}件|value|—|—|—|未|未|未翻訳|
|69ad266de71d2b2f|Setting.html:3032|画面 gradeTargets|全期間にする|—|—|—|—|未|未|未翻訳|
|af52ec295e4f52ab|Setting.html:3033|文字列 gradeTargets|開始日|—|—|—|—|未|未|未翻訳|
|0fbc07ba3d632766|Setting.html:3033|文字列 gradeTargets|終了日|—|—|—|—|未|未|未翻訳|
|5cda5793cfdd801c|Setting.html:3033|文字列 gradeTargets|（空欄は制限なし）|label|—|—|—|未|未|未翻訳|
|c9da684c145ccb75|Setting.html:3035|文字列 gradeTargets|クラスを選択してください。|—|—|—|—|未|未|未翻訳|
|a824f1aaa06c92b0|Setting.html:3035|文字列 gradeTargets|列と並び順へ|—|—|—|—|未|未|未翻訳|
|7fdd21190fe7be76|Setting.html:3027,3028,3031|動的HTML gradeTargets|クラス|—|—|—|—|未|未|未翻訳|
|2d08a8e2f06c1950|Setting.html:3027|動的HTML gradeTargets|{length} / {length} 選択中|length, length|—|—|—|未|未|未翻訳|
|a48eddfda21f00b0|Setting.html:3028|動的HTML gradeTargets|回答シート|—|—|—|—|未|未|未翻訳|
|6cb7a6e92b477d4e|Setting.html:3028|動的HTML gradeTargets|対象生徒|—|—|—|—|未|未|未翻訳|
|24ae07669c7e93bf|Setting.html:3028|動的HTML gradeTargets|回答行数（全期間）|—|—|—|—|未|未|未翻訳|
|961d8864c7bf98b1|Setting.html:3031|動的HTML gradeTargets|人|—|—|—|—|未|未|未翻訳|
|5a71c40e85fc73ad|Setting.html:3031|動的HTML gradeTargets|行|—|—|—|—|未|未|未翻訳|
|35befc3bac553b76|Setting.html:3032|動的HTML gradeTargets|対象期間|—|—|—|—|未|未|未翻訳|
|afcdec936234df2b|Setting.html:3034|動的HTML gradeTargets|空欄は制限なし。日付不明の回答は期間にかかわらずチェックします。|—|—|—|—|未|未|未翻訳|
|931fbbaef12dcae4|Setting.html:3044|画面 gradeColumns|列を選択|—|—|—|—|未|未|未翻訳|
|be3ce4d222bb2b57|Setting.html:3045|動的HTML gradeColumns|回答シートから使う列|gradeSelect|—|—|—|未|未|未翻訳|
|0fe6c73f3e176638|Setting.html:3045|動的HTML gradeColumns|授業日の列|gradeSelect|—|—|—|未|未|未翻訳|
|b69ea820f714d10f|Setting.html:3045|動的HTML gradeColumns|成績として出す列|gradeSelect|—|—|—|未|未|未翻訳|
|abbdb3ed7320be8d|Setting.html:3045|動的HTML gradeColumns|生徒の並び順|gradeSelect|—|—|—|未|未|未翻訳|
|7a37de63edd1dd8c|Setting.html:3045|画面 gradeColumns|名前の昇順（数字順に対応）|—|—|—|—|未|未|未翻訳|
|d86419dc26172744|Setting.html:3045|画面 gradeColumns|出席番号の昇順（空欄は末尾）|—|—|—|—|未|未|未翻訳|
|74ad7924ae24e77f|Setting.html:3045|画面 gradeColumns|生徒一覧の掲載順|—|—|—|—|未|未|未翻訳|
|bec2044df7cc283f|Setting.html:3045|動的HTML gradeColumns|先頭に置く列|gradeButton|—|—|—|未|未|未翻訳|
|d406361f378a0600|Setting.html:3045|画面 gradeColumns|＋ 列を追加|—|—|—|—|未|未|未翻訳|
|5f7d1c99cdf94390|Setting.html:3049|文字列 gradeColumns|青木 葵|—|—|—|—|未|未|未翻訳|
|efa8303dbab1b7f7|Setting.html:3049|文字列 gradeColumns|佐伯 悠|—|—|—|—|未|未|未翻訳|
|28df001a5e474058|Setting.html:3049|文字列 gradeColumns|回答例|—|—|—|—|未|未|未翻訳|
|2fdb3183e7811914|Setting.html:3049|文字列 gradeColumns|要確認|—|—|—|—|未|未|未翻訳|
|d1d9723c4d1b8549|Setting.html:3054|文字列 gradeColumns|未回答は空欄です。チェック時に回答シートの授業日セルを色付けします。|—|—|—|—|未|未|未翻訳|
|17134837fb152dbd|Setting.html:3054|文字列 gradeColumns|出力前チェックを実行|—|—|—|—|未|未|未翻訳|
|bd6f5ad7b6594ba1|Setting.html:3052|動的HTML gradeColumns|出力イメージ|—|—|—|—|未|未|未翻訳|
|bbd44c565d67371a|Setting.html:3052|動的HTML gradeColumns|{valueHeader} ／ 表示例（架空データ）|valueHeader|—|—|—|未|未|未翻訳|
|612d94cd1117ffe5|Setting.html:3057|動的HTML gradeCalendar|ICSとクラスの対応|length|—|—|—|未|未|未翻訳|
|8c67b6bfe381f45a|Setting.html:3057|動的HTML gradeCalendar|ICSは任意です。読み込まなくても出力できます。現在の保存日程：|length|—|—|—|未|未|未翻訳|
|417bec5c604f7dec|Setting.html:3057|動的HTML gradeCalendar|件|length, map|—|—|—|未|未|未翻訳|
|b8fe75a606f1a5b9|Setting.html:3057|動的HTML gradeCalendar|ICSファイル|length, map|—|—|—|未|未|未翻訳|
|704d369e3a6e4737|Setting.html:3057|動的HTML gradeCalendar|個別予定の日本時間・UTCに対応。繰り返し指定は個別予定に展開して書き出してください。|length, map|—|—|—|未|未|未翻訳|
|c62fbcbdf7d0efc8|Setting.html:3057|動的HTML gradeCalendar|クラス|length, map|—|—|—|未|未|未翻訳|
|2e43afbb948041b2|Setting.html:3057|動的HTML gradeCalendar|対応する授業名|length, map|—|—|—|未|未|未翻訳|
|c131d451c5e62ccd|Setting.html:3057|画面 gradeCalendar|ICSを使わない|—|—|—|—|未|未|未翻訳|
|4e8226ac49c267a0|Setting.html:3064|動的HTML gradeSheetLink|回答シートへ ↗|—|—|—|—|未|未|未翻訳|
|348cd8a1d5047c0e|Setting.html:3073|画面 gradeSplit|授業回を選択|—|—|—|—|未|未|未翻訳|
|5fdea64cbc9cf708|Setting.html:3073|画面 gradeSplit|① 1回目|—|—|—|—|未|未|未翻訳|
|9be76ff31e062510|Setting.html:3073|画面 gradeSplit|② 2回目|—|—|—|—|未|未|未翻訳|
|886c3bd09a5a2223|Setting.html:3073|画面 gradeSplit|除外|—|—|—|—|未|未|未翻訳|
|0768ed308c9afee1|Setting.html:3076,3115|文字列 gradeSplit|内容を表示|—|—|—|—|未|未|未翻訳|
|45c3b0bead9a4566|Setting.html:3076|aria-label gradeSplit|授業回|—|—|—|—|未|未|未翻訳|
|5c6463366af81919|Setting.html:3078|画面 gradeSplit|授業回を確定|—|—|—|—|未|未|未翻訳|
|840ebfd651a03272|Setting.html:3078|動的HTML gradeSplit|回答が1件の生徒も含めて、授業回を選択してください。{rows}{value}|rows, value|—|—|—|未|未|未翻訳|
|128dbe83743e6977|Setting.html:3082|動的HTML renderGradeReview|出力前チェックで情報更新してください。|gradeButton|—|—|—|未|未|未翻訳|
|778bc4aca5b4b82a|Setting.html:3088,3168,3316|文字列 renderGradeReview|日付不明|—|—|—|—|未|未|未翻訳|
|5a8e6cb09d8925f6|Setting.html:3088|文字列 renderGradeReview|授業予定外|—|—|—|—|未|未|未翻訳|
|a447d936cf685387|Setting.html:3088|文字列 renderGradeReview|提出日より後|—|—|—|—|未|未|未翻訳|
|9ee40dc135227003|Setting.html:3088|文字列 renderGradeReview|同日重複|—|—|—|—|未|未|未翻訳|
|a31a687015106f3d|Setting.html:3098|画面 renderGradeReview|値を選択|—|—|—|—|未|未|未翻訳|
|d56507a1e982f1e5|Setting.html:3098|画面 renderGradeReview|この値を使う|—|—|—|—|未|未|未翻訳|
|0113df35bb49ee1e|Setting.html:3103|文字列 renderGradeReview|補正の再確認|—|—|—|—|未|未|未翻訳|
|02944a7bf8536563|Setting.html:3103|文字列 renderGradeReview|授業回未定|—|—|—|—|未|未|未翻訳|
|0a0094f1e621bd5e|Setting.html:3103|文字列 renderGradeReview|採否の再確認|—|—|—|—|未|未|未翻訳|
|29a397ae607cf264|Setting.html:3108|文字列 renderGradeReview|シートで修正|—|—|—|—|未|未|未翻訳|
|8ff1edc46deb4fd3|Setting.html:3109|画面 renderGradeReview|予定外に残す|—|—|—|—|未|未|未翻訳|
|cba8bc34f64f4e6e|Setting.html:3110|文字列 renderGradeReview|授業回を指定|—|—|—|—|未|未|未翻訳|
|792afe9633e54f3f|Setting.html:3110|画面 renderGradeReview|この回答を採用|—|—|—|—|未|未|未翻訳|
|ca2d9864d594ac85|Setting.html:3111|文字列 renderGradeReview|個別補正で確認|—|—|—|—|未|未|未翻訳|
|556b7e1f7f22e205|Setting.html:3115|文字列 renderGradeReview|空欄|—|—|—|—|未|未|未翻訳|
|cf66758c1501a28c|Setting.html:3120|文字列 renderGradeReview|閉じる ▴|—|—|—|—|未|未|未翻訳|
|aa88ea9b8f318932|Setting.html:3120|文字列 renderGradeReview|授業回を分ける ▾|—|—|—|—|未|未|未翻訳|
|3159bb714bc28200|Setting.html:3124|文字列 renderGradeReview|未適用の入力があります。個別補正・一括操作で適用してください。|—|—|—|—|未|未|未翻訳|
|5041a4d28eb0e5bb|Setting.html:3124|文字列 renderGradeReview|シートで修正後に「情報更新」を押してください。|—|—|—|—|未|未|未翻訳|
|35aa42cd051c29cd|Setting.html:3124,3304|文字列 renderGradeReview|確認が完了しました。|—|—|—|—|未|未|未翻訳|
|bd86695424529e62|Setting.html:3125|動的HTML renderGradeReview|件|—|—|—|—|未|未|未翻訳|
|07ef7774287f56e2|Setting.html:3128|文字列 renderGradeReview|ほか|—|—|—|—|未|未|未翻訳|
|3f09852b65294fec|Setting.html:3128|文字列 renderGradeReview|未設定|—|—|—|—|未|未|未翻訳|
|7967fdfc242cb0a7|Setting.html:3129|文字列 renderGradeReview|確認理由|—|—|—|—|未|未|未翻訳|
|071a6ad2d8c645b6|Setting.html:3129|文字列 renderGradeReview|クラス|—|—|—|—|未|未|未翻訳|
|3b2969b636f807cf|Setting.html:3129|文字列 renderGradeReview|生徒名|—|—|—|—|未|未|未翻訳|
|8fb9a9a485dfa2d0|Setting.html:3129|文字列 renderGradeReview|提出日時|—|—|—|—|未|未|未翻訳|
|f273c82784d53aff|Setting.html:3129,3191|文字列 renderGradeReview|授業日|—|—|—|—|未|未|未翻訳|
|fd45d7e94c9f2263|Setting.html:3129|文字列 renderGradeReview|回答の内容|—|—|—|—|未|未|未翻訳|
|6a1153688ae8aff6|Setting.html:3129|文字列 renderGradeReview|評価|—|—|—|—|未|未|未翻訳|
|cd9331f0f3d9e57b|Setting.html:3129|文字列 renderGradeReview|対応|—|—|—|—|未|未|未翻訳|
|df38348dae3b0bec|Setting.html:3129|文字列 renderGradeReview|対象シート|—|—|—|—|未|未|未翻訳|
|c514ed918242b43f|Setting.html:3130|文字列 renderGradeReview|出力プレビューへ|—|—|—|—|未|未|未翻訳|
|47120aff81920891|Setting.html:3128|動的HTML renderGradeReview|確認が必要な回答　{total}件|total|—|—|—|未|未|未翻訳|
|bf3218fa307f8c98|Setting.html:3128|動的HTML renderGradeReview|授業予定　{value}|value|—|—|—|未|未|未翻訳|
|2014e7f13a7fd0b2|Setting.html:3146|画面 add|取り消す|—|—|—|—|未|未|未翻訳|
|fc32cd88a560144e|Setting.html:3158|文字列 add|授業回を分割|—|—|—|—|未|未|未翻訳|
|53b1a0745ebc6e49|Setting.html:3161|文字列 add|の回答を採用|—|—|—|—|未|未|未翻訳|
|3ff088054478c321|Setting.html:3166|文字列 add|予定外として残す|—|—|—|—|未|未|未翻訳|
|95bf8c8a49b6e04e|Setting.html:3166|文字列 add|日付を補正|—|—|—|—|未|未|未翻訳|
|aef2d436168dc98e|Setting.html:3168|文字列 add|を|—|—|—|—|未|未|未翻訳|
|3f08565a630c5ed1|Setting.html:3168|文字列 add|予定外に設定|—|—|—|—|未|未|未翻訳|
|39cfbe20098d1342|Setting.html:3168|文字列 add|予定内に設定|—|—|—|—|未|未|未翻訳|
|e3336b8502a017bf|Setting.html:3169|文字列 add|授業回数|count|—|—|—|未|未|未翻訳|
|6d65378616b32497|Setting.html:3169|文字列 add|回|count|—|—|—|未|未|未翻訳|
|a361e7c121f20b24|Setting.html:3174|動的HTML add|対応済みの判断　{length}件|length|—|—|—|未|未|未翻訳|
|3d7042305bb647c2|Setting.html:3179|動的HTML gradeAdvanced|個別補正・一括操作|—|—|—|—|未|未|未翻訳|
|c87b5b5045e946e1|Setting.html:3180|動的HTML gradeAdvanced|確認するクラス{value}|value|—|—|—|未|未|未翻訳|
|5b6a139aa00b81e2|Setting.html:3181|画面 gradeAdvanced|このクラスの入力をまとめて適用|—|—|—|—|未|未|未翻訳|
|02369cd852a122c6|Setting.html:3189|動的HTML gradeAdvanced|この手順で確認が必要なものはありません。|—|—|—|—|未|未|未翻訳|
|78c9d1e178c7bc34|Setting.html:3190|動的HTML gradeAdvanced|回答ごとに日付を手動修正（正しい日付に見える入力ミスも修正できます）|—|—|—|—|未|未|未翻訳|
|a81bf56f071f6993|Setting.html:3191|動的HTML gradeAdvanced|クラス共通の授業回数を設定|dateInputControl|—|—|—|未|未|未翻訳|
|06f4bfeec98fb89f|Setting.html:3191|動的HTML gradeAdvanced|授業日|dateInputControl|—|—|—|未|未|未翻訳|
|5f2add6726754278|Setting.html:3191|動的HTML gradeAdvanced|授業回数|gradeButton|—|—|—|未|未|未翻訳|
|0a23fe0bdef6d3ea|Setting.html:3191|画面 gradeAdvanced|この日の授業回数を設定|—|—|—|—|未|未|未翻訳|
|c18889b243119601|Setting.html:3196|動的HTML gradeOutput|{value}人|value|—|—|—|未|未|未翻訳|
|a48bda0cbd4c41b5|Setting.html:3197|動的HTML gradeOutput|{value}　{value}人|value, value|—|—|—|未|未|未翻訳|
|2970b6439f60aeb5|Setting.html:3199|文字列 gradeOutput|つのCSVをZIPにまとめます。|length|—|—|—|未|未|未翻訳|
|8f8febe14a9c4762|Setting.html:3200|文字列 gradeOutput|出力前チェックで再確認してください。|—|—|—|—|未|未|未翻訳|
|6a88eaf8d5d417b3|Setting.html:3200|文字列 gradeOutput|✓ 確認済み・エラー 0件|—|—|—|—|未|未|未翻訳|
|0c78f24e6a91d733|Setting.html:3200|文字列 gradeOutput|出力の確認へ →|format|—|—|—|未|未|未翻訳|
|0112d257b3e613d0|Setting.html:3198|動的HTML gradeOutput|未回答は空欄です。授業が複数回ある日は回ごとに列を分けます。|—|—|—|—|未|未|未翻訳|
|fac731a0308e18da|Setting.html:3199|動的HTML gradeOutput|出力ファイル|—|—|—|—|未|未|未翻訳|
|9622784a5df53550|Setting.html:3199|動的HTML gradeOutput|{value}文字コード　UTF-8（BOM付き）|value|—|—|—|未|未|未翻訳|
|ae7037a99f907fd2|Setting.html:3210|動的HTML renderGradeConflicts|現在：|esc|—|—|—|未|未|未翻訳|
|c3e066a6b34fbdf3|Setting.html:3210|動的HTML renderGradeConflicts|読み込み：|esc|—|—|—|未|未|未翻訳|
|13eb89515facbedb|Setting.html:3210|画面 renderGradeConflicts|どちらを使うか選択|—|—|—|—|未|未|未翻訳|
|5756cce168615a27|Setting.html:3210|画面 renderGradeConflicts|現在の判断を保持|—|—|—|—|未|未|未翻訳|
|a6fe378cd78724e1|Setting.html:3210|画面 renderGradeConflicts|読み込んだ判断を使う|—|—|—|—|未|未|未翻訳|
|81f35233a1a52273|Setting.html:3304|文字列 gradeCaptureCorrection|未適用の入力があります。|—|—|—|—|未|未|未翻訳|
|6cdff04cb18dbb61|Setting.html:3310|文字列 gradeCorrectionRule|の各回答の扱いを選択してください。|label|—|—|—|未|未|未翻訳|
|cb08127bf645a410|Setting.html:3312|文字列 gradeCorrectionRule|の授業回を確認してください。同じ回には1件だけ割り当てられます。|label|—|—|—|未|未|未翻訳|
|e173a4e18daac52d|Setting.html:3316|文字列 gradeCorrectionRule|の補正先の日付を指定してください。|—|—|—|—|未|未|未翻訳|
|17991fb13db65211|Setting.html:3328|文字列 gradeCorrectionRule|件の修正を反映しました。|length|—|—|—|未|未|未翻訳|
|2cea09fbeeb0ab19|Setting.html:3342|画面 gradeCorrectionRule|下書き保存済み|—|—|—|—|未|未|未翻訳|
|04bf6469446659e5|Setting.html:3349|文字列 gradeCorrectionRule|保存済みを再読み込み|—|—|—|—|未|未|未翻訳|
|a78e210660aa6815|Setting.html:3349|文字列 gradeCorrectionRule|未保存の入力を破棄します。|—|—|—|—|未|未|未翻訳|
|a311fe61acabb44b|Setting.html:3349,3427|文字列 gradeCorrectionRule|読み込む|—|—|—|—|未|未|未翻訳|
|ed3f216b5d5c011d|Setting.html:3360|エラー gradeCorrectionRule|クラスを選択してください。|—|—|—|—|未|未|未翻訳|
|490e4d1e59d9d858|Setting.html:3362|エラー gradeCorrectionRule|授業日と成績の列を選んでください。|—|—|—|—|未|未|未翻訳|
|4248db9900437ff8|Setting.html:3387|エラー gradeCorrectionRule|1回目と2回目にそれぞれ回答を割り当ててください。|—|—|—|—|未|未|未翻訳|
|5102b4907826ed0c|Setting.html:3391|画面 gradeCorrectionRule|作業下書きを保存しました。|—|—|—|—|未|未|未翻訳|
|3925504e8d856d7f|Setting.html:3393,3400|エラー gradeCorrectionRule|プリセットを選択してください。|—|—|—|—|未|未|未翻訳|
|ce9155d952e02da4|Setting.html:3398|画面 gradeCorrectionRule|プリセットを保存しました。|—|—|—|—|未|未|未翻訳|
|4a11296f1ddbf64c|Setting.html:3400|文字列 gradeCorrectionRule|プリセットを削除|—|—|—|—|未|未|未翻訳|
|f39d75023a289739|Setting.html:3400|文字列 gradeCorrectionRule|作業下書きと元回答は残します。|—|—|—|—|未|未|未翻訳|
|1de02adc32e7ccb2|Setting.html:3400|文字列 gradeCorrectionRule|削除する|—|—|—|—|未|未|未翻訳|
|2f56c76d6a8dc4df|Setting.html:3401|画面 gradeCorrectionRule|成績出力設定のJSONを作成しました。|—|—|—|—|未|未|未翻訳|
|72edc69fedd78cde|Setting.html:3407|文字列 gradeCorrectionRule|出力の確認|format|—|—|—|未|未|未翻訳|
|1c5d10e0240d292d|Setting.html:3407|文字列 gradeCorrectionRule|人|—|—|—|—|未|未|未翻訳|
|5e1b5e3a6568a4ff|Setting.html:3407|文字列 gradeCorrectionRule|\n成績ファイルをこのPCに保存します。|—|—|—|—|未|未|未翻訳|
|cd1010ef2a68925f|Setting.html:3407|文字列 gradeCorrectionRule|をダウンロード|format|—|—|—|未|未|未翻訳|
|13118a38a0ffbc36|Setting.html:3408|動的HTML gradeCorrectionRule|を保存|—|—|—|—|未|未|未翻訳|
|7b517236ff1eb61d|Setting.html:3416|エラー gradeCorrectionRule|授業日と1〜20の回数を指定してください。|—|—|—|—|未|未|未翻訳|
|9c7e6f59c0123108|Setting.html:3423|エラー gradeCorrectionRule|出力する値を選んでください。|—|—|—|—|未|未|未翻訳|
|3364ebf836fa1a8a|Setting.html:3427|エラー gradeCorrectionRule|ICSは2MB以内で指定してください。|—|—|—|—|未|未|未翻訳|
|3b7b263fd1d9f6ff|Setting.html:3427|文字列 gradeCorrectionRule|授業日一覧を読み込む|—|—|—|—|未|未|未翻訳|
|e736d15662af9cfd|Setting.html:3427|文字列 gradeCorrectionRule|件の予定で基準日程を更新します。先生が保存した補正・予定内の判断は保持します。|length|—|—|—|未|未|未翻訳|

## Scoring.html の移行候補（503件）

|ID|出典|利用場面|原文|変数|日本語修正|英語案|監査版|Neon|Opus|採否|
|---|---|---|---|---|---|---|---|---|---|---|
|2e2721d9a2658ed6|Scoring.html:113|aria-label|画面の移動|—|—|—|—|未|未|未翻訳|
|8a714e7d55f86ff4|Scoring.html:113|title|名前の自動表示を設定・修復（初回・異常時のみ）|—|—|—|—|未|未|未翻訳|
|833a731f62b5bf52|Scoring.html:113|aria-label|名前の自動表示の説明|—|—|—|—|未|未|未翻訳|
|1af967e96fba9193|Scoring.html:113|data-help-title|名前の自動表示|—|—|—|—|未|未|未翻訳|
|f2cf77dc6f18a2c2|Scoring.html:113|data-help-body|既存フォームへの初回設定や、名前の数式を消したときの修復に使います。設定後は回答のクラスとメールアドレスで生徒一覧を参照し、スプシを閉じていても名前を自動表示します。通常は押す必要はありません。名簿と異なる既存名や独自数式がある場合は、変更せず該当行を案内します。回答・採点・コメントは保持します。未照合の場合は生徒一覧を確認してください。|—|—|—|—|未|未|未翻訳|
|ad08b018a5ee7dd1|Scoring.html:113|aria-label|まとめて保存（未送信の差分をGASへ一括反映）|—|—|—|—|未|未|未翻訳|
|4f5b24f7fa2da49a|Scoring.html:113|title|未送信の差分をまとめてGASへ保存|—|—|—|—|未|未|未翻訳|
|b7f8f2fe238d6a6d|Scoring.html:116|aria-label|ショートカットの説明|—|—|—|—|未|未|未翻訳|
|5498094103aab46f|Scoring.html:137|aria-label|生徒の提出内容|—|—|—|—|未|未|未翻訳|
|bbd4d184aa65cec2|Scoring.html:141|aria-label|操作|—|—|—|—|未|未|未翻訳|
|2f70d9728ebe1b0d|Scoring.html:142|aria-label|採点対象スプレッドシートを開く|—|—|—|—|未|未|未翻訳|
|3191a71b662b4693|Scoring.html:142|title|採点対象スプレッドシートを開く|—|—|—|—|未|未|未翻訳|
|e5a4481f42bb6919|Scoring.html:143|title|採点対象のシートを選択|—|—|—|—|未|未|未翻訳|
|f21af8555c4f7d6d|Scoring.html:143|aria-label|シート|—|—|—|—|未|未|未翻訳|
|17830138fda30331|Scoring.html:144|title|最初に採点する行番号|—|—|—|—|未|未|未翻訳|
|4e84fb95f88a33ba|Scoring.html:144|aria-label|開始行 (START_ROW)|—|—|—|—|未|未|未翻訳|
|a8de4937f6821950|Scoring.html:146|aria-label|末行から開始|—|—|—|—|未|未|未翻訳|
|6edee4dbee516eae|Scoring.html:146|title|シート末行から採点|—|—|—|—|未|未|未翻訳|
|0276d92f123af67d|Scoring.html:148|aria-label|採点対象と開始行の説明|—|—|—|—|未|未|未翻訳|
|5e89608a3664ea91|Scoring.html:148|data-help-title|採点対象と開始行|—|—|—|—|未|未|未翻訳|
|cbc0fab485944bad|Scoring.html:148|data-help-body|登録した回答シートを選び、開始行を指定して「適用」を押します。チェックを入れると末行から開始します。|—|—|—|—|未|未|未翻訳|
|10dea11f9bd3321d|Scoring.html:148|title|シート/開始行を適用して読み込み|—|—|—|—|未|未|未翻訳|
|77b5aca15d15f4b6|Scoring.html:149|aria-label|設定を開く|—|—|—|—|未|未|未翻訳|
|cf27993fc5098a07|Scoring.html:149|title|設定|—|—|—|—|未|未|未翻訳|
|27bda0ffe642aa5a|Scoring.html:155|aria-label|回答表示（スクロール）|—|—|—|—|未|未|未翻訳|
|5c081e404d9096d3|Scoring.html:160|aria-label|採点入力エリア|—|—|—|—|未|未|未翻訳|
|8fe8c28858195583|Scoring.html:161|aria-label|採点指標と得点入力|—|—|—|—|未|未|未翻訳|
|c1efb2ce0add7caa|Scoring.html:166|placeholder|枠1|—|—|—|—|未|未|未翻訳|
|111c48a25c8838ea|Scoring.html:166|aria-label|枠1の項目名|—|—|—|—|未|未|未翻訳|
|8ce3dbbe8800f78c|Scoring.html:167,171,175,179,183|title|空欄はシートの既存値を保持します|—|—|—|—|未|未|未翻訳|
|da45d5a444c21656|Scoring.html:170|placeholder|枠2|—|—|—|—|未|未|未翻訳|
|584c5158a5c80fe2|Scoring.html:170|aria-label|枠2の項目名|—|—|—|—|未|未|未翻訳|
|aa7ef4dd107453eb|Scoring.html:174|placeholder|枠3|—|—|—|—|未|未|未翻訳|
|3c4a589900ee0ea5|Scoring.html:174|aria-label|枠3の項目名|—|—|—|—|未|未|未翻訳|
|f01ccd45348e65e6|Scoring.html:178|placeholder|枠4|—|—|—|—|未|未|未翻訳|
|0865e63936f17542|Scoring.html:178|aria-label|枠4の項目名|—|—|—|—|未|未|未翻訳|
|fe5f5bf246e2caaf|Scoring.html:182|placeholder|枠5|—|—|—|—|未|未|未翻訳|
|36bf6c410ff10ebd|Scoring.html:182|aria-label|枠5の項目名|—|—|—|—|未|未|未翻訳|
|67777ecc09c7efce|Scoring.html:187|aria-label|列チェック（5列）|—|—|—|—|未|未|未翻訳|
|04ff17f5ec595f04|Scoring.html:188|aria-label|総合 列チェック|—|—|—|—|未|未|未翻訳|
|da9cf81401c5b6d0|Scoring.html:188,189,190,191,192|title|上のscore入力をロック|—|—|—|—|未|未|未翻訳|
|63d3897bf0420291|Scoring.html:189|aria-label|内容 列チェック|—|—|—|—|未|未|未翻訳|
|434170aea7c1d9ab|Scoring.html:190|aria-label|用語 列チェック|—|—|—|—|未|未|未翻訳|
|d50d0ef8a9691eda|Scoring.html:191|aria-label|因果 列チェック|—|—|—|—|未|未|未翻訳|
|e2a16e364cc77929|Scoring.html:192|aria-label|根拠 列チェック|—|—|—|—|未|未|未翻訳|
|949600a6319882a8|Scoring.html:197|aria-label|現在のテンプレ条件|—|—|—|—|未|未|未翻訳|
|c02eeca0d75d1953|Scoring.html:203|aria-label|講評・改善点（最大3枠）|—|—|—|—|未|未|未翻訳|
|aaaf98d0043bcebf|Scoring.html:206|placeholder|「再評価」ボタンで講評を生成します（必要なら編集）|—|—|—|—|未|未|未翻訳|
|96f6cc047dd3d8f7|Scoring.html:207,212,217|title|この枠を再評価（ルール）|—|—|—|—|未|未|未翻訳|
|09607cb8664dac06|Scoring.html:211,216|placeholder|（未使用）|—|—|—|—|未|未|未翻訳|
|5d75842ae1fbe867|Scoring.html:224|aria-label|採点入力の保存の説明|—|—|—|—|未|未|未翻訳|
|fe2dd32179e0ba53|Scoring.html:224|data-help-title|採点入力の保存|—|—|—|—|未|未|未翻訳|
|519fc3f27c659dbb|Scoring.html:224|data-help-body|入力はブラウザーの下書きにも保持され、約60秒ごとにシートへ自動保存します。画面下の保存状態を確認してください。列チェックは点数の編集をロックします。|—|—|—|—|未|未|未翻訳|
|2aff42d9f73a139b|Scoring.html:233|aria-label|設定|—|—|—|—|未|未|未翻訳|
|f33e13592dca5abf|Scoring.html:235|aria-label|採点設定の適用範囲の説明|—|—|—|—|未|未|未翻訳|
|31bae7c2199263e6|Scoring.html:235|data-help-title|採点設定の適用範囲|—|—|—|—|未|未|未翻訳|
|5a3dbe7a49e91586|Scoring.html:235|data-help-body|回答先は管理画面の登録から取得します。列・採点枠の設定は全クラス共通です。|—|—|—|—|未|未|未翻訳|
|7b82d017eb0224f2|Scoring.html:236|aria-label|設定を閉じる|—|—|—|—|未|未|未翻訳|
|17132a443171f41e|Scoring.html:236|title|閉じる|—|—|—|—|未|未|未翻訳|
|8acbb6a3a482427c|Scoring.html:243|aria-label|重複回答の判定の説明|—|—|—|—|未|未|未翻訳|
|b7d1b9e956f81630|Scoring.html:243|data-help-title|重複回答の判定|—|—|—|—|未|未|未翻訳|
|e3768a2e2bf4c7ef|Scoring.html:243|data-help-body|同じ生徒・クラス・授業日の回答を比較します。授業日が不明な回答と未確認の重複は返却を保留します。比較画面で採用する回答を選んでください。|—|—|—|—|未|未|未翻訳|
|37e44b0b407e1c03|Scoring.html:248|aria-label|ヘッダ行の説明|—|—|—|—|未|未|未翻訳|
|8e51e2c8d2d4cddc|Scoring.html:265|aria-label|生徒名の列の説明|—|—|—|—|未|未|未翻訳|
|2d7e3c39e2838e87|Scoring.html:281|aria-label|回答の表示列の説明|—|—|—|—|未|未|未翻訳|
|42e532d22409910a|Scoring.html:321|aria-label|点数の保存列の説明|—|—|—|—|未|未|未翻訳|
|a5a1ff07df15528e|Scoring.html:359|aria-label|講評の保存列の説明|—|—|—|—|未|未|未翻訳|
|df9f9bc4ab18c59f|Scoring.html:388|aria-label|ルール出力の保存列の説明|—|—|—|—|未|未|未翻訳|
|d6195a7c97d622aa|Scoring.html:413|aria-label|ルールテンプレの説明|—|—|—|—|未|未|未翻訳|
|165400c6926e6308|Scoring.html:413|data-help-title|ルールテンプレ|—|—|—|—|未|未|未翻訳|
|e8ff073cbe87569b|Scoring.html:413|data-help-body|保存済みのテンプレートから1件を選びます。点数の入力に応じて講評を作成します。選択後は設定を保存してください。|—|—|—|—|未|未|未翻訳|
|ee0dda30628c6668|Scoring.html:415|title|自動講評に使うルールテンプレを選択|—|—|—|—|未|未|未翻訳|
|960cfc2426ec2278|Scoring.html:418|title|テンプレ一覧を再読み込み|—|—|—|—|未|未|未翻訳|
|e145caaed4461289|Scoring.html:468|aria-label|採点テンプレ|—|—|—|—|未|未|未翻訳|
|89452bded4b6e7c0|Scoring.html:468|title|採点テンプレの編集|—|—|—|—|未|未|未翻訳|
|40f6b1492564f1df|Scoring.html:6|画面|採点くん|—|—|—|—|未|未|未翻訳|
|85323c2f1238bbc3|Scoring.html:113|画面|turret 採点|—|—|—|—|未|未|未翻訳|
|b112c12f2bdd7646|Scoring.html:113|画面|管理画面|—|—|—|—|未|未|未翻訳|
|511b875314c91744|Scoring.html:113|画面|運用スプレッドシート|—|—|—|—|未|未|未翻訳|
|456e5f233dcf0275|Scoring.html:113,468|画面|採点テンプレ|—|—|—|—|未|未|未翻訳|
|ad3a62c251fd2b39|Scoring.html:113|画面|名前の自動表示|—|—|—|—|未|未|未翻訳|
|8715be5a74fc4803|Scoring.html:113|画面|まとめて保存|—|—|—|—|未|未|未翻訳|
|66f14b1241324b9f|Scoring.html:114,118|画面|キー操作|—|—|—|—|未|未|未翻訳|
|8f4d7bb870d2061a|Scoring.html:119|画面|：生徒（前/次）|—|—|—|—|未|未|未翻訳|
|a08bb1a0cc484765|Scoring.html:120|画面|：スコア枠移動（右端→講評）|—|—|—|—|未|未|未翻訳|
|5dfcac987e0b4766|Scoring.html:121|画面|：採点対象シート移動|—|—|—|—|未|未|未翻訳|
|fa18117b11d57c89|Scoring.html:122|画面|：次のスコア（右端→講評）|—|—|—|—|未|未|未翻訳|
|fe21146a86914c1f|Scoring.html:123|画面|：1桁専用の枠は押した数字に置換。ほかの枠は通常入力。得点の空欄は既存値を保持|—|—|—|—|未|未|未翻訳|
|b2785340cd904980|Scoring.html:124|画面|：ラベル編集 ⇄ スコアへ戻る|—|—|—|—|未|未|未翻訳|
|bf1fb43427091076|Scoring.html:125|画面|：スコア枠/講評欄をすべて再評価|—|—|—|—|未|未|未翻訳|
|a0f4fd7671595677|Scoring.html:126|画面|：採点スプシへ|—|—|—|—|未|未|未翻訳|
|bc969d1019cc26aa|Scoring.html:127|画面|：ルールへ|—|—|—|—|未|未|未翻訳|
|0f59a5f4f670b1a4|Scoring.html:128|画面|（講評/改善点）：下の枠へ（最後は採点へ戻る）|—|—|—|—|未|未|未翻訳|
|a3a789c066c161d0|Scoring.html:129|画面|：ラベル編集中→スコアへ戻る|—|—|—|—|未|未|未翻訳|
|4273cefb24647a32|Scoring.html:130|画面|：まとめて保存|—|—|—|—|未|未|未翻訳|
|5c06fddaa0bb7a5f|Scoring.html:139,2172|画面|生徒名：-|—|—|—|—|未|未|未翻訳|
|bf65cfb29b24bfb1|Scoring.html:140|画面|行:|—|—|—|—|未|未|未翻訳|
|41d0cc8c8e236158|Scoring.html:140|画面|/ ヘッダ:|—|—|—|—|未|未|未翻訳|
|f6f756c88cb7f00f|Scoring.html:142|画面|シート|—|—|—|—|未|未|未翻訳|
|ac81481951d4e384|Scoring.html:148|画面|適用|—|—|—|—|未|未|未翻訳|
|4002880df6c43038|Scoring.html:198|画面|現在のテンプレ条件|—|—|—|—|未|未|未翻訳|
|2ac4864634fcb5f8|Scoring.html:205|画面|講評・改善点|—|—|—|—|未|未|未翻訳|
|c580e7d52cecce46|Scoring.html:210,215|画面|（未使用）|—|—|—|—|未|未|未翻訳|
|de0eea86ecdeb654|Scoring.html:222|画面|この行の下書きを破棄して読み直す|—|—|—|—|未|未|未翻訳|
|d086c338dd9e2ce2|Scoring.html:223|画面|状態: 初期化中...|—|—|—|—|未|未|未翻訳|
|6ed10d134e4c427d|Scoring.html:235|画面|設定|—|—|—|—|未|未|未翻訳|
|8b34931c426d38a5|Scoring.html:239|画面|採点対象・列設定・講評ルールなどを変更します。|—|—|—|—|未|未|未翻訳|
|98f58f8a3cb10c03|Scoring.html:241|画面|画面タイトル（このブラウザのみ）|—|—|—|—|未|未|未翻訳|
|61a608bf0b2cea78|Scoring.html:242|画面|列設定を変更するには、対象の回答を読み込んでください。|—|—|—|—|未|未|未翻訳|
|7102a59d87694c62|Scoring.html:243|画面|授業日の列（重複判定）|—|—|—|—|未|未|未翻訳|
|a533a74274b24067|Scoring.html:246,250|画面|ヘッダ行|—|—|—|—|未|未|未翻訳|
|a8b00747b7bebb5c|Scoring.html:251|画面|採点画面上段の見出し（表示列の項目名）として使う行番号です。|—|—|—|—|未|未|未翻訳|
|0a8300ab25599a08|Scoring.html:252|画面|例:|—|—|—|—|未|未|未翻訳|
|8a4ec00ab7e8fa35|Scoring.html:253|画面|未入力の場合は|—|—|—|—|未|未|未翻訳|
|17700e9d22bbc44e|Scoring.html:253|画面|1行目|—|—|—|—|未|未|未翻訳|
|974c33bda46d662d|Scoring.html:253|画面|を使用します。開始行（採点対象）とは独立です。|—|—|—|—|未|未|未翻訳|
|f1fa311cfc0d0f08|Scoring.html:263,267|画面|生徒名の列|—|—|—|—|未|未|未翻訳|
|dfa9a74dd9d8ac6d|Scoring.html:268|画面|ヘッダ名をプルダウンから選択します（列移動に追従）。|—|—|—|—|未|未|未翻訳|
|b79ad36fbc3c8f0a|Scoring.html:269|画面|未指定の場合は表示されません。|—|—|—|—|未|未|未翻訳|
|42928f63ff670dd5|Scoring.html:279|画面|採点画面表示列|—|—|—|—|未|未|未翻訳|
|1fcf86d2498844c2|Scoring.html:283|画面|表示列の指定|—|—|—|—|未|未|未翻訳|
|fab21d3ebc7129c0|Scoring.html:284|画面|採点画面に表示するヘッダ名をプルダウンから選択します（列移動に追従）。|—|—|—|—|未|未|未翻訳|
|3388795cfa146dca|Scoring.html:285|画面|未使用の枠は空欄のままでOKです。|—|—|—|—|未|未|未翻訳|
|9af49693d6b76b53|Scoring.html:319|画面|採点値入力列|—|—|—|—|未|未|未翻訳|
|b29664bd36ceb2cc|Scoring.html:323|画面|採点列の指定|—|—|—|—|未|未|未翻訳|
|411ba8861a072411|Scoring.html:324|画面|各枠でヘッダ名をプルダウンから選択します（列移動に追従）。未使用の枠は空欄にできます。|—|—|—|—|未|未|未翻訳|
|0edf50cbf804969a|Scoring.html:325|画面|同じ列は複数の採点枠に指定できません。|—|—|—|—|未|未|未翻訳|
|c62aef4dd292964c|Scoring.html:357|画面|講評/改善点入力列|—|—|—|—|未|未|未翻訳|
|5c201709d1191fc2|Scoring.html:361|画面|講評/改善点入力列（最大3）|—|—|—|—|未|未|未翻訳|
|b5f25aff4cab4733|Scoring.html:362|画面|出力1〜3の書き込み先をヘッダ名で指定します（列移動に追従）。|—|—|—|—|未|未|未翻訳|
|185e0458df8207d0|Scoring.html:363|画面|未使用の枠は空欄のままでOKです（指定した枠だけ駆動します）。|—|—|—|—|未|未|未翻訳|
|07def5f730b03504|Scoring.html:370|画面|（枠1）|—|—|—|—|未|未|未翻訳|
|5a689f11d0ab0d48|Scoring.html:374|画面|（枠2）|—|—|—|—|未|未|未翻訳|
|b6104d06f51e615b|Scoring.html:378|画面|（枠3）|—|—|—|—|未|未|未翻訳|
|e26f55663cd37019|Scoring.html:386,390|画面|編集有効化|—|—|—|—|未|未|未翻訳|
|a3957d074bf6fb53|Scoring.html:391|画面|チェックした枠だけ、採点画面の「講評/改善点」を表示し、編集できるようにします。|—|—|—|—|未|未|未翻訳|
|2ef2caa2e1ebe074|Scoring.html:392|画面|列の指定が不足している場合は、保存時に警告を表示します（動作自体は継続します）。|—|—|—|—|未|未|未翻訳|
|1b8ae9d513ce5e18|Scoring.html:413|画面|ルールテンプレ|—|—|—|—|未|未|未翻訳|
|4b6e7d7df4db4009|Scoring.html:416,2576|画面|読み込み中...|—|—|—|—|未|未|未翻訳|
|4f6a051996bca71a|Scoring.html:418|画面|再読み込み|—|—|—|—|未|未|未翻訳|
|90a7b27d7976cfe3|Scoring.html:423|画面|ルール編集|—|—|—|—|未|未|未翻訳|
|10779dcce6d05727|Scoring.html:425|画面|採点テンプレシートを準備|—|—|—|—|未|未|未翻訳|
|f50eba26ab8bb051|Scoring.html:426|画面|ルール（設定用スプシ）を開く|—|—|—|—|未|未|未翻訳|
|ec2eab1c58e5b991|Scoring.html:431|画面|設定を保存|—|—|—|—|未|未|未翻訳|
|e6d10673fda81070|Scoring.html:435|画面|採点設定のエクスポート/インポート|—|—|—|—|未|未|未翻訳|
|f12a0acf51525f7c|Scoring.html:436|画面|保存済みの設定をJSONファイルに保存します。編集中の設定は先に「設定を保存」で保存してください。テンプレート本体は別のテンプレパックに含まれます。|—|—|—|—|未|未|未翻訳|
|0899ee71f78def9e|Scoring.html:438|画面|エクスポート|—|—|—|—|未|未|未翻訳|
|34e38aac4fabf727|Scoring.html:439|画面|インポート|—|—|—|—|未|未|未翻訳|
|908cf64bd9887ac2|Scoring.html:440|画面|インポート前に復元|—|—|—|—|未|未|未翻訳|
|221fb2118f7d384a|Scoring.html:446|画面|テンプレパックのエクスポート/インポート|—|—|—|—|未|未|未翻訳|
|a80207b63a17968f|Scoring.html:448|画面|テンプレパックをエクスポート|—|—|—|—|未|未|未翻訳|
|63b365b068878800|Scoring.html:449|画面|テンプレパックをインポート|—|—|—|—|未|未|未翻訳|
|9c291139b91a08ee|Scoring.html:461|画面|同じ授業日の回答を比較|—|—|—|—|未|未|未翻訳|
|83a637a25d6a3756|Scoring.html:461,468,3404|画面|閉じる|—|—|—|—|未|未|未翻訳|
|885de5bbf3a81c42|Scoring.html:462|画面|シートに保存済みの回答・評価です。返却済みの投稿は残し、新しく採用した回答を追加で返却します。|—|—|—|—|未|未|未翻訳|
|92acd1007e3995fc|Scoring.html:463|画面|右側に表示する回答|—|—|—|—|未|未|未翻訳|
|a8ff6e626df90f8a|Scoring.html:463|画面|比較先の採点に移動|—|—|—|—|未|未|未翻訳|
|be3747936c781f4d|Scoring.html:465|画面|返却に採用する回答（同日に複数の授業があれば複数選択）|—|—|—|—|未|未|未翻訳|
|4e80ab9854a04b69|Scoring.html:466|画面|選択した回答を採用|—|—|—|—|未|未|未翻訳|
|ec981cb0d96f877b|Scoring.html:466|画面|採用判断を保留に戻す|—|—|—|—|未|未|未翻訳|
|c1fbfc4049d4ead1|Scoring.html:513|画面 setStatus|状態:|text|—|—|—|未|未|未翻訳|
|33a5e3352b053703|Scoring.html:543|文字列 initElements|行の下書きを破棄します。必要な入力を控え、シートの回答と採点を確認しましたか？|rowNumber|—|—|—|未|未|未翻訳|
|8140edec775a0c31|Scoring.html:643,799|文字列 paintTitle|turret 採点|—|—|—|—|未|未|未翻訳|
|7e45d7cd14e30295|Scoring.html:767|画面 scheduleSaveSlotLabels_|ラベル保存エラー:|—|—|—|—|未|未|未翻訳|
|4c37790841d6e61d|Scoring.html:1086|文字列 otherDrafts_|件|count|—|—|—|未|未|未翻訳|
|3c389b132c029ffb|Scoring.html:1088|文字列 otherDrafts_|下書きを読み取れません|—|—|—|—|未|未|未翻訳|
|d3b110bf0568ba39|Scoring.html:1090|文字列 otherDrafts_|未反映の下書きがあります。シートを選び直してください。|join|—|—|—|未|未|未翻訳|
|daeadf557c88e897|Scoring.html:1094|画面 afterDraftSave_|処理中です。完了後にもう一度操作してください。|—|—|—|—|未|未|未翻訳|
|5bdf8b88045d00fe|Scoring.html:1098|画面 afterDraftSave_|下書きを読み取れません。変更を保留しました。|—|—|—|—|未|未|未翻訳|
|73161ebeeb4bf0cb|Scoring.html:1100|文字列 afterDraftSave_|未反映の下書きが|count|—|—|—|未|未|未翻訳|
|1aee856d4bb28ac2|Scoring.html:1100|文字列 afterDraftSave_|件あります。現在の設定で保存してから変更しますか？ キャンセルすると今の画面に留まります。|count|—|—|—|未|未|未翻訳|
|f944de382786d537|Scoring.html:1115|画面 persistStartRow_|ほかのシートの下書きを保存してから開始行を変更してください。|—|—|—|—|未|未|未翻訳|
|098e7b36d1971f4e|Scoring.html:1144|画面 restore|開始行を保存できません。|—|—|—|—|未|未|未翻訳|
|83d6d17c236dd99a|Scoring.html:1201,1204,1255,1258|画面 openRulesSpreadsheet_|URL取得中...|—|—|—|—|未|未|未翻訳|
|770118e80cb16cda|Scoring.html:1212,1215,1268,1271|画面 openRulesSpreadsheet_|URL取得に失敗しました|—|—|—|—|未|未|未翻訳|
|8d321bff563f0aa9|Scoring.html:1227,1288|文字列 openRulesSpreadsheet_|URL取得エラー:|—|—|—|—|未|未|未翻訳|
|374bf18d9fa24467|Scoring.html:1373,1374,2003,2005,3512,3513,3578,3591|文字列 scoreInputError_|枠|—|—|—|—|未|未|未翻訳|
|d060ea25b6037d3a|Scoring.html:1373,2003|文字列 scoreInputError_|には数値を入力してください。|—|—|—|—|未|未|未翻訳|
|8552460b311d1144|Scoring.html:1374|文字列 scoreInputError_|は設定した点数から選んでください。|—|—|—|—|未|未|未翻訳|
|f33223f51c5d0b0b|Scoring.html:1545|画面 markDirty|未保存|—|—|—|—|未|未|未翻訳|
|40144d926bc3f8b3|Scoring.html:1554,2316,2421|画面 clearDirty|保存済み|—|—|—|—|未|未|未翻訳|
|c9a6f261809cdbc6|Scoring.html:1698|文字列 failed|エラー|—|—|—|—|未|未|未翻訳|
|0ed3f65529d805ef|Scoring.html:1699|文字列 failed|取得失敗:|message|—|—|—|未|未|未翻訳|
|08e353cfb4b8e75f|Scoring.html:1702|文字列 failed|読み込み中...|—|—|—|—|未|未|未翻訳|
|cb2d2734dcafdde9|Scoring.html:1717|画面 failed|（未選択）|—|—|—|—|未|未|未翻訳|
|4c5516605ea106fe|Scoring.html:1737|画面 failed|選択していたテンプレートが削除または無効化されました。講評は保持しています。設定でテンプレートを選び直してください。|—|—|—|—|未|未|未翻訳|
|4d4d0163f00365b6|Scoring.html:1765|画面 updateRulesPanelTitle_|現在のテンプレ条件（未設定）|—|—|—|—|未|未|未翻訳|
|72a61a95950f378a|Scoring.html:1789|画面 updateRulesPanelTitle_|現在のテンプレ条件（|templateId|—|—|—|未|未|未翻訳|
|caf8daf4567fa5e1|Scoring.html:1813,3520|文字列 buildRulesSummaryRows_|条件なし|—|—|—|—|未|未|未翻訳|
|13de3c1351dcfc73|Scoring.html:1825|画面 renderRulesSummary|（ルール未設定）|—|—|—|—|未|未|未翻訳|
|1538d56b7cb7ac46|Scoring.html:1827|画面 renderRulesSummary|ルールを読み込み中…|—|—|—|—|未|未|未翻訳|
|75452c99119c2722|Scoring.html:1828|画面 renderRulesSummary|（ルール取得失敗 / 未設定）|—|—|—|—|未|未|未翻訳|
|042799ffd54a4182|Scoring.html:1830|文字列 renderRulesSummary|（表示対象のルールがありません）|—|—|—|—|未|未|未翻訳|
|182b4c93f5b409e4|Scoring.html:1830|文字列 renderRulesSummary|（ルール未設定）|—|—|—|—|未|未|未翻訳|
|c5da26c757ce5216|Scoring.html:1908|文字列 failed|取得失敗|—|—|—|—|未|未|未翻訳|
|59eff9a87f89dda6|Scoring.html:1910|画面 failed|ルールの取得に失敗しました。再評価で再試行できます。入力内容は保持しています。|—|—|—|—|未|未|未翻訳|
|ec6fb211a4351d2f|Scoring.html:1938,3527,3592|文字列 resolveRuleOutputSlots_|出力|—|—|—|—|未|未|未翻訳|
|fb441611fc99c53f|Scoring.html:1938|文字列 resolveRuleOutputSlots_|講評・改善点|—|—|—|—|未|未|未翻訳|
|e272e3872f596ccd|Scoring.html:1952,1972|文字列 applyRuleOutputSlotsToUI_|（未使用）|—|—|—|—|未|未|未翻訳|
|ff80cd6015def998|Scoring.html:2005|文字列 evaluateRulesLocallyMulti_|はテンプレートで設定した点数から入力してください。|—|—|—|—|未|未|未翻訳|
|fd9fb5d0df3b8472|Scoring.html:2027|文字列 matches|採点テンプレの条件を読み直してください。|—|—|—|—|未|未|未翻訳|
|44dc3f8930e28c7c|Scoring.html:2030|文字列 matches|合計|—|—|—|—|未|未|未翻訳|
|2fa4a5f6da69b36c|Scoring.html:2091|画面 applyAutoRuleOutputs_|ルール取得待ちです。講評は保持しています。取得失敗時は再評価で再試行できます。|—|—|—|—|未|未|未翻訳|
|6a3c6f4b39523fa9|Scoring.html:2103,2142|文字列 applyAutoRuleOutputs_|講評は保持しています。|error|—|—|—|未|未|未翻訳|
|7d5d5326390add86|Scoring.html:2133|画面 reapplyRuleOutputSlot_|ルール取得待ちです。入力内容は保持しています。|—|—|—|—|未|未|未翻訳|
|5accab22dfe078fd|Scoring.html:2185,2533|文字列 renderCurrentRow|生徒名：|nameText|—|—|—|未|未|未翻訳|
|be839ecce7cc3b04|Scoring.html:2185,2533|文字列 renderCurrentRow|生徒名：-|—|—|—|—|未|未|未翻訳|
|5d2b8156cf4f7328|Scoring.html:2216,2505|文字列 renderCurrentRow|字)|—|—|—|—|未|未|未翻訳|
|a0edf42048c77f0f|Scoring.html:2244|画面 renderCurrentRow|下書きと回答を確認してください。読込時の採点|—|—|—|—|未|未|未翻訳|
|99b7630d7cc97e21|Scoring.html:2245|文字列 renderCurrentRow|下書き|—|—|—|—|未|未|未翻訳|
|366b6cc2142f84a5|Scoring.html:2312|画面 renderCurrentRow|未反映の下書きです。元回答と現在の入力を確認してください。|—|—|—|—|未|未|未翻訳|
|6aae0b190f764d65|Scoring.html:2313|画面 renderCurrentRow|ローカル保存済み（未送信）|—|—|—|—|未|未|未翻訳|
|b8f04eb9385e550e|Scoring.html:2331|エラー getDraftKey|採点対象が未選択です|—|—|—|—|未|未|未翻訳|
|ae0b12d7dd15d751|Scoring.html:2337|エラー readDrafts_|下書きを読み取れません|—|—|—|—|未|未|未翻訳|
|f46313386d5d01fd|Scoring.html:2345|画面 savePendingEditToLocalStorage|別の画面で下書きが変更されました。入力を控えてから読み直してください。|—|—|—|—|未|未|未翻訳|
|42c42c4a9acce9c6|Scoring.html:2355|画面 savePendingEditToLocalStorage|ブラウザへの保存に失敗しました。画面を閉じずに再試行してください。|—|—|—|—|未|未|未翻訳|
|97560391f801fe0e|Scoring.html:2359|画面 loadPendingEditFromLocalStorage|下書きを読み取れません。画面を閉じずに確認してください。|—|—|—|—|未|未|未翻訳|
|0167e9524927de36|Scoring.html:2393|画面 saveCurrentRow|ルールを取得してから保存します。再評価で再試行するか、講評を手入力してください。|—|—|—|—|未|未|未翻訳|
|ed0dd483100e3d98|Scoring.html:2400|文字列 saveCurrentRow|行|rowNumber, issue|—|—|—|未|未|未翻訳|
|26b25ef363bd2454|Scoring.html:2400|文字列 saveCurrentRow|下書きを保持しています。|issue|—|—|—|未|未|未翻訳|
|d1a7f4e778df0c8a|Scoring.html:2401|画面 saveCurrentRow|ブラウザに保存済み・シート未反映|—|—|—|—|未|未|未翻訳|
|52a0202c086a9d6e|Scoring.html:2419|画面 flushPendingEdits|下書きの読み込みに失敗しました|—|—|—|—|未|未|未翻訳|
|b1ccb4a822af908d|Scoring.html:2422|画面 flushPendingEdits|シートへ保存中…|—|—|—|—|未|未|未翻訳|
|ce46b17f53a41e55|Scoring.html:2427|文字列 flushPendingEdits|行|n, problem|—|—|—|未|未|未翻訳|
|0b84f7529c2e52f8|Scoring.html:2440|文字列 next|保存失敗|failures|—|—|—|未|未|未翻訳|
|36d93b1348b7169b|Scoring.html:2440|文字列 next|件（成功|failures, successes|—|—|—|未|未|未翻訳|
|6b28f271c9dc2f68|Scoring.html:2440|文字列 next|件）。下書きを保持しています。|successes|—|—|—|未|未|未翻訳|
|dc916f029976e5a9|Scoring.html:2440|文字列 next|シートへ保存しました（|successes|—|—|—|未|未|未翻訳|
|1243c2bc77fa9e2b|Scoring.html:2440|文字列 next|件）|successes|—|—|—|未|未|未翻訳|
|407905b323a8e499|Scoring.html:2442|文字列 next|表示データを更新できませんでした。「適用」で読み直してください。|—|—|—|—|未|未|未翻訳|
|24956c82ee2bf395|Scoring.html:2461|画面 next|別の処理中です。|delay|—|—|—|未|未|未翻訳|
|9352f25b658c62f5|Scoring.html:2461|文字列 next|秒後に再試行します。|1000|—|—|—|未|未|未翻訳|
|37498cf5490f2edb|Scoring.html:2469|文字列 next|別の処理中です。まとめて保存を再試行してください。|—|—|—|—|未|未|未翻訳|
|78c2456c26db1b18|Scoring.html:2476|文字列 next|行|n|—|—|—|未|未|未翻訳|
|56c2c8c50d96ca5e|Scoring.html:2476|文字列 next|保存結果を確認できません|—|—|—|—|未|未|未翻訳|
|8d58bc24284f1154|Scoring.html:2482|文字列 next|行|—|—|—|—|未|未|未翻訳|
|dee047587c6ffe8f|Scoring.html:2482|文字列 next|通信失敗|—|—|—|—|未|未|未翻訳|
|1456ae326d6ca43a|Scoring.html:2522|文字列 refreshScoringNames_|名前の自動表示を設定中…|—|—|—|—|未|未|未翻訳|
|cd00446160522efe|Scoring.html:2525|文字列 refreshScoringNames_|自動表示を設定済み・未照合|unmatched|—|—|—|未|未|未翻訳|
|33883cabe9fe8c13|Scoring.html:2525|文字列 refreshScoringNames_|件|unmatched|—|—|—|未|未|未翻訳|
|9272e32740d3a875|Scoring.html:2528|文字列 refreshScoringNames_|。表示設定が変わりました。「適用」で読み直してください。|—|—|—|—|未|未|未翻訳|
|a883e08b04dffb95|Scoring.html:2538|文字列 refreshScoringNames_|名前の自動表示を設定できません:|—|—|—|—|未|未|未翻訳|
|fd77af36dd5be7bb|Scoring.html:2574|画面 showLoadError|読み込みエラー:|—|—|—|—|未|未|未翻訳|
|0a5d4b0252af4141|Scoring.html:2629|画面 showLoadError|データなし|—|—|—|—|未|未|未翻訳|
|88d8b70eb07c2d3b|Scoring.html:2656|文字列 updateColumnSettingsAvailability_|ヘッダ行を修正するか、現在の見出しから列を選び直してください。|—|—|—|—|未|未|未翻訳|
|3d87389dfe846879|Scoring.html:2657|文字列 updateColumnSettingsAvailability_|列設定を変更するには、対象の回答を読み込んでください。|—|—|—|—|未|未|未翻訳|
|3f0577fcb905bae9|Scoring.html:2702|文字列 setSelectOptions_|（見つかりません）|current|—|—|—|未|未|未翻訳|
|470bab029a1de532|Scoring.html:2796,2826|画面 validateScoreColsBeforeSave_|採点値入力列が重複しています:|join|—|—|—|未|未|未翻訳|
|d8886b9ab0e723e0|Scoring.html:2809|画面 applyColumnSettings_|対象に「|value|—|—|—|未|未|未翻訳|
|e4bf84e18c002beb|Scoring.html:2809|文字列 applyColumnSettings_|」の列がありません。列を選び直してください。|value|—|—|—|未|未|未翻訳|
|a748fcffbc9e1596|Scoring.html:2829|画面 applyColumnSettings_|保存エラー: 採点値入力列が重複しています:|join|—|—|—|未|未|未翻訳|
|d663f475150624a8|Scoring.html:2893|画面 applyColumnSettings_|⚠ 編集有効化の数に対して、講評/改善点入力列の指定が不足しています（指定済みの枠だけ駆動します）|—|—|—|—|未|未|未翻訳|
|59a57c52624d557a|Scoring.html:2917|画面 saveConfig|保存中...|—|—|—|—|未|未|未翻訳|
|bfc835badf64e36d|Scoring.html:2929|文字列 saveConfig|ヘッダ行を保存しました。読み込み後に列設定を確認してください。|—|—|—|—|未|未|未翻訳|
|0ebb6ac99141486f|Scoring.html:2930|文字列 saveConfig|保存しました|—|—|—|—|未|未|未翻訳|
|2ee62fae9d33cdca|Scoring.html:2937|画面 saveConfig|保存エラー:|—|—|—|—|未|未|未翻訳|
|abe9e5f87be56204|Scoring.html:2944|画面 exportConfig|エラー: 設定が読み込まれていません|—|—|—|—|未|未|未翻訳|
|1d0855a96d412945|Scoring.html:2950|画面 exportConfig|エクスポート中...|—|—|—|—|未|未|未翻訳|
|3e78742b33fad22b|Scoring.html:2959|画面 exportConfig|エクスポートエラー:|—|—|—|—|未|未|未翻訳|
|a262c08e3b3a984e|Scoring.html:2976|画面 offerConfigurationDownload_|JSONを書き出しました。自動で保存されない場合はリンクから保存してください。|—|—|—|—|未|未|未翻訳|
|277c3f4ebb7b2659|Scoring.html:2983|文字列 exportTemplatePack|テンプレパックをエクスポート中...|—|—|—|—|未|未|未翻訳|
|14011920ad43a266|Scoring.html:2990|文字列 exportTemplatePack|テンプレパックのエクスポートエラー:|—|—|—|—|未|未|未翻訳|
|b6fc50924e4f0cc2|Scoring.html:2997|画面 ensureRuleSheetsFromSettings_|採点テンプレシートを準備中...|—|—|—|—|未|未|未翻訳|
|c476a620ca61a8f7|Scoring.html:3004|画面 ensureRuleSheetsFromSettings_|採点テンプレの日本語ヘッダを準備しました|—|—|—|—|未|未|未翻訳|
|7c838104bfc35e60|Scoring.html:3011|画面 ensureRuleSheetsFromSettings_|ルール用シートの準備エラー:|—|—|—|—|未|未|未翻訳|
|58bce53f30b8ee4e|Scoring.html:3032|文字列 failed|インポートエラー:|—|—|—|—|未|未|未翻訳|
|c934c35385bfaa6e|Scoring.html:3034|文字列 failed|設定ファイルは1MiB以下のJSONを選んでください。|—|—|—|—|未|未|未翻訳|
|9d9904ee6652f7ac|Scoring.html:3035|文字列 failed|設定ファイルを確認中...|—|—|—|—|未|未|未翻訳|
|f6e88ada01fabbec|Scoring.html:3041|文字列 failed|\n\n確認事項：\n|join|—|—|—|未|未|未翻訳|
|48cea7a6ef30fb21|Scoring.html:3042|文字列 failed|\n\nこの内容を適用しますか？|message|—|—|—|未|未|未翻訳|
|4860f8f6b4c9058d|Scoring.html:3042|文字列 failed|読み込みを取り消しました。|—|—|—|—|未|未|未翻訳|
|5cb09e6d954a8a6c|Scoring.html:3043|文字列 failed|未保存の採点を保持できません。先に採点を保存してください。|—|—|—|—|未|未|未翻訳|
|92e36282b69269cf|Scoring.html:3044|文字列 failed|インポート中...|—|—|—|—|未|未|未翻訳|
|b7269512d5590ea1|Scoring.html:3046|文字列 failed|インポート完了|—|—|—|—|未|未|未翻訳|
|bdd155649ee98624|Scoring.html:3051|文字列 failed|ファイルを読み込めませんでした|—|—|—|—|未|未|未翻訳|
|77e1a366aa6160bc|Scoring.html:3057|文字列 restoreLatestConfigBackup|直近のバックアップ設定に復元します。続行しますか？|—|—|—|—|未|未|未翻訳|
|70755630634a1d24|Scoring.html:3060|画面 restoreLatestConfigBackup|復元中...|—|—|—|—|未|未|未翻訳|
|1f98086414581601|Scoring.html:3066|画面 restoreLatestConfigBackup|復元完了|—|—|—|—|未|未|未翻訳|
|b68c03728b7d6c18|Scoring.html:3071|画面 restoreLatestConfigBackup|復元エラー:|—|—|—|—|未|未|未翻訳|
|ca55d9b532948007|Scoring.html:3113|画面 initSheetsAndConfig|初期化中...|—|—|—|—|未|未|未翻訳|
|1821cbe54b5ea531|Scoring.html:3144|画面 receiveTargets|管理画面で運用スプレッドシートを接続してください|—|—|—|—|未|未|未翻訳|
|77b7193e9c0975ef|Scoring.html:3154|画面 receiveTargets|設定取得エラー:|configError|—|—|—|未|未|未翻訳|
|3e66e94252331f54|Scoring.html:3179|画面 receiveTargets|対象の回答シートがありません|—|—|—|—|未|未|未翻訳|
|a30ee44a89b2cef3|Scoring.html:3184|文字列 receiveTargets|状態: 初期化中...|—|—|—|—|未|未|未翻訳|
|e06e3566a3d1ab6a|Scoring.html:3185|画面 receiveTargets|シート一覧取得エラー:|—|—|—|—|未|未|未翻訳|
|c252eafca1e6c7eb|Scoring.html:3209|文字列 reviewLabel_|重複判定の対象外|—|—|—|—|未|未|未翻訳|
|2b3844d49fe92ff5|Scoring.html:3210|文字列 reviewLabel_|授業日未設定・重複判定なし|—|—|—|—|未|未|未翻訳|
|01eeb95779adbe1e|Scoring.html:3210|文字列 reviewLabel_|同じ授業日の重複なし|—|—|—|—|未|未|未翻訳|
|8cd0011bb89e3c51|Scoring.html:3210|文字列 reviewLabel_|重複あり・採用判断まで返却保留|—|—|—|—|未|未|未翻訳|
|b9d66859f1a168ec|Scoring.html:3210|文字列 reviewLabel_|重複あり・この回答を採用|—|—|—|—|未|未|未翻訳|
|3c3b5ebabd7ea474|Scoring.html:3210|文字列 reviewLabel_|重複あり・この回答は返却対象外|—|—|—|—|未|未|未翻訳|
|394855e706034e96|Scoring.html:3210|文字列 reviewLabel_|授業日を確認・返却保留|—|—|—|—|未|未|未翻訳|
|0412f960302dd2d4|Scoring.html:3210|文字列 reviewLabel_|クラスの対応を確認・返却保留|—|—|—|—|未|未|未翻訳|
|c68c8982be3eedbc|Scoring.html:3211|文字列 reviewLabel_|採点の保存が未完了・再保存してください /|—|—|—|—|未|未|未翻訳|
|e26bc502adc7f2e0|Scoring.html:3216|文字列 renderSubmissionTiming_|日付不明|—|—|—|—|未|未|未翻訳|
|8943b22887fab70f|Scoring.html:3216|文字列 renderSubmissionTiming_|提出日不明|—|—|—|—|未|未|未翻訳|
|f589639ac3b1d7d6|Scoring.html:3216,3218|文字列 renderSubmissionTiming_|当日提出|—|—|—|—|未|未|未翻訳|
|980af2cc51dd2a47|Scoring.html:3216|文字列 renderSubmissionTiming_|授業日前|—|—|—|—|未|未|未翻訳|
|ff190ea0365a31d4|Scoring.html:3216|文字列 renderSubmissionTiming_|99日超|—|—|—|—|未|未|未翻訳|
|7d5ea4969274a9db|Scoring.html:3216,3218|文字列 renderSubmissionTiming_|日遅れ|days|—|—|—|未|未|未翻訳|
|2d8dbccc074f73e0|Scoring.html:3218|title renderSubmissionTiming_|授業日:|—|—|—|—|未|未|未翻訳|
|b3509892f2f839ca|Scoring.html:3218|文字列 renderSubmissionTiming_|不明|—|—|—|—|未|未|未翻訳|
|d362a92087439eca|Scoring.html:3218|文字列 renderSubmissionTiming_|/ 提出日時:|—|—|—|—|未|未|未翻訳|
|d19ccfa23c568334|Scoring.html:3218,3248|文字列 renderSubmissionTiming_|記録なし|—|—|—|—|未|未|未翻訳|
|89e92851b36aeb6a|Scoring.html:3218|文字列 renderSubmissionTiming_|日前の提出|—|—|—|—|未|未|未翻訳|
|ca96ef6204d965b1|Scoring.html:3237|画面 renderReviewStatus_|返却状態:|—|—|—|—|未|未|未翻訳|
|a89da7126c32fa9a|Scoring.html:3238|画面 renderReviewStatus_|採点の保存が未完了・再保存してください|—|—|—|—|未|未|未翻訳|
|ce3b9703ac9c790d|Scoring.html:3243|画面 renderReviewStatus_|重複|—|—|—|—|未|未|未翻訳|
|381b1077475b9e4b|Scoring.html:3243|文字列 renderReviewStatus_|件を比較|—|—|—|—|未|未|未翻訳|
|e81a9d551c38e110|Scoring.html:3248|動的HTML comparisonCard_|行|rowNumber, scoringEscape_|—|—|—|未|未|未翻訳|
|c11e8c29c95e63d9|Scoring.html:3248|動的HTML comparisonCard_|提出:|rowNumber, scoringEscape_|—|—|—|未|未|未翻訳|
|8d563013f901733e|Scoring.html:3248|文字列 comparisonCard_|/ 授業日:|scoringEscape_|—|—|—|未|未|未翻訳|
|ed1982d70ebf5d72|Scoring.html:3248|文字列 comparisonCard_|· 返却:|scoringEscape_|—|—|—|未|未|未翻訳|
|12afdd7def2ba803|Scoring.html:3260|画面 openComparison_|比較する回答を取得中…|—|—|—|—|未|未|未翻訳|
|d9091ea424f3adb6|Scoring.html:3264|画面 openComparison_|表示中の回答が変更されました。採点画面を読み直してください。|—|—|—|—|未|未|未翻訳|
|58a3aefa465a4087|Scoring.html:3275,3278|文字列 showComparisonGroup_|行|rowNumber|—|—|—|未|未|未翻訳|
|67284d07e817635c|Scoring.html:3278|文字列 showComparisonGroup_|（返却済み）|—|—|—|—|未|未|未翻訳|
|74bf2a8ba8a663af|Scoring.html:3283|画面 adoptComparison_|採用する回答を選択してください。|—|—|—|—|未|未|未翻訳|
|7c7ddf5c8c5162e1|Scoring.html:3284|画面 adoptComparison_|採用判断を保存中…|—|—|—|—|未|未|未翻訳|
|bec22141e9000400|Scoring.html:3289|画面 adoptComparison_|採用判断を保存しました。返却は既存の日次処理で行います。|—|—|—|—|未|未|未翻訳|
|addc9f198eb3d8e5|Scoring.html:3304|画面 fillLessonDateSetting_|ひな形の「授業の日付を入力してください」を自動検出|—|—|—|—|未|未|未翻訳|
|a83aac23f3bd2cfa|Scoring.html:3304|画面 fillLessonDateSetting_|重複判定を使わない|—|—|—|—|未|未|未翻訳|
|9c19051e27f26c1d|Scoring.html:3305|文字列 fillLessonDateSetting_|（このシートに見つかりません）|value|—|—|—|未|未|未翻訳|
|a2b6ea31799c5316|Scoring.html:3386|aria-label|編集するテンプレート|—|—|—|—|未|未|未翻訳|
|83f0475334ab2bb6|Scoring.html:3386|aria-label|書き方とAI向け説明|—|—|—|—|未|未|未翻訳|
|b971bcbba5fa7aa4|Scoring.html:3386|aria-label|テンプレートの編集の説明|—|—|—|—|未|未|未翻訳|
|03374135fb895676|Scoring.html:3386|data-help-title|テンプレートの編集|—|—|—|—|未|未|未翻訳|
|6d804cb5c060be7a|Scoring.html:3386|data-help-body|新規作成または複製して編集し、「シートに保存」で反映します。選択を変えても編集中の内容は保持します。再読込すると未保存の内容を破棄します。|—|—|—|—|未|未|未翻訳|
|15bdc9d93c85d1d7|Scoring.html:3390|aria-label|入力制限の説明|—|—|—|—|未|未|未翻訳|
|706d5e216c7cb9de|Scoring.html:3390|data-help-title|点数の入力制限|—|—|—|—|未|未|未翻訳|
|534c8d351ae85e7f|Scoring.html:3390|data-help-body|初期値は制限なしで、0・負数・小数を含む数値を入力できます。「一覧から」を選ぶと 1,2,3 のように指定した点数だけを使います。未使用の枠は採点画面の列設定で指定します。制限はこの画面で設定し、テンプレJSONにも含まれます。|—|—|—|—|未|未|未翻訳|
|4037131863a5dcc6|Scoring.html:3391|aria-label|表の操作の説明|—|—|—|—|未|未|未翻訳|
|cb08e3d18d7786c8|Scoring.html:3391|data-help-title|表の操作|—|—|—|—|未|未|未翻訳|
|406d9f6adb4c6185|Scoring.html:3391|data-help-body|矢印・Tabで移動、文字入力で置き換えます。Enter・F2・ダブルクリックで編集し、編集中は改行も入力できます。Escは編集取消、Tabは確定して移動。Shift＋矢印で範囲選択し、コピー・貼り付け・Deleteで消去できます。元に戻すはCtrl／⌘＋Z、やり直しはCtrl／⌘＋Shift＋Zです。|—|—|—|—|未|未|未翻訳|
|b5725c4e5faec134|Scoring.html:3392|aria-label|採点ルールの条件と出力|—|—|—|—|未|未|未翻訳|
|24a8b4231152887b|Scoring.html:3392|aria-label|条件の優先順の説明|—|—|—|—|未|未|未翻訳|
|2af86f790ac8bd6f|Scoring.html:3392|data-help-title|条件の優先順|—|—|—|—|未|未|未翻訳|
|d976a9b30f7c427e|Scoring.html:3392|data-help-body|上の行から評価し、出力1〜3それぞれで最初に一致する空欄でない文言を使います。行の「上」「下」で優先順位を変えられます。|—|—|—|—|未|未|未翻訳|
|8cbf3f28afb761a2|Scoring.html:3392|aria-label|枠の条件の説明|—|—|—|—|未|未|未翻訳|
|9415b40f9955d8e1|Scoring.html:3392|data-help-title|枠の条件|—|—|—|—|未|未|未翻訳|
|153e538a43f81ff0|Scoring.html:3392|data-help-body|数値、&amp;gt;1、&amp;gt;=2、&amp;lt;3、&amp;lt;=2 を指定できます。空欄は条件なし。同じ行の条件はすべて満たす必要があります。点数未入力と0は区別します。|—|—|—|—|未|未|未翻訳|
|3f80ab7e7b31d629|Scoring.html:3392|aria-label|出力の文言の説明|—|—|—|—|未|未|未翻訳|
|72cfafc6fc931229|Scoring.html:3392|data-help-title|出力の文言|—|—|—|—|未|未|未翻訳|
|cca771cb2c2e6c55|Scoring.html:3392|data-help-body|条件に一致したときの文言です。空欄なら次の行を調べます。一致する文言がなければ空欄にします。{枠1}〜{枠5} と {合計} で点数を差し込めます。|—|—|—|—|未|未|未翻訳|
|a78fc8d9c5e94210|Scoring.html:3392|aria-label|出力別表示の説明|—|—|—|—|未|未|未翻訳|
|6c143a3c0bb4acc9|Scoring.html:3392|data-help-title|条件一覧への表示|—|—|—|—|未|未|未翻訳|
|4b5e8954e2f04dcd|Scoring.html:3392|data-help-body|出力1〜3それぞれの条件を採点画面に表示するか指定します。チェックを外しても文言の生成・保存は続けます。|—|—|—|—|未|未|未翻訳|
|2273810d0aa03976|Scoring.html:3392|aria-label|ルールを使用の説明|—|—|—|—|未|未|未翻訳|
|ce66f47c9153d749|Scoring.html:3392|data-help-title|ルールを使用|—|—|—|—|未|未|未翻訳|
|81cbcbc1e6d79dd2|Scoring.html:3392|data-help-body|チェックした行を採点に使います。外すとその行を評価しません。|—|—|—|—|未|未|未翻訳|
|b038a4d1d825fd61|Scoring.html:3394|aria-label|CSVの取り込みの説明|—|—|—|—|未|未|未翻訳|
|506886c235b9a050|Scoring.html:3394|data-help-title|CSVの取り込み|—|—|—|—|未|未|未翻訳|
|0d240c5a6f72d602|Scoring.html:3394|data-help-body|1行目は列名のガイドです。見出しは取り込みません。その下に8列のデータを貼り付けてください。見出し付きCSVへの置き換えや、スプシからのコピーにも対応します。 確認して末尾に追加した後、シートに保存してください。|—|—|—|—|未|未|未翻訳|
|e6d868be567da8bf|Scoring.html:3397|aria-label|枠1〜5・出力1〜3のCSV|—|—|—|—|未|未|未翻訳|
|65207a4d5e83f6d4|Scoring.html:3400|aria-label|文言の試算の説明|—|—|—|—|未|未|未翻訳|
|6482b008627484a2|Scoring.html:3400|data-help-title|文言の試算|—|—|—|—|未|未|未翻訳|
|f6d92b29d8445cd4|Scoring.html:3400|data-help-body|現在編集中のテンプレートに点数を入れて出力を確認します。シートへの保存や生徒への送信は行いません。|—|—|—|—|未|未|未翻訳|
|faf9bee2d99db927|Scoring.html:3404|aria-label|AI向けの記述ルール|—|—|—|—|未|未|未翻訳|
|aa2e9897f7aa49fd|Scoring.html:3404|aria-label|編集中の全内容|—|—|—|—|未|未|未翻訳|
|609f5ecfcc99c1c4|Scoring.html:3386|画面|新規|—|—|—|—|未|未|未翻訳|
|ebfed53986e23bca|Scoring.html:3386|画面|複製|—|—|—|—|未|未|未翻訳|
|3935cfe44f57eb77|Scoring.html:3386,3404|画面|書き方・AIへの依頼文|—|—|—|—|未|未|未翻訳|
|e48d85b783083834|Scoring.html:3387|画面|シートに保存|—|—|—|—|未|未|未翻訳|
|85a95309e04e9999|Scoring.html:3387|画面|シートから再読込|—|—|—|—|未|未|未翻訳|
|fa6c7a2dc723663d|Scoring.html:3387|画面|スプシを開く|—|—|—|—|未|未|未翻訳|
|608b6059387b7561|Scoring.html:3389|画面|名前|—|—|—|—|未|未|未翻訳|
|9eab803dbaa1198e|Scoring.html:3389|画面|削除|—|—|—|—|未|未|未翻訳|
|bab30ce18e3b87e8|Scoring.html:3390|画面|点数の入力制限|—|—|—|—|未|未|未翻訳|
|3ed5073cfb222b54|Scoring.html:3391|画面|元に戻す|—|—|—|—|未|未|未翻訳|
|b03c381ad78c44db|Scoring.html:3391|画面|やり直し|—|—|—|—|未|未|未翻訳|
|4a678e1d3f9cecd2|Scoring.html:3391|画面|選択範囲を消去|—|—|—|—|未|未|未翻訳|
|6897d8ef0cecca8e|Scoring.html:3392|画面|順番|—|—|—|—|未|未|未翻訳|
|aa17fb04abf598b7|Scoring.html:3392|画面|枠1|—|—|—|—|未|未|未翻訳|
|66548fe51402fcf3|Scoring.html:3392|画面|枠2|—|—|—|—|未|未|未翻訳|
|680c9f6fbf951b7e|Scoring.html:3392|画面|枠3|—|—|—|—|未|未|未翻訳|
|781b1f31771fcb59|Scoring.html:3392|画面|枠4|—|—|—|—|未|未|未翻訳|
|2dcbcdc5c9d77067|Scoring.html:3392|画面|枠5|—|—|—|—|未|未|未翻訳|
|b10d15c72162a8d0|Scoring.html:3392|画面|出力1|—|—|—|—|未|未|未翻訳|
|93ea4b0c4fc1e0ae|Scoring.html:3392|画面|出力2|—|—|—|—|未|未|未翻訳|
|6abfa32ff7337eb7|Scoring.html:3392|画面|出力3|—|—|—|—|未|未|未翻訳|
|cfa1bff08ff789f9|Scoring.html:3392|画面|表示1|—|—|—|—|未|未|未翻訳|
|a374eecf70f102e0|Scoring.html:3392|画面|表示2|—|—|—|—|未|未|未翻訳|
|f3ba789dd03d04b8|Scoring.html:3392|画面|表示3|—|—|—|—|未|未|未翻訳|
|b2eba8fdb9f6953f|Scoring.html:3392|画面|使用|—|—|—|—|未|未|未翻訳|
|5b8da01c94b4cac7|Scoring.html:3392|画面|行の操作|—|—|—|—|未|未|未翻訳|
|6ffe88376713ac44|Scoring.html:3393|画面|行を追加|—|—|—|—|未|未|未翻訳|
|e48f8c2402d66b3e|Scoring.html:3393|画面|表をコピー|—|—|—|—|未|未|未翻訳|
|dc87ac36fa0c4af5|Scoring.html:3393|画面|CSVを取り込む|—|—|—|—|未|未|未翻訳|
|34943dad75009bfe|Scoring.html:3393|画面|ルールを検査|—|—|—|—|未|未|未翻訳|
|399670d8d098ee01|Scoring.html:3394|画面|CSVの貼り付け・読み込み|—|—|—|—|未|未|未翻訳|
|5a373dfad0d17e27|Scoring.html:3396|画面|CSVファイル|—|—|—|—|未|未|未翻訳|
|843ea5bc12986e4c|Scoring.html:3396|画面|文字コード|—|—|—|—|未|未|未翻訳|
|2ba0040d1b8f1fd4|Scoring.html:3396|画面|Shift_JIS（Excelなど）|—|—|—|—|未|未|未翻訳|
|dab134d57651a175|Scoring.html:3398|画面|取り込み内容を確認|—|—|—|—|未|未|未翻訳|
|ffe0125c257262af|Scoring.html:3398|画面|末尾に追加|—|—|—|—|未|未|未翻訳|
|ea7a35035a9ad1a0|Scoring.html:3400|画面|点数を入れて試す|—|—|—|—|未|未|未翻訳|
|243ad4b7bc551226|Scoring.html:3400|画面|試す|—|—|—|—|未|未|未翻訳|
|2bce17d273f8d76f|Scoring.html:3404|画面|説明をコピー|—|—|—|—|未|未|未翻訳|
|47dd7866003bee59|Scoring.html:3404|画面|説明をコピーし、「依頼内容」「枠と出力の指定」の「　　　」を埋めてAIに渡してください。|—|—|—|—|未|未|未翻訳|
|a1595de8c3910896|Scoring.html:3404|画面|シートの13列|—|—|—|—|未|未|未翻訳|
|63e36f1f3e7f79cb|Scoring.html:3404|画面|テンプレート名、枠1〜5、出力1〜3、出力1を表示、出力2を表示、出力3を表示、使用する、の13列です。表示と使用は 1 がはい、0 がいいえ、空欄ははい。表示を外しても文言の生成・保存は続けます。入力制限はシートの列には置かず、この画面で設定し、テンプレJSONに含めて持ち出せます。|—|—|—|—|未|未|未翻訳|
|079559263a9d691f|Scoring.html:3404|画面|全条件が空欄の行は常に一致します。出力別に上から最初の空欄でない文言を使い、一致しない出力は空欄にします。制限なしの枠がある場合、検査は条件の重なりなどに限られ、すべての点数の網羅性は保証しません。|—|—|—|—|未|未|未翻訳|
|df1ed7cc9bba5e80|Scoring.html:3404|画面|編集中の全内容を退避|—|—|—|—|未|未|未翻訳|
|3e0a858d793ca119|Scoring.html:3404|画面|退避用JSONを表示|—|—|—|—|未|未|未翻訳|
|86e915ca51546d6e|Scoring.html:3444|文字列 delay|枠1|—|—|—|—|未|未|未翻訳|
|e7fbfec751c9699e|Scoring.html:3444|文字列 delay|枠2|—|—|—|—|未|未|未翻訳|
|1f2273588e977cdf|Scoring.html:3444|文字列 delay|枠3|—|—|—|—|未|未|未翻訳|
|4f22179dc42cfacb|Scoring.html:3444|文字列 delay|枠4|—|—|—|—|未|未|未翻訳|
|34f4b3866f7ef834|Scoring.html:3444|文字列 delay|枠5|—|—|—|—|未|未|未翻訳|
|c3b664bf1560753a|Scoring.html:3444|文字列 delay|出力1|—|—|—|—|未|未|未翻訳|
|d36dece939204f76|Scoring.html:3444|文字列 delay|出力2|—|—|—|—|未|未|未翻訳|
|c24e68d3d5ca79dd|Scoring.html:3444|文字列 delay|出力3|—|—|—|—|未|未|未翻訳|
|e0a1f1f60788fa9c|Scoring.html:3450|画面 changed|未保存の変更があります。|—|—|—|—|未|未|未翻訳|
|31ce24c569cfd261|Scoring.html:3469,3501|文字列 paintSelection|行|tableHeader|—|—|—|未|未|未翻訳|
|0ddadba9e66947d5|Scoring.html:3469|文字列 paintSelection|行×|—|—|—|—|未|未|未翻訳|
|46a4572f4d7f250f|Scoring.html:3469|文字列 paintSelection|列を選択）|—|—|—|—|未|未|未翻訳|
|81acb30e922c6dc3|Scoring.html:3489|エラー readRectangle|貼り付けは5MB以内にしてください。|—|—|—|—|未|未|未翻訳|
|16fa14e3a5801813|Scoring.html:3495|エラー finish|引用符の後に余分な文字があります。|—|—|—|—|未|未|未翻訳|
|2566f62e2b07dd91|Scoring.html:3497|エラー finish|貼り付けの引用符が閉じていません。|—|—|—|—|未|未|未翻訳|
|9d3823bdaf78a811|Scoring.html:3498|エラー finish|貼り付けは最大8列です。|—|—|—|—|未|未|未翻訳|
|ff49eed4b8d9dadc|Scoring.html:3498|エラー finish|貼り付けの列数が揃っていません。矩形でコピーしてください。|—|—|—|—|未|未|未翻訳|
|a1e860a7efcaecc4|Scoring.html:3500|エラー validCell|出力は10000文字以内で入力してください。|—|—|—|—|未|未|未翻訳|
|e770b3bb6d035e76|Scoring.html:3500|エラー validCell|条件は数値、&gt;1、&gt;=2、&lt;3、&lt;=2 の形式で入力してください。|—|—|—|—|未|未|未翻訳|
|234df8e687d35930|Scoring.html:3501|エラー pasteCells|貼り付けが8列の右端を超えます。|—|—|—|—|未|未|未翻訳|
|3d059edf9414fb34|Scoring.html:3501,3558,3595|エラー pasteCells|ルールは500行以内で入力してください。|—|—|—|—|未|未|未翻訳|
|aa1a4cfb8c50acfc|Scoring.html:3502|文字列 pasteCells|行×|length, rows|—|—|—|未|未|未翻訳|
|3a56b14e74670cdc|Scoring.html:3502|文字列 pasteCells|列を貼り付けました（未保存）。|length|—|—|—|未|未|未翻訳|
|4c0fcd61d55b7159|Scoring.html:3505|エラー parsePolicy|点数を1〜20種類指定してください。|—|—|—|—|未|未|未翻訳|
|cf474d7aa0c466f9|Scoring.html:3505|エラー parsePolicy|点数は有限の数値で指定してください。|—|—|—|—|未|未|未翻訳|
|8ee6b3f24bd052d3|Scoring.html:3505|エラー parsePolicy|同じ点数が重複しています。|—|—|—|—|未|未|未翻訳|
|a7161086976ab2fd|Scoring.html:3506|文字列 checkPolicies|枠|name|—|—|—|未|未|未翻訳|
|9f34149491d4e3b5|Scoring.html:3512,3516|画面 render|枠|—|—|—|—|未|未|未翻訳|
|4cdebc1e5eba42b8|Scoring.html:3512|文字列 render|の入力制限|—|—|—|—|未|未|未翻訳|
|99c88e311ce20701|Scoring.html:3512|文字列 render|制限なし|—|—|—|—|未|未|未翻訳|
|6361d3f2fee69da2|Scoring.html:3512|文字列 render|一覧から|—|—|—|—|未|未|未翻訳|
|28690821df61eb3c|Scoring.html:3513|画面 render|例: 1,2,3|—|—|—|—|未|未|未翻訳|
|3eaffc99c8ba7d24|Scoring.html:3513|文字列 render|で使える点数|—|—|—|—|未|未|未翻訳|
|adf96d93f8f0e4a7|Scoring.html:3516|文字列 apply|試す点数 枠|—|—|—|—|未|未|未翻訳|
|65de52dca8aab699|Scoring.html:3519|文字列 renderRules|行)|sheetRow|—|—|—|未|未|未翻訳|
|4f8611b65e5deeee|Scoring.html:3520,3526,3528|文字列 renderRules|ルール|—|—|—|—|未|未|未翻訳|
|7a53443e6a098c46|Scoring.html:3520|文字列 renderRules|出力なし|—|—|—|—|未|未|未翻訳|
|6b4eac593b5087a5|Scoring.html:3527|文字列 flag|の条件を表示|—|—|—|—|未|未|未翻訳|
|b00afad0e12c20fa|Scoring.html:3527|文字列 flag|を使用|—|—|—|—|未|未|未翻訳|
|b983927e24f17ab0|Scoring.html:3528|文字列 flag|上|—|—|—|—|未|未|未翻訳|
|5e6664cc95b58fb8|Scoring.html:3528|文字列 flag|下|—|—|—|—|未|未|未翻訳|
|41c84f199e84ceb6|Scoring.html:3528|文字列 flag|を|pair|—|—|—|未|未|未翻訳|
|9d1106416a5c4906|Scoring.html:3528|文字列 flag|へ|—|—|—|—|未|未|未翻訳|
|def6695faba1f1d2|Scoring.html:3529|文字列 flag|複製|—|—|—|—|未|未|未翻訳|
|c737d99893063cdf|Scoring.html:3529,3587|画面 flag|ルールは500行以内です。|—|—|—|—|未|未|未翻訳|
|93d2df89ab3eb7ac|Scoring.html:3529|文字列 flag|削除|—|—|—|—|未|未|未翻訳|
|311b81d9c0ea2532|Scoring.html:3532|文字列 load|シートの内容を読み込みました。|—|—|—|—|未|未|未翻訳|
|093290a7e08237d6|Scoring.html:3532|文字列 load|「新規」からテンプレートを作れます。|—|—|—|—|未|未|未翻訳|
|ae02431877066f9c|Scoring.html:3539|文字列 finish|行目は|start, length|—|—|—|未|未|未翻訳|
|8d2d92fc4989a5fe|Scoring.html:3539|文字列 finish|列です。枠1〜5と出力1〜3の8列で入力してください。|length|—|—|—|未|未|未翻訳|
|1fecfb8d11a6d17b|Scoring.html:3540|文字列 finish|行目に見出しがあります。見出しは先頭だけに置いてください。|start|—|—|—|未|未|未翻訳|
|5047d0b6cf1c6145|Scoring.html:3544|文字列 finish|行目の引用符が不正です。セル全体を引用符で囲み、文中の引用符は二重にしてください。|line|—|—|—|未|未|未翻訳|
|9eb1209014d37eb4|Scoring.html:3547|文字列 finish|行目: 引用符の後に余分な文字があります。|line|—|—|—|未|未|未翻訳|
|24f4f0c6676994a4|Scoring.html:3549|文字列 finish|行目: 引用符が閉じていません。|start|—|—|—|未|未|未翻訳|
|267575e64371ee77|Scoring.html:3550|文字列 finish|スプシのコピー（タブ区切り）|—|—|—|—|未|未|未翻訳|
|d8d4927da66e2edb|Scoring.html:3553|エラー finish|区切り文字を判別できません。CSVの文言を引用符で囲んでください。|—|—|—|—|未|未|未翻訳|
|c8c875ff260d4e89|Scoring.html:3558|エラー previewPaste|見出しの下にデータ行を入力してください。|—|—|—|—|未|未|未翻訳|
|5922540c3b9ad792|Scoring.html:3561|文字列 previewPaste|行（見出し|length, headers|—|—|—|未|未|未翻訳|
|19d668dca8942279|Scoring.html:3561|文字列 previewPaste|行を除外）。確認後「末尾に追加」を押してください。|headers|—|—|—|未|未|未翻訳|
|25a90f9c734f120b|Scoring.html:3565|エラー previewPaste|CSVファイルは5MB以内で指定してください。|—|—|—|—|未|未|未翻訳|
|7bcb59d7e6b13822|Scoring.html:3567|エラー previewPaste|文字コードを読み取れません。UTF-8 / Shift_JISを切り替えてください。|—|—|—|—|未|未|未翻訳|
|87ac42d841844e5b|Scoring.html:3570|文字列 aiText|採点テンプレのルールを作成してください。|—|—|—|—|未|未|未翻訳|
|796d1b3f08a3bb05|Scoring.html:3571|文字列 aiText|【依頼内容】\n以下の「　　　」に内容を記入して依頼します。不要な欄は削除してください。\n・採点・フィードバックの目的：「　　　」\n・評価対象者（学年・習熟度など）：「　　　」\n・評価する課題・提出物の内容：「　　　」\n・授業や課題の条件・前提：「　　　」\n・採点基準（各点数の意味・重視する点）：「　　　」\n・文言を読む相手：「　　　」\n・文言の口調・長さ・配慮事項：「　　　」|—|—|—|—|未|未|未翻訳|
|93fd642a46063616|Scoring.html:3572|文字列 aiText|【枠と出力の指定】\n枠1で評価する内容：「　　　」\n枠2で評価する内容：「　　　」\n枠3で評価する内容：「　　　」\n枠4で評価する内容：「　　　」\n枠5で評価する内容：「　　　」\n出力1に入れる内容：「　　　」\n出力2に入れる内容：「　　　」\n出力3に入れる内容：「　　　」\n未使用の枠・出力：「　　　」\n点数の組合せに応じた個別条件・例外：「　　　」|—|—|—|—|未|未|未翻訳|
|2ece1ddc0fccbeed|Scoring.html:3573|文字列 aiText|【表の記述ルール】\nカンマ区切り8列のCSVだけを出力してください。説明文やコードブロックは不要です。最初の行は必ず次の見出しにしてください。\n|join|—|—|—|未|未|未翻訳|
|8af67b14c4ddda19|Scoring.html:3573|文字列 aiText|\n空欄の列も省略せず、各行を必ず8列にしてください。カンマ・改行・引用符を含むセルは半角の二重引用符で囲み、文中の二重引用符は二重にしてください。|—|—|—|—|未|未|未翻訳|
|be6ec395f817b2b1|Scoring.html:3574|文字列 aiText|条件セルは空欄（条件なし）、数値（その値と一致）、&gt;1、&gt;=2、&lt;3、&lt;=2 のいずれかです。=&lt; と =&gt; は &lt;= と &gt;= に読み替えます。同じ行の条件はすべて満たす必要があります。|—|—|—|—|未|未|未翻訳|
|18c23c1804190fd3|Scoring.html:3575|文字列 aiText|複数行は上から評価し、出力1〜3それぞれで最初に一致した空欄でない出力を採用します。出力空欄はその出力を指定せず、次の行に進みます。0は空欄ではありません。全条件が空欄の行は常に一致します。一致しない出力は空欄にします。共通の予備文言が必要な場合は、最後に全条件が空欄の行を置いてください。|—|—|—|—|未|未|未翻訳|
|d3020afc539ee4a3|Scoring.html:3576|文字列 aiText|点数が未入力の場合、数値条件には一致しません。条件なしの枠は未入力でも構いません。枠同士の加算やORは書けません。必要なら複数行に分けてください。|—|—|—|—|未|未|未翻訳|
|f3dd4cefaacaed78|Scoring.html:3577|文字列 aiText|出力は普通の文章です。{枠1}〜{枠5} と {合計} で点数を差し込めます。合計は入力済みの枠の和です。出力セル内のタブは使わないでください。入力制限に違反した点数や数値でない入力がある場合は、現在の講評を保持してエラーを知らせます。条件不一致で空欄になる場合とは異なります。|—|—|—|—|未|未|未翻訳|
|bbb03f31c88f9d3d|Scoring.html:3578|文字列 aiText|点数の入力制限:|—|—|—|—|未|未|未翻訳|
|13f2a86b42724bff|Scoring.html:3578|文字列 aiText|制限なし（0・負数・小数を含む任意の有限数値）|—|—|—|—|未|未|未翻訳|
|34e150387eb932a8|Scoring.html:3578|文字列 aiText|枠ごとに指定してください。|—|—|—|—|未|未|未翻訳|
|9c510b44fe2f47fa|Scoring.html:3579|文字列 aiText|入力制限はこの画面で設定済みです。CSVには含めず8列を維持してください。未使用の枠は採点画面の列設定で指定します。制限なしの枠は有限一覧として網羅性を保証できません。|—|—|—|—|未|未|未翻訳|
|3a1bdd6a9c2e50c1|Scoring.html:3580|文字列 aiText|上記の依頼内容・採点基準に従い、必要な出力の条件範囲を明確にしてください。制限なしの枠は境界値・負数・小数・未入力も考慮してください。重複させる場合は優先順位に注意してください。|—|—|—|—|未|未|未翻訳|
|3a5e919d7011b6e4|Scoring.html:3581|画面 copy|コピーできませんでした。表示された内容を選択してコピーしてください。|—|—|—|—|未|未|未翻訳|
|72297246d34131f7|Scoring.html:3581|画面 copy|表示された内容を選択してコピーしてください。|—|—|—|—|未|未|未翻訳|
|385be5837541857c|Scoring.html:3582|文字列 copy|新しいテンプレート|—|—|—|—|未|未|未翻訳|
|d016193b3f65b964|Scoring.html:3583|文字列 copy|のコピー|name|—|—|—|未|未|未翻訳|
|b31f7bcf1e86d522|Scoring.html:3584|文字列 copy|このテンプレートを削除します。シートへの反映は保存時です。|—|—|—|—|未|未|未翻訳|
|ff998c05336b23f6|Scoring.html:3589|文字列 copy|未保存の編集を破棄して、シートから読み直しますか？|—|—|—|—|未|未|未翻訳|
|56d07691b5bc5e66|Scoring.html:3590|画面 copy|保存しています…|—|—|—|—|未|未|未翻訳|
|5760d4facf511a7c|Scoring.html:3590|画面 copy|シートに保存しました。|—|—|—|—|未|未|未翻訳|
|74c81652622b5d3b|Scoring.html:3591|画面 copy|検査しています…|—|—|—|—|未|未|未翻訳|
|41be03fa2cc1915b|Scoring.html:3591|文字列 copy|（シート|sheetRow|—|—|—|未|未|未翻訳|
|ff77c12d03c472f9|Scoring.html:3591|文字列 copy|行）|sheetRow|—|—|—|未|未|未翻訳|
|d8cfa6cb5dca4a35|Scoring.html:3591|文字列 copy|例:|map|—|—|—|未|未|未翻訳|
|88ee335f50964698|Scoring.html:3591|文字列 copy|未入力|—|—|—|—|未|未|未翻訳|
|b35cd5c5f30ce506|Scoring.html:3591|文字列 copy|検査完了|—|—|—|—|未|未|未翻訳|
|db4fbcc349100979|Scoring.html:3591|文字列 copy|一部のみ検査|—|—|—|—|未|未|未翻訳|
|136e69dc866f8f48|Scoring.html:3591|文字列 copy|件|length|—|—|—|未|未|未翻訳|
|7ca815913c9f1148|Scoring.html:3591|文字列 copy|。エラーは保存前に修正してください。警告は保存できます。|—|—|—|—|未|未|未翻訳|
|5129c21500827f40|Scoring.html:3591|文字列 copy|。問題は見つかりませんでした。|—|—|—|—|未|未|未翻訳|
|ac972cb0375a8257|Scoring.html:3592|文字列 copy|（空欄）|—|—|—|—|未|未|未翻訳|
|77ba4090fbabaee7|Scoring.html:3592|画面 copy|試算しました。|—|—|—|—|未|未|未翻訳|
|1dd53ce7c6080662|Scoring.html:3595|エラー copy|取り込み内容を確認してから追加してください。|—|—|—|—|未|未|未翻訳|
|9161f470a088e43e|Scoring.html:3595|文字列 copy|行を追加しました（未保存）。|length|—|—|—|未|未|未翻訳|
|b0fe9b40b19fae8e|Scoring.html:3596|文字列 copy|見出し付きCSVをコピーしました。|—|—|—|—|未|未|未翻訳|
|d3e2cc4e9916f756|Scoring.html:3597|文字列 copy|AI向けの説明をコピーしました。|—|—|—|—|未|未|未翻訳|

## 追加の監査記録

|ID|照合値|版|Neon|Opus|採否|
|---|---|---|---|---|---|
