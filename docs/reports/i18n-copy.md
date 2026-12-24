# Turret 日英の文言台帳

原稿一致 18/18場面・用語 22/22、辞書 163キー・169対訳、未翻訳候補 2884件、辞書の未監査 124件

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
|sheet.unknown|Code.gs ac9e514be5d6558e|sheet.unknown|管理タブを確認できません。回答は元のブックに残し、空の新しいブックでシートの言語を選択してください。その後、フォームの準備で元の回答スプレッドシートを接続してください。|—|管理タブを確認できません。回答は元のブックに残し、空の新しいブックでシートの言語を選択してください。その後、フォームの準備で元の回答スプレッドシートを接続してください。|No Turret sheets were identified. Keep the responses in this spreadsheet. Choose the sheet language in an empty spreadsheet, then connect the original response spreadsheet in Forms.|—|未|未|未監査|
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

## Code.gs の移行候補（482件）

|ID|出典|利用場面|原文|変数|日本語修正|英語案|監査版|Neon|Opus|採否|
|---|---|---|---|---|---|---|---|---|---|---|
|b817d074c10dd1fa|Code.gs:9|文字列|設定(編集不可)|—|—|—|—|未|未|未翻訳|
|4ca8bf43e60945fc|Code.gs:10|文字列|設定シート|—|—|—|—|未|未|未翻訳|
|d7a2a684aa8b2c3d|Code.gs:12|文字列|評価データ|—|—|—|—|未|未|未翻訳|
|b9764eae5742f899|Code.gs:13|文字列|送信シート|—|—|—|—|未|未|未翻訳|
|3990602661100d3b|Code.gs:14|文字列|生徒一覧|—|—|—|—|未|未|未翻訳|
|91f185d1ba964b03|Code.gs:15,3904,3924,4128,4134,4253|文字列|エラー|—|—|—|—|未|未|未翻訳|
|107bd059fdc195bc|Code.gs:16|文字列|対応表|—|—|—|—|未|未|未翻訳|
|12889388c9c2ecac|Code.gs:19,28,44,2056,2081,3158,3164,3170,3478,3696,3844,3899,4000,4036,4068|文字列|元SS_ID|—|—|—|—|未|未|未翻訳|
|de1953c42f33979d|Code.gs:20,29,44,2056,2081,3158,3164,3171,3478,3697,3844,3899,3928,3928,4000,4036,4069|文字列|元シート名|—|—|—|—|未|未|未翻訳|
|3e7e6855559e1439|Code.gs:21,30,2056,2081,3479,3698,3844,3899,3928,4000,4036,4070|文字列|元行番号|—|—|—|—|未|未|未翻訳|
|86548aed866cdb9c|Code.gs:22,32,40,41,1420,1978,1980,2006,2006,2086,2185,3479,3607,3700,3844,3900,4000,4071,4121,4195|文字列|メールアドレス|—|—|—|—|未|未|未翻訳|
|3f0552145d176458|Code.gs:23,33,40,41,1986,2005,2005,2186,2887,3480,3607,3701,3844,3928,4000,4072,4122|文字列|名前|—|—|—|—|未|未|未翻訳|
|b25821c0cfc4d7dd|Code.gs:24,3435,3477,3724|文字列|処理状態|—|—|—|—|未|未|未翻訳|
|fc486ce7319b096e|Code.gs:34,40,41,44,1986,2001,2001,2003,2003,2888,3158,3164,3177,3607,3702,3928|文字列|クラス名|—|—|—|—|未|未|未翻訳|
|92dc5317b45c9209|Code.gs:35,40,41,1420,1978,1980,2001,2001,2003,2003,2087,2889,3607,3703,3844,3900,4000,4073,4123|文字列|コースID|—|—|—|—|未|未|未翻訳|
|f71e0940aaca2a95|Code.gs:37,2088,2088,2187,3705,3881,3893,3900,4000,4033,4064,4077,4083,4523|文字列|送信状態|—|—|—|—|未|未|未翻訳|
|9eae9c5d7f4abcd0|Code.gs:41,1987,2002,2002|文字列|出席番号（任意）|—|—|—|—|未|未|未翻訳|
|f3ba72963a349cea|Code.gs:42,1982,2004,2004,2815|文字列|除外(1)|—|—|—|—|未|未|未翻訳|
|a0904968071741f0|Code.gs:44|文字列|元スプシ名|—|—|—|—|未|未|未翻訳|
|3a8482a602a358ad|Code.gs:44,3158,3164,3179|文字列|メモ|—|—|—|—|未|未|未翻訳|
|feaf70c8caf22a98|Code.gs:45|文字列|送信確認待ち|—|—|—|—|未|未|未翻訳|
|0abc09b0920e1bac|Code.gs:46|文字列|管理|—|—|—|—|未|未|未翻訳|
|95dd3ebdae88482f|Code.gs:237|エラー managementIndex_|管理列が重複しています。|—|—|—|—|未|未|未翻訳|
|7972baa63efb01bd|Code.gs:305|エラー scoringSnapshot_|回答シートが変更されました。読み直してください。|—|—|—|—|未|未|未翻訳|
|71244b613bcea566|Code.gs:322|エラー managedResponseTabs_|回答タブの管理登録が重複しています。フォームの登録を確認してください。|—|—|—|—|未|未|未翻訳|
|3194dfddd120734c|Code.gs:336|エラー isReturnSheet_|登録された回答タブとシートIDが違います。|name|—|—|—|未|未|未翻訳|
|bff1390bc5b393fc|Code.gs:366|文字列 getScoringTargets_|返却対象の登録または接頭辞が一致していません。管理画面で確認してください。|—|—|—|—|未|未|未翻訳|
|41b09172652c3614|Code.gs:378|エラー resolveScoringTarget_|採点対象の回答シートを選択してください。|—|—|—|—|未|未|未翻訳|
|dcbda4737f1af872|Code.gs:380|エラー resolveScoringTarget_|登録された採点対象ではありません。対象一覧を読み直してください。|—|—|—|—|未|未|未翻訳|
|372f9c7f3c8e33cf|Code.gs:383|エラー resolveScoringTarget_|採点対象が変更されました。一覧を読み直してください。|—|—|—|—|未|未|未翻訳|
|576db7a532ae0389|Code.gs:399|エラー scoringRefreshNames|名前補完はturretで管理しているフォームの回答シートで利用できます。|—|—|—|—|未|未|未翻訳|
|b4b54689383c1267|Code.gs:401|エラー scoringRefreshNames|フォーム・列・設定の更新を完了してから名前を補完してください。|—|—|—|—|未|未|未翻訳|
|ea1e88cfba92f46c|Code.gs:490|文字列 scoringCheckEdit_|元回答を特定できません。下書きと回答を確認してください。|—|—|—|—|未|未|未翻訳|
|04a44d0563f080df|Code.gs:492|文字列 scoringCheckEdit_|回答が変更されました。元回答と下書きを確認してください。|—|—|—|—|未|未|未翻訳|
|8660f3da12a91027|Code.gs:506|文字列 scoringCheckEdit_|採点が変更されました。最新の点数・講評と下書きを確認してください。|—|—|—|—|未|未|未翻訳|
|6850abc33e730083|Code.gs:512|エラー scoringSaveRows|保存する行は100件以内で指定してください。|—|—|—|—|未|未|未翻訳|
|59f5321b77fdd9ee|Code.gs:520|エラー scoringSaveRows|採点テンプレが変更されました。選択し直して設定を保存してください。|—|—|—|—|未|未|未翻訳|
|36634e1789fd1601|Code.gs:535|エラー scoringSaveRows|採点の列設定が変更されました。元の列設定に戻して保存するか、下書きの内容と保存先を確認してください。|—|—|—|—|未|未|未翻訳|
|6214aac769b89f22|Code.gs:537|エラー scoringSaveRows|保存する回答行が不正です。|—|—|—|—|未|未|未翻訳|
|e3d089716032f3a6|Code.gs:539|エラー scoringSaveRows|採点テンプレが変更されました。選択と設定を確認してください。|—|—|—|—|未|未|未翻訳|
|4d75cea87461047e|Code.gs:703|エラー scoringImportTemplatePack|同名のテンプレートがあります:|name|—|—|—|未|未|未翻訳|
|7dc0c2a8b8232230|Code.gs:727|エラー scoringTemplateOldFormatError_|採点テンプレは旧形式、またはヘッダ構成が異なります。元のシートと設定JSONをバックアップした後、採点テンプレシートを別名で保管し、新しい13列の表を作り直してください。旧パックはバージョン2の形式で作り直してください。自動変換は行いません。|—|—|—|—|未|未|未翻訳|
|3eca8beca40df8c4|Code.gs:730|エラー scoringAssertTemplatePackV2_|採点テンプレパックはバージョン2を指定してください。旧形式は取り込めません。元のJSONをバックアップし、入力制限と出力別表示を含むバージョン2で作り直してください。|—|—|—|—|未|未|未翻訳|
|d70c7be58389deee|Code.gs:731|エラー scoringAssertTemplatePackV2_|採点テンプレートを配列で指定してください。|—|—|—|—|未|未|未翻訳|
|f535c6e442988bbf|Code.gs:733|エラー scoringAssertTemplatePackV2_|バージョン2の各テンプレートには枠1〜5の入力制限を含めてください。|—|—|—|—|未|未|未翻訳|
|6c75ea74679ed3a7|Code.gs:734|エラー scoringAssertTemplatePackV2_|バージョン2の各ルールには出力1〜3の表示設定を含めてください。|—|—|—|—|未|未|未翻訳|
|4c237176ce4fff00|Code.gs:741|エラー scoringParseCondition_|条件は数値、&gt;1、&gt;=2、&lt;3、&lt;=2 の形式で入力してください:|text|—|—|—|未|未|未翻訳|
|f1e3b2e3eaa8eaac|Code.gs:752|文字列 scoringTemplateText_|合計|—|—|—|—|未|未|未翻訳|
|9b7993222208cccf|Code.gs:760|文字列 scoringTemplateFlag_|は 1（はい）または 0（いいえ）で入力してください。|label|—|—|—|未|未|未翻訳|
|c0b72707c489c38f|Code.gs:764|文字列 scoringNormalizeScorePolicy_|: 枠1〜5の入力制限を5件で指定してください。|name|—|—|—|未|未|未翻訳|
|98e9107e83e3e660|Code.gs:766|文字列 scoringNormalizeScorePolicy_|: 枠|name|—|—|—|未|未|未翻訳|
|0fadbee5414665a8|Code.gs:766|文字列 scoringNormalizeScorePolicy_|の入力制限|—|—|—|—|未|未|未翻訳|
|0f4839e58509341d|Code.gs:767|文字列 scoringNormalizeScorePolicy_|は任意の数値または数値一覧で指定してください。|label|—|—|—|未|未|未翻訳|
|5942fca9b162ee72|Code.gs:769|文字列 scoringNormalizeScorePolicy_|の点数は1〜20種類で指定してください。|label|—|—|—|未|未|未翻訳|
|8f3170c7cb79cd8c|Code.gs:770|文字列 scoringNormalizeScorePolicy_|には有限の数値を指定してください。|label|—|—|—|未|未|未翻訳|
|68adb49fc6cfd29b|Code.gs:771|文字列 scoringNormalizeScorePolicy_|の点数が重複しています。|label|—|—|—|未|未|未翻訳|
|434418ba1d008a8f|Code.gs:776|エラー scoringNormalizeTemplates_|テンプレートは100件以内で指定してください。|—|—|—|—|未|未|未翻訳|
|c799605dc8c296cf|Code.gs:779|エラー scoringNormalizeTemplates_|テンプレート名が空欄です。|—|—|—|—|未|未|未翻訳|
|8f47cc73d27029d0|Code.gs:782|エラー scoringNormalizeTemplates_|テンプレート名が重複、または長すぎます:|name|—|—|—|未|未|未翻訳|
|c6e77a74dac5db7d|Code.gs:785|文字列 scoringNormalizeTemplates_|: ルールは500行以内で指定してください。|name|—|—|—|未|未|未翻訳|
|2c9e9cafb74211d5|Code.gs:786|エラー scoringNormalizeTemplates_|表全体のルールは2000行以内で指定してください。|—|—|—|—|未|未|未翻訳|
|7fc5f122aaab2800|Code.gs:788|文字列 scoringNormalizeTemplates_|: ルール|name|—|—|—|未|未|未翻訳|
|5f09903dd162b6c4|Code.gs:788|文字列 scoringNormalizeTemplates_|は枠5列・出力3列で指定してください。|—|—|—|—|未|未|未翻訳|
|51abd04c1d460120|Code.gs:790|エラー scoringNormalizeTemplates_|条件は100文字以内で入力してください。|—|—|—|—|未|未|未翻訳|
|00eebb06cf912416|Code.gs:791|エラー scoringNormalizeTemplates_|出力は10000文字以内で入力してください。|—|—|—|—|未|未|未翻訳|
|2f568983eb046bd4|Code.gs:793|文字列 scoringNormalizeTemplates_|: 出力1〜3の表示設定を3件で指定してください。|name|—|—|—|未|未|未翻訳|
|ebfc862ca343c91d|Code.gs:794,1036,1067|文字列 scoringNormalizeTemplates_|出力|—|—|—|—|未|未|未翻訳|
|9d9fe5f764d36519|Code.gs:794|文字列 scoringNormalizeTemplates_|を表示|—|—|—|—|未|未|未翻訳|
|23a4456b61cbe76b|Code.gs:794|文字列 scoringNormalizeTemplates_|使用する|—|—|—|—|未|未|未翻訳|
|59fc7213a2191691|Code.gs:811|エラー scoringReadTemplatePolicies_|採点テンプレの入力制限を読み取れません。設定JSONと内部設定を確認してください。|—|—|—|—|未|未|未翻訳|
|5d62f24c33eef613|Code.gs:812|エラー scoringReadTemplatePolicies_|採点テンプレの入力制限と名前が一致しません。設定JSONと内部設定を確認してください。|—|—|—|—|未|未|未翻訳|
|a30edec7a677eafb|Code.gs:814|エラー scoringReadTemplatePolicies_|入力制限があるテンプレート「|name|—|—|—|未|未|未翻訳|
|9a1238344b413fc7|Code.gs:814|文字列 scoringReadTemplatePolicies_|」がシートにありません。シートで改名・削除した場合は元の名前に戻し、編集画面で名前変更・削除してください。入力制限を別の名前へ自動で引き継ぐことはできません。|name|—|—|—|未|未|未翻訳|
|9a139244397fd8c7|Code.gs:823|エラー scoringReadTemplateTable_|採点テンプレの保存処理中、または保存からの復旧が未完了です。シートと入力制限を設定JSONから確認し、復旧してから再開してください。|recovery|—|—|—|未|未|未翻訳|
|ef6cb45a8cc55751|Code.gs:829|エラー scoringReadTemplateTable_|採点テンプレ|—|—|—|—|未|未|未翻訳|
|4d2d800e16919569|Code.gs:829|文字列 scoringReadTemplateTable_|行: テンプレート名が空欄です。|—|—|—|—|未|未|未翻訳|
|3fdaa733f46fe84b|Code.gs:861|文字列 scoringTemplatePolicyValues_|: 入力制限は8,000バイト以内にしてください。|name|—|—|—|未|未|未翻訳|
|0bb6588b2c4e1f69|Code.gs:869|エラー scoringTemplatePolicyValues_|内部設定の容量が不足しています。不要なテンプレートや設定をバックアップして整理してください（450,000バイト以内）。|—|—|—|—|未|未|未翻訳|
|fe1871e1c92d99a9|Code.gs:878|エラー scoringReplaceTemplatePolicies_|採点テンプレの入力制限の保存を確認できません。|—|—|—|—|未|未|未翻訳|
|dd16029aa35b048e|Code.gs:888|エラー scoringClearTemplateWriteMarker_|採点テンプレの保存中マーカーを解除できません。|—|—|—|—|未|未|未翻訳|
|589101dac32f8fba|Code.gs:910|エラー scoringRestoreTemplateSnapshot_|採点テンプレートの復元値が一致しません。|—|—|—|—|未|未|未翻訳|
|46fdd3eadacbf808|Code.gs:921|エラー scoringWriteTemplateTable_|シートが変更されています。入力制限も含めて編集内容をコピーしてから再読込してください。|—|—|—|—|未|未|未翻訳|
|6e4b8ac436fdffe7|Code.gs:928,935|エラー scoringWriteTemplateTable_|シートが変更されています。編集内容をコピーしてから再読込してください。|—|—|—|—|未|未|未翻訳|
|1e2e735ecdd70648|Code.gs:932|文字列 scoringWriteTemplateTable_|保存処理中です。完了しない場合はシートと入力制限をバックアップから確認してください。|—|—|—|—|未|未|未翻訳|
|983f468680d57733|Code.gs:934|エラー scoringWriteTemplateTable_|採点テンプレの保存中マーカーを確認できません。|—|—|—|—|未|未|未翻訳|
|0cf685aa72077826|Code.gs:945|エラー scoringWriteTemplateTable_|採点テンプレの保存結果が一致しません。|—|—|—|—|未|未|未翻訳|
|a9bdb78393f08f92|Code.gs:953|エラー scoringWriteTemplateTable_|採点テンプレの保存に失敗し、復旧も完了していません。シートと入力制限をバックアップから確認してください。|detail|—|—|—|未|未|未翻訳|
|d43cc9c7b2eae309|Code.gs:1003,1007,1008,1017,1018,1035|文字列 scoringValidateTemplateTable_|ルール|—|—|—|—|未|未|未翻訳|
|668876f48b638846|Code.gs:1003,1068|文字列 scoringValidateTemplateTable_|枠|—|—|—|—|未|未|未翻訳|
|41b92075ae91951d|Code.gs:1007|文字列 scoringValidateTemplateTable_|は設定した点数では成立しません。|—|—|—|—|未|未|未翻訳|
|e540d3345bdb150f|Code.gs:1008|文字列 scoringValidateTemplateTable_|には出力がありません。|—|—|—|—|未|未|未翻訳|
|505bdd4c6fa8b7fa|Code.gs:1017|文字列 scoringValidateTemplateTable_|と|—|—|—|—|未|未|未翻訳|
|d81a9b2db3b96ee6|Code.gs:1017,1018,1035|文字列 scoringValidateTemplateTable_|の出力|—|—|—|—|未|未|未翻訳|
|27404e8f793ffb19|Code.gs:1017|文字列 scoringValidateTemplateTable_|が重複します。上の行を優先します。|—|—|—|—|未|未|未翻訳|
|6af012767b7ce6ed|Code.gs:1018|文字列 scoringValidateTemplateTable_|は上のルール|—|—|—|—|未|未|未翻訳|
|06f7560ed5e6c529|Code.gs:1018|文字列 scoringValidateTemplateTable_|に覆われ、一度も使われません。|—|—|—|—|未|未|未翻訳|
|883e22a2196cd93d|Code.gs:1021|文字列 scoringValidateTemplateTable_|重複の表示は最初の200件です（全|overlapCount|—|—|—|未|未|未翻訳|
|a5809a54f81301a5|Code.gs:1021|文字列 scoringValidateTemplateTable_|件）。|overlapCount|—|—|—|未|未|未翻訳|
|03c018a072525250|Code.gs:1022|文字列 scoringValidateTemplateTable_|任意の数値を使う枠があるため、書式・条件区間の重複・単一の上位行による被覆のみを確認しました。条件漏れや複数行による被覆の網羅性は保証しません。|—|—|—|—|未|未|未翻訳|
|73265a2a96cb8340|Code.gs:1024|文字列 scoringValidateTemplateTable_|組合せが多いため、条件漏れと到達不能の全件検査を省略しました。点数の種類かルール数を減らしてください。|—|—|—|—|未|未|未翻訳|
|3cb209c7b1d696fd|Code.gs:1035|文字列 scoringValidateTemplateTable_|は上のルールに覆われ、一度も使われません。|—|—|—|—|未|未|未翻訳|
|b60231a879daa513|Code.gs:1036|文字列 scoringValidateTemplateTable_|に当てはまるルールがない点数の組合せがあります。|—|—|—|—|未|未|未翻訳|
|dd17e3582be9d6ed|Code.gs:1043,1044|エラー scoringValidateScores_|枠|—|—|—|—|未|未|未翻訳|
|79dad288c3c53553|Code.gs:1043|文字列 scoringValidateScores_|には有限の数値を入力してください。|—|—|—|—|未|未|未翻訳|
|35615b088b441b3b|Code.gs:1044|文字列 scoringValidateScores_|は設定した点数から選んでください。|—|—|—|—|未|未|未翻訳|
|4fe1cbddd0926b0e|Code.gs:1049|エラー scoringPreviewTemplate|枠1〜5の点数は5要素以内の配列で指定してください。|—|—|—|—|未|未|未翻訳|
|c0cf5baaa840e9db|Code.gs:1063|エラー scoringTableRules_|採点テンプレが見つかりません。|—|—|—|—|未|未|未翻訳|
|4b27e672f235a994|Code.gs:1068|文字列 scoringTableRules_|条件なし|—|—|—|—|未|未|未翻訳|
|fc1d4de6e0dc790f|Code.gs:1074|エラー scoringValidateConfigInput_|採点設定が不正です。|—|—|—|—|未|未|未翻訳|
|2ac1ba8b7d156327|Code.gs:1075|文字列 scoringValidateConfigInput_|は1以上の整数で指定してください。|key|—|—|—|未|未|未翻訳|
|e520da376c645523|Code.gs:1076|エラー scoringValidateConfigInput_|授業日の列はヘッダ名で指定してください。|—|—|—|—|未|未|未翻訳|
|138c1c0e17019740|Code.gs:1078|エラー scoringValidateConfigInput_|列は A、AA のような列記号で指定してください。|—|—|—|—|未|未|未翻訳|
|0c851d1d0350538f|Code.gs:1094|エラー scoringValidateResolvedConfig_|設定したヘッダがありません:|header|—|—|—|未|未|未翻訳|
|e0ccf5e6ce8a0dc9|Code.gs:1094|文字列 scoringValidateResolvedConfig_|。列設定を確認してください。|header|—|—|—|未|未|未翻訳|
|5c01eeb28877843e|Code.gs:1102,1439,1503,1531|文字列 scoringValidateResolvedConfig_|タイムスタンプ|—|—|—|—|未|未|未翻訳|
|438e49c83134a4d8|Code.gs:1107|エラー scoringValidateResolvedConfig_|採点列がシートの範囲外です:|col|—|—|—|未|未|未翻訳|
|5955397b1ccc520d|Code.gs:1108|エラー scoringValidateResolvedConfig_|回答の識別・送信状態の列へ採点値は保存できません:|headers|—|—|—|未|未|未翻訳|
|0dc4ddb3df124d29|Code.gs:1110|エラー scoringValidateResolvedConfig_|講評の出力列が重複しています。|—|—|—|—|未|未|未翻訳|
|649054512d5c23f6|Code.gs:1111|エラー scoringValidateResolvedConfig_|講評列と採点列が重複しています。|—|—|—|—|未|未|未翻訳|
|70d64b8f5f4a7a7f|Code.gs:1120|文字列 scoringReadRecords_|識別子|—|—|—|—|未|未|未翻訳|
|f9cb9d1f2565ce06|Code.gs:1120|文字列 scoringReadRecords_|内容(JSON)|—|—|—|—|未|未|未翻訳|
|209f91604cc6c651|Code.gs:1120|文字列 scoringReadRecords_|の構成が異なります。記録を確認してください。|name|—|—|—|未|未|未翻訳|
|2a2c8009600f0a41|Code.gs:1122|文字列 scoringReadRecords_|の記録が重複または破損しています。|name|—|—|—|未|未|未翻訳|
|cc040517247d70fb|Code.gs:1123|文字列 scoringReadRecords_|の記録を読み取れません。|name|—|—|—|未|未|未翻訳|
|b78a5ad4dbe9b42c|Code.gs:1124|文字列 scoringReadRecords_|の記録形式が不正です。|name|—|—|—|未|未|未翻訳|
|01973bd79f45c042|Code.gs:1132|エラー scoringParseManagement_|管理列のJSONを読み取れません。既存データを確認してください。|—|—|—|—|未|未|未翻訳|
|ee0686f9dcc5466a|Code.gs:1137|エラー scoringParseManagement_|管理列の記録形式が不正です。既存データを確認してください。|—|—|—|—|未|未|未翻訳|
|cf9ecba5ffe64fb5|Code.gs:1171|エラー scoringManagementLayout_|管理列ヘッダのメモを確認してください。|—|—|—|—|未|未|未翻訳|
|a64fc233c45d1591|Code.gs:1174|エラー scoringManagementLayout_|管理列ヘッダのメモの形式が不正です。|—|—|—|—|未|未|未翻訳|
|0c30c348196c5922|Code.gs:1197|エラー scoringRememberLayout_|管理列の移行前情報を保存確認できません。|—|—|—|—|未|未|未翻訳|
|28ccad8e58947a38|Code.gs:1202|エラー scoringArrangeManagement_|送信状態列を一意に確認できません。管理列は送信状態と分けてください。|—|—|—|—|未|未|未翻訳|
|0a7e1e98ea3459dc|Code.gs:1213|エラー scoringArrangeManagement_|管理列と送信状態の配置を確認できません。再実行してください。|—|—|—|—|未|未|未翻訳|
|37ae633c612a2660|Code.gs:1247|エラー scoringPatchManagement_|管理列の保存を確認できません。再実行してください。|—|—|—|—|未|未|未翻訳|
|e54c776a05e2e498|Code.gs:1268|エラー scoringMigrateLegacyRecords_|旧採点保存記録の回答を特定できません。旧シートを保持します。|—|—|—|—|未|未|未翻訳|
|f96ea5c82bdff227|Code.gs:1271|エラー scoringMigrateLegacyRecords_|旧採点保存記録の移行先を確認できません。旧シートを保持します。|—|—|—|—|未|未|未翻訳|
|e726ce6a646901df|Code.gs:1276|エラー scoringMigrateLegacyRecords_|旧重複判断の移行先を確認できません。旧シートを保持します。|—|—|—|—|未|未|未翻訳|
|2fd3d795e1faea70|Code.gs:1287|エラー scoringMigrateLegacyRecords_|旧重複判断の形式を確認してください。|—|—|—|—|未|未|未翻訳|
|c4373226a52d46bb|Code.gs:1409|エラー scoringBuildReviewIndex_|対応表と登録済みフォームのクラスが一致しません。|sheetName|—|—|—|未|未|未翻訳|
|7174365c6f78ff17|Code.gs:1460,2064,2064,2096,2096,2098,2098,2113,3045,3520,3521,3523,3575,3784,3819,3828,3894,3902,4090,4113,4168,4290,4306,4460,4460,4461|文字列 scoringBuildReviewIndex_|済|—|—|—|—|未|未|未翻訳|
|c0520ce112b9b3fe|Code.gs:1520|エラー scoringGetComparison|重複回答が変更されました。採点画面を読み直してください。|—|—|—|—|未|未|未翻訳|
|13e1ff03a377ae4a|Code.gs:1539|エラー scoringChooseResponses|回答が更新されました。比較画面を読み直してください。|—|—|—|—|未|未|未翻訳|
|fa1017eb4a37f30d|Code.gs:1540|エラー scoringChooseResponses|採用する回答を選択してください。|—|—|—|—|未|未|未翻訳|
|bbd1326072fbebc3|Code.gs:1579|エラー scoringPasteToRuleCell|運用スプレッドシートの式作成サイドバーから実行してください。|—|—|—|—|未|未|未翻訳|
|a61832d58a18b36e|Code.gs:1581|エラー scoringPasteToRuleCell|_rules の条件式または本文のセルを選択してください。|—|—|—|—|未|未|未翻訳|
|81e6f8956f9e0f15|Code.gs:1583|エラー scoringPasteToRuleCell|条件式または本文の列を選択してください。|—|—|—|—|未|未|未翻訳|
|1609b2316ef1c99d|Code.gs:1586|画面 scoringPasteToRuleCell|貼り付けました（1行下へ移動）。|—|—|—|—|未|未|未翻訳|
|bd93db1a9cc66510|Code.gs:1596|エラー getAppSpreadsheet_|運用スプレッドシートが未接続です。Web画面で新規作成するか、スプシのメニューから接続してください。|—|—|—|—|未|未|未翻訳|
|7b04bdb45d24d8df|Code.gs:1607|エラー withAppLock_|別の処理を実行中です。終了してからもう一度実行してください。|—|—|—|—|未|未|未翻訳|
|794b4c1fd358a784|Code.gs:1625|メニュー onOpen|操作画面|—|—|—|—|未|未|未翻訳|
|1dfbc763bfbbe0fd|Code.gs:1626|メニュー onOpen|管理画面を開く|—|—|—|—|未|未|未翻訳|
|c5e9b6ac664a530e|Code.gs:1627|メニュー onOpen|採点画面を開く|—|—|—|—|未|未|未翻訳|
|e0981dea34cfafd5|Code.gs:1628|メニュー onOpen|採点テンプレ作成画面へ|—|—|—|—|未|未|未翻訳|
|f1665d6f6df9c4dd|Code.gs:1629|メニュー onOpen|このシートを再チェック|—|—|—|—|未|未|未翻訳|
|b6b7f7a497ebb194|Code.gs:1630|メニュー onOpen|選択した回答を採用|—|—|—|—|未|未|未翻訳|
|82e2998de325b652|Code.gs:1631|メニュー onOpen|選択した授業日を予定外として残す|—|—|—|—|未|未|未翻訳|
|a96d85f0fbd0ab37|Code.gs:1637|文字列 initializeSheets|シートを作成しました（クラス一覧・生徒一覧・採点テンプレ・対応表・送信シート・エラー・システム管理）|—|—|—|—|未|未|未翻訳|
|f4d2c06f7e6e5aa5|Code.gs:1683|文字列 getSettingsDialogDataUnlocked_|差し込みは {score} です。例: 評価：{score}|score, score|—|—|—|未|未|未翻訳|
|322d1dea7b947479|Code.gs:1684|文字列 getSettingsDialogDataUnlocked_|固定トークンも同じ書き方です。例: {student_name}, {class_name}, {course_id}, {row_no}|class_name, course_id, row_no, student_name|—|—|—|未|未|未翻訳|
|e2db721e27872b21|Code.gs:1685|文字列 getSettingsDialogDataUnlocked_|値だけの行は、値が空なら自動で非表示になります。|—|—|—|—|未|未|未翻訳|
|f32aeb676567746a|Code.gs:1686|文字列 getSettingsDialogDataUnlocked_|括弧や見出しを付けた行も、対応する値が空ならその行は自動で消えます。|—|—|—|—|未|未|未翻訳|
|6460ffa5ebb3bc27|Code.gs:1724|エラー saveSetupSections|保存する設定項目の形式が不正です。|—|—|—|—|未|未|未翻訳|
|5b924b1bdbc3c0bc|Code.gs:1730|エラー saveSetupSections|保存する設定項目の形式が不正です:|section|—|—|—|未|未|未翻訳|
|2913365ad5ac822d|Code.gs:1733|エラー saveSetupSections|この手順では保存できない設定です:|key|—|—|—|未|未|未翻訳|
|7de1ae1befbd5d61|Code.gs:1734|エラー saveSetupSections|送信状態はシステム専用列です。列名は変更できません。|—|—|—|—|未|未|未翻訳|
|f69b5635af475ef3|Code.gs:1735,2175,2190|文字列 saveSetupSections|返信本文|—|—|—|—|未|未|未翻訳|
|af1c237f44d0f74a|Code.gs:1735|エラー saveSetupSections|送信シートの本文列名は固定です。変更できません。|—|—|—|—|未|未|未翻訳|
|441b367f9ef01b03|Code.gs:1749|エラー applyConfigDraft_|画面を開いた後に設定が変更されました。再読込してから保存してください。|—|—|—|—|未|未|未翻訳|
|cc8d693df5e01695|Code.gs:1757|画面 applyConfigDraft_|設定を保存しました。既存データは保持しています。|—|—|—|—|未|未|未翻訳|
|8db98abdf66e5f77|Code.gs:1772|文字列 validateConfigSheetLayouts_|」の既存データと列構成が一致しません。管理画面で必要なデータを退避・クリアしてから保存してください。|—|—|—|—|未|未|未翻訳|
|615a06e24460d2d2|Code.gs:1793|シート collectAvailableSourceHeaders_|フォーム回答スプレッドシートが未設定です。|—|—|—|—|未|未|未翻訳|
|cd1a1d97ac441bb3|Code.gs:1797|シート collectAvailableSourceHeaders_|対象シート名の接頭辞が未設定です。管理画面の「フォームを準備」で回答先を接続してください。|—|—|—|—|未|未|未翻訳|
|37c04d5247aff7f6|Code.gs:1807|シート collectAvailableSourceHeaders_|URLの形式が不正です:|trunc_|—|—|—|未|未|未翻訳|
|3834cea57e5cbf56|Code.gs:1812|シート collectAvailableSourceHeaders_|URLの解析に失敗しました:|trunc_|—|—|—|未|未|未翻訳|
|fde43b7800cf4e0b|Code.gs:1825|シート collectAvailableSourceHeaders_|に対象シートがありません。|—|—|—|—|未|未|未翻訳|
|7804ac550ff62f7f|Code.gs:1827|シート collectAvailableSourceHeaders_|接頭辞「|join|—|—|—|未|未|未翻訳|
|15e8c70ba90fbca3|Code.gs:1827|シート collectAvailableSourceHeaders_|」を確認してください。|—|—|—|—|未|未|未翻訳|
|5e87a7aaa24e93bd|Code.gs:1846|シート collectAvailableSourceHeaders_|のヘッダー取得に失敗しました:|sourceId, trunc_|—|—|—|未|未|未翻訳|
|b5a717f8cf596283|Code.gs:1851|シート collectAvailableSourceHeaders_|対象シートからヘッダー候補を取得できませんでした。|—|—|—|—|未|未|未翻訳|
|1f618c6bc24b4e70|Code.gs:1902|文字列 ensureSheet_|」の見出しが空です。既存データを確認してください。|name|—|—|—|未|未|未翻訳|
|5ef75038cc306eae|Code.gs:1978|エラー readStudentRosterRecords_|生徒一覧に必要な列がありません:|key|—|—|—|未|未|未翻訳|
|5942d90b9ad764af|Code.gs:1981|エラー readStudentRosterRecords_|生徒一覧のメールアドレス・コースIDが空欄です。|—|—|—|—|未|未|未翻訳|
|10d1406036d8b1a2|Code.gs:1983|エラー readStudentRosterRecords_|同じ生徒・クラスの行が重複しています。出席番号が一致する場合も重複行を整理してください:|email|—|—|—|未|未|未翻訳|
|cf22bace14d0159d|Code.gs:1984|エラー readStudentRosterRecords_|生徒一覧の除外(1)は、空欄または1にしてください:|email|—|—|—|未|未|未翻訳|
|48f2af928af8d553|Code.gs:2011|文字列 sortRosterSheet_|クラス一覧|—|—|—|—|未|未|未翻訳|
|026ec8b17f026138|Code.gs:2011|エラー sortRosterSheet_|整列対象が不正です。|—|—|—|—|未|未|未翻訳|
|e6584b18d4401f7f|Code.gs:2014|エラー sortRosterSheet_|一覧を取得してから整列してください。|—|—|—|—|未|未|未翻訳|
|c4a28b88ec7d3d4a|Code.gs:2017,3353|エラー sortRosterSheet_|クラス一覧の構成が一致しません。|—|—|—|—|未|未|未翻訳|
|2522a3f6be6f01f3|Code.gs:2035|エラー sortRosterSheet_|整列の一時列を削除できませんでした。管理画面で一覧の整列を再実行してください。|—|—|—|—|未|未|未翻訳|
|a2f857f0ba8466a8|Code.gs:2065,3904,3908,3915,4033,4066,4250|文字列 formStatusForSendStatus_|未|—|—|—|—|未|未|未翻訳|
|569d21bb5ad87863|Code.gs:2065,3717,4460,4474|文字列 formStatusForSendStatus_|送信待ち|—|—|—|—|未|未|未翻訳|
|f6dae6ddf06416b0|Code.gs:2065,2088,2097,2098,2100,2115,3468,3528,3531,3653,3655,3692,4139,4148,4184,4206,4229,4300,4421,4468|文字列 formStatusForSendStatus_|要確認|—|—|—|—|未|未|未翻訳|
|b6434aa054a976f0|Code.gs:2105|文字列 reviewReason_|採点の保存を完了してください|—|—|—|—|未|未|未翻訳|
|b461aeca3de9832e|Code.gs:2106|文字列 reviewReason_|重複回答を採点画面で選んでください|—|—|—|—|未|未|未翻訳|
|a1cb01158adb608e|Code.gs:2107|文字列 reviewReason_|授業日を確認してください|—|—|—|—|未|未|未翻訳|
|8bb38989f52170b2|Code.gs:2108|文字列 reviewReason_|名簿とクラスの割り当てを確認してください|—|—|—|—|未|未|未翻訳|
|a1c05c81a9bcbb4f|Code.gs:2184|文字列 buildLegacyDefaultConfig_|フォームの回答|—|—|—|—|未|未|未翻訳|
|7904e3150c13bb10|Code.gs:2188,2207,2208|文字列 buildLegacyDefaultConfig_|評価|—|—|—|—|未|未|未翻訳|
|28a7feee9306fb99|Code.gs:2195|文字列 buildLegacyDefaultConfig_|授業の日付を入力してください。|—|—|—|—|未|未|未翻訳|
|45e4434c4c0a50ff|Code.gs:2196|文字列 buildLegacyDefaultConfig_|授業日付|—|—|—|—|未|未|未翻訳|
|2efbada1deee104b|Code.gs:2201|文字列 buildLegacyDefaultConfig_|改行除去|—|—|—|—|未|未|未翻訳|
|34a78ce9cda04242|Code.gs:2202|文字列 buildLegacyDefaultConfig_|提出内容|—|—|—|—|未|未|未翻訳|
|be05f70211ab9a78|Code.gs:2213,2214|文字列 buildLegacyDefaultConfig_|評価理由|—|—|—|—|未|未|未翻訳|
|d940e449174e608d|Code.gs:2219,2220|文字列 buildLegacyDefaultConfig_|改善点|—|—|—|—|未|未|未翻訳|
|fae1c9af03693c1f|Code.gs:2225|文字列 buildLegacyDefaultConfig_|評価：＜score＞\n\n|—|—|—|—|未|未|未翻訳|
|444cb82140062641|Code.gs:2226|文字列 buildLegacyDefaultConfig_|【理由】\n＜reason＞\n\n|—|—|—|—|未|未|未翻訳|
|07752cfc333ff554|Code.gs:2227|文字列 buildLegacyDefaultConfig_|【改善】\n＜advice＞\n\n|—|—|—|—|未|未|未翻訳|
|320ade7080f591da|Code.gs:2228|文字列 buildLegacyDefaultConfig_|【提出内容（抜粋）】\n授業日付：＜lesson_date＞\n＜submission＞|—|—|—|—|未|未|未翻訳|
|7dd05bc90b4cfb57|Code.gs:2334|エラー validateAppConfig_|回答先が未設定です。管理画面の「フォームを準備」で回答先を接続してください。|—|—|—|—|未|未|未翻訳|
|5ca41831840fc484|Code.gs:2337|エラー validateAppConfig_|対象シート名の接頭辞が未設定です。「フォームを準備」で回答先を接続してください。|—|—|—|—|未|未|未翻訳|
|e8c233db0cd6de70|Code.gs:2340|エラー validateAppConfig_|返信本文の列名が送信シートの固定列名と重複しています:|replyBodyHeader|—|—|—|未|未|未翻訳|
|96e1d9eb5919bdd3|Code.gs:2343|エラー validateAppConfig_|取り込み項目を1件以上設定してください。|—|—|—|—|未|未|未翻訳|
|503cd9f3c7de8ba2|Code.gs:2346|エラー validateAppConfig_|返信テンプレートを入力してください。|—|—|—|—|未|未|未翻訳|
|85d744e362e73b95|Code.gs:2350|文字列 validateAppConfig_|」の評価変換表を1件以上設定してください。|sourceHeader|—|—|—|未|未|未翻訳|
|f09e5c4fad7289f6|Code.gs:2354|エラー validateAppConfig_|必要な列名が未設定です:|key|—|—|—|未|未|未翻訳|
|bd43258996d6c8a8|Code.gs:2366|エラー validateAppConfig_|項目キーは半角英数字とアンダースコアで入力してください:|key|—|—|—|未|未|未翻訳|
|4b67aaf5b4d1c832|Code.gs:2369,2436|エラー validateAppConfig_|フォーム側ヘッダを入力してください:|key|—|—|—|未|未|未翻訳|
|5641904b227ca044|Code.gs:2372|エラー validateAppConfig_|項目キーが重複しています:|key|—|—|—|未|未|未翻訳|
|0a70a10978cb3dc3|Code.gs:2375,2435|エラー validateAppConfig_|未対応の項目タイプです:|type|—|—|—|未|未|未翻訳|
|1f6d1fd9bf26d961|Code.gs:2381|エラー validateAppConfig_|送信シートの列名が重複しています:|sendHeader|—|—|—|未|未|未翻訳|
|a61ac2aa15515c51|Code.gs:2389|エラー validateAppConfig_|採点済み判定に使うフォーム側ヘッダが fields に存在しません:|scoreSourceHeader|—|—|—|未|未|未翻訳|
|f6194ff82fb9bcf5|Code.gs:2395,2589|エラー validateConfigDraft_|設定の形式が不正です。|—|—|—|—|未|未|未翻訳|
|ffaf02f04fd37f7a|Code.gs:2396|エラー validateConfigDraft_|メール通知を利用しない確認は真偽値で指定してください。|—|—|—|—|未|未|未翻訳|
|f432ad6bc029c7ab|Code.gs:2398|エラー validateConfigDraft_|文字列で入力してください:|key|—|—|—|未|未|未翻訳|
|bc3230ae142b0ee9|Code.gs:2400|エラー validateConfigDraft_|「管理」はシステム専用列です。列の用途には指定できません。|—|—|—|—|未|未|未翻訳|
|2af1361a4870778b|Code.gs:2402|エラー validateConfigDraft_|配列で入力してください:|key|—|—|—|未|未|未翻訳|
|3a818b22f90188a3|Code.gs:2406|エラー validateConfigDraft_|通知先メールアドレスが不正です。|—|—|—|—|未|未|未翻訳|
|6f96527057495a0c|Code.gs:2409|エラー validateConfigDraft_|対象シート名の接頭辞が不正です。|—|—|—|—|未|未|未翻訳|
|41b9437515e9fe78|Code.gs:2413,2415|エラー validateConfigDraft_|参照元URLの形式が不正です。|—|—|—|—|未|未|未翻訳|
|7aae19839ff7e0f6|Code.gs:2418|エラー validateConfigDraft_|参照元URLが空です。|—|—|—|—|未|未|未翻訳|
|dd5b8e78e313c2b3|Code.gs:2423|エラー validateConfigDraft_|返信本文の列名が固定列名と重複しています:|reply|—|—|—|未|未|未翻訳|
|38def93ac4954d81|Code.gs:2426|エラー validateConfigDraft_|項目の形式が不正です。|—|—|—|—|未|未|未翻訳|
|d0a4f6f792150bcd|Code.gs:2428|エラー validateConfigDraft_|項目は文字列で入力してください:|key|—|—|—|未|未|未翻訳|
|40250cee9a308965|Code.gs:2432|エラー validateConfigDraft_|項目キーが不正です:|key|—|—|—|未|未|未翻訳|
|79ac5abd63a7704a|Code.gs:2433|エラー validateConfigDraft_|項目キーが重複または予約済みです:|key|—|—|—|未|未|未翻訳|
|8b7a14272d722835|Code.gs:2437|エラー validateConfigDraft_|「管理」はシステム専用列です。本文の項目には指定できません。|—|—|—|—|未|未|未翻訳|
|12d635fd744207ff|Code.gs:2439|エラー validateConfigDraft_|項目の列名が重複しています:|key|—|—|—|未|未|未翻訳|
|cf0cf588278badae|Code.gs:2455|エラー extractSpreadsheetId_|スプレッドシートURLまたはIDが空です。|—|—|—|—|未|未|未翻訳|
|6b7bafe4d7a1f1df|Code.gs:2465|エラー extractSpreadsheetId_|スプレッドシートURLまたはIDの形式が不正です:|trunc_|—|—|—|未|未|未翻訳|
|25e15b508535e9bd|Code.gs:2488|エラー migrateConfigStorageUnlocked_|内部設定の保存確認ができないため、旧設定シートを保持しています。|—|—|—|—|未|未|未翻訳|
|f14b0d18334a742f|Code.gs:2516|エラー readConfigSheet_|旧Configの設定を読み取れません。旧シートを保持して復旧してください。|e|—|—|—|未|未|未翻訳|
|ade1bc13b139f0ad|Code.gs:2579|エラー loadConfig_|内部設定を読み取れません。設定JSONまたは内部バックアップから復旧してください。|—|—|—|—|未|未|未翻訳|
|502905eabce2e98a|Code.gs:2583|エラー loadConfig_|保存済み設定を読み取れません。旧設定を保持して復旧してください。|—|—|—|—|未|未|未翻訳|
|43bb48e619e23b5a|Code.gs:2621|エラー validateGradeScaleDraft_|評価変換表は配列で入力してください。|—|—|—|—|未|未|未翻訳|
|a364aab8e515512f|Code.gs:2626|エラー validateGradeScaleDraft_|評価変換表の変換前・変換後は空でない文字列を入力してください。|—|—|—|—|未|未|未翻訳|
|bb2e95d69b44e792|Code.gs:2629|エラー validateGradeScaleDraft_|評価変換表の変換前が重複しています:|from|—|—|—|未|未|未翻訳|
|db48af9c513ab195|Code.gs:2637|エラー saveConfig_|設定データが大きすぎます（|byteLength|—|—|—|未|未|未翻訳|
|b10de91319b1c61f|Code.gs:2637|文字列 saveConfig_|バイト）。フォーム回答スプレッドシートの件数や取り込み項目の数を減らしてください。|byteLength|—|—|—|未|未|未翻訳|
|91165149aa1f7cfe|Code.gs:2644|エラー saveConfig_|内部設定の保存を確認できません。|—|—|—|—|未|未|未翻訳|
|f7d1a50fe1721340|Code.gs:2646|エラー saveConfig_|内部設定の移行を確認できません。|—|—|—|—|未|未|未翻訳|
|9d1b820b98b02702|Code.gs:2655|エラー saveConfig_|復元値が一致しません|—|—|—|—|未|未|未翻訳|
|f909f63d8e56b6c8|Code.gs:2660|エラー saveConfig_|設定保存に失敗し、復旧も完了していません。自動実行を停止し、内部設定と設定JSONを確認してください。|error|—|—|—|未|未|未翻訳|
|fe65c23c547324ba|Code.gs:2694|エラー getConfig_|前回の設定保存からの復旧が未完了です。内部設定と設定JSONを確認してください。|saveError|—|—|—|未|未|未翻訳|
|a52d8dfe807ebba5|Code.gs:2767|文字列 ensureConfiguredSheet_|」シートの構成が設定と一致しません。管理画面で必要なデータを退避・クリアしてから再実行してください。|name|—|—|—|未|未|未翻訳|
|b84da6826b2c515b|Code.gs:2783|エラー studentRosterLayout_|「生徒一覧」の構成が一致しません。既存データを退避してから見出しを確認してください。|—|—|—|—|未|未|未翻訳|
|3b57c2d22d35d9dc|Code.gs:2795|エラー migrateStudentAttendanceColumn_|出席番号列の移行と復旧に失敗しました。生徒一覧を確認してください。|error|—|—|—|未|未|未翻訳|
|eb2693e7c38a6746|Code.gs:2822|エラー ensureStudentSheetForSync_|名簿の除外列移行からの復旧が未完了です。列構成を確認してください。|error|—|—|—|未|未|未翻訳|
|2bc27959e026f462|Code.gs:3037|エラー updateFormStatus_|元回答シートが見つかりません:|sheetName|—|—|—|未|未|未翻訳|
|7a6cee08806b39e7|Code.gs:3038|エラー updateFormStatus_|元回答シートの状態列が見つかりません:|formStatusHeader|—|—|—|未|未|未翻訳|
|b81847692e3df57d|Code.gs:3043|エラー updateFormStatus_|元回答と送信シートのメールアドレスが一致しません。|—|—|—|—|未|未|未翻訳|
|da240ff62d58941a|Code.gs:3058|文字列 updateFormStatus_|Form更新|—|—|—|—|未|未|未翻訳|
|945627fe6e271494|Code.gs:3072|エラー getStudentSheet_|生徒一覧シートが見つかりません:|STUDENT_SHEET_NAME|—|—|—|未|未|未翻訳|
|1a5852cfdc3c3370|Code.gs:3082|エラー getSelectedClassRecords_|クラス一覧が空です。設定の「クラスと生徒」で一覧を取得してください。|—|—|—|—|未|未|未翻訳|
|d892d75c43e92065|Code.gs:3097|エラー getSelectedClassRecords_|クラス一覧で「同期対象(1)」が選択されていません。先に対象クラスへ 1 を入れてください。|—|—|—|—|未|未|未翻訳|
|f42447255d1fbc00|Code.gs:3107|エラー collectFormTargetSheets_|管理画面の「フォームを準備」で回答先スプレッドシートを接続してください。|—|—|—|—|未|未|未翻訳|
|7ed974a9f27dfc6b|Code.gs:3137|エラー collectFormTargetSheets_|FORM_SS に対象シートがありません。|—|—|—|—|未|未|未翻訳|
|f887729679c38f80|Code.gs:3139|文字列 collectFormTargetSheets_|接頭辞「|join|—|—|—|未|未|未翻訳|
|55df2ee828775f4d|Code.gs:3139|文字列 collectFormTargetSheets_|」を確認してください。|—|—|—|—|未|未|未翻訳|
|cb650d6d757ab70e|Code.gs:3161|エラー readMappingEntries_|対応表シートのヘッダが不正です。設定の「フォームを準備」で対応表を確認してください。|—|—|—|—|未|未|未翻訳|
|e2436f6ae640a50d|Code.gs:3175|エラー readMappingEntries_|対応表の割り当てが重複しています。|sheetName|—|—|—|未|未|未翻訳|
|5a8b3fa59f9ccff3|Code.gs:3175|文字列 readMappingEntries_|を1行に整理してください。|sheetName|—|—|—|未|未|未翻訳|
|27f339114ce3cb3a|Code.gs:3196|文字列 createMappingSheetUnlocked_|対応表を更新しました（|count|—|—|—|未|未|未翻訳|
|7b8d7f80611b4573|Code.gs:3196|文字列 createMappingSheetUnlocked_|件）。既存の割り当てとメモは保持しています。|count|—|—|—|未|未|未翻訳|
|9e35186f935962f9|Code.gs:3203|エラー updateMappingSheet_|対応表の見出しを確認してください。設定の「フォームを準備」から対応表シートを開けます。|—|—|—|—|未|未|未翻訳|
|bfe7481f45573377|Code.gs:3211|エラー updateMappingSheet_|対応表が重複しています。同じ回答シートの行を1行に整理してください。|—|—|—|—|未|未|未翻訳|
|e0f0e86aa519b695|Code.gs:3222|エラー updateMappingSheet_|クラス一覧の名前の空欄・コースIDの重複を確認してください。|—|—|—|—|未|未|未翻訳|
|c1ddaba3bd2c2d96|Code.gs:3248|エラー updateMappingSheet_|対応表の|—|—|—|—|未|未|未翻訳|
|00edd7e0254f53df|Code.gs:3248|文字列 updateMappingSheet_|行目のクラスを特定できません。同名クラスはコースIDを確認してください。|—|—|—|—|未|未|未翻訳|
|a67922be1faccb05|Code.gs:3276|エラー updateMappingSheet_|対応表の更新と復旧に失敗しました。対応表を確認してください。|error|—|—|—|未|未|未翻訳|
|86fa5468ed86040c|Code.gs:3303|エラー classroomdataUnlocked_|クラス一覧の構成が一致しません。見出しを確認してください。|—|—|—|—|未|未|未翻訳|
|fd644a615fa1396e|Code.gs:3310|エラー classroomdataUnlocked_|クラス一覧の取得結果が不正です。|—|—|—|—|未|未|未翻訳|
|385e6e6a30e37e4a|Code.gs:3315|エラー classroomdataUnlocked_|取得したクラス一覧に空欄または重複があります。既存一覧は保持しています。|—|—|—|—|未|未|未翻訳|
|450cf07996b97f6e|Code.gs:3321|文字列 classroomdataUnlocked_|クラス一覧を更新しました（|length|—|—|—|未|未|未翻訳|
|fc1d735cd8132f1d|Code.gs:3321|文字列 classroomdataUnlocked_|件）。同期対象は保持しています。|length|—|—|—|未|未|未翻訳|
|27858e1c75f0fbe2|Code.gs:3339|エラー replaceRosterRows_|名簿更新と復旧に失敗しました。シートを確認してください。|error|—|—|—|未|未|未翻訳|
|cc2087436dc0c10e|Code.gs:3352|文字列 studentdataMultiUnlocked_|クラス一覧が空です。既存の生徒一覧は保持しています。|—|—|—|—|未|未|未翻訳|
|0c88c64d43381523|Code.gs:3357|文字列 studentdataMultiUnlocked_|同期対象クラスがありません。クラス一覧の同期対象に1を入力してください。既存の生徒一覧は保持しています。|—|—|—|—|未|未|未翻訳|
|d30e0a23f0ad5b16|Code.gs:3370|エラー studentdataMultiUnlocked_|取得した生徒一覧に空欄または重複があります。既存名簿は保持しています。|—|—|—|—|未|未|未翻訳|
|83a32da218a7f85f|Code.gs:3387|エラー studentdataMultiUnlocked_|名簿更新後の列構成を復旧できませんでした。生徒一覧を確認してください。|error|—|—|—|未|未|未翻訳|
|9ae7f4f5f8af7d42|Code.gs:3392|文字列 studentdataMultiUnlocked_|生徒一覧を更新しました（対象|filter|—|—|—|未|未|未翻訳|
|6f371d0e69ddbde9|Code.gs:3392|文字列 studentdataMultiUnlocked_|名、除外|length, filter|—|—|—|未|未|未翻訳|
|769e7603b35d9909|Code.gs:3392|文字列 studentdataMultiUnlocked_|名）。|length|—|—|—|未|未|未翻訳|
|d593ff6b56d0bc4b|Code.gs:3401|エラー getStudentListMax|生徒一覧の取得結果が不正です。|—|—|—|—|未|未|未翻訳|
|d2a6ef48f9887bfb|Code.gs:3428|エラー validateLegacyEvaluationFields_|旧評価データの項目列が重複しています:|header|—|—|—|未|未|未翻訳|
|f5cceeabb16afcf8|Code.gs:3428|文字列 validateLegacyEvaluationFields_|。移行を完了するか、旧列の対応を確認してください。|header|—|—|—|未|未|未翻訳|
|e5c2c00f7519227c|Code.gs:3437,3648,3717|文字列 hasPendingLegacyRows_|準備〇|—|—|—|—|未|未|未翻訳|
|ca212ef8cab0fa3e|Code.gs:3449|エラー readLegacyEvaluation_|旧評価データの列名が重複または空欄です。移行前に列を確認してください。|—|—|—|—|未|未|未翻訳|
|128d72197261df78|Code.gs:3455|エラー readLegacyEvaluation_|旧評価データの移行に必要な列がありません:|join|—|—|—|未|未|未翻訳|
|6d989403a0cfa74e|Code.gs:3455|文字列 readLegacyEvaluation_|。旧設定・列を確認してください。|—|—|—|—|未|未|未翻訳|
|49edac62ff97be7c|Code.gs:3462|文字列 preparationMarker_|turret:準備未完了|stringify|—|—|—|未|未|未翻訳|
|a8d13d50140e5dbb|Code.gs:3467,3655|文字列 canPrepareResponse_|準備×|—|—|—|—|未|未|未翻訳|
|d4cada801eac0047|Code.gs:3486|エラー collectSendPreparationCandidates_|scoreSourceHeader に対応する項目が見つかりません。|—|—|—|—|未|未|未翻訳|
|5bc1893a6388b510|Code.gs:3505|文字列 collectSendPreparationCandidates_|重複ヘッダ:|join|—|—|—|未|未|未翻訳|
|90105002179b8c48|Code.gs:3508|文字列 collectSendPreparationCandidates_|不足ヘッダ:|join|—|—|—|未|未|未翻訳|
|57e58fa8cf1d6fff|Code.gs:3582|文字列 writePreparationStatuses_|回答表示を修復|—|—|—|—|未|未|未翻訳|
|f38b73d44dcf6d4f|Code.gs:3602|エラー prepareSendDataUnlocked_|生徒一覧にデータがありません。|—|—|—|—|未|未|未翻訳|
|dd52873d683605cb|Code.gs:3609|エラー prepareSendDataUnlocked_|生徒一覧のヘッダに「|header|—|—|—|未|未|未翻訳|
|6833b5721cc56acc|Code.gs:3609,4004|文字列 prepareSendDataUnlocked_|」が必要です。|header|—|—|—|未|未|未翻訳|
|34820518d6b24503|Code.gs:3643|エラー prepareSendDataUnlocked_|旧評価データの元回答情報が不正です。行|legacyRow|—|—|—|未|未|未翻訳|
|29668769d5fd461d|Code.gs:3643|文字列 prepareSendDataUnlocked_|の元SS_ID・元シート名・元行番号を確認してください。|legacyRow|—|—|—|未|未|未翻訳|
|686fa80b75a59e59|Code.gs:3657|文字列 prepareSendDataUnlocked_|メールアドレスが空のため本文を準備できません。元回答または旧評価データを確認してください。|—|—|—|—|未|未|未翻訳|
|24778a2deecf3e38|Code.gs:3663|文字列 prepareSendDataUnlocked_|同じメールアドレスが複数クラスに存在するため送信先クラスを特定できません。対応表シートで元シート名にクラスを割り当ててください|—|—|—|—|未|未|未翻訳|
|4caca2b040c39b54|Code.gs:3665|文字列 prepareSendDataUnlocked_|対応表の courseId と生徒一覧が一致しません:|srcSheetName|—|—|—|未|未|未翻訳|
|079261614f85117b|Code.gs:3666|文字列 prepareSendDataUnlocked_|生徒一覧にメールアドレスが存在しません|—|—|—|—|未|未|未翻訳|
|d2ee49036e79a08d|Code.gs:3669|文字列 prepareSendDataUnlocked_|このクラスの生徒は名簿で除外されています。別クラスへの振り替えは行いません。|—|—|—|—|未|未|未翻訳|
|cf9f1a9b163123ef|Code.gs:3670|文字列 prepareSendDataUnlocked_|生徒一覧に studentId がありません。生徒一覧取得をやり直してください|—|—|—|—|未|未|未翻訳|
|76c76cabe5c9393d|Code.gs:3685|文字列 prepareSendDataUnlocked_|返信テンプレートの結果が空になりました|—|—|—|—|未|未|未翻訳|
|5a18e34979c11721|Code.gs:3732|文字列 postAnnouncementIndividual_|さんへ(個別メッセージ)\n\n|name, text|—|—|—|未|未|未翻訳|
|9080e445a0ac51ee|Code.gs:3798|文字列 readCurrentReturn_|送信行が変更されました。|—|—|—|—|未|未|未翻訳|
|64cdec1dd4fd17e8|Code.gs:3801|文字列 readCurrentReturn_|投稿の試行が変わりました。|—|—|—|—|未|未|未翻訳|
|0540c9e564270c9b|Code.gs:3804|文字列 readCurrentReturn_|クラスの対応が変更されました。|—|—|—|—|未|未|未翻訳|
|f3b3b14eaec0b4be|Code.gs:3806|文字列 readCurrentReturn_|元回答タブ・行を確認してください。|—|—|—|—|未|未|未翻訳|
|855bc17254fa5a64|Code.gs:3810|文字列 readCurrentReturn_|元回答タブが変更されました。|—|—|—|—|未|未|未翻訳|
|52715e68b32efb8a|Code.gs:3812|文字列 readCurrentReturn_|元回答の見出しを確認してください。|—|—|—|—|未|未|未翻訳|
|8714a684b37f8fd0|Code.gs:3819|文字列 readCurrentReturn_|元回答または状態・メール列を確認してください。|—|—|—|—|未|未|未翻訳|
|9b8fb0134310258d|Code.gs:3824|文字列 readCurrentReturn_|元回答が投稿時から変わりました。|—|—|—|—|未|未|未翻訳|
|57aa7d312ae6eaf5|Code.gs:3832|文字列 readCurrentReturn_|Turret返却確認|—|—|—|—|未|未|未翻訳|
|bc4908ffd7479a89|Code.gs:3881|エラー returnIssues_|送信シートに「送信状態」列が必要です。|—|—|—|—|未|未|未翻訳|
|e088cfe0a7914cdc|Code.gs:3928|文字列 returnIssues_|行|—|—|—|—|未|未|未翻訳|
|a7a1f69e1db872de|Code.gs:3952|エラー recoverReturn|確認対象を選び直してください。|—|—|—|—|未|未|未翻訳|
|8b0d5ec9ec3b9ff0|Code.gs:3962|通知 alertReturnOwner_|【Turret】個別返却の確認が必要です|—|—|—|—|未|未|未翻訳|
|f3f95f51aa8d505d|Code.gs:3962|通知 alertReturnOwner_|\n管理画面の「管理」で実行履歴と送信記録を確認してください。|detail|—|—|—|未|未|未翻訳|
|9572d682de97bab7|Code.gs:3977|通知 remainingDeliveryText_|再処理対象|remaining|—|—|—|未|未|未翻訳|
|f5e9f8e82e2fb217|Code.gs:3977|通知 remainingDeliveryText_|件（利用制限で未投稿 1件、未着手|remaining|—|—|—|未|未|未翻訳|
|d9f1620e9bfd38c8|Code.gs:3977|通知 remainingDeliveryText_|件）。|—|—|—|—|未|未|未翻訳|
|e632284d3b4fd771|Code.gs:3977|通知 remainingDeliveryText_|未着手|remaining|—|—|—|未|未|未翻訳|
|2d304ce95890f90a|Code.gs:3977|通知 remainingDeliveryText_|件。|remaining|—|—|—|未|未|未翻訳|
|5ea557eaa28abf92|Code.gs:3992|エラー sendMessagesUnlocked_|送信シートが変更されました。情報を更新してください。|—|—|—|—|未|未|未翻訳|
|8b6c94cc6452ce26|Code.gs:3993|画面 sendMessagesUnlocked_|照合する送信行はありません。|—|—|—|—|未|未|未翻訳|
|2872763ccf38f59b|Code.gs:3994|文字列 sendMessagesUnlocked_|送信シートにデータがありません。|—|—|—|—|未|未|未翻訳|
|249c41c8bd011a87|Code.gs:4004|エラー sendMessagesUnlocked_|送信シートのヘッダに「|header|—|—|—|未|未|未翻訳|
|d9870d458401e131|Code.gs:4018|エラー sendMessagesUnlocked_|確認対象が変更されました。情報を更新してください。|—|—|—|—|未|未|未翻訳|
|8d270ce340edbe48|Code.gs:4021|文字列 sendMessagesUnlocked_|投稿IDや送信記録に不整合があります。該当行の送信を停止しました。|—|—|—|—|未|未|未翻訳|
|306a01a1844645bc|Code.gs:4050|文字列 sendMessagesUnlocked_|未着手の回答・試行または送信内容が変更されました。|—|—|—|—|未|未|未翻訳|
|c1493ec2cbdc1369|Code.gs:4099|文字列 sendMessagesUnlocked_|投稿IDと公開状態・宛先の照合に失敗しました。|—|—|—|—|未|未|未翻訳|
|1353bc8400e617cf|Code.gs:4100|エラー sendMessagesUnlocked_|投稿先との矛盾があるため、記録を変更できません。|—|—|—|—|未|未|未翻訳|
|d67cfe7ec5b88f5c|Code.gs:4115|文字列 sendMessagesUnlocked_|自動修復|—|—|—|—|未|未|未翻訳|
|c8b45ead578d017b|Code.gs:4120|文字列 sendMessagesUnlocked_|有効な元SS_ID・元シート名・元行番号（2以上の整数）|—|—|—|—|未|未|未翻訳|
|32ea8a237a16332c|Code.gs:4136|文字列 sendMessagesUnlocked_|送信に必要な値が不足しています:|join|—|—|—|未|未|未翻訳|
|b3f0b5ae166df9d8|Code.gs:4151|文字列 sendMessagesUnlocked_|同じ元回答の送信行が複数あります。Classroomの投稿と各行を確認してください。|—|—|—|—|未|未|未翻訳|
|8a9afd0e79198ad9|Code.gs:4161|エラー sendMessagesUnlocked_|元回答とクラスの対応を確認してください。|—|—|—|—|未|未|未翻訳|
|77d9f231ad1fcbc8|Code.gs:4165|エラー sendMessagesUnlocked_|元回答を更新できませんでした。回答シートを確認してください。|—|—|—|—|未|未|未翻訳|
|610f0c1d62f1f66f|Code.gs:4167|エラー sendMessagesUnlocked_|送信行が変更されました。|—|—|—|—|未|未|未翻訳|
|ecb90e8eb461660b|Code.gs:4170|文字列 sendMessagesUnlocked_|記録修正|—|—|—|—|未|未|未翻訳|
|93cf5fed5e88d759|Code.gs:4171|画面 sendMessagesUnlocked_|送信済みに修正しました。再送はしていません。|—|—|—|—|未|未|未翻訳|
|805b2d410f1d7b76|Code.gs:4180|文字列 sendMessagesUnlocked_|回答の返却状況と送信先クラスを照合してください。|—|—|—|—|未|未|未翻訳|
|1ac7f3c98396172f|Code.gs:4205|文字列 sendMessagesUnlocked_|生徒が名簿から削除・除外されたか、studentIdが変更されています。宛先を確認してください。|—|—|—|—|未|未|未翻訳|
|362c54512505eda6|Code.gs:4228|文字列 sendMessagesUnlocked_|名簿の重複・変更を確認してください。|—|—|—|—|未|未|未翻訳|
|b8d35f1512fb6bc8|Code.gs:4243|エラー sendMessagesUnlocked_|投稿IDが返されず、結果を確認できません。|—|—|—|—|未|未|未翻訳|
|f138768271b7a32b|Code.gs:4272|文字列 sendMessagesUnlocked_|Classroomの利用制限が続いています。時間をおいて再実行してください。|—|—|—|—|未|未|未翻訳|
|2d55f2aaaf5ffd74|Code.gs:4298|文字列 sendMessagesUnlocked_|Classroom投稿は成功。投稿ID:|String|—|—|—|未|未|未翻訳|
|ab742a5033212348|Code.gs:4298|文字列 sendMessagesUnlocked_|不明|—|—|—|—|未|未|未翻訳|
|b2a2546abd5be8d2|Code.gs:4299|文字列 sendMessagesUnlocked_|。送信状態の保存を確認してください。|String|—|—|—|未|未|未翻訳|
|df0b170e82c82968|Code.gs:4304|文字列 sendMessagesUnlocked_|再送完了|—|—|—|—|未|未|未翻訳|
|5aa685ec5df9d353|Code.gs:4314|文字列 sendMessagesUnlocked_|時間の上限に達しました。|remaining|—|—|—|未|未|未翻訳|
|24a799223a07ea5b|Code.gs:4314|文字列 sendMessagesUnlocked_|情報更新して続きを確認してください。|remaining|—|—|—|未|未|未翻訳|
|2c6bfd0569fdd83c|Code.gs:4315|画面 sendMessagesUnlocked_|照合結果　修復|repaired|—|—|—|未|未|未翻訳|
|d3723234b584ed74|Code.gs:4315|文字列 sendMessagesUnlocked_|件、保留|repaired, reviewCount|—|—|—|未|未|未翻訳|
|467738e6403f8b87|Code.gs:4315|文字列 sendMessagesUnlocked_|件。|reviewCount|—|—|—|未|未|未翻訳|
|9f6af28924af269b|Code.gs:4316|画面 sendMessagesUnlocked_|対象の1件を再送しました。|—|—|—|—|未|未|未翻訳|
|7a49238e090850ea|Code.gs:4317|画面 sendMessagesUnlocked_|再送に失敗しました。権限・宛先とエラーを確認してください。|—|—|—|—|未|未|未翻訳|
|a1393dc2206b7a5c|Code.gs:4318|画面 sendMessagesUnlocked_|再送を保留しました。投稿と送信記録を確認してください。|—|—|—|—|未|未|未翻訳|
|64891d0a3b46a5a5|Code.gs:4319|文字列 sendMessagesUnlocked_|送信処理が終了しました。\n|—|—|—|—|未|未|未翻訳|
|d39b5c34264489c5|Code.gs:4320|文字列 sendMessagesUnlocked_|送信成功：|sentCount|—|—|—|未|未|未翻訳|
|23e2f580a79713c4|Code.gs:4320|文字列 sendMessagesUnlocked_|件\n|sentCount|—|—|—|未|未|未翻訳|
|776161cea8943b23|Code.gs:4321|文字列 sendMessagesUnlocked_|エラー　：|errorCount|—|—|—|未|未|未翻訳|
|501cfe2dedf5cff6|Code.gs:4321|文字列 sendMessagesUnlocked_|件（エラーシート参照）\n|errorCount|—|—|—|未|未|未翻訳|
|91ae1d846f80fe06|Code.gs:4322|文字列 sendMessagesUnlocked_|要確認　：|reviewCount|—|—|—|未|未|未翻訳|
|e10767e7cc55b89b|Code.gs:4322|文字列 sendMessagesUnlocked_|件（送信確認待ち・エラーシート参照）|reviewCount, remaining|—|—|—|未|未|未翻訳|
|73145a6866055cba|Code.gs:4327|通知 remindUngradedAndErrors|未採点・送信待ち・要確認は「管理」で確認してください。|—|—|—|—|未|未|未翻訳|
|a28d1a3854a01287|Code.gs:4353|通知 remindUngradedAndErrorsUnlocked_|返却記録の矛盾|—|—|—|—|未|未|未翻訳|
|2b01ed83d0c00b39|Code.gs:4353|通知 remindUngradedAndErrorsUnlocked_|再送せず管理で記録を確認|—|—|—|—|未|未|未翻訳|
|c5c1741ac9456e72|Code.gs:4354|通知 remindUngradedAndErrorsUnlocked_|投稿IDの照合待ち|—|—|—|—|未|未|未翻訳|
|e68f0f5883de5668|Code.gs:4354|通知 remindUngradedAndErrorsUnlocked_|管理で投稿IDを再照合|—|—|—|—|未|未|未翻訳|
|6223b957541b4da1|Code.gs:4355|通知 remindUngradedAndErrorsUnlocked_|投稿結果不明|—|—|—|—|未|未|未翻訳|
|4b397b1e01e5ccbd|Code.gs:4355|通知 remindUngradedAndErrorsUnlocked_|Classroomで確認し、管理で記録だけ直すか再送を選択。判断できなければ保留|—|—|—|—|未|未|未翻訳|
|51574ae9f5b2c9b9|Code.gs:4356|通知 remindUngradedAndErrorsUnlocked_|投稿エラー|—|—|—|—|未|未|未翻訳|
|d19c516611498874|Code.gs:4356|通知 remindUngradedAndErrorsUnlocked_|Classroomの権限と宛先を確認|—|—|—|—|未|未|未翻訳|
|d113e8bb16e47191|Code.gs:4357|通知 remindUngradedAndErrorsUnlocked_|保存途中|—|—|—|—|未|未|未翻訳|
|6de857309495716f|Code.gs:4357|通知 remindUngradedAndErrorsUnlocked_|採点画面で該当行を再保存|—|—|—|—|未|未|未翻訳|
|cfd464148c5bdb2b|Code.gs:4358|通知 remindUngradedAndErrorsUnlocked_|重複|—|—|—|—|未|未|未翻訳|
|fd5a9b6a60cbed71|Code.gs:4358|通知 remindUngradedAndErrorsUnlocked_|採点画面で採用する回答を選択|—|—|—|—|未|未|未翻訳|
|cdd95cbcb6c63aa9|Code.gs:4359|通知 remindUngradedAndErrorsUnlocked_|授業日不明|—|—|—|—|未|未|未翻訳|
|6db618944f6906f5|Code.gs:4359|通知 remindUngradedAndErrorsUnlocked_|回答シートで日付を確認|—|—|—|—|未|未|未翻訳|
|3f6be00cf660a243|Code.gs:4360|通知 remindUngradedAndErrorsUnlocked_|対応先不明|—|—|—|—|未|未|未翻訳|
|8128a43244a3ffbd|Code.gs:4360|通知 remindUngradedAndErrorsUnlocked_|回答先とクラスの割り当てを確認|—|—|—|—|未|未|未翻訳|
|3e7ad7f9529e9c22|Code.gs:4361|通知 remindUngradedAndErrorsUnlocked_|宛先不備|—|—|—|—|未|未|未翻訳|
|3095c4f8d3fc99d3|Code.gs:4361|通知 remindUngradedAndErrorsUnlocked_|名簿とクラスを確認|—|—|—|—|未|未|未翻訳|
|85367941e81f8ee2|Code.gs:4362|通知 remindUngradedAndErrorsUnlocked_|返信本文なし|—|—|—|—|未|未|未翻訳|
|81f10156ddab5afa|Code.gs:4362|通知 remindUngradedAndErrorsUnlocked_|本文設定を確認|—|—|—|—|未|未|未翻訳|
|3893c573840114c1|Code.gs:4363|通知 remindUngradedAndErrorsUnlocked_|必要列不足|—|—|—|—|未|未|未翻訳|
|0d7f5c805af3ab71|Code.gs:4363|通知 remindUngradedAndErrorsUnlocked_|回答タブの見出しを確認|—|—|—|—|未|未|未翻訳|
|6311b99687f26b04|Code.gs:4364,4372|通知 remindUngradedAndErrorsUnlocked_|要確認|—|—|—|—|未|未|未翻訳|
|b2466addf66342c8|Code.gs:4364|通知 remindUngradedAndErrorsUnlocked_|原因を特定できません。管理で確認|—|—|—|—|未|未|未翻訳|
|4c34693609dd3064|Code.gs:4372,4383|通知 reminderMessage_|未採点|—|—|—|—|未|未|未翻訳|
|c17301cec686ca48|Code.gs:4372,4384|通知 reminderMessage_|送信待ち|—|—|—|—|未|未|未翻訳|
|65128da0d31b503f|Code.gs:4373,4375|通知 reminderMessage_|件|count|—|—|—|未|未|未翻訳|
|3d2660a4e1ee0fb3|Code.gs:4380|通知 reminderMessage_|回答クラス|—|—|—|—|未|未|未翻訳|
|b4fb2b9667426eaf|Code.gs:4383|通知 reminderMessage_|採点する|—|—|—|—|未|未|未翻訳|
|852f357e0b58e428|Code.gs:4384|通知 reminderMessage_|次回の自動返却を待つ（操作不要）|—|—|—|—|未|未|未翻訳|
|cb765ac4f5996809|Code.gs:4384|通知 reminderMessage_|利用制限の解除後に再実行|—|—|—|—|未|未|未翻訳|
|5f1d8d7267913550|Code.gs:4384,4387|通知 reminderMessage_|自動実行の設定を確認|—|—|—|—|未|未|未翻訳|
|b0dce3478337336e|Code.gs:4387|通知 reminderMessage_|次回の自動照合を待つ（操作不要）|—|—|—|—|未|未|未翻訳|
|e65c0b386a1f5f5d|Code.gs:4392|通知 reminderMessage_|前回の自動返却停止時|remainingDeliveryText_|—|—|—|未|未|未翻訳|
|302c688c21597909|Code.gs:4393|通知 reminderMessage_|資料の予約確認|—|—|—|—|未|未|未翻訳|
|039a838a3c944469|Code.gs:4393|通知 reminderMessage_|管理で再確認の予定と通信状況を確認|—|—|—|—|未|未|未翻訳|
|0cfe8834e07d2967|Code.gs:4394|通知 reminderMessage_|元回答のない問題|—|—|—|—|未|未|未翻訳|
|763717b9343cd28e|Code.gs:4394|通知 reminderMessage_|管理で送信記録を確認|—|—|—|—|未|未|未翻訳|
|353cc4bdca472fd1|Code.gs:4397|通知 reminderMessage_|自動実行の問題|—|—|—|—|未|未|未翻訳|
|6e2e76d65dbae1b4|Code.gs:4397|通知 reminderMessage_|管理で直近の実行結果と停止理由を確認|—|—|—|—|未|未|未翻訳|
|c66fee270fc25c94|Code.gs:4399|通知 reminderMessage_|運用の確認が必要です|—|—|—|—|未|未|未翻訳|
|a6639969d9ab0f11|Code.gs:4424|エラー returnOverview_|採点済み判定列を確認してください。|—|—|—|—|未|未|未翻訳|
|91f287fbc608bff8|Code.gs:4490|文字列 clearEvaluationData|「評価データ」シートが存在しません。|—|—|—|—|未|未|未翻訳|
|60b62551e03d769b|Code.gs:4497|文字列 clearEvaluationData|「評価データ」にはクリアする行がありません。|—|—|—|—|未|未|未翻訳|
|ece86e40f0443967|Code.gs:4503,4554,4577|エラー clearEvaluationData|確認|—|—|—|—|未|未|未翻訳|
|01ad9f643d8a5123|Code.gs:4504|文字列 clearEvaluationData|「評価データ」シートの 2 行目以降をすべて削除します。\nこの操作は取り消しできません。\n実行しますか？|—|—|—|—|未|未|未翻訳|
|d531a4aa424d4c12|Code.gs:4515|文字列 clearEvaluationData|「評価データ」シートをクリアしました。|—|—|—|—|未|未|未翻訳|
|ae90524a6ca628cc|Code.gs:4522|エラー clearResolvedSendRows_|送信シートの|—|—|—|—|未|未|未翻訳|
|afd30c3edfd2e43a|Code.gs:4522|文字列 clearResolvedSendRows_|行目などに未解決の返却があります。管理画面で投稿と記録を確認し、解消してからクリアしてください。|—|—|—|—|未|未|未翻訳|
|a7d609d4ad555146|Code.gs:4541|文字列 clearSendSheet|「送信シート」が存在しません。|—|—|—|—|未|未|未翻訳|
|455e90bb10ae4f67|Code.gs:4548|文字列 clearSendSheet|「送信シート」にはクリアする行がありません。|—|—|—|—|未|未|未翻訳|
|258980b9f1e3576d|Code.gs:4555|文字列 clearSendSheet|「送信シート」の 2 行目以降をすべて削除します。\nこの操作は取り消せません。\nよろしいですか？|—|—|—|—|未|未|未翻訳|
|46e6026600c4e914|Code.gs:4564|文字列 clearSendSheet|「送信シート」をクリアしました。|—|—|—|—|未|未|未翻訳|
|6ddfd46b1ede8bcf|Code.gs:4571|文字列 clearErrorLog|「エラー」シートは存在しません。|—|—|—|—|未|未|未翻訳|
|73286d5600a73b49|Code.gs:4578|文字列 clearErrorLog|「エラー」シートを削除します。\nこの操作は取り消せません。\n実行しますか？|—|—|—|—|未|未|未翻訳|
|498b01083c13b9e3|Code.gs:4587|文字列 clearErrorLog|「エラー」シートを削除しました。|—|—|—|—|未|未|未翻訳|
|5156fd9729f30a76|Code.gs:4676|エラー scoringLegacyColA1ToIndex_|列記号が空です|—|—|—|—|未|未|未翻訳|
|7a87a6e1ddd8ba2f|Code.gs:4680|エラー scoringLegacyColA1ToIndex_|不正な列記号:|col|—|—|—|未|未|未翻訳|
|c08617d33a993af8|Code.gs:4689|エラー scoringLegacyIndexToColA1_|列番号が不正です:|index|—|—|—|未|未|未翻訳|
|120f94c2a2275ae7|Code.gs:4880|エラー scoringLegacyAssertUniqueScoreCols_|採点値入力列が重複しています:|join|—|—|—|未|未|未翻訳|
|844624171f99c6eb|Code.gs:4898|エラー scoringLegacyAssertNoDeprecatedKeys_|旧設定キーが検出されました。再設定が必要です。検出されたキー:|join|—|—|—|未|未|未翻訳|
|543d7ba80987ea1b|Code.gs:4936|エラー scoringLegacyApiGetConfig_|保存済みの採点設定を読み取れません。設定JSONを確認・復元してください。|—|—|—|—|未|未|未翻訳|
|d4318937a01cc63b|Code.gs:4942|エラー scoringLegacyApiSetConfig_|config が空です|—|—|—|—|未|未|未翻訳|
|4e52d556039d3f4f|Code.gs:5359|エラー scoringLegacyNormalizeRowPayload_|row payload が空です|—|—|—|—|未|未|未翻訳|
|824780fddb2d323f|Code.gs:5362|エラー scoringLegacyNormalizeRowPayload_|rowNumber が不正です:|rowNumber|—|—|—|未|未|未翻訳|
|70fcf1ace7f170d2|Code.gs:5367|エラー scoringLegacyNormalizeRowPayload_|scores の配列長が SCORE_COLS と一致しません|—|—|—|—|未|未|未翻訳|
|efee15cf26b9729a|Code.gs:5440,5446,5452,5458,5461,5465,5474|エラー scoringLegacyEnsureString_|インポートデータが不正です:|key|—|—|—|未|未|未翻訳|
|451c45e557c72fdc|Code.gs:5440|文字列 scoringLegacyEnsureString_|は文字列で指定してください|key|—|—|—|未|未|未翻訳|
|ecd2c7032e914935|Code.gs:5446|文字列 scoringLegacyEnsureBool_|は true/false で指定してください|key|—|—|—|未|未|未翻訳|
|c0605cc3c57ee636|Code.gs:5452|文字列 scoringLegacyEnsureNumberMin_|は|key, minValue|—|—|—|未|未|未翻訳|
|161f3381a98ef6dd|Code.gs:5452|文字列 scoringLegacyEnsureNumberMin_|以上の数値で指定してください|minValue|—|—|—|未|未|未翻訳|
|5c1739742d96a347|Code.gs:5458|文字列 scoringLegacyEnsureStringArray_|は配列で指定してください|key|—|—|—|未|未|未翻訳|
|dd0cbce1d8f52c93|Code.gs:5461|文字列 scoringLegacyEnsureStringArray_|は長さ|key, len|—|—|—|未|未|未翻訳|
|ec95c9fc3b6f24d6|Code.gs:5461|文字列 scoringLegacyEnsureStringArray_|で指定してください|len|—|—|—|未|未|未翻訳|
|f3e8949b07844278|Code.gs:5465|文字列 scoringLegacyEnsureStringArray_|] は文字列で指定してください|i|—|—|—|未|未|未翻訳|
|c40a40ba4d7e5847|Code.gs:5474|文字列 scoringLegacyEnsureColArray_|] は列記号（A, AA など）で指定してください|i|—|—|—|未|未|未翻訳|
|3e7d350c081afdd3|Code.gs:5481|エラー scoringLegacyValidateMergeRulesStrict_|インポートデータが不正です: mergeRules はオブジェクトで指定してください|—|—|—|—|未|未|未翻訳|
|dddacf4e1c46049b|Code.gs:5486|エラー scoringLegacyValidateMergeRulesStrict_|インポートデータが不正です: mergeRules のキーは列記号で指定してください|—|—|—|—|未|未|未翻訳|
|c06ad9372d62d2e8|Code.gs:5489|動的HTML scoringLegacyValidateMergeRulesStrict_|インポートデータが不正です: mergeRules[|col|—|—|—|未|未|未翻訳|
|93fa3bf811ab4dec|Code.gs:5489|文字列 scoringLegacyValidateMergeRulesStrict_|"] は空でない文字列で指定してください|col|—|—|—|未|未|未翻訳|
|d2e0485e45fa4726|Code.gs:5496|エラー scoringLegacyValidateRuleOutputSlotsStrict_|インポートデータが不正です: ruleOutputSlots は配列で指定してください|—|—|—|—|未|未|未翻訳|
|3a92017a4a4da937|Code.gs:5499|エラー scoringLegacyValidateRuleOutputSlotsStrict_|インポートデータが不正です: ruleOutputSlots は最大3件です|—|—|—|—|未|未|未翻訳|
|ef6b5036467bd75c|Code.gs:5504,5509,5517|エラー scoringLegacyValidateRuleOutputSlotsStrict_|インポートデータが不正です: ruleOutputSlots[|i|—|—|—|未|未|未翻訳|
|2ded30f36ac5efc1|Code.gs:5504|文字列 scoringLegacyValidateRuleOutputSlotsStrict_|] はオブジェクトで指定してください|i|—|—|—|未|未|未翻訳|
|491d0c4006be0b61|Code.gs:5509,5529,5551|文字列 scoringLegacyValidateRuleOutputSlotsStrict_|は許可されていません|key|—|—|—|未|未|未翻訳|
|0387dfdaae6c6c1f|Code.gs:5517|文字列 scoringLegacyValidateRuleOutputSlotsStrict_|].col は列記号（A, AA など）で指定してください|i|—|—|—|未|未|未翻訳|
|f61d476579e85d5a|Code.gs:5524|エラー scoringLegacyValidateCommentTemplateStrict_|インポートデータが不正です: commentTemplate はオブジェクトで指定してください|—|—|—|—|未|未|未翻訳|
|711fdc4bae6251f7|Code.gs:5529|エラー scoringLegacyValidateCommentTemplateStrict_|インポートデータが不正です: commentTemplate.|key|—|—|—|未|未|未翻訳|
|414c0becac261096|Code.gs:5539|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config はオブジェクトで指定してください|—|—|—|—|未|未|未翻訳|
|d57a88ee3d3d72ac|Code.gs:5551|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config.|key|—|—|—|未|未|未翻訳|
|8ab2c8eee52209f9|Code.gs:5556|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config.|req|—|—|—|未|未|未翻訳|
|3e819c973f9f4b6a|Code.gs:5556|文字列 scoringLegacyValidateImportedConfigStrict_|がありません|req|—|—|—|未|未|未翻訳|
|b2beb8d6c6a84ae5|Code.gs:5574|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config.colChecks は長さ5の配列で指定してください|—|—|—|—|未|未|未翻訳|
|3ea53c07375707b4|Code.gs:5584|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config.nameCol は列記号（A, AA など）で指定してください|—|—|—|—|未|未|未翻訳|
|172861645d93e8d8|Code.gs:5587|エラー scoringLegacyValidateImportedConfigStrict_|インポートデータが不正です: config.commentCol は列記号（A, AA など）で指定してください|—|—|—|—|未|未|未翻訳|
|4778b9b9f159ab18|Code.gs:5618|エラー scoringParseImportedConfig_|インポートデータが不正です|—|—|—|—|未|未|未翻訳|
|9e482dfc3b6040fc|Code.gs:5624|エラー scoringParseImportedConfig_|インポートデータが不正です: meta はオブジェクトで指定してください|—|—|—|—|未|未|未翻訳|
|dcdfb63a26575b2f|Code.gs:5629|エラー scoringParseImportedConfig_|インポートデータが不正です: top-level の|topKey|—|—|—|未|未|未翻訳|
|5201e255506bf71c|Code.gs:5629|文字列 scoringParseImportedConfig_|は許可されていません|topKey|—|—|—|未|未|未翻訳|
|76f4b47d8169fc4b|Code.gs:5638|エラー scoringParseImportedConfig_|config が見つかりません|—|—|—|—|未|未|未翻訳|
|8fd946151867e3b8|Code.gs:5642|エラー scoringParseImportedConfig_|採点設定はUTF-8で8,000バイト以内にしてください。|—|—|—|—|未|未|未翻訳|
|b778daf0fc67b21e|Code.gs:5654|エラー scoringLegacyApiRestoreLatestConfigBackup_|復元可能なバックアップがありません|—|—|—|—|未|未|未翻訳|
|bc5029e206af005b|Code.gs:5660|エラー scoringLegacyApiRestoreLatestConfigBackup_|バックアップが破損しています|—|—|—|—|未|未|未翻訳|

## Administration.gs の移行候補（778件）

|ID|出典|利用場面|原文|変数|日本語修正|英語案|監査版|Neon|Opus|採否|
|---|---|---|---|---|---|---|---|---|---|---|
|7101a73c91e6c116|Administration.gs:3|画面|クラス一覧|—|—|—|—|未|未|未翻訳|
|1e0cdf67d9633af5|Administration.gs:3|画面|生徒一覧|—|—|—|—|未|未|未翻訳|
|eecc5ff2ea9085e7|Administration.gs:4|画面|対応表|—|—|—|—|未|未|未翻訳|
|9754e2099ae2c37e|Administration.gs:5|画面|評価データ|—|—|—|—|未|未|未翻訳|
|1ae5cb6f0263bf47|Administration.gs:5|画面|送信シート|—|—|—|—|未|未|未翻訳|
|edcd626fc8202b88|Administration.gs:5,3390|画面|エラー|—|—|—|—|未|未|未翻訳|
|d1fade7f40f90353|Administration.gs:10|文字列|システム管理|—|—|—|—|未|未|未翻訳|
|ae769bd287306959|Administration.gs:11|文字列|種別|—|—|—|—|未|未|未翻訳|
|f5919af3f5de229e|Administration.gs:11|文字列|内容(JSON)|—|—|—|—|未|未|未翻訳|
|f6aef0f09a9e16c9|Administration.gs:16|文字列 gradeDefault_|授業の日付を入力してください|—|—|—|—|未|未|未翻訳|
|fa53ceb3d97f4b69|Administration.gs:30|エラー gradeParseIcs_|ICSは2MB以内で指定してください。|—|—|—|—|未|未|未翻訳|
|49e0bc07a5beb886|Administration.gs:32|エラー gradeParseIcs_|iCalendar形式ではありません。|—|—|—|—|未|未|未翻訳|
|1486a5f0be2bde7c|Administration.gs:35,37|エラー gradeParseIcs_|ICSの予定が不正です。|—|—|—|—|未|未|未翻訳|
|ffcbe12e4e69bb92|Administration.gs:39|エラー gradeParseIcs_|授業名または開始日時のない予定です。|—|—|—|—|未|未|未翻訳|
|fbf2fd3c5f34dc8b|Administration.gs:41|エラー gradeParseIcs_|ICSの日時が不正です。|—|—|—|—|未|未|未翻訳|
|b949e2f5def1eef1|Administration.gs:54|エラー gradeParseIcs_|繰り返し予定には未対応です。各授業を個別予定として書き出してください。|—|—|—|—|未|未|未翻訳|
|28a8cb21a0187501|Administration.gs:55|エラー gradeParseIcs_|ICSのタイムゾーンに対応していません。日本時間またはUTCで書き出してください。|—|—|—|—|未|未|未翻訳|
|1bcbc702d95ce1ac|Administration.gs:58|エラー gradeParseIcs_|ICSの予定が閉じられていません。|—|—|—|—|未|未|未翻訳|
|75221b131a6dedec|Administration.gs:59|エラー gradeParseIcs_|ICSに同じIDの異なる予定があります。|—|—|—|—|未|未|未翻訳|
|c5f07127e3a1937e|Administration.gs:79|画面 gradeBuild_|対象クラスが見つかりません:|id|—|—|—|未|未|未翻訳|
|f49fd0d14873fba6|Administration.gs:82|画面 gradeBuild_|対応するICS授業がありません。対応を選び直すか「ICSを使わない」を選んでください。|—|—|—|—|未|未|未翻訳|
|fdbb1e9aadaa30ee|Administration.gs:84|画面 gradeBuild_|名簿に同じメールの生徒が重複しています:|email|—|—|—|未|未|未翻訳|
|e2fc3704d039b5e0|Administration.gs:95|画面 gradeBuild_|以前の個別補正後に回答が変更されました。この回答の補正を再確認してください。|—|—|—|—|未|未|未翻訳|
|e1195e5fd900f424|Administration.gs:99|画面 gradeBuild_|生徒一覧にない回答です。名簿を確認してください:|email|—|—|—|未|未|未翻訳|
|f31815e417588591|Administration.gs:106|文字列 gradeBuild_|授業日が不明です。|—|—|—|—|未|未|未翻訳|
|748ba20bfed56831|Administration.gs:106|文字列 gradeBuild_|授業日が提出日より後です。|—|—|—|—|未|未|未翻訳|
|df7e5f8d1a2bf8b1|Administration.gs:106|文字列 gradeBuild_|ICSにない授業日です。扱いを選んでください。|—|—|—|—|未|未|未翻訳|
|2d312a117c64b479|Administration.gs:112|文字列 gradeBuild_|日付不明|—|—|—|—|未|未|未翻訳|
|981959d3bb7167d3|Administration.gs:154|文字列 gradeBuild_|重複した回答の採否と授業回を選んでください。|—|—|—|—|未|未|未翻訳|
|eaee8a45fcc8fb7a|Administration.gs:154|文字列 gradeBuild_|この日は複数の授業があるため、回答を使う授業回を選んでください。|—|—|—|—|未|未|未翻訳|
|17063467e09d296c|Administration.gs:154|文字列 gradeBuild_|以前の採否を見直し、この回答を使うか確認してください。|—|—|—|—|未|未|未翻訳|
|f9e7fd241e6fa880|Administration.gs:164|文字列 gradeBuild_|は保存途中です。採点画面で再保存し、情報更新してください。|source|—|—|—|未|未|未翻訳|
|5f19c5fab8782d88|Administration.gs:178|文字列 gradeBuild_|回目）|—|—|—|—|未|未|未翻訳|
|cd08f3ad13b48139|Administration.gs:178|文字列 gradeBuild_|（予定外）|—|—|—|—|未|未|未翻訳|
|80c8b22c25d9d227|Administration.gs:182,335,1225,1228,3303,3467,3473,3568|文字列 gradeBuild_|名前|—|—|—|—|未|未|未翻訳|
|3c29bec2acbb18b5|Administration.gs:182|文字列 gradeBuild_|出席番号|—|—|—|—|未|未|未翻訳|
|dcf61ad60c92a65f|Administration.gs:182,335,1225,1228,3303,3308,3467,3470,3568|文字列 gradeBuild_|メールアドレス|—|—|—|—|未|未|未翻訳|
|31f562d26c548af8|Administration.gs:190|画面 gradeBuild_|先頭列「|header|—|—|—|未|未|未翻訳|
|7c000bca39cdc2d6|Administration.gs:190|文字列 gradeBuild_|」の値が回答ごとに異なります。出力値を選んでください。|header|—|—|—|未|未|未翻訳|
|45beb5463e6821c8|Administration.gs:196|画面 gradeBuild_|生徒一覧に対象クラスがありません。生徒一覧を取得してください。|—|—|—|—|未|未|未翻訳|
|ce5f595303cb1d9e|Administration.gs:209|文字列 gradeValidate_|成績出力の形式|—|—|—|—|未|未|未翻訳|
|cd4d6e52e269d648|Administration.gs:211|文字列 gradeValidate_|成績出力設定|—|—|—|—|未|未|未翻訳|
|b081d28515318406|Administration.gs:212|エラー gradeValidate_|対象クラス・並び順が不正です。|—|—|—|—|未|未|未翻訳|
|fe9fef7249b604d6|Administration.gs:213|エラー gradeValidate_|列または日付の形式が不正です。|—|—|—|—|未|未|未翻訳|
|1669912d2f76011c|Administration.gs:214|エラー gradeValidate_|期間の日付が不正です。|—|—|—|—|未|未|未翻訳|
|04c3096e5f7a1b9f|Administration.gs:215|エラー gradeValidate_|先頭列が不正です。|—|—|—|—|未|未|未翻訳|
|4009b00ffee8c7b2|Administration.gs:216|文字列 gradeValidate_|クラスの対応|—|—|—|—|未|未|未翻訳|
|4c2757af642bdff2|Administration.gs:217|エラー gradeValidate_|対応関係の形式が不正です。|—|—|—|—|未|未|未翻訳|
|bd64dc74abb59780|Administration.gs:218|エラー gradeValidate_|授業日一覧が不正です。|—|—|—|—|未|未|未翻訳|
|a1d98e7a769b4c60|Administration.gs:219|文字列 gradeValidate_|授業日|—|—|—|—|未|未|未翻訳|
|e906528d23c7b4d0|Administration.gs:219|エラー gradeValidate_|授業日の形式が不正です。|—|—|—|—|未|未|未翻訳|
|83c849772f06f310|Administration.gs:220|文字列 gradeValidate_|補正ルール|—|—|—|—|未|未|未翻訳|
|9f467c9ad6134ff2|Administration.gs:222|エラー gradeValidate_|授業回数が不正です。|—|—|—|—|未|未|未翻訳|
|c0acc2bfdde1d8bb|Administration.gs:223|文字列 gradeValidate_|授業回数|—|—|—|—|未|未|未翻訳|
|b6b0e7febbca7cbb|Administration.gs:223|エラー gradeValidate_|授業回数・日付が不正です。|—|—|—|—|未|未|未翻訳|
|6be8cd6e3f489f77|Administration.gs:224|エラー gradeValidate_|補正ルールが不正です。|—|—|—|—|未|未|未翻訳|
|315090ae0ac0e7e7|Administration.gs:225|エラー gradeValidate_|個別回答の識別情報が不正です。|—|—|—|—|未|未|未翻訳|
|2c99fc8021a16a32|Administration.gs:226|エラー gradeValidate_|クラス日付補正の形式が不正です。|—|—|—|—|未|未|未翻訳|
|977312ba9c55724e|Administration.gs:228|文字列 gradeValidate_|日付補正|—|—|—|—|未|未|未翻訳|
|5a696bbac2032b37|Administration.gs:229|エラー gradeValidate_|補正先の日付が不正です。|—|—|—|—|未|未|未翻訳|
|95ac0dc5195148cf|Administration.gs:230|エラー gradeValidate_|回答の形式が不正です。|—|—|—|—|未|未|未翻訳|
|c8eff422d72e862f|Administration.gs:231|エラー gradeValidate_|補正元が不正です。|—|—|—|—|未|未|未翻訳|
|f6f5506fe3f67308|Administration.gs:233|文字列 gradeValidate_|重複判断|—|—|—|—|未|未|未翻訳|
|66b4f9bbbdc73a78|Administration.gs:233|エラー gradeValidate_|重複判断が不正です。|—|—|—|—|未|未|未翻訳|
|938d9253642bca73|Administration.gs:233|文字列 gradeValidate_|授業割り当て|—|—|—|—|未|未|未翻訳|
|621690b0e5fdaee4|Administration.gs:233|エラー gradeValidate_|授業割り当てが不正です。|—|—|—|—|未|未|未翻訳|
|e93fa4afbe6dcd96|Administration.gs:234|文字列 gradeValidate_|先頭列の判断|—|—|—|—|未|未|未翻訳|
|c451490b425d6130|Administration.gs:234|エラー gradeValidate_|先頭列の判断が不正です。|—|—|—|—|未|未|未翻訳|
|d8154f4782350408|Administration.gs:235|エラー gradeValidate_|補正ルールの対象が重複しています。|—|—|—|—|未|未|未翻訳|
|ac0192a0e28d209a|Administration.gs:236|エラー gradeValidate_|成績出力設定が大きすぎます。期間別のプリセットに分けてください。|—|—|—|—|未|未|未翻訳|
|dd449e03d9f3fa9b|Administration.gs:246|エラー gradeReadStore_|成績出力の管理行が不正です。|—|—|—|—|未|未|未翻訳|
|3b43455c3a0add1c|Administration.gs:250|エラー gradeReadStore_|成績出力の保存内容が不完全です。JSONから復元してください。|—|—|—|—|未|未|未翻訳|
|0cd570eca20c60b1|Administration.gs:252|エラー gradeReadStore_|成績出力の保存内容が一致しません。|—|—|—|—|未|未|未翻訳|
|9f049e3f0aba75d2|Administration.gs:258|エラー gradeWriteStore_|成績出力設定が別の画面で変更されました。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|fab3604ddd698d3f|Administration.gs:259|エラー gradeWriteStore_|保存量が上限を超えました。不要なプリセットをJSONに退避して削除してください。|—|—|—|—|未|未|未翻訳|
|ed7118a8de0957e9|Administration.gs:282|エラー gradeWriteStore_|管理記録が移動または変更されました。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|b8e88172458b7c4e|Administration.gs:286|エラー gradeWriteStore_|管理記録の行数が変更されました。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|e29075fbdc915488|Administration.gs:293|エラー gradeWriteStore_|成績出力設定の保存を確認できません。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|5494b232434c90d4|Administration.gs:335,1225,1227,3299,3303,3309,3467,3474,3578|文字列 gradeReadData_|コースID|—|—|—|—|未|未|未翻訳|
|f31ca211bc2ba394|Administration.gs:335|エラー gradeReadData_|生徒一覧に必要な列がありません:|k|—|—|—|未|未|未翻訳|
|b8c75e77d72993ad|Administration.gs:364|文字列 gradeReadData_|のクラス対応を設定の「対応表」で指定してください。|label|—|—|—|未|未|未翻訳|
|6c2da6ec49e25234|Administration.gs:365|文字列 gradeReadData_|のクラスが生徒一覧にありません。|label|—|—|—|未|未|未翻訳|
|af2f1a0143fdf889|Administration.gs:370|文字列 gradeReadData_|に選択した列がないか、列名が重複しています。|label|—|—|—|未|未|未翻訳|
|49ec2fa39084d73c|Administration.gs:372,1846,1970|文字列 gradeReadData_|タイムスタンプ|—|—|—|—|未|未|未翻訳|
|1acdddad917f0c51|Administration.gs:389|文字列 gradeReadData_|行|—|—|—|—|未|未|未翻訳|
|a49620e9d97cf8cb|Administration.gs:407|エラー gradeSave|補正する対象クラスを確認してください。|—|—|—|—|未|未|未翻訳|
|44e9d13315f5b9de|Administration.gs:418|エラー gradeSave|設定が変更されました。読み込み直してください。|—|—|—|—|未|未|未翻訳|
|e773eb7e33ab68a7|Administration.gs:423|エラー gradeSave|プリセット名は1〜100文字で入力してください。|—|—|—|—|未|未|未翻訳|
|64e8dadb7ab5e6fa|Administration.gs:429|エラー gradeSave|保存操作が不正です。|—|—|—|—|未|未|未翻訳|
|2987c105de6ddcb5|Administration.gs:444|エラー gradePreparePreview_|補正するクラスが生徒一覧にありません。|—|—|—|—|未|未|未翻訳|
|9f081bb757488d06|Administration.gs:477|エラー gradePreview|出力条件が変更されました。保存済みの設定を再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|587aa8a1d3376b8b|Administration.gs:480|エラー gradePreview|確認中に設定が変更されました。情報更新してください。|—|—|—|—|未|未|未翻訳|
|453ad1520a1580b5|Administration.gs:527|文字列 gradeMarkSheets_|の色付けを更新できませんでした。|label, message|—|—|—|未|未|未翻訳|
|39a837fa31cdced0|Administration.gs:537|エラー gradeCheckSheet_|成績出力の「出力前チェック」で情報更新してから再実行してください。|—|—|—|—|未|未|未翻訳|
|8502f4ced6a42504|Administration.gs:541|エラー gradeCheckSheet_|先に成績出力の対象と列を設定してください。|—|—|—|—|未|未|未翻訳|
|4d827b1cc1590939|Administration.gs:543|エラー gradeCheckSheet_|成績出力の回答シートを開いてください。|—|—|—|—|未|未|未翻訳|
|1eec924014db45ec|Administration.gs:546|エラー gradeCheckSheet_|この回答シートは成績出力の対象外です。|—|—|—|—|未|未|未翻訳|
|1602f96e27707bc8|Administration.gs:550|エラー gradeCheckSheet_|回答シートの列とクラスの対応を確認してください。|—|—|—|—|未|未|未翻訳|
|b0461b01ed6ed14d|Administration.gs:558|エラー gradeCheckSheet_|同日重複の回答行を選択してください。複数回の授業は出力前チェックで割り当ててください。|—|—|—|—|未|未|未翻訳|
|0194c70a4186fecf|Administration.gs:564|エラー gradeCheckSheet_|授業予定外の回答行を選択してください。|—|—|—|—|未|未|未翻訳|
|9c0572513ccfb324|Administration.gs:567|エラー gradeCheckSheet_|操作を確認してください。|—|—|—|—|未|未|未翻訳|
|feca17a8241459d2|Administration.gs:588|エラー gradeSheetMenu_|回答を1行選択してください。|—|—|—|—|未|未|未翻訳|
|da103a0a2d24844b|Administration.gs:590|文字列 gradeSheetMenu_|要確認|count|—|—|—|未|未|未翻訳|
|f0bd0bc09b61b2fe|Administration.gs:590|文字列 gradeSheetMenu_|件。色の付いた授業日を確認してください。|count|—|—|—|未|未|未翻訳|
|269bdad5b689f669|Administration.gs:590|文字列 gradeSheetMenu_|授業日の要確認 0件。|—|—|—|—|未|未|未翻訳|
|f5642449880a6e5e|Administration.gs:591|文字列 gradeSheetMenu_|｜ 成績出力|—|—|—|—|未|未|未翻訳|
|d7b86e96c865deb5|Administration.gs:592|文字列 gradeSheetMenu_|成績出力の確認ができませんでした|—|—|—|—|未|未|未翻訳|
|78fdab12bb0659cd|Administration.gs:601|エラー gradeResponseDetails|回答を指定してください。|—|—|—|—|未|未|未翻訳|
|814b93fef5053160|Administration.gs:603,605|エラー gradeResponseDetails|回答が変更されました。最新データで再確認してください。|—|—|—|—|未|未|未翻訳|
|cefa8c8bad9318e1|Administration.gs:609|文字列 gradeCsvName_|クラス|—|—|—|—|未|未|未翻訳|
|177259c1b482b2d3|Administration.gs:615|エラー gradeDownload|出力設定や採否が変更されました。出力前チェックで情報更新してください。|—|—|—|—|未|未|未翻訳|
|6cbc0aabf94a2256|Administration.gs:616|エラー gradeDownload|プレビュー後に回答・名簿・成績が変更されました。もう一度確認してください。|—|—|—|—|未|未|未翻訳|
|b8e143aaadbb79e0|Administration.gs:620|エラー gradeDownload|未解決の確認事項があります。先に確認してください。|—|—|—|—|未|未|未翻訳|
|fb3aa94b045ec7ad|Administration.gs:622|文字列 gradeDownload|成績出力.zip|—|—|—|—|未|未|未翻訳|
|f392604455413695|Administration.gs:630|エラー gradeExportConfiguration_|JSONが1MiBを超えました。プリセットを分けてください。|—|—|—|—|未|未|未翻訳|
|4ccb779583f6f156|Administration.gs:634|エラー gradeParseConfiguration_|成績出力JSONは1MiB以内で指定してください。|—|—|—|—|未|未|未翻訳|
|b693e86f52f509db|Administration.gs:635|文字列 gradeParseConfiguration_|成績出力JSON|—|—|—|—|未|未|未翻訳|
|6deefb355267817e|Administration.gs:636|エラー gradeParseConfiguration_|成績出力JSONの種類または版が不正です。|—|—|—|—|未|未|未翻訳|
|887a59da7f2153cb|Administration.gs:643|文字列 gradeMergeRules_|授業日:|id|—|—|—|未|未|未翻訳|
|e33a201e4d87c2d0|Administration.gs:643|画面 gradeMergeRules_|授業日|title|—|—|—|未|未|未翻訳|
|e865c15548c454a3|Administration.gs:649|文字列 gradeInspectConfiguration_|成績出力の新しいプリセットとして追加し、作業下書きに読み込みます。|—|—|—|—|未|未|未翻訳|
|b0208575f446d911|Administration.gs:649|文字列 gradeInspectConfiguration_|出力列・並び順・クラス対応を置き換えます。補正ルールは保持します。|—|—|—|—|未|未|未翻訳|
|7f33be35ce542560|Administration.gs:649|文字列 gradeInspectConfiguration_|授業日と補正ルールを追加・統合します。競合する対象は選択してください。|—|—|—|—|未|未|未翻訳|
|f0a5743e1c939884|Administration.gs:649|文字列 gradeInspectConfiguration_|名簿・回答・採点結果は含みません。クラス・列の対応を確認してから出力してください。|—|—|—|—|未|未|未翻訳|
|0b7ad86396e3c49c|Administration.gs:653|エラー gradeApplyConfiguration_|確認後に成績出力設定が変更されました。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|4ba884b83ba5b105|Administration.gs:654|文字列 gradeApplyConfiguration_|読み込み|new|—|—|—|未|未|未翻訳|
|ca6e79224091c081|Administration.gs:656|エラー gradeApplyConfiguration_|競合する補正ルールの扱いを選んでください。|—|—|—|—|未|未|未翻訳|
|9e2ee7982df1c201|Administration.gs:657|画面 gradeApplyConfiguration_|成績出力設定を読み込みました。成績出力タブで対応を確認してください。|—|—|—|—|未|未|未翻訳|
|eabb3b0cf00ed602|Administration.gs:683|エラー normalizeTemplateFormUrl_|ひな形フォームのURLが不正です。|—|—|—|—|未|未|未翻訳|
|e35281d64cc4d0da|Administration.gs:685|エラー normalizeTemplateFormUrl_|ひな形フォームの編集URLを指定してください。|—|—|—|—|未|未|未翻訳|
|bc5f21e2e7418f19|Administration.gs:704|文字列 managedSheet_|フォーム管理|—|—|—|—|未|未|未翻訳|
|9d2f01745bfdf4cb|Administration.gs:705|エラー managedSheet_|システム管理とフォーム管理が両方あります。自動統合はできません。内容を確認してください。|—|—|—|—|未|未|未翻訳|
|671b541bcb243aad|Administration.gs:707|エラー managedSheet_|フォーム管理シートの構成が異なります。|—|—|—|—|未|未|未翻訳|
|fe3fdb7918a0bd08|Administration.gs:717|エラー managedSheet_|システム管理シートの構成が異なります。既存データは変更していません。|—|—|—|—|未|未|未翻訳|
|70fb33a8df4a320b|Administration.gs:732,748|エラー getManagedRecords_|システム管理の記録形式・IDが不正です。|—|—|—|—|未|未|未翻訳|
|64dfd905f29d7045|Administration.gs:746|エラー getManagedRecords_|システム管理の記録を読み取れません。|—|—|—|—|未|未|未翻訳|
|f2bad1dfe7ef1a13|Administration.gs:752|文字列 getManagedRecords_|資料が削除されたため予約確認を停止しました。|—|—|—|—|未|未|未翻訳|
|4078afb40585b6c7|Administration.gs:753|文字列 getManagedRecords_|資料の予約が解除されたため予約確認を停止しました。|—|—|—|—|未|未|未翻訳|
|fe890841a4c22659|Administration.gs:764|エラー assertManagedOwner_|別の運用の記録です。複製元のフォーム・投稿は操作できません。|—|—|—|—|未|未|未翻訳|
|256e0ce713a1c76c|Administration.gs:770,1655,2688|エラー loadManagedRecord_|管理対象の記録がありません。|—|—|—|—|未|未|未翻訳|
|14babedec5524d2e|Administration.gs:772,2689|エラー loadManagedRecord_|記録が更新されました。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|2a07e091c944f5c2|Administration.gs:785|エラー saveManagedRecord_|管理情報が大きすぎます。説明文・対象を短くしてください。|—|—|—|—|未|未|未翻訳|
|3389429ab66f7e85|Administration.gs:792|エラー saveManagedRecord_|システム管理の記録位置が変更されました。|—|—|—|—|未|未|未翻訳|
|6acfe897930433c2|Administration.gs:804|エラー createTemplateForm|ひな形作成の識別情報が不正です。画面を開き直してください。|—|—|—|—|未|未|未翻訳|
|71c6cd5976d6dd7b|Administration.gs:820|エラー createTemplateForm|ひな形の作成結果を確認できません。二重作成を防ぐため停止しました。マイドライブの「turret ひな形」を確認し、作成済みなら編集URLを入力してください。|—|—|—|—|未|未|未翻訳|
|b7d590bf7dc4a5ae|Administration.gs:823|エラー createTemplateForm|turretスプレッドシートの保存先フォルダを取得できません。Driveの配置とアクセス権を確認してください。|—|—|—|—|未|未|未翻訳|
|c484e9b6632af76d|Administration.gs:832|エラー createTemplateForm|ひな形は作成済みですが履歴を保存できませんでした。次の編集URLを入力してください：|editUrl|—|—|—|未|未|未翻訳|
|7190dc93ac02c696|Administration.gs:852|エラー initializeTemplateForm_|ひな形の設問が変更されています。編集画面で授業日の項目を確認してください。|—|—|—|—|未|未|未翻訳|
|1be13c45d5f0425e|Administration.gs:862|エラー initializeTemplateForm_|ひな形は作成済みですが初期設定が完了していません。同じ画面から再試行してください。編集URL：https://docs.google.com/forms/d/|formId|—|—|—|未|未|未翻訳|
|1749a33e2ce04447|Administration.gs:880|エラー placeTemplateForm_|ひな形は作成済みですが、同じフォルダへの配置完了を確認できません。フォルダのアクセス権を確認し、同じ画面で再試行してください。編集URL：|editUrl|—|—|—|未|未|未翻訳|
|1fb52b223bc995b2|Administration.gs:887|エラー getReturnCourseLink|対象クラスを確認してください。|—|—|—|—|未|未|未翻訳|
|b480ab12d0dbfb83|Administration.gs:907|エラー formConsoleDataUnlocked_|履歴のページ番号が不正です。|—|—|—|—|未|未|未翻訳|
|b499522c119d6a9b|Administration.gs:937|エラー getManagedPublicationStatus|確認する資料の指定が不正です。|—|—|—|—|未|未|未翻訳|
|145c4a097ea463ac|Administration.gs:952|画面 getFormSetupProgress_|フォームを準備|—|—|—|—|未|未|未翻訳|
|5b4e58b72f0a23fc|Administration.gs:953|画面 getFormSetupProgress_|資料を投稿|—|—|—|—|未|未|未翻訳|
|86bc5fd693db376e|Administration.gs:955|文字列 getFormSetupProgress_|既存の回答先を登録済み|—|—|—|—|未|未|未翻訳|
|5e2e7aac70fb6151|Administration.gs:955|文字列 getFormSetupProgress_|ひな形から作成、または既存のフォームを登録します|—|—|—|—|未|未|未翻訳|
|46734afb0066fda8|Administration.gs:956|文字列 getFormSetupProgress_|既存フォームの共有はClassroom側で確認してください|—|—|—|—|未|未|未翻訳|
|3cbfe71155bb9512|Administration.gs:956|文字列 getFormSetupProgress_|フォームの準備後に投稿します|—|—|—|—|未|未|未翻訳|
|5c838567fa36433c|Administration.gs:958|文字列 getFormSetupProgress_|件のフォームが更新途中です|updating|—|—|—|未|未|未翻訳|
|1be1e1b3b488f2a6|Administration.gs:958|文字列 getFormSetupProgress_|一覧の更新再開ボタンでフォーム・設定の更新を完了してください|—|—|—|—|未|未|未翻訳|
|51001ed7fa47f5ea|Administration.gs:963|文字列 getFormSetupProgress_|件のフォームが準備途中です|unfinished|—|—|—|未|未|未翻訳|
|c6453ccc074414cc|Administration.gs:963|文字列 getFormSetupProgress_|フォームと回答先を準備済み|—|—|—|—|未|未|未翻訳|
|874f56bd48601004|Administration.gs:963|文字列 getFormSetupProgress_|回答先の登録を確認してください|—|—|—|—|未|未|未翻訳|
|033533deb17fff21|Administration.gs:964|文字列 getFormSetupProgress_|件の資料を投稿済み|length|—|—|—|未|未|未翻訳|
|ff62a9a6b1adeeca|Administration.gs:964|文字列 getFormSetupProgress_|件を予約済み|scheduled|—|—|—|未|未|未翻訳|
|506b1e73ee97e8f1|Administration.gs:964|文字列 getFormSetupProgress_|・結果の照合が必要です|—|—|—|—|未|未|未翻訳|
|6505a4b74ebc56ab|Administration.gs:971|エラー managedId_|フォーム・フォルダのURLまたはIDを確認してください。|—|—|—|—|未|未|未翻訳|
|03f994d2726f524c|Administration.gs:976|エラー normalizeFormSetup_|作成設定がありません。|—|—|—|—|未|未|未翻訳|
|4f433cce21dd40fe|Administration.gs:978|エラー normalizeFormSetup_|ひな形の設定画面でメールアドレスの収集が「確認済み」であることを確認し、確認欄にチェックしてください。|—|—|—|—|未|未|未翻訳|
|e214f5fafd234ad1|Administration.gs:988|エラー normalizeFormSetup_|入力を確認してください:|key|—|—|—|未|未|未翻訳|
|2c1594413db113b2|Administration.gs:990,1570|エラー normalizeFormSetup_|フォーム名に {class_label} を含めてください。|class_label|—|—|—|未|未|未翻訳|
|acd03ec2a104be15|Administration.gs:994|エラー normalizeFormSetup_|列名が重複しています。|—|—|—|—|未|未|未翻訳|
|b46f646ef66c441c|Administration.gs:997|エラー normalizeFormSetup_|学校ドメインまたは回答を許可するメールを入力してください。|—|—|—|—|未|未|未翻訳|
|c5b3ccdacc0adf41|Administration.gs:999|エラー normalizeFormSetup_|回答者の指定が不正です。個人アカウントはメールで指定してください。|—|—|—|—|未|未|未翻訳|
|f3b2f3193946bf36|Administration.gs:1007|エラー normalizeManagedChoices_|入力用プルダウンの選択肢は文字列または配列で指定してください。|—|—|—|—|未|未|未翻訳|
|555522ac3beed05e|Administration.gs:1009|エラー normalizeManagedChoices_|選択肢は文字列で入力してください。|—|—|—|—|未|未|未翻訳|
|b05111251a17d73d|Administration.gs:1011|エラー normalizeManagedChoices_|選択肢は30個以内・各150文字以内にしてください。|—|—|—|—|未|未|未翻訳|
|23755a06cb7438a3|Administration.gs:1018|エラー publicationJob_|記録の版を確認できません。|—|—|—|—|未|未|未翻訳|
|6b459af91a2bdc13|Administration.gs:1022|エラー publicationJob_|新規投稿できません。投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|d5045d95c66c38da|Administration.gs:1025|エラー publicationJob_|日時の項目が不正です。|—|—|—|—|未|未|未翻訳|
|5a3736f12c7c271c|Administration.gs:1028|エラー publicationJob_|公開済みの日時変更はできません。予約取消は個別操作で実行してください。|—|—|—|—|未|未|未翻訳|
|c44722b1f46ae303|Administration.gs:1050|エラー publicationBatch_|対象クラスの件数・重複を確認してください。|—|—|—|—|未|未|未翻訳|
|415bd0bc686ca1a1|Administration.gs:1082|エラー runPublicationEdits|確認内容が変わりました。再確認してください。|—|—|—|—|未|未|未翻訳|
|e69927183c9f5031|Administration.gs:1083|エラー runPublicationEdits|フォームのメール収集が「確認済み」であることを確認してください。|—|—|—|—|未|未|未翻訳|
|ffefc2d1cdbf48a0|Administration.gs:1101|エラー normalizeManagedColumns_|追加列は50列以内の配列で指定してください。|—|—|—|—|未|未|未翻訳|
|1b098cbf9db0466d|Administration.gs:1103|エラー normalizeManagedColumns_|追加列の名前を1〜150文字で入力してください。|—|—|—|—|未|未|未翻訳|
|035e111f7d52f7b4|Administration.gs:1120|エラー managedSourceConfig_|既存の列設定と一致しません:|pair|—|—|—|未|未|未翻訳|
|780c33950afb63fe|Administration.gs:1120|文字列 managedSourceConfig_|。「列と項目」で確認してください。|—|—|—|—|未|未|未翻訳|
|87b4f15e7f4be9d5|Administration.gs:1209,1627,1759|エラー validateResponderAccess_|フォームのメール収集を有効にしてください。|—|—|—|—|未|未|未翻訳|
|1a78cd7e3912d989|Administration.gs:1214|エラー validateResponderAccess_|指定外または確認できない回答者権限があります。回答範囲を確認してください。|—|—|—|—|未|未|未翻訳|
|713f59fe2e2703fa|Administration.gs:1217|エラー validateResponderAccess_|対象クラスの生徒全員に回答権限がありません。生徒一覧と回答範囲を確認してください。|—|—|—|—|未|未|未翻訳|
|f817e6c67d6d7b12|Administration.gs:1225|エラー managedRoster_|生徒一覧を取得してください。|—|—|—|—|未|未|未翻訳|
|e98637a88050d211|Administration.gs:1227,3298,3474|文字列 managedRoster_|除外(1)|—|—|—|—|未|未|未翻訳|
|3c8e16a7607f1734|Administration.gs:1238,1981|エラー previewFormSetupUnlocked_|設定が更新されました。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|d58279e89a72fb73|Administration.gs:1243|エラー previewFormSetupUnlocked_|列の設定が途中です。列の設定を再開してください。|—|—|—|—|未|未|未翻訳|
|54373fc3bec92ec0|Administration.gs:1251|エラー previewFormSetupUnlocked_|ひな形を新しい公開方式のフォームへ更新してください。|—|—|—|—|未|未|未翻訳|
|e41c15fc4ac64d13|Administration.gs:1252|エラー previewFormSetupUnlocked_|ひな形のメール収集を有効にしてください。|—|—|—|—|未|未|未翻訳|
|17d151b2b241eb20|Administration.gs:1258|エラー previewFormSetupUnlocked_|回答タブ名が重複または不正です:|sheetName|—|—|—|未|未|未翻訳|
|d8aec3344017359a|Administration.gs:1263|エラー previewFormSetupUnlocked_|回答タブ名が別の作成記録と重複しています:|sheetName|—|—|—|未|未|未翻訳|
|a83ac941ee26c62a|Administration.gs:1268|エラー previewFormSetupUnlocked_|回答タブ名が重複または作成記録と一致しません:|sheetName|—|—|—|未|未|未翻訳|
|9c29775c57c565e8|Administration.gs:1276|文字列 previewFormSetupUnlocked_|の作成・投稿結果を一覧から照合してください。|className|—|—|—|未|未|未翻訳|
|3e6b9f088266bcfd|Administration.gs:1281|文字列 previewFormSetupUnlocked_|の生徒一覧を取得してください。|className|—|—|—|未|未|未翻訳|
|0249b237dbbb8e76|Administration.gs:1284|文字列 previewFormSetupUnlocked_|の生徒を回答許可の範囲に含めてください。|className|—|—|—|未|未|未翻訳|
|7e23b1d6ce00fbaf|Administration.gs:1302|エラー beginFormSetup|プレビュー後に設定が更新されました。再確認してください。|—|—|—|—|未|未|未翻訳|
|56a633bfadc3f20b|Administration.gs:1310|エラー beginFormSetup|管理対象の記録がありません。作成内容を再確認してください。|—|—|—|—|未|未|未翻訳|
|922dfcb8206251f5|Administration.gs:1343|エラー managedAnswerSheet_|登録済み回答タブが見つかりません。|—|—|—|—|未|未|未翻訳|
|227b7bf123ef69d1|Administration.gs:1371|エラー prepareFormTarget|フォーム作成結果が未確認です。Driveを確認し、作成済みフォームIDを照合してください。|—|—|—|—|未|未|未翻訳|
|f01b38f98ed4b943|Administration.gs:1376|エラー prepareFormTarget|作成したフォームIDを確認できません。作成結果の照合が必要です。|—|—|—|—|未|未|未翻訳|
|ce584d60f61c257b|Administration.gs:1380|エラー prepareFormTarget|フォームの公開方式を確認してください。|—|—|—|—|未|未|未翻訳|
|856441b8c840057b|Administration.gs:1390|エラー prepareFormTarget|回答先が別のスプシです。フォームの設定を確認してください。|—|—|—|—|未|未|未翻訳|
|f06c5bb860044514|Administration.gs:1398|文字列 prepareFormTarget|回答タブの生成待ちです。「準備を続ける」で再確認してください。|—|—|—|—|未|未|未翻訳|
|f5ff76bb5d7a7a54|Administration.gs:1401|エラー prepareFormTarget|同名の回答タブがあります。|—|—|—|—|未|未|未翻訳|
|ed2ffc03a4801d08|Administration.gs:1404|エラー prepareFormTarget|回答タブにメール列「|emailHeader|—|—|—|未|未|未翻訳|
|ec9d75d061860fc5|Administration.gs:1404|文字列 prepareFormTarget|」がありません。列名を確認してください。|emailHeader|—|—|—|未|未|未翻訳|
|7faa9fea38b8fcf4|Administration.gs:1405|エラー prepareFormTarget|フォームの質問見出しが重複しています。|—|—|—|—|未|未|未翻訳|
|df0db2c1c85614f2|Administration.gs:1412|エラー prepareFormTarget|追加列と質問名が重複しています。|—|—|—|—|未|未|未翻訳|
|ec830c0f4ebf2cad|Administration.gs:1415|エラー prepareFormTarget|準備中にフォームの質問列が変更されました。回答タブを確認してください。|—|—|—|—|未|未|未翻訳|
|01180ad60529da70|Administration.gs:1418|エラー prepareFormTarget|追加列の配置が変わっています。|—|—|—|—|未|未|未翻訳|
|ecfdb34de92f2b92|Administration.gs:1444|エラー managedFormCopyMatches_|作成結果の検索が未完了、または複数のフォームが見つかりました。一意に確認できないため再作成しません。Driveを確認してから再度照合してください。|—|—|—|—|未|未|未翻訳|
|8ad987681db1ff3f|Administration.gs:1445|エラー managedFormCopyMatches_|保存済みのフォームIDがあります。再作成せず、Driveのフォームを確認してください。|—|—|—|—|未|未|未翻訳|
|3c734a405d1a19bd|Administration.gs:1452|エラー reconcileManagedForm|フォームの作成記録ではありません。|—|—|—|—|未|未|未翻訳|
|ba254be3a48be282|Administration.gs:1454|エラー reconcileManagedForm|先に作成結果を照合し、最新の状態で再作成を確認してください。|—|—|—|—|未|未|未翻訳|
|4dc68d846244136e|Administration.gs:1462|文字列 reconcileManagedForm|作成済みフォームが見つかりません。少し待って再度照合してください。保存先フォルダにもフォームがなく、前回の実行が終了している場合は「このフォームだけ再作成」を選んでください。|—|—|—|—|未|未|未翻訳|
|f9b4f05fd2bb316e|Administration.gs:1476|文字列 registerManagedSource_|turret作成|—|—|—|—|未|未|未翻訳|
|5aaf0bdfd741bc02|Administration.gs:1483,1565|エラー managedTopicName_|トピックの入力を確認してください。|—|—|—|—|未|未|未翻訳|
|9528be3ca0538f6f|Administration.gs:1485|エラー managedTopicName_|トピック名は100文字以内で指定してください。|—|—|—|—|未|未|未翻訳|
|4ca6ecdbbac45b8e|Administration.gs:1498|エラー managedMaterialTopics_|トピック一覧を確認できません。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|7c69594b17a5f5e0|Administration.gs:1500|エラー managedMaterialTopics_|トピック一覧の形式を確認できません。|—|—|—|—|未|未|未翻訳|
|a42604dbcff6b478|Administration.gs:1502|エラー managedMaterialTopics_|トピック名またはIDが重複しています。Classroomで一意にしてから再確認してください。|—|—|—|—|未|未|未翻訳|
|d574067d60ee2e2d|Administration.gs:1506|エラー managedMaterialTopics_|トピック一覧の続きが不正です。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|0344e25ef10cc635|Administration.gs:1516,1519|エラー getManagedMaterialTopics|先に対象クラスを選択してください。|—|—|—|—|未|未|未翻訳|
|b752147bb8a5cb95|Administration.gs:1543|エラー resolveManagedSettingsTopic_|トピックが更新されています。Classroomのトピックを確認してください。|—|—|—|—|未|未|未翻訳|
|54d5f9618908455f|Administration.gs:1548|エラー resolveManagedSettingsTopic_|選択したトピックが見つかりません。Classroomのトピックを確認してください。|—|—|—|—|未|未|未翻訳|
|ff0df1655f2196da|Administration.gs:1549|エラー resolveManagedSettingsTopic_|トピック作成の確認が必要です。|—|—|—|—|未|未|未翻訳|
|4dc6490415ee392c|Administration.gs:1550|エラー resolveManagedSettingsTopic_|トピックの作成結果が未確認です。Classroomで同名トピックを確認し、設定の更新を再開してください。自動では再作成しません。|—|—|—|—|未|未|未翻訳|
|c48348dcc0c15581|Administration.gs:1553|エラー resolveManagedSettingsTopic_|作成したトピックを確認できません。設定の更新を再開して結果を照合してください。|—|—|—|—|未|未|未翻訳|
|48be64d750dc486c|Administration.gs:1560|エラー managedSettingsPlan_|変更する設定がありません。|—|—|—|—|未|未|未翻訳|
|d497949b65b9d58b|Administration.gs:1562|エラー managedSettingsPlan_|変更できない設定が含まれています。|—|—|—|—|未|未|未翻訳|
|be964f38f2050029|Administration.gs:1563|エラー managedSettingsPlan_|トピックの変更指定を確認してください。|—|—|—|—|未|未|未翻訳|
|e260d1f0191dff8e|Administration.gs:1567,1567,1640,1640|文字列 managedSettingsPlan_|（空欄）|—|—|—|—|未|未|未翻訳|
|c2a890baeec9807c|Administration.gs:1569|エラー managedSettingsPlan_|入力を確認してください：|k|—|—|—|未|未|未翻訳|
|f1bb6482bf01ac81|Administration.gs:1575|文字列 managedSettingsPlan_|フォーム名|—|—|—|—|未|未|未翻訳|
|21c4d21ca4cd9124|Administration.gs:1575|文字列 managedSettingsPlan_|資料タイトル|—|—|—|—|未|未|未翻訳|
|21917938b4c0b5bc|Administration.gs:1575|文字列 managedSettingsPlan_|資料の本文|—|—|—|—|未|未|未翻訳|
|9bf205399c8c6509|Administration.gs:1575|文字列 managedSettingsPlan_|トピック|—|—|—|—|未|未|未翻訳|
|47fd2fff67d1dcd8|Administration.gs:1579|エラー managedSettingsPlan_|クラスの表記を確認してください。|—|—|—|—|未|未|未翻訳|
|e5c5f01326da12e7|Administration.gs:1581|文字列 managedSettingsPlan_|クラスの表記|—|—|—|—|未|未|未翻訳|
|10c86e8eae5df00d|Administration.gs:1587|エラー managedSettingsPlan_|展開後のタイトルを確認してください。|—|—|—|—|未|未|未翻訳|
|522df89bafcc8cff|Administration.gs:1591|エラー managedSettingsPlan_|回答者の指定が不正です。学校ドメインまたは個別メールを指定してください。|—|—|—|—|未|未|未翻訳|
|0346506b938d562f|Administration.gs:1592|文字列 managedSettingsPlan_|回答許可ドメイン|—|—|—|—|未|未|未翻訳|
|3b604621d619be3e|Administration.gs:1592|文字列 managedSettingsPlan_|回答許可メール|—|—|—|—|未|未|未翻訳|
|ad570077e6455a4a|Administration.gs:1607|エラー assertManagedSettingsEditable_|フォームの準備と投稿結果の照合を完了してください。|—|—|—|—|未|未|未翻訳|
|4f0ea8dab48ee9af|Administration.gs:1608|エラー assertManagedSettingsEditable_|更新が途中です。フォーム・列・設定の更新を再開して完了してください。|—|—|—|—|未|未|未翻訳|
|c1c8e85149e702b5|Administration.gs:1613|エラー managedSettingsAccess_|対象クラスの生徒全員を回答許可の範囲に含めてください。|—|—|—|—|未|未|未翻訳|
|1bd815fc4a85d36c|Administration.gs:1630|エラー managedSettingsSnapshot_|回答者権限を安全に変更できません。フォーム画面で権限を確認してください。|—|—|—|—|未|未|未翻訳|
|37201ef4f06e37dd|Administration.gs:1635,1770|エラー managedSettingsSnapshot_|資料の投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|00a3deacdf9bec37|Administration.gs:1640|文字列 managedSettingsSnapshot_|Classroom の資料タイトル|—|—|—|—|未|未|未翻訳|
|0b7ec073ee382137|Administration.gs:1640|文字列 managedSettingsSnapshot_|Classroom の資料本文|—|—|—|—|未|未|未翻訳|
|9939fcaabcbaeb86|Administration.gs:1645|文字列 managedSettingsSnapshot_|トピック：Classroom トピックID|topicId|—|—|—|未|未|未翻訳|
|3aab14fd2e7035f3|Administration.gs:1645|文字列 managedSettingsSnapshot_|→ （空欄）|topicId|—|—|—|未|未|未翻訳|
|5824f440038d7188|Administration.gs:1652|エラー previewManagedFormSettings|対象フォームを1〜100件選択してください。|—|—|—|—|未|未|未翻訳|
|7ba6ad7d32eee258|Administration.gs:1656|エラー previewManagedFormSettings|記録が更新されました。編集を開き直してください。|—|—|—|—|未|未|未翻訳|
|e08551745c9b5c2f|Administration.gs:1660,1694|エラー previewManagedFormSettings|共通文面は投稿設定の保存と同時に登録してください。|—|—|—|—|未|未|未翻訳|
|cc0e93025311e9c9|Administration.gs:1671|エラー assertManagedMaterialSettingsPatch_|投稿設定では投稿タイトル・投稿文・トピックだけを保存してください。|—|—|—|—|未|未|未翻訳|
|3b3ae256c49b0fd1|Administration.gs:1675|エラー runManagedMaterialSettingsBatch|一括登録の対象を1〜10件指定してください。|—|—|—|—|未|未|未翻訳|
|1153084a5031128f|Administration.gs:1678|エラー runManagedMaterialSettingsBatch|一括登録の対象または確認内容が不正です。|—|—|—|—|未|未|未翻訳|
|b9ce081548374e65|Administration.gs:1705|エラー runManagedFormSettings|確認後に設定・フォーム・資料・トピックが更新されました。再確認してください。|—|—|—|—|未|未|未翻訳|
|e416c2f962d5ed87|Administration.gs:1706|エラー runManagedFormSettings|不足するトピックを作成する確認が必要です。|—|—|—|—|未|未|未翻訳|
|23e726984cbd002e|Administration.gs:1751|エラー resumeManagedFormSettingsUnlocked_|更新途中に手動変更されています。元の値または確認した値へ戻してから設定の更新を再開してください。|—|—|—|—|未|未|未翻訳|
|3d11d2d43ea2167a|Administration.gs:1763|エラー resumeManagedFormSettingsUnlocked_|更新途中に回答者権限が変更されています。フォーム画面で確認してください。|—|—|—|—|未|未|未翻訳|
|9a72cf250b806a74|Administration.gs:1808|エラー assertNoPendingColumns_|列の設定が途中です。「列の設定」で再開してください。|—|—|—|—|未|未|未翻訳|
|c11e76c31b44525c|Administration.gs:1832|エラー saveCommonColumns_|設定が変更されました。再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|888c3e3f85899398|Administration.gs:1836|エラー saveCommonColumns_|turretで作成した回答タブがありません。手動接続の回答シートにはスプレッドシートで列を追加してください。|—|—|—|—|未|未|未翻訳|
|eccbf2fd2d6b369a|Administration.gs:1837|エラー saveCommonColumns_|回答列が変更されました。列名候補を再取得してください。|—|—|—|—|未|未|未翻訳|
|f4226d74cf5b780c|Administration.gs:1839|エラー saveCommonColumns_|新しい列名が不正です。|—|—|—|—|未|未|未翻訳|
|290e6a28f4a9f629|Administration.gs:1841|エラー saveCommonColumns_|回答シートの列名が重複しています。|—|—|—|—|未|未|未翻訳|
|cabadf94e137958c|Administration.gs:1842|エラー saveCommonColumns_|採点済み判定に使う列を取り込み項目にも登録してください。|—|—|—|—|未|未|未翻訳|
|e9f30570649a0171|Administration.gs:1843|エラー saveCommonColumns_|評価変換表を設定してください。|—|—|—|—|未|未|未翻訳|
|d6264f271c975d9d|Administration.gs:1845|エラー saveCommonColumns_|作成候補の列を登録してください：|h|—|—|—|未|未|未翻訳|
|91321a980140ab3e|Administration.gs:1847|エラー saveCommonColumns_|既存列・質問列・システム列と重複しています：|h|—|—|—|未|未|未翻訳|
|ca6e83ddfc202112|Administration.gs:1862|エラー resumeCommonColumns|列設定の記録が更新されました。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|4956e7c9cea095cf|Administration.gs:1872|エラー finishCommonColumns_|列設定の途中で管理設定が変更されました。以前の設定を確認してください。|—|—|—|—|未|未|未翻訳|
|23816f5de6ba9f38|Administration.gs:1874|エラー finishCommonColumns_|設定データが大きすぎます。取り込み項目を減らしてください。|—|—|—|—|未|未|未翻訳|
|aa7984de441c6f39|Administration.gs:1884|エラー finishCommonColumns_|送信履歴がある列は削除・改名できません。既存の送信シートの列名を確認してください。|—|—|—|—|未|未|未翻訳|
|00982a05dba4bb70|Administration.gs:1889|エラー finishCommonColumns_|準備または投稿確認が途中の回答タブがあります。「フォームを準備」「資料を投稿」で状態を確認してください。|—|—|—|—|未|未|未翻訳|
|c3c11551671c2581|Administration.gs:1893|文字列 finishCommonColumns_|の更新を再開してください。|sheetName|—|—|—|未|未|未翻訳|
|55ba5f9e2a0b61a2|Administration.gs:1894|エラー finishCommonColumns_|回答タブが重複しています。|—|—|—|—|未|未|未翻訳|
|afe5f0305920731f|Administration.gs:1896|エラー finishCommonColumns_|送信状態列が設定と一致しません。|—|—|—|—|未|未|未翻訳|
|2a5075404ad03ca0|Administration.gs:1900|文字列 finishCommonColumns_|の列がありません：|sheetName, join|—|—|—|未|未|未翻訳|
|5e91cb5f3c638ba5|Administration.gs:1900|文字列 finishCommonColumns_|。既存の質問を選ぶか「新規作成」で追加してください。|—|—|—|—|未|未|未翻訳|
|e060eacac8ce11ad|Administration.gs:1901|文字列 finishCommonColumns_|の質問列が変更されました。|sheetName|—|—|—|未|未|未翻訳|
|226aa1d311e719af|Administration.gs:1906|文字列 finishCommonColumns_|の管理情報が大きすぎます。追加列を減らしてください。|sheetName|—|—|—|未|未|未翻訳|
|cb14a177b1c13921|Administration.gs:1915|エラー finishCommonColumns_|対象フォームまたは質問列が変更されました。元の構成を確認してください。|—|—|—|—|未|未|未翻訳|
|3b7674a9885adc86|Administration.gs:1924|エラー finishCommonColumns_|保存中に回答列が変更されました。|—|—|—|—|未|未|未翻訳|
|1d5b6590a91c6246|Administration.gs:1940|エラー finishCommonColumns_|列の設定が途中です。「列の設定を再開」で続けてください。|String|—|—|—|未|未|未翻訳|
|658c5d788b40fe17|Administration.gs:1962,2435|エラー responseColumnsContext_|設定の更新を再開して完了してください。|—|—|—|—|未|未|未翻訳|
|e329855924a1bcc3|Administration.gs:1963|エラー responseColumnsContext_|フォーム更新を完了してから列を設定してください。|—|—|—|—|未|未|未翻訳|
|42a08dff9cf30d1e|Administration.gs:1971|エラー validateResponseColumns_|名前・送信状態などの必要な列を確認してください。|—|—|—|—|未|未|未翻訳|
|f6acadd9b5b0495b|Administration.gs:1974|エラー validateResponseColumns_|追加する列名が重複しています。|—|—|—|—|未|未|未翻訳|
|1f00ad4f6e7de94f|Administration.gs:1975|エラー validateResponseColumns_|システム列やフォームの質問列は追加列に指定できません。|—|—|—|—|未|未|未翻訳|
|2eda93eefc897ae3|Administration.gs:1982|エラー previewResponseColumnsUnlocked_|対象の回答タブを1〜100件選択してください。|—|—|—|—|未|未|未翻訳|
|2376e89d024cd278|Administration.gs:1984|エラー previewResponseColumnsUnlocked_|列名のみの設定は真偽値で指定してください。|—|—|—|—|未|未|未翻訳|
|ad336f793f346e0b|Administration.gs:1985|エラー previewResponseColumnsUnlocked_|列名のみの設定では入力用の選択肢は指定できません。|—|—|—|—|未|未|未翻訳|
|45b9df7ccf482c66|Administration.gs:1986|エラー previewResponseColumnsUnlocked_|追加する列を入力してください。|—|—|—|—|未|未|未翻訳|
|6c5984a0fe94a5e1|Administration.gs:1989|エラー previewResponseColumnsUnlocked_|列の設定が途中です。「列の設定を再開」を実行してください。|—|—|—|—|未|未|未翻訳|
|7087e61e2fa35822|Administration.gs:2004|エラー applyResponseColumns|確認後に回答列や設定が変更されました。再確認してください。|—|—|—|—|未|未|未翻訳|
|c2976d8f58c63a05|Administration.gs:2034|エラー finishResponseColumns_|列の設定中に回答列が変更されました。見出しを確認してください。|—|—|—|—|未|未|未翻訳|
|74be7adacffa22d4|Administration.gs:2062|エラー finishResponseColumns_|追加列の保存結果を確認できません。列の設定を再開してください。|—|—|—|—|未|未|未翻訳|
|5d88325caa33569f|Administration.gs:2089|エラー managedNameColumns_|名前の自動表示に必要な列が不足または重複しています:|header|—|—|—|未|未|未翻訳|
|4babf2f7a85f7abb|Administration.gs:2091|エラー managedNameColumns_|メール列と名前列は別の列を指定してください。|—|—|—|—|未|未|未翻訳|
|1c86be27b708431d|Administration.gs:2113|エラー installManagedNameFormula_|生徒一覧の列が不足または重複しています:|header|—|—|—|未|未|未翻訳|
|e6a88f72618761a1|Administration.gs:2136|エラー installManagedNameFormula_|名前列の|slice|—|—|—|未|未|未翻訳|
|7ac47c46cc390666|Administration.gs:2136|文字列 installManagedNameFormula_|行に、独自の数式または名簿と異なる名前があります。既存の内容は変更していません。必要な名前を生徒一覧へ反映し、独自数式は別の場所へ保管してから再実行してください。|—|—|—|—|未|未|未翻訳|
|4754d7fbae82b719|Administration.gs:2145|エラー installManagedNameFormula_|名前の自動表示の設定と復旧を確認できません。回答タブの名前列を確認してください。|—|—|—|—|未|未|未翻訳|
|b33f7ba403808c97|Administration.gs:2147|エラー installManagedNameFormula_|名前の自動表示を設定できませんでした。名前列の数式・テーブル設定を確認してください。|—|—|—|—|未|未|未翻訳|
|0f1090661621848a|Administration.gs:2154|エラー refreshManagedNames|フォーム・列・設定の更新を完了してから名前の自動表示を設定してください。|—|—|—|—|未|未|未翻訳|
|3e8aa7b89e624048|Administration.gs:2176|エラー captureManagedFormSync_|複製中にひな形が変更されました。質問の対応を確認してください。|—|—|—|—|未|未|未翻訳|
|24013d424436bb63|Administration.gs:2179,2182|エラー captureManagedFormSync_|複製した質問の対応を確認できません。|—|—|—|—|未|未|未翻訳|
|fdd43fe03608790a|Administration.gs:2186|エラー captureManagedFormSync_|回答列の反映待ちです。「準備を続ける」で再確認してください:|header|—|—|—|未|未|未翻訳|
|b00610128219c7ea|Administration.gs:2206|エラー managedItemKind_|未対応のフォーム項目です。|—|—|—|—|未|未|未翻訳|
|b2b732554b4df8a1|Administration.gs:2251|エラー managedUniqueHeaders_|回答列の見出しが空欄または重複しています。列名を確認してください。|—|—|—|—|未|未|未翻訳|
|a13b338325b88c72|Administration.gs:2263|エラー buildManagedFormUpdate_|既存の回答列を確認できません:|header|—|—|—|未|未|未翻訳|
|bb3f9fe9acd97e4d|Administration.gs:2268|エラー buildManagedFormUpdate_|管理用の回答列がありません:|h|—|—|—|未|未|未翻訳|
|aa1e9790622081fe|Administration.gs:2271|エラー buildManagedFormUpdate_|ひな形の質問IDを取得できません。|—|—|—|—|未|未|未翻訳|
|fa3d085dcfcb2043|Administration.gs:2272|エラー buildManagedFormUpdate_|未対応の質問種類があります。動画・ファイルアップロードなどを含むフォームはフォーム画面で編集してください。|—|—|—|—|未|未|未翻訳|
|ddd2bdbc6b2dbcb9|Administration.gs:2278|エラー buildManagedFormUpdate_|ひな形と配付先の質問の対応が重複しています。|—|—|—|—|未|未|未翻訳|
|a8485fc738e343a4|Administration.gs:2281|エラー buildManagedFormUpdate_|質問の対応が重複しています。|—|—|—|—|未|未|未翻訳|
|2207d30aacaef29e|Administration.gs:2282|エラー buildManagedFormUpdate_|質問の種類を変更する場合は、ひな形で別の質問として追加してください:|title|—|—|—|未|未|未翻訳|
|0540ff5f3dad9a24|Administration.gs:2283|エラー buildManagedFormUpdate_|画像の追加・差し替えは自動更新の対象外です。各フォームの画面で設定してください。初回複製では画像も引き継ぎます。|—|—|—|—|未|未|未翻訳|
|51bfb8def4ab669e|Administration.gs:2287,2299|エラー buildManagedFormUpdate_|追加する質問のIDが配付先と衝突しています。|—|—|—|—|未|未|未翻訳|
|82e1a1779fd8e495|Administration.gs:2302|文字列 buildManagedFormUpdate_|追加:|—|—|—|—|未|未|未翻訳|
|932c78bdd7d282c4|Administration.gs:2302,2303,2343|文字列 buildManagedFormUpdate_|説明・セクション|—|—|—|—|未|未|未翻訳|
|dda07eb1ff1ddea1|Administration.gs:2303|文字列 buildManagedFormUpdate_|変更:|—|—|—|—|未|未|未翻訳|
|9035931952a7a526|Administration.gs:2310,2316|エラー buildManagedFormUpdate_|分岐先のセクションがありません。|—|—|—|—|未|未|未翻訳|
|94db6e4a4dcc671a|Administration.gs:2323|エラー buildManagedFormUpdate_|質問IDが重複しています。|—|—|—|—|未|未|未翻訳|
|8369eaf977fd8f3e|Administration.gs:2328|エラー buildManagedFormUpdate_|質問名が既存の回答列・管理列と衝突しています:|header|—|—|—|未|未|未翻訳|
|c87e2f57ce48e06e|Administration.gs:2343|文字列 buildManagedFormUpdate_|削除:|—|—|—|—|未|未|未翻訳|
|2674880986921173|Administration.gs:2356|文字列 buildManagedFormUpdate_|フォームの説明文を変更|—|—|—|—|未|未|未翻訳|
|aceb152fa4e7fcfb|Administration.gs:2381|エラー arrangeManagedFormColumns_|回答列の反映待ちです。「更新を再開」で再確認してください。|—|—|—|—|未|未|未翻訳|
|e83b4b8cdac559a5|Administration.gs:2382|エラー arrangeManagedFormColumns_|更新中に回答列が変更されました。列名を確認してください。|—|—|—|—|未|未|未翻訳|
|5f6b66489f1564cb|Administration.gs:2403|エラー arrangeManagedFormColumns_|並べ替え対象の回答列がありません:|header|—|—|—|未|未|未翻訳|
|7e604f343b5cdd54|Administration.gs:2410|エラー arrangeManagedFormColumns_|回答列の並べ替え結果を確認できません。「更新を再開」で再確認してください。|—|—|—|—|未|未|未翻訳|
|6723383ef9e3f88b|Administration.gs:2417|エラー assertNoManagedFormUpdate_|回答列の設定が途中です。「列の設定」の「列の設定を再開」を完了してから処理してください。|—|—|—|—|未|未|未翻訳|
|bd4447c1d0c56483|Administration.gs:2418|エラー assertNoManagedFormUpdate_|フォームの更新が途中です。「資料を投稿」の「更新を再開」を完了してから処理してください。|—|—|—|—|未|未|未翻訳|
|c53a018e78445123|Administration.gs:2423|エラー managedUpdateContext_|フォームの準備・投稿結果の確認を完了してください。|—|—|—|—|未|未|未翻訳|
|68d58d3b82c3d58c|Administration.gs:2425|エラー managedUpdateContext_|フォームと回答先の対応が変更されています。|—|—|—|—|未|未|未翻訳|
|74dc02fc2f0b878a|Administration.gs:2437|エラー previewManagedFormUpdateUnlocked_|回答列の設定を再開し、完了してからフォームを更新してください。|—|—|—|—|未|未|未翻訳|
|51ebef37966fe719|Administration.gs:2438|エラー previewManagedFormUpdateUnlocked_|フォームの更新が途中です。「更新を再開」を実行してください。|—|—|—|—|未|未|未翻訳|
|3fdf8ccc049c6a30|Administration.gs:2440|エラー previewManagedFormUpdateUnlocked_|フォームの更新版を確認できません。|—|—|—|—|未|未|未翻訳|
|621937faa15b161c|Administration.gs:2441|エラー previewManagedFormUpdateUnlocked_|配付済みフォームのメール収集を有効にしてください。|—|—|—|—|未|未|未翻訳|
|f3ab85511623d8fa|Administration.gs:2442|エラー previewManagedFormUpdateUnlocked_|ひな形と配付先のテスト設定が異なります。採点履歴を保護するため更新を停止しました。|—|—|—|—|未|未|未翻訳|
|488566678d6224b5|Administration.gs:2443|エラー previewManagedFormUpdateUnlocked_|テスト形式のフォームは正解・採点設定を完全に取得できないため、自動更新の対象外です。複製・配付は利用できます。|—|—|—|—|未|未|未翻訳|
|e505cd6cb36ba47a|Administration.gs:2444|エラー previewManagedFormUpdateUnlocked_|配付先に未対応の質問種類があります。動画・ファイルアップロードなどを含むフォームはフォーム画面で編集してください。|—|—|—|—|未|未|未翻訳|
|648559f454c4e5cd|Administration.gs:2452|文字列 previewManagedFormUpdateUnlocked_|回答の検証ルール・質問内の画像・選択肢の画像・シャッフル設定は同期対象外です。既存の設定は保持します。追加した質問では必要に応じて各フォームで設定してください。|—|—|—|—|未|未|未翻訳|
|b73f254bef9eca0e|Administration.gs:2452|文字列 previewManagedFormUpdateUnlocked_|更新中はひな形・配付先フォーム・回答シートを手動編集しないでください。|—|—|—|—|未|未|未翻訳|
|4c3c44ae07b419b1|Administration.gs:2478|エラー nativeNextChange_|更新対象の質問がなくなりました。フォームの外部変更を確認してください。|—|—|—|—|未|未|未翻訳|
|8c0a04a472c952f2|Administration.gs:2511|エラー nativeApplyChange_|ひな形の画像が変更されました。元の画像に戻してから再開してください。|—|—|—|—|未|未|未翻訳|
|acd25082b81d0121|Administration.gs:2514|エラー nativeApplyChange_|未対応の更新項目です:|key|—|—|—|未|未|未翻訳|
|25676127425b0536|Administration.gs:2531|エラー applyNativeFormUpdate_|旧方式の更新が途中です。保存済みの更新計画を確認してください。|—|—|—|—|未|未|未翻訳|
|193040ecb052ce0d|Administration.gs:2537,2589|エラー applyNativeFormUpdate_|フォームが更新計画と一致しません。外部での変更を確認してください。|—|—|—|—|未|未|未翻訳|
|cdda00e9c36191b0|Administration.gs:2547|エラー applyNativeFormUpdate_|追加した質問の結果を一意に確認できません。フォームの外部変更を確認してください。|—|—|—|—|未|未|未翻訳|
|160fd3b2aad5d90b|Administration.gs:2551|エラー applyNativeFormUpdate_|フォームの更新結果が計画と一致しません。外部での変更を確認してください。|—|—|—|—|未|未|未翻訳|
|e9ccbd0b021358c4|Administration.gs:2555|エラー applyNativeFormUpdate_|更新を分割して保存しました。「更新を再開」で続きを反映してください。|—|—|—|—|未|未|未翻訳|
|cd7c18c61353f306|Administration.gs:2561|エラー runManagedFormUpdate|確認後にフォーム・回答列が更新されました。変更内容を再確認してください。|—|—|—|—|未|未|未翻訳|
|cd9e863aa20f8cfa|Administration.gs:2586|エラー resumeManagedFormUpdateUnlocked_|フォームの更新結果を確認できません。「更新を再開」で照合してください。|—|—|—|—|未|未|未翻訳|
|bc8bcdcd88d1bc34|Administration.gs:2623|エラー managedFutureTime_|日時はタイムゾーンを含む正しい形式で指定してください。|—|—|—|—|未|未|未翻訳|
|3b5ef8a7f633e7f7|Administration.gs:2626,2628|エラー managedFutureTime_|日時が不正です。|—|—|—|—|未|未|未翻訳|
|2e708139833ff21c|Administration.gs:2629|エラー managedFutureTime_|未来の日時を指定してください。|—|—|—|—|未|未|未翻訳|
|f0e69859d472a2ac|Administration.gs:2639|エラー validateIntakeWindow_|受付終了日時は資料の公開予定より後にしてください。|—|—|—|—|未|未|未翻訳|
|525fa4fe3e9d466f|Administration.gs:2640|エラー validateIntakeWindow_|受付終了日時は受付開始より後にしてください。|—|—|—|—|未|未|未翻訳|
|b3d8e80ded780b5c|Administration.gs:2652|エラー openManagedIntake_|フォームの受付を開始できませんでした。|—|—|—|—|未|未|未翻訳|
|fbff36353eb60c65|Administration.gs:2668|エラー setIntakeWindow_|フォームの受付を停止できませんでした。|—|—|—|—|未|未|未翻訳|
|840aa322f925415e|Administration.gs:2682|エラー saveManagedPublishingSettings|対象を1〜100件指定してください。|—|—|—|—|未|未|未翻訳|
|6ecaacd96d8c3d4b|Administration.gs:2683|エラー saveManagedPublishingSettings|登録する日時の形式が不正です。|—|—|—|—|未|未|未翻訳|
|ac0a89cd871dfcdf|Administration.gs:2686|エラー saveManagedPublishingSettings|対象の更新情報がありません。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|e7a167db845a32a0|Administration.gs:2690|エラー saveManagedPublishingSettings|フォームの準備・更新・投稿結果の確認を完了してください。|—|—|—|—|未|未|未翻訳|
|e85745f78b05d034|Administration.gs:2696|エラー saveManagedPublishingSettings|管理情報が大きすぎます。|—|—|—|—|未|未|未翻訳|
|1b9ea9b1afe5736d|Administration.gs:2700|エラー saveManagedPublishingSettings|日時の保存結果を確認できません。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|872000358ba14085|Administration.gs:2706|エラー applyManagedMaterialState_|資料の状態を確認できません。投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|2bc99f998245112b|Administration.gs:2707|エラー applyManagedMaterialState_|資料IDが一致しません。|—|—|—|—|未|未|未翻訳|
|0d7bf15975293d4f|Administration.gs:2732|エラー previewManagedFormActionUnlocked_|記録が更新されました。最新の状態を確認してください。|—|—|—|—|未|未|未翻訳|
|6f3399e1b27c9e73|Administration.gs:2733|エラー previewManagedFormActionUnlocked_|一括投稿できる状態ではありません。フォームの準備と投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|90741eb3726b9106|Administration.gs:2734|エラー previewManagedFormActionUnlocked_|設定の更新が途中です。「設定の更新を再開」を完了してください。|—|—|—|—|未|未|未翻訳|
|dc730e14c7b3028f|Administration.gs:2735|エラー previewManagedFormActionUnlocked_|フォームの更新が途中です。「更新を再開」を完了してください。|—|—|—|—|未|未|未翻訳|
|6ebe0fa7894f50be|Administration.gs:2737|エラー previewManagedFormActionUnlocked_|投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|4365dd124aaa5c64|Administration.gs:2747|エラー previewManagedFormActionUnlocked_|受付終了日時を過ぎています。終了予約を変更・取消してください。|—|—|—|—|未|未|未翻訳|
|2fdc49727b1bae2b|Administration.gs:2750|エラー previewManagedFormActionUnlocked_|フォームの準備を完了してください。|—|—|—|—|未|未|未翻訳|
|d7283c2fb2b7fd32|Administration.gs:2757|エラー previewManagedFormActionUnlocked_|受付終了の予約がありません。|—|—|—|—|未|未|未翻訳|
|9fe74cd969d47465|Administration.gs:2760|エラー previewManagedFormActionUnlocked_|削除対象の投稿がありません。|—|—|—|—|未|未|未翻訳|
|129e449e79e5d0ef|Administration.gs:2763|エラー previewManagedFormActionUnlocked_|投稿タイトルと投稿文の「設定を保存」を押してから投稿・予約してください。|—|—|—|—|未|未|未翻訳|
|4dd218e9fa100f62|Administration.gs:2764|エラー previewManagedFormActionUnlocked_|フォームの準備が完了していません。|—|—|—|—|未|未|未翻訳|
|9712c7c4a7e45c18|Administration.gs:2765|エラー previewManagedFormActionUnlocked_|投稿済み・予約済み、または投稿結果の確認待ちです。投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|efbae71bd4033b23|Administration.gs:2766|エラー previewManagedFormActionUnlocked_|予約を変更できません。公開状態・投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|e723b401c5d81280|Administration.gs:2767|エラー previewManagedFormActionUnlocked_|資料の予約がありません。|—|—|—|—|未|未|未翻訳|
|e084fbb40e3cac2d|Administration.gs:2768|エラー previewManagedFormActionUnlocked_|受付終了日時を過ぎています。終了予約を変更・取消してから受付を開始してください。|—|—|—|—|未|未|未翻訳|
|0081965d8204d265|Administration.gs:2773|エラー previewManagedFormActionUnlocked_|資料はすでに公開または削除されています。投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|c5f2f963329859a7|Administration.gs:2777|エラー previewManagedFormActionUnlocked_|公開予約が変わりました。投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|e82a6d567e4740fc|Administration.gs:2784|エラー previewManagedFormActionUnlocked_|操作が不正です。|—|—|—|—|未|未|未翻訳|
|92b0251971e21343|Administration.gs:2788|文字列 previewManagedFormActionUnlocked_|各フォームの「設定 → 回答 → メールアドレスを収集する」が「確認済み」になっていることを確認してください。収集方式の自動判定はできません。|—|—|—|—|未|未|未翻訳|
|4025e85aae863441|Administration.gs:2801|エラー runManagedFormAction_|確認後に内容が更新されました。再確認してください。|—|—|—|—|未|未|未翻訳|
|9d4c7361c73c7072|Administration.gs:2802,2899|エラー runManagedFormAction_|フォームのメール収集が「確認済み」であることを確認してから実行してください。|—|—|—|—|未|未|未翻訳|
|130211245ed53dd2|Administration.gs:2812|エラー runManagedFormAction_|記録が更新されました。状態を更新して投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|38392c2f9c767e23|Administration.gs:2861|エラー runManagedFormAction_|投稿IDを確認できません。Classroomの投稿結果を照合してください。|—|—|—|—|未|未|未翻訳|
|7598325fcd2a068b|Administration.gs:2876|エラー validateManagedPostingBatch_|対象を1〜|limit|—|—|—|未|未|未翻訳|
|dbfc277eec899015|Administration.gs:2876|文字列 validateManagedPostingBatch_|件指定してください。|limit|—|—|—|未|未|未翻訳|
|bc2bdcc5bfa291a2|Administration.gs:2880|エラー validateManagedPostingBatch_|一括投稿の対象または操作が不正です。|—|—|—|—|未|未|未翻訳|
|328572be0662b3ff|Administration.gs:2881|エラー validateManagedPostingBatch_|一括投稿の対象が重複しています。|—|—|—|—|未|未|未翻訳|
|d2e7d47f1c06f610|Administration.gs:2935|エラー reconcileManagedPost|投稿結果を一意に照合できません。Classroomで確認してください。自動では再投稿しません。|—|—|—|—|未|未|未翻訳|
|a0e47e68377a620c|Administration.gs:2941|エラー reconcileManagedPost|投稿が残っています。対象を確認して削除を再実行できます。|—|—|—|—|未|未|未翻訳|
|4e55ca24f05861c2|Administration.gs:2953|エラー recordManagedAnnouncement_|投稿IDを取得できませんでした。|—|—|—|—|未|未|未翻訳|
|b7c6ab32bd713fa3|Administration.gs:2955|文字列 recordManagedAnnouncement_|さんへの返却|name|—|—|—|未|未|未翻訳|
|bb00d85e11bc1ff8|Administration.gs:2962|エラー assertWebOperator_|この管理画面はデプロイした管理者本人として開いてください。|—|—|—|—|未|未|未翻訳|
|bf92c790bdbcd734|Administration.gs:3002|エラー createAppHtmlOutput_|採点テンプレ作成画面が見つかりません。Scoring.html を更新してください。|—|—|—|—|未|未|未翻訳|
|322880a57d2e6e09|Administration.gs:3004|動的HTML createAppHtmlOutput_|管理画面|escapeWebLink_|—|—|—|未|未|未翻訳|
|6a32d63cf4292a42|Administration.gs:3004|動的HTML createAppHtmlOutput_|採点画面|—|—|—|—|未|未|未翻訳|
|40b22a42dfc68c62|Administration.gs:3010|エラー createAppHtmlOutput_|共通スタイルが見つかりません。Setting.html を更新してください。|—|—|—|—|未|未|未翻訳|
|41f779df425cdb39|Administration.gs:3049|文字列 connectWebScreen_|採点画面|—|—|—|—|未|未|未翻訳|
|3d673981cf6e5470|Administration.gs:3049|文字列 connectWebScreen_|採点テンプレ作成画面|—|—|—|—|未|未|未翻訳|
|5b5077a4ff7873d7|Administration.gs:3049|文字列 connectWebScreen_|管理画面|—|—|—|—|未|未|未翻訳|
|b07e31172bb9d515|Administration.gs:3052|エラー connectWebScreen_|接続するスプシのメニューから実行してください。|—|—|—|—|未|未|未翻訳|
|85a81aeb990fbd4c|Administration.gs:3059|動的HTML connectWebScreen_|を別のタブで開いています。開かない場合は下のリンクを押してください。|label|—|—|—|未|未|未翻訳|
|0748f4d1b67f2647|Administration.gs:3060|動的HTML connectWebScreen_|を開く|label|—|—|—|未|未|未翻訳|
|4ee4072ef627752c|Administration.gs:3061|動的HTML connectWebScreen_|WebアプリのURL|escapeWebLink_|—|—|—|未|未|未翻訳|
|5e6a69177ebd6af5|Administration.gs:3062|動的HTML connectWebScreen_|URLをコピー|—|—|—|—|未|未|未翻訳|
|f1e81ccd4f76545f|Administration.gs:3065|動的HTML connectWebScreen_|コピーしました|—|—|—|—|未|未|未翻訳|
|f63429de5da112cf|Administration.gs:3065|動的HTML connectWebScreen_|選択したURLを Ctrl+C / ⌘C でコピーしてください|—|—|—|—|未|未|未翻訳|
|6b09726991f1bd25|Administration.gs:3067|動的HTML connectWebScreen_|自動で開けませんでした。下のリンクから|label|—|—|—|未|未|未翻訳|
|0eac72eb961f130b|Administration.gs:3067,3068|動的HTML connectWebScreen_|を開いてください。|label|—|—|—|未|未|未翻訳|
|540221545345517a|Administration.gs:3068|動的HTML connectWebScreen_|下のリンクから|label|—|—|—|未|未|未翻訳|
|a67f0b70e59f7a96|Administration.gs:3069|動的HTML connectWebScreen_|このスプシを接続しました。公開したWeb管理画面を一度開くと、ここに正しいURLが登録されます。|—|—|—|—|未|未|未翻訳|
|ad27b184812cdf30|Administration.gs:3070|動的HTML connectWebScreen_|Apps Scriptの「デプロイ → デプロイを管理」でWebアプリのURLを開いてください。未公開なら「新しいデプロイ → ウェブアプリ」で作成します。|—|—|—|—|未|未|未翻訳|
|b3feab5b2b64af80|Administration.gs:3071|動的HTML connectWebScreen_|実行ユーザー：自分 ／ アクセスできるユーザー：自分のみ|—|—|—|—|未|未|未翻訳|
|306196c4e920784d|Administration.gs:3136|エラー createWebOperation_|既存の運用に接続済みです。別の運用は別のGASプロジェクトで作成してください。|—|—|—|—|未|未|未翻訳|
|6759685da9e6215a|Administration.gs:3140|エラー createWebOperation_|運用名を1〜100文字で入力してください。|—|—|—|—|未|未|未翻訳|
|62cda4dfe9fb0ae3|Administration.gs:3142|エラー createWebOperation_|前回の作成結果を確認してください。Driveに作成されたスプシを確認し、重複作成を避けてください。|—|—|—|—|未|未|未翻訳|
|aa336ebf5ac11fe9|Administration.gs:3157|エラー previewNextOperationUnlocked_|この運用は独立GASから作成されています。次期間用には別GASへ5ファイルを配置し、設定JSONを再利用してください。|—|—|—|—|未|未|未翻訳|
|518ae040c4f85a2c|Administration.gs:3158|エラー previewNextOperationUnlocked_|新しい運用名を1〜100文字で入力してください。|—|—|—|—|未|未|未翻訳|
|a821ab2b743c20b0|Administration.gs:3168|エラー createNextOperation|確認後に設定が更新されました。|—|—|—|—|未|未|未翻訳|
|525845952d3e950b|Administration.gs:3171|エラー createNextOperation|複製先の初期化結果を確認してください。新しい回答を消さないよう、初期化を自動で繰り返しません。複製先: https://docs.google.com/spreadsheets/d/|copyId|—|—|—|未|未|未翻訳|
|5f50b5aacb9ec518|Administration.gs:3172|エラー createNextOperation|複製結果をDriveで確認してください。自動では再複製しません。|—|—|—|—|未|未|未翻訳|
|d747f2d590c01746|Administration.gs:3176|エラー createNextOperation|複製したスプシIDを確認できません。Driveで作成結果を確認してください。|—|—|—|—|未|未|未翻訳|
|e2f63fd5b8520238|Administration.gs:3179|エラー createNextOperation|複製元は変更できません。複製先IDを確認してください。|—|—|—|—|未|未|未翻訳|
|b43cb9df2732cc08|Administration.gs:3181|エラー createNextOperation|複製先のIDが一致しません。Driveで確認してください。|—|—|—|—|未|未|未翻訳|
|cf1e95fd3be0d5d7|Administration.gs:3183|文字列 createNextOperation|名簿の確認|—|—|—|—|未|未|未翻訳|
|27dcbf7a32262a9b|Administration.gs:3198|文字列 createNextOperation|タブ「|name|—|—|—|未|未|未翻訳|
|1a0bf5eb518d7a80|Administration.gs:3198|文字列 createNextOperation|」の削除|name|—|—|—|未|未|未翻訳|
|7271ccb5d39484a4|Administration.gs:3200|エラー createNextOperation|複製先の対象タブが変更されました。|—|—|—|—|未|未|未翻訳|
|0148c0beddf8b72d|Administration.gs:3203|文字列 createNextOperation|削除結果の確認|—|—|—|—|未|未|未翻訳|
|b4d1f60a7c6b23e5|Administration.gs:3205|文字列 createNextOperation|完了記録の保存|—|—|—|—|未|未|未翻訳|
|b895839ac5e7f650|Administration.gs:3210|エラー createNextOperation|次期コピーの初期化を停止しました。|stage|—|—|—|未|未|未翻訳|
|eb82f89d00642145|Administration.gs:3210|文字列 createNextOperation|で失敗しました。複製先の名簿・残ったタブ・新回答を確認してください。|stage, url|—|—|—|未|未|未翻訳|
|bdae1650e45e3f5a|Administration.gs:3277|文字列 getAdminConsoleDataUnlocked_|設定の復旧が必要です。自動実行を停止し、内部設定と設定JSONを確認してください。|String|—|—|—|未|未|未翻訳|
|ad42a63341ace44b|Administration.gs:3281|文字列 getAdminConsoleDataUnlocked_|現在の設定を表示できないため、入力欄は空です。空欄を保存済み設定とみなさないでください。|—|—|—|—|未|未|未翻訳|
|045f7110dbd7f1cb|Administration.gs:3326|文字列 getAdminConsoleDataUnlocked_|確認用|—|—|—|—|未|未|未翻訳|
|2b122699b383f61c|Administration.gs:3336|文字列 getAdminConsoleDataUnlocked_|自動実行の情報を読み取れません。Apps Scriptのトリガー画面で状態を確認してください。|—|—|—|—|未|未|未翻訳|
|ad32924540fa0ee5|Administration.gs:3343,3392,3587|文字列 getAdminConsoleDataUnlocked_|処理状態|—|—|—|—|未|未|未翻訳|
|2155aa64e5888e90|Administration.gs:3343|文字列 getAdminConsoleDataUnlocked_|準備〇|—|—|—|—|未|未|未翻訳|
|e738fa74977bf137|Administration.gs:3344,3574|文字列 getAdminConsoleDataUnlocked_|未|—|—|—|—|未|未|未翻訳|
|c8a238dd5403ff1e|Administration.gs:3344,3345,3387,3572|文字列 getAdminConsoleDataUnlocked_|送信状態|—|—|—|—|未|未|未翻訳|
|4ee12536b04ab6ce|Administration.gs:3349|画面 getAdminConsoleDataUnlocked_|シートの準備|—|—|—|—|未|未|未翻訳|
|7e0d8a8963eeaf49|Administration.gs:3349|文字列 getAdminConsoleDataUnlocked_|必要なシートを作成済み|—|—|—|—|未|未|未翻訳|
|b08b4f21053dbba5|Administration.gs:3349|文字列 getAdminConsoleDataUnlocked_|最初に管理用シートを準備します|—|—|—|—|未|未|未翻訳|
|b8c8173a0ba3c4a6|Administration.gs:3350|画面 getAdminConsoleDataUnlocked_|クラスの選択|—|—|—|—|未|未|未翻訳|
|6a43c38612c0366f|Administration.gs:3350|文字列 getAdminConsoleDataUnlocked_|クラスを選択中|length|—|—|—|未|未|未翻訳|
|e8bae553aca41cbc|Administration.gs:3350|文字列 getAdminConsoleDataUnlocked_|一覧を取得し、同期対象に1を入力します|—|—|—|—|未|未|未翻訳|
|c0181288eaa79801|Administration.gs:3351|画面 getAdminConsoleDataUnlocked_|生徒の取得|—|—|—|—|未|未|未翻訳|
|aa2b6354c5107d98|Administration.gs:3351|文字列 getAdminConsoleDataUnlocked_|名の名簿を取得済み|length|—|—|—|未|未|未翻訳|
|f2ac23f8ddfb61d4|Administration.gs:3351|文字列 getAdminConsoleDataUnlocked_|対象クラスの生徒一覧を取得・確認してください|—|—|—|—|未|未|未翻訳|
|fac56ce4d598cdd3|Administration.gs:3352|画面 getAdminConsoleDataUnlocked_|回答先|—|—|—|—|未|未|未翻訳|
|0b6aed2beeeb2690|Administration.gs:3352|文字列 getAdminConsoleDataUnlocked_|回答先を登録済みです。|—|—|—|—|未|未|未翻訳|
|dbe409764a54dcb9|Administration.gs:3352|文字列 getAdminConsoleDataUnlocked_|「フォームを準備」で回答先を自動接続します|—|—|—|—|未|未|未翻訳|
|57f8b1220a713bf9|Administration.gs:3353|画面 getAdminConsoleDataUnlocked_|クラスとの対応|—|—|—|—|未|未|未翻訳|
|8f5d72017ef792f7|Administration.gs:3353|文字列 getAdminConsoleDataUnlocked_|生徒一覧を取得すると、対応表が必要か確認できます|—|—|—|—|未|未|未翻訳|
|2e55b31425d6db12|Administration.gs:3353|文字列 getAdminConsoleDataUnlocked_|任意。同じ生徒が複数クラスにいなければ省略できます|—|—|—|—|未|未|未翻訳|
|28203fddd083dc4c|Administration.gs:3353|文字列 getAdminConsoleDataUnlocked_|件を割り当て済み|length|—|—|—|未|未|未翻訳|
|23419af4c2277718|Administration.gs:3353|文字列 getAdminConsoleDataUnlocked_|対応表で各フォームの送信先クラスを選んでください|—|—|—|—|未|未|未翻訳|
|b56cb4626d7d5a90|Administration.gs:3354|画面 getAdminConsoleDataUnlocked_|列と取り込み項目|—|—|—|—|未|未|未翻訳|
|0919f7ed6cfa8307|Administration.gs:3354|文字列 getAdminConsoleDataUnlocked_|項目を登録済み|length|—|—|—|未|未|未翻訳|
|1d2b7869e6dff6e8|Administration.gs:3354|文字列 getAdminConsoleDataUnlocked_|フォームの列と、その用途を指定します|—|—|—|—|未|未|未翻訳|
|26c6a42a2b6fbac2|Administration.gs:3355|画面 getAdminConsoleDataUnlocked_|返信本文|—|—|—|—|未|未|未翻訳|
|2630ed31c521819c|Administration.gs:3355|文字列 getAdminConsoleDataUnlocked_|本文を登録済み。プレビューで内容を確認できます|—|—|—|—|未|未|未翻訳|
|6970fa0034e15db0|Administration.gs:3355|文字列 getAdminConsoleDataUnlocked_|送る文面を作成します|—|—|—|—|未|未|未翻訳|
|c2f1808f3973b657|Administration.gs:3356|画面 getAdminConsoleDataUnlocked_|自動実行|—|—|—|—|未|未|未翻訳|
|6dbc11eca1e38f87|Administration.gs:3356|文字列 getAdminConsoleDataUnlocked_|管理トリガーを設定済み。自動実行画面で稼働状態を確認してください|—|—|—|—|未|未|未翻訳|
|5390c2ba3780a693|Administration.gs:3356|文字列 getAdminConsoleDataUnlocked_|希望の時間帯を選び、確認して開始します|—|—|—|—|未|未|未翻訳|
|0f6e8d7c66c3b4b3|Administration.gs:3361|文字列 getAdminConsoleDataUnlocked_|列の設定が途中です。列の設定を再開してください。|—|—|—|—|未|未|未翻訳|
|949db127a43a3eab|Administration.gs:3366|文字列 getAdminConsoleDataUnlocked_|フォームを準備|—|—|—|—|未|未|未翻訳|
|2de1bcd2d8b7616b|Administration.gs:3366|文字列 getAdminConsoleDataUnlocked_|資料を投稿|—|—|—|—|未|未|未翻訳|
|b6ded5666ffe3130|Administration.gs:3366|文字列 getAdminConsoleDataUnlocked_|フォームの履歴を確認できません。該当手順で再取得してください。|—|—|—|—|未|未|未翻訳|
|0a1fca098e2b247b|Administration.gs:3371|文字列 getAdminConsoleDataUnlocked_|保存済み設定の読み込みに失敗しました。内部バックアップから表示した設定と設定JSONを確認してから保存してください。|—|—|—|—|未|未|未翻訳|
|a0e38a1de51431f9|Administration.gs:3388|文字列 buildAdminHealth_|設定の復旧が必要|—|—|—|—|未|未|未翻訳|
|e45b272571b0a0b5|Administration.gs:3388|文字列 buildAdminHealth_|保存または読み取りに問題があります。|—|—|—|—|未|未|未翻訳|
|29fffa265eea7198|Administration.gs:3388|文字列 buildAdminHealth_|自動実行を停止し、バックアップと設定を照合してください。READMEの設定保存の復旧手順を参照してください。|—|—|—|—|未|未|未翻訳|
|9bb42a9ab3ab38be|Administration.gs:3389|文字列 buildAdminHealth_|投稿結果を確認する|—|—|—|—|未|未|未翻訳|
|4a4ab7653ddb41d5|Administration.gs:3389|文字列 buildAdminHealth_|自動再送を止めている行です。|—|—|—|—|未|未|未翻訳|
|de38a425c5e730f5|Administration.gs:3389|文字列 buildAdminHealth_|「管理」の送信記録から投稿を確認します。投稿済みなら記録だけ修正し、未投稿と確認できた場合だけ再送してください。|—|—|—|—|未|未|未翻訳|
|4468db6a2567c678|Administration.gs:3390|文字列 buildAdminHealth_|送信できなかった行|—|—|—|—|未|未|未翻訳|
|b11372b00b5b4bdb|Administration.gs:3390|文字列 buildAdminHealth_|宛先や権限などの確認が必要です。|—|—|—|—|未|未|未翻訳|
|36980f1fa009d43b|Administration.gs:3390|文字列 buildAdminHealth_|エラーシートの原因を解消し、宛先・本文と未投稿を確認してから対象の送信状態を「未」に戻します。|—|—|—|—|未|未|未翻訳|
|39246d968c2569de|Administration.gs:3392|文字列 buildAdminHealth_|旧評価データの移行で準備できなかった行|—|—|—|—|未|未|未翻訳|
|2fa3cb44231ef996|Administration.gs:3392|文字列 buildAdminHealth_|準備×|—|—|—|—|未|未|未翻訳|
|61a8e8d9e16ab171|Administration.gs:3393|文字列 buildAdminHealth_|生徒・対応表・本文を確認してください。|—|—|—|—|未|未|未翻訳|
|316215acce62654a|Administration.gs:3393|文字列 buildAdminHealth_|設定診断で原因を確認し、修正後に対象の評価データの処理状態を空欄にして本文を再生成します。既存の送信行がある場合は先に照合してください。|—|—|—|—|未|未|未翻訳|
|ee671edcdf2a8aa6|Administration.gs:3396|文字列 buildAdminHealth_|元フォームへの書き戻しの記録|—|—|—|—|未|未|未翻訳|
|f295891f808df539|Administration.gs:3397|文字列 buildAdminHealth_|過去の失敗ログです。すでに復旧済みの場合も残ります。|—|—|—|—|未|未|未翻訳|
|fc4d3d41d741db8d|Administration.gs:3397|文字列 buildAdminHealth_|元フォームのシート名・状態列・アクセス権を確認し、「送信データを準備」を実行すると、照合できた送信行の状態を回答タブに反映します。|—|—|—|—|未|未|未翻訳|
|b154820153b50895|Administration.gs:3398|文字列 buildAdminHealth_|エラー履歴|—|—|—|—|未|未|未翻訳|
|4a2c0e574d3ac04f|Administration.gs:3398|文字列 buildAdminHealth_|過去のログ件数です。現在の未解決件数とは異なります。|—|—|—|—|未|未|未翻訳|
|629de0cd7cc43e0d|Administration.gs:3398|文字列 buildAdminHealth_|日時と対象行を照合してください。ログのクリアだけでは原因や送信状態は修復されません。|—|—|—|—|未|未|未翻訳|
|dd976d430f238ee3|Administration.gs:3403|エラー buildAdminHealth_|履歴の形式|—|—|—|—|未|未|未翻訳|
|45f02c7a754e0e09|Administration.gs:3412|文字列 buildAdminHealth_|定期メールは要確認|—|—|—|—|未|未|未翻訳|
|8b0a823052831330|Administration.gs:3412|文字列 buildAdminHealth_|自動実行で宛先・時間帯と直近の結果を確認してください。|—|—|—|—|未|未|未翻訳|
|4fe2338f29e9f7c9|Administration.gs:3414|文字列 buildAdminHealth_|直近の自動実行を確認|—|—|—|—|未|未|未翻訳|
|14398ccf7ea736ea|Administration.gs:3415|文字列 buildAdminHealth_|処理ごとの直近の実行に失敗・要確認の記録があります。|—|—|—|—|未|未|未翻訳|
|a506c883beaee62a|Administration.gs:3415|文字列 buildAdminHealth_|自動実行画面の実行結果とApps Scriptの実行履歴を確認し、対象行とエラーを照合してください。|—|—|—|—|未|未|未翻訳|
|6687bbd0288c71a3|Administration.gs:3417|文字列 buildAdminHealth_|実行履歴を読み取れません|—|—|—|—|未|未|未翻訳|
|8676061bee69c3ba|Administration.gs:3417|文字列 buildAdminHealth_|履歴の保存内容を確認できません。|—|—|—|—|未|未|未翻訳|
|1817a61c533e940f|Administration.gs:3417|文字列 buildAdminHealth_|Apps Scriptの実行履歴から直近の処理結果を確認してください。|—|—|—|—|未|未|未翻訳|
|c06fae919f9ecac2|Administration.gs:3426|エラー diagnoseSetup|設定が変更されました。再読込してから診断してください。|—|—|—|—|未|未|未翻訳|
|7bbfa50c03577d09|Administration.gs:3449,3451|文字列 diagnoseSetup|の列|name|—|—|—|未|未|未翻訳|
|3ba7c544eeec7a1e|Administration.gs:3449|文字列 diagnoseSetup|不足している列:|join|—|—|—|未|未|未翻訳|
|0cb2a35e05744858|Administration.gs:3449|文字列 diagnoseSetup|列の設定、またはシートの見出しを確認してください。|—|—|—|—|未|未|未翻訳|
|375243ffadd87b8b|Administration.gs:3451|文字列 diagnoseSetup|重複した列名:|join|—|—|—|未|未|未翻訳|
|48fae7e4d5a06e07|Administration.gs:3451|文字列 diagnoseSetup|同じ名前の列を整理してください。|—|—|—|—|未|未|未翻訳|
|1cc8063e050f2482|Administration.gs:3453|文字列 diagnoseSetup|の列順|name|—|—|—|未|未|未翻訳|
|40427f60a5b817ba|Administration.gs:3453|文字列 diagnoseSetup|保存された設定と列の順序・数が一致しません。|—|—|—|—|未|未|未翻訳|
|5edaa62381d6a8b0|Administration.gs:3453|文字列 diagnoseSetup|データを退避し、設定とシートの見出しを照合してください。|—|—|—|—|未|未|未翻訳|
|10511873c68bacfc|Administration.gs:3458|文字列 diagnoseSetup|保存済み設定の読み取り|—|—|—|—|未|未|未翻訳|
|d88bd48e9b6f19d9|Administration.gs:3458|文字列 diagnoseSetup|設定の読み取りに失敗した記録があります。|—|—|—|—|未|未|未翻訳|
|c8ad781398e82c3c|Administration.gs:3458|文字列 diagnoseSetup|設定とバックアップを確認してから設定を保存してください。|—|—|—|—|未|未|未翻訳|
|fb3f16d9a9391b07|Administration.gs:3461|文字列 diagnoseSetup|設定の入力|—|—|—|—|未|未|未翻訳|
|a3268361944a4cc4|Administration.gs:3461|文字列 diagnoseSetup|設定の各手順を保存してください。|—|—|—|—|未|未|未翻訳|
|01318c18edd77d18|Administration.gs:3464|文字列 diagnoseSetup|本文の差し込み|—|—|—|—|未|未|未翻訳|
|5155412a32672cd4|Administration.gs:3464|文字列 diagnoseSetup|本文の候補から差し込み名を選び直してください。|—|—|—|—|未|未|未翻訳|
|389968f6d012bdec|Administration.gs:3467,3473,3480,3579|文字列 diagnoseSetup|クラス名|—|—|—|—|未|未|未翻訳|
|f62ac543d373b14c|Administration.gs:3467,3477|文字列 diagnoseSetup|生徒一覧|—|—|—|—|未|未|未翻訳|
|710500a566fac569|Administration.gs:3477|文字列 diagnoseSetup|照合できる生徒がいません。|—|—|—|—|未|未|未翻訳|
|71d55d4fe1130379|Administration.gs:3477|文字列 diagnoseSetup|クラスを選択して生徒一覧を取得してください。|—|—|—|—|未|未|未翻訳|
|b81b6de7b2757c1e|Administration.gs:3480,3484,3567,3573|文字列 diagnoseSetup|元SS_ID|—|—|—|—|未|未|未翻訳|
|df8a14b766013b9d|Administration.gs:3480,3484,3567,3573|文字列 diagnoseSetup|元シート名|—|—|—|—|未|未|未翻訳|
|8fdfaea636b65138|Administration.gs:3480|文字列 diagnoseSetup|メモ|—|—|—|—|未|未|未翻訳|
|3a2193913538ce54|Administration.gs:3480,3485|文字列 diagnoseSetup|対応表|—|—|—|—|未|未|未翻訳|
|51b3f5cbf978d6ef|Administration.gs:3485|文字列 diagnoseSetup|同じ元シートの割り当てが重複しています。|—|—|—|—|未|未|未翻訳|
|74acb10b481535b6|Administration.gs:3485|文字列 diagnoseSetup|対応表を1シートにつき1行に整理してください。|—|—|—|—|未|未|未翻訳|
|7416173bd54f8a76|Administration.gs:3494|文字列 diagnoseSetup|旧評価データ|—|—|—|—|未|未|未翻訳|
|66198f22fee3700b|Administration.gs:3498|文字列 diagnoseSetup|旧評価データの項目列|—|—|—|—|未|未|未翻訳|
|5170a4bd6f87c25d|Administration.gs:3498|文字列 diagnoseSetup|旧項目の列対応を確認し、移行を完了してから項目を変更してください。|—|—|—|—|未|未|未翻訳|
|0ac2fc15782572ee|Administration.gs:3504,3574,3577,3580|文字列 diagnoseSetup|送信シート|—|—|—|—|未|未|未翻訳|
|8e49d095c3416619|Administration.gs:3506|文字列 diagnoseSetup|送信シートの列|—|—|—|—|未|未|未翻訳|
|b7a6f192b21b8773|Administration.gs:3506|文字列 diagnoseSetup|データ行はありません。送信データを準備すると、現在の設定に合わせて見出しを更新します。|—|—|—|—|未|未|未翻訳|
|63c627f869f7752d|Administration.gs:3520|文字列 diagnoseSetup|フォームの接続・返却条件|—|—|—|—|未|未|未翻訳|
|930d1f2fb9a64b13|Administration.gs:3520|文字列 diagnoseSetup|回答タブ・管理列・対応表とアクセス権を確認してください。|—|—|—|—|未|未|未翻訳|
|5e810b9270fda181|Administration.gs:3531|文字列 diagnoseSetup|行|sourceRow|—|—|—|未|未|未翻訳|
|9c6fe50da97d7644|Administration.gs:3531|文字列 diagnoseSetup|生徒一覧・対応表と対象行を確認してください。|—|—|—|—|未|未|未翻訳|
|8db73a2d60577414|Administration.gs:3534|文字列 diagnoseSetup|元回答の情報が不正です。|—|—|—|—|未|未|未翻訳|
|aa9509c9f7b3f1fe|Administration.gs:3538|文字列 diagnoseSetup|元回答を確認できません。|—|—|—|—|未|未|未翻訳|
|aacac0e4754c8b7a|Administration.gs:3538|文字列 diagnoseSetup|採点画面で回答と保存状態を確認してください。|—|—|—|—|未|未|未翻訳|
|5d70b9fa97850220|Administration.gs:3544|文字列 diagnoseSetup|返却済み、または保存済みの宛先と元回答が一致しません。|—|—|—|—|未|未|未翻訳|
|2c6dabcc2911c5d6|Administration.gs:3544|文字列 diagnoseSetup|送信シートと投稿を照合してください。|—|—|—|—|未|未|未翻訳|
|762940e749a82d03|Administration.gs:3548|文字列 diagnoseSetup|送信先の生徒・クラスを一意に特定できません。|—|—|—|—|未|未|未翻訳|
|2b9f6205320806b1|Administration.gs:3548|文字列 diagnoseSetup|生徒一覧と宛先が一致しません。|—|—|—|—|未|未|未翻訳|
|0e6037c58394bd76|Administration.gs:3550|文字列 diagnoseSetup|このクラスの生徒は名簿で除外されています。|—|—|—|—|未|未|未翻訳|
|a029dbb2518e38c3|Administration.gs:3551|文字列 diagnoseSetup|studentIdまたはコースIDを確認してください。|—|—|—|—|未|未|未翻訳|
|5bc3b71470373be5|Administration.gs:3559|文字列 diagnoseSetup|名前または生成される本文が空です。|—|—|—|—|未|未|未翻訳|
|61ff53532eef24a1|Administration.gs:3559|文字列 diagnoseSetup|本文・差し込み項目と生徒名を確認してください。|—|—|—|—|未|未|未翻訳|
|175cd728d56acfbc|Administration.gs:3563|文字列 diagnoseSetup|さんへ(個別メッセージ)\n\n|name, String|—|—|—|未|未|未翻訳|
|3553577eae9b8804|Administration.gs:3563|文字列 diagnoseSetup|\n（表示を省略）|—|—|—|—|未|未|未翻訳|
|d64a28c155659649|Administration.gs:3567,3573|文字列 diagnoseSetup|元行番号|—|—|—|—|未|未|未翻訳|
|2c5632f24f4d666b|Administration.gs:3573,3614|文字列 diagnoseSetup|済|—|—|—|—|未|未|未翻訳|
|d435d7a941d39572|Administration.gs:3574|文字列 diagnoseSetup|投稿結果の確認が必要です。|—|—|—|—|未|未|未翻訳|
|f190e89d132e0ea9|Administration.gs:3574|文字列 diagnoseSetup|Classroomの投稿と送信先を照合してください。|—|—|—|—|未|未|未翻訳|
|d812f14b0fb0eeb3|Administration.gs:3575|文字列 diagnoseSetup|送信待ち|—|—|—|—|未|未|未翻訳|
|fe7e3297a9f6e287|Administration.gs:3577|文字列 diagnoseSetup|同じ元回答の送信行が重複しています。|—|—|—|—|未|未|未翻訳|
|b05a89038d177826|Administration.gs:3577|文字列 diagnoseSetup|投稿の有無を確認し、重複行を整理してください。|—|—|—|—|未|未|未翻訳|
|fb39dda72c869c4d|Administration.gs:3580|文字列 diagnoseSetup|保存済みの宛先が不完全です。|—|—|—|—|未|未|未翻訳|
|320fb25e83c19d63|Administration.gs:3580|文字列 diagnoseSetup|送信シートのコースIDとstudentIdを確認してください。|—|—|—|—|未|未|未翻訳|
|319367a9358d0411|Administration.gs:3585|文字列 diagnoseSetup|旧評価データの移行待ち|—|—|—|—|未|未|未翻訳|
|824beb2f56c9712e|Administration.gs:3601|文字列 diagnoseSetup|フォームの対象シート|—|—|—|—|未|未|未翻訳|
|fb481dcb35cfcdaf|Administration.gs:3601|文字列 diagnoseSetup|設定した先頭文字に一致するシートがありません。|—|—|—|—|未|未|未翻訳|
|ff6d4c10d2a370de|Administration.gs:3601|文字列 diagnoseSetup|対象シート名の先頭文字を確認してください。|—|—|—|—|未|未|未翻訳|
|fb85811d5115ccf1|Administration.gs:3609|文字列 diagnoseSetup|の接続と列|—|—|—|—|未|未|未翻訳|
|697f51a195f37274|Administration.gs:3609|文字列 diagnoseSetup|参照でき、必要な列が揃っています。|—|—|—|—|未|未|未翻訳|
|df2dac3283670ecb|Administration.gs:3617|文字列 diagnoseSetup|行|rowNo|—|—|—|未|未|未翻訳|
|346c4545c15f2999|Administration.gs:3617|文字列 diagnoseSetup|送信行を確認できません。|—|—|—|—|未|未|未翻訳|
|4fe705993c8450c7|Administration.gs:3617|文字列 diagnoseSetup|Classroomの投稿履歴と照合してください。|—|—|—|—|未|未|未翻訳|
|6d061726aa49599d|Administration.gs:3621|文字列 diagnoseSetup|送信データ準備待ち|—|—|—|—|未|未|未翻訳|
|95db5454741dc178|Administration.gs:3630|文字列 diagnoseSetup|フォームの接続・読み取り|—|—|—|—|未|未|未翻訳|
|a0bc6a7886a12a75|Administration.gs:3630|文字列 diagnoseSetup|参照元URL・アクセス権・列の設定を確認してください。|—|—|—|—|未|未|未翻訳|
|f5672dd24fefd914|Administration.gs:3632|文字列 diagnoseSetup|評価変換 /|header|—|—|—|未|未|未翻訳|
|763c5055af06b018|Administration.gs:3632|文字列 diagnoseSetup|件は変換表にないため、そのまま本文に使います。|count|—|—|—|未|未|未翻訳|
|e82772e7710bf596|Administration.gs:3632|文字列 diagnoseSetup|元の値を使うか、評価変換表に追加するか確認してください。|—|—|—|—|未|未|未翻訳|
|1155fa84b53e8e2f|Administration.gs:3633|文字列 diagnoseSetup|診断範囲の上限|—|—|—|—|未|未|未翻訳|
|916a088852dd3214|Administration.gs:3633|文字列 diagnoseSetup|対象候補500件・読取データ行5000行までを確認しました。未確認の行があります。|—|—|—|—|未|未|未翻訳|
|cf6a910345c290ed|Administration.gs:3633|文字列 diagnoseSetup|対象や過去データを整理し、分けて確認してください。|—|—|—|—|未|未|未翻訳|
|02bef0271b55a135|Administration.gs:3634|文字列 diagnoseSetup|今回の処理対象|—|—|—|—|未|未|未翻訳|
|e75626a3e4db1bc2|Administration.gs:3634|文字列 diagnoseSetup|確認できる未処理の採点済み回答・送信待ち行がありません。|—|—|—|—|未|未|未翻訳|
|6bea5020c0b33aad|Administration.gs:3634|文字列 diagnoseSetup|回答・採点済み判定列・処理状態を確認してください。|—|—|—|—|未|未|未翻訳|
|7f7773f1b01aa78f|Administration.gs:3644|エラー assertAdminReadyForAutomation_|自動実行を開始する準備ができていません。|—|—|—|—|未|未|未翻訳|
|d2c7437cf9eff745|Administration.gs:3645|文字列 assertAdminReadyForAutomation_|設定の復旧と確認が必要です。|—|—|—|—|未|未|未翻訳|
|a2f343c679c5dbea|Administration.gs:3645|文字列 assertAdminReadyForAutomation_|を確認してください。|—|—|—|—|未|未|未翻訳|
|3fab6fa8ef0f751e|Administration.gs:3651|エラー openAdminSheet|対象のシート操作が不正です。|—|—|—|—|未|未|未翻訳|
|6b8785c0d7e4d824|Administration.gs:3653|文字列 openAdminSheet|」がありません。先に該当手順で作成してください。|label|—|—|—|未|未|未翻訳|
|2f388779186ecfdd|Administration.gs:3656|文字列 openAdminSheet|」を開きました。シートを編集後、管理画面で再読込してください。|label|—|—|—|未|未|未翻訳|
|31e36a2b1619062b|Administration.gs:3665|エラー runAdminAction|未対応の操作です。|—|—|—|—|未|未|未翻訳|
|b7a84a7726a732f8|Administration.gs:3668|エラー runAdminAction|画面を開いた後に設定が変更されました。再読込して確認してください。|—|—|—|—|未|未|未翻訳|
|ac62a7b56258574d|Administration.gs:3670|エラー runAdminAction|操作内容の確認が必要です。|—|—|—|—|未|未|未翻訳|
|5e703c8abbb505f2|Administration.gs:3671|エラー runAdminAction|確認対象のデータが変更されました。再読込して件数と内容を確認してください。|—|—|—|—|未|未|未翻訳|
|3eee321e8753ef6e|Administration.gs:3675|文字列 runAdminAction|必要なシートを準備しました（クラス一覧・生徒一覧・採点テンプレ・対応表・送信シート・エラー・システム管理）。|—|—|—|—|未|未|未翻訳|
|2c29dcdcc2f5aeeb|Administration.gs:3676|文字列 runAdminAction|クラス一覧を更新しました。シートで同期対象に1を入力してください。|—|—|—|—|未|未|未翻訳|
|fe751d6801e58767|Administration.gs:3678|文字列 runAdminAction|クラス一覧|—|—|—|—|未|未|未翻訳|
|39848a29e86508f2|Administration.gs:3678|文字列 runAdminAction|クラス一覧を整列しました。|—|—|—|—|未|未|未翻訳|
|e117d10494f7f529|Administration.gs:3679|文字列 runAdminAction|生徒一覧を整列しました。転退学者は除外(1)に1を入力すると再取得後も除外します。|—|—|—|—|未|未|未翻訳|
|b9e138c21b9520c5|Administration.gs:3682|文字列 runAdminAction|送信データの準備が終了しました。送信シートとエラーを確認してください。|—|—|—|—|未|未|未翻訳|
|13613737ab4b3cb0|Administration.gs:3690|文字列 runAdminAction|」のデータ行をクリアしました。|—|—|—|—|未|未|未翻訳|
|b422dfd877233695|Administration.gs:3704|文字列 adminUnknownTokens_|差し込み「|key|—|—|—|未|未|未翻訳|
|12b11aefaf2ed767|Administration.gs:3704|文字列 adminUnknownTokens_|」に対応する項目がありません。|key|—|—|—|未|未|未翻訳|
|7d78bae91d743a79|Administration.gs:3711|画面 previewReplyTemplate|生徒の名前|—|—|—|—|未|未|未翻訳|
|be0b292b9b6d5d41|Administration.gs:3711|文字列 previewReplyTemplate|生徒一覧の名前|—|—|—|—|未|未|未翻訳|
|c04fcd160c68d36c|Administration.gs:3711|文字列 previewReplyTemplate|山田 太郎（例）|—|—|—|—|未|未|未翻訳|
|bed0e629e81ba4fb|Administration.gs:3712|画面 previewReplyTemplate|クラス名|—|—|—|—|未|未|未翻訳|
|e711b5f5f97fd04d|Administration.gs:3712|文字列 previewReplyTemplate|送信先のクラス|—|—|—|—|未|未|未翻訳|
|dd7290dc1988cb76|Administration.gs:3712|文字列 previewReplyTemplate|サンプル授業|—|—|—|—|未|未|未翻訳|
|124bc41d5c2362fa|Administration.gs:3713|画面 previewReplyTemplate|ClassroomのコースID|—|—|—|—|未|未|未翻訳|
|89af4ef9513cca75|Administration.gs:3713|文字列 previewReplyTemplate|クラス一覧のコースID|—|—|—|—|未|未|未翻訳|
|5b07e5433fe49031|Administration.gs:3714|画面 previewReplyTemplate|送信データの番号|—|—|—|—|未|未|未翻訳|
|794a05d5d59dd43f|Administration.gs:3714|文字列 previewReplyTemplate|送信シートのNo|—|—|—|—|未|未|未翻訳|
|d7e53e7e85888cfb|Administration.gs:3719|文字列 previewReplyTemplate|フォームの「|sourceHeader|—|—|—|未|未|未翻訳|
|1cf37031075cb19d|Administration.gs:3719|文字列 previewReplyTemplate|」列|sourceHeader|—|—|—|未|未|未翻訳|
|929d7c729a9101e6|Administration.gs:3720|文字列 previewReplyTemplate|（変換先未設定）|—|—|—|—|未|未|未翻訳|
|005673a5de3d52b4|Administration.gs:3720|文字列 previewReplyTemplate|」の回答例|sourceHeader|—|—|—|未|未|未翻訳|
|a103ecd44770edf8|Administration.gs:3725|文字列 previewReplyTemplate|さんへ(個別メッセージ)\n\n|student_name, body|—|—|—|未|未|未翻訳|
|797e182b6abaa2d3|Administration.gs:3742|エラー buildSettingsProfile_|保存済みのひな形フォームURLがありません。「フォームを準備」でひな形からフォームを作成してください。|—|—|—|—|未|未|未翻訳|
|ffb6b670572da857|Administration.gs:3751,3752,3752|文字列 configurationFilename_|運用|—|—|—|—|未|未|未翻訳|
|b34555898f1e818b|Administration.gs:3759|エラー requireConfigurationKind_|設定ファイルの種類を選んでください。|—|—|—|—|未|未|未翻訳|
|3da42e222d6bc697|Administration.gs:3764|エラー detectConfigurationKind_|設定JSONは1MiB以内にしてください。|—|—|—|—|未|未|未翻訳|
|6f62fe1f0cee3c7d|Administration.gs:3766,3835|エラー detectConfigurationKind_|JSONを読み取れません。書き出したファイルを選んでください。|—|—|—|—|未|未|未翻訳|
|af554169f6ed5cd3|Administration.gs:3767,3836,3989,3990|文字列 detectConfigurationKind_|設定JSON|—|—|—|—|未|未|未翻訳|
|f8193279768d23dc|Administration.gs:3768|文字列 detectConfigurationKind_|設定JSONの種類を判定できません。turretから書き出したファイルを選んでください。|—|—|—|—|未|未|未翻訳|
|5e23d971e2e39b26|Administration.gs:3803|エラー exportConfigurationFile|設定ファイルが大きすぎます。個別の出力、または内容の整理を行ってください。|—|—|—|—|未|未|未翻訳|
|23a570ad812bd750|Administration.gs:3811,3814|文字列 parseConfigurationScoring_|採点設定|—|—|—|—|未|未|未翻訳|
|ae8ed274ca2abc31|Administration.gs:3822,3823|文字列 parseConfigurationTemplates_|採点テンプレパック|—|—|—|—|未|未|未翻訳|
|40d570aa16ab41ee|Administration.gs:3833|文字列 parseConfigurationFile_|管理設定JSONは128KiB以内にしてください。|—|—|—|—|未|未|未翻訳|
|5db021c584f71b82|Administration.gs:3833|文字列 parseConfigurationFile_|設定JSONは1MiB以内にしてください。|—|—|—|—|未|未|未翻訳|
|9dfc81290a352972|Administration.gs:3839|文字列 parseConfigurationFile_|一括設定JSON|—|—|—|—|未|未|未翻訳|
|cae80611fe1dad10|Administration.gs:3840|エラー parseConfigurationFile_|未対応の一括設定JSONの形式またはバージョンです。|—|—|—|—|未|未|未翻訳|
|bf21d858acc57497|Administration.gs:3845|エラー parseConfigurationFile_|採点設定で選択したテンプレートがパッケージにありません:|ruleTemplateId|—|—|—|未|未|未翻訳|
|038c373f3d2b3b18|Administration.gs:3868|エラー configurationIncomingTemplates_|同名のテンプレートがあります:|name|—|—|—|未|未|未翻訳|
|b170924697dad73d|Administration.gs:3885,4034|文字列 inspectConfigurationFile|フォーム回答スプレッドシートのURL|—|—|—|—|未|未|未翻訳|
|7b8840a2a57105cd|Administration.gs:3886,4035|文字列 inspectConfigurationFile|ひな形フォームのURL|—|—|—|—|未|未|未翻訳|
|d203795bd138adb5|Administration.gs:3887,4036|文字列 inspectConfigurationFile|通知先メール|—|—|—|—|未|未|未翻訳|
|578d660295c99c7f|Administration.gs:3888|文字列 inspectConfigurationFile|管理設定を置き換えます。取り込み項目|length|—|—|—|未|未|未翻訳|
|0385e0a155d0602b|Administration.gs:3888,4037|文字列 inspectConfigurationFile|件／本文|length, length|—|—|—|未|未|未翻訳|
|be18541364516312|Administration.gs:3888,4037|文字列 inspectConfigurationFile|文字／|length|—|—|—|未|未|未翻訳|
|e82d52981d2792ff|Administration.gs:3888|文字列 inspectConfigurationFile|も置き換えます。|—|—|—|—|未|未|未翻訳|
|40db2a10fd456f75|Administration.gs:3888|文字列 inspectConfigurationFile|フォームのURL・通知先メールは保持します。|—|—|—|—|未|未|未翻訳|
|a22f63f324a2b911|Administration.gs:3889|文字列 inspectConfigurationFile|自動実行を停止してから適用してください。適用しても自動実行は開始しません。|—|—|—|—|未|未|未翻訳|
|1d1409878747ed29|Administration.gs:3892|文字列 inspectConfigurationFile|採点設定を置き換えます。テンプレート：|—|—|—|—|未|未|未翻訳|
|37398acc45e88805|Administration.gs:3892|文字列 inspectConfigurationFile|未選択|—|—|—|—|未|未|未翻訳|
|b2b055a100f321ff|Administration.gs:3893|文字列 inspectConfigurationFile|採点画面の未保存の設定を先に保存してください。適用後は採点画面を開き直し、列設定を確認してください。|—|—|—|—|未|未|未翻訳|
|642f180a9b9b65a0|Administration.gs:3894|文字列 inspectConfigurationFile|選択したテンプレートは読み込み先にありません。テンプレパックも読み込んでください。|—|—|—|—|未|未|未翻訳|
|c89a03adb811f00d|Administration.gs:3898|文字列 inspectConfigurationFile|採点テンプレート|length|—|—|—|未|未|未翻訳|
|4110191cbfa99ddb|Administration.gs:3898|文字列 inspectConfigurationFile|件を|length|—|—|—|未|未|未翻訳|
|4285118d9b125c0a|Administration.gs:3898|文字列 inspectConfigurationFile|適用し、既存のテンプレートをすべて置き換えます。|—|—|—|—|未|未|未翻訳|
|e0164e31440c3c10|Administration.gs:3898|文字列 inspectConfigurationFile|追加します。同名のテンプレートは追加できません。|—|—|—|—|未|未|未翻訳|
|0a47b014fab94c16|Administration.gs:3899|文字列 inspectConfigurationFile|テンプレ編集画面の未保存の内容を先に保存してください。適用後はシートから再読込してください。|—|—|—|—|未|未|未翻訳|
|e8cb23c8f6ec4f37|Administration.gs:3915|エラー applyConfigurationFile|確認後にファイルまたは設定が変更されました。再読み込みしてから適用してください。|—|—|—|—|未|未|未翻訳|
|d027c796ef5dbe53|Administration.gs:3921,4050|エラー applyConfigurationFile|別の管理者が自動実行を管理しています。同じ管理者アカウントで設定を適用してください。|—|—|—|—|未|未|未翻訳|
|5528bcf6635815e5|Administration.gs:3922,4052|エラー applyConfigurationFile|設定JSONを適用する前に、自動実行を停止してください。|—|—|—|—|未|未|未翻訳|
|9b56a9fe20820033|Administration.gs:3925|エラー applyConfigurationFile|管理設定はUTF-8で8,000バイト以内にしてください。|—|—|—|—|未|未|未翻訳|
|cb885c83ad3f9d7d|Administration.gs:3931|エラー applyConfigurationFile|採点テンプレートに不正な条件があります。|—|—|—|—|未|未|未翻訳|
|3501f60351e4f1ac|Administration.gs:3948,4065|エラー applyConfigurationFile|ひな形フォームURLの保存を確認できません。|—|—|—|—|未|未|未翻訳|
|7756281f0acdecba|Administration.gs:3954|エラー applyConfigurationFile|採点設定の保存を確認できません。|—|—|—|—|未|未|未翻訳|
|73509132ac62e55c|Administration.gs:3962|エラー applyConfigurationFile|復元値が一致しません|—|—|—|—|未|未|未翻訳|
|d7767259025c413c|Administration.gs:3967|エラー applyConfigurationFile|設定JSONの適用に失敗し、復旧も完了していません。自動実行を停止し、設定JSONと内部設定を確認してください。|error|—|—|—|未|未|未翻訳|
|88d939790ed70903|Administration.gs:3971|画面 applyConfigurationFile|設定JSONを適用しました。|—|—|—|—|未|未|未翻訳|
|3c0e421bfdc52d08|Administration.gs:3971|文字列 applyConfigurationFile|自動実行は開始していません。|—|—|—|—|未|未|未翻訳|
|90981a31a67cf32f|Administration.gs:3971|文字列 applyConfigurationFile|各画面で設定を再読み込みしてください。|—|—|—|—|未|未|未翻訳|
|b813d4a7bcbb60ed|Administration.gs:3976|文字列 requireProfileObject_|はオブジェクトで指定してください。|label|—|—|—|未|未|未翻訳|
|1e1f333fb771d4c2|Administration.gs:3981|文字列 profileKeys_|に未対応の項目があります:|label, key|—|—|—|未|未|未翻訳|
|34848f939b974f62|Administration.gs:3986|エラー parseSettingsProfile_|設定JSONは128KB以内のテキストで指定してください。|—|—|—|—|未|未|未翻訳|
|0d3a30de682a6e6d|Administration.gs:3988|エラー parseSettingsProfile_|JSONを読み取れません。設定書き出しで作成したファイルを選んでください。|—|—|—|—|未|未|未翻訳|
|fbc9544c72475ae4|Administration.gs:3992|エラー parseSettingsProfile_|未対応の設定ファイル、またはバージョンです。|—|—|—|—|未|未|未翻訳|
|246c206e26524fd0|Administration.gs:3993|エラー parseSettingsProfile_|接続先を含む設定か指定されていません。|—|—|—|—|未|未|未翻訳|
|55abd7f015caf2b2|Administration.gs:3994|エラー parseSettingsProfile_|新しい設定JSONでは接続先を個別に選んでください。|—|—|—|—|未|未|未翻訳|
|1a12b72db0eb4cd1|Administration.gs:3996,4000|文字列 parseSettingsProfile_|設定|—|—|—|—|未|未|未翻訳|
|a50fffaa978d5fa7|Administration.gs:4002|エラー parseSettingsProfile_|設定の項目がありません:|key|—|—|—|未|未|未翻訳|
|7235c8b3d30a8abf|Administration.gs:4004|エラー parseSettingsProfile_|取り込み項目fieldsは配列で指定してください。|—|—|—|—|未|未|未翻訳|
|e7d68a3a247aa61e|Administration.gs:4006,4007|文字列 parseSettingsProfile_|取り込み項目|—|—|—|—|未|未|未翻訳|
|548ecc95d648d7cd|Administration.gs:4010|エラー parseSettingsProfile_|フォームURLと通知先は配列で指定してください。|—|—|—|—|未|未|未翻訳|
|344d1de0649944b9|Administration.gs:4013|エラー parseSettingsProfile_|通知先メールは配列で指定してください。|—|—|—|—|未|未|未翻訳|
|8b07a5f536d65076|Administration.gs:4015,4016|文字列 parseSettingsProfile_|自動実行時間|—|—|—|—|未|未|未翻訳|
|2fec3e3babe04d37|Administration.gs:4037|文字列 inspectSettingsProfile|取り込み項目|length|—|—|—|未|未|未翻訳|
|5be164edd1178728|Administration.gs:4038|文字列 inspectSettingsProfile|も置き換えます|—|—|—|—|未|未|未翻訳|
|74a71d17ed3fd30e|Administration.gs:4038|文字列 inspectSettingsProfile|フォームのURL・通知先メールは保持します|—|—|—|—|未|未|未翻訳|
|478150f2e060ff34|Administration.gs:4040|文字列 inspectSettingsProfile|適用しても自動実行は開始しません。実行中の自動処理がある場合は、先に停止してください。|—|—|—|—|未|未|未翻訳|
|08e5a7e7147e6fc2|Administration.gs:4047|エラー applySettingsProfile|設定が変更されました。再読込してから適用してください。|—|—|—|—|未|未|未翻訳|
|5ba62b78509d0c8c|Administration.gs:4071|文字列 applySettingsProfile|。ひな形フォームURLの復元にも失敗しました。設定を確認してください。|—|—|—|—|未|未|未翻訳|
|f746739850f3b599|Administration.gs:4074|文字列 applySettingsProfile|。希望時刻の復元にも失敗しました。再読込して自動実行設定を確認してください。|—|—|—|—|未|未|未翻訳|
|4a2a60337790ea19|Administration.gs:4078|画面 applySettingsProfile|設定JSONを適用しました。自動実行は開始していません。各手順の設定を確認してください。|—|—|—|—|未|未|未翻訳|
|cbdebd84de490a29|Administration.gs:4102|エラー readManagedFormSchedule_|受付終了タイマーの登録情報を読めません。|—|—|—|—|未|未|未翻訳|
|dbe7dfcdd5c24357|Administration.gs:4103|エラー readManagedFormSchedule_|受付終了タイマーの登録情報が不正です。|—|—|—|—|未|未|未翻訳|
|4cbdc328ecccdeba|Administration.gs:4109|エラー assertManagedFormScheduleOwner_|別の運用の受付終了タイマーです。|—|—|—|—|未|未|未翻訳|
|8f6f606295cca51b|Administration.gs:4118|エラー ensureManagedFormScheduleTrigger_|受付終了タイマーの作成結果が未確認です。Apps Scriptの未登録トリガーを確認してから修復してください。|—|—|—|—|未|未|未翻訳|
|78b4b3ee11056417|Administration.gs:4124|エラー ensureManagedFormScheduleTrigger_|受付終了タイマーの保存結果が未確認です。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|c76a07ebf61704bf|Administration.gs:4134|画面 ensureManagedPublicationTimer_|予約投稿の確認タイマーを起動できません。「タイマーを修復」を実行してください。|—|—|—|—|未|未|未翻訳|
|0308db858776157b|Administration.gs:4140|画面 getManagedFormScheduleSummary_|予約投稿または受付終了の実行時に専用タイマーを登録します。|—|—|—|—|未|未|未翻訳|
|cc4550122800dcf9|Administration.gs:4142|画面 getManagedFormScheduleSummary_|受付終了タイマーを設定した管理者・運用で確認してください。|—|—|—|—|未|未|未翻訳|
|ea8577cbb99f9a52|Administration.gs:4144|文字列 getManagedFormScheduleSummary_|予約投稿の公開状態と受付開始・終了を約5分間隔で確認します。実行時刻は遅れる場合があります。|—|—|—|—|未|未|未翻訳|
|ddb2a6bb44d379fd|Administration.gs:4144|文字列 getManagedFormScheduleSummary_|予約確認・受付終了タイマーが見つかりません。「タイマーを修復」を実行してください。|—|—|—|—|未|未|未翻訳|
|4fcb296d751b775c|Administration.gs:4163|エラー managedFormScheduleTick_|フォームが受付中のままです。|—|—|—|—|未|未|未翻訳|
|1de2214b758b47a3|Administration.gs:4184|文字列 managedFormScheduleTick_|資料の予約状態を確認できません。|minutes|—|—|—|未|未|未翻訳|
|a08672bdc8b336b5|Administration.gs:4184|文字列 managedFormScheduleTick_|分後に再確認します。|minutes|—|—|—|未|未|未翻訳|
|005a50667afbf401|Administration.gs:4208|エラー ensureManagedResponseTrigger_|別の運用の回答トリガーが登録されています。|—|—|—|—|未|未|未翻訳|
|9a9cf76e5f418c6d|Administration.gs:4211|エラー ensureManagedResponseTrigger_|回答トリガーの作成結果を確認してください。Apps Scriptで残った未登録トリガーを確認・削除してから再実行してください。|—|—|—|—|未|未|未翻訳|
|f7a8952ec6bc9906|Administration.gs:4246|エラー validateAutomationSchedule_|自動実行の時刻設定が不正です。|—|—|—|—|未|未|未翻訳|
|867f4d6cc58b20db|Administration.gs:4249|エラー validateAutomationSchedule_|時刻は0〜23の整数で入力してください。|—|—|—|—|未|未|未翻訳|
|bf5ea115cf5952e7|Administration.gs:4252|エラー validateAutomationSchedule_|リマインダーの有効・無効を選択してください。|—|—|—|—|未|未|未翻訳|
|139e8cd6b7e66485|Administration.gs:4254|エラー validateAutomationSchedule_|時間帯は送信データ準備、送信、リマインダーの順に重ならないよう設定してください。|—|—|—|—|未|未|未翻訳|
|1a76efc316eb1cce|Administration.gs:4256|エラー validateAutomationSchedule_|通知詳細の設定が不正です。|—|—|—|—|未|未|未翻訳|
|ce6209e390cf877a|Administration.gs:4268|エラー readAutomationRecord_|自動実行の保存情報を読めません。管理者に確認してください。|—|—|—|—|未|未|未翻訳|
|78f99b783e879809|Administration.gs:4270|エラー readAutomationRecord_|自動実行の保存情報が不正です。管理者に確認してください。|—|—|—|—|未|未|未翻訳|
|de98bceab960cf6a|Administration.gs:4305|エラー writeAutomationRecord_|自動実行の保存結果を確認できません。画面を再読込して状態を確認してください。|—|—|—|—|未|未|未翻訳|
|92714ea707624a79|Administration.gs:4309|エラー writeAutomationRecord_|自動実行の設定を保存できませんでした。画面を再読込して再実行してください。|—|—|—|—|未|未|未翻訳|
|48935e6b42fce3e0|Administration.gs:4314|エラー assertAutomationRevision_|自動実行の設定が別の操作で変更されました。画面を再読込してください。|—|—|—|—|未|未|未翻訳|
|cb7a5687d47e9b33|Administration.gs:4319|エラー assertAutomationOwner_|別の管理者が自動実行を管理しています。同じ管理者アカウントで操作してください。|—|—|—|—|未|未|未翻訳|
|b2d1bd77e3c00023|Administration.gs:4343|エラー reminderRecipients_|通知先メールアドレスを確認してください。|—|—|—|—|未|未|未翻訳|
|094b6b9abca5a07c|Administration.gs:4375|通知 reminderWarning_|通知先の再確認が必要です。「開始・変更」で反映してください。|—|—|—|—|未|未|未翻訳|
|80977dd594b065c1|Administration.gs:4377|通知 reminderWarning_|通知トリガーが見つかりません。「開始・変更」で作り直してください。|—|—|—|—|未|未|未翻訳|
|ee094c9b3f0c75da|Administration.gs:4380|通知 reminderWarning_|通知の送信記録を確認できないため、再送を停止しています。実行履歴と送信済みメールを確認してください。|—|—|—|—|未|未|未翻訳|
|c3c0b5ce21931fe7|Administration.gs:4382,4383|通知 reminderWarning_|通知の送信結果不明です。同日中の再送を止めています。|—|—|—|—|未|未|未翻訳|
|06ff94b8582f4bca|Administration.gs:4383|通知 reminderWarning_|通知の実行に失敗しました。|—|—|—|—|未|未|未翻訳|
|ab36928f790e3e19|Administration.gs:4388|通知 reminderWarning_|直近の通知が未実行です。|—|—|—|—|未|未|未翻訳|
|c216075a27019079|Administration.gs:4398|文字列 getAutomationStateUnlocked_|実行時刻はAsia/Tokyoの指定した時台です。分単位の定刻は保証されません。|—|—|—|—|未|未|未翻訳|
|21295c51960537da|Administration.gs:4399|文字列 getAutomationStateUnlocked_|他のアカウントが作成したトリガーは確認できません。管理者を一人に決め、他のアカウントの旧トリガーは各作成者が停止してください。|—|—|—|—|未|未|未翻訳|
|81dd8f0b32f0ac33|Administration.gs:4401|文字列 getAutomationStateUnlocked_|別の管理者の自動実行設定です。開始・変更・停止はその管理者アカウントで行ってください。|—|—|—|—|未|未|未翻訳|
|70e64f4942cebfdd|Administration.gs:4403|文字列 getAutomationStateUnlocked_|保存した時間帯と稼働中の時間帯が異なります。「開始・変更」で反映してください。|—|—|—|—|未|未|未翻訳|
|8c0e7da4ecd2aeac|Administration.gs:4409|文字列 getAutomationStateUnlocked_|旧処理のトリガーが|legacyCount|—|—|—|未|未|未翻訳|
|d68d8e3ea0f9e035|Administration.gs:4409|文字列 getAutomationStateUnlocked_|件あります。切り替える場合は旧トリガーの置換を確認してください。|legacyCount|—|—|—|未|未|未翻訳|
|cc9b26ab983e55a0|Administration.gs:4410|文字列 getAutomationStateUnlocked_|無効な管理用トリガーが残っています。実行は抑止されています。開始・変更または停止で削除を再試行できます。|—|—|—|—|未|未|未翻訳|
|47bc4b798034f298|Administration.gs:4412|文字列 getAutomationStateUnlocked_|稼働予定のトリガーが見つかりません。「開始・変更」で作り直してください。|—|—|—|—|未|未|未翻訳|
|2c2ccd855a08108b|Administration.gs:4415|文字列 getAutomationStateUnlocked_|最近の実行結果を読み取れませんでした。|—|—|—|—|未|未|未翻訳|
|b7fc780743474352|Administration.gs:4437|エラー configureAutomation|画面を開いた後に送信設定が変更されました。再読込して内容を確認してください。|—|—|—|—|未|未|未翻訳|
|4c2737f7b2bb28fe|Administration.gs:4446|エラー configureAutomation|通知の運用先を確認してください。|—|—|—|—|未|未|未翻訳|
|30534be6aad2229e|Administration.gs:4449|エラー configureAutomation|旧トリガーの置換確認が必要です。対象を確認してから切り替えてください。|—|—|—|—|未|未|未翻訳|
|0bf5d0d3d94be9f4|Administration.gs:4458|エラー configureAutomation|自動実行トリガーの作成に失敗しました。新しいトリガーは有効化していません。画面を再読込してください。|—|—|—|—|未|未|未翻訳|
|9724e7713e831c8c|Administration.gs:4463|エラー configureAutomation|旧トリガーを一部削除できませんでした。新しい自動実行は有効化していません。削除済みの旧時間帯は復元できないため、残った旧トリガーを確認して切り替えを再実行してください。|—|—|—|—|未|未|未翻訳|
|4446ff3a1f4ae5d8|Administration.gs:4474|文字列 configureAutomation|旧トリガーは削除済みで時間帯を復元できません。状態を確認して開始を再実行してください。|message|—|—|—|未|未|未翻訳|
|6c1d79820d7fb68f|Administration.gs:4500|文字列 stopAutomation|旧トリガーを一部停止できませんでした。旧処理が動く可能性があります。残った旧トリガーを停止してください。|—|—|—|—|未|未|未翻訳|
|e68139244af39d30|Administration.gs:4507|文字列 automationErrorRowCount_|エラー|—|—|—|—|未|未|未翻訳|
|de36f97f39cdc0f2|Administration.gs:4518|文字列 recordAutomationRun_|処理が完了しました。処理対象の状態とエラーシートも確認してください。|—|—|—|—|未|未|未翻訳|
|706bdc283f589702|Administration.gs:4518|文字列 recordAutomationRun_|処理に失敗しました。Apps Scriptの実行履歴とエラーシートを確認してください。|—|—|—|—|未|未|未翻訳|
|3afc91603f964f1c|Administration.gs:4525|文字列 recordAutomationRun_|送信成功：|sent|—|—|—|未|未|未翻訳|
|e282d2ca65929154|Administration.gs:4525|文字列 recordAutomationRun_|件、エラー：|errors|—|—|—|未|未|未翻訳|
|f185d2427b14ca32|Administration.gs:4525|文字列 recordAutomationRun_|件、要確認：|reviews|—|—|—|未|未|未翻訳|
|3d61117166f263c4|Administration.gs:4525|文字列 recordAutomationRun_|件。送信シートとエラーシートで確認してください。|—|—|—|—|未|未|未翻訳|
|0ecb4a52135ff56e|Administration.gs:4530|文字列 recordAutomationRun_|定期メールを送信しました。|—|—|—|—|未|未|未翻訳|
|a3dd893d36d97e45|Administration.gs:4530|文字列 recordAutomationRun_|通知対象なし（0件）。|—|—|—|—|未|未|未翻訳|
|bf1675306a78a1e9|Administration.gs:4530|文字列 recordAutomationRun_|送信結果不明のため同日中の再送を止めています。|—|—|—|—|未|未|未翻訳|
|a9a5fb92c4ac9322|Administration.gs:4530|文字列 recordAutomationRun_|通知先の再確認が必要です。自動実行で開始・変更を行ってください。|—|—|—|—|未|未|未翻訳|
|d52ea9b751d2a041|Administration.gs:4533|文字列 recordAutomationRun_|ロック競合のため未実行です。|—|—|—|—|未|未|未翻訳|
|6c63c13f1d6d2fca|Administration.gs:4535|文字列 recordAutomationRun_|完了|completed|—|—|—|未|未|未翻訳|
|a7d7baba28feb181|Administration.gs:4535|文字列 recordAutomationRun_|件、保留|completed, pending|—|—|—|未|未|未翻訳|
|409c7d456bb86ddb|Administration.gs:4535|文字列 recordAutomationRun_|件、|pending, remainingDeliveryText_|—|—|—|未|未|未翻訳|
|16b6009d04ef2ffa|Administration.gs:4536|文字列 recordAutomationRun_|当日の準備が未実行です。|—|—|—|—|未|未|未翻訳|
|1fe4f9fb9fe139cd|Administration.gs:4541|文字列 recordAutomationRun_|エラー記録を確認できませんでした。保守画面で状態を確認してください。|—|—|—|—|未|未|未翻訳|
|8cc1b99b0fbd7b4b|Administration.gs:4541|文字列 recordAutomationRun_|新しいエラー記録が|errorDelta|—|—|—|未|未|未翻訳|
|e46cb14cdf6b6c5e|Administration.gs:4541|文字列 recordAutomationRun_|件あります。保守画面で確認してください。|errorDelta|—|—|—|未|未|未翻訳|
|785946a7432d945a|Administration.gs:4567|文字列 automationRuns_|日付が変わったため当日の再開を停止しました。未着手|—|—|—|—|未|未|未翻訳|
|d50fbc7823a123de|Administration.gs:4567|文字列 automationRuns_|件。|—|—|—|—|未|未|未翻訳|
|09154ce479dae542|Administration.gs:4582|エラー scheduleDailyTicket_|日付変更|—|—|—|—|未|未|未翻訳|
|1f99c33186f0fa44|Administration.gs:4590|文字列 scheduleDailyTicket_|再試行の予約に失敗しました。|—|—|—|—|未|未|未翻訳|
|52c0f2437f652aca|Administration.gs:4629|画面 runManagedAutomation_|ロック競合のため未実行です。|—|—|—|—|未|未|未翻訳|
|e47d5b48038cc3cd|Administration.gs:4635|文字列 runManagedAutomation_|再試行の上限です。|—|—|—|—|未|未|未翻訳|
|371f514eefd5ff61|Administration.gs:4676|文字列 runManagedAutomation_|進捗がないため停止しました。|—|—|—|—|未|未|未翻訳|
|62040684f0cc1ead|Administration.gs:4677|文字列 runManagedAutomation_|同日の再開上限です。|—|—|—|—|未|未|未翻訳|
|0fa42fc5ff013255|Administration.gs:4679|文字列 runManagedAutomation_|再開予約に失敗しました。|—|—|—|—|未|未|未翻訳|
|ac925ce590755261|Administration.gs:4689|文字列 runManagedAutomation_|同じ自動処理が連続して失敗しています。|—|—|—|—|未|未|未翻訳|

## Setting.html の移行候補（1121件）

|ID|出典|利用場面|原文|変数|日本語修正|英語案|監査版|Neon|Opus|採否|
|---|---|---|---|---|---|---|---|---|---|---|
|ae688e698ef2e8b1|Setting.html:4,534|画面|自動送信の設定と管理|—|—|—|—|未|未|未翻訳|
|109eedce84479c2c|Setting.html:534|aria-label|管理メニュー|—|—|—|—|未|未|未翻訳|
|bb710d142533955a|Setting.html:535|aria-label|設定の手順|—|—|—|—|未|未|未翻訳|
|bd59fed4c8b6f93c|Setting.html:534|画面|採点画面|—|—|—|—|未|未|未翻訳|
|97c6f76da6139ed4|Setting.html:534|画面|運用スプレッドシート|—|—|—|—|未|未|未翻訳|
|eb01ce50cc5e7f37|Setting.html:534|画面|設定を保存・出力|—|—|—|—|未|未|未翻訳|
|ef0fd13e9febbea3|Setting.html:534|画面|状態を更新|—|—|—|—|未|未|未翻訳|
|d877170afe2ed7b0|Setting.html:534,1003,2806|画面|閉じる|—|—|—|—|未|未|未翻訳|
|94ce03a76a42502a|Setting.html:534|画面|設定|—|—|—|—|未|未|未翻訳|
|e825b1e8bf4f9cb0|Setting.html:534|画面|管理|—|—|—|—|未|未|未翻訳|
|29ce302d5ded9bd8|Setting.html:534|画面|成績出力|—|—|—|—|未|未|未翻訳|
|7942e7d5f0ab8cf0|Setting.html:535|画面|セットアップガイド|—|—|—|—|未|未|未翻訳|
|45a44a97b0267f10|Setting.html:535|画面|途中まででも保存できます。|—|—|—|—|未|未|未翻訳|
|bc448723894df06f|Setting.html:535|画面|毎日の操作は必要ありません。|—|—|—|—|未|未|未翻訳|
|9698cce069ffba92|Setting.html:535|画面|設定とシートの状態を読み込んでいます…|—|—|—|—|未|未|未翻訳|
|99c5e181bf314fc4|Setting.html:536|画面|保存済みの設定を確認しています|—|—|—|—|未|未|未翻訳|
|acc4244a276f854f|Setting.html:536|画面|Classroom 自動送信|—|—|—|—|未|未|未翻訳|
|c495f0cbd7f91da3|Setting.html:537|画面|対象と影響を確認しました|—|—|—|—|未|未|未翻訳|
|3e5d3a2e05e82412|Setting.html:537|画面|キャンセル|—|—|—|—|未|未|未翻訳|
|2666097d471d80da|Setting.html:537|画面|実行する|—|—|—|—|未|未|未翻訳|
|b4ef1b8197d45b56|Setting.html:542|画面|シートを準備|—|—|—|—|未|未|未翻訳|
|9ad0aa4fd1b00161|Setting.html:542|画面|新規作成・JSONの再利用|—|—|—|—|未|未|未翻訳|
|604367a48a24ae22|Setting.html:543|画面|クラスと生徒|—|—|—|—|未|未|未翻訳|
|3b50f3ce5d994550|Setting.html:543|画面|対象の選択・名簿の取得|—|—|—|—|未|未|未翻訳|
|1d2da1a03a360cca|Setting.html:544,729|画面|フォームを準備|—|—|—|—|未|未|未翻訳|
|9aee8d155b2f1fcc|Setting.html:544|画面|ひな形・クラス別作成|—|—|—|—|未|未|未翻訳|
|599e10e46e293702|Setting.html:545|画面|列の設定|—|—|—|—|未|未|未翻訳|
|47f3366e88b8ca81|Setting.html:545|画面|追加・順序・変換|—|—|—|—|未|未|未翻訳|
|144a5795b4d822d6|Setting.html:546|画面|回答先と通知先|—|—|—|—|未|未|未翻訳|
|081ec35224aedaed|Setting.html:546|画面|接続状況と定期メール|—|—|—|—|未|未|未翻訳|
|425e318477bf70ad|Setting.html:547|画面|メッセージ|—|—|—|—|未|未|未翻訳|
|30fdbc0897a5e01a|Setting.html:547|画面|本文と差し込み|—|—|—|—|未|未|未翻訳|
|861fd14e2e6308f7|Setting.html:548|画面|資料を投稿|—|—|—|—|未|未|未翻訳|
|c6bc9f47cffe09fd|Setting.html:548|画面|配布・受付管理|—|—|—|—|未|未|未翻訳|
|905be970a65f39b5|Setting.html:549|画面|自動実行|—|—|—|—|未|未|未翻訳|
|acb498c723177cd4|Setting.html:549|画面|日本時間・開始と停止|—|—|—|—|未|未|未翻訳|
|50e0efff6654dd67|Setting.html:556,715,908|文字列 progressFor|未確認|—|—|—|—|未|未|未翻訳|
|aa9e7c5d340124eb|Setting.html:559|文字列 visibleProgress|列の設定を再開してください。|—|—|—|—|未|未|未翻訳|
|38069ec7087c50fa|Setting.html:560|文字列 visibleProgress|最新情報を取得できません。手順を開いて再取得してください。|—|—|—|—|未|未|未翻訳|
|596777f6dce49bf6|Setting.html:595|文字列 updateTemplatePreview|本文は空です。|—|—|—|—|未|未|未翻訳|
|0b0339cd870995b2|Setting.html:595|文字列 updateTemplatePreview|プレビューを更新できませんでした。|—|—|—|—|未|未|未翻訳|
|621907e725732f7e|Setting.html:595,889|文字列 updateTemplatePreview|仕上がりを更新しています…|—|—|—|—|未|未|未翻訳|
|faa6dc8d3968cea1|Setting.html:597|文字列 updateTemplatePreview|入力に合わせて自動更新します。|—|—|—|—|未|未|未翻訳|
|dd0064a317ed5830|Setting.html:597|文字列 updateTemplatePreview|プレビューを更新中…|—|—|—|—|未|未|未翻訳|
|c348902b5147eb70|Setting.html:623|文字列 scheduleTemplatePreview|プレビューを更新できませんでした：|—|—|—|—|未|未|未翻訳|
|4a243a4e6d16591f|Setting.html:623|文字列 scheduleTemplatePreview|。「プレビューを更新」で再試行できます。|—|—|—|—|未|未|未翻訳|
|395c3fbd27948d79|Setting.html:630|画面 offerSettingsDownload|設定JSONを保存|—|—|—|—|未|未|未翻訳|
|ac3c3e6c0ea1eae5|Setting.html:634|文字列 offerSettingsDownload|\n入力中の内容は保持しています。内容を確認して再実行してください。|—|—|—|—|未|未|未翻訳|
|ea065f274d8829fb|Setting.html:638|動的HTML helpButton|の説明|—|—|—|—|未|未|未翻訳|
|e32c2831f70c8863|Setting.html:667|文字列 sheetButton|シートを開く|—|—|—|—|未|未|未翻訳|
|b26442fe2f6b7e36|Setting.html:669|title sheetButton|先に対象シートを作成してください|—|—|—|—|未|未|未翻訳|
|198111e4ac68a9d2|Setting.html:677|画面 saveFooter|この手順を保存|—|—|—|—|未|未|未翻訳|
|e23db3b1a7266dbf|Setting.html:677|ヘルプ saveFooter|設定の保存|—|—|—|—|未|未|未翻訳|
|e8a7f7783afc3c14|Setting.html:677|ヘルプ saveFooter|未完成でも保存できます。|—|—|—|—|未|未|未翻訳|
|ea77e9fd1b9a1108|Setting.html:677|画面 saveFooter|入力を戻す|—|—|—|—|未|未|未翻訳|
|18868e560caa358f|Setting.html:680|文字列 headerOptions|管理|—|—|—|—|未|未|未翻訳|
|10f9d97d1d0a1c54|Setting.html:680,753,1279,1316,2599|文字列 headerOptions|送信状態|—|—|—|—|未|未|未翻訳|
|46a86a9ef97f4c97|Setting.html:682|動的HTML headerOptions|列を選択|—|—|—|—|未|未|未翻訳|
|dd679067e049c4ca|Setting.html:682|動的HTML headerOptions|＋ 新規作成…|—|—|—|—|未|未|未翻訳|
|eafa78b06ee7593f|Setting.html:712|aria-label render|未保存|—|—|—|—|未|未|未翻訳|
|82de0187401f506f|Setting.html:715|文字列 render|設定済み|—|—|—|—|未|未|未翻訳|
|5a3dd8566d6ac01f|Setting.html:715|文字列 render|未完了|—|—|—|—|未|未|未翻訳|
|2fdb3183e7811914|Setting.html:715,908,908,915,916,1015,1068,2837|文字列 render|要確認|—|—|—|—|未|未|未翻訳|
|0f26b7f5d330c0f7|Setting.html:715|画面 render|次へ：|steps|—|—|—|未|未|未翻訳|
|13ceaad80b53873f|Setting.html:718|動的HTML render|設定の復旧が必要です|esc|—|—|—|未|未|未翻訳|
|f9d01cdbb682cb7c|Setting.html:718|文字列 render|直前の保存を完全に復旧できませんでした。内部設定と設定JSONを確認してください。|—|—|—|—|未|未|未翻訳|
|f16188faffd32497|Setting.html:718|動的HTML render|自動実行の停止は「自動実行を設定」から行えます。|—|—|—|—|未|未|未翻訳|
|3b3c78ae15863844|Setting.html:725|画面 renderStep|必要なシートを準備|—|—|—|—|未|未|未翻訳|
|2a98edd45edef4c3|Setting.html:725|画面 renderStep|前の設定を再利用(JSON)|—|—|—|—|未|未|未翻訳|
|071a6ad2d8c645b6|Setting.html:726,2917|文字列 renderStep|クラス|—|—|—|—|未|未|未翻訳|
|90f95e3963125181|Setting.html:726|文字列 renderStep|選択中|—|—|—|—|未|未|未翻訳|
|8fc647f71746e9c3|Setting.html:726|文字列 renderStep|生徒|—|—|—|—|未|未|未翻訳|
|da176cd89a262a7e|Setting.html:726|文字列 renderStep|1　クラス一覧を取得|—|—|—|—|未|未|未翻訳|
|9b68b64f4c87c5cf|Setting.html:726|文字列 renderStep|取得時にクラス名の数字順で整列します。|—|—|—|—|未|未|未翻訳|
|052a09cd003bb6f7|Setting.html:726|文字列 renderStep|取得・更新|—|—|—|—|未|未|未翻訳|
|f26ad89718040bf2|Setting.html:726|動的HTML renderStep|2　対象クラスを選択|sheetButton|—|—|—|未|未|未翻訳|
|fbf913035252cc8c|Setting.html:726|動的HTML renderStep|シートの「同期対象(1)」に 1 を入力|sheetButton|—|—|—|未|未|未翻訳|
|a2df0800ad44313a|Setting.html:726|文字列 renderStep|クラス一覧を開く|—|—|—|—|未|未|未翻訳|
|0911fb0198904487|Setting.html:726|文字列 renderStep|3　選んだクラスの生徒を取得|—|—|—|—|未|未|未翻訳|
|05b19d7cbbb41daf|Setting.html:726|文字列 renderStep|生徒を取得・更新|—|—|—|—|未|未|未翻訳|
|99a07fc311c9030a|Setting.html:726|動的HTML renderStep|生徒はクラス別・出席番号順（空欄は名前順）で整列します。転退学者は生徒一覧の「除外(1)」に 1 を入力してください。再取得後も除外を保持し、送信・名前補完・成績出力の対象から外します。行を削除しただけの場合は、Classroomに登録が残っていると再取得で戻ります。|sheetButton|—|—|—|未|未|未翻訳|
|e64ecb9ea96aaf83|Setting.html:726|文字列 renderStep|生徒一覧を確認|—|—|—|—|未|未|未翻訳|
|2cb74e6b46fd71a5|Setting.html:726|画面 renderStep|選択状態を更新|—|—|—|—|未|未|未翻訳|
|b62046ef7432bf53|Setting.html:726|動的HTML renderStep|並べ替えは各シート上で行ってください。手編集後は「選択状態を更新」で管理画面へ反映します。生徒の再取得時はNoを連番で振り直します。|—|—|—|—|未|未|未翻訳|
|743b07f5f10e1fb8|Setting.html:729|ヘルプ renderStep|回答先の接続|—|—|—|—|未|未|未翻訳|
|3ba6af28d7d6ba82|Setting.html:729|ヘルプ renderStep|未採点・送信待ち・要確認は管理画面で確認します。返却記録の不整合や連続失敗は自動実行した本人にメールで通知します。|—|—|—|—|未|未|未翻訳|
|84c86719274a5a83|Setting.html:736|ヘルプ renderMapping|回答シートとクラスの対応表|—|—|—|—|未|未|未翻訳|
|0024fc406850d26e|Setting.html:736|ヘルプ renderMapping|回答の送信先クラスを指定します。フォーム作成時に自動登録され、クラス名を選ぶとcourseIdが自動反映されます。|—|—|—|—|未|未|未翻訳|
|213d32ee78896add|Setting.html:736|文字列 renderMapping|対応表シートへ|—|—|—|—|未|未|未翻訳|
|6ab2b055ff0d9048|Setting.html:736|画面 renderMapping|対応表を更新|—|—|—|—|未|未|未翻訳|
|f7998758aee87934|Setting.html:736|動的HTML renderMapping|クラス追加後や既存行の自動反映を整えるときに更新してください。割り当てとメモは保持します。|—|—|—|—|未|未|未翻訳|
|87faf3220e08a241|Setting.html:736|文字列 renderMapping|先にフォームを準備して回答先を接続してください。|—|—|—|—|未|未|未翻訳|
|155f64dccc280969|Setting.html:737|動的HTML renderMapping|クラスの割り当てを確認・変更|card|—|—|—|未|未|未翻訳|
|38167b9b46e467c4|Setting.html:739|動的HTML sheetHelp|この画面を移動してシートを編集できます。閉じた場合は「自動送信システム」メニューから開き直し、「状態を更新」してください。|—|—|—|—|未|未|未翻訳|
|1b9a1309da5d5267|Setting.html:743|動的HTML columnMessages|全クラスへの反映が途中です。|button|—|—|—|未|未|未翻訳|
|bcbf0fe51ea01e50|Setting.html:743,744|画面 columnMessages|列の設定を再開|—|—|—|—|未|未|未翻訳|
|16a1c2fbcb4602f0|Setting.html:746|動的HTML columnMessages|作成予定（保存時に不足分のみ追加）|map|—|—|—|未|未|未翻訳|
|df982d98b65f7bd9|Setting.html:746|文字列 columnMessages|クラス）|n|—|—|—|未|未|未翻訳|
|0652387c9092fd32|Setting.html:753,1079|文字列 renderFields|返信本文|—|—|—|—|未|未|未翻訳|
|145a958f4e9bdb44|Setting.html:755|文字列 renderFields|生徒メールの列|—|—|—|—|未|未|未翻訳|
|c2e19d1398c3e694|Setting.html:755|文字列 renderFields|回答者を名簿と照合します。|—|—|—|—|未|未|未翻訳|
|3948b6080b76e8bf|Setting.html:756|文字列 renderFields|生徒名の列|—|—|—|—|未|未|未翻訳|
|b7655465256e1d60|Setting.html:756|文字列 renderFields|取り込んだ回答の名前表示に使います。|—|—|—|—|未|未|未翻訳|
|bcc643b3ec2fe8dc|Setting.html:757|文字列 renderFields|採点済みを判定する列|—|—|—|—|未|未|未翻訳|
|8d428fb0cc9bf3d4|Setting.html:757|文字列 renderFields|空でない回答を取り込みます。項目に未登録なら自動で追加します。|—|—|—|—|未|未|未翻訳|
|48d693b9c9c99503|Setting.html:758|aria-label renderFields|取り込み項目を追加|headerOptions|—|—|—|未|未|未翻訳|
|70946bf7312b087f|Setting.html:759|ヘルプ renderFields|列の役割|—|—|—|—|未|未|未翻訳|
|41d8fe043b6ec405|Setting.html:759|ヘルプ renderFields|全クラスで共通の列を使います。保存済みの列名も候補に残します。|—|—|—|—|未|未|未翻訳|
|3ae852bfbb4659a8|Setting.html:760|画面 renderFields|回答シートから列名候補を取得|—|—|—|—|未|未|未翻訳|
|6faebe36f5257258|Setting.html:762|文字列 renderFields|列名候補を取得しています…|—|—|—|—|未|未|未翻訳|
|05eef081850751cc|Setting.html:763|文字列 renderFields|（自動作成・列名変更不可）　本文の保存列：|esc|—|—|—|未|未|未翻訳|
|f25e2d9ac071731d|Setting.html:763|動的HTML renderFields|（固定）|—|—|—|—|未|未|未翻訳|
|c1bbf76a2d14c246|Setting.html:764|ヘルプ renderFields|各列のメッセージへの取り込みルール|—|—|—|—|未|未|未翻訳|
|0d91ee8d3d586f7d|Setting.html:764|ヘルプ renderFields|最下行で既存の列を選ぶか「新規作成」で列名を入力します。差し込み名は半角英数字とアンダースコアで指定します。同名の既存列と回答・採点値・入力規則は保持します。× は取り込みの解除だけで、作成済みの列と回答は残ります。|—|—|—|—|未|未|未翻訳|
|2dca30b69e36f8cd|Setting.html:765|動的HTML renderFields|最下行で項目を追加できます。左端をドラッグして並べ替えると、保存時に全クラスの追加列がこの順に並びます。フォームの質問順は変わりません。|—|—|—|—|未|未|未翻訳|
|d4ee9b7f9586c7d1|Setting.html:766|aria-label renderFields|列の取り込みルール|map|—|—|—|未|未|未翻訳|
|073eedd8f1bdcdf8|Setting.html:766|動的HTML renderFields|回答シートの列名|map|—|—|—|未|未|未翻訳|
|45af3e3efa8669a3|Setting.html:766|動的HTML renderFields|差し込み名|map|—|—|—|未|未|未翻訳|
|54ad8bf7198387b7|Setting.html:766|動的HTML renderFields|値の扱い|map|—|—|—|未|未|未翻訳|
|3484e4bba9deb719|Setting.html:769|文字列 gradeExample|元の評価値|—|—|—|—|未|未|未翻訳|
|34e01e15fa64a2b0|Setting.html:771|文字列 scaleSummary|/ ほか|—|—|—|—|未|未|未翻訳|
|ea51e254519fde46|Setting.html:771,998|文字列 scaleSummary|件|—|—|—|—|未|未|未翻訳|
|4aba769b3d91e462|Setting.html:771|文字列 scaleSummary|変換表は未設定です|—|—|—|—|未|未|未翻訳|
|47a5edd928958a3f|Setting.html:774|動的HTML gradeRows|元の値|index, prefix|—|—|—|未|未|未翻訳|
|17849e534bab02f4|Setting.html:774|動的HTML gradeRows|表示する値|index, prefix|—|—|—|未|未|未翻訳|
|374cb9ce96488491|Setting.html:774,895,2806,2833|画面 gradeRows|削除|—|—|—|—|未|未|未翻訳|
|aad3d70d4ccc5086|Setting.html:778|動的HTML renderGradeScale|共通の変換表（継承する項目用）：|esc|—|—|—|未|未|未翻訳|
|61ad5dbdaeb92529|Setting.html:778|ヘルプ renderGradeScale|共通の変換表|—|—|—|—|未|未|未翻訳|
|d414475a0233c919|Setting.html:778|ヘルプ renderGradeScale|一致しない値はそのまま使用。数値の 5・05・+5.0 は同じ値です。|—|—|—|—|未|未|未翻訳|
|0693c312be72c085|Setting.html:778,783|画面 renderGradeScale|＋ 変換を追加|—|—|—|—|未|未|未翻訳|
|ac9944b00a3efeb4|Setting.html:783|動的HTML renderFieldScale|評価の変換：|esc|—|—|—|未|未|未翻訳|
|9f9f9ec13967f26b|Setting.html:783|文字列 renderFieldScale|（共通）|—|—|—|—|未|未|未翻訳|
|e6981039b0f31945|Setting.html:783|文字列 renderFieldScale|共通の変換表を使う|—|—|—|—|未|未|未翻訳|
|0b6e39a5b3a1ad92|Setting.html:783|文字列 renderFieldScale|この項目専用に変更|—|—|—|—|未|未|未翻訳|
|2dde6b8993460c69|Setting.html:783|ヘルプ renderFieldScale|項目別の評価変換|—|—|—|—|未|未|未翻訳|
|a3c6c653d3dd86fd|Setting.html:783|ヘルプ renderFieldScale|下の共通の変換表を使います。専用に変更すると、項目ごとに編集できます。|—|—|—|—|未|未|未翻訳|
|cd95463ea7465a7f|Setting.html:789|aria-label fieldCard|新しい列名|id, esc|—|—|—|未|未|未翻訳|
|0ff672756f3a3de0|Setting.html:789|placeholder fieldCard|新しい列名|id, esc|—|—|—|未|未|未翻訳|
|c35b45c9bf9cabd9|Setting.html:789|動的HTML fieldCard|作成予定|—|—|—|—|未|未|未翻訳|
|a46f3e3c8642d39e|Setting.html:791|文字列 fieldCard|文字（そのまま）|—|—|—|—|未|未|未翻訳|
|631b01e944e5c524|Setting.html:791|文字列 fieldCard|日付|—|—|—|—|未|未|未翻訳|
|6ae86c24905f036e|Setting.html:791|文字列 fieldCard|評価（段階に変換）|—|—|—|—|未|未|未翻訳|
|4a71e59121366efb|Setting.html:793|aria-label fieldCard|項目|—|—|—|—|未|未|未翻訳|
|2fd6298af4e0a116|Setting.html:793|title fieldCard|ドラッグまたは上下キーで移動|—|—|—|—|未|未|未翻訳|
|1c3a887e82a42a9c|Setting.html:793|動的HTML fieldCard|を移動|—|—|—|—|未|未|未翻訳|
|5125bc0f92ab3acc|Setting.html:794|動的HTML fieldCard|回答シートの列名|id, source|—|—|—|未|未|未翻訳|
|a696230227982afe|Setting.html:795|aria-label fieldCard|差し込み名|prefix, esc|—|—|—|未|未|未翻訳|
|c291ca7d92a86b25|Setting.html:795|placeholder fieldCard|例：feedback|—|—|—|—|未|未|未翻訳|
|9bf764c98f868021|Setting.html:796|aria-label fieldCard|値の扱い|map|—|—|—|未|未|未翻訳|
|0121105104e6aa65|Setting.html:797|aria-label fieldCard|項目|index|—|—|—|未|未|未翻訳|
|3b01e2c88fc05331|Setting.html:797|動的HTML fieldCard|を取り込みから外す|—|—|—|—|未|未|未翻訳|
|6787dfe2b326504e|Setting.html:798|動的HTML fieldCard|クラスで不足しています。質問名を選び直すか、追加列なら「新規作成」を選んでください。|missing|—|—|—|未|未|未翻訳|
|59c0a0e06bc46261|Setting.html:886|画面 tokenItems|生徒の名前|—|—|—|—|未|未|未翻訳|
|e6b07d2dc62c55e3|Setting.html:886|文字列 tokenItems|生徒一覧・名前|—|—|—|—|未|未|未翻訳|
|36b833e02c104964|Setting.html:886|文字列 tokenItems|山田 はな|—|—|—|—|未|未|未翻訳|
|93453cdf72c98c02|Setting.html:886|画面 tokenItems|クラス名|—|—|—|—|未|未|未翻訳|
|7033c716e817de6a|Setting.html:886|文字列 tokenItems|生徒一覧・クラス名|—|—|—|—|未|未|未翻訳|
|b64826c6822efa7b|Setting.html:886|文字列 tokenItems|1年A組|—|—|—|—|未|未|未翻訳|
|bd9f6d4a01608784|Setting.html:886|画面 tokenItems|ClassroomのコースID|—|—|—|—|未|未|未翻訳|
|f63a9e8e3e11431d|Setting.html:886|文字列 tokenItems|生徒一覧・コースID|—|—|—|—|未|未|未翻訳|
|0b3a3d96602ac68a|Setting.html:886|画面 tokenItems|送信の通し番号|—|—|—|—|未|未|未翻訳|
|8cb1b1a481d7d670|Setting.html:886|文字列 tokenItems|送信シート・No|—|—|—|—|未|未|未翻訳|
|32d2b5ea502b14b3|Setting.html:886|文字列 tokenItems|取り込み項目|—|—|—|—|未|未|未翻訳|
|2bfae96f0f4a822d|Setting.html:886|文字列 tokenItems|回答シート・|sourceHeader|—|—|—|未|未|未翻訳|
|c834a93d25475552|Setting.html:886|文字列 tokenItems|確認用の値|—|—|—|—|未|未|未翻訳|
|3e7448a28056bc0f|Setting.html:889|ヘルプ renderTemplate|生徒に送る本文|—|—|—|—|未|未|未翻訳|
|8a228eab4b2b7ca7|Setting.html:889|ヘルプ renderTemplate|候補から {student_name} などを挿入できます。値が空の項目は対応する行が省略されます。|student_name|—|—|—|未|未|未翻訳|
|7da1d6386a2809e9|Setting.html:889|placeholder renderTemplate|ここに本文を入力してください|esc|—|—|—|未|未|未翻訳|
|6c416ac76ece8109|Setting.html:889|動的HTML renderTemplate|入力に合わせて仕上がりを自動更新します。|button|—|—|—|未|未|未翻訳|
|a54035c9ca5d2014|Setting.html:889|画面 renderTemplate|プレビューを更新|—|—|—|—|未|未|未翻訳|
|8786adee90d6bb2a|Setting.html:889|ヘルプ renderTemplate|差し込み候補|—|—|—|—|未|未|未翻訳|
|b33dda576dbb4cf8|Setting.html:889|ヘルプ renderTemplate|候補を押すと、本文のカーソル位置に挿入します。|—|—|—|—|未|未|未翻訳|
|a68b02c8aae3c780|Setting.html:889|ヘルプ renderTemplate|差し込み名：{|key|—|—|—|未|未|未翻訳|
|8c86233b476a4a89|Setting.html:889|ヘルプ renderTemplate|}\n取得元：|key, source|—|—|—|未|未|未翻訳|
|2155fcc128b69099|Setting.html:889|ヘルプ renderTemplate|\n例：|source, example|—|—|—|未|未|未翻訳|
|44a8fc318e6eebff|Setting.html:889|動的HTML renderTemplate|仕上がりの確認|—|—|—|—|未|未|未翻訳|
|1193e6c5bc767e98|Setting.html:889|動的HTML renderTemplate|架空のデータ・送信しません|—|—|—|—|未|未|未翻訳|
|b04b914ed88645ea|Setting.html:889|動的HTML renderTemplate|入力に合わせて自動更新します。|saveFooter|—|—|—|未|未|未翻訳|
|39af9f37a0bc5ceb|Setting.html:894|動的HTML renderRecipients|定期メールの通知先（任意）|—|—|—|—|未|未|未翻訳|
|95a2e25c25088b55|Setting.html:894|動的HTML renderRecipients|ご自身のメールアドレスを登録し、自動実行で通知を開始・変更してください。|—|—|—|—|未|未|未翻訳|
|f147f6f85ec2d067|Setting.html:895|aria-label renderRecipients|通知先|—|—|—|—|未|未|未翻訳|
|e9b0664a8dfd586d|Setting.html:896|画面 renderRecipients|宛先を追加|—|—|—|—|未|未|未翻訳|
|dd17c23e67c8a53e|Setting.html:900|ヘルプ renderAutomation|毎日の時間帯|—|—|—|—|未|未|未翻訳|
|75fcc01063400d77|Setting.html:900|ヘルプ renderAutomation|日本時間。指定した1時間の間に実行（分単位の定刻指定ではありません）|—|—|—|—|未|未|未翻訳|
|80d23b0d05d77bfc|Setting.html:900,956|文字列 renderAutomation|稼働状況を確認|—|—|—|—|未|未|未翻訳|
|425f8408e169154b|Setting.html:900,956|文字列 renderAutomation|自動実行中|—|—|—|—|未|未|未翻訳|
|dd0e4da16a03df3b|Setting.html:900,904|文字列 renderAutomation|停止中|—|—|—|—|未|未|未翻訳|
|50870c9fd009827c|Setting.html:900|文字列 renderAutomation|① 送信データを準備|—|—|—|—|未|未|未翻訳|
|74405533b0d65357|Setting.html:900|文字列 renderAutomation|② 生徒に送信|—|—|—|—|未|未|未翻訳|
|ba6503db5cd594ae|Setting.html:900|文字列 renderAutomation|③ 定期メール|—|—|—|—|未|未|未翻訳|
|c8ffed75df4ddfec|Setting.html:901|動的HTML renderAutomation|定期メールを送る|—|—|—|—|未|未|未翻訳|
|14f35e5629b2b1cf|Setting.html:902|動的HTML renderAutomation|エラーの種類と対処を載せる|—|—|—|—|未|未|未翻訳|
|e44d7ca5ee0bd708|Setting.html:903|動的HTML renderAutomation|通知先|esc|—|—|—|未|未|未翻訳|
|84cb4e8d03102d4a|Setting.html:903|文字列 renderAutomation|未登録|—|—|—|—|未|未|未翻訳|
|68eec21f839aff05|Setting.html:904|動的HTML renderAutomation|稼働中の通知|—|—|—|—|未|未|未翻訳|
|4be770d28c0d97f8|Setting.html:904|文字列 renderAutomation|時台|—|—|—|—|未|未|未翻訳|
|486a9986536c82b3|Setting.html:905|動的HTML renderAutomation|開始するには、手順1〜5を完了してください。各手順の状態を確認できます。|—|—|—|—|未|未|未翻訳|
|4cabac3798224ee0|Setting.html:905|文字列 renderAutomation|時間帯を変更して更新|—|—|—|—|未|未|未翻訳|
|bef43b27dc9c413e|Setting.html:905|文字列 renderAutomation|自動実行を開始|—|—|—|—|未|未|未翻訳|
|060815529a8fb42e|Setting.html:905|画面 renderAutomation|自動実行を停止|—|—|—|—|未|未|未翻訳|
|9d06306863acee16|Setting.html:905|画面 renderAutomation|時間帯の入力を戻す|—|—|—|—|未|未|未翻訳|
|fd78ebff687de862|Setting.html:905|動的HTML renderAutomation|以前の処理のトリガーが|Number|—|—|—|未|未|未翻訳|
|06ed3b39dcaf2f02|Setting.html:905|動的HTML renderAutomation|件あります。開始・停止時に対象を確認します。|—|—|—|—|未|未|未翻訳|
|e1e13b92e32de566|Setting.html:905|ヘルプ renderAutomation|トリガーの管理|—|—|—|—|未|未|未翻訳|
|bccfbd04a7750e2b|Setting.html:905|ヘルプ renderAutomation|このアカウントの管理対象トリガーだけを操作します。別の管理者のトリガーは表示できません。管理者を1人に決めて運用してください。|—|—|—|—|未|未|未翻訳|
|8ab7fd3e86a48fd3|Setting.html:905|動的HTML renderAutomation|自動実行の補足（|length|—|—|—|未|未|未翻訳|
|b701e179e9d4e49e|Setting.html:905|動的HTML renderAutomation|件）|length, map|—|—|—|未|未|未翻訳|
|ad56708098b11f03|Setting.html:905,927|動的HTML renderAutomation|直近の実行|renderLastRuns|—|—|—|未|未|未翻訳|
|bfd88c3bebc20caf|Setting.html:908|文字列 renderLastRuns|送信データ準備|—|—|—|—|未|未|未翻訳|
|e7a4ca2837c9e15b|Setting.html:908|文字列 renderLastRuns|送信|—|—|—|—|未|未|未翻訳|
|e112bb4889f8436c|Setting.html:908|文字列 renderLastRuns|通知|—|—|—|—|未|未|未翻訳|
|0adbc766699a9395|Setting.html:908,2539|文字列 renderLastRuns|完了|—|—|—|—|未|未|未翻訳|
|61520abc7960b80b|Setting.html:908|文字列 renderLastRuns|失敗|—|—|—|—|未|未|未翻訳|
|180354984e214e8f|Setting.html:908|文字列 renderLastRuns|送信済み|—|—|—|—|未|未|未翻訳|
|adecdf6efc90a9df|Setting.html:908|文字列 renderLastRuns|対象なし|—|—|—|—|未|未|未翻訳|
|f1f14948a9460ea0|Setting.html:908|文字列 renderLastRuns|送信結果不明|—|—|—|—|未|未|未翻訳|
|317783b5635bf5ed|Setting.html:908|文字列 renderLastRuns|再確認待ち|—|—|—|—|未|未|未翻訳|
|6b597ef03e43d40b|Setting.html:908|文字列 renderLastRuns|未実行|—|—|—|—|未|未|未翻訳|
|fa4895b97dc08239|Setting.html:908|文字列 renderLastRuns|継続待ち|—|—|—|—|未|未|未翻訳|
|47d3c5a19eb99b96|Setting.html:908|文字列 renderLastRuns|· 所要時間|—|—|—|—|未|未|未翻訳|
|9a444883041b19d2|Setting.html:908|文字列 renderLastRuns|秒|—|—|—|—|未|未|未翻訳|
|26adbc9e6cd56a02|Setting.html:908|動的HTML renderLastRuns|まだ実行記録はありません。|—|—|—|—|未|未|未翻訳|
|f94c0e2b4aafb5bc|Setting.html:914|文字列 renderDiagnostics|今回の確認範囲では問題なし|—|—|—|—|未|未|未翻訳|
|c57359e4e5f9408d|Setting.html:914|文字列 renderDiagnostics|確認が必要|—|—|—|—|未|未|未翻訳|
|1e66bdac5da7cb25|Setting.html:914|文字列 renderDiagnostics|問題があります|—|—|—|—|未|未|未翻訳|
|c08118900b69a3b1|Setting.html:914|文字列 renderDiagnostics|確認結果|—|—|—|—|未|未|未翻訳|
|e26a707ef418500a|Setting.html:915|文字列 renderDiagnostics|参照元|—|—|—|—|未|未|未翻訳|
|df38348dae3b0bec|Setting.html:915,2917|文字列 renderDiagnostics|対象シート|—|—|—|—|未|未|未翻訳|
|7c3c92d36a371374|Setting.html:915|文字列 renderDiagnostics|処理候補|—|—|—|—|未|未|未翻訳|
|8d42349700f64b46|Setting.html:915,919|文字列 renderDiagnostics|本文確認|—|—|—|—|未|未|未翻訳|
|5d728026c78a7fc4|Setting.html:915|文字列 renderDiagnostics|対象外|—|—|—|—|未|未|未翻訳|
|01da8f430cc30462|Setting.html:916|文字列 renderDiagnostics|確認済み|—|—|—|—|未|未|未翻訳|
|a01a1d8b5b66d961|Setting.html:916|文字列 renderDiagnostics|問題あり|—|—|—|—|未|未|未翻訳|
|b116dcdf9173c5d7|Setting.html:916|文字列 renderDiagnostics|確認|—|—|—|—|未|未|未翻訳|
|051ca56f50b0e517|Setting.html:916|動的HTML renderDiagnostics|次にすること：|esc|—|—|—|未|未|未翻訳|
|a2fbf0942ae584e1|Setting.html:917|動的HTML renderDiagnostics|確認件数が上限に達しました。結果は一部のデータに限られます。未確認のデータが残っています。|—|—|—|—|未|未|未翻訳|
|154b467142ec3d41|Setting.html:919|動的HTML renderDiagnostics|宛先と本文の確認例|—|—|—|—|未|未|未翻訳|
|46652b682fb8006b|Setting.html:919|動的HTML renderDiagnostics|実データ・最大10件|—|—|—|—|未|未|未翻訳|
|28a15e24a0226247|Setting.html:919|文字列 renderDiagnostics|名前未設定|—|—|—|—|未|未|未翻訳|
|6b56bfcb0773f937|Setting.html:919|文字列 renderDiagnostics|クラス未設定|—|—|—|—|未|未|未翻訳|
|e8fe8397d9d465f9|Setting.html:919|動的HTML renderDiagnostics|宛先|esc|—|—|—|未|未|未翻訳|
|3f09852b65294fec|Setting.html:919,919,1461,1467,2916|文字列 renderDiagnostics|未設定|—|—|—|—|未|未|未翻訳|
|9433f1805fcff322|Setting.html:919|動的HTML renderDiagnostics|コースID|esc|—|—|—|未|未|未翻訳|
|2bac438e5144a4bf|Setting.html:919|動的HTML renderDiagnostics|参照元|esc|—|—|—|未|未|未翻訳|
|d88d9c3ce5b14ef6|Setting.html:919|動的HTML renderDiagnostics|行目|—|—|—|—|未|未|未翻訳|
|14fefb5c311a0044|Setting.html:919,1015,1068|文字列 renderDiagnostics|送信待ち|—|—|—|—|未|未|未翻訳|
|9168a470ad5a9ca1|Setting.html:919|文字列 renderDiagnostics|送信シートに保存されている本文です。|—|—|—|—|未|未|未翻訳|
|605ca4b9c6b63705|Setting.html:919|文字列 renderDiagnostics|現在の設定で確認用に生成した本文です。|—|—|—|—|未|未|未翻訳|
|f2130977b7e30c69|Setting.html:919,2132|文字列 renderDiagnostics|（本文なし）|—|—|—|—|未|未|未翻訳|
|34cc967e7b634a11|Setting.html:919|動的HTML renderDiagnostics|表示できる本文はありません。上の確認結果をご覧ください。|—|—|—|—|未|未|未翻訳|
|0688ec396d299f93|Setting.html:921|動的HTML renderDiagnostics|送信前の診断|helpButton|—|—|—|未|未|未翻訳|
|6e752cbfb089a1c7|Setting.html:921|ヘルプ renderDiagnostics|送信前の診断|—|—|—|—|未|未|未翻訳|
|9f71a18bd5e90d94|Setting.html:921|ヘルプ renderDiagnostics|実データを読み取り専用で確認します。\n診断時点のデータを確認する機能です。Google Classroomへの投稿権限や、今後の送信成功を保証するものではありません。設定やデータを変更したら、再度診断してください。|—|—|—|—|未|未|未翻訳|
|358c35a88956a02b|Setting.html:921|画面 renderDiagnostics|保存済み設定で診断する|—|—|—|—|未|未|未翻訳|
|1dc5acf084af05c1|Setting.html:921|動的HTML renderDiagnostics|診断結果を表示|result|—|—|—|未|未|未翻訳|
|4b7c672078db7828|Setting.html:927|動的HTML renderHealth|運用の状態|—|—|—|—|未|未|未翻訳|
|bd86695424529e62|Setting.html:927,1928,2913|動的HTML renderHealth|件|—|—|—|—|未|未|未翻訳|
|3a16c67ebae15a9c|Setting.html:927|動的HTML renderHealth|原因・次にすること|esc|—|—|—|未|未|未翻訳|
|a430c298eb596a26|Setting.html:927|文字列 renderHealth|シートを確認|—|—|—|—|未|未|未翻訳|
|69f2c7cc77dd6db7|Setting.html:927|文字列 renderHealth|設定・送信シート・直近の実行に問題はありません。|—|—|—|—|未|未|未翻訳|
|9f401012afad5b61|Setting.html:927|文字列 renderHealth|状態を更新し、エラーと直近の実行を確認してください。|—|—|—|—|未|未|未翻訳|
|b9824b79d42282b7|Setting.html:927|動的HTML renderHealth|過去のエラー履歴|map|—|—|—|未|未|未翻訳|
|5b24f749ad1427d3|Setting.html:927|文字列 renderHealth|件 ·|esc|—|—|—|未|未|未翻訳|
|8e1eb9c98d2d507c|Setting.html:927|文字列 renderHealth|履歴を確認|—|—|—|—|未|未|未翻訳|
|10459bd3e3ebce45|Setting.html:934|エラー renderHealth|診断中に設定が変更されました。状態を更新して再診断してください。|—|—|—|—|未|未|未翻訳|
|93d172163ac7ee54|Setting.html:935|文字列 renderHealth|診断が完了しました。確認範囲と本文をご確認ください。|—|—|—|—|未|未|未翻訳|
|7eb1b54d7f53a6c0|Setting.html:935|文字列 renderHealth|診断が完了しました。確認結果の「次にすること」をご確認ください。|—|—|—|—|未|未|未翻訳|
|964edcf6caf548c5|Setting.html:941,1253|動的HTML maintenanceSheetLinks|スプレッドシートを開く|—|—|—|—|未|未|未翻訳|
|54e5ac42c0bf28e2|Setting.html:941|画面 maintenanceSheetLinks|スプレッドシート未接続|—|—|—|—|未|未|未翻訳|
|168b1e5eea09cbe2|Setting.html:956|文字列 renderReturnOverview|自動実行停止中|—|—|—|—|未|未|未翻訳|
|9d7c0a5371cfd330|Setting.html:956|文字列 renderReturnOverview|自動実行の状態不明|—|—|—|—|未|未|未翻訳|
|c0eaf92d95f2d2fd|Setting.html:958|画面 renderReturnOverview|自動実行の設定|—|—|—|—|未|未|未翻訳|
|c3dc19d3b5b1a796|Setting.html:958,2796,2886|画面 renderReturnOverview|情報更新|—|—|—|—|未|未|未翻訳|
|568b465ea1f5a5e1|Setting.html:957|動的HTML renderReturnOverview|返却状況|—|—|—|—|未|未|未翻訳|
|75447b656ee32b25|Setting.html:959|動的HTML renderReturnOverview|返却状況を集計しています…|top|—|—|—|未|未|未翻訳|
|e0b45a01941b802e|Setting.html:960|文字列 renderReturnOverview|情報更新で最新の返却状況を確認してください。|—|—|—|—|未|未|未翻訳|
|f2adddd49eac7074|Setting.html:967|文字列 renderReturnOverview|投稿結果を確認してください|—|—|—|—|未|未|未翻訳|
|e68a6d50e640c48f|Setting.html:967|文字列 renderReturnOverview|確認が必要です|—|—|—|—|未|未|未翻訳|
|e2b80a3cca2ce0c3|Setting.html:967|文字列 renderReturnOverview|正常に稼働しています|—|—|—|—|未|未|未翻訳|
|dbd163fbd7b6091a|Setting.html:968|文字列 renderReturnOverview|対象の送信行は自動で再送しません。|—|—|—|—|未|未|未翻訳|
|0c9636cee4bcf993|Setting.html:968|文字列 renderReturnOverview|クラスの内訳から原因を確認してください。|—|—|—|—|未|未|未翻訳|
|f7fb90eb02104eb9|Setting.html:969|文字列 renderReturnOverview|自動実行の設定を確認してください。|—|—|—|—|未|未|未翻訳|
|079f38179229781f|Setting.html:969|文字列 renderReturnOverview|メンテナンスで実行結果を確認してください。|—|—|—|—|未|未|未翻訳|
|97a6b455aab4b43f|Setting.html:969|文字列 renderReturnOverview|手動で対応する問題はありません。|—|—|—|—|未|未|未翻訳|
|0bc3642bbe78ea13|Setting.html:970|文字列 renderReturnOverview|毎日　{value}時台|value|—|—|—|未|未|未翻訳|
|0d9eaefecb83c647|Setting.html:973|画面 renderReturnOverview|実行履歴|—|—|—|—|未|未|未翻訳|
|613454bbc267cb3b|Setting.html:973|動的HTML renderReturnOverview|送信準備|—|—|—|—|未|未|未翻訳|
|20de233a5e2712cb|Setting.html:973|動的HTML renderReturnOverview|個別返却|—|—|—|—|未|未|未翻訳|
|e193e87f580dd64b|Setting.html:974|文字列 renderReturnOverview|投稿結果不明|—|—|—|—|未|未|未翻訳|
|0a66aa20e751bfb0|Setting.html:974|文字列 renderReturnOverview|投稿IDの照合待ち|—|—|—|—|未|未|未翻訳|
|92be8d1f84c94e0f|Setting.html:974|文字列 renderReturnOverview|投稿済み・記録を確認|—|—|—|—|未|未|未翻訳|
|335532c62b885844|Setting.html:974|文字列 renderReturnOverview|送信エラー|—|—|—|—|未|未|未翻訳|
|c8a2f13c739c10a7|Setting.html:974|文字列 renderReturnOverview|記録の不整合|—|—|—|—|未|未|未翻訳|
|ca6ef88b69303492|Setting.html:974|文字列 renderReturnOverview|送信先・元回答を確認|—|—|—|—|未|未|未翻訳|
|c482bcdbfddcc6c8|Setting.html:976|画面 renderReturnOverview|投稿を確認 →|—|—|—|—|未|未|未翻訳|
|b735054285aae23a|Setting.html:976|文字列 renderReturnOverview|送信シートへ|—|—|—|—|未|未|未翻訳|
|232b0477eda7babc|Setting.html:982|文字列 renderReturnOverview|送信シートと|—|—|—|—|未|未|未翻訳|
|0ce4889b3fb162af|Setting.html:982|動的HTML renderReturnOverview|{action} {count}件|action, count|—|—|—|未|未|未翻訳|
|45ea783555848970|Setting.html:982|画面 renderReturnOverview|内訳を見る|—|—|—|—|未|未|未翻訳|
|b48290a3359f724e|Setting.html:983|動的HTML renderReturnOverview|元回答のない問題|Number|—|—|—|未|未|未翻訳|
|0319ceb4cb815b84|Setting.html:983|動的HTML renderReturnOverview|件。送信記録を確認してください。|—|—|—|—|未|未|未翻訳|
|98d631a849890e99|Setting.html:984|動的HTML renderReturnOverview|確認が必要な送信記録　{length}件|length|—|—|—|未|未|未翻訳|
|444cf4a1fd6732de|Setting.html:989|動的HTML renderReturnOverview|{value}　{action}　送信シート {row}行|action, row, value|—|—|—|未|未|未翻訳|
|03ba53b0bb0960fd|Setting.html:989|動的HTML renderReturnOverview|まだ復旧履歴はありません。|—|—|—|—|未|未|未翻訳|
|2e1d19c122d8e8b8|Setting.html:985|動的HTML renderReturnOverview|クラス別の返却状況|—|—|—|—|未|未|未翻訳|
|086a13e8bd5615a7|Setting.html:986|動的HTML renderReturnOverview|クラス・回答タブ|—|—|—|—|未|未|未翻訳|
|15c4b11637deb65f|Setting.html:986|動的HTML renderReturnOverview|未採点|—|—|—|—|未|未|未翻訳|
|24b503aa48277b2e|Setting.html:986|動的HTML renderReturnOverview|送信待ち|—|—|—|—|未|未|未翻訳|
|d7bfdb6c0758ad53|Setting.html:986|動的HTML renderReturnOverview|返却済み|—|—|—|—|未|未|未翻訳|
|4b723abca913e071|Setting.html:986,1865|動的HTML renderReturnOverview|要確認|—|—|—|—|未|未|未翻訳|
|2d40533b6ab5f566|Setting.html:987|動的HTML renderReturnOverview|合計|—|—|—|—|未|未|未翻訳|
|eec4ecfa0d1b5be9|Setting.html:988|動的HTML renderReturnOverview|対応・自動修復の履歴|—|—|—|—|未|未|未翻訳|
|f966b85d8b6d1f8b|Setting.html:993|動的HTML renderMaintenance|メンテナンス|—|—|—|—|未|未|未翻訳|
|bd4616a8dc6444fc|Setting.html:994|画面 renderMaintenance|投稿IDを再照合|—|—|—|—|未|未|未翻訳|
|d836bc73e8ff055e|Setting.html:994,998,1017|文字列 renderMaintenance|送信シート|—|—|—|—|未|未|未翻訳|
|14b5e6862db1ff6a|Setting.html:994,1017|文字列 renderMaintenance|エラー履歴|—|—|—|—|未|未|未翻訳|
|40ca58b2ddc87a22|Setting.html:994|画面 renderMaintenance|フォームの受付・資料投稿|—|—|—|—|未|未|未翻訳|
|d30748aa9885035d|Setting.html:995|動的HTML renderMaintenance|再照合は記録の修復だけを行います。Classroomへの投稿はありません。|renderHealth|—|—|—|未|未|未翻訳|
|59ba35cbb7e4288c|Setting.html:997|動的HTML renderMaintenance|一括操作・旧データの移行|renderBulkReturn|—|—|—|未|未|未翻訳|
|a3e770d16ff68554|Setting.html:998|動的HTML renderMaintenance|データのクリア|—|—|—|—|未|未|未翻訳|
|5ad6325ee1703271|Setting.html:998|文字列 renderMaintenance|旧評価データ（移行元）|—|—|—|—|未|未|未翻訳|
|c119a6c6d1e8256b|Setting.html:998|文字列 renderMaintenance|行 · 未移行|count|—|—|—|未|未|未翻訳|
|1ec3c1ae50cd86b1|Setting.html:998|文字列 renderMaintenance|件。移行前にクリアしないでください。|—|—|—|—|未|未|未翻訳|
|99924fbf3942e022|Setting.html:998,998,998|文字列 renderMaintenance|クリア|—|—|—|—|未|未|未翻訳|
|acece11a92c4ec9a|Setting.html:998|文字列 renderMaintenance|行 · 未送信|count|—|—|—|未|未|未翻訳|
|d04277bfd79149cb|Setting.html:998|文字列 renderMaintenance|件 · 確認待ち|count|—|—|—|未|未|未翻訳|
|d807f297b665c66d|Setting.html:998|文字列 renderMaintenance|エラーログ|—|—|—|—|未|未|未翻訳|
|5f44c54a214117ac|Setting.html:998|文字列 renderMaintenance|行|—|—|—|—|未|未|未翻訳|
|4676f985dc3cf6d0|Setting.html:1011|文字列 showReturnDialog|自動実行の履歴|—|—|—|—|未|未|未翻訳|
|279c5cebfd05343f|Setting.html:1015|文字列 showReturnDialog|未採点|—|—|—|—|未|未|未翻訳|
|82b658947a2902ff|Setting.html:1015|文字列 showReturnDialog|返却済み|—|—|—|—|未|未|未翻訳|
|7e4c22ab90f6186a|Setting.html:1016|動的HTML showReturnDialog|{action}　{count}件|action, count|—|—|—|未|未|未翻訳|
|24998b8b041e2e24|Setting.html:1016|動的HTML showReturnDialog|確認が必要な回答はありません。|—|—|—|—|未|未|未翻訳|
|ea4f4b912405d511|Setting.html:1022|文字列 showReturnDialog|投稿結果の確認|—|—|—|—|未|未|未翻訳|
|483751f24f00f895|Setting.html:1024|文字列 showReturnDialog|投稿IDがあります。保留にすると次回の定時送信で再照合します。|—|—|—|—|未|未|未翻訳|
|1db77621eba561c9|Setting.html:1023|動的HTML showReturnDialog|送信予定だった内容|—|—|—|—|未|未|未翻訳|
|ceceac33a0a0e336|Setting.html:1023|動的HTML showReturnDialog|{name}さんへ(個別メッセージ)\n\n{body}|body, name|—|—|—|未|未|未翻訳|
|0fa38bcea8c9ac78|Setting.html:1024|動的HTML showReturnDialog|{value}Classroomで宛先と本文を確認してください。不明な場合は保留にできます。|value|—|—|—|未|未|未翻訳|
|c60e7affb2d96906|Setting.html:1025|動的HTML showReturnDialog|Classroomで確認 ↗|—|—|—|—|未|未|未翻訳|
|c38f5dd0e4c0e0ef|Setting.html:1026|画面 showReturnDialog|保留にする|—|—|—|—|未|未|未翻訳|
|c39b197a7dd6b8bc|Setting.html:1026|画面 showReturnDialog|全件の投稿IDを再照合|—|—|—|—|未|未|未翻訳|
|8c7ea94fd72634f5|Setting.html:1026|画面 showReturnDialog|投稿済み・記録だけ直す|—|—|—|—|未|未|未翻訳|
|1b51c161915ffb31|Setting.html:1027|画面 showReturnDialog|未投稿・再送へ進む|—|—|—|—|未|未|未翻訳|
|40d16fe74bddb175|Setting.html:1032|画面 showReturnDialog|Classroomのホームで確認 ↗|—|—|—|—|未|未|未翻訳|
|7b4810a562b2cd5c|Setting.html:1041|文字列 showReturnDialog|未投稿を確認した場合だけ実行してください。ほかの生徒には送信しません。|—|—|—|—|未|未|未翻訳|
|6984435f1dbee59e|Setting.html:1041|文字列 showReturnDialog|送信済みとして記録します。生徒への再送はありません。|—|—|—|—|未|未|未翻訳|
|3c7634bc0742e0dc|Setting.html:1042|文字列 showReturnDialog|この1件を再送しますか？|—|—|—|—|未|未|未翻訳|
|804bac1fb7e72628|Setting.html:1042|文字列 showReturnDialog|投稿済みとして記録しますか？|—|—|—|—|未|未|未翻訳|
|5e70a81d9f1bc653|Setting.html:1042|文字列 showReturnDialog|この1件だけ再送|—|—|—|—|未|未|未翻訳|
|e83ba18d215648bd|Setting.html:1042|文字列 showReturnDialog|送信済みにする|—|—|—|—|未|未|未翻訳|
|8ad44c07c7bf65da|Setting.html:1050|画面 showReturnDialog|復旧結果を確認できませんでした。情報更新してから状態を確認してください。|message|—|—|—|未|未|未翻訳|
|7790874b6b871477|Setting.html:1053|文字列 showReturnDialog|画面の更新に失敗しました。情報更新してください。|message|—|—|—|未|未|未翻訳|
|3c6fef9ada6607a7|Setting.html:1058|画面 renderSettings|全部まとめて（引っ越し用）|—|—|—|—|未|未|未翻訳|
|a58b23cedd2b44dc|Setting.html:1058|文字列 renderSettings|管理設定・採点設定・採点テンプレパックを1ファイルにまとめます。読み込みでは3種類とも置き換えます。|—|—|—|—|未|未|未翻訳|
|735228259b68d5d7|Setting.html:1059|画面 renderSettings|管理設定|—|—|—|—|未|未|未翻訳|
|04d4b8308a5c3b84|Setting.html:1059|文字列 renderSettings|取り込み項目・返信本文・採点済みの判定列・自動実行の希望時刻を保存します。読み込みでは管理設定を置き換えます。|—|—|—|—|未|未|未翻訳|
|3945ff51e3134ce2|Setting.html:1060|画面 renderSettings|採点設定|—|—|—|—|未|未|未翻訳|
|cfecbb63b051ec20|Setting.html:1060|文字列 renderSettings|表示列・得点列・講評列・テンプレートの選択を保存します。読み込みでは採点設定を置き換えます。テンプレート本体は含みません。|—|—|—|—|未|未|未翻訳|
|027f7308a7236dde|Setting.html:1061|画面 renderSettings|採点テンプレパック|—|—|—|—|未|未|未翻訳|
|7f6b397ae7272287|Setting.html:1061|文字列 renderSettings|テンプレートの条件・講評文・出力ごとの表示・各枠の入力制限を保存します。読み込みでは追加し、同名のテンプレートがある場合は取り込みません。|—|—|—|—|未|未|未翻訳|
|a4a243f5f6b342c1|Setting.html:1065|動的HTML renderSettings|設定を保存・出力|button|—|—|—|未|未|未翻訳|
|3b1cf303ec5f5bdf|Setting.html:1065|画面 renderSettings|前の画面に戻る|—|—|—|—|未|未|未翻訳|
|c79576d16dd73173|Setting.html:1065|ヘルプ renderSettings|編集中の設定|—|—|—|—|未|未|未翻訳|
|555f5f45309a9bb9|Setting.html:1065|ヘルプ renderSettings|フォーム・項目・本文をまとめて保存|—|—|—|—|未|未|未翻訳|
|0538c53813700d37|Setting.html:1065|画面 renderSettings|変更を保存|—|—|—|—|未|未|未翻訳|
|d83b2a9764ca808a|Setting.html:1065|動的HTML renderSettings|時間帯の入力は未確定です。ここで保存しても自動実行は変わりません。|button|—|—|—|未|未|未翻訳|
|6ee2e9e83f700fbe|Setting.html:1065|画面 renderSettings|自動実行で時間帯を確定|—|—|—|—|未|未|未翻訳|
|6f7df66ae8796058|Setting.html:1065|動的HTML renderSettings|書き出しは保存済みの内容が対象です。管理・採点・テンプレ編集の各画面で変更を保存してください。時間帯は自動実行画面で確定します。|helpHeading|—|—|—|未|未|未翻訳|
|7a16efc574221997|Setting.html:1065|ヘルプ renderSettings|JSONの入出力|—|—|—|—|未|未|未翻訳|
|0c0818d4e2d7d758|Setting.html:1065|ヘルプ renderSettings|名簿・送信履歴・自動実行の有効状態に加え、回答・採点結果・フォーム受付終了予約も含みません。|—|—|—|—|未|未|未翻訳|
|1f99141e2c2e3d31|Setting.html:1065|動的HTML renderSettings|名簿・回答・採点結果・送信履歴の移行はスプレッドシート側で行ってください。|map|—|—|—|未|未|未翻訳|
|62e1beb98766bb73|Setting.html:1065|動的HTML renderSettings|出力|map|—|—|—|未|未|未翻訳|
|e271f3dc1fb92e39|Setting.html:1065|動的HTML renderSettings|出力する種類|map|—|—|—|未|未|未翻訳|
|b14b48a8412eb187|Setting.html:1065|動的HTML renderSettings|ひな形フォームのURLを含める|—|—|—|—|未|未|未翻訳|
|3fe812cdf9bce201|Setting.html:1065|動的HTML renderSettings|通知先メールを含める|button|—|—|—|未|未|未翻訳|
|5fbeecd5408b36be|Setting.html:1065,2806|画面 renderSettings|JSONを書き出す|—|—|—|—|未|未|未翻訳|
|030ea83a4dcd9cdc|Setting.html:1065|動的HTML renderSettings|入力|—|—|—|—|未|未|未翻訳|
|c0f23f4d83e93924|Setting.html:1065|動的HTML renderSettings|読み込むJSONファイル|—|—|—|—|未|未|未翻訳|
|a6c347cb28e531e0|Setting.html:1065|動的HTML renderSettings|種類はファイルの内容から自動判定します。内容を確認してから適用してください。|—|—|—|—|未|未|未翻訳|
|05949bf0a6ab65c4|Setting.html:1065|動的HTML renderSettings|判定結果：|esc|—|—|—|未|未|未翻訳|
|1ac82d0c109f1af0|Setting.html:1065,2806|画面 renderSettings|確認した設定を適用|—|—|—|—|未|未|未翻訳|
|c5f4bafd7c7db847|Setting.html:1065|画面 renderSettings|読み込みを取り消す|—|—|—|—|未|未|未翻訳|
|825705b9178ba85c|Setting.html:1067|ヘルプ renderLegacyMigration|旧評価データの移行|—|—|—|—|未|未|未翻訳|
|d2097450c84609dd|Setting.html:1067|ヘルプ renderLegacyMigration|「送信データを準備」で、旧取り込み値を優先して引き継ぎます。旧シートは確認用に残ります。|—|—|—|—|未|未|未翻訳|
|d8c14e6e54463d60|Setting.html:1067|動的HTML renderLegacyMigration|未移行|count|—|—|—|未|未|未翻訳|
|9ee6247fe478115d|Setting.html:1067|動的HTML renderLegacyMigration|件|sheetButton|—|—|—|未|未|未翻訳|
|da4607bd4a9b9c31|Setting.html:1067|文字列 renderLegacyMigration|旧評価データを確認|—|—|—|—|未|未|未翻訳|
|26d07c2d4951b854|Setting.html:1068|文字列 renderBulkReturn|送信データ|—|—|—|—|未|未|未翻訳|
|d8cea10078b78afa|Setting.html:1068|文字列 renderBulkReturn|1　送信データを準備|—|—|—|—|未|未|未翻訳|
|f09c6baa97e60551|Setting.html:1068|文字列 renderBulkReturn|採点済みの回答 → 返信本文と宛先を送信シートに保存|—|—|—|—|未|未|未翻訳|
|1e20e090a7eb457a|Setting.html:1068,2606|文字列 renderBulkReturn|準備する|—|—|—|—|未|未|未翻訳|
|de2136b916e85e9d|Setting.html:1068|文字列 renderBulkReturn|2　生徒に送信|—|—|—|—|未|未|未翻訳|
|68edf49078cdd42c|Setting.html:1068|文字列 renderBulkReturn|保存済みの未送信本文 → Classroom|—|—|—|—|未|未|未翻訳|
|9520fa0f993be979|Setting.html:1068|文字列 renderBulkReturn|送信内容を確認|—|—|—|—|未|未|未翻訳|
|cce62253601205cd|Setting.html:1068|動的HTML renderBulkReturn|準備後の採点・テンプレート変更で、保存済みの本文は自動更新されません。|renderLegacyMigration|—|—|—|未|未|未翻訳|
|97a871c5c4697e4b|Setting.html:1093,1582,1595|文字列 updateDirtyStatus|資料を投稿|—|—|—|—|未|未|未翻訳|
|1e50f8d40b04734f|Setting.html:1093|文字列 updateDirtyStatus|未保存：|join|—|—|—|未|未|未翻訳|
|bcb1f49d9af22864|Setting.html:1093|文字列 updateDirtyStatus|（画面の切り替え・状態の更新でも入力を保持）|—|—|—|—|未|未|未翻訳|
|505ff693d90b0ac0|Setting.html:1093|文字列 updateDirtyStatus|保存済みの設定を表示しています|—|—|—|—|未|未|未翻訳|
|50471b0f450ee97e|Setting.html:1094|画面 requireSaved|先に未保存の手順を保存するか「入力を戻す」を選んでください：|map|—|—|—|未|未|未翻訳|
|e8c3218cb18321cd|Setting.html:1094|文字列 requireSaved|\n入力内容は保持しています。|—|—|—|—|未|未|未翻訳|
|6564f3f92bd5ff08|Setting.html:1107|文字列 requireSaved|現在の設定を取得できませんでした。「状態を更新」で再試行してください。自動実行の停止はできます。|—|—|—|—|未|未|未翻訳|
|c62d76846cc9c1fa|Setting.html:1125|エラー requireSaved|回答列を確認できません。候補を再取得してください。|—|—|—|—|未|未|未翻訳|
|6dd783b728d437a8|Setting.html:1126|エラー requireSaved|先に列の設定を再開してください。|—|—|—|—|未|未|未翻訳|
|1e55bc609c61e4fd|Setting.html:1129|エラー requireSaved|新しい列名を入力してください。|—|—|—|—|未|未|未翻訳|
|854c0068e49cbdeb|Setting.html:1135|文字列 requireSaved|追加する列を確認|—|—|—|—|未|未|未翻訳|
|cd67822fe5ae9ca3|Setting.html:1135|文字列 requireSaved|全|count|—|—|—|未|未|未翻訳|
|36b3c6584988a356|Setting.html:1135|文字列 requireSaved|クラスの不足分を追加します。|count|—|—|—|未|未|未翻訳|
|03277491ebae617f|Setting.html:1135|文字列 requireSaved|今後作成するフォームの回答タブに追加します。|—|—|—|—|未|未|未翻訳|
|f525bfb791dc0124|Setting.html:1135|文字列 requireSaved|既存の回答と採点値は保持します。|—|—|—|—|未|未|未翻訳|
|de24df17998dc656|Setting.html:1135,2469|文字列 requireSaved|保存する|—|—|—|—|未|未|未翻訳|
|79a1a83403ac36bc|Setting.html:1145|文字列 requireSaved|設定を保存しました。|—|—|—|—|未|未|未翻訳|
|64e2d307def35a8a|Setting.html:1145|文字列 requireSaved|時間帯の入力は保持しています。|—|—|—|—|未|未|未翻訳|
|074926c9803420d7|Setting.html:1159|文字列 requireSaved|時間帯は「自動実行」で確定してください。入力は保持しています。|—|—|—|—|未|未|未翻訳|
|9874e9e6d1d194be|Setting.html:1159|文字列 requireSaved|保存する変更はありません。|—|—|—|—|未|未|未翻訳|
|d36f6c469c35fe34|Setting.html:1161|画面 requireSaved|外部で設定が変更されています。各手順の入力を確認し、競合を解消してから保存してください。入力は保持しています。|—|—|—|—|未|未|未翻訳|
|4c9b403ebe327ef6|Setting.html:1166|文字列 confirmAction|実行する|—|—|—|—|未|未|未翻訳|
|68558649a1d02fdb|Setting.html:1171|文字列 actionSummary|送信先：送信シートの生徒（Classroom）\n未送信：|count|—|—|—|未|未|未翻訳|
|fc41f37a56de7cf8|Setting.html:1171|文字列 actionSummary|件\n送信確認待ち：|count|—|—|—|未|未|未翻訳|
|849161cf8f0bdecf|Setting.html:1171|文字列 actionSummary|件（自動再送しません）\n送信後のメッセージは取り消せません。先に送信シートの本文と宛先をご確認ください。|—|—|—|—|未|未|未翻訳|
|73d2e8f46feed94a|Setting.html:1173|文字列 actionSummary|対象：評価データ|count|—|—|—|未|未|未翻訳|
|83d67740ab510b0f|Setting.html:1173|文字列 actionSummary|行\nデータ行を削除します。元のフォーム回答と送信シートは残ります。削除は元に戻せません。|—|—|—|—|未|未|未翻訳|
|604fd4c4054c3757|Setting.html:1174|文字列 actionSummary|対象：送信シート|count|—|—|—|未|未|未翻訳|
|ca0926a662b5aec7|Setting.html:1174|文字列 actionSummary|行\n未送信|count|—|—|—|未|未|未翻訳|
|98c50406e096c250|Setting.html:1174|文字列 actionSummary|件、送信確認待ち|count|—|—|—|未|未|未翻訳|
|028b0484437d3ba8|Setting.html:1174|文字列 actionSummary|件を含む送信記録を削除します。\n削除は元に戻せません。送信状況と必要な記録を保存してから実行してください。|—|—|—|—|未|未|未翻訳|
|b3fa7af56f19d80a|Setting.html:1175|文字列 actionSummary|対象：エラーシート|count|—|—|—|未|未|未翻訳|
|de112b5c3839a362|Setting.html:1175|文字列 actionSummary|行\nエラーログを削除します。原因そのものは解消されません。削除は元に戻せません。|—|—|—|—|未|未|未翻訳|
|4ea92f95988349fd|Setting.html:1182|文字列 actionSummary|生徒への送信|—|—|—|—|未|未|未翻訳|
|0294cdeaee995a6c|Setting.html:1182|文字列 actionSummary|評価データの削除|—|—|—|—|未|未|未翻訳|
|a3b92e1681d87ddc|Setting.html:1182|文字列 actionSummary|送信シートの削除|—|—|—|—|未|未|未翻訳|
|4e47905cd096c302|Setting.html:1182|文字列 actionSummary|エラーログの削除|—|—|—|—|未|未|未翻訳|
|a8834f52bfc783f7|Setting.html:1185|文字列 actionSummary|処理が完了しました。|—|—|—|—|未|未|未翻訳|
|ac453778fb15e20e|Setting.html:1189|画面 actionSummary|自動実行の開始には手順1〜5の完了が必要です。|—|—|—|—|未|未|未翻訳|
|07642aabbaff2262|Setting.html:1192|画面 actionSummary|回答先と通知先で通知先を登録してください。|—|—|—|—|未|未|未翻訳|
|aee2b3deeb9fee67|Setting.html:1193|画面 actionSummary|準備、送信、通知の順に時間帯を設定してください。|—|—|—|—|未|未|未翻訳|
|5974e1c3c4be38df|Setting.html:1194|文字列 actionSummary|このアカウントが作成した管理対象の自動実行を停止します。\n|—|—|—|—|未|未|未翻訳|
|8dd328caf51d7cf4|Setting.html:1194,1194|文字列 actionSummary|以前の処理のトリガー|legacyCount|—|—|—|未|未|未翻訳|
|590ae9dc8cc09d9e|Setting.html:1194|文字列 actionSummary|件も削除します。\n|legacyCount|—|—|—|未|未|未翻訳|
|7674d1319726d4c6|Setting.html:1194|文字列 actionSummary|他の用途や別アカウントのトリガーは対象外です。|—|—|—|—|未|未|未翻訳|
|b83463519792e4da|Setting.html:1194|文字列 actionSummary|毎日・日本時間\n送信データの準備：|importHour|—|—|—|未|未|未翻訳|
|40534b10aa7b4e18|Setting.html:1194|文字列 actionSummary|時台\n生徒への送信：|importHour, deliveryHour|—|—|—|未|未|未翻訳|
|002249195ca44c6f|Setting.html:1194|文字列 actionSummary|時台\n|deliveryHour|—|—|—|未|未|未翻訳|
|15ba01b65ff4feef|Setting.html:1194|文字列 actionSummary|定期メール：|reminderHour|—|—|—|未|未|未翻訳|
|9b08480c8db2b940|Setting.html:1194|文字列 actionSummary|時台|reminderHour, join|—|—|—|未|未|未翻訳|
|e5ac525c26179722|Setting.html:1194|文字列 actionSummary|定期メール：オフ\n|—|—|—|—|未|未|未翻訳|
|c0ca09ae0ce44afe|Setting.html:1194|文字列 actionSummary|件を削除して切り替えます。\n|legacyCount|—|—|—|未|未|未翻訳|
|0309e71a0028aec7|Setting.html:1194|文字列 actionSummary|開始後は生徒へ自動的に送信されます。|—|—|—|—|未|未|未翻訳|
|b0a8d282e4ee6998|Setting.html:1195|文字列 actionSummary|自動実行を停止する|—|—|—|—|未|未|未翻訳|
|89ee362213a228ac|Setting.html:1195|文字列 actionSummary|自動実行の時間帯を変更する|—|—|—|—|未|未|未翻訳|
|74b4cdb967b9b6a7|Setting.html:1195|文字列 actionSummary|自動実行を開始する|—|—|—|—|未|未|未翻訳|
|bcdaf9d7fa3d6d46|Setting.html:1195|文字列 actionSummary|停止する|—|—|—|—|未|未|未翻訳|
|90541f09b3e799f5|Setting.html:1195|文字列 actionSummary|開始・更新する|—|—|—|—|未|未|未翻訳|
|5e77fe97e9f000a9|Setting.html:1201|画面 actionSummary|自動実行を設定しました。|—|—|—|—|未|未|未翻訳|
|f3887146d7f38b17|Setting.html:1203|文字列 actionSummary|管理対象の自動実行は停止しましたが、以前の処理のトリガーが残っています。自動実行画面の注意事項を確認してください。|—|—|—|—|未|未|未翻訳|
|015a0b470870ff69|Setting.html:1203|文字列 actionSummary|自動実行を停止しました。|—|—|—|—|未|未|未翻訳|
|a8c14c90482ca8ee|Setting.html:1206|文字列 actionSummary|\nただし、停止後の画面更新に失敗しました。「状態を更新」で再取得してください。\n|message, String|—|—|—|未|未|未翻訳|
|a80416e8309e5c93|Setting.html:1209|文字列 profileSummary|\n\n確認事項：\n|join|—|—|—|未|未|未翻訳|
|2e5e3635e26511f1|Setting.html:1210|画面 profileSummary|設定ファイルは|—|—|—|—|未|未|未翻訳|
|4ab011b7303ca573|Setting.html:1210|文字列 profileSummary|以下のJSONを選んでください。|—|—|—|—|未|未|未翻訳|
|33764cd6aabc2e28|Setting.html:1210|画面 profileSummary|読み込んだ設定の内容を確認してください。まだ適用していません。|—|—|—|—|未|未|未翻訳|
|f57b3146df23657f|Setting.html:1211|文字列 profileSummary|読み込んだ設定を適用する|—|—|—|—|未|未|未翻訳|
|1585b05c2a212093|Setting.html:1211|文字列 profileSummary|適用する|—|—|—|—|未|未|未翻訳|
|7d5caff48c7e4ff6|Setting.html:1211|文字列 profileSummary|設定を適用しました。|—|—|—|—|未|未|未翻訳|
|767508f79138f623|Setting.html:1211|画面 profileSummary|設定は適用しましたが、画面の更新に失敗しました。「状態を更新」で再取得してください。\n|String|—|—|—|未|未|未翻訳|
|a08907e6e6a311d6|Setting.html:1218|文字列 profileSummary|未保存の入力があります|—|—|—|—|未|未|未翻訳|
|ded6db450a5a1405|Setting.html:1218|文字列 profileSummary|画面を閉じると、未保存の入力は失われます。\n保存する場合はキャンセルして、各手順の保存ボタンを押してください。|—|—|—|—|未|未|未翻訳|
|4564b9bef6b6a840|Setting.html:1218|文字列 profileSummary|保存せず閉じる|—|—|—|—|未|未|未翻訳|
|7b1f5e7fe33ff626|Setting.html:1218|画面 profileSummary|このブラウザーのタブを閉じてください。|—|—|—|—|未|未|未翻訳|
|f8d8851785c88b56|Setting.html:1219|文字列 profileSummary|状態を更新しました。未保存の入力は保持しています。外部で設定が変わった場合、保存時に競合をお知らせします。|—|—|—|—|未|未|未翻訳|
|24892c3e63b5f971|Setting.html:1219|文字列 profileSummary|最新の状態を読み込みました。|—|—|—|—|未|未|未翻訳|
|7c33d612ee9752e3|Setting.html:1220|画面 profileSummary|列名候補は保存済みの参照元から取得します。先に「回答先」を保存してください。|—|—|—|—|未|未|未翻訳|
|deb91d9cf2a4e708|Setting.html:1220|文字列 profileSummary|件の列名候補を取得しました。|length|—|—|—|未|未|未翻訳|
|0acff4dcfb6ba82b|Setting.html:1232|画面 profileSummary|全クラスの列設定を完了しました。|—|—|—|—|未|未|未翻訳|
|6d77ab1817e7edc8|Setting.html:1237|画面 profileSummary|設定ファイルを書き出しました。自動で保存されない場合はリンクから保存してください。|—|—|—|—|未|未|未翻訳|
|0ea9a130cb33dcaf|Setting.html:1251|文字列 profileSummary|この手順の入力を戻す|—|—|—|—|未|未|未翻訳|
|5c644aaecc146afa|Setting.html:1251|文字列 profileSummary|未保存の「|find|—|—|—|未|未|未翻訳|
|f65dcd3efeac6181|Setting.html:1251|文字列 profileSummary|」の入力を破棄し、最後に読み込んだ設定に戻します。|title|—|—|—|未|未|未翻訳|
|6d6ccf3c1201c353|Setting.html:1251|文字列 profileSummary|入力を戻す|—|—|—|—|未|未|未翻訳|
|1a2b89af933372d2|Setting.html:1251|画面 profileSummary|この手順の入力を戻しました。|—|—|—|—|未|未|未翻訳|
|80f8b19bdfd12376|Setting.html:1253|文字列 profileSummary|シートを開きました。|—|—|—|—|未|未|未翻訳|
|3faad52e02bb94eb|Setting.html:1253|文字列 profileSummary|\nシートを編集したら「状態を更新」を押してください。入力中の内容は保持しています。|—|—|—|—|未|未|未翻訳|
|40d4a3f95a9d6b22|Setting.html:1272|placeholder renderWebWelcome|例：化学・1学期中間|button|—|—|—|未|未|未翻訳|
|60d9557ac61adc95|Setting.html:1272|動的HTML renderWebWelcome|運用をはじめる|button|—|—|—|未|未|未翻訳|
|c043bab9170d9b17|Setting.html:1272|動的HTML renderWebWelcome|この管理画面用のスプレッドシートを作成します。|button|—|—|—|未|未|未翻訳|
|fff70ba45d912439|Setting.html:1272|動的HTML renderWebWelcome|運用名|button|—|—|—|未|未|未翻訳|
|85d1d073fb62f5cf|Setting.html:1272|画面 renderWebWelcome|スプレッドシートを作成|—|—|—|—|未|未|未翻訳|
|a6f919238b007947|Setting.html:1272|動的HTML renderWebWelcome|既存のturretスプシがある場合は、そのメニューの「管理画面を開く」を先に実行してください。|—|—|—|—|未|未|未翻訳|
|91fd15f568584398|Setting.html:1272|動的HTML renderWebWelcome|独立GASから新規作成する場合は1プロジェクト1運用です。次期間は別GASへ5ファイルを配置し、設定JSONを再利用します。|—|—|—|—|未|未|未翻訳|
|51b357d8c9f9f1dc|Setting.html:1279,1279,1333,1387,1617|文字列 defaultFormDraft|{class_label} 授業の振り返り|class_label|—|—|—|未|未|未翻訳|
|403850863b45c504|Setting.html:1279|文字列 defaultFormDraft|フォーム回答|—|—|—|—|未|未|未翻訳|
|984ca7c76e34eab1|Setting.html:1279|文字列 defaultFormDraft|メールアドレス|—|—|—|—|未|未|未翻訳|
|a409bcbd165e35ea|Setting.html:1279|文字列 defaultFormDraft|名前|—|—|—|—|未|未|未翻訳|
|c2f770a779592ca3|Setting.html:1304|動的HTML renderFormSettingsEditor|の短い表記|esc|—|—|—|未|未|未翻訳|
|8c353d1b4d2eb062|Setting.html:1306|動的HTML renderFormSettingsEditor|設定を編集：|esc|—|—|—|未|未|未翻訳|
|4a66915743cb7b38|Setting.html:1306|動的HTML renderFormSettingsEditor|保存済み設定を読み込みました。変更した項目だけを、選択したフォームへ反映します。各クラスの変更していない設定は保持します。|field|—|—|—|未|未|未翻訳|
|761c93bbb1fe935d|Setting.html:1306|文字列 renderFormSettingsEditor|フォーム名（{class_label} は短い表記）|class_label|—|—|—|未|未|未翻訳|
|f4a716f38cd311a9|Setting.html:1306|文字列 renderFormSettingsEditor|回答許可ドメイン（@なし）|—|—|—|—|未|未|未翻訳|
|bbc10e6b55e48f03|Setting.html:1306|文字列 renderFormSettingsEditor|個別に許可するメール|—|—|—|—|未|未|未翻訳|
|b8bdb56b23cdd5c6|Setting.html:1306|動的HTML renderFormSettingsEditor|クラスの短い表記を編集|labels|—|—|—|未|未|未翻訳|
|6b65d9a510dc08d3|Setting.html:1306|動的HTML renderFormSettingsEditor|フォーム名と資料タイトルへ反映します。回答タブ名は返却履歴を保持するため変更しません。|labels|—|—|—|未|未|未翻訳|
|9951cb8b725e771b|Setting.html:1306|動的HTML renderFormSettingsEditor|ひな形・保存先・回答列の設定|labels, esc|—|—|—|未|未|未翻訳|
|d34eb292a99eaa75|Setting.html:1306|動的HTML renderFormSettingsEditor|ひな形：|labels, esc|—|—|—|未|未|未翻訳|
|b0e80b44acdf0c87|Setting.html:1306|動的HTML renderFormSettingsEditor|保存先：|esc|—|—|—|未|未|未翻訳|
|bafcca5fb6a695f7|Setting.html:1306|動的HTML renderFormSettingsEditor|メール列：|esc|—|—|—|未|未|未翻訳|
|fd2e46945df2a64b|Setting.html:1306|文字列 renderFormSettingsEditor|／ 名前列：|esc|—|—|—|未|未|未翻訳|
|7c665439dc8f10ee|Setting.html:1306|動的HTML renderFormSettingsEditor|これらは作成時の設定です。設問はひな形を編集して「ひな形から更新」、評価・コメント列は専用の手順で追加できます。|targets|—|—|—|未|未|未翻訳|
|494fec24d5980467|Setting.html:1306|動的HTML renderFormSettingsEditor|変更を適用するフォーム|targets|—|—|—|未|未|未翻訳|
|dd39f8c6cdb4d2e0|Setting.html:1306|動的HTML renderFormSettingsEditor|投稿タイトルと投稿文は「資料を投稿」で保存してください。公開状態・予約日時・回答・採点結果は保持します。回答許可先を変更する場合は受付を一時停止し、完了後に元の状態へ戻します。|targets, button|—|—|—|未|未|未翻訳|
|60ebf618d4f3634f|Setting.html:1306|画面 renderFormSettingsEditor|変更内容を確認して保存|—|—|—|—|未|未|未翻訳|
|d3697a0f5694ba75|Setting.html:1306|画面 renderFormSettingsEditor|編集を取り消す|—|—|—|—|未|未|未翻訳|
|2ba2b7331bf0c210|Setting.html:1324|動的HTML templateFormInput|ひな形を編集|—|—|—|—|未|未|未翻訳|
|e6355d0c2a32026f|Setting.html:1325|画面 templateFormInput|保存済み設定を読み込む|—|—|—|—|未|未|未翻訳|
|5f2093d3f4ad7d7e|Setting.html:1326|ヘルプ templateFormInput|ひな形フォームURL|—|—|—|—|未|未|未翻訳|
|83b0ba121fbed95d|Setting.html:1326|ヘルプ templateFormInput|このスプレッドシートと同じフォルダに、必須の「授業の日付」を入れたひな形を作成し、URLを自動入力します。その他の設問を追加し、メール収集はフォーム側で必ず「確認済み」に設定してください。|—|—|—|—|未|未|未翻訳|
|5bec5fbed7bd7d4f|Setting.html:1326|画面 templateFormInput|ひな形フォームを新規作成|—|—|—|—|未|未|未翻訳|
|fb707315dcf4bdae|Setting.html:1326|動的HTML templateFormInput|ひな形の「設定 → 回答 → メールアドレスを収集する」を「確認済み」に設定した|helpButton|—|—|—|未|未|未翻訳|
|878bc0151a7ad096|Setting.html:1326|ヘルプ templateFormInput|メール収集の確認|—|—|—|—|未|未|未翻訳|
|bfec8ec010e602c1|Setting.html:1326|ヘルプ templateFormInput|メール収集の有効・無効は自動確認します。収集方式は自動判定できないため、フォーム画面で確認してください。|—|—|—|—|未|未|未翻訳|
|3fd2e81234e7f706|Setting.html:1349|エラー materialSettingsChanges|新しいトピック名を入力してください。|—|—|—|—|未|未|未翻訳|
|ce80ff3468012059|Setting.html:1350|エラー materialSettingsChanges|トピック名は100文字以内で指定してください。|—|—|—|—|未|未|未翻訳|
|109ff0e7073e9540|Setting.html:1357|文字列 materialTopicSummary|変更しない（既存のまま）|—|—|—|—|未|未|未翻訳|
|409bdd951cf0165d|Setting.html:1358|文字列 materialTopicSummary|トピック：|—|—|—|—|未|未|未翻訳|
|2d494e6f9ec38354|Setting.html:1359|文字列 materialTopicSummary|（なし・登録済みのトピックを解除）|—|—|—|—|未|未|未翻訳|
|bc1e1fb9711e2f1c|Setting.html:1407|文字列 individualMaterialSettings|トピックを取得できませんでした：|—|—|—|—|未|未|未翻訳|
|da5a911fa00f9522|Setting.html:1411|文字列 missingMaterialTopicsSummary|\n\n同名トピックがないクラス：\n|map|—|—|—|未|未|未翻訳|
|df38a49e4b0d9eef|Setting.html:1411|文字列 missingMaterialTopicsSummary|\n上記のクラスに同名トピックを作成して反映します。|—|—|—|—|未|未|未翻訳|
|c67d4c66badb2aa2|Setting.html:1414|文字列 remoteMaterialDifferencesSummary|Classroom の資料|—|—|—|—|未|未|未翻訳|
|33c25e7d2cd89c8b|Setting.html:1415|文字列 remoteMaterialDifferencesSummary|\n\nClassroom側の文面の差分：\n|join|—|—|—|未|未|未翻訳|
|b99e92281d93c94a|Setting.html:1419,1442|文字列 batchMaterialSaveStatus|保存済み|—|—|—|—|未|未|未翻訳|
|3233df8108b9ad2a|Setting.html:1419|文字列 batchMaterialSaveStatus|未保存|—|—|—|—|未|未|未翻訳|
|51f6db61bae9930e|Setting.html:1424|画面 requireMaterialSettings|先に対象のクラスを選択して「設定を保存」を押してください：|map|—|—|—|未|未|未翻訳|
|50df0f96947221b1|Setting.html:1439|文字列 updateMaterialSettingsControls|：このボタンは投稿タイトル・投稿文・トピックだけを保存します。|—|—|—|—|未|未|未翻訳|
|1f01c3e1af9f7fbd|Setting.html:1442|文字列 updateMaterialSettingsControls|未保存：保存してから投稿してください。|—|—|—|—|未|未|未翻訳|
|6b471df15c192c14|Setting.html:1449|エラー scheduleInputToIso|日本時間の日時を入力してください。|—|—|—|—|未|未|未翻訳|
|38cf24869c35dd3d|Setting.html:1451|エラー scheduleInputToIso|日時が不正です。|—|—|—|—|未|未|未翻訳|
|38072a4556f6e66d|Setting.html:1462,1468,1520|文字列 scheduleDisplay|日時が不正です。|—|—|—|—|未|未|未翻訳|
|b26430a0598073e6|Setting.html:1463,1475,1845,2015|文字列 scheduleDisplay|日月火水木金土|—|—|—|—|未|未|未翻訳|
|b2e89236a23d9e42|Setting.html:1464|文字列 scheduleDisplay|（日本時間）|—|—|—|—|未|未|未翻訳|
|9bd1a0ce9d4073f7|Setting.html:1487|エラー parseDateInputText|日付は年/月/日、日時は年/月/日 時:分で入力してください。|—|—|—|—|未|未|未翻訳|
|518d97bae91cfb51|Setting.html:1489|エラー parseDateInputText|日付・日時が不正です。|—|—|—|—|未|未|未翻訳|
|a3711f5d99a75d8f|Setting.html:1497|文字列 dateInputControl|年/月/日|—|—|—|—|未|未|未翻訳|
|9012aa3883bd05cd|Setting.html:1497|文字列 dateInputControl|年/月/日 時:分|—|—|—|—|未|未|未翻訳|
|688c8a30372818e9|Setting.html:1497|動的HTML dateInputControl|をカレンダーで選択|described|—|—|—|未|未|未翻訳|
|3843557d96ae2d66|Setting.html:1533|動的HTML scheduleInput|（日本時間）|dateInputControl|—|—|—|未|未|未翻訳|
|7611df1334fc6a48|Setting.html:1533|文字列 scheduleInput|（日本時間）|label|—|—|—|未|未|未翻訳|
|e4ee1c1dd0c85a3d|Setting.html:1539,2303|エラー validatePublishingDates|未来の日時を入力してください。|—|—|—|—|未|未|未翻訳|
|2d5485c7951c5949|Setting.html:1540|文字列 validatePublishingDates|：受付終了日時は資料の公開予定より後にしてください。|—|—|—|—|未|未|未翻訳|
|f96cf957d2491c1f|Setting.html:1564|画面 acceptManagedPostingState|日時を各クラスの個別設定に保存しました。|—|—|—|—|未|未|未翻訳|
|1148f6f873deaa51|Setting.html:1578|文字列 individualOperations|設定の更新を再開|—|—|—|—|未|未|未翻訳|
|9565cd635c9ba41b|Setting.html:1578,1579,1583,1584,1595|文字列 individualOperations|回答受付を停止|—|—|—|—|未|未|未翻訳|
|40365214314427bc|Setting.html:1579|文字列 individualOperations|更新を再開|—|—|—|—|未|未|未翻訳|
|cf2091c82b354637|Setting.html:1581|文字列 individualOperations|フォームを準備|—|—|—|—|未|未|未翻訳|
|b3f0943b1937a37d|Setting.html:1582|文字列 individualOperations|資料を再投稿|—|—|—|—|未|未|未翻訳|
|c3ec4e5fff2a781e|Setting.html:1583,1595|文字列 individualOperations|回答受付を開始|—|—|—|—|未|未|未翻訳|
|888fbdeafb541979|Setting.html:1583|文字列 individualOperations|ひな形から更新|—|—|—|—|未|未|未翻訳|
|a5d003f5798b545c|Setting.html:1585,1595|文字列 individualOperations|資料の予約を取消|—|—|—|—|未|未|未翻訳|
|82bfb5f4544cad99|Setting.html:1586|文字列 individualOperations|資料の予約日時を反映|—|—|—|—|未|未|未翻訳|
|cd0d3058b513ae23|Setting.html:1587|文字列 individualOperations|受付終了日時を反映|—|—|—|—|未|未|未翻訳|
|af796bab12a1249d|Setting.html:1588,1595|文字列 individualOperations|受付終了予約を取消|—|—|—|—|未|未|未翻訳|
|ab25bf9e73b413d0|Setting.html:1590|文字列 individualOperations|投稿結果を照合|—|—|—|—|未|未|未翻訳|
|682e81431126211e|Setting.html:1590|文字列 individualOperations|投稿状態を確認|—|—|—|—|未|未|未翻訳|
|a7680e093f29e3a9|Setting.html:1591,1595|文字列 individualOperations|投稿を削除|—|—|—|—|未|未|未翻訳|
|70579b567039a2d6|Setting.html:1592|文字列 individualOperations|保存済みの投稿文面を読み込む|—|—|—|—|未|未|未翻訳|
|5ffb35e74e60497e|Setting.html:1595|文字列 managedActionLabel|資料を予約|—|—|—|—|未|未|未翻訳|
|ab683c367d36cd45|Setting.html:1595|文字列 managedActionLabel|予約日時を変更|—|—|—|—|未|未|未翻訳|
|5ff7615142698e0c|Setting.html:1595|文字列 managedActionLabel|受付終了日時を設定|—|—|—|—|未|未|未翻訳|
|5be407544d53665b|Setting.html:1598|文字列 managedActionSummary|\n資料公開：|scheduleDisplay|—|—|—|未|未|未翻訳|
|a42d48f50533e5f0|Setting.html:1599|文字列 managedActionSummary|\n受付終了：|scheduleDisplay|—|—|—|未|未|未翻訳|
|e27e484420ec39d7|Setting.html:1600|文字列 managedActionSummary|\n現在のフォーム：|—|—|—|—|未|未|未翻訳|
|6b6c46e3dbea59e4|Setting.html:1600,1864|文字列 managedActionSummary|受付中|—|—|—|—|未|未|未翻訳|
|44959a8099107b1a|Setting.html:1600,1864|文字列 managedActionSummary|受付停止|—|—|—|—|未|未|未翻訳|
|0bba1045b39fd9b6|Setting.html:1601|文字列 managedActionSummary|\n回答受付開始：|scheduleDisplay|—|—|—|未|未|未翻訳|
|2a3b2c4c44b0ac88|Setting.html:1602|文字列 managedActionSummary|\nClassroomでの公開を確認してからフォームの受付を開始します。|—|—|—|—|未|未|未翻訳|
|81324524a85b1398|Setting.html:1603|文字列 managedActionSummary|\n約5分間隔で期限を確認し、受付を停止します。実行時刻は遅れる場合があります。|—|—|—|—|未|未|未翻訳|
|2d410ff26b59a116|Setting.html:1604|文字列 managedActionSummary|\n資料を下書きとして保持します。フォーム受付と受付終了予約は変更しません。|—|—|—|—|未|未|未翻訳|
|f064abc6dd3625cb|Setting.html:1605|文字列 managedActionSummary|\n受付終了の予約だけを取り消します。資料の公開予定は変更せず、フォーム受付も自動再開しません。|—|—|—|—|未|未|未翻訳|
|2514f68c8edbd95b|Setting.html:1607|文字列 managedActionSummary|\n投稿ID：|postId|—|—|—|未|未|未翻訳|
|83278a3f569590e1|Setting.html:1607|文字列 managedActionSummary|\n投稿日時：|postId|—|—|—|未|未|未翻訳|
|15f88c6e6f553692|Setting.html:1607|文字列 managedActionSummary|未取得|—|—|—|—|未|未|未翻訳|
|ded63e42f9c84e3d|Setting.html:1607|文字列 managedActionSummary|\n投稿だけを削除します。回答・採点・送信済み状態は保持されます。削除した投稿は元に戻せません。|—|—|—|—|未|未|未翻訳|
|35fccc446198f3ff|Setting.html:1610|文字列 managedStage|準備待ち|—|—|—|—|未|未|未翻訳|
|6199d7d80f6f8d50|Setting.html:1610|文字列 managedStage|作成結果の確認待ち|—|—|—|—|未|未|未翻訳|
|b4ef40101891c9e4|Setting.html:1610|文字列 managedStage|フォーム作成済み|—|—|—|—|未|未|未翻訳|
|00087a466dd14641|Setting.html:1610|文字列 managedStage|回答先を設定中|—|—|—|—|未|未|未翻訳|
|550454b7f95b5e34|Setting.html:1610|文字列 managedStage|列を準備中|—|—|—|—|未|未|未翻訳|
|615fd1d7218cc64d|Setting.html:1610|文字列 managedStage|配布準備完了|—|—|—|—|未|未|未翻訳|
|6e03f9395001b75c|Setting.html:1610|文字列 managedStage|投稿結果の確認待ち|—|—|—|—|未|未|未翻訳|
|7530d8fab4b09bd2|Setting.html:1610|文字列 managedStage|予約変更結果の確認待ち|—|—|—|—|未|未|未翻訳|
|7614a4ddb731f46f|Setting.html:1610,1846,2202|文字列 managedStage|予約済み|—|—|—|—|未|未|未翻訳|
|61d3e357133eb93a|Setting.html:1610|文字列 managedStage|資料は下書き|—|—|—|—|未|未|未翻訳|
|193ee046168d1bfc|Setting.html:1610,1846|文字列 managedStage|投稿済み|—|—|—|—|未|未|未翻訳|
|47a08ce9a6b0fe56|Setting.html:1610|文字列 managedStage|削除結果の確認待ち|—|—|—|—|未|未|未翻訳|
|0e6e5f0c1a6a41f8|Setting.html:1610|文字列 managedStage|投稿を削除済み|—|—|—|—|未|未|未翻訳|
|99d2467f0b20d1df|Setting.html:1612|画面 managedStage|タイトル|—|—|—|—|未|未|未翻訳|
|bce8e7c3586210ef|Setting.html:1612|文字列 managedStage|投稿文|—|—|—|—|未|未|未翻訳|
|2131308e9e4902bf|Setting.html:1612,1906,2052,2132|文字列 managedStage|トピック|—|—|—|—|未|未|未翻訳|
|ad4b59dfeedb168f|Setting.html:1612|文字列 managedStage|公開日時|—|—|—|—|未|未|未翻訳|
|8ee0f6e44563a366|Setting.html:1612|文字列 managedStage|受付開始|—|—|—|—|未|未|未翻訳|
|44acded34c4db198|Setting.html:1612|文字列 managedStage|受付終了|—|—|—|—|未|未|未翻訳|
|e3521fc19af119e7|Setting.html:1675|文字列 job|の状態を確認してください。|name|—|—|—|未|未|未翻訳|
|50e0a17e12b214a9|Setting.html:1693|ヘルプ publicationPanel|資料を投稿|—|—|—|—|未|未|未翻訳|
|ad91f45e862dabff|Setting.html:1693|ヘルプ publicationPanel|Classroomの「授業」に資料を即時投稿、または日時を指定して予約します。タイトルには {class_label} を使えます。受付開始の「公開と同時」は公開確認後に開始します。タイマーは約5分間隔で、実行が遅れることがあります。|class_label|—|—|—|未|未|未翻訳|
|5e7c384ec7542ab4|Setting.html:1694|動的HTML publicationPanel|「フォームを準備」でクラス別のフォームを作成してください。|html|—|—|—|未|未|未翻訳|
|f250100c0c61ddbc|Setting.html:1695|画面 publicationPanel|タイマーを修復|—|—|—|—|未|未|未翻訳|
|71215f8e77bea4a9|Setting.html:1697|画面 publicationPanel|トピックを再取得|—|—|—|—|未|未|未翻訳|
|6512af75e6032a3d|Setting.html:1697|画面 publicationPanel|すべてのフォームを更新|—|—|—|—|未|未|未翻訳|
|269b2460874b30e8|Setting.html:1697|画面 publicationPanel|状態を再取得|—|—|—|—|未|未|未翻訳|
|c5516a5f471a7f3b|Setting.html:1822|aria-label mountPublicationBoard|クラス別の投稿一覧|—|—|—|—|未|未|未翻訳|
|e434981cccdfd559|Setting.html:1822|aria-label mountPublicationBoard|クラス別の投稿とフォーム受付|—|—|—|—|未|未|未翻訳|
|0925343846da117d|Setting.html:1823|aria-label mountPublicationBoard|全クラスを選択|—|—|—|—|未|未|未翻訳|
|1d7d3c1ce061c122|Setting.html:1827|aria-label mountPublicationBoard|閉じる|—|—|—|—|未|未|未翻訳|
|2d61c409bbc14ea7|Setting.html:1819|動的HTML mountPublicationBoard|日時は日本時間です。複数選択で表の先頭に共通の入力欄が開きます。色付きの編集箇所は未保存です。|—|—|—|—|未|未|未翻訳|
|82e61a1b3364078e|Setting.html:1821|動的HTML mountPublicationBoard|未投稿だけ選択|—|—|—|—|未|未|未翻訳|
|d94a2cb5e6abd644|Setting.html:1821|動的HTML mountPublicationBoard|選択解除|—|—|—|—|未|未|未翻訳|
|a8606ecee6907fe1|Setting.html:1821|動的HTML mountPublicationBoard|適用を取り消す|—|—|—|—|未|未|未翻訳|
|038aed511c8f1efb|Setting.html:1821|動的HTML mountPublicationBoard|設定を保存|—|—|—|—|未|未|未翻訳|
|0cfd673cd396fd59|Setting.html:1821|動的HTML mountPublicationBoard|クラスに投稿|—|—|—|—|未|未|未翻訳|
|7fdd21190fe7be76|Setting.html:1823,2815,2816,2819|動的HTML mountPublicationBoard|クラス|—|—|—|—|未|未|未翻訳|
|1215269ac8f502b5|Setting.html:1823|動的HTML mountPublicationBoard|投稿内容|—|—|—|—|未|未|未翻訳|
|e99b2bb01857382a|Setting.html:1823|動的HTML mountPublicationBoard|Classroom投稿|—|—|—|—|未|未|未翻訳|
|b8054ceccd185044|Setting.html:1823|動的HTML mountPublicationBoard|フォーム受付|—|—|—|—|未|未|未翻訳|
|f1fbb1298c0e47e2|Setting.html:1823|動的HTML mountPublicationBoard|状態|—|—|—|—|未|未|未翻訳|
|7b251f8b03b83114|Setting.html:1827|動的HTML mountPublicationBoard|キャンセル|—|—|—|—|未|未|未翻訳|
|a69d83a39802ebdf|Setting.html:1846|文字列 mountPublicationBoard|削除済み|—|—|—|—|未|未|未翻訳|
|ca4357012c8f1f80|Setting.html:1846|文字列 mountPublicationBoard|予約解除|—|—|—|—|未|未|未翻訳|
|af2f76afb9869563|Setting.html:1846|文字列 mountPublicationBoard|未投稿|—|—|—|—|未|未|未翻訳|
|68b8b45ab590404f|Setting.html:1849|文字列 dialog|キャンセル|—|—|—|—|未|未|未翻訳|
|db265d9b665348b2|Setting.html:1856|動的HTML dialog|対象|esc|—|—|—|未|未|未翻訳|
|2183ed3c925a1a7f|Setting.html:1858,2001,2129|文字列 dialog|今すぐ投稿|—|—|—|—|未|未|未翻訳|
|048f53bd5873f3a0|Setting.html:1858,2001|文字列 dialog|公開と同時|—|—|—|—|未|未|未翻訳|
|d9463fb28974bbc9|Setting.html:1858,2001|文字列 dialog|終了なし|—|—|—|—|未|未|未翻訳|
|dd37d9fdf71d9e56|Setting.html:1858,2052,2132,2788,2788|文字列 dialog|指定なし|—|—|—|—|未|未|未翻訳|
|0b3b812a2677b344|Setting.html:1858|文字列 dialog|（空欄）|—|—|—|—|未|未|未翻訳|
|f48a36dfb27be60a|Setting.html:1864|文字列 badges|受付前|—|—|—|—|未|未|未翻訳|
|bb109f6a1dfae572|Setting.html:1866|文字列 badges|登録内容が変わりました。未保存の変更を確認してください。|—|—|—|—|未|未|未翻訳|
|7dd9d69176577dbb|Setting.html:1867|aria-label badges|Classroom|post|—|—|—|未|未|未翻訳|
|e3bc4fd3908ea7e2|Setting.html:1867|aria-label badges|フォーム|post|—|—|—|未|未|未翻訳|
|d73fb26c53472ab4|Setting.html:1870|文字列 content|選択行|—|—|—|—|未|未|未翻訳|
|ae85e801e57e0ecf|Setting.html:1871|文字列 content|本文を編集済み|—|—|—|—|未|未|未翻訳|
|b7ce24721b2471e3|Setting.html:1871|文字列 content|本文を削除|—|—|—|—|未|未|未翻訳|
|a5b58d77b77ff44d|Setting.html:1871,1871,2044|文字列 content|本文を編集|—|—|—|—|未|未|未翻訳|
|d6231a186e8a9edc|Setting.html:1871,2044|文字列 content|本文を追加|—|—|—|—|未|未|未翻訳|
|099516ff3bc1fedc|Setting.html:1873|placeholder content|タイトル|esc|—|—|—|未|未|未翻訳|
|f72b19501689852b|Setting.html:1873|動的HTML content|のタイトル|esc|—|—|—|未|未|未翻訳|
|e9250c9038cadfdf|Setting.html:1874|文字列 content|の|text|—|—|—|未|未|未翻訳|
|3a97943b45a8473e|Setting.html:1878,1907|動的HTML cell|を編集|name, name|—|—|—|未|未|未翻訳|
|78500dc269df50e9|Setting.html:1881|動的HTML dates|開始|start|—|—|—|未|未|未翻訳|
|e776c443661adebc|Setting.html:1881|動的HTML dates|終了|start, end|—|—|—|未|未|未翻訳|
|0a3191e6c1a0e5d6|Setting.html:1886|title render|公開済みのため日時は変更できません|fmt|—|—|—|未|未|未翻訳|
|0d9382bacd296b27|Setting.html:1887|文字列 render|を選択"|—|—|—|—|未|未|未翻訳|
|d1d334c7e29b6e1d|Setting.html:1887|動的HTML render|の個別操作|icon|—|—|—|未|未|未翻訳|
|dfc5f3e678ac759e|Setting.html:1898|文字列 describe|の|classes, fields|—|—|—|未|未|未翻訳|
|7f95323776d41a70|Setting.html:1902|文字列 describe|を適用前に戻しました。|—|—|—|—|未|未|未翻訳|
|7073f5ba1a631584|Setting.html:1906|文字列 bulkCell|公開済み|—|—|—|—|未|未|未翻訳|
|47297402c0f1e715|Setting.html:1906,2309,2309|文字列 bulkCell|変更しない|—|—|—|—|未|未|未翻訳|
|adb9981fe1f0d1cf|Setting.html:1907|aria-label bulkCell|まとめて|name|—|—|—|未|未|未翻訳|
|4fa331840ce19b10|Setting.html:1912|文字列 sync|を適用前に戻します。|—|—|—|—|未|未|未翻訳|
|d1bf3f0d46bc79b7|Setting.html:1912|文字列 sync|「選択行に適用」で変更した内容を保存前に取り消せます。|—|—|—|—|未|未|未翻訳|
|4c1dd171825e42e0|Setting.html:1916|文字列 sync|クラスを選択中|length|—|—|—|未|未|未翻訳|
|d8277918e5de18dd|Setting.html:1919|文字列 sync|選択が2クラス未満になったため、まとめて変更する欄をリセットしました。|—|—|—|—|未|未|未翻訳|
|826407d4767501ca|Setting.html:1923|動的HTML sync|選択行に適用|content|—|—|—|未|未|未翻訳|
|ab0d6e33adaedaf5|Setting.html:1923|動的HTML sync|クリア|—|—|—|—|未|未|未翻訳|
|d9a7028d37ed9678|Setting.html:1926|title sync|選択したクラスの変更を保存します。新しい投稿は行いません。|—|—|—|—|未|未|未翻訳|
|4434b5d683d1111e|Setting.html:1927|title sync|選択したクラスの変更を保存し、未投稿のクラスに投稿・予約します。|—|—|—|—|未|未|未翻訳|
|5af9e3a48323a464|Setting.html:1928|動的HTML sync|まとめて変更を編集中|—|—|—|—|未|未|未翻訳|
|08ec7525c1f1a2d7|Setting.html:1928|動的HTML sync|選択行に適用してください|—|—|—|—|未|未|未翻訳|
|f9ea930456ff23d7|Setting.html:1928|文字列 sync|今すぐ投稿|now|—|—|—|未|未|未翻訳|
|c0c3146a626eedf4|Setting.html:1928|文字列 sync|件　予約|now|—|—|—|未|未|未翻訳|
|33fe98d3036ebd19|Setting.html:1928|文字列 sync|既存の投稿・予約も|existing|—|—|—|未|未|未翻訳|
|7c0b4bc6699a9f7b|Setting.html:1928|文字列 sync|件更新|existing|—|—|—|未|未|未翻訳|
|382bb24917ab2048|Setting.html:1928|文字列 sync|投稿時に設定も保存します|—|—|—|—|未|未|未翻訳|
|d1f1f2820e86c5ac|Setting.html:1928|文字列 sync|設定の変更|length|—|—|—|未|未|未翻訳|
|a3bf6d6359ad137f|Setting.html:1928,2531|文字列 sync|件|length|—|—|—|未|未|未翻訳|
|0fb330a71e98d46d|Setting.html:1928|文字列 sync|新規投稿なし|—|—|—|—|未|未|未翻訳|
|9b38627cfaa0fda1|Setting.html:1928|動的HTML sync|既存の資料は再投稿しません|—|—|—|—|未|未|未翻訳|
|ccd62e47bc674b19|Setting.html:1928|文字列 sync|クラスを選択してください|—|—|—|—|未|未|未翻訳|
|f8477d73106e4601|Setting.html:1946|文字列 select|を選択に追加しました。|name|—|—|—|未|未|未翻訳|
|b286caad96c56637|Setting.html:2007|文字列 calendar|公開前の|length|—|—|—|未|未|未翻訳|
|3bff2bc36036b022|Setting.html:2007,2007,2052,2147,2159|文字列 calendar|クラス|length|—|—|—|未|未|未翻訳|
|17bb533275bf9050|Setting.html:2008|aria-label calendar|閉じる|icon|—|—|—|未|未|未翻訳|
|0788984d1274cfed|Setting.html:2008|aria-label calendar|前の月|icon|—|—|—|未|未|未翻訳|
|d373f6df2827a1fc|Setting.html:2008|aria-label calendar|次の月|icon|—|—|—|未|未|未翻訳|
|36a862a6b0ea72ea|Setting.html:2008|動的HTML calendar|今日|—|—|—|—|未|未|未翻訳|
|3c2745b9e5184167|Setting.html:2008|動的HTML calendar|時刻|—|—|—|—|未|未|未翻訳|
|f9ccd3d125757ace|Setting.html:2008|動的HTML calendar|決定|—|—|—|—|未|未|未翻訳|
|e7186bb43f771dfe|Setting.html:2010|文字列 calendar|日付を選択|—|—|—|—|未|未|未翻訳|
|c75bc42fc8bbdb4f|Setting.html:2010|文字列 calendar|時刻を入力|—|—|—|—|未|未|未翻訳|
|3713e51325227102|Setting.html:2014|文字列 draw|年|y|—|—|—|未|未|未翻訳|
|277b2bbd65a358db|Setting.html:2014|文字列 draw|月|—|—|—|—|未|未|未翻訳|
|dcd2d8d6c56f2f84|Setting.html:2031|画面 draw|適用する日付を選んでください。|—|—|—|—|未|未|未翻訳|
|58e7bfb7ca998a41|Setting.html:2032|画面 draw|未来の日時を指定してください。|—|—|—|—|未|未|未翻訳|
|0fea88a518aed0c2|Setting.html:2035|文字列 draw|の公開・受付開始より後を選んでください。|name|—|—|—|未|未|未翻訳|
|3c583873f683b965|Setting.html:2043|文字列 writing|「選択行に適用」を押すと、選択中のクラスの本文が置き換わります。|—|—|—|—|未|未|未翻訳|
|fa0666cf11a776ce|Setting.html:2043|文字列 writing|タイトルや公開日時はそのままに、本文だけを変更します。|—|—|—|—|未|未|未翻訳|
|9c68bbbef38494fe|Setting.html:2044|動的HTML writing|投稿本文|—|—|—|—|未|未|未翻訳|
|9a30588219337a0e|Setting.html:2044|文字列 writing|生徒に伝えたい内容を入力|—|—|—|—|未|未|未翻訳|
|a496e44ca5fffeeb|Setting.html:2044|文字列 writing|各クラスの本文は異なります|—|—|—|—|未|未|未翻訳|
|fdc57bc0515df79a|Setting.html:2044,2053|文字列 writing|決定|—|—|—|—|未|未|未翻訳|
|bf5478f22b358dc0|Setting.html:2044,2053|文字列 writing|一覧に反映|—|—|—|—|未|未|未翻訳|
|7dbd7a8e1c47077f|Setting.html:2046|エラー writing|共通の本文を入力してください。|—|—|—|—|未|未|未翻訳|
|c88904073a387870|Setting.html:2052|文字列 topicMenu|＋ 新しいトピックを作成|—|—|—|—|未|未|未翻訳|
|0c375d884c0f8dee|Setting.html:2053|文字列 topicMenu|新しいトピックを作成|—|—|—|—|未|未|未翻訳|
|751af2a59240c88d|Setting.html:2053|placeholder topicMenu|例　遺伝情報の発現|—|—|—|—|未|未|未翻訳|
|7ca916cd2d4864ec|Setting.html:2053|動的HTML topicMenu|トピック名|—|—|—|—|未|未|未翻訳|
|f0aefac8c8517e3c|Setting.html:2053|動的HTML topicMenu|設定の保存または投稿の確定時に作成します。同名のトピックがあるクラスでは既存のものを使います。|—|—|—|—|未|未|未翻訳|
|f013165a3a78b75c|Setting.html:2054|エラー topicMenu|1〜100文字のトピック名を入力してください。|—|—|—|—|未|未|未翻訳|
|a00ae7b071c9886f|Setting.html:2065|文字列 individual|未保存の変更を戻す|—|—|—|—|未|未|未翻訳|
|fc4be069eafcf51b|Setting.html:2072|文字列 individual|先に設定を保存するか、未保存の変更を戻してください。|—|—|—|—|未|未|未翻訳|
|05f69f9669c6486e|Setting.html:2077|文字列 individual|保存内容が更新されています|—|—|—|—|未|未|未翻訳|
|1294d992eb8a6c30|Setting.html:2078|文字列 individual|フォーム|—|—|—|—|未|未|未翻訳|
|69af68e8cc449cb7|Setting.html:2078|文字列 individual|回答・採点|—|—|—|—|未|未|未翻訳|
|97da985d3f4beeb0|Setting.html:2078|文字列 individual|投稿を開く|—|—|—|—|未|未|未翻訳|
|d95649a60161e739|Setting.html:2098|文字列 individual|一覧に適用しました。保存・投稿はまだ行っていません。|—|—|—|—|未|未|未翻訳|
|22912a8e1a8a13de|Setting.html:2098|文字列 individual|変更はありません。|—|—|—|—|未|未|未翻訳|
|a1b307f5132e0c03|Setting.html:2120|エラー submit|確認対象が一致しません。|—|—|—|—|未|未|未翻訳|
|696aa3ef0531969e|Setting.html:2125|文字列 submit|対象クラスを確認できませんでした。|—|—|—|—|未|未|未翻訳|
|817adc6e9d995034|Setting.html:2129|文字列 submit|予約投稿|—|—|—|—|未|未|未翻訳|
|de80925856ea428c|Setting.html:2129,2143,2437|文字列 submit|設定を保存|—|—|—|—|未|未|未翻訳|
|4384a97f0f678a3e|Setting.html:2129|文字列 submit|予約済みの資料を更新|—|—|—|—|未|未|未翻訳|
|5f1234b2a9d9ac7b|Setting.html:2129|文字列 submit|公開中の設定を更新|—|—|—|—|未|未|未翻訳|
|3cd41927db9dccc4|Setting.html:2138|文字列 submit|このクラスにトピックを新規作成：|topic|—|—|—|未|未|未翻訳|
|7a200c9b8f3a66af|Setting.html:2142|文字列 submit|対象フォームでメールアドレスの収集が「確認済み」に設定されていることを確認してください。|—|—|—|—|未|未|未翻訳|
|8b90fb6a7f92c36b|Setting.html:2143|文字列 submit|保存と投稿の確認|—|—|—|—|未|未|未翻訳|
|95f9d847d12cd81d|Setting.html:2143|文字列 submit|設定の保存内容を確認|—|—|—|—|未|未|未翻訳|
|401e03b51b074678|Setting.html:2143|文字列 submit|保存して投稿・予約|—|—|—|—|未|未|未翻訳|
|fea7b152e9f0e984|Setting.html:2147|画面 submit|処理中|i|—|—|—|未|未|未翻訳|
|dc932c0cb6e557e7|Setting.html:2159,2531|画面 submit|完了|done|—|—|—|未|未|未翻訳|
|27fe4f8769ede96e|Setting.html:2167,2210|動的HTML renderForms|最新情報を取得中…|—|—|—|—|未|未|未翻訳|
|577eee56665370d9|Setting.html:2167,2167,2210,2210|文字列 renderForms|前回取得した内容を表示しています。|—|—|—|—|未|未|未翻訳|
|82bba2218983c7fc|Setting.html:2167,2210|動的HTML renderForms|最新情報を取得できませんでした。|esc|—|—|—|未|未|未翻訳|
|47bc7711526929a2|Setting.html:2167,2210|画面 renderForms|再取得|—|—|—|—|未|未|未翻訳|
|5a67416f80d613d5|Setting.html:2168,2211|動的HTML renderForms|フォーム情報を取得しています…|—|—|—|—|未|未|未翻訳|
|9841b1024cc9f5b9|Setting.html:2172|文字列 renderForms|保存先フォルダURL|—|—|—|—|未|未|未翻訳|
|f1a5fd102d26a6d9|Setting.html:2172|文字列 renderForms|フォーム名（{class_label} は下の短い表記）|class_label|—|—|—|未|未|未翻訳|
|f673bfc5d97dc9c6|Setting.html:2172|文字列 renderForms|回答を許可する学校ドメイン（@なし・例：school.example）|—|—|—|—|未|未|未翻訳|
|f918fda6502e10b3|Setting.html:2172|文字列 renderForms|個別に許可するメール（個人テスト用など）|—|—|—|—|未|未|未翻訳|
|679ff8f2b83ae0ea|Setting.html:2173|文字列 renderForms|既存のメール列名|—|—|—|—|未|未|未翻訳|
|7ae23e5450737438|Setting.html:2173|文字列 renderForms|名前を補完する列|—|—|—|—|未|未|未翻訳|
|ed284ec572077399|Setting.html:2174|動的HTML renderForms|名前補完・管理・|esc|—|—|—|未|未|未翻訳|
|78bb429f84b46000|Setting.html:2174|動的HTML renderForms|の列は自動作成します。管理・送信状態の列名は変更できません。評価・コメント列は全クラス共通です。|button|—|—|—|未|未|未翻訳|
|7d1be83e4e39c713|Setting.html:2174|画面 renderForms|列の設定へ|—|—|—|—|未|未|未翻訳|
|2a84fe88c3391761|Setting.html:2175|動的HTML renderForms|の短い表記|—|—|—|—|未|未|未翻訳|
|b162ac7a905f258e|Setting.html:2176|動的HTML renderForms|ひな形からフォームを作成|helpButton|—|—|—|未|未|未翻訳|
|9e4d504160118501|Setting.html:2176|ヘルプ renderForms|ひな形からフォームを作成|—|—|—|—|未|未|未翻訳|
|ba121986a05c1442|Setting.html:2176|ヘルプ renderForms|ひな形は「確認済みメールを収集」に設定。作成時は非公開で準備します。|—|—|—|—|未|未|未翻訳|
|5b2bdf32d2418b54|Setting.html:2176|動的HTML renderForms|回答タブと管理用の列|input, columns|—|—|—|未|未|未翻訳|
|3787ba3ac863a375|Setting.html:2176|動的HTML renderForms|クラスの表記|extraSettings|—|—|—|未|未|未翻訳|
|a87e49feb8d25dce|Setting.html:2176|文字列 renderForms|対象クラスを選択してください。|—|—|—|—|未|未|未翻訳|
|fc17014ee9153972|Setting.html:2176|画面 renderForms|クラスを選択する|—|—|—|—|未|未|未翻訳|
|3ccb91cded3be4c2|Setting.html:2176|画面 renderForms|作成内容を確認|—|—|—|—|未|未|未翻訳|
|9593201713a4e586|Setting.html:2187|画面 renderFormRecords|準備を続ける|—|—|—|—|未|未|未翻訳|
|e1900d187c09c340|Setting.html:2189|画面 renderFormRecords|作成結果を照合|—|—|—|—|未|未|未翻訳|
|92f3816946f31f97|Setting.html:2190|画面 renderFormRecords|このフォームだけ再作成|—|—|—|—|未|未|未翻訳|
|56edc05c9c9fb5f7|Setting.html:2194|画面 renderFormRecords|設定の更新を再開|—|—|—|—|未|未|未翻訳|
|36077aacbfda68f6|Setting.html:2194,2196|画面 renderFormRecords|受付停止|—|—|—|—|未|未|未翻訳|
|40b4e2c95ace0865|Setting.html:2196|画面 renderFormRecords|更新を再開|—|—|—|—|未|未|未翻訳|
|26707a38223de1a8|Setting.html:2198|画面 renderFormRecords|投稿結果を照合|—|—|—|—|未|未|未翻訳|
|f50be8a67873cc91|Setting.html:2199|画面 renderFormRecords|投稿を削除|—|—|—|—|未|未|未翻訳|
|362780dd1586ce05|Setting.html:2200|動的HTML renderFormRecords|フォーム|—|—|—|—|未|未|未翻訳|
|8f3f56beccbd607b|Setting.html:2200|動的HTML renderFormRecords|回答・採点|—|—|—|—|未|未|未翻訳|
|761213cbd83047fe|Setting.html:2200|動的HTML renderFormRecords|投稿|—|—|—|—|未|未|未翻訳|
|3138ebb930cf6388|Setting.html:2201|画面 renderFormRecords|設定を編集|—|—|—|—|未|未|未翻訳|
|361c1cf3a917a5da|Setting.html:2202|動的HTML renderFormRecords|資料公開予定：|esc|—|—|—|未|未|未翻訳|
|b9b718d4867dd1e4|Setting.html:2202|動的HTML renderFormRecords|受付終了：|esc|—|—|—|未|未|未翻訳|
|6debdfd440e41326|Setting.html:2202|文字列 renderFormRecords|停止確認済み|—|—|—|—|未|未|未翻訳|
|4f5c950aa07c3f7d|Setting.html:2202|文字列 renderFormRecords|停止失敗・再試行待ち|—|—|—|—|未|未|未翻訳|
|f103481742af96f5|Setting.html:2202|文字列 renderFormRecords|確認待ち|—|—|—|—|未|未|未翻訳|
|08e7141380d545f9|Setting.html:2203|画面 renderFormRecords|個別返却|—|—|—|—|未|未|未翻訳|
|b50685cfcd3c4021|Setting.html:2203|文字列 renderFormRecords|設定の更新途中|—|—|—|—|未|未|未翻訳|
|becc20d5df8b38b3|Setting.html:2203|文字列 renderFormRecords|更新途中|—|—|—|—|未|未|未翻訳|
|616ad75d0008a57a|Setting.html:2203|動的HTML renderFormRecords|最終確認時：回答受付|—|—|—|—|未|未|未翻訳|
|9f59df3364d85ec4|Setting.html:2203|文字列 renderFormRecords|中|—|—|—|—|未|未|未翻訳|
|3217a00e3b87c509|Setting.html:2203|文字列 renderFormRecords|停止|—|—|—|—|未|未|未翻訳|
|84e474e49586abb0|Setting.html:2205|文字列 renderFormRecords|準備したフォーム|—|—|—|—|未|未|未翻訳|
|9e02a1f556c7063a|Setting.html:2205|文字列 renderFormRecords|個別返却の履歴|—|—|—|—|未|未|未翻訳|
|fd41816cebf39c11|Setting.html:2206|動的HTML renderFormRecords|件|length, rows|—|—|—|未|未|未翻訳|
|9d41b03e162ece9b|Setting.html:2206|動的HTML renderFormRecords|対象|length, rows|—|—|—|未|未|未翻訳|
|ed1e84a7af541581|Setting.html:2206|動的HTML renderFormRecords|状態|length, rows|—|—|—|未|未|未翻訳|
|4770d00614a2f896|Setting.html:2206|動的HTML renderFormRecords|操作|length, rows|—|—|—|未|未|未翻訳|
|4c1cb5c1c90cceaa|Setting.html:2206|画面 renderFormRecords|前の50件|—|—|—|—|未|未|未翻訳|
|20f9ee763fff570e|Setting.html:2206|動的HTML renderFormRecords|返却|—|—|—|—|未|未|未翻訳|
|919c5386677502b5|Setting.html:2206|動的HTML renderFormRecords|件|total, button|—|—|—|未|未|未翻訳|
|24143ecd64441e40|Setting.html:2206|画面 renderFormRecords|次の50件|—|—|—|—|未|未|未翻訳|
|2c8ee2752a988e70|Setting.html:2206|動的HTML renderFormRecords|まだ作成履歴がありません。|—|—|—|—|未|未|未翻訳|
|96b66657ddc5c322|Setting.html:2208|動的HTML renderOperationCopy|次の期間用に複製|helpButton|—|—|—|未|未|未翻訳|
|c646f30286bdfdd3|Setting.html:2208|ヘルプ renderOperationCopy|次の期間用に複製|—|—|—|—|未|未|未翻訳|
|6a13dbdee20e89c2|Setting.html:2208|ヘルプ renderOperationCopy|名簿を複製し、設定JSONを出力します。複製先でJSONを読み込み、Webデプロイと自動実行を設定してください。|—|—|—|—|未|未|未翻訳|
|875d19de05a54b98|Setting.html:2208|動的HTML renderOperationCopy|新しい運用名|button|—|—|—|未|未|未翻訳|
|975f37b0296cd589|Setting.html:2208|動的HTML renderOperationCopy|保存先フォルダURL|button|—|—|—|未|未|未翻訳|
|9224d917ebd279f3|Setting.html:2208|画面 renderOperationCopy|複製内容を確認|—|—|—|—|未|未|未翻訳|
|6ac0eca6edec9e75|Setting.html:2212|動的HTML renderReturnHistory|個別返却の投稿を管理|helpButton|—|—|—|未|未|未翻訳|
|e83b357106fb310a|Setting.html:2212|ヘルプ renderReturnHistory|個別返却の投稿管理|—|—|—|—|未|未|未翻訳|
|e0f92dad6a701261|Setting.html:2212|ヘルプ renderReturnHistory|削除しても回答・採点・送信済み状態は保持され、再送しません。|—|—|—|—|未|未|未翻訳|
|a2434d180168c58e|Setting.html:2302|エラー canRefreshMaterialPublications|受付終了日時は資料の公開予定より後にしてください。|—|—|—|—|未|未|未翻訳|
|7e363d5330c38743|Setting.html:2306|画面 canRefreshMaterialPublications|登録できる対象がありません。|—|—|—|—|未|未|未翻訳|
|8c9698c6f55b63d7|Setting.html:2309|文字列 canRefreshMaterialPublications|対象：|labels|—|—|—|未|未|未翻訳|
|d417fc036354a6fb|Setting.html:2309|文字列 canRefreshMaterialPublications|\n資料の公開日時：|labels|—|—|—|未|未|未翻訳|
|72e9b26a596dd903|Setting.html:2309|文字列 canRefreshMaterialPublications|\nフォームの受付終了日時：|—|—|—|—|未|未|未翻訳|
|968f607a9eaf96bb|Setting.html:2309|文字列 canRefreshMaterialPublications|\n文面・トピックと入力済みの日時を各クラスの個別設定へ保存します。日時の登録では投稿・受付開始・終了タイマーの有効化を行いません。途中で失敗した場合、成功済みの登録は保持されます。|—|—|—|—|未|未|未翻訳|
|753b3d19c7c3205d|Setting.html:2314|画面 canRefreshMaterialPublications|対象クラスが変わりました。状態を更新してください。|—|—|—|—|未|未|未翻訳|
|e9b994b8c6b1e2f5|Setting.html:2316|画面 canRefreshMaterialPublications|一括登録が完了しました。|—|—|—|—|未|未|未翻訳|
|c92adb5d97e3929e|Setting.html:2326|文字列 canRefreshMaterialPublications|保存済みの日時を読み直す|—|—|—|—|未|未|未翻訳|
|013013a05e3452bd|Setting.html:2326|文字列 canRefreshMaterialPublications|このクラスの入力中の日時を、保存済みの日時に戻します。|—|—|—|—|未|未|未翻訳|
|689e445a55373f89|Setting.html:2326|文字列 canRefreshMaterialPublications|読み直す|—|—|—|—|未|未|未翻訳|
|5ac5a129433e1883|Setting.html:2333|画面 canRefreshMaterialPublications|日時を登録できる対象がありません。|—|—|—|—|未|未|未翻訳|
|5cd17c2b1ded690d|Setting.html:2335|画面 canRefreshMaterialPublications|一括登録する日時を入力してください。空欄は変更しません。|—|—|—|—|未|未|未翻訳|
|908e9ad9f5079455|Setting.html:2338|文字列 canRefreshMaterialPublications|日時を保存|—|—|—|—|未|未|未翻訳|
|870591caefa3219e|Setting.html:2338|文字列 canRefreshMaterialPublications|資料の公開日時：|—|—|—|—|未|未|未翻訳|
|ebc01fadd700de07|Setting.html:2338|文字列 canRefreshMaterialPublications|受付終了日時：|—|—|—|—|未|未|未翻訳|
|156299ab7493a8f5|Setting.html:2338|文字列 canRefreshMaterialPublications|\n各クラスの個別設定へ保存します。投稿・受付開始・終了タイマーの有効化は行いません。|—|—|—|—|未|未|未翻訳|
|12f8b182b5c4e8d7|Setting.html:2338|文字列 canRefreshMaterialPublications|保存|—|—|—|—|未|未|未翻訳|
|0772603ed68a34dd|Setting.html:2340|画面 canRefreshMaterialPublications|対象の状態が更新されました。再確認してください。|—|—|—|—|未|未|未翻訳|
|1c067cc73285611d|Setting.html:2345|画面 canRefreshMaterialPublications|現在の状態で実行できる操作を選択してください。|—|—|—|—|未|未|未翻訳|
|30f13819bf8d0b4d|Setting.html:2352,2423|画面 canRefreshMaterialPublications|投稿設定を編集できる対象がありません。|—|—|—|—|未|未|未翻訳|
|35b484a80a97e279|Setting.html:2354|画面 canRefreshMaterialPublications|投稿タイトルを入力してください。|—|—|—|—|未|未|未翻訳|
|5166cdf3aec0b3e7|Setting.html:2358|画面 canRefreshMaterialPublications|更新が途中のクラスで「設定の更新を再開」を完了してください：|map|—|—|—|未|未|未翻訳|
|1577fffeb5f936ab|Setting.html:2360,2360,2368,2368|文字列 canRefreshMaterialPublications|一括登録|—|—|—|—|未|未|未翻訳|
|310e3d732ae959d6|Setting.html:2360|画面 canRefreshMaterialPublications|すべてのクラスに登録済みです。|—|—|—|—|未|未|未翻訳|
|0835a78ff527b391|Setting.html:2367,2436|文字列 canRefreshMaterialPublications|（投稿文なし）|—|—|—|—|未|未|未翻訳|
|ea9084df66d38789|Setting.html:2367,2436|文字列 canRefreshMaterialPublications|\nトピック：|materialTopicSummary|—|—|—|未|未|未翻訳|
|d5800def13189d43|Setting.html:2367|文字列 canRefreshMaterialPublications|\n\n各クラスの投稿タイトル・投稿文・トピックを保存します。個別の文面も置き換わり、投稿済み・予約済みの資料にも反映します。|—|—|—|—|未|未|未翻訳|
|e743b3251f01b4c3|Setting.html:2368|文字列 canRefreshMaterialPublications|クラスルーム投稿の一括登録|—|—|—|—|未|未|未翻訳|
|078ddf64f5b9f466|Setting.html:2368|文字列 canRefreshMaterialPublications|各クラスに反映|—|—|—|—|未|未|未翻訳|
|ba15ca532d337aa6|Setting.html:2369|画面 canRefreshMaterialPublications|対象の状態が更新されました。内容を再確認して、もう一度反映してください。|—|—|—|—|未|未|未翻訳|
|bff58269336820ee|Setting.html:2397|文字列 canRefreshMaterialPublications|。残りの登録を停止しました。|—|—|—|—|未|未|未翻訳|
|d52891ac0bc5b04e|Setting.html:2418|画面 canRefreshMaterialPublications|反映完了|done|—|—|—|未|未|未翻訳|
|f27b2674efe5c0ed|Setting.html:2418,2474,2539,2549|文字列 canRefreshMaterialPublications|件|done|—|—|—|未|未|未翻訳|
|52e76ba96563d05e|Setting.html:2428|文字列 canRefreshMaterialPublications|投稿設定を読み直す|—|—|—|—|未|未|未翻訳|
|68a45dc118cb993b|Setting.html:2428|文字列 canRefreshMaterialPublications|未保存の投稿タイトル・投稿文を、保存済みの内容に戻します。|—|—|—|—|未|未|未翻訳|
|a311fe61acabb44b|Setting.html:2428,2449,2454,3137,3215|文字列 canRefreshMaterialPublications|読み込む|—|—|—|—|未|未|未翻訳|
|1d54d86d5d168bb5|Setting.html:2436|文字列 canRefreshMaterialPublications|\n\n投稿タイトル・投稿文・トピックを保存します。投稿済み・予約済みの資料にも反映します。|—|—|—|—|未|未|未翻訳|
|4cade0631a8ab6a8|Setting.html:2437|文字列 canRefreshMaterialPublications|投稿設定を保存|—|—|—|—|未|未|未翻訳|
|4581f86c49a2fef1|Setting.html:2444|画面 canRefreshMaterialPublications|投稿設定を保存しました。|—|—|—|—|未|未|未翻訳|
|34f327a5fcb3eb80|Setting.html:2449|文字列 canRefreshMaterialPublications|保存済み設定を新規作成欄へ読み込む|—|—|—|—|未|未|未翻訳|
|6a182772eccd8f21|Setting.html:2449|文字列 canRefreshMaterialPublications|入力中の新規作成設定を、直近の保存済み設定に置き換えます。既存フォームは変更しません。|—|—|—|—|未|未|未翻訳|
|597a2f23db96bb6a|Setting.html:2454|文字列 canRefreshMaterialPublications|編集中の設定を置き換える|—|—|—|—|未|未|未翻訳|
|2658c9288060f80d|Setting.html:2454|文字列 canRefreshMaterialPublications|保存していないフォーム設定の編集を取り消し、選択したフォームの設定を読み込みます。|—|—|—|—|未|未|未翻訳|
|ad58cf62041d2598|Setting.html:2458|文字列 canRefreshMaterialPublications|設定の編集を取り消す|—|—|—|—|未|未|未翻訳|
|c80d3ec87e26761c|Setting.html:2458|文字列 canRefreshMaterialPublications|保存していないフォーム設定の変更を取り消します。|—|—|—|—|未|未|未翻訳|
|413a0b18d42a3409|Setting.html:2458|文字列 canRefreshMaterialPublications|取り消す|—|—|—|—|未|未|未翻訳|
|5444b3aaeb88645b|Setting.html:2464|画面 canRefreshMaterialPublications|適用するフォームを選択してください。|—|—|—|—|未|未|未翻訳|
|6f16d8a2d9b8abf0|Setting.html:2465|画面 canRefreshMaterialPublications|設定は変更されていません。|—|—|—|—|未|未|未翻訳|
|04ae36707d5db78e|Setting.html:2468|文字列 canRefreshMaterialPublications|変更なし|—|—|—|—|未|未|未翻訳|
|3645330500cf123d|Setting.html:2468|文字列 canRefreshMaterialPublications|\n\n選択したフォームの変更項目だけを反映します。回答タブ名・回答・採点・投稿ID・公開予約は保持します。回答許可先の変更中は受付を一時停止します。|—|—|—|—|未|未|未翻訳|
|2ed2de5a87a309be|Setting.html:2469|文字列 canRefreshMaterialPublications|フォーム設定の変更を保存|—|—|—|—|未|未|未翻訳|
|cc03fd48b0afe5d8|Setting.html:2474|画面 canRefreshMaterialPublications|設定変更完了|done|—|—|—|未|未|未翻訳|
|e01363d449e42070|Setting.html:2474|文字列 canRefreshMaterialPublications|\n途中の設定は一覧の「設定の更新を再開」で続けられます。確認後の競合は編集を開き直してください。|—|—|—|—|未|未|未翻訳|
|fe528ff92a7168c1|Setting.html:2479|文字列 canRefreshMaterialPublications|旧バージョンの設定更新を再開|—|—|—|—|未|未|未翻訳|
|550347347c59f2ca|Setting.html:2479|文字列 canRefreshMaterialPublications|トピックは変更せず、現在のClassroomの設定を保持して他の変更を再開します。トピックを変更する場合は、再開完了後に「トピックを変更する」をチェックして保存してください。|—|—|—|—|未|未|未翻訳|
|2fc82f011abd0a0a|Setting.html:2479|文字列 canRefreshMaterialPublications|再開する|—|—|—|—|未|未|未翻訳|
|b0d98c366edbcf39|Setting.html:2480|画面 canRefreshMaterialPublications|設定の更新が完了しました。|—|—|—|—|未|未|未翻訳|
|439f9f3e4f591191|Setting.html:2485|画面 canRefreshMaterialPublications|列の設定を完了しました。|—|—|—|—|未|未|未翻訳|
|b76ea97c4fcdb5e7|Setting.html:2488|文字列 canRefreshMaterialPublications|予約確認・受付終了タイマーを修復|—|—|—|—|未|未|未翻訳|
|a8e25596e4d5a1a0|Setting.html:2488|文字列 canRefreshMaterialPublications|予約投稿の公開状態と受付終了の確認を復旧します。|—|—|—|—|未|未|未翻訳|
|110b17b3c6f00171|Setting.html:2488|文字列 canRefreshMaterialPublications|修復する|—|—|—|—|未|未|未翻訳|
|05ca3c0e2e06f349|Setting.html:2495|画面 canRefreshMaterialPublications|個別設定の日時を保存してから投稿してください。|—|—|—|—|未|未|未翻訳|
|4d7d8c3355a26771|Setting.html:2496|画面 canRefreshMaterialPublications|操作対象のフォームがありません。|—|—|—|—|未|未|未翻訳|
|00ed1ca805a67472|Setting.html:2518|文字列 canRefreshMaterialPublications|一括投稿|—|—|—|—|未|未|未翻訳|
|f4c2ef7015912587|Setting.html:2518|文字列 canRefreshMaterialPublications|\n\n対象外：\n|join|—|—|—|未|未|未翻訳|
|dc1292cf9d43a9a2|Setting.html:2518|文字列 canRefreshMaterialPublications|確認済み・実行する|—|—|—|—|未|未|未翻訳|
|0dac49fee95a8944|Setting.html:2533|文字列 canRefreshMaterialPublications|。残りの送信を停止しました。各クラスの投稿状態を確認してください。|—|—|—|—|未|未|未翻訳|
|2445f79b14e6fb80|Setting.html:2537|文字列 canRefreshMaterialPublications|状態の再取得に失敗しました。|String|—|—|—|未|未|未翻訳|
|cf91096eabd615aa|Setting.html:2539|文字列 canRefreshMaterialPublications|完了応答を確認|—|—|—|—|未|未|未翻訳|
|51bbb30e7eecb816|Setting.html:2547|文字列 canRefreshMaterialPublications|質問の追加・削除・内容変更なし|—|—|—|—|未|未|未翻訳|
|676d34806afbe135|Setting.html:2547|文字列 canRefreshMaterialPublications|\n更新後の列：|join|—|—|—|未|未|未翻訳|
|40e8142d68276959|Setting.html:2547|文字列 canRefreshMaterialPublications|\n右端に保存：|—|—|—|—|未|未|未翻訳|
|9d1a9510d1b68b27|Setting.html:2547,2547|文字列 canRefreshMaterialPublications|なし|—|—|—|—|未|未|未翻訳|
|6732f0e47210a143|Setting.html:2547|文字列 canRefreshMaterialPublications|\n空のため削除：|—|—|—|—|未|未|未翻訳|
|818fa055a84db2b3|Setting.html:2547|文字列 canRefreshMaterialPublications|\n質問文変更後も既存の回答列名を維持：|map|—|—|—|未|未|未翻訳|
|8cc4fed323651caf|Setting.html:2547|文字列 canRefreshMaterialPublications|\n\n回答受付を一時停止して更新し、完了後に元の受付状態へ戻します。ただし、受付終了日時を過ぎたフォームは停止したままにします。質問の削除はフォーム内の回答にも影響します。回答シートの既存データは保持します。テーマ・公開範囲・クラス別タイトルは変更しません。|—|—|—|—|未|未|未翻訳|
|8411d2e339bc6c4f|Setting.html:2548|文字列 canRefreshMaterialPublications|ひな形の変更を反映|—|—|—|—|未|未|未翻訳|
|a3700591300b46c0|Setting.html:2548|文字列 canRefreshMaterialPublications|更新する|—|—|—|—|未|未|未翻訳|
|785f495383e997fa|Setting.html:2549|文字列 canRefreshMaterialPublications|のフォームと回答列を更新しています…|label|—|—|—|未|未|未翻訳|
|32827a91c4107d92|Setting.html:2549|画面 canRefreshMaterialPublications|更新完了|done|—|—|—|未|未|未翻訳|
|98de0d0689956c10|Setting.html:2553|画面 canRefreshMaterialPublications|フォーム更新と回答列の整理が完了しました。|—|—|—|—|未|未|未翻訳|
|c4c1f07e91c9bfd8|Setting.html:2557|文字列 canRefreshMaterialPublications|ひな形を新規作成|—|—|—|—|未|未|未翻訳|
|ecd1f02eb74a7877|Setting.html:2557|文字列 canRefreshMaterialPublications|入力中のひな形URLを、新しく作成するフォームのURLに置き換えます。既存のフォームは残ります。|—|—|—|—|未|未|未翻訳|
|77f0cdd5be989a5a|Setting.html:2557|文字列 canRefreshMaterialPublications|作成して置き換える|—|—|—|—|未|未|未翻訳|
|403198ddef90da41|Setting.html:2565|画面 canRefreshMaterialPublications|授業日の項目があるひな形を作成し、URLを入力しました。「ひな形を編集」でその他の設問を追加し、メール収集を必ず「確認済み」に設定してください。|—|—|—|—|未|未|未翻訳|
|8967c0436d5c9a45|Setting.html:2580|文字列 canRefreshMaterialPublications|運用を作成する|—|—|—|—|未|未|未翻訳|
|a6ad86531b27470c|Setting.html:2580|文字列 canRefreshMaterialPublications|\n新しいスプレッドシートを作成します。|name|—|—|—|未|未|未翻訳|
|df235384cea0f649|Setting.html:2580|文字列 canRefreshMaterialPublications|作成する|—|—|—|—|未|未|未翻訳|
|dcfb43338f415844|Setting.html:2581|画面 canRefreshMaterialPublications|運用スプレッドシートを作成しました。|—|—|—|—|未|未|未翻訳|
|690f877500e585b5|Setting.html:2587|文字列 canRefreshMaterialPublications|次の期間用に複製|—|—|—|—|未|未|未翻訳|
|c4efd2a5fc13a41b|Setting.html:2587|文字列 canRefreshMaterialPublications|\n名簿を複製し、設定JSONを出力します。複製先でJSONを読み込んでください。回答・送信待ち・旧フォームへの接続は引き継ぎません。元の運用は保持します。|name|—|—|—|未|未|未翻訳|
|bc0e3a836c828058|Setting.html:2587|文字列 canRefreshMaterialPublications|複製する|—|—|—|—|未|未|未翻訳|
|adad3fb2892f165f|Setting.html:2593|動的HTML canRefreshMaterialPublications|複製先を確認|—|—|—|—|未|未|未翻訳|
|e0dc90ef8f14cfeb|Setting.html:2596|画面 canRefreshMaterialPublications|複製しました。設定JSONを保存し、新しい運用の管理画面で読み込んでください。|—|—|—|—|未|未|未翻訳|
|0cd2aed9f9ad3f77|Setting.html:2596|動的HTML canRefreshMaterialPublications|新しい運用を開く|—|—|—|—|未|未|未翻訳|
|38e335cd3b42679c|Setting.html:2602|画面 canRefreshMaterialPublications|選択したクラスはすべて準備済みです。作成済みのフォームをスキップしました。|—|—|—|—|未|未|未翻訳|
|1389c41bacd2f866|Setting.html:2603,2605|文字列 canRefreshMaterialPublications|新規作成|—|—|—|—|未|未|未翻訳|
|d32e3ab9574b8239|Setting.html:2603|文字列 canRefreshMaterialPublications|準備を再開|—|—|—|—|未|未|未翻訳|
|2e0d70caaa63df32|Setting.html:2603|文字列 canRefreshMaterialPublications|照合して再開|—|—|—|—|未|未|未翻訳|
|833085511f706958|Setting.html:2603|文字列 canRefreshMaterialPublications|再作成|—|—|—|—|未|未|未翻訳|
|f8e96ccc63951c24|Setting.html:2603|文字列 canRefreshMaterialPublications|スキップ（準備済み）|—|—|—|—|未|未|未翻訳|
|30adab6f99e8c7b0|Setting.html:2605|文字列 canRefreshMaterialPublications|\n\n準備済みのフォームは変更しません。途中のフォームは保存済みの設定で再開します。\n名前・管理・|statusHeader|—|—|—|未|未|未翻訳|
|5d625d886283fe60|Setting.html:2605|文字列 canRefreshMaterialPublications|は自動作成します。\n評価・コメント列は「列の設定」で確認できます。\n\n非公開のフォームと回答タブを準備します。資料投稿は別操作です。|statusHeader|—|—|—|未|未|未翻訳|
|4ff2a9a83b14cb8e|Setting.html:2605|文字列 canRefreshMaterialPublications|\n\n再作成の対象：|map|—|—|—|未|未|未翻訳|
|37a0b68ad8297887|Setting.html:2605|文字列 canRefreshMaterialPublications|\n前回の作成処理が終了し、Driveの保存先フォルダにも対象のフォームがないことを確認してください。実行直前にも照合し、見つかったフォームは再作成せず利用します。|—|—|—|—|未|未|未翻訳|
|7945e6209e5f3a56|Setting.html:2606|文字列 canRefreshMaterialPublications|フォームを準備する|—|—|—|—|未|未|未翻訳|
|7a16d962d58ea08a|Setting.html:2612|文字列 canRefreshMaterialPublications|を準備しています…|label|—|—|—|未|未|未翻訳|
|b380cc32c1cbefc9|Setting.html:2617|文字列 canRefreshMaterialPublications|作成済みフォームが見つかりません。作成内容を再確認してください。|—|—|—|—|未|未|未翻訳|
|a3d34e697717d63d|Setting.html:2622,2637|文字列 canRefreshMaterialPublications|準備が途中です。「準備を続ける」で再開してください。|—|—|—|—|未|未|未翻訳|
|3d5ce1ce19630024|Setting.html:2625|文字列 canRefreshMaterialPublications|未完了のフォームと回答先を準備しました。準備済みのフォームはスキップしました。次の「列の設定」で必要な列を設定してください。|—|—|—|—|未|未|未翻訳|
|4a867110019323b9|Setting.html:2632|文字列 canRefreshMaterialPublications|対象：|label|—|—|—|未|未|未翻訳|
|0b8e7db07dda840d|Setting.html:2632|文字列 canRefreshMaterialPublications|\nDriveの保存先フォルダに対象のフォームがないことと、前回の作成処理が終了していることを確認してください。少し待って再度照合すると、作成済みフォームが見つかる場合があります。\n\n再度照合し、見つかればそのフォームを使います。見つからない場合だけ、保存済みの設定でこの1件を再作成します。ほかのクラスのフォームは変更しません。|title|—|—|—|未|未|未翻訳|
|ef346c5e7fe764ec|Setting.html:2633|文字列 canRefreshMaterialPublications|このフォームだけ再作成|—|—|—|—|未|未|未翻訳|
|36372c413e3dd4a7|Setting.html:2633|文字列 canRefreshMaterialPublications|存在しないことを確認して再作成|—|—|—|—|未|未|未翻訳|
|d1f3148218668d88|Setting.html:2637|文字列 canRefreshMaterialPublications|フォームと回答先を準備しました。|—|—|—|—|未|未|未翻訳|
|cdfbba1cbc3ab8e6|Setting.html:2642|文字列 canRefreshMaterialPublications|処理結果を更新しました。|—|—|—|—|未|未|未翻訳|
|9213e98bae45d7c1|Setting.html:2646|画面 canRefreshMaterialPublications|個別設定の日時を保存してから実行してください。|—|—|—|—|未|未|未翻訳|
|594900d3ad798727|Setting.html:2656|文字列 canRefreshMaterialPublications|確認済み・|—|—|—|—|未|未|未翻訳|
|1d0925f8084381c6|Setting.html:2656|文字列 canRefreshMaterialPublications|する|label|—|—|—|未|未|未翻訳|
|6c9c1b5d02d6ce61|Setting.html:2665|文字列 canRefreshMaterialPublications|しました。|label|—|—|—|未|未|未翻訳|
|27e2e4d14c5d4cca|Setting.html:2671|画面 canRefreshMaterialPublications|【成績出力】すべて|—|—|—|—|未|未|未翻訳|
|4e193a22cb4e6de9|Setting.html:2671|文字列 canRefreshMaterialPublications|出力設定・授業日・補正ルールを保存します。読み込みでは新しいプリセットを追加します。|—|—|—|—|未|未|未翻訳|
|02aecc035315e21d|Setting.html:2671|画面 canRefreshMaterialPublications|【成績出力】並び順＋対応関係|—|—|—|—|未|未|未翻訳|
|87c8dff587571cdd|Setting.html:2671|文字列 canRefreshMaterialPublications|出力列・並び順・クラスと授業の対応を保存します。|—|—|—|—|未|未|未翻訳|
|58701bfd2d0ffa71|Setting.html:2671|画面 canRefreshMaterialPublications|【成績出力】補正ルール|—|—|—|—|未|未|未翻訳|
|6880fdbbef858769|Setting.html:2671|文字列 canRefreshMaterialPublications|基準となる授業日と補正・採否の判断を保存します。競合は確認して統合します。|—|—|—|—|未|未|未翻訳|
|11365bec9b966f55|Setting.html:2673|画面 gradeSelect|見つからない項目：|value|—|—|—|未|未|未翻訳|
|7476ff53170eb90b|Setting.html:2679|画面 gradeOptions|生徒一覧：出席番号|—|—|—|—|未|未|未翻訳|
|25172c587e2919d6|Setting.html:2679|画面 gradeOptions|生徒一覧：名前|—|—|—|—|未|未|未翻訳|
|397448016db06d93|Setting.html:2679|画面 gradeOptions|生徒一覧：メールアドレス|—|—|—|—|未|未|未翻訳|
|e008a6735f4ddc58|Setting.html:2679|画面 gradeOptions|生徒一覧：No|—|—|—|—|未|未|未翻訳|
|233732e9e2d1dc59|Setting.html:2679|画面 gradeOptions|回答：|h|—|—|—|未|未|未翻訳|
|a2aa28c4c8135250|Setting.html:2686|画面 gradeChanged|下書きの保存に失敗しました。入力は画面に残っています。|message|—|—|—|未|未|未翻訳|
|d7ea57aaa6235038|Setting.html:2717|文字列 renderGradeResponse|/ 提出|source|—|—|—|未|未|未翻訳|
|6829df6f5a1cfd78|Setting.html:2717|文字列 renderGradeResponse|不明|—|—|—|—|未|未|未翻訳|
|85f3e8a181847a27|Setting.html:2717|文字列 renderGradeResponse|/ 評価|value|—|—|—|未|未|未翻訳|
|73a057ec7ce0144e|Setting.html:2721|動的HTML gradeRuleControls|近い授業日の候補|gradeSelect|—|—|—|未|未|未翻訳|
|966f288ef660f899|Setting.html:2721|画面 gradeRuleControls|候補から選ぶ（任意）|—|—|—|—|未|未|未翻訳|
|5fb7cfb99ffc4702|Setting.html:2721|画面 gradeRuleControls|予定内にする／日付を補正|—|—|—|—|未|未|未翻訳|
|b025331ff5eab3c4|Setting.html:2721|画面 gradeRuleControls|予定外として右端に残す|—|—|—|—|未|未|未翻訳|
|60dc718304055741|Setting.html:2721|aria-label gradeRuleControls|日付の扱い|—|—|—|—|未|未|未翻訳|
|e696720bf6979408|Setting.html:2721|動的HTML gradeRuleControls|出力に使う日付|dateInputControl|—|—|—|未|未|未翻訳|
|7f5cc89afd2d7d3d|Setting.html:2721|文字列 gradeRuleControls|出力に使う日付|—|—|—|—|未|未|未翻訳|
|90fbacf4cd264c8d|Setting.html:2755|画面 renderGradeCorrection|扱いを選択|—|—|—|—|未|未|未翻訳|
|e82f42970b66d6d4|Setting.html:2756|画面 renderGradeCorrection|この回答を除外|—|—|—|—|未|未|未翻訳|
|639412c64dd8b244|Setting.html:2757|文字列 renderGradeCorrection|回目の授業に使う|n|—|—|—|未|未|未翻訳|
|b903d044344f0faf|Setting.html:2758|画面 renderGradeCorrection|表示順に授業回を入れる|—|—|—|—|未|未|未翻訳|
|eb8c4d7ca7237099|Setting.html:2759|aria-label renderGradeCorrection|回答|—|—|—|—|未|未|未翻訳|
|e0b3a6b47b47917a|Setting.html:2759|動的HTML renderGradeCorrection|の扱い|—|—|—|—|未|未|未翻訳|
|061512fcc6914ef5|Setting.html:2764|動的HTML renderGradeCorrection|一括適用に含める|—|—|—|—|未|未|未翻訳|
|fde0cfa0973ea03c|Setting.html:2779|画面 renderGradeCorrection|回答を読み込んでいます…|—|—|—|—|未|未|未翻訳|
|eb6498b2d136367e|Setting.html:2788|文字列 gradeScope|全期間|—|—|—|—|未|未|未翻訳|
|b95f821b42b1fc60|Setting.html:2791|動的HTML renderGrades|成績出力|—|—|—|—|未|未|未翻訳|
|f5475e9118479597|Setting.html:2791|文字列 renderGrades|設定と名簿を読み込んでいます…|—|—|—|—|未|未|未翻訳|
|429214f08b52e0e1|Setting.html:2791|文字列 renderGrades|出力条件と保存済みプリセットを読み込みます。|—|—|—|—|未|未|未翻訳|
|fd2bc3103e289ba5|Setting.html:2791|画面 renderGrades|読み込み|—|—|—|—|未|未|未翻訳|
|86caa07ee0c62e03|Setting.html:2793|文字列 renderGrades|対象と期間|—|—|—|—|未|未|未翻訳|
|7050e52a997e3e29|Setting.html:2793|文字列 renderGrades|列と並び順|—|—|—|—|未|未|未翻訳|
|d63884421e979bc5|Setting.html:2793|文字列 renderGrades|出力前チェック|—|—|—|—|未|未|未翻訳|
|b4a2a0e53dad284d|Setting.html:2793|文字列 renderGrades|出力プレビュー|—|—|—|—|未|未|未翻訳|
|14ce8a2996c34255|Setting.html:2796|画面 renderGrades|授業予定の設定|—|—|—|—|未|未|未翻訳|
|81048b3ee61f8689|Setting.html:2796|画面 renderGrades|出力前チェックへ戻る|—|—|—|—|未|未|未翻訳|
|29dd51988a32796e|Setting.html:2798|画面 renderGrades|プリセット・設定|—|—|—|—|未|未|未翻訳|
|8e2a9222d7be6698|Setting.html:2800|文字列 renderGrades|出力するクラスと授業日の範囲を選びます。変更は下書きに自動保存されます。|—|—|—|—|未|未|未翻訳|
|e07c02ac09de92cc|Setting.html:2798|aria-label renderGrades|出力の手順|—|—|—|—|未|未|未翻訳|
|b703459120f025da|Setting.html:2806|動的HTML renderGradeSettings|プリセット・設定|gradeButton|—|—|—|未|未|未翻訳|
|88b77549eff00d45|Setting.html:2806|画面 renderGradeSettings|プリセットを選択|—|—|—|—|未|未|未翻訳|
|c7b3ab72e786f713|Setting.html:2806|画面 renderGradeSettings|呼び出す|—|—|—|—|未|未|未翻訳|
|1ed3d75c69cd8680|Setting.html:2806|aria-label renderGradeSettings|プリセット名|esc|—|—|—|未|未|未翻訳|
|59ee5064925e9339|Setting.html:2806|placeholder renderGradeSettings|プリセット名|esc|—|—|—|未|未|未翻訳|
|271b1f2907c77c10|Setting.html:2806|画面 renderGradeSettings|保存|—|—|—|—|未|未|未翻訳|
|5152f90fe920820d|Setting.html:2806|画面 renderGradeSettings|別名保存|—|—|—|—|未|未|未翻訳|
|5b9cb381ea7df65e|Setting.html:2806|動的HTML renderGradeSettings|対象クラス・期間もプリセットに含める|gradeButton|—|—|—|未|未|未翻訳|
|e5b61047f9db14ab|Setting.html:2806|画面 renderGradeSettings|下書きを保存|—|—|—|—|未|未|未翻訳|
|02439f28cfab153d|Setting.html:2806|画面 renderGradeSettings|保存済みを再読み込み|—|—|—|—|未|未|未翻訳|
|be00a57f06d4d0f5|Setting.html:2806|文字列 renderGradeSettings|下書き保存待ち|—|—|—|—|未|未|未翻訳|
|a43614fc380d854e|Setting.html:2806|文字列 renderGradeSettings|下書き保存済み|—|—|—|—|未|未|未翻訳|
|e35001cd501cda58|Setting.html:2806|動的HTML renderGradeSettings|成績出力設定のJSON入出力|gradeSelect|—|—|—|未|未|未翻訳|
|3f41dc1813ddeb42|Setting.html:2806|動的HTML renderGradeSettings|JSONを読み込む|—|—|—|—|未|未|未翻訳|
|ea0038246db4e44b|Setting.html:2809,2870|画面 gradeFooter|戻る|—|—|—|—|未|未|未翻訳|
|2f6501429d319467|Setting.html:2815|文字列 gradeTargets|選択を解除|—|—|—|—|未|未|未翻訳|
|9ddf2e4133f4a361|Setting.html:2815|文字列 gradeTargets|すべて選択|—|—|—|—|未|未|未翻訳|
|f531daca170f0726|Setting.html:2818|動的HTML gradeTargets|{length}人|length|—|—|—|未|未|未翻訳|
|75c144675d5d7214|Setting.html:2818|動的HTML gradeTargets|{value}件|value|—|—|—|未|未|未翻訳|
|69ad266de71d2b2f|Setting.html:2820|画面 gradeTargets|全期間にする|—|—|—|—|未|未|未翻訳|
|af52ec295e4f52ab|Setting.html:2821|文字列 gradeTargets|開始日|—|—|—|—|未|未|未翻訳|
|0fbc07ba3d632766|Setting.html:2821|文字列 gradeTargets|終了日|—|—|—|—|未|未|未翻訳|
|5cda5793cfdd801c|Setting.html:2821|文字列 gradeTargets|（空欄は制限なし）|label|—|—|—|未|未|未翻訳|
|c9da684c145ccb75|Setting.html:2823|文字列 gradeTargets|クラスを選択してください。|—|—|—|—|未|未|未翻訳|
|a824f1aaa06c92b0|Setting.html:2823|文字列 gradeTargets|列と並び順へ|—|—|—|—|未|未|未翻訳|
|2d08a8e2f06c1950|Setting.html:2815|動的HTML gradeTargets|{length} / {length} 選択中|length, length|—|—|—|未|未|未翻訳|
|a48eddfda21f00b0|Setting.html:2816|動的HTML gradeTargets|回答シート|—|—|—|—|未|未|未翻訳|
|6cb7a6e92b477d4e|Setting.html:2816|動的HTML gradeTargets|対象生徒|—|—|—|—|未|未|未翻訳|
|24ae07669c7e93bf|Setting.html:2816|動的HTML gradeTargets|回答行数（全期間）|—|—|—|—|未|未|未翻訳|
|961d8864c7bf98b1|Setting.html:2819|動的HTML gradeTargets|人|—|—|—|—|未|未|未翻訳|
|5a71c40e85fc73ad|Setting.html:2819|動的HTML gradeTargets|行|—|—|—|—|未|未|未翻訳|
|35befc3bac553b76|Setting.html:2820|動的HTML gradeTargets|対象期間|—|—|—|—|未|未|未翻訳|
|afcdec936234df2b|Setting.html:2822|動的HTML gradeTargets|空欄は制限なし。日付不明の回答は期間にかかわらずチェックします。|—|—|—|—|未|未|未翻訳|
|931fbbaef12dcae4|Setting.html:2832|画面 gradeColumns|列を選択|—|—|—|—|未|未|未翻訳|
|be3ce4d222bb2b57|Setting.html:2833|動的HTML gradeColumns|回答シートから使う列|gradeSelect|—|—|—|未|未|未翻訳|
|0fe6c73f3e176638|Setting.html:2833|動的HTML gradeColumns|授業日の列|gradeSelect|—|—|—|未|未|未翻訳|
|b69ea820f714d10f|Setting.html:2833|動的HTML gradeColumns|成績として出す列|gradeSelect|—|—|—|未|未|未翻訳|
|abbdb3ed7320be8d|Setting.html:2833|動的HTML gradeColumns|生徒の並び順|gradeSelect|—|—|—|未|未|未翻訳|
|7a37de63edd1dd8c|Setting.html:2833|画面 gradeColumns|名前の昇順（数字順に対応）|—|—|—|—|未|未|未翻訳|
|d86419dc26172744|Setting.html:2833|画面 gradeColumns|出席番号の昇順（空欄は末尾）|—|—|—|—|未|未|未翻訳|
|74ad7924ae24e77f|Setting.html:2833|画面 gradeColumns|生徒一覧の掲載順|—|—|—|—|未|未|未翻訳|
|bec2044df7cc283f|Setting.html:2833|動的HTML gradeColumns|先頭に置く列|gradeButton|—|—|—|未|未|未翻訳|
|d406361f378a0600|Setting.html:2833|画面 gradeColumns|＋ 列を追加|—|—|—|—|未|未|未翻訳|
|5f7d1c99cdf94390|Setting.html:2837|文字列 gradeColumns|青木 葵|—|—|—|—|未|未|未翻訳|
|efa8303dbab1b7f7|Setting.html:2837|文字列 gradeColumns|佐伯 悠|—|—|—|—|未|未|未翻訳|
|28df001a5e474058|Setting.html:2837|文字列 gradeColumns|回答例|—|—|—|—|未|未|未翻訳|
|d1d9723c4d1b8549|Setting.html:2842|文字列 gradeColumns|未回答は空欄です。チェック時に回答シートの授業日セルを色付けします。|—|—|—|—|未|未|未翻訳|
|17134837fb152dbd|Setting.html:2842|文字列 gradeColumns|出力前チェックを実行|—|—|—|—|未|未|未翻訳|
|bd6f5ad7b6594ba1|Setting.html:2840|動的HTML gradeColumns|出力イメージ|—|—|—|—|未|未|未翻訳|
|bbd44c565d67371a|Setting.html:2840|動的HTML gradeColumns|{valueHeader} ／ 表示例（架空データ）|valueHeader|—|—|—|未|未|未翻訳|
|612d94cd1117ffe5|Setting.html:2845|動的HTML gradeCalendar|ICSとクラスの対応|length|—|—|—|未|未|未翻訳|
|8c67b6bfe381f45a|Setting.html:2845|動的HTML gradeCalendar|ICSは任意です。読み込まなくても出力できます。現在の保存日程：|length|—|—|—|未|未|未翻訳|
|417bec5c604f7dec|Setting.html:2845|動的HTML gradeCalendar|件|length, map|—|—|—|未|未|未翻訳|
|b8fe75a606f1a5b9|Setting.html:2845|動的HTML gradeCalendar|ICSファイル|length, map|—|—|—|未|未|未翻訳|
|704d369e3a6e4737|Setting.html:2845|動的HTML gradeCalendar|個別予定の日本時間・UTCに対応。繰り返し指定は個別予定に展開して書き出してください。|length, map|—|—|—|未|未|未翻訳|
|c62fbcbdf7d0efc8|Setting.html:2845|動的HTML gradeCalendar|クラス|length, map|—|—|—|未|未|未翻訳|
|2e43afbb948041b2|Setting.html:2845|動的HTML gradeCalendar|対応する授業名|length, map|—|—|—|未|未|未翻訳|
|c131d451c5e62ccd|Setting.html:2845|画面 gradeCalendar|ICSを使わない|—|—|—|—|未|未|未翻訳|
|4e8226ac49c267a0|Setting.html:2852|動的HTML gradeSheetLink|回答シートへ ↗|—|—|—|—|未|未|未翻訳|
|348cd8a1d5047c0e|Setting.html:2861|画面 gradeSplit|授業回を選択|—|—|—|—|未|未|未翻訳|
|5fdea64cbc9cf708|Setting.html:2861|画面 gradeSplit|① 1回目|—|—|—|—|未|未|未翻訳|
|9be76ff31e062510|Setting.html:2861|画面 gradeSplit|② 2回目|—|—|—|—|未|未|未翻訳|
|886c3bd09a5a2223|Setting.html:2861|画面 gradeSplit|除外|—|—|—|—|未|未|未翻訳|
|0768ed308c9afee1|Setting.html:2864,2903|文字列 gradeSplit|内容を表示|—|—|—|—|未|未|未翻訳|
|45c3b0bead9a4566|Setting.html:2864|aria-label gradeSplit|授業回|—|—|—|—|未|未|未翻訳|
|5c6463366af81919|Setting.html:2866|画面 gradeSplit|授業回を確定|—|—|—|—|未|未|未翻訳|
|840ebfd651a03272|Setting.html:2866|動的HTML gradeSplit|回答が1件の生徒も含めて、授業回を選択してください。{rows}{value}|rows, value|—|—|—|未|未|未翻訳|
|128dbe83743e6977|Setting.html:2870|動的HTML renderGradeReview|出力前チェックで情報更新してください。|gradeButton|—|—|—|未|未|未翻訳|
|778bc4aca5b4b82a|Setting.html:2876,2956,3104|文字列 renderGradeReview|日付不明|—|—|—|—|未|未|未翻訳|
|5a8e6cb09d8925f6|Setting.html:2876|文字列 renderGradeReview|授業予定外|—|—|—|—|未|未|未翻訳|
|a447d936cf685387|Setting.html:2876|文字列 renderGradeReview|提出日より後|—|—|—|—|未|未|未翻訳|
|9ee40dc135227003|Setting.html:2876|文字列 renderGradeReview|同日重複|—|—|—|—|未|未|未翻訳|
|a31a687015106f3d|Setting.html:2886|画面 renderGradeReview|値を選択|—|—|—|—|未|未|未翻訳|
|d56507a1e982f1e5|Setting.html:2886|画面 renderGradeReview|この値を使う|—|—|—|—|未|未|未翻訳|
|0113df35bb49ee1e|Setting.html:2891|文字列 renderGradeReview|補正の再確認|—|—|—|—|未|未|未翻訳|
|02944a7bf8536563|Setting.html:2891|文字列 renderGradeReview|授業回未定|—|—|—|—|未|未|未翻訳|
|0a0094f1e621bd5e|Setting.html:2891|文字列 renderGradeReview|採否の再確認|—|—|—|—|未|未|未翻訳|
|29a397ae607cf264|Setting.html:2896|文字列 renderGradeReview|シートで修正|—|—|—|—|未|未|未翻訳|
|8ff1edc46deb4fd3|Setting.html:2897|画面 renderGradeReview|予定外に残す|—|—|—|—|未|未|未翻訳|
|cba8bc34f64f4e6e|Setting.html:2898|文字列 renderGradeReview|授業回を指定|—|—|—|—|未|未|未翻訳|
|792afe9633e54f3f|Setting.html:2898|画面 renderGradeReview|この回答を採用|—|—|—|—|未|未|未翻訳|
|ca2d9864d594ac85|Setting.html:2899|文字列 renderGradeReview|個別補正で確認|—|—|—|—|未|未|未翻訳|
|556b7e1f7f22e205|Setting.html:2903|文字列 renderGradeReview|空欄|—|—|—|—|未|未|未翻訳|
|cf66758c1501a28c|Setting.html:2908|文字列 renderGradeReview|閉じる ▴|—|—|—|—|未|未|未翻訳|
|aa88ea9b8f318932|Setting.html:2908|文字列 renderGradeReview|授業回を分ける ▾|—|—|—|—|未|未|未翻訳|
|3159bb714bc28200|Setting.html:2912|文字列 renderGradeReview|未適用の入力があります。個別補正・一括操作で適用してください。|—|—|—|—|未|未|未翻訳|
|5041a4d28eb0e5bb|Setting.html:2912|文字列 renderGradeReview|シートで修正後に「情報更新」を押してください。|—|—|—|—|未|未|未翻訳|
|35aa42cd051c29cd|Setting.html:2912,3092|文字列 renderGradeReview|確認が完了しました。|—|—|—|—|未|未|未翻訳|
|07ef7774287f56e2|Setting.html:2916|文字列 renderGradeReview|ほか|—|—|—|—|未|未|未翻訳|
|7967fdfc242cb0a7|Setting.html:2917|文字列 renderGradeReview|確認理由|—|—|—|—|未|未|未翻訳|
|3b2969b636f807cf|Setting.html:2917|文字列 renderGradeReview|生徒名|—|—|—|—|未|未|未翻訳|
|8fb9a9a485dfa2d0|Setting.html:2917|文字列 renderGradeReview|提出日時|—|—|—|—|未|未|未翻訳|
|f273c82784d53aff|Setting.html:2917,2979|文字列 renderGradeReview|授業日|—|—|—|—|未|未|未翻訳|
|fd45d7e94c9f2263|Setting.html:2917|文字列 renderGradeReview|回答の内容|—|—|—|—|未|未|未翻訳|
|6a1153688ae8aff6|Setting.html:2917|文字列 renderGradeReview|評価|—|—|—|—|未|未|未翻訳|
|cd9331f0f3d9e57b|Setting.html:2917|文字列 renderGradeReview|対応|—|—|—|—|未|未|未翻訳|
|c514ed918242b43f|Setting.html:2918|文字列 renderGradeReview|出力プレビューへ|—|—|—|—|未|未|未翻訳|
|47120aff81920891|Setting.html:2916|動的HTML renderGradeReview|確認が必要な回答　{total}件|total|—|—|—|未|未|未翻訳|
|bf3218fa307f8c98|Setting.html:2916|動的HTML renderGradeReview|授業予定　{value}|value|—|—|—|未|未|未翻訳|
|2014e7f13a7fd0b2|Setting.html:2934|画面 add|取り消す|—|—|—|—|未|未|未翻訳|
|fc32cd88a560144e|Setting.html:2946|文字列 add|授業回を分割|—|—|—|—|未|未|未翻訳|
|53b1a0745ebc6e49|Setting.html:2949|文字列 add|の回答を採用|—|—|—|—|未|未|未翻訳|
|3ff088054478c321|Setting.html:2954|文字列 add|予定外として残す|—|—|—|—|未|未|未翻訳|
|95bf8c8a49b6e04e|Setting.html:2954|文字列 add|日付を補正|—|—|—|—|未|未|未翻訳|
|aef2d436168dc98e|Setting.html:2956|文字列 add|を|—|—|—|—|未|未|未翻訳|
|3f08565a630c5ed1|Setting.html:2956|文字列 add|予定外に設定|—|—|—|—|未|未|未翻訳|
|39cfbe20098d1342|Setting.html:2956|文字列 add|予定内に設定|—|—|—|—|未|未|未翻訳|
|e3336b8502a017bf|Setting.html:2957|文字列 add|授業回数|count|—|—|—|未|未|未翻訳|
|6d65378616b32497|Setting.html:2957|文字列 add|回|count|—|—|—|未|未|未翻訳|
|a361e7c121f20b24|Setting.html:2962|動的HTML add|対応済みの判断　{length}件|length|—|—|—|未|未|未翻訳|
|3d7042305bb647c2|Setting.html:2967|動的HTML gradeAdvanced|個別補正・一括操作|—|—|—|—|未|未|未翻訳|
|c87b5b5045e946e1|Setting.html:2968|動的HTML gradeAdvanced|確認するクラス{value}|value|—|—|—|未|未|未翻訳|
|5b6a139aa00b81e2|Setting.html:2969|画面 gradeAdvanced|このクラスの入力をまとめて適用|—|—|—|—|未|未|未翻訳|
|02369cd852a122c6|Setting.html:2977|動的HTML gradeAdvanced|この手順で確認が必要なものはありません。|—|—|—|—|未|未|未翻訳|
|78c9d1e178c7bc34|Setting.html:2978|動的HTML gradeAdvanced|回答ごとに日付を手動修正（正しい日付に見える入力ミスも修正できます）|—|—|—|—|未|未|未翻訳|
|a81bf56f071f6993|Setting.html:2979|動的HTML gradeAdvanced|クラス共通の授業回数を設定|dateInputControl|—|—|—|未|未|未翻訳|
|06f4bfeec98fb89f|Setting.html:2979|動的HTML gradeAdvanced|授業日|dateInputControl|—|—|—|未|未|未翻訳|
|5f2add6726754278|Setting.html:2979|動的HTML gradeAdvanced|授業回数|gradeButton|—|—|—|未|未|未翻訳|
|0a23fe0bdef6d3ea|Setting.html:2979|画面 gradeAdvanced|この日の授業回数を設定|—|—|—|—|未|未|未翻訳|
|c18889b243119601|Setting.html:2984|動的HTML gradeOutput|{value}人|value|—|—|—|未|未|未翻訳|
|a48bda0cbd4c41b5|Setting.html:2985|動的HTML gradeOutput|{value}　{value}人|value, value|—|—|—|未|未|未翻訳|
|2970b6439f60aeb5|Setting.html:2987|文字列 gradeOutput|つのCSVをZIPにまとめます。|length|—|—|—|未|未|未翻訳|
|8f8febe14a9c4762|Setting.html:2988|文字列 gradeOutput|出力前チェックで再確認してください。|—|—|—|—|未|未|未翻訳|
|6a88eaf8d5d417b3|Setting.html:2988|文字列 gradeOutput|✓ 確認済み・エラー 0件|—|—|—|—|未|未|未翻訳|
|0c78f24e6a91d733|Setting.html:2988|文字列 gradeOutput|出力の確認へ →|format|—|—|—|未|未|未翻訳|
|0112d257b3e613d0|Setting.html:2986|動的HTML gradeOutput|未回答は空欄です。授業が複数回ある日は回ごとに列を分けます。|—|—|—|—|未|未|未翻訳|
|fac731a0308e18da|Setting.html:2987|動的HTML gradeOutput|出力ファイル|—|—|—|—|未|未|未翻訳|
|9622784a5df53550|Setting.html:2987|動的HTML gradeOutput|{value}文字コード　UTF-8（BOM付き）|value|—|—|—|未|未|未翻訳|
|ae7037a99f907fd2|Setting.html:2998|動的HTML renderGradeConflicts|現在：|esc|—|—|—|未|未|未翻訳|
|c3e066a6b34fbdf3|Setting.html:2998|動的HTML renderGradeConflicts|読み込み：|esc|—|—|—|未|未|未翻訳|
|13eb89515facbedb|Setting.html:2998|画面 renderGradeConflicts|どちらを使うか選択|—|—|—|—|未|未|未翻訳|
|5756cce168615a27|Setting.html:2998|画面 renderGradeConflicts|現在の判断を保持|—|—|—|—|未|未|未翻訳|
|a6fe378cd78724e1|Setting.html:2998|画面 renderGradeConflicts|読み込んだ判断を使う|—|—|—|—|未|未|未翻訳|
|81f35233a1a52273|Setting.html:3092|文字列 gradeCaptureCorrection|未適用の入力があります。|—|—|—|—|未|未|未翻訳|
|6cdff04cb18dbb61|Setting.html:3098|文字列 gradeCorrectionRule|の各回答の扱いを選択してください。|label|—|—|—|未|未|未翻訳|
|cb08127bf645a410|Setting.html:3100|文字列 gradeCorrectionRule|の授業回を確認してください。同じ回には1件だけ割り当てられます。|label|—|—|—|未|未|未翻訳|
|e173a4e18daac52d|Setting.html:3104|文字列 gradeCorrectionRule|の補正先の日付を指定してください。|—|—|—|—|未|未|未翻訳|
|17991fb13db65211|Setting.html:3116|文字列 gradeCorrectionRule|件の修正を反映しました。|length|—|—|—|未|未|未翻訳|
|2cea09fbeeb0ab19|Setting.html:3130|画面 gradeCorrectionRule|下書き保存済み|—|—|—|—|未|未|未翻訳|
|04bf6469446659e5|Setting.html:3137|文字列 gradeCorrectionRule|保存済みを再読み込み|—|—|—|—|未|未|未翻訳|
|a78e210660aa6815|Setting.html:3137|文字列 gradeCorrectionRule|未保存の入力を破棄します。|—|—|—|—|未|未|未翻訳|
|ed3f216b5d5c011d|Setting.html:3148|エラー gradeCorrectionRule|クラスを選択してください。|—|—|—|—|未|未|未翻訳|
|490e4d1e59d9d858|Setting.html:3150|エラー gradeCorrectionRule|授業日と成績の列を選んでください。|—|—|—|—|未|未|未翻訳|
|4248db9900437ff8|Setting.html:3175|エラー gradeCorrectionRule|1回目と2回目にそれぞれ回答を割り当ててください。|—|—|—|—|未|未|未翻訳|
|5102b4907826ed0c|Setting.html:3179|画面 gradeCorrectionRule|作業下書きを保存しました。|—|—|—|—|未|未|未翻訳|
|3925504e8d856d7f|Setting.html:3181,3188|エラー gradeCorrectionRule|プリセットを選択してください。|—|—|—|—|未|未|未翻訳|
|ce9155d952e02da4|Setting.html:3186|画面 gradeCorrectionRule|プリセットを保存しました。|—|—|—|—|未|未|未翻訳|
|4a11296f1ddbf64c|Setting.html:3188|文字列 gradeCorrectionRule|プリセットを削除|—|—|—|—|未|未|未翻訳|
|f39d75023a289739|Setting.html:3188|文字列 gradeCorrectionRule|作業下書きと元回答は残します。|—|—|—|—|未|未|未翻訳|
|1de02adc32e7ccb2|Setting.html:3188|文字列 gradeCorrectionRule|削除する|—|—|—|—|未|未|未翻訳|
|2f56c76d6a8dc4df|Setting.html:3189|画面 gradeCorrectionRule|成績出力設定のJSONを作成しました。|—|—|—|—|未|未|未翻訳|
|72edc69fedd78cde|Setting.html:3195|文字列 gradeCorrectionRule|出力の確認|format|—|—|—|未|未|未翻訳|
|1c5d10e0240d292d|Setting.html:3195|文字列 gradeCorrectionRule|人|—|—|—|—|未|未|未翻訳|
|5e1b5e3a6568a4ff|Setting.html:3195|文字列 gradeCorrectionRule|\n成績ファイルをこのPCに保存します。|—|—|—|—|未|未|未翻訳|
|cd1010ef2a68925f|Setting.html:3195|文字列 gradeCorrectionRule|をダウンロード|format|—|—|—|未|未|未翻訳|
|13118a38a0ffbc36|Setting.html:3196|動的HTML gradeCorrectionRule|を保存|—|—|—|—|未|未|未翻訳|
|7b517236ff1eb61d|Setting.html:3204|エラー gradeCorrectionRule|授業日と1〜20の回数を指定してください。|—|—|—|—|未|未|未翻訳|
|9c7e6f59c0123108|Setting.html:3211|エラー gradeCorrectionRule|出力する値を選んでください。|—|—|—|—|未|未|未翻訳|
|3364ebf836fa1a8a|Setting.html:3215|エラー gradeCorrectionRule|ICSは2MB以内で指定してください。|—|—|—|—|未|未|未翻訳|
|3b7b263fd1d9f6ff|Setting.html:3215|文字列 gradeCorrectionRule|授業日一覧を読み込む|—|—|—|—|未|未|未翻訳|
|e736d15662af9cfd|Setting.html:3215|文字列 gradeCorrectionRule|件の予定で基準日程を更新します。先生が保存した補正・予定内の判断は保持します。|length|—|—|—|未|未|未翻訳|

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
