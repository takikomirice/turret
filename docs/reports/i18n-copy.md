# Turret 日英の文言台帳

原稿一致 18/18場面・用語 22/22、辞書 2366キー・2387対訳、出典照合済み 881件・972箇所、未翻訳候補 0件、辞書の未監査 0件

## 読み方

- Code.gs の英語と Ja.gs の日本語をIDで照合する。出典の照合値は両言語の原文・変数・単複形を含む。
- [原稿と用語表](../superpowers/specs/2026-12-24-turret-i18n.md)と[採否](2026-12-24-turret-copy-review.md)に対応する。判定は原稿の静的読解に限る。画面での利用と実機検証は別途確認する。
- 04・11・12 と用語はラベル単位に分割。13 と 15 は例示のクラス名と数値だけを変数に置き換え、原稿と一致する単複だけに元の判定を適用する。# 以降は英語の件数順（13 は残件・未着手、15 は未採点・重複組）。
- 通常検査は node tools/check-copy.mjs。更新は --write。末尾の追加監査記録に ID と照合値・版・両者の判定・採否を記入して再生成する。--strict は未翻訳・未監査も拒否する。
- [固定文の出典と判断根拠](../../tools/copy-routes.tsv) はID、ファイル、種類、直前の関数または画面、件数、使用箇所の照合値を照合する。行番号の移動は許し、同じ原文でも用途・個数に差があれば再確認する。訳の承認とは別に扱う。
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
|sheet.mappingCreated|Code.gs c74413f4ad6d9577|sheet.mappingCreated|turret作成|—|turret作成|Created by Turret|43462b8|承認|承認|採用|
|sheet.classFallback|Code.gs 5a6e831603ffd389|sheet.classFallback|クラス|—|クラス|Class|43462b8|承認|承認|採用|
|sheet.pasted|Code.gs 3a65ef0ac55048a8|sheet.pasted|貼り付けました（1行下へ移動）。|—|貼り付けました（1行下へ移動）。|Pasted. Moved down one row.|43462b8|承認|承認|採用|
|setting.configApplied|Code.gs 9c0a8cb242a86168|setting.configApplied|設定JSONを適用しました。自動実行は開始していません。各画面で設定を再読み込みしてください。|—|設定JSONを適用しました。自動実行は開始していません。各画面で設定を再読み込みしてください。|Settings applied. Reload your settings on each page. Automation was not started.|43462b8|承認|承認|採用|
|setting.templateApplied|Code.gs f994facbd7c5b9a0|setting.templateApplied|設定JSONを適用しました。各画面で設定を再読み込みしてください。|—|設定JSONを適用しました。各画面で設定を再読み込みしてください。|Settings applied. Reload your settings on each page.|43462b8|承認|承認|採用|
|setting.responseRepair|Code.gs 129d9cb1e1fa838d|setting.responseRepair|回答表示を修復|—|回答表示を修復|Response status restored|5d3c034|承認|承認|採用|
|sheet.clearConfirm|Code.gs 3ed57cbc619a6649|sheet.clearConfirm|確認|—|確認|Confirm|43462b8|承認|承認|採用|
|sheet.clearBlocked|Code.gs 03f6448e4ae448b3|sheet.clearBlocked|送信シートの{rows}行目などに未解決の返却があります。管理画面で投稿と記録を確認し、解消してからクリアしてください。|rows|送信シートの{rows}行目などに未解決の返却があります。管理画面で投稿と記録を確認し、解消してからクリアしてください。|Feedback is unresolved in rows {rows}. In Manage, check the posts and records before clearing.|88bf523|承認|承認|採用|
|sheet.evaluationMissing|Code.gs 5459a693a6b99cc6|sheet.evaluationMissing|「評価データ」シートが存在しません。|—|「評価データ」シートが存在しません。|Grade data sheet not found.|5d3c034|承認|承認|採用|
|sheet.evaluationEmpty|Code.gs 82b57583852cfc10|sheet.evaluationEmpty|「評価データ」にはクリアする行がありません。|—|「評価データ」にはクリアする行がありません。|Grade data has no data rows to clear.|5d3c034|承認|承認|採用|
|sheet.evaluationCleared|Code.gs 9f00e6a612d113e7|sheet.evaluationCleared|「評価データ」シートをクリアしました。|—|「評価データ」シートをクリアしました。|Grade data cleared.|5d3c034|承認|承認|採用|
|sheet.evaluationConfirm|Code.gs 0572646bf46ae14b|sheet.evaluationConfirm|「評価データ」シートの 2 行目以降をすべて削除します。元のフォーム回答と送信シートは残ります。<br>この操作は取り消しできません。<br>実行しますか？|—|「評価データ」シートの 2 行目以降をすべて削除します。元のフォーム回答と送信シートは残ります。<br>この操作は取り消しできません。<br>実行しますか？|Delete all data rows from Grade data? Original responses and Feedback posts are kept. This cannot be undone.|5d3c034|承認|承認|採用|
|sheet.sendMissing|Code.gs e82e414e635062ef|sheet.sendMissing|「送信シート」が存在しません。|—|「送信シート」が存在しません。|Feedback posts sheet not found.|43462b8|承認|承認|採用|
|sheet.sendEmpty|Code.gs 0552cb6fdb0fc65e|sheet.sendEmpty|「送信シート」にはクリアする行がありません。|—|「送信シート」にはクリアする行がありません。|Feedback posts has no data rows to clear.|43462b8|承認|承認|採用|
|sheet.sendCleared|Code.gs 3ae28c49251226eb|sheet.sendCleared|「送信シート」をクリアしました。|—|「送信シート」をクリアしました。|Feedback posts cleared.|43462b8|承認|承認|採用|
|sheet.sendConfirm|Code.gs 3599ea86d810723b|sheet.sendConfirm|送信シートの未送信分を含む全データ行を削除します。未送信分は自動で再作成されません。先に送信を済ませてください。履歴は残ります。未解決の返却がある場合は停止します。元に戻せません。|—|送信シートの未送信分を含む全データ行を削除します。未送信分は自動で再作成されません。先に送信を済ませてください。履歴は残ります。未解決の返却がある場合は停止します。元に戻せません。|Delete all feedback rows, including unposted feedback? Unposted rows are not recreated automatically. Finish posting first. History is kept. Unresolved posts prevent clearing. This cannot be undone.|43462b8|承認|承認|採用|
|sheet.errorsMissing|Code.gs 4ee70a91ef1b2ef2|sheet.errorsMissing|「エラー」シートは存在しません。|—|「エラー」シートは存在しません。|Errors sheet not found.|5d3c034|承認|承認|採用|
|sheet.errorsCleared|Code.gs 7e737e5f0bc7ecb5|sheet.errorsCleared|「エラー」シートを削除しました。|—|「エラー」シートを削除しました。|Errors sheet deleted.|5d3c034|承認|承認|採用|
|sheet.errorsConfirm|Code.gs f478d0fdd604887c|sheet.errorsConfirm|「エラー」シートを削除します。原因そのものは解消されません。<br>この操作は取り消せません。<br>実行しますか？|—|「エラー」シートを削除します。原因そのものは解消されません。<br>この操作は取り消せません。<br>実行しますか？|Delete the Errors sheet? This does not resolve the underlying issues. This cannot be undone.|5d3c034|承認|承認|採用|
|notification.legacy|Code.gs 6e333c55007c3e16|notification.legacy|未採点・送信待ち・要確認は「管理」で確認してください。|—|未採点・送信待ち・要確認は「管理」で確認してください。|In Manage, review ungraded responses, waiting posts and items that need attention.|43462b8|承認|承認|採用|
|sheet.failure.empty|Code.gs 2b515626c9f41aee|sheet.failure.empty|メールアドレスが空のため本文を準備できません。元回答または旧評価データを確認してください。|—|メールアドレスが空のため本文を準備できません。元回答または旧評価データを確認してください。|No email address. Check the original response or legacy grade.|43462b8|承認|承認|採用|
|sheet.failure.mapping|Code.gs e150ddcccb0fb46c|sheet.failure.mapping|同じメールアドレスが複数クラスに存在するため送信先クラスを特定できません。対応表シートで元シート名にクラスを割り当ててください|—|同じメールアドレスが複数クラスに存在するため送信先クラスを特定できません。対応表シートで元シート名にクラスを割り当ててください|This email address is in multiple classes. Assign the source sheet to a class in the Response mapping sheet.|5d3c034|承認|承認|採用|
|sheet.failure.mismatch|Code.gs 85f79fd5f1fb54a3|sheet.failure.mismatch|対応表のコースIDと生徒一覧が一致しません: |—|対応表のコースIDと生徒一覧が一致しません: |Check the course ID in Response mapping against Students: |88bf523|承認|承認|採用|
|sheet.failure.missing|Code.gs c63979c0ab59dbb7|sheet.failure.missing|生徒一覧にメールアドレスが存在しません|—|生徒一覧にメールアドレスが存在しません|Email address not found in Students.|43462b8|承認|承認|採用|
|sheet.failure.excluded|Code.gs 0696b010d8553ad6|sheet.failure.excluded|このクラスの生徒は名簿で除外されています。別クラスへの振り替えは行いません。|—|このクラスの生徒は名簿で除外されています。別クラスへの振り替えは行いません。|The student is excluded from this class. No other class was used.|43462b8|承認|承認|採用|
|sheet.failure.id|Code.gs e4cde0720274e979|sheet.failure.id|生徒一覧に studentId がありません。生徒一覧取得をやり直してください|—|生徒一覧に studentId がありません。生徒一覧取得をやり直してください|No student ID. Refresh Students.|43462b8|承認|承認|採用|
|sheet.failure.blank|Code.gs e7897a03b7d6d783|sheet.failure.blank|返信テンプレートの結果が空になりました|—|返信テンプレートの結果が空になりました|The feedback template produced an empty message.|43462b8|承認|承認|採用|
|sheet.failure.required|Code.gs ad27d5bbf930ef2c|sheet.failure.required|送信に必要な値が不足しています: |—|送信に必要な値が不足しています: |Missing values required for posting: |43462b8|承認|承認|採用|
|sheet.failure.origin|Code.gs e7774c46d6abc36b|sheet.failure.origin|有効な元SS_ID・元シート名・元行番号（2以上の整数）|—|有効な元SS_ID・元シート名・元行番号（2以上の整数）|valid source spreadsheet ID, sheet name and row number (2 or higher)|43462b8|承認|承認|採用|
|sheet.failure.duplicate|Code.gs c7e771ea8bc93704|sheet.failure.duplicate|同じ元回答の送信行が複数あります。Classroomの投稿と各行を確認してください。|—|同じ元回答の送信行が複数あります。Classroomの投稿と各行を確認してください。|Multiple rows refer to the same response. Check the Classroom post and each row.|43462b8|承認|承認|採用|
|sheet.failure.source|Code.gs 751a9d39ca5f3af0|sheet.failure.source|回答の返却状況と送信先クラスを照合してください。|—|回答の返却状況と送信先クラスを照合してください。|Check the posting status of the response and the destination class.|43462b8|承認|承認|採用|
|sheet.failure.roster|Code.gs 212e68ddaf19c52b|sheet.failure.roster|生徒が名簿から削除・除外されたか、studentIdが変更されています。宛先を確認してください。|—|生徒が名簿から削除・除外されたか、studentIdが変更されています。宛先を確認してください。|The student was removed or excluded, or the student ID changed. Check the recipient.|43462b8|承認|承認|採用|
|sheet.failure.changed|Code.gs e68eb31694f57629|sheet.failure.changed|名簿の重複・変更を確認してください。|—|名簿の重複・変更を確認してください。|Check for duplicate or changed roster entries.|43462b8|承認|承認|採用|
|sheet.failure.duplicateHeader|Code.gs 2082676d79a89874|sheet.failure.duplicateHeader|重複ヘッダ: |—|重複ヘッダ: |Duplicate headers: |43462b8|承認|承認|採用|
|sheet.failure.missingHeader|Code.gs 590cd881b66570a2|sheet.failure.missingHeader|不足ヘッダ: |—|不足ヘッダ: |Missing headers: |43462b8|承認|承認|採用|
|sheet.failure.record|Code.gs e71d7861aaf167a3|sheet.failure.record|Classroom投稿は成功。投稿ID: {id}。送信状態の保存を確認してください。|id|Classroom投稿は成功。投稿ID: {id}。送信状態の保存を確認してください。|Classroom post created. Post ID: {id}. Check whether the posting status was saved.|5d3c034|承認|承認|採用|
|sheet.failure.retry|Code.gs 4002012141f3eafa|sheet.failure.retry|Classroomの利用制限です。時間をおいて未送信分を確認してください。|—|Classroomの利用制限です。時間をおいて未送信分を確認してください。|Classroom rate limit reached. Wait before reviewing unposted feedback.|5d3c034|承認|承認|採用|
|sheet.failure.denied|Code.gs 1d9e2e8eb63af1fc|sheet.failure.denied|Classroomに投稿できません。権限と宛先を確認してください。|—|Classroomに投稿できません。権限と宛先を確認してください。|Classroom rejected the post. Check permissions and the recipient.|5d3c034|承認|承認|採用|
|sheet.failure.unknown|Code.gs d344f9063185b15f|sheet.failure.unknown|投稿結果は不明です。Classroomで確認し、管理で投稿を確認してください。|—|投稿結果は不明です。Classroomで確認し、管理で投稿を確認してください。|Posting unconfirmed. Check Classroom, then open Manage → Check post.|5d3c034|承認|承認|採用|
|sheet.failure.update|Code.gs 7646bd63b9cd89ea|sheet.failure.update|回答の送信状態を書き込めません。元回答と送信先を確認してください。|—|回答の送信状態を書き込めません。元回答と送信先を確認してください。|Could not update the response status. Check the original response and recipient.|5d3c034|承認|承認|採用|
|sheet.failure.response|Code.gs dcb68f493bf4f82c|sheet.failure.response|Form更新|—|Form更新|Update response|43462b8|承認|承認|採用|
|setting.newReflection|Code.gs 5136e2d0cbec7f6d|setting.newReflection|{class_label} 授業の振り返り|class_label|{class_label} 授業の振り返り|{class_label} Lesson reflection|5d3c034|承認|承認|採用|
|setting.newResponses|Code.gs b8dee2aaf244aa16|setting.newResponses|フォーム回答|—|フォーム回答|Form responses|5d3c034|承認|承認|採用|
|setting.newEmail|Code.gs faadcc5693905b7f|setting.newEmail|メールアドレス|—|メールアドレス|Email Address|5d3c034|承認|承認|採用|
|setting.newName|Code.gs 94b8af7d98512a88|setting.newName|名前|—|名前|Name|5d3c034|承認|承認|採用|
|setting.newStatus|Code.gs 90e3073f7f792a60|setting.newStatus|送信状態|—|送信状態|Posting status|5d3c034|承認|承認|採用|
|notification.alertSubject|Code.gs 90e689c3c6cef6ed|notification.alertSubject|【Turret】個別返却の確認が必要です|—|【Turret】個別返却の確認が必要です|[Turret] Check student feedback|43462b8|承認|承認|採用|
|notification.CONFLICT|Code.gs 431245a40b9c69df|notification.CONFLICT|投稿IDや送信記録に不整合があります。該当行の送信を停止しました。再送しないでください。|—|投稿IDや送信記録に不整合があります。該当行の送信を停止しました。再送しないでください。|Post IDs or records conflict. Turret stopped posting the affected rows. Do not resend.|43462b8|承認|承認|採用|
|notification.MISMATCH|Code.gs b5a6f92aa92ef13e|notification.MISMATCH|投稿ID、公開状態、宛先、本文のいずれかが一致しません。再送せず、Classroomで投稿を確認してください。|—|投稿ID、公開状態、宛先、本文のいずれかが一致しません。再送せず、Classroomで投稿を確認してください。|The post ID, publication state, recipient or message did not match. Check the post in Classroom. Do not resend.|fb3df19|承認|承認|採用|
|notification.failed|Code.gs 2dbd458456287c18|notification.failed|同じ自動処理が連続して失敗しています。|—|同じ自動処理が連続して失敗しています。|The same automated task failed repeatedly.|43462b8|承認|承認|採用|
|notification.ownerNext|Code.gs 16dd7ce74bc433a5|notification.ownerNext|管理画面の「管理」で実行履歴と送信記録を確認してください。|—|管理画面の「管理」で実行履歴と送信記録を確認してください。|In Manage, review the automation history and feedback records.|43462b8|承認|承認|採用|
|notification.asOf|Code.gs 9407c2387193f4f3|notification.asOf|確認時刻 {time}（日本時間）|time|確認時刻 {time}（日本時間）|Checked at {time} JST|43462b8|承認|承認|採用|
|notification.totals|Code.gs 80b2cf620ba1dbd8|notification.totals|【Turret】{title}|title|【Turret】{title}|[Turret] {title}|43462b8|承認|承認|採用|
|notification.attention|Code.gs 460eff4310b19276|notification.attention|運用の確認が必要です|—|運用の確認が必要です|Check Turret|43462b8|承認|承認|採用|
|notification.fallbackClass|Code.gs 1382609249aa44b5|notification.fallbackClass|回答クラス|—|回答クラス|Class|43462b8|承認|承認|採用|
|notification.separator|Code.gs 9a6e0c854ea846ca|notification.separator|・|—|・|, |43462b8|承認|承認|採用|
|notification.grade|Code.gs 36fdb6fc20b2b280|notification.grade|採点画面で未採点の回答を採点してください。|—|採点画面で未採点の回答を採点してください。|Grade these responses in Grading.|43462b8|承認|承認|採用|
|notification.waitingAuto|Code.gs 3185f116dd827e82|notification.waitingAuto|次回の自動返却を待つ（操作不要）|—|次回の自動返却を待つ（操作不要）|Wait for the next scheduled run. No action is needed.|43462b8|承認|承認|採用|
|notification.verifyAuto|Code.gs c84adbdf90bc0763|notification.verifyAuto|次回の自動照合を待つ（操作不要）|—|次回の自動照合を待つ（操作不要）|Wait for the next automatic check. No action is needed.|43462b8|承認|承認|採用|
|notification.automation|Code.gs b34556dbcfaadc51|notification.automation|設定 → 自動実行で稼働状況を確認してください。|—|設定 → 自動実行で稼働状況を確認してください。|Check Settings → Automation.|43462b8|承認|承認|採用|
|notification.limited|Code.gs c0093f8bf573faab|notification.limited|利用制限が解除されるまで待ってください。|—|利用制限が解除されるまで待ってください。|Wait until the rate limit clears.|43462b8|承認|承認|採用|
|notification.previous|Code.gs 7cc7ce8e36f213a2|notification.previous|前回の自動返却停止時　再処理対象 {count}件（利用制限で未投稿 1件、未着手 {untouched}件）。|count, untouched|前回の自動返却停止時　再処理対象 {count}件（利用制限で未投稿 1件、未着手 {untouched}件）。|Last stopped run. Remaining: {count}. Rate limited: 1. Not attempted: {untouched}.|43462b8|承認|承認|採用|
|notification.conflict|Code.gs c1ff9ae44bdac030|notification.conflict|返却記録の矛盾|—|返却記録の矛盾|Conflicting feedback records|43462b8|承認|承認|採用|
|notification.action.conflict|Code.gs 5d5d99052d527b73|notification.action.conflict|再送せず、管理で送信記録を確認してください。|—|再送せず、管理で送信記録を確認してください。|Do not resend. Review feedback records in Manage.|43462b8|承認|承認|採用|
|notification.verify|Code.gs ef1b9c3959ea57ad|notification.verify|投稿IDの照合待ち|—|投稿IDの照合待ち|Post IDs awaiting verification|43462b8|承認|承認|採用|
|notification.action.verify|Code.gs 7bf0901557ff88b0|notification.action.verify|管理で「投稿IDを再照合」を選んでください。再送はしません。|—|管理で「投稿IDを再照合」を選んでください。再送はしません。|In Manage, select Recheck post IDs. This does not resend feedback.|43462b8|承認|承認|採用|
|notification.record|Code.gs 84b5ae0461234d21|notification.record|投稿記録の修正待ち|—|投稿記録の修正待ち|Post records needing correction|fb3df19|承認|承認|採用|
|notification.action.record|Code.gs 099625888217e534|notification.action.record|再送せず、Classroomで投稿を確認し、管理 → 投稿を確認を開きます。宛先と本文が一致した場合だけ「投稿済みとして記録する」を選び、それ以外は「保留にする」を選んでください。|—|再送せず、Classroomで投稿を確認し、管理 → 投稿を確認を開きます。宛先と本文が一致した場合だけ「投稿済みとして記録する」を選び、それ以外は「保留にする」を選んでください。|Do not resend. Check Classroom, then open Manage → Check post. Choose “Mark as posted” only if the recipient and message match. Otherwise choose “Decide later.”|fb3df19|承認|承認|採用|
|notification.unknown|Code.gs ba25227e06cd2fb5|notification.unknown|投稿結果不明|—|投稿結果不明|Posting unconfirmed|43462b8|承認|承認|採用|
|notification.action.unknown|Code.gs e9ddb3211b894ee1|notification.action.unknown|Classroomで確認し、管理 → 投稿を確認を開きます。投稿があれば「投稿済みとして記録する」で記録だけを直します。投稿がないと確認した場合のみ「この1件だけ再送」を選びます。判断できなければ「保留にする」を選び、後で同じ場所から再開してください。自動では再送しません。|—|Classroomで確認し、管理 → 投稿を確認を開きます。投稿があれば「投稿済みとして記録する」で記録だけを直します。投稿がないと確認した場合のみ「この1件だけ再送」を選びます。判断できなければ「保留にする」を選び、後で同じ場所から再開してください。自動では再送しません。|Check Classroom, then open Manage → Check post. If the post exists, choose “Mark as posted” to update the record without sending. If you’ve confirmed there is no post, choose “Resend this post only.” If unsure, choose “Decide later” and return to Manage → Check post. Turret won’t resend automatically.|88bf523|承認|承認|採用|
|notification.error|Code.gs f8511fa7c0c0a8b0|notification.error|投稿エラー|—|投稿エラー|Posting errors|43462b8|承認|承認|採用|
|notification.action.error|Code.gs 8489366bc7ce777f|notification.action.error|権限と宛先を確認し、原因を解消してください。未投稿と確認するまでは再送しないでください。|—|権限と宛先を確認し、原因を解消してください。未投稿と確認するまでは再送しないでください。|Check permissions and recipients. Fix the cause and confirm the post is absent before retrying.|43462b8|承認|承認|採用|
|notification.save|Code.gs 85a19b8913cc8b09|notification.save|保存途中|—|保存途中|Partially saved grades|43462b8|承認|承認|採用|
|notification.action.save|Code.gs c8df3a613c7fbe4f|notification.action.save|採点画面で点数と講評を確認し、下書きがなければ再入力して「まとめて保存」を押してください。|—|採点画面で点数と講評を確認し、下書きがなければ再入力して「まとめて保存」を押してください。|In Grading, check scores and comments. Re-enter missing changes if there’s no draft, then select Save all.|43462b8|承認|承認|採用|
|notification.duplicate|Code.gs f90baa9da92a9f0c|notification.duplicate|重複|—|重複|Repeat submissions|43462b8|承認|承認|採用|
|notification.action.duplicate|Code.gs 1c969e2cf3630533|notification.action.duplicate|採点画面で授業回ごとに採用する回答を選んでください。決めるまで返却は保留です。|—|採点画面で授業回ごとに採用する回答を選んでください。決めるまで返却は保留です。|In Grading, choose one response per class session. Feedback stays on hold until you decide.|43462b8|承認|承認|採用|
|notification.date|Code.gs 943739f677912e3a|notification.date|授業日不明|—|授業日不明|Missing class dates|43462b8|承認|承認|採用|
|notification.action.date|Code.gs b72aa91a790e0eba|notification.action.date|回答シートで授業日を確認し、誤記だけを直してください。|—|回答シートで授業日を確認し、誤記だけを直してください。|Check class dates in the response sheet. Correct only typos.|43462b8|承認|承認|採用|
|notification.mapping|Code.gs b39621e336285536|notification.mapping|対応先不明|—|対応先不明|Missing class mappings|43462b8|承認|承認|採用|
|notification.action.mapping|Code.gs b983ef08bdf3711b|notification.action.mapping|回答先とクラスの割り当てを確認してください。|—|回答先とクラスの割り当てを確認してください。|Check the class assigned to each response sheet.|43462b8|承認|承認|採用|
|notification.roster|Code.gs 1d9633249cbd09fa|notification.roster|宛先不備|—|宛先不備|Recipient issues|43462b8|承認|承認|採用|
|notification.action.roster|Code.gs 96cd2cd9a4bc5783|notification.action.roster|名簿とクラスを確認してください。|—|名簿とクラスを確認してください。|Check the roster and class.|43462b8|承認|承認|採用|
|notification.body|Code.gs abc10e91018ed342|notification.body|返信本文なし|—|返信本文なし|Missing feedback|43462b8|承認|承認|採用|
|notification.action.body|Code.gs 5d9021135fb4be47|notification.action.body|メッセージ設定を確認してください。|—|メッセージ設定を確認してください。|Check the message in Settings.|43462b8|承認|承認|採用|
|notification.header|Code.gs ec46af469dbfe655|notification.header|必要列不足|—|必要列不足|Missing columns|43462b8|承認|承認|採用|
|notification.action.header|Code.gs ed689cc1aefd7fb6|notification.action.header|回答タブの見出しを確認してください。|—|回答タブの見出しを確認してください。|Check the column headers on the response tab.|43462b8|承認|承認|採用|
|notification.other|Code.gs 433d1b4c8f9ffac9|notification.other|要確認|—|要確認|Needs review|43462b8|承認|承認|採用|
|notification.action.other|Code.gs 258cddefbdda5d09|notification.action.other|原因を特定できません。管理で確認してください。|—|原因を特定できません。管理で確認してください。|The cause is unclear. Open Manage to investigate.|43462b8|承認|承認|採用|
|notification.publication|Code.gs 1b0b574669ced3ae|notification.publication|資料の予約確認|—|資料の予約確認|Scheduled materials to check|43462b8|承認|承認|採用|
|notification.action.publication|Code.gs dde242bb0876cac7|notification.action.publication|管理画面の「設定 → 資料を投稿」で、再確認の予定と通信状況を確認してください。|—|管理画面の「設定 → 資料を投稿」で、再確認の予定と通信状況を確認してください。|Check the connection and next check time under Settings → Post materials.|5d3c034|承認|承認|採用|
|notification.orphan|Code.gs 01454ad2f6b90735|notification.orphan|元回答のない問題|—|元回答のない問題|Missing original responses|43462b8|承認|承認|採用|
|notification.action.orphan|Code.gs d5bc84e23af3db9a|notification.action.orphan|管理で送信記録を確認してください。|—|管理で送信記録を確認してください。|Check feedback records in Manage.|43462b8|承認|承認|採用|
|notification.failures|Code.gs 9575cb520725b852|notification.failures|自動実行の問題|—|自動実行の問題|Automation issues|43462b8|承認|承認|採用|
|notification.action.failures|Code.gs f050eba35560b8d8|notification.action.failures|管理で直近の実行結果と停止理由を確認してください。|—|管理で直近の実行結果と停止理由を確認してください。|In Manage, check the latest runs and why they stopped.|43462b8|承認|承認|採用|
|notification.ungraded#one|Code.gs cf2d2720b9c9fc1c|notification.ungraded|未採点{count}件|count|未採点{count}件|{count} ungraded response|43462b8|承認|承認|採用|
|notification.ungraded#other|Code.gs 1d0b0f174d631d0a|notification.ungraded|未採点{count}件|count|未採点{count}件|{count} ungraded responses|43462b8|承認|承認|採用|
|notification.waiting#one|Code.gs dde3dabba7f1a8bf|notification.waiting|送信待ち{count}件|count|送信待ち{count}件|{count} post waiting|43462b8|承認|承認|採用|
|notification.waiting#other|Code.gs da00af5161a82bc9|notification.waiting|送信待ち{count}件|count|送信待ち{count}件|{count} posts waiting|43462b8|承認|承認|採用|
|notification.review#one|Code.gs 2fe05cc3fa0087e1|notification.review|要確認{count}件|count|要確認{count}件|{count} item to check|43462b8|承認|承認|採用|
|notification.review#other|Code.gs 6498b6e4bc0e8aca|notification.review|要確認{count}件|count|要確認{count}件|{count} items to check|43462b8|承認|承認|採用|
|notification.sets#one|Code.gs ad31e896e693c9be|notification.sets|重複{count}件（同じ生徒・授業日の回答を1組として集計）|count|重複{count}件（同じ生徒・授業日の回答を1組として集計）|{count} set of repeat submissions|43462b8|承認|承認|採用|
|notification.sets#other|Code.gs 3032887714fe1129|notification.sets|重複{count}件（同じ生徒・授業日の回答を1組として集計）|count|重複{count}件（同じ生徒・授業日の回答を1組として集計）|{count} sets of repeat submissions|43462b8|承認|承認|採用|
|notification.count|Code.gs 23c9c5c525ea82a6|notification.count|{label}{count}件|count, label|{label}{count}件|{label}: {count}|43462b8|承認|承認|採用|
|sheet.menu.admin|Code.gs 3fe2916b8bf63d24|sheet.menu.admin|管理画面|—|管理画面|Settings|43462b8|承認|承認|採用|
|sheet.menu.grading|Code.gs b0c0be9d672f7597|sheet.menu.grading|採点画面|—|採点画面|Grading|43462b8|承認|承認|採用|
|sheet.menu.templatesLink|Code.gs 265b45f3047de3fa|sheet.menu.templatesLink|採点テンプレ作成画面|—|採点テンプレ作成画面|Grading templates|43462b8|承認|承認|採用|
|sheet.menu.active|Code.gs b869584afb202fce|sheet.menu.active|接続するスプシのメニューから実行してください。|—|接続するスプシのメニューから実行してください。|Open the Turret menu in the spreadsheet you want to connect.|43462b8|承認|承認|採用|
|sheet.menu.opening|Code.gs 6d3b704b3594c1cd|sheet.menu.opening|{screen}を別のタブで開いています。開かない場合は下のリンクを押してください。|screen|{screen}を別のタブで開いています。開かない場合は下のリンクを押してください。|Opening {screen} in a new tab. If it doesn’t open, use the link below.|43462b8|承認|承認|採用|
|sheet.menu.open|Code.gs 91a4bf19f60c914e|sheet.menu.open|{screen}を開く|screen|{screen}を開く|Open {screen}|43462b8|承認|承認|採用|
|sheet.menu.url|Code.gs 0c8ce457c58b8458|sheet.menu.url|WebアプリのURL|—|WebアプリのURL|Web app URL|43462b8|承認|承認|採用|
|sheet.menu.copy|Code.gs 19fcfffeca92a376|sheet.menu.copy|URLをコピー|—|URLをコピー|Copy URL|43462b8|承認|承認|採用|
|sheet.menu.copied|Code.gs 2adb50f978228b0f|sheet.menu.copied|コピーしました|—|コピーしました|Copied|43462b8|承認|承認|採用|
|sheet.menu.manual|Code.gs 5ad0c1c382915b0b|sheet.menu.manual|選択したURLを Ctrl+C / ⌘C でコピーしてください|—|選択したURLを Ctrl+C / ⌘C でコピーしてください|Press Ctrl+C or ⌘C to copy the selected URL.|43462b8|承認|承認|採用|
|sheet.menu.blocked|Code.gs 8ac7c3ab604817b7|sheet.menu.blocked|自動で開けませんでした。下のリンクから{screen}を開いてください。|screen|自動で開けませんでした。下のリンクから{screen}を開いてください。|Use the link below to open {screen}.|43462b8|承認|承認|採用|
|sheet.menu.connected|Code.gs 935cbadfca652fa0|sheet.menu.connected|このスプシを接続しました。公開したWeb管理画面を一度開くと、ここに正しいURLが登録されます。|—|このスプシを接続しました。公開したWeb管理画面を一度開くと、ここに正しいURLが登録されます。|This spreadsheet is connected. Open the deployed web app once to register its URL here.|43462b8|承認|承認|採用|
|sheet.menu.deploy|Code.gs 4c1bfb1039c571b9|sheet.menu.deploy|Apps Scriptの「デプロイ → デプロイを管理」でWebアプリのURLを開いてください。未公開なら「新しいデプロイ → ウェブアプリ」で作成します。|—|Apps Scriptの「デプロイ → デプロイを管理」でWebアプリのURLを開いてください。未公開なら「新しいデプロイ → ウェブアプリ」で作成します。|In Apps Script, choose Deploy → Manage deployments and open the web app URL. To deploy for the first time, choose New deployment → Web app.|43462b8|承認|承認|採用|
|sheet.menu.access|Code.gs 89f0f01e8ef2f372|sheet.menu.access|次のユーザーとして実行：自分 ／ アクセスできるユーザー：自分のみ|—|次のユーザーとして実行：自分 ／ アクセスできるユーザー：自分のみ|Execute as: Me / Who has access: Only myself|5d3c034|承認|承認|採用|
|sheet.menu.owner|Code.gs 69fcfab9d95da630|sheet.menu.owner|この管理画面はデプロイした管理者本人として開いてください。|—|この管理画面はデプロイした管理者本人として開いてください。|Open this page with the account that deployed Turret.|43462b8|承認|承認|採用|
|sheet.menu.gradeFailed|Code.gs 9747f2cdb369dca5|sheet.menu.gradeFailed|成績出力の確認ができませんでした|—|成績出力の確認ができませんでした|Couldn’t check grades|5d3c034|承認|承認|採用|
|sheet.menu.gradeUnknown|Code.gs 39da13dc11a0e9d7|sheet.menu.gradeUnknown|成績出力で設定と権限を確認し、情報更新してください。|—|成績出力で設定と権限を確認し、情報更新してください。|Check your settings and permissions in Grade export, then select Refresh.|5d3c034|承認|承認|採用|
|sheet.menu.count|Code.gs 7d4891e1b151adca|sheet.menu.count|要確認 {count}件。色の付いた授業日を確認してください。|count|要確認 {count}件。色の付いた授業日を確認してください。|Class dates to check: {count}. Review highlighted dates.|43462b8|承認|承認|採用|
|sheet.menu.none|Code.gs 0d61a9e205b56b80|sheet.menu.none|授業日の要確認 0件。|—|授業日の要確認 0件。|No class dates need review.|43462b8|承認|承認|採用|
|common.menuLanguage|Code.gs a1e1f4c940d5538e|common.menuLanguage|シートのメニュー言語はスプレッドシートを開き直すと変わります。|—|シートのメニュー言語はスプレッドシートを開き直すと変わります。|Reopen the spreadsheet to update the menu language.|88bf523|承認|承認|採用|
|sheet.menu.refresh|Code.gs 264da9c8c7fa6f9e|sheet.menu.refresh|成績出力の「出力前チェック」で情報更新してから再実行してください。|—|成績出力の「出力前チェック」で情報更新してから再実行してください。|In Grade export → Check grades, select Refresh before trying again.|43462b8|承認|承認|採用|
|sheet.menu.selectColumns|Code.gs adf2c88ce9988ae6|sheet.menu.selectColumns|先に成績出力の対象と列を設定してください。|—|先に成績出力の対象と列を設定してください。|Set the classes and columns in Grade export first.|43462b8|承認|承認|採用|
|sheet.menu.responses|Code.gs b50a00dbadf231e9|sheet.menu.responses|成績出力の回答シートを開いてください。|—|成績出力の回答シートを開いてください。|Open a response sheet included in Grade export.|43462b8|承認|承認|採用|
|sheet.menu.excluded|Code.gs 0ddf9127799db4da|sheet.menu.excluded|この回答シートは成績出力の対象外です。|—|この回答シートは成績出力の対象外です。|This sheet isn’t included in Grade export.|43462b8|承認|承認|採用|
|sheet.menu.mappings|Code.gs 50b0e89af920f4ac|sheet.menu.mappings|回答シートの列とクラスの対応を確認してください。|—|回答シートの列とクラスの対応を確認してください。|Check the response columns and class mappings.|43462b8|承認|承認|採用|
|sheet.menu.repeat|Code.gs c217b0a800d219bd|sheet.menu.repeat|同日重複の回答行を選択してください。複数回の授業は出力前チェックで割り当ててください。|—|同日重複の回答行を選択してください。複数回の授業は出力前チェックで割り当ててください。|Select a repeat submission. For multiple sessions, assign responses in Check grades.|43462b8|承認|承認|採用|
|sheet.menu.extraRow|Code.gs aef6459e8c283d1d|sheet.menu.extraRow|授業予定外の回答行を選択してください。|—|授業予定外の回答行を選択してください。|Select a response outside the schedule.|43462b8|承認|承認|採用|
|sheet.menu.action|Code.gs 46679e309d988471|sheet.menu.action|操作を確認してください。|—|操作を確認してください。|Check the selected action.|43462b8|承認|承認|採用|
|sheet.menu.selectRow|Code.gs 277c15cd01e241f0|sheet.menu.selectRow|回答を1行選択してください。|—|回答を1行選択してください。|Select one response row.|43462b8|承認|承認|採用|
|sheet.greeting|Code.gs 59c02d1942bbce56|sheet.greeting|{name}さんへ(個別メッセージ)|name|{name}さんへ(個別メッセージ)|To {name} (private message)|43462b8|承認|承認|採用|
|sheet.feedbackTitle|Code.gs 28d35815e4619885|sheet.feedbackTitle|{name}さんへの返却|name|{name}さんへの返却|Feedback for {name}|43462b8|承認|承認|採用|
|scoring.copy.daysLate#one|Code.gs ecd9664ba71f5d43|scoring.copy.daysLate|{count}日遅れ|count|{count}日遅れ|{count} day late|43462b8|承認|承認|採用|
|scoring.copy.daysLate#other|Code.gs c3a6b6dd0ad90db4|scoring.copy.daysLate|{count}日遅れ|count|{count}日遅れ|{count} days late|43462b8|承認|承認|採用|
|scoring.copy.daysEarly#one|Code.gs d97a99fe5a022a4e|scoring.copy.daysEarly|{count}日前の提出|count|{count}日前の提出|{count} day early|43462b8|承認|承認|採用|
|scoring.copy.daysEarly#other|Code.gs 66ed599cb040b368|scoring.copy.daysEarly|{count}日前の提出|count|{count}日前の提出|{count} days early|43462b8|承認|承認|採用|
|scoring.copy.seconds#one|Code.gs a1f582531042a745|scoring.copy.seconds|{count}秒後に再試行します。|count|{count}秒後に再試行します。|{count} second.|43462b8|承認|承認|採用|
|scoring.copy.seconds#other|Code.gs d48393dc222f73d4|scoring.copy.seconds|{count}秒後に再試行します。|count|{count}秒後に再試行します。|{count} seconds.|43462b8|承認|承認|採用|
|templates.copy.rowsHeadersSkipped#one|Code.gs 234747e2fbe2e319|templates.copy.rowsHeadersSkipped|{count}行（見出し{headers}行を除外）。確認後「末尾に追加」を押してください。|count, headers|{count}行（見出し{headers}行を除外）。確認後「末尾に追加」を押してください。|{count} row. Header rows skipped: {headers}. Review the data and select Append rows.|5d3c034|承認|承認|採用|
|templates.copy.rowsHeadersSkipped#other|Code.gs cd7c5cfdf553cc19|templates.copy.rowsHeadersSkipped|{count}行（見出し{headers}行を除外）。確認後「末尾に追加」を押してください。|count, headers|{count}行（見出し{headers}行を除外）。確認後「末尾に追加」を押してください。|{count} rows. Header rows skipped: {headers}. Review the data and select Append rows.|5d3c034|承認|承認|採用|
|templates.copy.rowsAppendedUnsaved#one|Code.gs f5f93195c337be10|templates.copy.rowsAppendedUnsaved|{count}行を追加しました（未保存）。|count|{count}行を追加しました（未保存）。|{count} row appended. Unsaved.|43462b8|承認|承認|採用|
|templates.copy.rowsAppendedUnsaved#other|Code.gs 0ade760381b14e86|templates.copy.rowsAppendedUnsaved|{count}行を追加しました（未保存）。|count|{count}行を追加しました（未保存）。|{count} rows appended. Unsaved.|43462b8|承認|承認|採用|
|setting.export.changesApplied#one|Code.gs adc9872d4cf66c40|setting.export.changesApplied|{count}件の修正を反映しました。|count|{count}件の修正を反映しました。|{count} change applied.|43462b8|承認|承認|採用|
|setting.export.changesApplied#other|Code.gs 5820c59ad9d40e2d|setting.export.changesApplied|{count}件の修正を反映しました。|count|{count}件の修正を反映しました。|{count} changes applied.|43462b8|承認|承認|採用|
|setting.export.eventsWillReplaceTheBaseSchedule#one|Code.gs 2e6227ec2362aac9|setting.export.eventsWillReplaceTheBaseSchedule|{count}件の予定で基準日程を更新します。先生が保存した補正・予定内の判断は保持します。|count|{count}件の予定で基準日程を更新します。先生が保存した補正・予定内の判断は保持します。|{count} event will replace the base schedule. Saved corrections and scheduling decisions will remain.|43462b8|承認|承認|採用|
|setting.export.eventsWillReplaceTheBaseSchedule#other|Code.gs 1843505ac464ee8c|setting.export.eventsWillReplaceTheBaseSchedule|{count}件の予定で基準日程を更新します。先生が保存した補正・予定内の判断は保持します。|count|{count}件の予定で基準日程を更新します。先生が保存した補正・予定内の判断は保持します。|{count} events will replace the base schedule. Saved corrections and scheduling decisions will remain.|43462b8|承認|承認|採用|
|scoring.deprecated|Code.gs 8225c8045b814ff8|scoring.deprecated|古い設定項目があります。設定を確認して保存してください。|—|古い設定項目があります。設定を確認して保存してください。|Some settings are out of date. Review and save your settings.|43462b8|承認|承認|採用|
|templates.sourceRow|Code.gs bd79fe8750a954e8|templates.sourceRow|({n}行)|n|({n}行)|(Row {n})|43462b8|承認|承認|採用|
|setting.grades.number|Code.gs 1e1b99467b3d1bba|setting.grades.number|出席番号|—|出席番号|Student number|43462b8|承認|承認|採用|
|setting.grades.name|Code.gs 7ef237d233438655|setting.grades.name|名前|—|名前|Name|43462b8|承認|承認|採用|
|setting.grades.email|Code.gs a5331b650d227141|setting.grades.email|メールアドレス|—|メールアドレス|Email address|43462b8|承認|承認|採用|
|setting.grades.no|Code.gs 95333f9410f8f81f|setting.grades.no|No|—|No|No|fb3df19|承認|承認|採用|
|sheet.gradeArchive|Code.gs 105273e9db9f6099|sheet.gradeArchive|成績出力|—|成績出力|grades|fb3df19|承認|承認|採用|
|scoring.newerEdits|Code.gs b547f8067f4c4077|scoring.newerEdits|保存中の追加入力は今回の保存に含まれていません。|—|保存中の追加入力は今回の保存に含まれていません。|Newer edits were not included in this save.|43462b8|承認|承認|採用|
|scoring.write|Code.gs 555a3e0b78d69228|scoring.write|書き込みに失敗|—|書き込みに失敗|Write failed.|43462b8|承認|承認|採用|
|setting.grades.importName|Code.gs 9db9b03491b25081|setting.grades.importName|読み込み |—|読み込み |Imported |43462b8|承認|承認|採用|
|setting.grades.importAll|Code.gs 53d48bb6e8a9cdd0|setting.grades.importAll|成績出力の新しいプリセットとして追加し、作業下書きに読み込みます。|—|成績出力の新しいプリセットとして追加し、作業下書きに読み込みます。|Add a new grade export preset and load it as your working draft.|43462b8|承認|承認|採用|
|setting.grades.importLayout|Code.gs 96db3b9595113257|setting.grades.importLayout|出力列・並び順・クラス対応を置き換えます。補正ルールは保持します。|—|出力列・並び順・クラス対応を置き換えます。補正ルールは保持します。|Replace export columns, order and class mappings. Saved corrections stay in place.|43462b8|承認|承認|採用|
|setting.grades.importRules|Code.gs 733ea6b01def1315|setting.grades.importRules|授業日と補正ルールを追加・統合します。競合する対象は選択してください。|—|授業日と補正ルールを追加・統合します。競合する対象は選択してください。|Merge class dates and corrections. Choose which decisions to keep for conflicts.|43462b8|承認|承認|採用|
|setting.grades.importWarning|Code.gs be146155e3ed8abf|setting.grades.importWarning|名簿・回答・採点結果は含みません。クラス・列の対応を確認してから出力してください。|—|名簿・回答・採点結果は含みません。クラス・列の対応を確認してから出力してください。|No roster, responses or grades are included. Check classes and columns before exporting.|43462b8|承認|承認|採用|
|setting.grades.importDone|Code.gs 6d40736fa3d36f70|setting.grades.importDone|成績出力設定を読み込みました。成績出力タブで対応を確認してください。|—|成績出力設定を読み込みました。成績出力タブで対応を確認してください。|Grade export settings loaded. Check mappings in Grade export.|43462b8|承認|承認|採用|
|setting.grades.icsFailure|Code.gs 291460b9c4da47af|setting.grades.icsFailure|ICSファイルの形式と個別の授業予定を確認してください。|—|ICSファイルの形式と個別の授業予定を確認してください。|Check the ICS format and expand recurring classes into individual events.|43462b8|承認|承認|採用|
|setting.grades.saveFailure|Code.gs 68fccc957947b7a3|setting.grades.saveFailure|設定を保存できませんでした。入力を控え、最新の設定を再読み込みしてから内容を確認してください。|—|設定を保存できませんでした。入力を控え、最新の設定を再読み込みしてから内容を確認してください。|Couldn’t save settings. Copy your edits, reload saved settings and check your entries.|43462b8|承認|承認|採用|
|setting.grades.downloadFailure|Code.gs 352b9b7f97439b89|setting.grades.downloadFailure|出力できませんでした。出力前チェックで「情報更新」を押し、採否と保存状況を確認してください。|—|出力できませんでした。出力前チェックで「情報更新」を押し、採否と保存状況を確認してください。|Couldn’t export. Select Refresh in Check grades and verify your selections and saved grades.|5d3c034|承認|承認|採用|
|setting.grades.readFailure|Code.gs 795efd4128a0ee62|setting.grades.readFailure|クラス、列名とアクセス権を確認し、成績出力で再読み込みしてください。|—|クラス、列名とアクセス権を確認し、成績出力で再読み込みしてください。|Check classes, column names and access permissions, then reload Grade export.|43462b8|承認|承認|採用|
|setting.grades.studentUnit|Code.gs 6541cb048c52668c|setting.grades.studentUnit|人|—|人| student|43462b8|承認|承認|採用|
|setting.grades.classUnit|Code.gs 388e87f65dd41032|setting.grades.classUnit|クラス|—|クラス|class|43462b8|承認|承認|採用|
|setting.grades.oneRow|Code.gs 44ec8a5886d14db9|setting.grades.oneRow|行|—|行|row|43462b8|承認|承認|採用|
|setting.grades.manyRows|Code.gs c8cb65ef6a41c846|setting.grades.manyRows|行|—|行|rows|43462b8|承認|承認|採用|
|scoring.permission|Code.gs 14dc16b5ba64b7b3|scoring.permission|スプレッドシートへのアクセス権を確認してください。|—|スプレッドシートへのアクセス権を確認してください。|Check your access to the spreadsheet.|5d3c034|承認|承認|採用|
|scoring.missingHeader|Code.gs f9fd29d81ccff014|scoring.missingHeader|設定したヘッダがありません。列設定を確認してください。|—|設定したヘッダがありません。列設定を確認してください。|A selected header is missing. Check column settings.|88bf523|承認|承認|採用|
|scoring.config|Code.gs 8d980a5e15777f78|scoring.config|保存済みの採点設定を読み取れません。設定JSONを確認・復元してください。|—|保存済みの採点設定を読み取れません。設定JSONを確認・復元してください。|Couldn’t read grading settings. Check and restore the settings JSON.|88bf523|承認|承認|採用|
|scoring.roster|Code.gs 8d4fdcbc5165755f|scoring.roster|名簿がありません。管理画面の「設定 → クラスと生徒」で「生徒を取得・更新」を押してください。|—|名簿がありません。管理画面の「設定 → クラスと生徒」で「生徒を取得・更新」を押してください。|No roster. Go to Settings → Classes and students, then select Get or refresh students.|5d3c034|承認|承認|採用|
|scoring.rules|Code.gs 2bae3f312ace211c|scoring.rules|ルール用シートを開けません。接続先を確認してください。|—|ルール用シートを開けません。接続先を確認してください。|Couldn’t open the rules sheet. Check the spreadsheet connection.|43462b8|承認|承認|採用|
|scoring.list|Code.gs 813f7eeb4f72e663|scoring.list|一覧を取得できません。再読み込みしてください。|—|一覧を取得できません。再読み込みしてください。|Couldn’t get the list. Select Reload.|43462b8|承認|承認|採用|
|scoring.read|Code.gs e87f81ddd2f1f5be|scoring.read|回答取得の一時エラーです。「適用」で再試行してください。|—|回答取得の一時エラーです。「適用」で再試行してください。|Temporary loading error. Select Load to retry.|43462b8|承認|承認|採用|
|scoring.check|Code.gs 3570efe7a2e72597|scoring.check|結果を確認できません。入力を控え、接続とシートの状態を確認してから再試行してください。|—|結果を確認できません。入力を控え、接続とシートの状態を確認してから再試行してください。|Couldn’t verify the result. Copy your edits, check the connection and sheet, then retry.|43462b8|承認|承認|採用|
|scoring.oneCharacter|Code.gs ccebbc33eed71539|scoring.oneCharacter|字)|—|字)| character)|5d3c034|承認|承認|採用|
|common.firstSlot|Code.gs 6109d34c9ea76192|common.firstSlot|枠1|—|枠1|slot1|43462b8|承認|承認|採用|
|common.lastSlot|Code.gs e87f9f197b45026d|common.lastSlot|枠5|—|枠5|slot5|43462b8|承認|承認|採用|
|common.totalToken|Code.gs f09a86645c935149|common.totalToken|合計|—|合計|sum|43462b8|承認|承認|採用|
|setting.grades.source|Code.gs 9359bfec3049d6e3|setting.grades.source|{row}行|row|{row}行|Row {row}|43462b8|承認|承認|採用|
|setting.grades.saveTitle|Code.gs 198cd35562a52cda|setting.grades.saveTitle|採点画面で再保存|—|採点画面で再保存|Review grading|43462b8|承認|承認|採用|
|setting.grades.noDate|Code.gs e788389a025890c3|setting.grades.noDate|日付不明|—|日付不明|Unknown date|5d3c034|承認|承認|採用|
|setting.grades.classMissing|Code.gs 61b9127b302d1e7e|setting.grades.classMissing|対象クラスが見つかりません: {id}|id|対象クラスが見つかりません: {id}|Class not found • {id}|43462b8|承認|承認|採用|
|setting.grades.duplicateEmail|Code.gs 1cc832fb7e9f52dd|setting.grades.duplicateEmail|名簿に同じメールの生徒が重複しています: {email}|email|名簿に同じメールの生徒が重複しています: {email}|Duplicate roster email • {email}|43462b8|承認|承認|採用|
|setting.grades.absent|Code.gs cbd5c68e0386a832|setting.grades.absent|生徒一覧にない回答です。名簿を確認してください: {email}|email|生徒一覧にない回答です。名簿を確認してください: {email}|Response not in Students. Check the roster for {email}.|43462b8|承認|承認|採用|
|setting.grades.field|Code.gs dc86007ef4cf35b3|setting.grades.field|先頭列「{header}」の値が回答ごとに異なります。出力値を選んでください。|header|先頭列「{header}」の値が回答ごとに異なります。出力値を選んでください。|Values in “{header}” vary by response. Choose one to export.|43462b8|承認|承認|採用|
|setting.grades.markFailed|Code.gs 2d4562101487e2a4|setting.grades.markFailed|色付けを更新できませんでした。|—|色付けを更新できませんでした。|Couldn’t update the highlights.|43462b8|承認|承認|採用|
|setting.grades.calendar|Code.gs 651baff103a4b8db|setting.grades.calendar|対応するICS授業がありません。対応を選び直すか「ICSを使わない」を選んでください。|—|対応するICS授業がありません。対応を選び直すか「ICSを使わない」を選んでください。|Choose the matching ICS event again or select Skip ICS.|43462b8|承認|承認|採用|
|setting.grades.stale|Code.gs bd77465d9d424286|setting.grades.stale|以前の個別補正後に回答が変更されました。この回答の補正を再確認してください。|—|以前の個別補正後に回答が変更されました。この回答の補正を再確認してください。|The response changed after the last correction. Review the correction.|43462b8|承認|承認|採用|
|setting.grades.unknown|Code.gs 631769864c48a7f9|setting.grades.unknown|授業日が不明です。|—|授業日が不明です。|Class date unknown.|43462b8|承認|承認|採用|
|setting.grades.future|Code.gs 1868b04c9ae6ecb6|setting.grades.future|授業日が提出日より後です。|—|授業日が提出日より後です。|The class date is after the submission date.|43462b8|承認|承認|採用|
|setting.grades.extra|Code.gs a4c73ff5ac8eed96|setting.grades.extra|ICSにない授業日です。扱いを選んでください。|—|ICSにない授業日です。扱いを選んでください。|This date is missing from the ICS calendar. Choose how to handle it.|43462b8|承認|承認|採用|
|setting.grades.duplicate|Code.gs fce5916381b466d4|setting.grades.duplicate|重複した回答の採否と授業回を選んでください。|—|重複した回答の採否と授業回を選んでください。|Choose which responses to use and their class sessions.|43462b8|承認|承認|採用|
|setting.grades.multiple|Code.gs ae60a9a3f3e2811f|setting.grades.multiple|この日は複数の授業があるため、回答を使う授業回を選んでください。|—|この日は複数の授業があるため、回答を使う授業回を選んでください。|There were multiple sessions that day. Choose the session for this response.|43462b8|承認|承認|採用|
|setting.grades.adoption|Code.gs c69086098c1844ba|setting.grades.adoption|以前の採否を見直し、この回答を使うか確認してください。|—|以前の採否を見直し、この回答を使うか確認してください。|Review the previous decision and choose whether to use this response.|43462b8|承認|承認|採用|
|setting.grades.empty|Code.gs b052ed6e02f76ce5|setting.grades.empty|生徒一覧に対象クラスがありません。生徒一覧を取得してください。|—|生徒一覧に対象クラスがありません。生徒一覧を取得してください。|No matching class in Students. Refresh the roster.|43462b8|承認|承認|採用|
|setting.grades.mapping|Code.gs 3bb9fa3d8731d134|setting.grades.mapping| のクラス対応を「設定 → フォームを準備」の対応表で指定してください。|—| のクラス対応を「設定 → フォームを準備」の対応表で指定してください。| — set the class mapping under Settings → Prepare forms.|5d3c034|承認|承認|採用|
|setting.grades.roster|Code.gs fea17b4f98891e26|setting.grades.roster| のクラスが生徒一覧にありません。|—| のクラスが生徒一覧にありません。| — class missing from Students.|43462b8|承認|承認|採用|
|setting.grades.columns|Code.gs 719ca0640020bc83|setting.grades.columns| に選択した列がないか、列名が重複しています。|—| に選択した列がないか、列名が重複しています。| — selected columns are missing or have duplicate headers.|43462b8|承認|承認|採用|
|setting.grades.recheck|Code.gs 1f857f2c4cb87f85|setting.grades.recheck|言語が変わりました。「情報更新」を押し、出力プレビューで見出しを確認してください。|—|言語が変わりました。「情報更新」を押し、出力プレビューで見出しを確認してください。|Language changed. Select Refresh and check the column headers in Export preview.|43462b8|承認|承認|採用|
|templates.requestFailed|Code.gs f7a56484dd9946f2|templates.requestFailed|テンプレートの操作に失敗しました。編集内容を退避し、シートの変更と入力条件を確認してから再試行してください。|—|テンプレートの操作に失敗しました。編集内容を退避し、シートの変更と入力条件を確認してから再試行してください。|Template operation failed. Back up your edits, check the sheet and input restrictions, then retry.|5d3c034|承認|承認|採用|
|templates.syntax|Code.gs 4e2bbe8bc8d26562|templates.syntax|数値と比較記号を確認してください。|—|数値と比較記号を確認してください。|Check the number and comparison operator.|43462b8|承認|承認|採用|
|templates.impossible|Code.gs e233eb98f561e82e|templates.impossible|設定した点数では成立しません。|—|設定した点数では成立しません。|No allowed score matches.|43462b8|承認|承認|採用|
|templates.noOutput|Code.gs 1fef37b9233804bb|templates.noOutput|出力がありません。|—|出力がありません。|No output text.|43462b8|承認|承認|採用|
|templates.overlap|Code.gs dcb2a9e51bc0e50d|templates.overlap|出力が重複します。上の行を優先します。|—|出力が重複します。上の行を優先します。|Overlapping outputs. The earlier row wins.|43462b8|承認|承認|採用|
|templates.unreachable|Code.gs 7fa72cefcd9dba1f|templates.unreachable|上のルールが優先され、この出力は使われません。|—|上のルールが優先され、この出力は使われません。|Earlier rules always take precedence. This output is never used.|43462b8|承認|承認|採用|
|templates.limit|Code.gs f66fbba0df564d07|templates.limit|重複は最初の200件のみ表示します。|—|重複は最初の200件のみ表示します。|Only the first 200 overlaps are shown.|43462b8|承認|承認|採用|
|templates.unrestricted|Code.gs fad48ad90513bfbd|templates.unrestricted|制限なしの枠があるため、すべての点数は検査できません。|—|制限なしの枠があるため、すべての点数は検査できません。|Unrestricted scores allow only a partial check. Gaps and combined overlaps may remain.|43462b8|承認|承認|採用|
|templates.large|Code.gs 1837961e2121e9c0|templates.large|組合せが多いため、点数の種類かルール数を減らしてください。|—|組合せが多いため、点数の種類かルール数を減らしてください。|Too many combinations to check all gaps and unreachable outputs. Reduce scores or rules.|43462b8|承認|承認|採用|
|templates.gap|Code.gs a00f4853b4df5bd3|templates.gap|どのルールにも一致しない点数があります。|—|どのルールにも一致しない点数があります。|Some scores match no rule.|43462b8|承認|承認|採用|
|scoring.scoreColumn|Code.gs 4448ab96b7b65a79|scoring.scoreColumn|枠{n}|n|枠{n}|Slot {n}|43462b8|承認|承認|採用|
|scoring.lockColumn|Code.gs 1a0942edd56d2641|scoring.lockColumn|{column}の入力をロック|column|{column}の入力をロック|Lock entry for {column}|43462b8|承認|承認|採用|
|scoring.syncDraft|Code.gs 10d6e5f9945eca14|scoring.syncDraft|シートには保存しました。下書きの更新に失敗しました。画面を閉じずに確認してください。|—|シートには保存しました。下書きの更新に失敗しました。画面を閉じずに確認してください。|Saved to the sheet. Couldn’t update the draft. Keep this window open and check your work.|43462b8|承認|承認|採用|
|scoring.rowNumber|Code.gs 4072dd0be607e59c|scoring.rowNumber|{n}行 |n|{n}行 |Row {n} |43462b8|承認|承認|採用|
|scoring.partial|Code.gs 622ab645407cc3d9|scoring.partial|保存が途中で止まった可能性があります。「適用」で点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押してください。|—|保存が途中で止まった可能性があります。「適用」で点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押してください。|Changes may be partially saved. Select Load and check scores and comments. If there is no draft, re-enter your changes. Select Save all.|43462b8|承認|承認|採用|
|scoring.gradeConflict|Code.gs 92dfd5c9339861c0|scoring.gradeConflict|シートの採点が変わりました。下書きはこのブラウザに残っています。「適用」で読み直し、点数と講評を比較してください。|—|シートの採点が変わりました。下書きはこのブラウザに残っています。「適用」で読み直し、点数と講評を比較してください。|Grades changed on the sheet. Your draft is still in this browser. Select Load and compare scores and comments.|43462b8|承認|承認|採用|
|scoring.unverified|Code.gs 14262a5fee2326e3|scoring.unverified|元回答を特定できません。下書きを控え、「適用」で生徒と回答を確認してください。|—|元回答を特定できません。下書きを控え、「適用」で生徒と回答を確認してください。|Couldn’t verify this response. Copy your draft, then select Load and check the student and response.|43462b8|承認|承認|採用|
|scoring.invalid|Code.gs 0f1b06f296afd7ba|scoring.invalid|列設定、テンプレートと点数を確認してください。|—|列設定、テンプレートと点数を確認してください。|Check columns, the template and scores.|5d3c034|承認|承認|採用|
|scoring.saveUnknown|Code.gs 3d38cfe732dffb6f|scoring.saveUnknown|保存結果を確認できません。「適用」でシートの内容と下書きを確認してください。|—|保存結果を確認できません。「適用」でシートの内容と下書きを確認してください。|Save unconfirmed. Select Load to compare the sheet with your draft.|5d3c034|承認|承認|採用|
|scoring.targetWarning|Code.gs 358ec0df195d6f15|scoring.targetWarning|返却対象と一致しません。投稿前に管理画面の「設定 → フォームを準備」で回答先を確認してください。|—|返却対象と一致しません。投稿前に管理画面の「設定 → フォームを準備」で回答先を確認してください。|This response sheet doesn’t match the feedback settings. Check it under Settings → Prepare forms before posting.|5d3c034|承認|承認|採用|
|scoring.posted|Code.gs 15d82e9686ffdcb1|scoring.posted|Classroomに投稿済み|—|Classroomに投稿済み|Posted to Classroom|43462b8|承認|承認|採用|
|scoring.notPosted|Code.gs 241b5d7cc718c33a|scoring.notPosted|未投稿|—|未投稿|Not posted|43462b8|承認|承認|採用|
|scoring.waiting|Code.gs 8b750e1631d68d0d|scoring.waiting|返却待ち|—|返却待ち|Waiting to post|43462b8|承認|承認|採用|
|scoring.prepared|Code.gs 4b5bfb08767c740b|scoring.prepared|準備済み|—|準備済み|Prepared|43462b8|承認|承認|採用|
|scoring.review|Code.gs b0885760b3e454a5|scoring.review|要確認|—|要確認|Review required|43462b8|承認|承認|採用|
|scoring.failed|Code.gs 96a2754f1c1d10e3|scoring.failed|投稿失敗|—|投稿失敗|Posting failed|43462b8|承認|承認|採用|
|scoring.outputNumber|Code.gs e26132deff3ff0c9|scoring.outputNumber|出力{n}|n|出力{n}|Output {n}|43462b8|承認|承認|採用|
|scoring.comments|Code.gs 2b4a7fd7cdb19b47|scoring.comments|講評・改善点|—|講評・改善点|Comments and suggestions|43462b8|承認|承認|採用|
|scoring.alreadyPosted|Code.gs ed806726377c25a7|scoring.alreadyPosted|（返却済み）|—|（返却済み）| (already posted)|43462b8|承認|承認|採用|
|scoring.hold|Code.gs 8d18677bbfd686db|scoring.hold|保留に戻しました。回答を選び直すまで返却しません。|—|保留に戻しました。回答を選び直すまで返却しません。|Feedback is on hold until you choose responses again.|43462b8|承認|承認|採用|
|scoring.automatic|Code.gs 7ded860cae09fb69|scoring.automatic| 自動実行で返却条件を満たす回答を投稿します。|—| 自動実行で返却条件を満たす回答を投稿します。| Daily automation posts eligible feedback.|43462b8|承認|承認|採用|
|scoring.manual|Code.gs 7a96d9ff2023762b|scoring.manual| 自動実行は停止中です。管理画面で準備と投稿を行ってください。|—| 自動実行は停止中です。管理画面で準備と投稿を行ってください。| Automation is off. Prepare and post feedback in Manage.|43462b8|承認|承認|採用|
|scoring.checkAutomation|Code.gs 2d24a16e4f1d91a0|scoring.checkAutomation| 管理画面で自動実行の状態を確認してください。|—| 管理画面で自動実行の状態を確認してください。| Check automation in Manage.|43462b8|承認|承認|採用|
|scoring.startLast|Code.gs e4078c70fb6f14cf|scoring.startLast|末行から開始|—|末行から開始|Start at last row|43462b8|承認|承認|採用|
|scoring.lock|Code.gs 5362199a7e06767f|scoring.lock|入力をロック|—|入力をロック|Lock entry|5d3c034|承認|承認|採用|
|templates.copy.aIInstructionsCopied|Code.gs a589c769297c193f|templates.copy.aIInstructionsCopied|AI向けの説明をコピーしました。|—|AI向けの説明をコピーしました。|AI instructions copied.|43462b8|承認|承認|採用|
|templates.copy.cSVWithHeadersCopied|Code.gs 65b54821a3471402|templates.copy.cSVWithHeadersCopied|見出し付きCSVをコピーしました。|—|見出し付きCSVをコピーしました。|CSV with headers copied.|43462b8|承認|承認|採用|
|templates.copy.enterUpTo500Rules|Code.gs f40bb83f41424aa6|templates.copy.enterUpTo500Rules|ルールは500行以内で入力してください。|—|ルールは500行以内で入力してください。|Enter up to 500 rules.|5d3c034|承認|承認|採用|
|templates.copy.reviewTheImportBeforeAppending|Code.gs 03123884a9e7e2a7|templates.copy.reviewTheImportBeforeAppending|取り込み内容を確認してから追加してください。|—|取り込み内容を確認してから追加してください。|Review the import before appending.|43462b8|承認|承認|採用|
|templates.copy.previewReady|Code.gs 8c863bade38b30e3|templates.copy.previewReady|試算しました。|—|試算しました。|Preview ready.|43462b8|承認|承認|採用|
|templates.copy.blank|Code.gs c74b56fb94713937|templates.copy.blank|（空欄）|—|（空欄）|(blank)|43462b8|承認|承認|採用|
|templates.copy.output|Code.gs 1c9a6b9fa1a096e9|templates.copy.output|出力|—|出力|Output |5d3c034|承認|承認|採用|
|templates.copy.noIssuesFound|Code.gs df41e83888c75932|templates.copy.noIssuesFound|。問題は見つかりませんでした。|—|。問題は見つかりませんでした。|. No issues found.|43462b8|承認|承認|採用|
|templates.copy.fixErrorsBeforeSavingWarningsDo|Code.gs de68a825daf136bb|templates.copy.fixErrorsBeforeSavingWarningsDo|。エラーは保存前に修正してください。警告は保存できます。|—|。エラーは保存前に修正してください。警告は保存できます。|. Fix errors before saving. Warnings do not block saving.|43462b8|承認|承認|採用|
|templates.copy.total|Code.gs 9d14a255f5adf0ca|templates.copy.total|件|—|件| total|43462b8|承認|承認|採用|
|templates.copy.partialCheck|Code.gs d00455f024eea931|templates.copy.partialCheck|一部のみ検査|—|一部のみ検査|Partial check|43462b8|承認|承認|採用|
|templates.copy.checkComplete|Code.gs c2d1cb25d307dba7|templates.copy.checkComplete|検査完了|—|検査完了|Check complete|43462b8|承認|承認|採用|
|templates.copy.blank2|Code.gs fd0cae37c68dd4e3|templates.copy.blank2|未入力|—|未入力|Blank|43462b8|承認|承認|採用|
|templates.copy.slot|Code.gs bb1b431a4cfaadfc|templates.copy.slot|枠|—|枠|Slot |43462b8|承認|承認|採用|
|templates.copy.example|Code.gs 2a84a7f6b70cc667|templates.copy.example| 例: |—| 例: | Example • |43462b8|承認|承認|採用|
|templates.copy.detail|Code.gs c08392d86f4cfbc0|templates.copy.detail|行）|—|行）|)|43462b8|承認|承認|採用|
|templates.copy.sheetRow|Code.gs ecb4ac7bad212470|templates.copy.sheetRow|（シート|—|（シート| (sheet row |43462b8|承認|承認|採用|
|templates.copy.checking|Code.gs 83e3242ecf934007|templates.copy.checking|検査しています…|—|検査しています…|Checking…|43462b8|承認|承認|採用|
|templates.copy.savedToTheSheet|Code.gs 9d4d59db8abd8db0|templates.copy.savedToTheSheet|シートに保存しました。|—|シートに保存しました。|Saved to the sheet.|43462b8|承認|承認|採用|
|templates.copy.saving|Code.gs 490eac4834e9a8ea|templates.copy.saving|保存しています…|—|保存しています…|Saving…|43462b8|承認|承認|採用|
|templates.copy.discardUnsavedChangesAndReloadFrom|Code.gs 3d540ace992a3129|templates.copy.discardUnsavedChangesAndReloadFrom|未保存の編集を破棄して、シートから読み直しますか？|—|未保存の編集を破棄して、シートから読み直しますか？|Discard unsaved changes and reload from the sheet?|43462b8|承認|承認|採用|
|templates.copy.limitTemplatesTo500Rules|Code.gs 47a13149704a38a7|templates.copy.limitTemplatesTo500Rules|ルールは500行以内です。|—|ルールは500行以内です。|Limit templates to 500 rules.|88bf523|承認|承認|採用|
|templates.copy.deleteThisTemplateTheChangeTakes|Code.gs 9d932128951b9cdf|templates.copy.deleteThisTemplateTheChangeTakes|このテンプレートを削除します。シートへの反映は保存時です。|—|このテンプレートを削除します。シートへの反映は保存時です。|Delete this template? The change takes effect when you save to the sheet.|43462b8|承認|承認|採用|
|templates.copy.copy|Code.gs 59fd65159f9e1af1|templates.copy.copy| のコピー|—| のコピー| copy|43462b8|承認|承認|採用|
|templates.copy.newTemplate|Code.gs f98568f03f009f46|templates.copy.newTemplate|新しいテンプレート|—|新しいテンプレート|New template|43462b8|承認|承認|採用|
|templates.copy.selectAndCopyTheDisplayedText|Code.gs 90b9b43b7155d172|templates.copy.selectAndCopyTheDisplayedText|表示された内容を選択してコピーしてください。|—|表示された内容を選択してコピーしてください。|Select and copy the displayed text.|43462b8|承認|承認|採用|
|templates.copy.couldntCopySelectAndCopyThe|Code.gs e9c345f56671b807|templates.copy.couldntCopySelectAndCopyThe|コピーできませんでした。表示された内容を選択してコピーしてください。|—|コピーできませんでした。表示された内容を選択してコピーしてください。|Couldn’t copy. Select and copy the displayed text.|43462b8|承認|承認|採用|
|templates.copy.useTheRubricAboveAndSpecify|Code.gs 9c594d7f73755308|templates.copy.useTheRubricAboveAndSpecify|上記の依頼内容・採点基準に従い、必要な出力の条件範囲を明確にしてください。制限なしの枠は境界値・負数・小数・未入力も考慮してください。重複させる場合は優先順位に注意してください。|—|上記の依頼内容・採点基準に従い、必要な出力の条件範囲を明確にしてください。制限なしの枠は境界値・負数・小数・未入力も考慮してください。重複させる場合は優先順位に注意してください。|Use the rubric above and specify clear ranges for each output. For unrestricted slots, consider boundaries, negative values, decimals and blanks. Respect priority where ranges overlap.|43462b8|承認|承認|採用|
|templates.copy.restrictionsAreAlreadySetInThe|Code.gs 233084f0d0189a15|templates.copy.restrictionsAreAlreadySetInThe|入力制限はこの画面で設定済みです。CSVには含めず8列を維持してください。未使用の枠は採点画面の列設定で指定します。制限なしの枠は有限一覧として網羅性を保証できません。|—|入力制限はこの画面で設定済みです。CSVには含めず8列を維持してください。未使用の枠は採点画面の列設定で指定します。制限なしの枠は有限一覧として網羅性を保証できません。|Restrictions are already set in the editor. Keep them out of the eight-column CSV. Unused slots are set in Grading. Full coverage cannot be guaranteed for unrestricted scores.|43462b8|承認|承認|採用|
|templates.copy.specifyForEachSlot|Code.gs 0d4c487e5c700069|templates.copy.specifyForEachSlot|枠ごとに指定してください。|—|枠ごとに指定してください。|Specify for each slot.|43462b8|承認|承認|採用|
|templates.copy.anyFiniteNumberIncludingZeroNegatives|Code.gs d929ddefa49cfbec|templates.copy.anyFiniteNumberIncludingZeroNegatives|制限なし（0・負数・小数を含む任意の有限数値）|—|制限なし（0・負数・小数を含む任意の有限数値）|Any finite number, including zero, negatives and decimals|43462b8|承認|承認|採用|
|templates.copy.allowedScores|Code.gs 3ad6fb87b5ddbfd8|templates.copy.allowedScores|点数の入力制限: |—|点数の入力制限: |Allowed scores — |43462b8|承認|承認|採用|
|templates.copy.usePlainTextWithoutTabsInsert|Code.gs 73705b40f1954262|templates.copy.usePlainTextWithoutTabsInsert|出力は普通の文章です。{firstSlot}〜{lastSlot} と {totalToken} で点数を差し込めます。合計は入力済みの枠の和です。出力セル内のタブは使わないでください。入力制限に違反した点数や数値でない入力がある場合は、現在の講評を保持してエラーを知らせます。条件不一致で空欄になる場合とは異なります。|firstSlot, lastSlot, totalToken|出力は普通の文章です。{firstSlot}〜{lastSlot} と {totalToken} で点数を差し込めます。合計は入力済みの枠の和です。出力セル内のタブは使わないでください。入力制限に違反した点数や数値でない入力がある場合は、現在の講評を保持してエラーを知らせます。条件不一致で空欄になる場合とは異なります。|Use plain text without tabs. Insert scores with {firstSlot} through {lastSlot} and {totalToken} for the sum of entered scores. Invalid scores trigger an error and keep existing comments. Unmatched outputs are blank.|43462b8|承認|承認|採用|
|templates.copy.aMissingScoreFailsNumericConditions|Code.gs 88e9caf84aa8ca1d|templates.copy.aMissingScoreFailsNumericConditions|点数が未入力の場合、数値条件には一致しません。条件なしの枠は未入力でも構いません。枠同士の加算やORは書けません。必要なら複数行に分けてください。|—|点数が未入力の場合、数値条件には一致しません。条件なしの枠は未入力でも構いません。枠同士の加算やORは書けません。必要なら複数行に分けてください。|A missing score fails numeric conditions but satisfies blank conditions. Do not combine slots with addition or OR. Use separate rows.|43462b8|承認|承認|採用|
|templates.copy.readRowsFromTheTopFor|Code.gs c661fd6969ab4f52|templates.copy.readRowsFromTheTopFor|複数行は上から評価し、出力1〜3それぞれで最初に一致した空欄でない出力を採用します。出力空欄はその出力を指定せず、次の行に進みます。0は空欄ではありません。全条件が空欄の行は常に一致します。一致しない出力は空欄にします。共通の予備文言が必要な場合は、最後に全条件が空欄の行を置いてください。|—|複数行は上から評価し、出力1〜3それぞれで最初に一致した空欄でない出力を採用します。出力空欄はその出力を指定せず、次の行に進みます。0は空欄ではありません。全条件が空欄の行は常に一致します。一致しない出力は空欄にします。共通の予備文言が必要な場合は、最後に全条件が空欄の行を置いてください。|Read rows from the top. For each output, take the first nonblank matching text. A blank output skips to the next row. Zero is a value. A row with no conditions always matches. Leave unmatched outputs blank. Put any fallback text in a final row without conditions.|43462b8|承認|承認|採用|
|templates.copy.aConditionIsBlankAnyScore|Code.gs d96f2a10cd8823d6|templates.copy.aConditionIsBlankAnyScore|条件セルは空欄（条件なし）、数値（その値と一致）、&gt;1、&gt;=2、&lt;3、&lt;=2 のいずれかです。=&lt; と =&gt; は &lt;= と &gt;= に読み替えます。同じ行の条件はすべて満たす必要があります。|—|条件セルは空欄（条件なし）、数値（その値と一致）、&gt;1、&gt;=2、&lt;3、&lt;=2 のいずれかです。=&lt; と =&gt; は &lt;= と &gt;= に読み替えます。同じ行の条件はすべて満たす必要があります。|A condition is blank (any score), a number (exact match), &gt;1, &gt;=2, &lt;3 or &lt;=2. Treat =&lt; and =&gt; as &lt;= and &gt;=. All conditions on a row must match.|43462b8|承認|承認|採用|
|templates.copy.includeAllEightColumnsInEvery|Code.gs 12c7b1d88c1d6558|templates.copy.includeAllEightColumnsInEvery|<br>空欄の列も省略せず、各行を必ず8列にしてください。カンマ・改行・引用符を含むセルは半角の二重引用符で囲み、文中の二重引用符は二重にしてください。|—|<br>空欄の列も省略せず、各行を必ず8列にしてください。カンマ・改行・引用符を含むセルは半角の二重引用符で囲み、文中の二重引用符は二重にしてください。|<br>Include all eight columns in every row, even blank cells. Double-quote cells containing commas, line breaks or quotes. Double any quotes inside a quoted cell.|43462b8|承認|承認|採用|
|templates.copy.tableFormatReturnOnlyEightColumn|Code.gs fbd6c2d47da85267|templates.copy.tableFormatReturnOnlyEightColumn|【表の記述ルール】<br>カンマ区切り8列のCSVだけを出力してください。説明文やコードブロックは不要です。最初の行は必ず次の見出しにしてください。<br>|—|【表の記述ルール】<br>カンマ区切り8列のCSVだけを出力してください。説明文やコードブロックは不要です。最初の行は必ず次の見出しにしてください。<br>|Table format<br>Return only eight-column CSV. Omit explanations and code fences. Start with the following headers.<br>|43462b8|承認|承認|採用|
|templates.copy.slotsAndOutputsSlot1Criterion|Code.gs 57da6bf43afa2943|templates.copy.slotsAndOutputsSlot1Criterion|【枠と出力の指定】<br>枠1で評価する内容：「　　　」<br>枠2で評価する内容：「　　　」<br>枠3で評価する内容：「　　　」<br>枠4で評価する内容：「　　　」<br>枠5で評価する内容：「　　　」<br>出力1に入れる内容：「　　　」<br>出力2に入れる内容：「　　　」<br>出力3に入れる内容：「　　　」<br>未使用の枠・出力：「　　　」<br>点数の組合せに応じた個別条件・例外：「　　　」|—|【枠と出力の指定】<br>枠1で評価する内容：「　　　」<br>枠2で評価する内容：「　　　」<br>枠3で評価する内容：「　　　」<br>枠4で評価する内容：「　　　」<br>枠5で評価する内容：「　　　」<br>出力1に入れる内容：「　　　」<br>出力2に入れる内容：「　　　」<br>出力3に入れる内容：「　　　」<br>未使用の枠・出力：「　　　」<br>点数の組合せに応じた個別条件・例外：「　　　」|Slots and outputs<br>Slot 1 criterion [   ]<br>Slot 2 criterion [   ]<br>Slot 3 criterion [   ]<br>Slot 4 criterion [   ]<br>Slot 5 criterion [   ]<br>Output 1 content [   ]<br>Output 2 content [   ]<br>Output 3 content [   ]<br>Unused slots and outputs [   ]<br>Exceptions for specific combinations [   ]|43462b8|承認|承認|採用|
|templates.copy.requestFillInTheBlanksAnd|Code.gs fbf7b2fed26bd5a4|templates.copy.requestFillInTheBlanksAnd|【依頼内容】<br>以下の「　　　」に内容を記入して依頼します。不要な欄は削除してください。<br>・採点・フィードバックの目的：「　　　」<br>・評価対象者（学年・習熟度など）：「　　　」<br>・評価する課題・提出物の内容：「　　　」<br>・授業や課題の条件・前提：「　　　」<br>・採点基準（各点数の意味・重視する点）：「　　　」<br>・文言を読む相手：「　　　」<br>・文言の口調・長さ・配慮事項：「　　　」|—|【依頼内容】<br>以下の「　　　」に内容を記入して依頼します。不要な欄は削除してください。<br>・採点・フィードバックの目的：「　　　」<br>・評価対象者（学年・習熟度など）：「　　　」<br>・評価する課題・提出物の内容：「　　　」<br>・授業や課題の条件・前提：「　　　」<br>・採点基準（各点数の意味・重視する点）：「　　　」<br>・文言を読む相手：「　　　」<br>・文言の口調・長さ・配慮事項：「　　　」|Request<br>Fill in the blanks and remove unused lines.<br>Grading and feedback goal [   ]<br>Learners, grade and proficiency [   ]<br>Assignment and submissions [   ]<br>Context and constraints [   ]<br>Rubric, score meanings and priorities [   ]<br>Who will read the feedback [   ]<br>Tone, length and sensitivities [   ]|43462b8|承認|承認|採用|
|templates.copy.createRulesForAGradingTemplate|Code.gs fee67441dd640aec|templates.copy.createRulesForAGradingTemplate|採点テンプレのルールを作成してください。|—|採点テンプレのルールを作成してください。|Create rules for a grading template.|43462b8|承認|承認|採用|
|templates.copy.couldntDecodeTheFileSwitchBetween|Code.gs 1ec9d5ec983bf10c|templates.copy.couldntDecodeTheFileSwitchBetween|文字コードを読み取れません。UTF-8 / Shift_JISを切り替えてください。|—|文字コードを読み取れません。UTF-8 / Shift_JISを切り替えてください。|Couldn’t decode the file. Switch between UTF-8 and Shift_JIS.|43462b8|承認|承認|採用|
|templates.copy.chooseACSVFileUpTo|Code.gs 6100547693f2fb3e|templates.copy.chooseACSVFileUpTo|CSVファイルは5MB以内で指定してください。|—|CSVファイルは5MB以内で指定してください。|Choose a CSV file up to 5 MB.|43462b8|承認|承認|採用|
|templates.copy.enterDataBelowTheHeaders|Code.gs b4cf6f70d192ad7f|templates.copy.enterDataBelowTheHeaders|見出しの下にデータ行を入力してください。|—|見出しの下にデータ行を入力してください。|Enter data below the headers.|43462b8|承認|承認|採用|
|templates.copy.couldntIdentifyTheDelimiterQuoteText|Code.gs 07f32b59aa73b608|templates.copy.couldntIdentifyTheDelimiterQuoteText|区切り文字を判別できません。CSVの文言を引用符で囲んでください。|—|区切り文字を判別できません。CSVの文言を引用符で囲んでください。|Couldn’t identify the delimiter. Quote text in the CSV.|43462b8|承認|承認|採用|
|templates.copy.spreadsheetTabSeparated|Code.gs e62b5362fb3d3118|templates.copy.spreadsheetTabSeparated|スプシのコピー（タブ区切り）|—|スプシのコピー（タブ区切り）|Spreadsheet (tab-separated)|43462b8|承認|承認|採用|
|templates.copy.missingClosingQuote|Code.gs a8bfcf1a2b01664f|templates.copy.missingClosingQuote|{line}行目: 引用符が閉じていません。|line|{line}行目: 引用符が閉じていません。|Line {line}: missing closing quote.|5d3c034|承認|承認|採用|
|templates.copy.unexpectedCharactersAfterAClosingQuote|Code.gs 72818a43f0b77965|templates.copy.unexpectedCharactersAfterAClosingQuote|{line}行目: 引用符の後に余分な文字があります。|line|{line}行目: 引用符の後に余分な文字があります。|Line {line}: unexpected characters after a closing quote.|5d3c034|承認|承認|採用|
|templates.copy.hasInvalidQuotesQuoteTheWhole|Code.gs 88834a9934d29c51|templates.copy.hasInvalidQuotesQuoteTheWhole|{line}行目の引用符が不正です。セル全体を引用符で囲み、文中の引用符は二重にしてください。|line|{line}行目の引用符が不正です。セル全体を引用符で囲み、文中の引用符は二重にしてください。|Line {line}: invalid quotes. Quote the whole cell and double any quotes inside it.|5d3c034|承認|承認|採用|
|templates.copy.containsHeadersPlaceThemAtThe|Code.gs 5d7cdc9f720df523|templates.copy.containsHeadersPlaceThemAtThe|{line}行目に見出しがあります。見出しは先頭だけに置いてください。|line|{line}行目に見出しがあります。見出しは先頭だけに置いてください。|Line {line} contains headers. Place them at the top only.|5d3c034|承認|承認|採用|
|templates.copy.selectNewToCreateATemplate|Code.gs d89b79d81e9f9c42|templates.copy.selectNewToCreateATemplate|「新規」からテンプレートを作れます。|—|「新規」からテンプレートを作れます。|Select New to create a template.|43462b8|承認|承認|採用|
|templates.copy.loadedFromTheSheet|Code.gs 37aaad35edc70249|templates.copy.loadedFromTheSheet|シートの内容を読み込みました。|—|シートの内容を読み込みました。|Loaded from the sheet.|43462b8|承認|承認|採用|
|templates.copy.delete|Code.gs dccdab27ec493c2d|templates.copy.delete|削除|—|削除|Delete|88bf523|承認|承認|採用|
|templates.copy.rule|Code.gs c9f92883d43cf16f|templates.copy.rule|ルール|—|ルール|Rule |5d3c034|承認|承認|採用|
|templates.copy.down|Code.gs 3362eb5f0421d456|templates.copy.down|下|—|下|Down|88bf523|承認|承認|採用|
|templates.copy.up|Code.gs 560e4ef1293de7fe|templates.copy.up|上|—|上|Up|88bf523|承認|承認|採用|
|templates.copy.noOutput|Code.gs f971540005967554|templates.copy.noOutput|出力なし|—|出力なし|No output|43462b8|承認|承認|採用|
|templates.copy.noCondition|Code.gs 7cf3c5d50a3dc091|templates.copy.noCondition|条件なし|—|条件なし|No condition|43462b8|承認|承認|採用|
|templates.copy.testScoreForSlot|Code.gs aeb2168f1e89430a|templates.copy.testScoreForSlot|試す点数 枠|—|試す点数 枠|Test score for slot |43462b8|承認|承認|採用|
|templates.copy.allowedValues|Code.gs fb4ace28885bdf17|templates.copy.allowedValues|で使える点数|—|で使える点数| allowed values|43462b8|承認|承認|採用|
|templates.copy.example123|Code.gs 35c41b05e49b5f84|templates.copy.example123|例: 1,2,3|—|例: 1,2,3|Example 1,2,3|43462b8|承認|承認|採用|
|templates.copy.fromList|Code.gs 3a196ce4f9cc52bb|templates.copy.fromList|一覧から|—|一覧から|From list|43462b8|承認|承認|採用|
|templates.copy.anyNumber|Code.gs 566787bb79195598|templates.copy.anyNumber|制限なし|—|制限なし|Any number|43462b8|承認|承認|採用|
|templates.copy.allowedScores2|Code.gs b1f3ebe521ef4094|templates.copy.allowedScores2|の入力制限|—|の入力制限| allowed scores|43462b8|承認|承認|採用|
|templates.copy.slot2|Code.gs 2cf8ccc65c8fa18c|templates.copy.slot2| 枠|—| 枠| Slot |43462b8|承認|承認|採用|
|templates.copy.removeDuplicateScores|Code.gs ed3676887b2a8979|templates.copy.removeDuplicateScores|同じ点数が重複しています。|—|同じ点数が重複しています。|Remove duplicate scores.|43462b8|承認|承認|採用|
|templates.copy.enterFiniteNumbers|Code.gs 99454a336557ba1b|templates.copy.enterFiniteNumbers|点数は有限の数値で指定してください。|—|点数は有限の数値で指定してください。|Enter finite numbers.|43462b8|承認|承認|採用|
|templates.copy.specify1To20Scores|Code.gs 31048fec4671ade6|templates.copy.specify1To20Scores|点数を1〜20種類指定してください。|—|点数を1〜20種類指定してください。|Specify 1 to 20 scores.|43462b8|承認|承認|採用|
|templates.copy.cellsPastedUnsaved|Code.gs 1d4612d3ed9547e7|templates.copy.cellsPastedUnsaved|列を貼り付けました（未保存）。|—|列を貼り付けました（未保存）。| cells pasted. Unsaved.|43462b8|承認|承認|採用|
|templates.copy.detail3|Code.gs 70e6e9e8af55d938|templates.copy.detail3|行×|—|行×| × |5d3c034|承認|承認|採用|
|templates.copy.thePastedCellsExceed8Columns|Code.gs be84303bd6d249f4|templates.copy.thePastedCellsExceed8Columns|貼り付けが8列の右端を超えます。|—|貼り付けが8列の右端を超えます。|The pasted cells exceed 8 columns.|5d3c034|承認|承認|採用|
|templates.copy.useANumber123|Code.gs 5af3780ff92a767c|templates.copy.useANumber123|条件は数値、&gt;1、&gt;=2、&lt;3、&lt;=2 の形式で入力してください。|—|条件は数値、&gt;1、&gt;=2、&lt;3、&lt;=2 の形式で入力してください。|Use a number, &gt;1, &gt;=2, &lt;3 or &lt;=2.|43462b8|承認|承認|採用|
|templates.copy.limitEachOutputTo10000|Code.gs 3aadaf0ce9177990|templates.copy.limitEachOutputTo10000|出力は10000文字以内で入力してください。|—|出力は10000文字以内で入力してください。|Limit each output to 10,000 characters.|43462b8|承認|承認|採用|
|templates.copy.copyARectangleWithTheSame|Code.gs 18fa545626af4051|templates.copy.copyARectangleWithTheSame|貼り付けの列数が揃っていません。矩形でコピーしてください。|—|貼り付けの列数が揃っていません。矩形でコピーしてください。|Copy a rectangle with the same number of columns in each row.|43462b8|承認|承認|採用|
|templates.copy.pasteUpTo8Columns|Code.gs 9c1ae214d03ce4e0|templates.copy.pasteUpTo8Columns|貼り付けは最大8列です。|—|貼り付けは最大8列です。|Paste up to 8 columns.|43462b8|承認|承認|採用|
|templates.copy.missingClosingQuoteInPastedText|Code.gs 68ccfba9a98268b4|templates.copy.missingClosingQuoteInPastedText|貼り付けの引用符が閉じていません。|—|貼り付けの引用符が閉じていません。|Missing closing quote in pasted text.|43462b8|承認|承認|採用|
|templates.copy.unexpectedCharactersAfterAClosingQuote2|Code.gs dd40324cf38904e5|templates.copy.unexpectedCharactersAfterAClosingQuote2|引用符の後に余分な文字があります。|—|引用符の後に余分な文字があります。|Unexpected characters after a closing quote.|43462b8|承認|承認|採用|
|templates.copy.pasteUpTo5MB|Code.gs f8cabdaea6da658a|templates.copy.pasteUpTo5MB|貼り付けは5MB以内にしてください。|—|貼り付けは5MB以内にしてください。|Paste up to 5 MB.|43462b8|承認|承認|採用|
|templates.copy.selected|Code.gs 6d27169c3739750f|templates.copy.selected|列を選択）|—|列を選択）| selected)|5d3c034|承認|承認|採用|
|templates.copy.unsavedChanges|Code.gs e78cc8e3b3e7decb|templates.copy.unsavedChanges|未保存の変更があります。|—|未保存の変更があります。|Unsaved changes.|43462b8|承認|承認|採用|
|templates.copy.output3|Code.gs 299c5a223b9cedc3|templates.copy.output3|出力3|—|出力3|Output 3|43462b8|承認|承認|採用|
|templates.copy.output2|Code.gs 2ad5c506fc667ff5|templates.copy.output2|出力2|—|出力2|Output 2|43462b8|承認|承認|採用|
|templates.copy.output1|Code.gs 130fe1aae3d5a702|templates.copy.output1|出力1|—|出力1|Output 1|43462b8|承認|承認|採用|
|templates.copy.slot5|Code.gs a96014b663914ff1|templates.copy.slot5|枠5|—|枠5|Slot 5|43462b8|承認|承認|採用|
|templates.copy.slot4|Code.gs e85c7e81ea9230f3|templates.copy.slot4|枠4|—|枠4|Slot 4|43462b8|承認|承認|採用|
|templates.copy.slot3|Code.gs 28fb3136acecef9a|templates.copy.slot3|枠3|—|枠3|Slot 3|43462b8|承認|承認|採用|
|templates.copy.slot22|Code.gs 29864f7a3b44df3a|templates.copy.slot22|枠2|—|枠2|Slot 2|43462b8|承認|承認|採用|
|templates.copy.slot1|Code.gs 55afbac9e8c60a85|templates.copy.slot1|枠1|—|枠1|Slot 1|43462b8|承認|承認|採用|
|templates.copy.allCurrentEdits|Code.gs a04758f1e927e682|templates.copy.allCurrentEdits|編集中の全内容|—|編集中の全内容|All current edits|88bf523|承認|承認|採用|
|templates.copy.showBackupJSON|Code.gs 6111a19bda3280c4|templates.copy.showBackupJSON|退避用JSONを表示|—|退避用JSONを表示|Show backup JSON|88bf523|承認|承認|採用|
|templates.copy.backUpAllCurrentEdits|Code.gs 38ffc73edff8c228|templates.copy.backUpAllCurrentEdits|編集中の全内容を退避|—|編集中の全内容を退避|Back up all current edits|88bf523|承認|承認|採用|
|templates.copy.aRowWithNoConditionsAlways|Code.gs 3ab4b7b8d056f358|templates.copy.aRowWithNoConditionsAlways|全条件が空欄の行は常に一致します。出力別に上から最初の空欄でない文言を使い、一致しない出力は空欄にします。制限なしの枠がある場合、検査は条件の重なりなどに限られ、すべての点数の網羅性は保証しません。|—|全条件が空欄の行は常に一致します。出力別に上から最初の空欄でない文言を使い、一致しない出力は空欄にします。制限なしの枠がある場合、検査は条件の重なりなどに限られ、すべての点数の網羅性は保証しません。|A row with no conditions always matches. Each output uses the first matching nonblank text, or stays blank. When scores are unrestricted, checks can identify issues such as overlaps but cannot guarantee full coverage.|88bf523|承認|承認|採用|
|templates.copy.templateNameSlots15Outputs|Code.gs abcf7479ad7da0a3|templates.copy.templateNameSlots15Outputs|Grading templates はテンプレート名（Template name）、条件（Slot 1〜5）、出力（Output 1〜3）、表示（Show output 1〜3）、使用（Enabled）の計13列です。表示と使用は 1 がはい、0 がいいえ、空欄ははい。表示を外しても文言の生成・保存は続けます。入力制限はシートの列には置かず、この画面で設定し、テンプレJSONに含めて持ち出せます。|—|Grading templates はテンプレート名（Template name）、条件（Slot 1〜5）、出力（Output 1〜3）、表示（Show output 1〜3）、使用（Enabled）の計13列です。表示と使用は 1 がはい、0 がいいえ、空欄ははい。表示を外しても文言の生成・保存は続けます。入力制限はシートの列には置かず、この画面で設定し、テンプレJSONに含めて持ち出せます。|Grading templates has 13 columns. They are Template name, Slot 1–5, Output 1–3, Show output 1–3 and Enabled. For flags, 1 or blank means yes and 0 means no. Hidden outputs are still generated and saved. Set score restrictions here. They are included in template JSON, outside the sheet columns.|fb3df19|承認|承認|採用|
|templates.copy.13SheetColumns|Code.gs ff039d3556f0ed70|templates.copy.13SheetColumns|シートの13列|—|シートの13列|13 sheet columns|88bf523|承認|承認|採用|
|templates.copy.copyTheInstructionsCompleteTheBlanks|Code.gs 3158bdd55bd41e03|templates.copy.copyTheInstructionsCompleteTheBlanks|説明をコピーし、「依頼内容」「枠と出力の指定」の「　　　」を埋めてAIに渡してください。|—|説明をコピーし、「依頼内容」「枠と出力の指定」の「　　　」を埋めてAIに渡してください。|Copy the instructions, complete the blanks under Request and Slots and outputs, then send the prompt to your AI tool.|88bf523|承認|承認|採用|
|templates.copy.instructionsForAI|Code.gs 134c0213caed557b|templates.copy.instructionsForAI|AI向けの記述ルール|—|AI向けの記述ルール|Instructions for AI|88bf523|承認|承認|採用|
|templates.copy.copyInstructions|Code.gs a8ecb773f9525f2b|templates.copy.copyInstructions|説明をコピー|—|説明をコピー|Copy instructions|88bf523|承認|承認|採用|
|templates.copy.try|Code.gs 1cb26737efb086b7|templates.copy.try|試す|—|試す|Try|43462b8|承認|承認|採用|
|templates.copy.previewTheCurrentTemplateWithSample|Code.gs 62b3a5508d56735c|templates.copy.previewTheCurrentTemplateWithSample|現在編集中のテンプレートに点数を入れて出力を確認します。シートへの保存や生徒への送信は行いません。|—|現在編集中のテンプレートに点数を入れて出力を確認します。シートへの保存や生徒への送信は行いません。|Preview the current template with sample scores. This does not save to the sheet or post to students.|43462b8|承認|承認|採用|
|templates.copy.tryScores|Code.gs 42b6fbdbe7c73328|templates.copy.tryScores|文言の試算|—|文言の試算|Try scores|43462b8|承認|承認|採用|
|templates.copy.aboutTestingOutput|Code.gs bc07a972c785c4aa|templates.copy.aboutTestingOutput|文言の試算の説明|—|文言の試算の説明|About testing output|43462b8|承認|承認|採用|
|templates.copy.tryScores2|Code.gs 49feb0c560397bcb|templates.copy.tryScores2|点数を入れて試す|—|点数を入れて試す|Try scores|43462b8|承認|承認|採用|
|templates.copy.appendRows|Code.gs b40b48664aff418f|templates.copy.appendRows|末尾に追加|—|末尾に追加|Append rows|43462b8|承認|承認|採用|
|templates.copy.reviewImport|Code.gs 9af2eddc041b7923|templates.copy.reviewImport|取り込み内容を確認|—|取り込み内容を確認|Review import|43462b8|承認|承認|採用|
|templates.copy.cSVWithSlots15And|Code.gs 20e8715a118d9593|templates.copy.cSVWithSlots15And|枠1〜5・出力1〜3のCSV|—|枠1〜5・出力1〜3のCSV|CSV with slots 1–5 and outputs 1–3|43462b8|承認|承認|採用|
|templates.copy.shiftJISExcel|Code.gs 2a6274c011dff9de|templates.copy.shiftJISExcel|Shift_JIS（Excelなど）|—|Shift_JIS（Excelなど）|Shift_JIS (Excel)|43462b8|承認|承認|採用|
|templates.copy.encoding|Code.gs 8b81a8ff741d869c|templates.copy.encoding|文字コード|—|文字コード|Encoding|43462b8|承認|承認|採用|
|templates.copy.cSVFile|Code.gs 2c33f01438e77e5c|templates.copy.cSVFile|CSVファイル|—|CSVファイル|CSV file|43462b8|承認|承認|採用|
|templates.copy.pasteEightColumnsBelowTheHeader|Code.gs eb9741d3c4157da9|templates.copy.pasteEightColumnsBelowTheHeader|1行目は列名のガイドです。見出しは取り込みません。その下に8列のデータを貼り付けてください。見出し付きCSVへの置き換えや、スプシからのコピーにも対応します。 確認して末尾に追加した後、シートに保存してください。|—|1行目は列名のガイドです。見出しは取り込みません。その下に8列のデータを貼り付けてください。見出し付きCSVへの置き換えや、スプシからのコピーにも対応します。 確認して末尾に追加した後、シートに保存してください。|Paste eight columns below the header guide. You can also replace it with a CSV including headers or paste from a spreadsheet. Headers are skipped. Review, append and save to the sheet.|43462b8|承認|承認|採用|
|templates.copy.importCSV|Code.gs 6291002e3c04e689|templates.copy.importCSV|CSVの取り込み|—|CSVの取り込み|Import CSV|43462b8|承認|承認|採用|
|templates.copy.aboutCSVImport|Code.gs 181c866b884190ec|templates.copy.aboutCSVImport|CSVの取り込みの説明|—|CSVの取り込みの説明|About CSV import|43462b8|承認|承認|採用|
|templates.copy.pasteOrLoadCSV|Code.gs b5cd2e713eab8ee7|templates.copy.pasteOrLoadCSV|CSVの貼り付け・読み込み|—|CSVの貼り付け・読み込み|Paste or load CSV|43462b8|承認|承認|採用|
|templates.copy.checkRules|Code.gs 13b87a9c6cfff273|templates.copy.checkRules|ルールを検査|—|ルールを検査|Check rules|43462b8|承認|承認|採用|
|templates.copy.importCSV2|Code.gs 43ddb3f78f75e234|templates.copy.importCSV2|CSVを取り込む|—|CSVを取り込む|Import CSV|43462b8|承認|承認|採用|
|templates.copy.copyTable|Code.gs ba8855bc37cb180e|templates.copy.copyTable|表をコピー|—|表をコピー|Copy table|43462b8|承認|承認|採用|
|templates.copy.addRow|Code.gs c18128eedf01b147|templates.copy.addRow|行を追加|—|行を追加|Add row|43462b8|承認|承認|採用|
|templates.copy.rowActions|Code.gs 9da0bc6b8f6c58b8|templates.copy.rowActions|行の操作|—|行の操作|Row actions|43462b8|承認|承認|採用|
|templates.copy.onlyCheckedRulesAreEvaluated|Code.gs 9748091c90066f14|templates.copy.onlyCheckedRulesAreEvaluated|チェックした行を採点に使います。外すとその行を評価しません。|—|チェックした行を採点に使います。外すとその行を評価しません。|Only checked rules are evaluated.|43462b8|承認|承認|採用|
|templates.copy.enableRules|Code.gs 06aa317cf7a23d21|templates.copy.enableRules|ルールを使用|—|ルールを使用|Enable rules|43462b8|承認|承認|採用|
|templates.copy.aboutEnablingRules|Code.gs fba0f1d20b63c693|templates.copy.aboutEnablingRules|ルールを使用の説明|—|ルールを使用の説明|About enabling rules|43462b8|承認|承認|採用|
|templates.copy.use|Code.gs 68550820c0ef170c|templates.copy.use|使用|—|使用|Use|43462b8|承認|承認|採用|
|templates.copy.show3|Code.gs 7ff2dff51729d2af|templates.copy.show3|表示3|—|表示3|Show 3|43462b8|承認|承認|採用|
|templates.copy.show2|Code.gs 0cf6cd9cd8e20938|templates.copy.show2|表示2|—|表示2|Show 2|43462b8|承認|承認|採用|
|templates.copy.chooseWhichConditionsAppearInGrading|Code.gs 9b875959b88abfcd|templates.copy.chooseWhichConditionsAppearInGrading|出力1〜3それぞれの条件を採点画面に表示するか指定します。チェックを外しても文言の生成・保存は続けます。|—|出力1〜3それぞれの条件を採点画面に表示するか指定します。チェックを外しても文言の生成・保存は続けます。|Choose which conditions appear in Grading. Hidden outputs are still generated and saved.|43462b8|承認|承認|採用|
|templates.copy.showInRules|Code.gs aedd67c8167c27d0|templates.copy.showInRules|条件一覧への表示|—|条件一覧への表示|Show in rules|43462b8|承認|承認|採用|
|templates.copy.aboutShowingOutputs|Code.gs 389865269d89642d|templates.copy.aboutShowingOutputs|出力別表示の説明|—|出力別表示の説明|About showing outputs|43462b8|承認|承認|採用|
|templates.copy.show1|Code.gs 97fa33c38fb5822b|templates.copy.show1|表示1|—|表示1|Show 1|43462b8|承認|承認|採用|
|templates.copy.aBlankOutputSkipsToThe|Code.gs 5a3b1300787a5602|templates.copy.aBlankOutputSkipsToThe|条件に一致したときの文言です。空欄なら次の行を調べます。一致する文言がなければ空欄にします。{firstSlot}〜{lastSlot} と {totalToken} で点数を差し込めます。|firstSlot, lastSlot, totalToken|条件に一致したときの文言です。空欄なら次の行を調べます。一致する文言がなければ空欄にします。{firstSlot}〜{lastSlot} と {totalToken} で点数を差し込めます。|A blank output skips to the next matching row. If nothing matches, the output stays blank. Insert scores using {firstSlot} through {lastSlot} and {totalToken}.|43462b8|承認|承認|採用|
|templates.copy.outputText|Code.gs d155d7e94e560624|templates.copy.outputText|出力の文言|—|出力の文言|Output text|43462b8|承認|承認|採用|
|templates.copy.aboutOutputText|Code.gs 46bf703fce1d2306|templates.copy.aboutOutputText|出力の文言の説明|—|出力の文言の説明|About output text|43462b8|承認|承認|採用|
|templates.copy.enterANumber123|Code.gs d988305fe9fc98eb|templates.copy.enterANumber123|数値、&gt;1、&gt;=2、&lt;3、&lt;=2 を指定できます。空欄は条件なし。同じ行の条件はすべて満たす必要があります。点数未入力と0は区別します。|—|数値、&gt;1、&gt;=2、&lt;3、&lt;=2 を指定できます。空欄は条件なし。同じ行の条件はすべて満たす必要があります。点数未入力と0は区別します。|Enter a number, &gt;1, &gt;=2, &lt;3 or &lt;=2. Blank means no condition. All conditions in a row must match. A missing score differs from zero.|43462b8|承認|承認|採用|
|templates.copy.slotConditions|Code.gs c8f6b3c35e3e61aa|templates.copy.slotConditions|枠の条件|—|枠の条件|Slot conditions|43462b8|承認|承認|採用|
|templates.copy.aboutConditions|Code.gs d7132de4c7c05bfa|templates.copy.aboutConditions|枠の条件の説明|—|枠の条件の説明|About conditions|43462b8|承認|承認|採用|
|templates.copy.forEachOutputUseTheFirst|Code.gs 4b357a2495d137bf|templates.copy.forEachOutputUseTheFirst|上の行から評価し、出力1〜3それぞれで最初に一致する空欄でない文言を使います。行の「上」「下」で優先順位を変えられます。|—|上の行から評価し、出力1〜3それぞれで最初に一致する空欄でない文言を使います。行の「上」「下」で優先順位を変えられます。|For each output, use the first matching nonblank text from the top. Move rows up or down to change priority.|43462b8|承認|承認|採用|
|templates.copy.rulePriority|Code.gs a4bef7d1e64f0c77|templates.copy.rulePriority|条件の優先順|—|条件の優先順|Rule priority|43462b8|承認|承認|採用|
|templates.copy.aboutRulePriority|Code.gs 81ed6436750dd1e7|templates.copy.aboutRulePriority|条件の優先順の説明|—|条件の優先順の説明|About rule priority|43462b8|承認|承認|採用|
|templates.copy.order|Code.gs ed5088ab9fb3bf3a|templates.copy.order|順番|—|順番|Order|43462b8|承認|承認|採用|
|templates.copy.gradingConditionsAndOutputs|Code.gs ba4f9fcc7db59e77|templates.copy.gradingConditionsAndOutputs|採点ルールの条件と出力|—|採点ルールの条件と出力|Grading conditions and outputs|43462b8|承認|承認|採用|
|templates.copy.useArrowsOrTabToMove|Code.gs 565314764b4a189d|templates.copy.useArrowsOrTabToMove|矢印・Tabで移動、文字入力で置き換えます。Enter・F2・ダブルクリックで編集し、編集中は改行も入力できます。Escは編集取消、Tabは確定して移動。Shift＋矢印で範囲選択し、コピー・貼り付け・Deleteで消去できます。元に戻すはCtrl／⌘＋Z、やり直しはCtrl／⌘＋Shift＋Zです。|—|矢印・Tabで移動、文字入力で置き換えます。Enter・F2・ダブルクリックで編集し、編集中は改行も入力できます。Escは編集取消、Tabは確定して移動。Shift＋矢印で範囲選択し、コピー・貼り付け・Deleteで消去できます。元に戻すはCtrl／⌘＋Z、やり直しはCtrl／⌘＋Shift＋Zです。|Use arrows or Tab to move. Type to replace a cell. Enter, F2 or double-click to edit, including line breaks. Esc cancels. Tab commits and moves. Shift + arrows selects a range to copy, paste or clear with Delete. Ctrl/⌘ + Z undoes, Ctrl/⌘ + Shift + Z redoes.|88bf523|承認|承認|採用|
|templates.copy.editTheTable|Code.gs 31924c9380569ccf|templates.copy.editTheTable|表の操作|—|表の操作|Edit the table|88bf523|承認|承認|採用|
|templates.copy.aboutEditingTheTable|Code.gs 290fef904d2b28da|templates.copy.aboutEditingTheTable|表の操作の説明|—|表の操作の説明|About editing the table|88bf523|承認|承認|採用|
|templates.copy.clearSelection|Code.gs dc0b0343bb765a00|templates.copy.clearSelection|選択範囲を消去|—|選択範囲を消去|Clear selection|88bf523|承認|承認|採用|
|templates.copy.redo|Code.gs 58b3f1f952582c45|templates.copy.redo|やり直し|—|やり直し|Redo|88bf523|承認|承認|採用|
|templates.copy.undo|Code.gs 35cf7ee9219c2e18|templates.copy.undo|元に戻す|—|元に戻す|Undo|88bf523|承認|承認|採用|
|templates.copy.byDefaultAnyNumberIsAllowed|Code.gs d0ebc794e326db78|templates.copy.byDefaultAnyNumberIsAllowed|初期値は制限なしで、0・負数・小数を含む数値を入力できます。「一覧から」を選ぶと 1,2,3 のように指定した点数だけを使います。未使用の枠は採点画面の列設定で指定します。制限はこの画面で設定し、テンプレJSONにも含まれます。|—|初期値は制限なしで、0・負数・小数を含む数値を入力できます。「一覧から」を選ぶと 1,2,3 のように指定した点数だけを使います。未使用の枠は採点画面の列設定で指定します。制限はこの画面で設定し、テンプレJSONにも含まれます。|By default, any number is allowed, including zero, negative numbers and decimals. Choose From list to restrict scores, for example to 1,2,3. Set unused slots in Grading. These restrictions are included in template JSON.|43462b8|承認|承認|採用|
|templates.copy.allowedScores3|Code.gs af79a87596a004c8|templates.copy.allowedScores3|点数の入力制限|—|点数の入力制限|Allowed scores|43462b8|承認|承認|採用|
|templates.copy.aboutAllowedScores|Code.gs e02fdad1c551465a|templates.copy.aboutAllowedScores|入力制限の説明|—|入力制限の説明|About allowed scores|43462b8|承認|承認|採用|
|templates.copy.name|Code.gs f058cb4ca25efbc7|templates.copy.name|名前|—|名前|Name|88bf523|承認|承認|採用|
|templates.copy.createOrDuplicateATemplateEdit|Code.gs 995ac9d0eedf5428|templates.copy.createOrDuplicateATemplateEdit|新規作成または複製して編集し、「シートに保存」で反映します。選択を変えても編集中の内容は保持します。再読込すると未保存の内容を破棄します。|—|新規作成または複製して編集し、「シートに保存」で反映します。選択を変えても編集中の内容は保持します。再読込すると未保存の内容を破棄します。|Create or duplicate a template, edit it and select Save to sheet. Switching templates keeps edits. Reloading discards unsaved changes.|88bf523|承認|承認|採用|
|templates.copy.editTemplates|Code.gs 120833b566a6770b|templates.copy.editTemplates|テンプレートの編集|—|テンプレートの編集|Edit templates|88bf523|承認|承認|採用|
|templates.copy.aboutEditingTemplates|Code.gs 90de333e4d7ba15a|templates.copy.aboutEditingTemplates|テンプレートの編集の説明|—|テンプレートの編集の説明|About editing templates|88bf523|承認|承認|採用|
|templates.copy.instructionsAndAIPrompt|Code.gs 121c2015bc20f859|templates.copy.instructionsAndAIPrompt|書き方とAI向け説明|—|書き方とAI向け説明|Instructions and AI prompt|88bf523|承認|承認|採用|
|scoring.copy.missingFromThisSheet|Code.gs 06c17f2b3fe3ed87|scoring.copy.missingFromThisSheet|（このシートに見つかりません）|—|（このシートに見つかりません）| (missing from this sheet)|43462b8|承認|承認|採用|
|scoring.copy.turnOffRepeatChecks|Code.gs 38fe3c8a4f9ad093|scoring.copy.turnOffRepeatChecks|重複判定を使わない|—|重複判定を使わない|Turn off repeat checks|43462b8|承認|承認|採用|
|scoring.copy.detectTheTemplatesClassDateColumn|Code.gs 55247f3822fc6a59|scoring.copy.detectTheTemplatesClassDateColumn|ひな形の「授業の日付を入力してください」を自動検出|—|ひな形の「授業の日付を入力してください」を自動検出|Detect the template’s class date column|43462b8|承認|承認|採用|
|scoring.copy.decisionSavedThisDidNotPost|Code.gs 305e0258239da95a|scoring.copy.decisionSavedThisDidNotPost|採用判断を保存しました。まだ投稿していません。|—|採用判断を保存しました。まだ投稿していません。|Decision saved. This did not post feedback.|43462b8|承認|承認|採用|
|scoring.copy.savingDecision|Code.gs 9cda579c142f23ba|scoring.copy.savingDecision|採用判断を保存中…|—|採用判断を保存中…|Saving decision…|43462b8|承認|承認|採用|
|scoring.copy.chooseWhichResponsesToUse|Code.gs de95c219a4fd22c9|scoring.copy.chooseWhichResponsesToUse|採用する回答を選択してください。|—|採用する回答を選択してください。|Choose which responses to use.|43462b8|承認|承認|採用|
|scoring.copy.alreadyPosted|Code.gs 63fbf71ad05679e2|scoring.copy.alreadyPosted|（返却済み）|—|（返却済み）| (already posted)|43462b8|承認|承認|採用|
|scoring.copy.thisResponseChangedReloadGrading|Code.gs 884afefd62c1a2c6|scoring.copy.thisResponseChangedReloadGrading|表示中の回答が変更されました。採点画面を読み直してください。|—|表示中の回答が変更されました。採点画面を読み直してください。|This response changed. Reload Grading.|43462b8|承認|承認|採用|
|scoring.copy.loadingResponses|Code.gs a029b5ed2489632a|scoring.copy.loadingResponses|比較する回答を取得中…|—|比較する回答を取得中…|Loading responses…|43462b8|承認|承認|採用|
|scoring.copy.feedback|Code.gs 8a39d9082b1509f6|scoring.copy.feedback| · 返却: |—| · 返却: | · Feedback • |43462b8|承認|承認|採用|
|scoring.copy.classDate|Code.gs 753703541a565dcd|scoring.copy.classDate| / 授業日: |—| / 授業日: | / Class date • |43462b8|承認|承認|採用|
|scoring.copy.notRecorded|Code.gs 8298124fde630434|scoring.copy.notRecorded|記録なし|—|記録なし|Not recorded|43462b8|承認|承認|採用|
|scoring.copy.submitted|Code.gs d1e101b4b8297d73|scoring.copy.submitted|提出:|—|提出:|Submitted|43462b8|承認|承認|採用|
|scoring.copy.submissions|Code.gs 03624d39320bd603|scoring.copy.submissions|件を比較|—|件を比較| submissions|43462b8|承認|承認|採用|
|scoring.copy.compare|Code.gs 7d9485fd4783f07c|scoring.copy.compare|重複 |—|重複 |Compare |43462b8|承認|承認|採用|
|scoring.copy.partiallySavedCheckScoresAndComments|Code.gs 8579340c0a4d2cf2|scoring.copy.partiallySavedCheckScoresAndComments|採点が保存途中です。点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押してください。|—|採点が保存途中です。点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押してください。|Partially saved. Check scores and comments. If there is no draft, re-enter changes. Select Save all.|43462b8|承認|承認|採用|
|scoring.copy.postingStatus|Code.gs eb1a09b038e62d5f|scoring.copy.postingStatus|返却状態: |—|返却状態: |Posting status • |43462b8|承認|承認|採用|
|scoring.copy.onTime|Code.gs a1229cae43fd1ec1|scoring.copy.onTime|当日提出|—|当日提出|Same day|5d3c034|承認|承認|採用|
|scoring.copy.submitted2|Code.gs ca73f1f4a81d13d6|scoring.copy.submitted2| / 提出日時: |—| / 提出日時: | / Submitted • |43462b8|承認|承認|採用|
|scoring.copy.unknown|Code.gs fb21da185c952729|scoring.copy.unknown|不明|—|不明|Unknown|43462b8|承認|承認|採用|
|scoring.copy.classDate2|Code.gs b74c568ff2de1023|scoring.copy.classDate2|授業日: |—|授業日: |Class date • |43462b8|承認|承認|採用|
|scoring.copy.over99Days|Code.gs 38c6816dc0d10cf6|scoring.copy.over99Days|99日超|—|99日超|Over 99 days|43462b8|承認|承認|採用|
|scoring.copy.beforeClass|Code.gs a41349efafdacbb6|scoring.copy.beforeClass|授業日前|—|授業日前|Before class|43462b8|承認|承認|採用|
|scoring.copy.unknownSubmissionDate|Code.gs 176efa00c4ba96f9|scoring.copy.unknownSubmissionDate|提出日不明|—|提出日不明|Unknown submission date|43462b8|承認|承認|採用|
|scoring.copy.unknownDate|Code.gs f4458924f8f9ea22|scoring.copy.unknownDate|日付不明|—|日付不明|Unknown date|43462b8|承認|承認|採用|
|scoring.copy.partiallySavedCheckScoresAndComments2|Code.gs 09c0f1f45fa46bdf|scoring.copy.partiallySavedCheckScoresAndComments2|採点が保存途中です。点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押してください。 / |—|採点が保存途中です。点数と講評を確認し、下書きがなければ入力し直して「まとめて保存」を押してください。 / |Partially saved. Check scores and comments. Re-enter any missing changes and select Save all. / |43462b8|承認|承認|採用|
|scoring.copy.checkClassMappingFeedbackOnHold|Code.gs a2eea2e1b810cbe7|scoring.copy.checkClassMappingFeedbackOnHold|クラスの対応を確認・返却保留|—|クラスの対応を確認・返却保留|Check class mapping. Feedback on hold.|43462b8|承認|承認|採用|
|scoring.copy.checkTheClassDateFeedbackOn|Code.gs 89bcef0758d79d2c|scoring.copy.checkTheClassDateFeedbackOn|授業日を確認・返却保留|—|授業日を確認・返却保留|Check the class date. Feedback on hold.|43462b8|承認|承認|採用|
|scoring.copy.repeatSubmissionsExcludedFromFeedback|Code.gs dbee017b05248975|scoring.copy.repeatSubmissionsExcludedFromFeedback|重複あり・この回答は返却対象外|—|重複あり・この回答は返却対象外|Repeat submissions. Excluded from feedback|43462b8|承認|承認|採用|
|scoring.copy.repeatSubmissionsSelected|Code.gs 51f5ebd0614d69b5|scoring.copy.repeatSubmissionsSelected|重複あり・この回答を採用|—|重複あり・この回答を採用|Repeat submissions. Selected|43462b8|承認|承認|採用|
|scoring.copy.repeatSubmissionsFeedbackOnHoldUntil|Code.gs 34a878347f1bbb1b|scoring.copy.repeatSubmissionsFeedbackOnHoldUntil|重複あり・採用判断まで返却保留|—|重複あり・採用判断まで返却保留|Repeat submissions. Feedback on hold until you choose.|43462b8|承認|承認|採用|
|scoring.copy.noRepeatsForThisDate|Code.gs 41df01b15ef6ea4d|scoring.copy.noRepeatsForThisDate|同じ授業日の重複なし|—|同じ授業日の重複なし|No repeats for this date|43462b8|承認|承認|採用|
|scoring.copy.noClassDateColumnRepeatCheck|Code.gs 63e946ea3e8e098d|scoring.copy.noClassDateColumnRepeatCheck|授業日未設定・重複判定なし|—|授業日未設定・重複判定なし|No class date column. Repeat check off.|43462b8|承認|承認|採用|
|scoring.copy.repeatCheckUnavailable|Code.gs 7289bb82406c4cf5|scoring.copy.repeatCheckUnavailable|重複判定の対象外|—|重複判定の対象外|Repeat check unavailable|43462b8|承認|承認|採用|
|scoring.copy.couldntLoadTheSheetList|Code.gs dc45a0b7d2720109|scoring.copy.couldntLoadTheSheetList|シート一覧取得エラー: |—|シート一覧取得エラー: |Couldn’t load the sheet list. |43462b8|承認|承認|採用|
|scoring.copy.starting|Code.gs a969068216dc8399|scoring.copy.starting|状態: 初期化中...|—|状態: 初期化中...|Starting…|43462b8|承認|承認|採用|
|scoring.copy.noResponseSheetsFound|Code.gs a9a500fd3eb4ab96|scoring.copy.noResponseSheetsFound|対象の回答シートがありません|—|対象の回答シートがありません|No response sheets found.|43462b8|承認|承認|採用|
|scoring.copy.couldntLoadSettings|Code.gs 9e1b0c9b06249afa|scoring.copy.couldntLoadSettings|設定取得エラー: |—|設定取得エラー: |Couldn’t load settings. |43462b8|承認|承認|採用|
|scoring.copy.connectTheTurretSpreadsheetInManage|Code.gs ee1ef1ecdbabfe11|scoring.copy.connectTheTurretSpreadsheetInManage|運用スプレッドシートの「操作画面 → 管理画面を開く」から接続してください。|—|運用スプレッドシートの「操作画面 → 管理画面を開く」から接続してください。|To connect, open your Turret spreadsheet and select Turret → Open settings.|5d3c034|承認|承認|採用|
|scoring.copy.starting2|Code.gs 3a034aa7813105ee|scoring.copy.starting2|初期化中...|—|初期化中...|Starting…|43462b8|承認|承認|採用|
|scoring.copy.couldntRestore|Code.gs 541491c028478e6d|scoring.copy.couldntRestore|復元エラー: |—|復元エラー: |Couldn’t restore. |43462b8|承認|承認|採用|
|scoring.copy.restored|Code.gs 456cf0a59d153d41|scoring.copy.restored|復元完了|—|復元完了|Restored|43462b8|承認|承認|採用|
|scoring.copy.restoring|Code.gs 23457fc455f1056f|scoring.copy.restoring|復元中...|—|復元中...|Restoring…|43462b8|承認|承認|採用|
|scoring.copy.restoreTheMostRecentSettingsBackup|Code.gs bd14bb6d95f7a709|scoring.copy.restoreTheMostRecentSettingsBackup|直近のバックアップ設定に復元します。続行しますか？|—|直近のバックアップ設定に復元します。続行しますか？|Restore the most recent settings backup?|43462b8|承認|承認|採用|
|scoring.copy.couldntReadTheFile|Code.gs d507b5b6f89c454a|scoring.copy.couldntReadTheFile|ファイルを読み込めませんでした|—|ファイルを読み込めませんでした|Couldn’t read the file.|43462b8|承認|承認|採用|
|scoring.copy.importComplete|Code.gs 62bdd9690021e796|scoring.copy.importComplete|インポート完了|—|インポート完了|Import complete|43462b8|承認|承認|採用|
|scoring.copy.importing|Code.gs d0d450701a7c16a5|scoring.copy.importing|インポート中...|—|インポート中...|Importing…|43462b8|承認|承認|採用|
|scoring.copy.couldntKeepUnsavedGradesSaveGrades|Code.gs 1030448b18f0362b|scoring.copy.couldntKeepUnsavedGradesSaveGrades|未保存の採点を保持できません。先に採点を保存してください。|—|未保存の採点を保持できません。先に採点を保存してください。|Couldn’t keep unsaved grades. Save grades first.|43462b8|承認|承認|採用|
|scoring.copy.importCanceled|Code.gs 91c8587fde79a589|scoring.copy.importCanceled|読み込みを取り消しました。|—|読み込みを取り消しました。|Import canceled.|43462b8|承認|承認|採用|
|scoring.copy.applyTheseSettings|Code.gs 0492db6dbf3b6c53|scoring.copy.applyTheseSettings|<br><br>この内容を適用しますか？|—|<br><br>この内容を適用しますか？|<br><br>Apply these settings?|43462b8|承認|承認|採用|
|scoring.copy.checkTheFollowing|Code.gs 7dfb6ce92fe0ea45|scoring.copy.checkTheFollowing|<br><br>確認事項：<br>|—|<br><br>確認事項：<br>|<br><br>Check the following<br>|43462b8|承認|承認|採用|
|scoring.copy.checkingSettings|Code.gs 2dba365e29a1798f|scoring.copy.checkingSettings|設定ファイルを確認中...|—|設定ファイルを確認中...|Checking settings…|43462b8|承認|承認|採用|
|scoring.copy.chooseAJSONFileUpTo|Code.gs bb9d61996867dba9|scoring.copy.chooseAJSONFileUpTo|設定ファイルは1MiB以下のJSONを選んでください。|—|設定ファイルは1MiB以下のJSONを選んでください。|Choose a JSON file up to 1 MiB.|43462b8|承認|承認|採用|
|scoring.copy.couldntImport|Code.gs cf3ced8702722812|scoring.copy.couldntImport|インポートエラー: |—|インポートエラー: |Couldn’t import. |43462b8|承認|承認|採用|
|scoring.copy.couldntPrepareTheRulesSheet|Code.gs d2be682f5b7c2edd|scoring.copy.couldntPrepareTheRulesSheet|ルール用シートの準備エラー: |—|ルール用シートの準備エラー: |Couldn’t prepare the rules sheet. |43462b8|承認|承認|採用|
|scoring.copy.templateHeadersAreReady|Code.gs 8c9b06bfce55aafa|scoring.copy.templateHeadersAreReady|採点テンプレの見出しを準備しました|—|採点テンプレの見出しを準備しました|Template headers are ready.|43462b8|承認|承認|採用|
|scoring.copy.preparingTheTemplateSheet|Code.gs b13d79946f082d7d|scoring.copy.preparingTheTemplateSheet|採点テンプレシートを準備中...|—|採点テンプレシートを準備中...|Preparing the template sheet…|43462b8|承認|承認|採用|
|scoring.copy.couldntExportTheTemplatePack|Code.gs 389c0489d4ec4a46|scoring.copy.couldntExportTheTemplatePack|テンプレパックのエクスポートエラー: |—|テンプレパックのエクスポートエラー: |Couldn’t export the template pack. |43462b8|承認|承認|採用|
|scoring.copy.exportingTemplatePack|Code.gs 659555ffcfbad01d|scoring.copy.exportingTemplatePack|テンプレパックをエクスポート中...|—|テンプレパックをエクスポート中...|Exporting template pack…|43462b8|承認|承認|採用|
|scoring.copy.jSONExportedUseTheLinkIf|Code.gs 6a3a6cecad14a1fd|scoring.copy.jSONExportedUseTheLinkIf|JSONを書き出しました。自動で保存されない場合はリンクから保存してください。 |—|JSONを書き出しました。自動で保存されない場合はリンクから保存してください。 |JSON exported. Use the link if the download didn’t start. |43462b8|承認|承認|採用|
|scoring.copy.couldntExport|Code.gs b5c8edb53487ba42|scoring.copy.couldntExport|エクスポートエラー: |—|エクスポートエラー: |Couldn’t export. |43462b8|承認|承認|採用|
|scoring.copy.exporting|Code.gs 1e16e52bdac14ff8|scoring.copy.exporting|エクスポート中...|—|エクスポート中...|Exporting…|43462b8|承認|承認|採用|
|scoring.copy.loadSettingsFirst|Code.gs 68512cdef266ecf6|scoring.copy.loadSettingsFirst|エラー: 設定が読み込まれていません|—|エラー: 設定が読み込まれていません|Load settings first.|43462b8|承認|承認|採用|
|scoring.copy.couldntSave|Code.gs 919799fc414e8721|scoring.copy.couldntSave|保存エラー: |—|保存エラー: |Couldn’t save. |43462b8|承認|承認|採用|
|scoring.copy.saved|Code.gs d3d0f36eba1be304|scoring.copy.saved|保存しました|—|保存しました|Saved|43462b8|承認|承認|採用|
|scoring.copy.headerRowSavedCheckColumnsAfter|Code.gs c6b174a144b23c4d|scoring.copy.headerRowSavedCheckColumnsAfter|ヘッダ行を保存しました。読み込み後に列設定を確認してください。|—|ヘッダ行を保存しました。読み込み後に列設定を確認してください。|Header row saved. Check columns after loading.|43462b8|承認|承認|採用|
|scoring.copy.saving|Code.gs 2a5e500088893c38|scoring.copy.saving|保存中...|—|保存中...|Saving…|43462b8|承認|承認|採用|
|scoring.copy.someEnabledCommentsHaveNoColumn|Code.gs 1bbd39c1366042bf|scoring.copy.someEnabledCommentsHaveNoColumn|⚠ 編集できる講評欄の一部に列が指定されていません（指定済みの枠だけ使います）。|—|⚠ 編集できる講評欄の一部に列が指定されていません（指定済みの枠だけ使います）。|Some enabled comments have no column. Only assigned columns will be used.|5d3c034|承認|承認|採用|
|scoring.copy.couldntSaveDuplicateScoreColumns|Code.gs 8003efdd32d6753e|scoring.copy.couldntSaveDuplicateScoreColumns|保存エラー: 採点値入力列が重複しています: |—|保存エラー: 採点値入力列が重複しています: |Couldn’t save. Duplicate score columns — |43462b8|承認|承認|採用|
|scoring.copy.duplicateScoreColumns|Code.gs 82c07cf65d75a089|scoring.copy.duplicateScoreColumns|採点値入力列が重複しています: |—|採点値入力列が重複しています: |Duplicate score columns — |43462b8|承認|承認|採用|
|scoring.copy.selectAnotherColumn|Code.gs 48a481bc6537893c|scoring.copy.selectAnotherColumn|」の列がありません。列を選び直してください。|—|」の列がありません。列を選び直してください。|”. Select another column.|43462b8|承認|承認|採用|
|scoring.copy.missingColumn|Code.gs ead9344a8af87d0c|scoring.copy.missingColumn|対象に「|—|対象に「|Missing column “|43462b8|承認|承認|採用|
|scoring.copy.missing|Code.gs fe28246cb849c92d|scoring.copy.missing|（見つかりません）|—|（見つかりません）| (missing)|43462b8|承認|承認|採用|
|scoring.copy.loadAResponseSheetToChange|Code.gs ebe94ab31ef78556|scoring.copy.loadAResponseSheetToChange|列設定を変更するには、対象の回答を読み込んでください。|—|列設定を変更するには、対象の回答を読み込んでください。|Load a response sheet to change the columns.|43462b8|承認|承認|採用|
|scoring.copy.correctTheHeaderRowOrChoose|Code.gs 2fc76d15a9baa1e1|scoring.copy.correctTheHeaderRowOrChoose|ヘッダ行を修正するか、現在の見出しから列を選び直してください。|—|ヘッダ行を修正するか、現在の見出しから列を選び直してください。|Correct the header row or choose columns from the current headers.|43462b8|承認|承認|採用|
|scoring.copy.noData|Code.gs 17b5f4961871032b|scoring.copy.noData|データなし|—|データなし|No data|43462b8|承認|承認|採用|
|scoring.copy.loading|Code.gs 2c04797a5eb3397d|scoring.copy.loading|読み込み中...|—|読み込み中...|Loading…|43462b8|承認|承認|採用|
|scoring.copy.couldntLoad|Code.gs c4a15e63cff5e510|scoring.copy.couldntLoad|読み込みエラー: |—|読み込みエラー: |Couldn’t load. |43462b8|承認|承認|採用|
|scoring.copy.couldntSetUpAutomaticNames|Code.gs 314133a27fd5539d|scoring.copy.couldntSetUpAutomaticNames|名前の自動表示を設定できません: |—|名前の自動表示を設定できません: |Couldn’t set up automatic names. |43462b8|承認|承認|採用|
|scoring.copy.student|Code.gs 6d01afd183944b95|scoring.copy.student|生徒名：-|—|生徒名：-|Student —|43462b8|承認|承認|採用|
|scoring.copy.student2|Code.gs de8e2d8143150bde|scoring.copy.student2|生徒名：|—|生徒名：|Student |43462b8|承認|承認|採用|
|scoring.copy.displaySettingsChangedSelectLoadTo|Code.gs 4e95b832000d8f04|scoring.copy.displaySettingsChangedSelectLoadTo|。列の設定が変わりました。「適用」で読み直してください。|—|。列の設定が変わりました。「適用」で読み直してください。|. Column settings changed. Select Load to reload.|5d3c034|承認|承認|採用|
|scoring.copy.total|Code.gs c7bda1b199ab1451|scoring.copy.total|件|—|件| total|43462b8|承認|承認|採用|
|scoring.copy.automaticNamesSetUpUnmatched|Code.gs 5aa59c6e9b144953|scoring.copy.automaticNamesSetUpUnmatched|自動表示を設定済み・未照合 |—|自動表示を設定済み・未照合 |Automatic names set up. Unmatched — |43462b8|承認|承認|採用|
|scoring.copy.settingUpAutomaticNames|Code.gs 8c124df2981d60c3|scoring.copy.settingUpAutomaticNames|名前の自動表示を設定中…|—|名前の自動表示を設定中…|Setting up automatic names…|43462b8|承認|承認|採用|
|scoring.copy.characters|Code.gs 6cf43e22e955abfe|scoring.copy.characters|字)|—|字)| characters)|5d3c034|承認|承認|採用|
|scoring.copy.connectionFailed|Code.gs 305a582c725cdb70|scoring.copy.connectionFailed|通信失敗|—|通信失敗|Connection failed|43462b8|承認|承認|採用|
|scoring.copy.couldntVerifyTheSave|Code.gs c49cf98c3310df56|scoring.copy.couldntVerifyTheSave|保存結果を確認できません|—|保存結果を確認できません|Couldn’t verify the save.|43462b8|承認|承認|採用|
|scoring.copy.anotherOperationIsInProgressTry|Code.gs 1e87db308805a3e0|scoring.copy.anotherOperationIsInProgressTry|別の処理中です。まとめて保存を再試行してください。|—|別の処理中です。まとめて保存を再試行してください。|Another operation is in progress. Try Save all again.|43462b8|承認|承認|採用|
|scoring.copy.busyRetryingIn|Code.gs ea8f1c15050c1bf7|scoring.copy.busyRetryingIn|別の処理中です。|—|別の処理中です。|Busy. Retrying in |43462b8|承認|承認|採用|
|scoring.copy.couldntUpdateTheDisplaySelectLoad|Code.gs 42914116af90f272|scoring.copy.couldntUpdateTheDisplaySelectLoad| 表示データを更新できませんでした。「適用」で読み直してください。|—| 表示データを更新できませんでした。「適用」で読み直してください。| Couldn’t update the display. Select Load to refresh.|43462b8|承認|承認|採用|
|scoring.copy.total2|Code.gs 047653b79a3c00a4|scoring.copy.total2|件）|—|件）| total)|43462b8|承認|承認|採用|
|scoring.copy.savedToSheet|Code.gs 131fc9a02a915275|scoring.copy.savedToSheet|シートへ保存しました（|—|シートへ保存しました（|Saved to sheet (|43462b8|承認|承認|採用|
|scoring.copy.draftsForFailedRowsAreIntact|Code.gs f887aedcc0704569|scoring.copy.draftsForFailedRowsAreIntact|件）。下書きを保持しています。|—|件）。下書きを保持しています。|. Drafts for failed rows are intact.|43462b8|承認|承認|採用|
|scoring.copy.saved2|Code.gs 9e0330aa2a89562d|scoring.copy.saved2|件（成功 |—|件（成功 |. Saved — |43462b8|承認|承認|採用|
|scoring.copy.failed|Code.gs 28aaf5ad2b5cf93a|scoring.copy.failed|保存失敗 |—|保存失敗 |Failed — |43462b8|承認|承認|採用|
|scoring.copy.savingToTheSheet|Code.gs a5cc5eac4fab5499|scoring.copy.savingToTheSheet|シートへ保存中…|—|シートへ保存中…|Saving to the sheet…|43462b8|承認|承認|採用|
|scoring.copy.savedToTheSheet|Code.gs fc0dac3411c7c4e5|scoring.copy.savedToTheSheet|シートに保存済み|—|シートに保存済み|Saved to the sheet|43462b8|承認|承認|採用|
|scoring.copy.couldntLoadDrafts|Code.gs 85b967de245a827b|scoring.copy.couldntLoadDrafts|下書きの読み込みに失敗しました|—|下書きの読み込みに失敗しました|Couldn’t load drafts.|43462b8|承認|承認|採用|
|scoring.copy.draftSavedInThisBrowserNot|Code.gs 01fc3e4a4b9e06c5|scoring.copy.draftSavedInThisBrowserNot|このブラウザに下書き保存済み（シート未反映）|—|このブラウザに下書き保存済み（シート未反映）|Draft saved in this browser. Not yet saved to the sheet.|43462b8|承認|承認|採用|
|scoring.copy.yourDraftIsIntact|Code.gs 14f6080f19c9d9cb|scoring.copy.yourDraftIsIntact| 下書きを保持しています。|—| 下書きを保持しています。| Your draft is intact.|43462b8|承認|承認|採用|
|scoring.copy.waitForRulesBeforeSavingSelect|Code.gs 5e464eb6c9d2ea29|scoring.copy.waitForRulesBeforeSavingSelect|ルールを取得してから保存します。再評価で再試行するか、講評を手入力してください。|—|ルールを取得してから保存します。再評価で再試行するか、講評を手入力してください。|Wait for rules before saving. Select Recalculate to retry or enter comments manually.|43462b8|承認|承認|採用|
|scoring.copy.couldntReadDraftsKeepThisWindow|Code.gs 1c1fb5160f994b20|scoring.copy.couldntReadDraftsKeepThisWindow|下書きを読み取れません。画面を閉じずに確認してください。|—|下書きを読み取れません。画面を閉じずに確認してください。|Couldn’t read drafts. Keep this window open and check browser storage.|43462b8|承認|承認|採用|
|scoring.copy.couldntSaveInThisBrowserKeep|Code.gs 7837f268f42c0bfe|scoring.copy.couldntSaveInThisBrowserKeep|ブラウザへの保存に失敗しました。画面を閉じずに再試行してください。|—|ブラウザへの保存に失敗しました。画面を閉じずに再試行してください。|Couldn’t save in this browser. Keep this window open and retry.|43462b8|承認|承認|採用|
|scoring.copy.anotherWindowChangedThisDraftCopy|Code.gs 50317a95db1b3cdb|scoring.copy.anotherWindowChangedThisDraftCopy|別の画面で下書きが変更されました。入力を控えてから読み直してください。|—|別の画面で下書きが変更されました。入力を控えてから読み直してください。|Another window changed this draft. Copy your input before reloading.|43462b8|承認|承認|採用|
|scoring.copy.couldntReadDrafts|Code.gs 18b1852423730214|scoring.copy.couldntReadDrafts|下書きを読み取れません|—|下書きを読み取れません|Couldn’t read drafts|43462b8|承認|承認|採用|
|scoring.copy.chooseAResponseSheet|Code.gs efb6a6e9510a8947|scoring.copy.chooseAResponseSheet|採点対象が未選択です|—|採点対象が未選択です|Choose a response sheet.|43462b8|承認|承認|採用|
|scoring.copy.thisBrowserHasADraftCompare|Code.gs ab3195e16372fb3d|scoring.copy.thisBrowserHasADraftCompare|未反映の下書きです。元回答と現在の入力を確認してください。|—|未反映の下書きです。元回答と現在の入力を確認してください。|This browser has a draft. Compare the response with your input.|43462b8|承認|承認|採用|
|scoring.copy.draft|Code.gs 12d91e88f7b8ee7a|scoring.copy.draft|　下書き　|—|　下書き　| Draft — |43462b8|承認|承認|採用|
|scoring.copy.compareTheResponseAndTheDraft|Code.gs bc45bd09f2a178d2|scoring.copy.compareTheResponseAndTheDraft|下書きと回答を確認してください。読込時の採点　|—|下書きと回答を確認してください。読込時の採点　|Compare the response and the draft. Grades when loaded — |43462b8|承認|承認|採用|
|scoring.copy.yourCommentsAreIntact|Code.gs 2c452de840af4bcd|scoring.copy.yourCommentsAreIntact| 講評は保持しています。|—| 講評は保持しています。| Your comments are intact.|43462b8|承認|承認|採用|
|scoring.copy.waitingForRulesYourInputIs|Code.gs 78b90c5779d16c9e|scoring.copy.waitingForRulesYourInputIs|ルール取得待ちです。入力内容は保持しています。|—|ルール取得待ちです。入力内容は保持しています。|Waiting for rules. Your input is intact.|43462b8|承認|承認|採用|
|scoring.copy.waitingForRulesYourCommentsAre|Code.gs ca2cce87be955f26|scoring.copy.waitingForRulesYourCommentsAre|ルール取得待ちです。講評は保持しています。取得失敗時は再評価で再試行できます。|—|ルール取得待ちです。講評は保持しています。取得失敗時は再評価で再試行できます。|Waiting for rules. Your comments are intact. Select Recalculate if loading fails.|43462b8|承認|承認|採用|
|scoring.copy.reloadTheTemplateConditions|Code.gs 7c866c6d10d9524d|scoring.copy.reloadTheTemplateConditions|採点テンプレの条件を読み直してください。|—|採点テンプレの条件を読み直してください。|Reload the template conditions.|43462b8|承認|承認|採用|
|scoring.copy.requiresAScoreAllowedByThe|Code.gs 472a5772bb0fea83|scoring.copy.requiresAScoreAllowedByThe|はテンプレートで設定した点数から入力してください。|—|はテンプレートで設定した点数から入力してください。| requires a score allowed by the template.|43462b8|承認|承認|採用|
|scoring.copy.slot|Code.gs c3022c499b82f306|scoring.copy.slot|枠|—|枠|Slot |5d3c034|承認|承認|採用|
|scoring.copy.requiresANumber|Code.gs 9f83343e3238532f|scoring.copy.requiresANumber|には数値を入力してください。|—|には数値を入力してください。| requires a number.|43462b8|承認|承認|採用|
|scoring.copy.unused|Code.gs 11d163d406fe11a5|scoring.copy.unused|（未使用）|—|（未使用）|Unused|43462b8|承認|承認|採用|
|scoring.copy.couldntLoadRulesSelectRecalculateTo|Code.gs 212e05a7cb5f432d|scoring.copy.couldntLoadRulesSelectRecalculateTo|ルールの取得に失敗しました。再評価で再試行できます。入力内容は保持しています。|—|ルールの取得に失敗しました。再評価で再試行できます。入力内容は保持しています。|Couldn’t load rules. Select Recalculate to retry. Your input is intact.|43462b8|承認|承認|採用|
|scoring.copy.loadFailed|Code.gs 826b40caa3d42026|scoring.copy.loadFailed|取得失敗|—|取得失敗|Load failed|43462b8|承認|承認|採用|
|scoring.copy.noRules|Code.gs a2cb2f4f738d428a|scoring.copy.noRules|（ルール未設定）|—|（ルール未設定）|No rules|43462b8|承認|承認|採用|
|scoring.copy.noVisibleRules|Code.gs 66019113e456136e|scoring.copy.noVisibleRules|（表示対象のルールがありません）|—|（表示対象のルールがありません）|No visible rules|43462b8|承認|承認|採用|
|scoring.copy.rulesUnavailableOrNotSet|Code.gs 55a8b835f00aa780|scoring.copy.rulesUnavailableOrNotSet|（ルール取得失敗 / 未設定）|—|（ルール取得失敗 / 未設定）|Rules unavailable or not set|43462b8|承認|承認|採用|
|scoring.copy.loadingRules|Code.gs 1f16d2bc7aa71cba|scoring.copy.loadingRules|ルールを読み込み中…|—|ルールを読み込み中…|Loading rules…|43462b8|承認|承認|採用|
|scoring.copy.noCondition|Code.gs f1c8b2c95d58e850|scoring.copy.noCondition|条件なし|—|条件なし|No condition|43462b8|承認|承認|採用|
|scoring.copy.currentRules|Code.gs 64c33ff91cf98389|scoring.copy.currentRules|現在のテンプレ条件（|—|現在のテンプレ条件（|Current rules (|5d3c034|承認|承認|採用|
|scoring.copy.currentRulesNone|Code.gs cc69b2203d5f2c84|scoring.copy.currentRulesNone|現在のテンプレ条件（未設定）|—|現在のテンプレ条件（未設定）|Current rules (none)|43462b8|承認|承認|採用|
|scoring.copy.theTemplateWasDeletedOrDisabled|Code.gs 7845f568c1484a5c|scoring.copy.theTemplateWasDeletedOrDisabled|選択していたテンプレートが削除または無効化されました。講評は保持しています。設定でテンプレートを選び直してください。|—|選択していたテンプレートが削除または無効化されました。講評は保持しています。設定でテンプレートを選び直してください。|The template was deleted or disabled. Your comments are intact. Choose another template in Settings.|43462b8|承認|承認|採用|
|scoring.copy.none|Code.gs 79f50539a734a240|scoring.copy.none|（未選択）|—|（未選択）|None|43462b8|承認|承認|採用|
|scoring.copy.couldntLoad2|Code.gs 49fbec53f7af7ecc|scoring.copy.couldntLoad2|取得失敗: |—|取得失敗: |Couldn’t load. |43462b8|承認|承認|採用|
|scoring.copy.error|Code.gs a029f96c4604cdd7|scoring.copy.error|エラー|—|エラー|Error|43462b8|承認|承認|採用|
|scoring.copy.unsavedChanges|Code.gs a3d1cf89271ddbaf|scoring.copy.unsavedChanges|未保存|—|未保存|Unsaved changes|43462b8|承認|承認|採用|
|scoring.copy.requiresAScoreFromTheList|Code.gs 0e2741907e71b936|scoring.copy.requiresAScoreFromTheList|は設定した点数から選んでください。|—|は設定した点数から選んでください。| requires a score from the list.|43462b8|承認|承認|採用|
|scoring.copy.couldntGetTheLink|Code.gs fe192dd80fd58f0c|scoring.copy.couldntGetTheLink|URL取得エラー: |—|URL取得エラー: |Couldn’t get the link. |43462b8|承認|承認|採用|
|scoring.copy.couldntGetTheLink2|Code.gs bb07c37ddfba6c38|scoring.copy.couldntGetTheLink2|URL取得に失敗しました|—|URL取得に失敗しました|Couldn’t get the link.|43462b8|承認|承認|採用|
|scoring.copy.gettingLink|Code.gs 0458b67b920864eb|scoring.copy.gettingLink|URL取得中...|—|URL取得中...|Getting link…|43462b8|承認|承認|採用|
|scoring.copy.couldntSaveTheStartOption|Code.gs 36a9ec9c4f3945ee|scoring.copy.couldntSaveTheStartOption|末行から開始の設定保存エラー:|—|末行から開始の設定保存エラー:|Couldn’t save the start option.|88bf523|承認|承認|採用|
|scoring.copy.couldntSaveLocks|Code.gs f0e834a68d1f0bd0|scoring.copy.couldntSaveLocks|入力ロックの設定保存エラー:|—|入力ロックの設定保存エラー:|Couldn’t save locks.|88bf523|承認|承認|採用|
|scoring.copy.couldntSaveTheStartRow|Code.gs 8b4f518e3ce6f2c0|scoring.copy.couldntSaveTheStartRow|開始行を保存できません。|—|開始行を保存できません。|Couldn’t save the start row.|88bf523|承認|承認|採用|
|scoring.copy.saveDraftsOnOtherSheetsBefore|Code.gs 81d548af224139a9|scoring.copy.saveDraftsOnOtherSheetsBefore|ほかのシートの下書きを保存してから開始行を変更してください。|—|ほかのシートの下書きを保存してから開始行を変更してください。|Save drafts on other sheets before changing the start row.|43462b8|承認|承認|採用|
|scoring.copy.saveUsingTheCurrentSettingsBefore|Code.gs 818525887cfd7586|scoring.copy.saveUsingTheCurrentSettingsBefore|件あります。現在の設定で保存してから変更しますか？ キャンセルすると今の画面に留まります。|—|件あります。現在の設定で保存してから変更しますか？ キャンセルすると今の画面に留まります。|. Save using the current settings before switching? Cancel to stay here.|43462b8|承認|承認|採用|
|scoring.copy.draftsPending|Code.gs 238aa4527dcb6767|scoring.copy.draftsPending|未反映の下書きが|—|未反映の下書きが|Drafts pending — |43462b8|承認|承認|採用|
|scoring.copy.couldntReadDraftsChangesAreOn|Code.gs 5ae6c248a54c22f6|scoring.copy.couldntReadDraftsChangesAreOn|下書きを読み取れません。変更を保留しました。|—|下書きを読み取れません。変更を保留しました。|Couldn’t read drafts. Changes are on hold.|43462b8|承認|承認|採用|
|scoring.copy.waitForTheCurrentOperationTo|Code.gs f17be3d96ec13e53|scoring.copy.waitForTheCurrentOperationTo|処理中です。完了後にもう一度操作してください。|—|処理中です。完了後にもう一度操作してください。|Wait for the current operation to finish, then try again.|43462b8|承認|承認|採用|
|scoring.copy.unsavedDraftsRemainSelectTheSheet|Code.gs 091ecdd9e40abcb3|scoring.copy.unsavedDraftsRemainSelectTheSheet|未反映の下書きがあります。シートを選び直してください。|—|未反映の下書きがあります。シートを選び直してください。|Unsaved drafts remain. Select the sheet again.|43462b8|承認|承認|採用|
|scoring.copy.turretGrading|Code.gs 6665f463aa517247|scoring.copy.turretGrading|Turret 採点|—|Turret 採点|Turret Grading|88bf523|承認|承認|採用|
|scoring.displayHint|Code.gs 95ee1544d754b507|scoring.displayHint|管理・採点・テンプレートに共通です。変更はすぐに反映されます。|—|管理・採点・テンプレートに共通です。変更はすぐに反映されます。|Changes apply immediately to Manage, Grading and Templates.|88bf523|承認|承認|採用|
|scoring.copy.couldntSaveTheLabel|Code.gs b4c62521faa79414|scoring.copy.couldntSaveTheLabel|ラベル保存エラー: |—|ラベル保存エラー: |Couldn’t save the label. |43462b8|承認|承認|採用|
|scoring.copy.discardThisDraftFirstCopyAny|Code.gs d468b1c6d8cec222|scoring.copy.discardThisDraftFirstCopyAny|{row}行目の下書きを破棄します。必要な入力を控え、シートの回答と採点を確認しましたか？|row|{row}行目の下書きを破棄します。必要な入力を控え、シートの回答と採点を確認しましたか？|Discard the draft for row {row}? First copy any changes you need and check the response and grades on the sheet.|5d3c034|承認|承認|採用|
|scoring.copy.status|Code.gs 360c99e15b85561b|scoring.copy.status|状態: |—|状態: |Status • |43462b8|承認|承認|採用|
|scoring.copy.putDecisionOnHold|Code.gs 91ece8e0d03d5a9c|scoring.copy.putDecisionOnHold|採用判断を保留に戻す|—|採用判断を保留に戻す|Put decision on hold|43462b8|承認|承認|採用|
|scoring.copy.useSelectedResponses|Code.gs 05b079cefaff707c|scoring.copy.useSelectedResponses|選択した回答を採用|—|選択した回答を採用|Use selected responses|43462b8|承認|承認|採用|
|scoring.copy.chooseOneResponsePerClassSession|Code.gs cb3a4c7591f9860b|scoring.copy.chooseOneResponsePerClassSession|返却に採用する回答（同日に複数の授業があれば複数選択）|—|返却に採用する回答（同日に複数の授業があれば複数選択）|Choose one response per class session that day|43462b8|承認|承認|採用|
|scoring.copy.gradeTheOtherResponse|Code.gs 77a9403ce063dc62|scoring.copy.gradeTheOtherResponse|比較先の採点に移動|—|比較先の採点に移動|Grade the other response|43462b8|承認|承認|採用|
|scoring.copy.responseOnTheRight|Code.gs ee44182006026b65|scoring.copy.responseOnTheRight|右側に表示する回答|—|右側に表示する回答|Response on the right|43462b8|承認|承認|採用|
|scoring.copy.theseResponsesAndGradesAreSaved|Code.gs aa2628475787ee20|scoring.copy.theseResponsesAndGradesAreSaved|シートに保存済みの回答・評価です。返却済みの投稿は残し、新しく採用した回答を追加で返却します。|—|シートに保存済みの回答・評価です。返却済みの投稿は残し、新しく採用した回答を追加で返却します。|These responses and grades are saved on the sheet. Existing posts remain. Selecting another response allows an additional post.|43462b8|承認|承認|採用|
|scoring.copy.compareResponsesForTheSameClass|Code.gs f0065aa225ecea0a|scoring.copy.compareResponsesForTheSameClass|同じ授業日の回答を比較|—|同じ授業日の回答を比較|Compare responses for the same class date|43462b8|承認|承認|採用|
|scoring.copy.importTemplatePack|Code.gs de3562dddbc084a4|scoring.copy.importTemplatePack|テンプレパックをインポート|—|テンプレパックをインポート|Import template pack|43462b8|承認|承認|採用|
|scoring.copy.exportTemplatePack|Code.gs 6fec8b6c724c9b1b|scoring.copy.exportTemplatePack|テンプレパックをエクスポート|—|テンプレパックをエクスポート|Export template pack|43462b8|承認|承認|採用|
|scoring.copy.exportOrImportTemplatePacks|Code.gs 19fc842bf5c34583|scoring.copy.exportOrImportTemplatePacks|テンプレパックのエクスポート/インポート|—|テンプレパックのエクスポート/インポート|Export or import template packs|43462b8|承認|承認|採用|
|scoring.copy.restorePreImportSettings|Code.gs b3a4b4593c2b48fe|scoring.copy.restorePreImportSettings|インポート前に復元|—|インポート前に復元|Restore pre-import settings|43462b8|承認|承認|採用|
|scoring.copy.import|Code.gs 4bb3e9486eb6bb97|scoring.copy.import|インポート|—|インポート|Import|43462b8|承認|承認|採用|
|scoring.copy.export|Code.gs f6889b9279bea1cb|scoring.copy.export|エクスポート|—|エクスポート|Export|43462b8|承認|承認|採用|
|scoring.copy.exportSavedSettingsToJSONSave|Code.gs 128a39e8135219f9|scoring.copy.exportSavedSettingsToJSONSave|保存済みの設定をJSONファイルに保存します。編集中の設定は先に「設定を保存」で保存してください。テンプレート本体は別のテンプレパックに含まれます。|—|保存済みの設定をJSONファイルに保存します。編集中の設定は先に「設定を保存」で保存してください。テンプレート本体は別のテンプレパックに含まれます。|Export saved settings to JSON. Save your edits first. Templates are exported separately in template packs.|43462b8|承認|承認|採用|
|scoring.copy.exportOrImportGradingSettings|Code.gs 477c8345594a5f5d|scoring.copy.exportOrImportGradingSettings|採点設定のエクスポート/インポート|—|採点設定のエクスポート/インポート|Export or import grading settings|43462b8|承認|承認|採用|
|scoring.copy.saveSettings|Code.gs 5989fa1e114e4c4a|scoring.copy.saveSettings|設定を保存|—|設定を保存|Save settings|43462b8|承認|承認|採用|
|scoring.copy.openRulesSpreadsheet|Code.gs 934ffdcf01add2da|scoring.copy.openRulesSpreadsheet|ルール（設定用スプシ）を開く|—|ルール（設定用スプシ）を開く|Open rules spreadsheet|43462b8|承認|承認|採用|
|scoring.copy.prepareTemplateSheet|Code.gs 1f3a0106637513bc|scoring.copy.prepareTemplateSheet|採点テンプレシートを準備|—|採点テンプレシートを準備|Prepare template sheet|43462b8|承認|承認|採用|
|scoring.copy.editRules|Code.gs dc163d65b0233d79|scoring.copy.editRules|ルール編集|—|ルール編集|Edit rules|43462b8|承認|承認|採用|
|scoring.copy.reload|Code.gs e8adbada68aa257f|scoring.copy.reload|再読み込み|—|再読み込み|Reload|43462b8|承認|承認|採用|
|scoring.copy.reloadTemplates|Code.gs 8134a74f4e325f70|scoring.copy.reloadTemplates|テンプレ一覧を再読み込み|—|テンプレ一覧を再読み込み|Reload templates|43462b8|承認|承認|採用|
|scoring.copy.chooseATemplateForAutomaticComments|Code.gs db98184d146bb807|scoring.copy.chooseATemplateForAutomaticComments|自動講評に使うルールテンプレを選択|—|自動講評に使うルールテンプレを選択|Choose a template for automatic comments|43462b8|承認|承認|採用|
|scoring.copy.selectASavedTemplateToGenerate|Code.gs 65b23bdfbfe97d37|scoring.copy.selectASavedTemplateToGenerate|保存済みのテンプレートから1件を選びます。点数の入力に応じて講評を作成します。選択後は設定を保存してください。|—|保存済みのテンプレートから1件を選びます。点数の入力に応じて講評を作成します。選択後は設定を保存してください。|Select a saved template to generate comments from scores, then save the settings.|43462b8|承認|承認|採用|
|scoring.copy.gradingTemplate|Code.gs eedd5115e9ff4d75|scoring.copy.gradingTemplate|ルールテンプレ|—|ルールテンプレ|Grading template|43462b8|承認|承認|採用|
|scoring.copy.aboutGradingTemplates|Code.gs 4e5ce99e1d101490|scoring.copy.aboutGradingTemplates|ルールテンプレの説明|—|ルールテンプレの説明|About grading templates|43462b8|承認|承認|採用|
|scoring.copy.turretWarnsYouWhenSavingIf|Code.gs a9f90941c0a12b75|scoring.copy.turretWarnsYouWhenSavingIf|列の指定が不足している場合は、保存時に警告を表示します（動作自体は継続します）。|—|列の指定が不足している場合は、保存時に警告を表示します（動作自体は継続します）。|Turret warns you when saving if a destination column is missing. Other columns still work.|43462b8|承認|承認|採用|
|scoring.copy.onlyCheckedCommentsAppearAndCan|Code.gs 8f2675240808ff87|scoring.copy.onlyCheckedCommentsAppearAndCan|チェックした枠だけ、採点画面の「講評/改善点」を表示し、編集できるようにします。|—|チェックした枠だけ、採点画面の「講評/改善点」を表示し、編集できるようにします。|Only checked comments appear and can be edited in Grading.|43462b8|承認|承認|採用|
|scoring.copy.allowEditing|Code.gs 7af938f5663f9f46|scoring.copy.allowEditing|編集有効化|—|編集有効化|Allow editing|43462b8|承認|承認|採用|
|scoring.copy.aboutOutputColumns|Code.gs 03e678f4e202b7fb|scoring.copy.aboutOutputColumns|ルール出力の保存列の説明|—|ルール出力の保存列の説明|About output columns|43462b8|承認|承認|採用|
|scoring.copy.slot3|Code.gs 291cd1706719e6af|scoring.copy.slot3|（枠3）|—|（枠3）|Slot 3|43462b8|承認|承認|採用|
|scoring.copy.slot2|Code.gs 7624add2ebefe31f|scoring.copy.slot2|（枠2）|—|（枠2）|Slot 2|43462b8|承認|承認|採用|
|scoring.copy.slot1|Code.gs 49cb330fb705505b|scoring.copy.slot1|（枠1）|—|（枠1）|Slot 1|43462b8|承認|承認|採用|
|scoring.copy.onlyAssignedSlotsAreUsedLeave|Code.gs d39ef1cf7ba1888b|scoring.copy.onlyAssignedSlotsAreUsedLeave|指定した枠だけ使います。未使用の枠は空欄にできます。|—|指定した枠だけ使います。未使用の枠は空欄にできます。|Only assigned slots are used. Leave unused slots blank.|5d3c034|承認|承認|採用|
|scoring.copy.chooseDestinationHeadersForOutputs1|Code.gs 5053276837e235a9|scoring.copy.chooseDestinationHeadersForOutputs1|出力1〜3の書き込み先をヘッダ名で指定します（列移動に追従）。|—|出力1〜3の書き込み先をヘッダ名で指定します（列移動に追従）。|Choose destination headers for outputs 1–3. Turret follows them if columns move.|43462b8|承認|承認|採用|
|scoring.copy.commentColumnsUpTo3|Code.gs 796a6dd0a57407e3|scoring.copy.commentColumnsUpTo3|講評/改善点入力列（最大3）|—|講評/改善点入力列（最大3）|Comment columns (up to 3)|43462b8|承認|承認|採用|
|scoring.copy.aboutCommentColumns|Code.gs 647665c58de4391e|scoring.copy.aboutCommentColumns|講評の保存列の説明|—|講評の保存列の説明|About comment columns|43462b8|承認|承認|採用|
|scoring.copy.commentColumns|Code.gs 651a4d212822f6c1|scoring.copy.commentColumns|講評/改善点入力列|—|講評/改善点入力列|Comment columns|43462b8|承認|承認|採用|
|scoring.copy.useADifferentColumnForEach|Code.gs 4113df87555f8575|scoring.copy.useADifferentColumnForEach|同じ列は複数の採点枠に指定できません。|—|同じ列は複数の採点枠に指定できません。|Use a different column for each score.|43462b8|承認|承認|採用|
|scoring.copy.chooseAHeaderForEachSlot|Code.gs 8fba9c6e10773653|scoring.copy.chooseAHeaderForEachSlot|各枠でヘッダ名をプルダウンから選択します（列移動に追従）。未使用の枠は空欄にできます。|—|各枠でヘッダ名をプルダウンから選択します（列移動に追従）。未使用の枠は空欄にできます。|Choose a header for each slot. Turret follows it if the column moves. Leave unused slots blank.|43462b8|承認|承認|採用|
|scoring.copy.scoreColumns|Code.gs ecb0319b9790b458|scoring.copy.scoreColumns|採点列の指定|—|採点列の指定|Score columns|43462b8|承認|承認|採用|
|scoring.copy.aboutScoreColumns|Code.gs f250be810ac671a9|scoring.copy.aboutScoreColumns|点数の保存列の説明|—|点数の保存列の説明|About score columns|43462b8|承認|承認|採用|
|scoring.copy.scoreColumns2|Code.gs e354c0c1968ab536|scoring.copy.scoreColumns2|採点値入力列|—|採点値入力列|Score columns|43462b8|承認|承認|採用|
|scoring.copy.leaveUnusedSlotsBlank|Code.gs dac9717a2159bcb3|scoring.copy.leaveUnusedSlotsBlank|未使用の枠は空欄のままでOKです。|—|未使用の枠は空欄のままでOKです。|Leave unused slots blank.|43462b8|承認|承認|採用|
|scoring.copy.chooseTheHeadersToShowIn|Code.gs 269fcf69ca576482|scoring.copy.chooseTheHeadersToShowIn|採点画面に表示するヘッダ名をプルダウンから選択します（列移動に追従）。|—|採点画面に表示するヘッダ名をプルダウンから選択します（列移動に追従）。|Choose the headers to show in Grading. Turret follows them if columns move.|43462b8|承認|承認|採用|
|scoring.copy.displayedColumns|Code.gs 53e7f2a940484ace|scoring.copy.displayedColumns|表示列の指定|—|表示列の指定|Displayed columns|43462b8|承認|承認|採用|
|scoring.copy.aboutDisplayedColumns|Code.gs 50c5e990e02fb027|scoring.copy.aboutDisplayedColumns|回答の表示列の説明|—|回答の表示列の説明|About displayed columns|43462b8|承認|承認|採用|
|scoring.copy.columnsToDisplay|Code.gs eb56da7c30250e5a|scoring.copy.columnsToDisplay|採点画面表示列|—|採点画面表示列|Columns to display|43462b8|承認|承認|採用|
|scoring.copy.leaveBlankToHideNames|Code.gs ec38e8da4e96e123|scoring.copy.leaveBlankToHideNames|未指定の場合は表示されません。|—|未指定の場合は表示されません。|Leave blank to hide names.|43462b8|承認|承認|採用|
|scoring.copy.chooseAHeaderTurretFollowsIt|Code.gs 18769d9634f57b79|scoring.copy.chooseAHeaderTurretFollowsIt|ヘッダ名をプルダウンから選択します（列移動に追従）。|—|ヘッダ名をプルダウンから選択します（列移動に追従）。|Choose a header. Turret follows it if the column moves.|43462b8|承認|承認|採用|
|scoring.copy.studentNameColumn|Code.gs ee9fd2258b6bb5f7|scoring.copy.studentNameColumn|生徒名の列|—|生徒名の列|Student name column|43462b8|承認|承認|採用|
|scoring.copy.aboutStudentNames|Code.gs 39efe5d1effee74f|scoring.copy.aboutStudentNames|生徒名の列の説明|—|生徒名の列の説明|About student names|43462b8|承認|承認|採用|
|scoring.copy.thisIsIndependentOfTheFirst|Code.gs e08f6c70f89b8dea|scoring.copy.thisIsIndependentOfTheFirst|を使用します。開始行（採点対象）とは独立です。|—|を使用します。開始行（採点対象）とは独立です。|(separate from the first row to grade).|5d3c034|承認|承認|採用|
|scoring.copy.row1|Code.gs 153ad0d02b620c3e|scoring.copy.row1|1行目|—|1行目|row 1|43462b8|承認|承認|採用|
|scoring.copy.ifBlankTurretUses|Code.gs eaa9dba926c69797|scoring.copy.ifBlankTurretUses|未入力の場合は|—|未入力の場合は|If blank, Turret uses|43462b8|承認|承認|採用|
|scoring.copy.example|Code.gs 6168764479dad303|scoring.copy.example|例:|—|例:|Example|43462b8|承認|承認|採用|
|scoring.copy.thisRowSuppliesTheColumnNames|Code.gs 704fc9b21e3217a8|scoring.copy.thisRowSuppliesTheColumnNames|採点画面上段の見出し（表示列の項目名）として使う行番号です。|—|採点画面上段の見出し（表示列の項目名）として使う行番号です。|This row supplies the column names shown above the responses.|43462b8|承認|承認|採用|
|scoring.copy.headerRow|Code.gs 6be90d2240de8593|scoring.copy.headerRow|ヘッダ行|—|ヘッダ行|Header row|43462b8|承認|承認|採用|
|scoring.copy.aboutTheHeaderRow|Code.gs a6aa1d39c99e4b15|scoring.copy.aboutTheHeaderRow|ヘッダ行の説明|—|ヘッダ行の説明|About the header row|43462b8|承認|承認|採用|
|scoring.copy.compareResponsesFromTheSameStudent|Code.gs 0528dd37fa41418b|scoring.copy.compareResponsesFromTheSameStudent|同じ生徒・クラス・授業日の回答を比較します。授業日が不明な回答と未確認の重複は返却を保留します。比較画面で採用する回答を選んでください。|—|同じ生徒・クラス・授業日の回答を比較します。授業日が不明な回答と未確認の重複は返却を保留します。比較画面で採用する回答を選んでください。|Compare responses from the same student, class and date. Feedback stays on hold for unknown dates or unresolved repeats. Choose which responses to use in the comparison.|43462b8|承認|承認|採用|
|scoring.copy.repeatSubmissions|Code.gs ffa3c8dcba264c38|scoring.copy.repeatSubmissions|重複回答の判定|—|重複回答の判定|Repeat submissions|43462b8|承認|承認|採用|
|scoring.copy.aboutRepeatSubmissions|Code.gs 795bbefc8db36718|scoring.copy.aboutRepeatSubmissions|重複回答の判定の説明|—|重複回答の判定の説明|About repeat submissions|43462b8|承認|承認|採用|
|scoring.copy.classDateColumnForRepeatSubmissions|Code.gs a16b333396821ddb|scoring.copy.classDateColumnForRepeatSubmissions|授業日の列（重複判定）|—|授業日の列（重複判定）|Class date column for repeat submissions|43462b8|承認|承認|採用|
|scoring.copy.screenTitleThisBrowserOnly|Code.gs 254680154708aec6|scoring.copy.screenTitleThisBrowserOnly|画面タイトル（このブラウザのみ）|—|画面タイトル（このブラウザのみ）|Screen title (this browser only)|43462b8|承認|承認|採用|
|scoring.copy.chooseGradingColumnsAndCommentRules|Code.gs d91e2fbb27076931|scoring.copy.chooseGradingColumnsAndCommentRules|採点対象・列設定・講評ルールなどを変更します。|—|採点対象・列設定・講評ルールなどを変更します。|Choose grading columns and comment rules.|43462b8|承認|承認|採用|
|scoring.copy.closeSettings|Code.gs 84df83000015e4df|scoring.copy.closeSettings|設定を閉じる|—|設定を閉じる|Close settings|43462b8|承認|承認|採用|
|scoring.copy.responseSheetsComeFromManageDisplay|Code.gs d2976b3171ad21d8|scoring.copy.responseSheetsComeFromManageDisplay|回答先は管理画面の「設定 → フォームを準備」で登録します。ここで指定する表示列と入力列は全クラス共通です。生徒に返す列は「設定 → 列の設定」、本文は「設定 → メッセージ」で選びます。|—|回答先は管理画面の「設定 → フォームを準備」で登録します。ここで指定する表示列と入力列は全クラス共通です。生徒に返す列は「設定 → 列の設定」、本文は「設定 → メッセージ」で選びます。|Add response sheets under Settings → Prepare forms. The display and input columns you choose here apply to all classes. Choose what students receive under Settings → Set up columns and Settings → Message.|5d3c034|承認|承認|採用|
|scoring.copy.gradingSettings|Code.gs a57aeeb163e5e949|scoring.copy.gradingSettings|採点設定の適用範囲|—|採点設定の適用範囲|Grading settings|5d3c034|承認|承認|採用|
|scoring.copy.aboutGradingSettings|Code.gs 57604bdd92df92e2|scoring.copy.aboutGradingSettings|採点設定の適用範囲の説明|—|採点設定の適用範囲の説明|About grading settings|5d3c034|承認|承認|採用|
|scoring.copy.turretKeepsDraftsInThisBrowser|Code.gs 784ed8414f4f7ad1|scoring.copy.turretKeepsDraftsInThisBrowser|下書きはこのブラウザに残ります。約60秒入力が止まると下書きをシートに自動保存します。「まとめて保存」でもシートに反映できます。Classroomへの投稿は別の操作です。得点を空欄にすると既存値を保持し、講評を空欄にすると削除します。「入力をロック」で点数の編集を防ぎます。|—|下書きはこのブラウザに残ります。約60秒入力が止まると下書きをシートに自動保存します。「まとめて保存」でもシートに反映できます。Classroomへの投稿は別の操作です。得点を空欄にすると既存値を保持し、講評を空欄にすると削除します。「入力をロック」で点数の編集を防ぎます。|Turret keeps drafts in this browser and saves to the sheet after about 60 seconds without edits. Save all writes to the sheet. Posting to Classroom is separate. A blank score keeps the saved value. Clearing a comment deletes it. Use Lock entry to prevent edits.|5d3c034|承認|承認|採用|
|scoring.copy.savingGrades|Code.gs 0d7727cae18f0ef1|scoring.copy.savingGrades|採点入力の保存|—|採点入力の保存|Saving grades|5d3c034|承認|承認|採用|
|scoring.copy.aboutSavingGrades|Code.gs 2dc975b7d35332c7|scoring.copy.aboutSavingGrades|採点入力の保存の説明|—|採点入力の保存の説明|About saving grades|5d3c034|承認|承認|採用|
|scoring.copy.discardThisRowsDraftAndReload|Code.gs d366639749d71efd|scoring.copy.discardThisRowsDraftAndReload|この行の下書きを破棄して読み直す|—|この行の下書きを破棄して読み直す|Discard this row’s draft and reload|43462b8|承認|承認|採用|
|scoring.copy.recalculateThisComment|Code.gs d3bea924bae7aaaa|scoring.copy.recalculateThisComment|この枠を再評価（ルール）|—|この枠を再評価（ルール）|Recalculate this comment|43462b8|承認|承認|採用|
|scoring.copy.recalculateToGenerateAnEditableComment|Code.gs 902749564817ee0e|scoring.copy.recalculateToGenerateAnEditableComment|「再評価」ボタンで講評を生成します（必要なら編集）|—|「再評価」ボタンで講評を生成します（必要なら編集）|Recalculate to generate an editable comment|43462b8|承認|承認|採用|
|scoring.copy.commentsAndSuggestions|Code.gs 395526bea0034b1d|scoring.copy.commentsAndSuggestions|講評・改善点|—|講評・改善点|Comments and suggestions|43462b8|承認|承認|採用|
|scoring.copy.commentsAndSuggestionsUpTo3|Code.gs 06a2c25263f00a1b|scoring.copy.commentsAndSuggestionsUpTo3|講評・改善点（最大3枠）|—|講評・改善点（最大3枠）|Comments and suggestions (up to 3)|43462b8|承認|承認|採用|
|scoring.copy.currentRules2|Code.gs 198ac2241e85bd71|scoring.copy.currentRules2|現在のテンプレ条件|—|現在のテンプレ条件|Current rules|43462b8|承認|承認|採用|
|scoring.copy.lockTheScoreAbove|Code.gs aac57837fb5df15f|scoring.copy.lockTheScoreAbove|上の得点入力をロック|—|上の得点入力をロック|Lock the score field above|5d3c034|承認|承認|採用|
|scoring.copy.lockScoreEntry|Code.gs 2ef32783b7bc60de|scoring.copy.lockScoreEntry|得点入力をロック（5列）|—|得点入力をロック（5列）|Lock score entry for five slots|5d3c034|承認|承認|採用|
|scoring.copy.aBlankScoreKeepsTheValue|Code.gs ffe33a80f319305b|scoring.copy.aBlankScoreKeepsTheValue|空欄はシートの既存値を保持します|—|空欄はシートの既存値を保持します|A blank score keeps the value on the sheet|43462b8|承認|承認|採用|
|scoring.copy.slot5Label|Code.gs c2ee345b4f597961|scoring.copy.slot5Label|枠5の項目名|—|枠5の項目名|Slot 5 label|43462b8|承認|承認|採用|
|scoring.copy.slot5|Code.gs 3ce533475b73b1e5|scoring.copy.slot5|枠5|—|枠5|Slot 5|43462b8|承認|承認|採用|
|scoring.copy.slot4Label|Code.gs 6f6450f0a4cb0edc|scoring.copy.slot4Label|枠4の項目名|—|枠4の項目名|Slot 4 label|43462b8|承認|承認|採用|
|scoring.copy.slot4|Code.gs 53286287d4c6651f|scoring.copy.slot4|枠4|—|枠4|Slot 4|43462b8|承認|承認|採用|
|scoring.copy.slot3Label|Code.gs 61b2f34ff327b70d|scoring.copy.slot3Label|枠3の項目名|—|枠3の項目名|Slot 3 label|43462b8|承認|承認|採用|
|scoring.copy.slot32|Code.gs ea8a838d841e6ed6|scoring.copy.slot32|枠3|—|枠3|Slot 3|43462b8|承認|承認|採用|
|scoring.copy.slot2Label|Code.gs ef78faeac00a71f9|scoring.copy.slot2Label|枠2の項目名|—|枠2の項目名|Slot 2 label|43462b8|承認|承認|採用|
|scoring.copy.slot22|Code.gs d4d27c6ae10d1800|scoring.copy.slot22|枠2|—|枠2|Slot 2|43462b8|承認|承認|採用|
|scoring.copy.slot1Label|Code.gs 5680c8ab36fbcdc0|scoring.copy.slot1Label|枠1の項目名|—|枠1の項目名|Slot 1 label|43462b8|承認|承認|採用|
|scoring.copy.slot12|Code.gs 106c734cf3b51df4|scoring.copy.slot12|枠1|—|枠1|Slot 1|43462b8|承認|承認|採用|
|scoring.copy.criteriaAndScores|Code.gs 912eef644a07e81c|scoring.copy.criteriaAndScores|採点指標と得点入力|—|採点指標と得点入力|Criteria and scores|43462b8|承認|承認|採用|
|scoring.copy.gradingArea|Code.gs d89460c5a56ad369|scoring.copy.gradingArea|採点入力エリア|—|採点入力エリア|Grading area|43462b8|承認|承認|採用|
|scoring.copy.responsesScrollable|Code.gs 039574cfcf108335|scoring.copy.responsesScrollable|回答表示（スクロール）|—|回答表示（スクロール）|Responses (scrollable)|43462b8|承認|承認|採用|
|scoring.copy.openSettings|Code.gs d82d67ecb475ad7d|scoring.copy.openSettings|設定を開く|—|設定を開く|Open settings|43462b8|承認|承認|採用|
|scoring.copy.loadTheSelectedSheetAndStart|Code.gs a3c4f378242ba763|scoring.copy.loadTheSelectedSheetAndStart|シート/開始行を適用して読み込み|—|シート/開始行を適用して読み込み|Load the selected sheet and start row|43462b8|承認|承認|採用|
|scoring.copy.chooseARegisteredResponseSheetEnter|Code.gs 719a4e1891d830e2|scoring.copy.chooseARegisteredResponseSheetEnter|登録した回答シートを選び、開始行を指定して「適用」を押します。チェックを入れると末行から開始します。|—|登録した回答シートを選び、開始行を指定して「適用」を押します。チェックを入れると末行から開始します。|Choose a registered response sheet, enter the start row and select Load. Select Start at last row to begin at the end.|43462b8|承認|承認|採用|
|scoring.copy.sheetAndStartRow|Code.gs cbe94ad6d590bd72|scoring.copy.sheetAndStartRow|採点対象と開始行|—|採点対象と開始行|Sheet and start row|43462b8|承認|承認|採用|
|scoring.copy.aboutSheetAndStartRow|Code.gs 980c5a5bab6a0021|scoring.copy.aboutSheetAndStartRow|採点対象と開始行の説明|—|採点対象と開始行の説明|About sheet and start row|43462b8|承認|承認|採用|
|scoring.copy.startGradingAtTheLastRow|Code.gs 2835156bf73a94e1|scoring.copy.startGradingAtTheLastRow|シート末行から採点|—|シート末行から採点|Start grading at the last row|43462b8|承認|承認|採用|
|scoring.copy.startAtLastRow|Code.gs 1fb2756190537f44|scoring.copy.startAtLastRow|末行から開始|—|末行から開始|Start at last row|43462b8|承認|承認|採用|
|scoring.copy.startRow|Code.gs a50d4407e692b7ee|scoring.copy.startRow|開始行|—|開始行|Start row|5d3c034|承認|承認|採用|
|scoring.copy.firstRowToGrade|Code.gs 680d16f58fa2a9bf|scoring.copy.firstRowToGrade|最初に採点する行番号|—|最初に採点する行番号|First row to grade|5d3c034|承認|承認|採用|
|scoring.copy.sheet|Code.gs 260cf301f6224f9b|scoring.copy.sheet|シート|—|シート|Sheet|43462b8|承認|承認|採用|
|scoring.copy.chooseAResponseSheet2|Code.gs 2baf178dcf891def|scoring.copy.chooseAResponseSheet2|採点対象のシートを選択|—|採点対象のシートを選択|Choose a response sheet|43462b8|承認|承認|採用|
|scoring.copy.openResponseSpreadsheet|Code.gs 66695c42b3f59fa9|scoring.copy.openResponseSpreadsheet|採点対象スプレッドシートを開く|—|採点対象スプレッドシートを開く|Open response spreadsheet|43462b8|承認|承認|採用|
|scoring.copy.actions|Code.gs 08329f3d5ee3291a|scoring.copy.actions|操作|—|操作|Actions|43462b8|承認|承認|採用|
|scoring.copy.header|Code.gs 9c4c9ff84c577580|scoring.copy.header|/ ヘッダ:|—|/ ヘッダ:|/ Header|43462b8|承認|承認|採用|
|scoring.copy.row2|Code.gs deba95f5ba14268f|scoring.copy.row2|行:|—|行:|Row|43462b8|承認|承認|採用|
|scoring.copy.studentResponse|Code.gs 9aca71d0f24a2e19|scoring.copy.studentResponse|生徒の提出内容|—|生徒の提出内容|Student response|43462b8|承認|承認|採用|
|scoring.copy.saveAll|Code.gs 0ae80d3799dc2a18|scoring.copy.saveAll|：まとめて保存|—|：まとめて保存| — Save all|5d3c034|承認|承認|採用|
|scoring.copy.returnFromALabelToIts|Code.gs bcd65e6481bb1807|scoring.copy.returnFromALabelToIts|：ラベル編集中→スコアへ戻る|—|：ラベル編集中→スコアへ戻る| — Return from a label to its score|5d3c034|承認|承認|採用|
|scoring.copy.inCommentsGoToTheNext|Code.gs ee30b4f1b2d7ba3a|scoring.copy.inCommentsGoToTheNext|（講評/改善点）：下の枠へ（最後は採点へ戻る）|—|（講評/改善点）：下の枠へ（最後は採点へ戻る）| — In comments, go to the next field or back to scores after the last one|5d3c034|承認|承認|採用|
|scoring.copy.goToRules|Code.gs ea6aa5948cf8d793|scoring.copy.goToRules|：ルールへ|—|：ルールへ| — Go to rules|5d3c034|承認|承認|採用|
|scoring.copy.openGradingSpreadsheet|Code.gs 9160a1f54aa4dc4c|scoring.copy.openGradingSpreadsheet|：採点スプシへ|—|：採点スプシへ| — Open grading spreadsheet|5d3c034|承認|承認|採用|
|scoring.copy.recalculateAllScoresAndComments|Code.gs 41b9b2157c994b1b|scoring.copy.recalculateAllScoresAndComments|：スコア枠/講評欄をすべて再評価|—|：スコア枠/講評欄をすべて再評価| — Recalculate all scores and comments|5d3c034|承認|承認|採用|
|scoring.copy.editLabelOrReturnToScore|Code.gs 456bc29276414695|scoring.copy.editLabelOrReturnToScore|：ラベル編集 ⇄ スコアへ戻る|—|：ラベル編集 ⇄ スコアへ戻る| — Edit label or return to score|5d3c034|承認|承認|採用|
|scoring.copy.replaceASingleDigitScoreOr|Code.gs 709e1b721685f43c|scoring.copy.replaceASingleDigitScoreOr|：1桁専用の枠は押した数字に置換。ほかの枠は通常入力。得点の空欄は既存値を保持|—|：1桁専用の枠は押した数字に置換。ほかの枠は通常入力。得点の空欄は既存値を保持| — Replace a single-digit score or type normally in other fields. Leaving a score blank keeps its saved value.|5d3c034|承認|承認|採用|
|scoring.copy.nextScoreThenComments|Code.gs 1d187ae1328c53ba|scoring.copy.nextScoreThenComments|：次のスコア（右端→講評）|—|：次のスコア（右端→講評）| — Next score, then comments|5d3c034|承認|承認|採用|
|scoring.copy.switchResponseSheets|Code.gs d6f124157f560451|scoring.copy.switchResponseSheets|：採点対象シート移動|—|：採点対象シート移動| — Switch response sheets|5d3c034|承認|承認|採用|
|scoring.copy.moveBetweenScoresThenToComments|Code.gs 2cceb376b8b7e991|scoring.copy.moveBetweenScoresThenToComments|：スコア枠移動（右端→講評）|—|：スコア枠移動（右端→講評）| — Move between scores, then to comments|5d3c034|承認|承認|採用|
|scoring.copy.previousOrNextStudent|Code.gs 137f97429fc8938b|scoring.copy.previousOrNextStudent|：生徒（前/次）|—|：生徒（前/次）| — Previous or next student|5d3c034|承認|承認|採用|
|scoring.copy.keyboardShortcuts|Code.gs 68447e333196b4e1|scoring.copy.keyboardShortcuts|ショートカットの説明|—|ショートカットの説明|Keyboard shortcuts|43462b8|承認|承認|採用|
|scoring.copy.useThisWhenConnectingAnExisting|Code.gs 6f8530a77e0c1c5c|scoring.copy.useThisWhenConnectingAnExisting|既存フォームへの初回設定や、名前の数式を消したときの修復に使います。設定後は回答のクラスとメールアドレスで生徒一覧を参照し、スプシを閉じていても名前を自動表示します。通常は押す必要はありません。名簿と異なる既存名や独自数式がある場合は、変更せず該当行を案内します。回答・採点・コメントは保持します。未照合の場合は生徒一覧を確認してください。|—|既存フォームへの初回設定や、名前の数式を消したときの修復に使います。設定後は回答のクラスとメールアドレスで生徒一覧を参照し、スプシを閉じていても名前を自動表示します。通常は押す必要はありません。名簿と異なる既存名や独自数式がある場合は、変更せず該当行を案内します。回答・採点・コメントは保持します。未照合の場合は生徒一覧を確認してください。|Use this when connecting an existing form or restoring a deleted name formula. Turret looks up each student by class and email, even when the spreadsheet is closed. It leaves conflicting names and custom formulas unchanged and lists those rows. Responses, grades and comments are preserved. Check Students for unmatched addresses.|88bf523|承認|承認|採用|
|scoring.copy.aboutAutomaticNames|Code.gs 2ccb73be33c8b34f|scoring.copy.aboutAutomaticNames|名前の自動表示の説明|—|名前の自動表示の説明|About automatic names|88bf523|承認|承認|採用|
|setting.export.loadClassDates|Code.gs 5ea19b7b7635e80e|setting.export.loadClassDates|授業日一覧を読み込む|—|授業日一覧を読み込む|Load class dates|43462b8|承認|承認|採用|
|setting.export.chooseAnICSFileUpTo|Code.gs ef05cb456737fe3e|setting.export.chooseAnICSFileUpTo|ICSは2MB以内で指定してください。|—|ICSは2MB以内で指定してください。|Choose an ICS file up to 2 MB.|43462b8|承認|承認|採用|
|setting.export.chooseTheValueToExport|Code.gs 61ff0b8202c2fc49|setting.export.chooseTheValueToExport|出力する値を選んでください。|—|出力する値を選んでください。|Choose the value to export.|43462b8|承認|承認|採用|
|setting.export.chooseAClassDateAnd1|Code.gs fe20bb9113af36ed|setting.export.chooseAClassDateAnd1|授業日と1〜20の回数を指定してください。|—|授業日と1〜20の回数を指定してください。|Choose a class date and 1–20 sessions.|43462b8|承認|承認|採用|
|setting.export.save|Code.gs 85da2ad4dd608385|setting.export.save|{filename}を保存|filename|{filename}を保存|Save {filename}|5d3c034|承認|承認|採用|
|setting.export.download|Code.gs 3d14ef10aa82293a|setting.export.download|{format}をダウンロード|format|{format}をダウンロード|Download {format}|5d3c034|承認|承認|採用|
|setting.export.theGradesWillBeSavedTo|Code.gs 51a1e707fb677574|setting.export.theGradesWillBeSavedTo|<br>成績ファイルをこのPCに保存します。|—|<br>成績ファイルをこのPCに保存します。|<br>The grades will be saved to this PC.|5d3c034|承認|承認|採用|
|setting.export.students|Code.gs fbf524403837189c|setting.export.students|人|—|人| students|43462b8|承認|承認|採用|
|setting.export.confirmExport|Code.gs b8aee29b1b153891|setting.export.confirmExport|{format}出力の確認|format|{format}出力の確認|Confirm {format} export|5d3c034|承認|承認|採用|
|setting.export.gradeExportSettingsJSONCreated|Code.gs dec705c65223b79f|setting.export.gradeExportSettingsJSONCreated|成績出力設定のJSONを作成しました。|—|成績出力設定のJSONを作成しました。|Grade export settings JSON created.|43462b8|承認|承認|採用|
|setting.export.delete|Code.gs 62c1c1f07dea5f65|setting.export.delete|削除する|—|削除する|Delete|43462b8|承認|承認|採用|
|setting.export.theWorkingDraftAndOriginalResponses|Code.gs 06832d696d97dc26|setting.export.theWorkingDraftAndOriginalResponses|作業下書きと元回答は残します。|—|作業下書きと元回答は残します。|The working draft and original responses will remain.|43462b8|承認|承認|採用|
|setting.export.deletePreset|Code.gs 9a744d1ebbf11298|setting.export.deletePreset|プリセットを削除|—|プリセットを削除|Delete preset|43462b8|承認|承認|採用|
|setting.export.chooseAPreset|Code.gs f425f2b066741ebb|setting.export.chooseAPreset|プリセットを選択してください。|—|プリセットを選択してください。|Choose a preset.|43462b8|承認|承認|採用|
|setting.export.presetSaved|Code.gs da0458be08827ead|setting.export.presetSaved|プリセットを保存しました。|—|プリセットを保存しました。|Preset saved.|43462b8|承認|承認|採用|
|setting.export.draftSaved|Code.gs 50da390bcf126d56|setting.export.draftSaved|作業下書きを保存しました。|—|作業下書きを保存しました。|Draft saved.|43462b8|承認|承認|採用|
|setting.export.assignAResponseToEachOf|Code.gs 1a7f0ea7200fcad7|setting.export.assignAResponseToEachOf|1回目と2回目にそれぞれ回答を割り当ててください。|—|1回目と2回目にそれぞれ回答を割り当ててください。|Assign a response to each of the two sessions.|43462b8|承認|承認|採用|
|setting.export.chooseTheClassDateAndGrade|Code.gs d812d9e2799bc7e4|setting.export.chooseTheClassDateAndGrade|授業日と成績の列を選んでください。|—|授業日と成績の列を選んでください。|Choose the class date and grade columns.|43462b8|承認|承認|採用|
|setting.export.chooseAClass|Code.gs cde1bf7f4722cdc5|setting.export.chooseAClass|クラスを選択してください。|—|クラスを選択してください。|Choose a class.|43462b8|承認|承認|採用|
|setting.export.discardUnsavedInput|Code.gs 03b68aec90061f8b|setting.export.discardUnsavedInput|未保存の入力を破棄します。|—|未保存の入力を破棄します。|Discard unsaved input.|43462b8|承認|承認|採用|
|setting.export.reloadSavedSettings|Code.gs fc2c1458a2369cef|setting.export.reloadSavedSettings|保存済みを再読み込み|—|保存済みを再読み込み|Reload saved settings|43462b8|承認|承認|採用|
|setting.export.draftSaved2|Code.gs c2739b5a6c821c49|setting.export.draftSaved2|下書き保存済み|—|下書き保存済み|Draft saved|43462b8|承認|承認|採用|
|setting.export.chooseACorrectedDate|Code.gs 1bd9802b4a46e566|setting.export.chooseACorrectedDate| の補正先の日付を指定してください。|—| の補正先の日付を指定してください。| — choose a corrected date.|5d3c034|承認|承認|採用|
|setting.export.unknownDate|Code.gs 09626862d418f960|setting.export.unknownDate|日付不明|—|日付不明|Unknown date|5d3c034|承認|承認|採用|
|setting.export.assignAtMostOneResponseTo|Code.gs 529fa5f234002e45|setting.export.assignAtMostOneResponseTo| の授業回を確認してください。同じ回には1件だけ割り当てられます。|—| の授業回を確認してください。同じ回には1件だけ割り当てられます。| — assign at most one response to each session.|43462b8|承認|承認|採用|
|setting.export.chooseAnActionForEachResponse|Code.gs d756659124b1de95|setting.export.chooseAnActionForEachResponse| の各回答の扱いを選択してください。|—| の各回答の扱いを選択してください。| — choose an action for each response.|43462b8|承認|承認|採用|
|setting.export.checkComplete|Code.gs a2c8960269300596|setting.export.checkComplete|確認が完了しました。|—|確認が完了しました。|Check complete.|43462b8|承認|承認|採用|
|setting.export.applyYourPendingEditsFirst|Code.gs 56a71c53ab54f8a3|setting.export.applyYourPendingEditsFirst|未適用の入力があります。|—|未適用の入力があります。|Apply your pending edits first.|43462b8|承認|承認|採用|
|setting.export.useImportedDecision|Code.gs e18a8cd2cf271e7c|setting.export.useImportedDecision|読み込んだ判断を使う|—|読み込んだ判断を使う|Use imported decision|43462b8|承認|承認|採用|
|setting.export.keepCurrentDecision|Code.gs 31d72395c621baf8|setting.export.keepCurrentDecision|現在の判断を保持|—|現在の判断を保持|Keep current decision|43462b8|承認|承認|採用|
|setting.export.chooseWhichToKeep|Code.gs 93f3f4f9bc370f07|setting.export.chooseWhichToKeep|どちらを使うか選択|—|どちらを使うか選択|Choose which to keep|43462b8|承認|承認|採用|
|setting.export.imported|Code.gs 6b2d484745582f06|setting.export.imported|読み込み：|—|読み込み：|Imported • |43462b8|承認|承認|採用|
|setting.export.current|Code.gs 7e204862ffee9d50|setting.export.current|現在：|—|現在：|Current • |43462b8|承認|承認|採用|
|setting.export.reviewExport|Code.gs 953f514575e5ae5d|setting.export.reviewExport|{format}出力の確認へ →|format|{format}出力の確認へ →|Review {format} export →|5d3c034|承認|承認|採用|
|setting.export.checkedNoErrors|Code.gs 7d9ec1828765c412|setting.export.checkedNoErrors|✓ 確認済み・エラー 0件|—|✓ 確認済み・エラー 0件|✓ Checked, no errors|5d3c034|承認|承認|採用|
|setting.export.reviewThePreExportCheck|Code.gs 8daf9d21357d4f84|setting.export.reviewThePreExportCheck|出力前チェックで再確認してください。|—|出力前チェックで再確認してください。|Review your selections in Check grades before exporting.|5d3c034|承認|承認|採用|
|setting.export.uTF8WithBOM|Code.gs 6b41b361c26a9ab8|setting.export.uTF8WithBOM|文字コード　UTF-8（BOM付き）|—|文字コード　UTF-8（BOM付き）|UTF-8 with BOM|5d3c034|承認|承認|採用|
|setting.export.cSVFilesWillBeCombinedInto|Code.gs 01718bdf6bb76d72|setting.export.cSVFilesWillBeCombinedInto|つのCSVをZIPにまとめます。|—|つのCSVをZIPにまとめます。| CSV files will be combined into one ZIP.|5d3c034|承認|承認|採用|
|setting.export.eachClassSessionHasItsOwn|Code.gs cca21d3e0516bd0b|setting.export.eachClassSessionHasItsOwn|授業が複数回ある日は回ごとに列を分けます。|—|授業が複数回ある日は回ごとに列を分けます。|Each class session has its own column.|43462b8|承認|承認|採用|
|setting.export.exportFiles|Code.gs b5def124c10a1dcc|setting.export.exportFiles|出力ファイル|—|出力ファイル|Export files|5d3c034|承認|承認|採用|
|setting.export.setSessionsForThisDate|Code.gs 1ed997981c26b992|setting.export.setSessionsForThisDate|この日の授業回数を設定|—|この日の授業回数を設定|Set sessions for this date|43462b8|承認|承認|採用|
|setting.export.sessions|Code.gs 2a10969385f15eeb|setting.export.sessions|授業回数|—|授業回数|Sessions|43462b8|承認|承認|採用|
|setting.export.classDate|Code.gs c5963795b4ddab24|setting.export.classDate|授業日|—|授業日|Class date|5d3c034|承認|承認|採用|
|setting.export.setTheNumberOfSessionsFor|Code.gs f5a770313ae798c9|setting.export.setTheNumberOfSessionsFor|クラス共通の授業回数を設定|—|クラス共通の授業回数を設定|Set the number of sessions for this class|43462b8|承認|承認|採用|
|setting.export.correctIndividualDatesIncludingTyposThat|Code.gs afaaeadc0156e4cc|setting.export.correctIndividualDatesIncludingTyposThat|回答ごとに日付を手動修正（正しい日付に見える入力ミスも修正できます）|—|回答ごとに日付を手動修正（正しい日付に見える入力ミスも修正できます）|Correct individual dates, including typos that look like valid dates|43462b8|承認|承認|採用|
|setting.export.nothingToReviewInThisStep|Code.gs 121f23e152fd7ee4|setting.export.nothingToReviewInThisStep|この手順で確認が必要なものはありません。|—|この手順で確認が必要なものはありません。|Nothing to review in this step.|43462b8|承認|承認|採用|
|setting.export.applyChangesForThisClass|Code.gs a4e86dac583d78a0|setting.export.applyChangesForThisClass|このクラスの入力をまとめて適用|—|このクラスの入力をまとめて適用|Apply changes for this class|43462b8|承認|承認|採用|
|setting.export.individualAndBulkChanges|Code.gs bf91042f5628295d|setting.export.individualAndBulkChanges|個別補正・一括操作|—|個別補正・一括操作|Individual and bulk changes|43462b8|承認|承認|採用|
|setting.export.classToReview|Code.gs 76844a93f8e9d43d|setting.export.classToReview|確認するクラス|—|確認するクラス|Class to review|43462b8|承認|承認|採用|
|setting.export.total|Code.gs 0286632cbb1d10eb|setting.export.total|{count}件|count|{count}件|{count}|88bf523|承認|承認|採用|
|setting.export.savedDecisions|Code.gs d03760f87f256ad7|setting.export.savedDecisions|対応済みの判断|—|対応済みの判断|Saved decisions|88bf523|承認|承認|採用|
|setting.export.markedAsScheduled|Code.gs 12b045557d355f0f|setting.export.markedAsScheduled|予定内に設定|—|予定内に設定|Marked as scheduled|5d3c034|承認|承認|採用|
|setting.export.markedAsExtra|Code.gs e45f3db16ffd479b|setting.export.markedAsExtra|予定外に設定|—|予定外に設定|Marked as unscheduled|5d3c034|承認|承認|採用|
|setting.export.detail|Code.gs c1b478ca80450ffb|setting.export.detail| を|—| を| — |5d3c034|承認|承認|採用|
|setting.export.dateCorrected|Code.gs 828c376254d2515e|setting.export.dateCorrected|　日付を補正|—|　日付を補正| — date corrected|43462b8|承認|承認|採用|
|setting.export.keepAsExtra|Code.gs d8b4132ed33b71ab|setting.export.keepAsExtra|　予定外として残す|—|　予定外として残す| — keep as unscheduled|5d3c034|承認|承認|採用|
|setting.export.responseSelected|Code.gs e479efed6833183a|setting.export.responseSelected| の回答を採用|—| の回答を採用| — response selected|43462b8|承認|承認|採用|
|setting.export.splitSessions|Code.gs bc0fea2aafdb0cfb|setting.export.splitSessions|授業回を分割|—|授業回を分割|Split sessions|43462b8|承認|承認|採用|
|setting.export.undo|Code.gs bdc9ec1ba8feccb3|setting.export.undo|取り消す|—|取り消す|Undo|5d3c034|承認|承認|採用|
|setting.export.exportPreview|Code.gs 220cab84bbd8de52|setting.export.exportPreview|出力プレビューへ|—|出力プレビューへ|Export preview|43462b8|承認|承認|採用|
|setting.export.sheet|Code.gs e0c68ee9568ebc06|setting.export.sheet|対象シート|—|対象シート|Sheet|5d3c034|承認|承認|採用|
|setting.export.action|Code.gs 6e2d1eb13c7f0714|setting.export.action|対応|—|対応|Action|5d3c034|承認|承認|採用|
|setting.export.grade|Code.gs 4383604125025f0b|setting.export.grade|評価|—|評価|Grade|5d3c034|承認|承認|採用|
|setting.export.response|Code.gs 7bbe4e297e0f0b18|setting.export.response|回答の内容|—|回答の内容|Response|5d3c034|承認|承認|採用|
|setting.export.submitted|Code.gs 2678d0cf054078e7|setting.export.submitted|提出日時|—|提出日時|Submitted|5d3c034|承認|承認|採用|
|setting.export.student|Code.gs fc5580c1e9916d6b|setting.export.student|生徒名|—|生徒名|Student|5d3c034|承認|承認|採用|
|setting.export.classes|Code.gs ebd5a359e7f462d1|setting.export.classes|クラス|—|クラス|classes|5d3c034|承認|承認|採用|
|setting.export.reason|Code.gs 10bad7c08a7757e1|setting.export.reason|確認理由|—|確認理由|Reason|5d3c034|承認|承認|採用|
|setting.export.more|Code.gs 00a6986b6a6cb737|setting.export.more| ほか|—| ほか| more|88bf523|承認|承認|採用|
|setting.export.schedule|Code.gs e233dff575762a75|setting.export.schedule|授業予定|—|授業予定|Schedule|88bf523|承認|承認|採用|
|setting.export.responsesToReview|Code.gs fa24516c0439bd14|setting.export.responsesToReview|確認が必要な回答|—|確認が必要な回答|Responses to review|88bf523|承認|承認|採用|
|setting.export.correctOnlyDateTyposAndSelect|Code.gs e3823d7d90664327|setting.export.correctOnlyDateTyposAndSelect|日付の誤記だけ直して「情報更新」を押してください。予定外の授業は「予定外に残す」を選び、重複は授業回に合わせて回答を採用します。|—|日付の誤記だけ直して「情報更新」を押してください。予定外の授業は「予定外に残す」を選び、重複は授業回に合わせて回答を採用します。|Correct only date typos and select Refresh. Choose Keep as unscheduled for unscheduled classes. For repeat submissions, choose one response per session.|5d3c034|承認|承認|採用|
|setting.export.applyPendingEditsUnderIndividualAnd|Code.gs 3ab7c23dc1be3521|setting.export.applyPendingEditsUnderIndividualAnd|未適用の入力があります。個別補正・一括操作で適用してください。|—|未適用の入力があります。個別補正・一括操作で適用してください。|Apply pending edits under Individual and bulk changes.|43462b8|承認|承認|採用|
|setting.export.splitSessions2|Code.gs a5d602658dc0227b|setting.export.splitSessions2|授業回を分ける ▾|—|授業回を分ける ▾|Split sessions ▾|5d3c034|承認|承認|採用|
|setting.export.close|Code.gs 47dc208f605be035|setting.export.close|閉じる ▴|—|閉じる ▴|Close ▴|5d3c034|承認|承認|採用|
|setting.export.showDetails|Code.gs 98c5afd1cc748922|setting.export.showDetails|内容を表示|—|内容を表示|Show details|5d3c034|承認|承認|採用|
|setting.export.blank|Code.gs 1328f4d41174b73e|setting.export.blank|空欄|—|空欄|Blank|5d3c034|承認|承認|採用|
|setting.export.reviewIndividually|Code.gs 4999832545d5e19c|setting.export.reviewIndividually|個別補正で確認|—|個別補正で確認|Review individually|43462b8|承認|承認|採用|
|setting.export.useThisResponse|Code.gs 8080f767bf60b19c|setting.export.useThisResponse|この回答を採用|—|この回答を採用|Use this response|43462b8|承認|承認|採用|
|setting.export.assignSession|Code.gs 14d3f46921afdc4e|setting.export.assignSession|授業回を指定|—|授業回を指定|Assign session|43462b8|承認|承認|採用|
|setting.export.keepAsExtra2|Code.gs d5470a1fe984acca|setting.export.keepAsExtra2|予定外に残す|—|予定外に残す|Keep as unscheduled|5d3c034|承認|承認|採用|
|setting.export.correctOnSheet|Code.gs 05cb7ee88616b3da|setting.export.correctOnSheet|シートで修正|—|シートで修正|Correct on sheet|43462b8|承認|承認|採用|
|setting.export.reviewSelection|Code.gs d49e07c8e7e615d3|setting.export.reviewSelection|採否の再確認|—|採否の再確認|Review selection|43462b8|承認|承認|採用|
|setting.export.sessionNeeded|Code.gs 46b7e83ed7b49983|setting.export.sessionNeeded|授業回未定|—|授業回未定|Session needed|43462b8|承認|承認|採用|
|setting.export.reviewCorrection|Code.gs 80990afc07a58592|setting.export.reviewCorrection|補正の再確認|—|補正の再確認|Review correction|43462b8|承認|承認|採用|
|setting.export.useThisValue|Code.gs 74adb577fba8d058|setting.export.useThisValue|この値を使う|—|この値を使う|Use this value|43462b8|承認|承認|採用|
|setting.export.chooseAValue|Code.gs 7ee523c3ffa10c0f|setting.export.chooseAValue|値を選択|—|値を選択|Choose a value|43462b8|承認|承認|採用|
|setting.export.repeatSubmission|Code.gs 594a9ddabc848a59|setting.export.repeatSubmission|同日重複|—|同日重複|Repeat submission|43462b8|承認|承認|採用|
|setting.export.afterSubmissionDate|Code.gs db90739484487be1|setting.export.afterSubmissionDate|提出日より後|—|提出日より後|After submission date|43462b8|承認|承認|採用|
|setting.export.unscheduled|Code.gs 2b9747fa90b24d8d|setting.export.unscheduled|授業予定外|—|授業予定外|Unscheduled|43462b8|承認|承認|採用|
|setting.export.selectRefreshInThePreExport|Code.gs f99854d89af2e9e2|setting.export.selectRefreshInThePreExport|出力前チェックで情報更新してください。|—|出力前チェックで情報更新してください。|Select Refresh in Check grades.|5d3c034|承認|承認|採用|
|setting.export.confirmSessions|Code.gs a7558294249310ed|setting.export.confirmSessions|授業回を確定|—|授業回を確定|Confirm sessions|43462b8|承認|承認|採用|
|setting.export.assignASessionEvenForStudents|Code.gs d9c69bfbda4994fb|setting.export.assignASessionEvenForStudents|回答が1件の生徒も含めて、授業回を選択してください。|—|回答が1件の生徒も含めて、授業回を選択してください。|Assign a session even for students with just one submission.|43462b8|承認|承認|採用|
|setting.export.classSession|Code.gs 752c185973264a85|setting.export.classSession|授業回|—|授業回|Class session|43462b8|承認|承認|採用|
|setting.export.exclude|Code.gs d0f64f74d3ff4012|setting.export.exclude|除外|—|除外|Exclude|43462b8|承認|承認|採用|
|setting.export.session2|Code.gs 193c27b0c99b1ac4|setting.export.session2|② 2回目|—|② 2回目|Session 2|5d3c034|承認|承認|採用|
|setting.export.session1|Code.gs 35369f9ab6c98fd7|setting.export.session1|① 1回目|—|① 1回目|Session 1|5d3c034|承認|承認|採用|
|setting.export.chooseASession|Code.gs 31418cbb824645a9|setting.export.chooseASession|授業回を選択|—|授業回を選択|Choose a session|43462b8|承認|承認|採用|
|setting.export.responseSheet|Code.gs a3c870c995d9161f|setting.export.responseSheet|回答シートへ ↗|—|回答シートへ ↗|Response sheet ↗|43462b8|承認|承認|採用|
|setting.export.skipICS|Code.gs 42954aee726f355d|setting.export.skipICS|ICSを使わない|—|ICSを使わない|Skip ICS|88bf523|承認|承認|採用|
|setting.export.iCSFile|Code.gs a09cddc38c39b444|setting.export.iCSFile|ICSファイル|—|ICSファイル|ICS file|88bf523|承認|承認|採用|
|setting.export.useIndividualEventsInJapanTime|Code.gs c5c3738cda2d28f9|setting.export.useIndividualEventsInJapanTime|個別予定の日本時間・UTCに対応。繰り返し指定は個別予定に展開して書き出してください。|—|個別予定の日本時間・UTCに対応。繰り返し指定は個別予定に展開して書き出してください。|Use individual events in Japan time or UTC. Expand recurring events before exporting.|88bf523|承認|承認|採用|
|setting.export.matchingEventTitle|Code.gs 3a5e119e88001009|setting.export.matchingEventTitle|対応する授業名|—|対応する授業名|Matching event title|88bf523|承認|承認|採用|
|setting.export.matchICSEventsToClasses|Code.gs 77ba79cdcabd8343|setting.export.matchICSEventsToClasses|ICSとクラスの対応|—|ICSとクラスの対応|Match ICS events to classes|88bf523|承認|承認|採用|
|setting.export.iCSIsOptionalSavedEvents|Code.gs 24fdb9126fff408f|setting.export.iCSIsOptionalSavedEvents|ICSは任意です。読み込まなくても出力できます。現在の保存日程：|—|ICSは任意です。読み込まなくても出力できます。現在の保存日程：|ICS is optional. Saved events — |88bf523|承認|承認|採用|
|setting.export.runPreExportCheck|Code.gs 7b0299a9e0dcfbea|setting.export.runPreExportCheck|出力前チェックを実行|—|出力前チェックを実行|Check grades|5d3c034|承認|承認|採用|
|setting.export.blankCellsRepresentMissingValuesThe|Code.gs cef9db585ac47eca|setting.export.blankCellsRepresentMissingValuesThe|未回答の場合と、選んだ評価列に値がない場合は空欄です。チェック時に回答シートの授業日セルを色付けします。|—|未回答の場合と、選んだ評価列に値がない場合は空欄です。チェック時に回答シートの授業日セルを色付けします。|Cells are blank if there’s no response or the selected grade column is empty. The check highlights class dates on response sheets.|5d3c034|承認|承認|採用|
|setting.export.exampleWithFictionalData|Code.gs e204c8fceb13df5a|setting.export.exampleWithFictionalData|／ 表示例（架空データ）|—|／ 表示例（架空データ）| / Example with fictional data|43462b8|承認|承認|採用|
|setting.export.sampleExport|Code.gs 43f935390513b256|setting.export.sampleExport|出力イメージ|—|出力イメージ|Sample export|43462b8|承認|承認|採用|
|setting.export.review|Code.gs d7286abaf059180f|setting.export.review|要確認|—|要確認|Review|43462b8|承認|承認|採用|
|setting.export.sampleResponse|Code.gs 14ccb07557ca630a|setting.export.sampleResponse|回答例|—|回答例|Sample response|43462b8|承認|承認|採用|
|setting.export.samRivera|Code.gs f300981e6e5963aa|setting.export.samRivera|佐伯 悠|—|佐伯 悠|Sam Rivera|43462b8|承認|承認|採用|
|setting.export.alexLee|Code.gs 54861598896070ac|setting.export.alexLee|青木 葵|—|青木 葵|Alex Lee|43462b8|承認|承認|採用|
|setting.export.addColumn|Code.gs e462f4057d26f1ce|setting.export.addColumn|＋ 列を追加|—|＋ 列を追加|+ Add column|43462b8|承認|承認|採用|
|setting.export.leadingColumns|Code.gs abd54bef561421fb|setting.export.leadingColumns|先頭に置く列|—|先頭に置く列|Leading columns|43462b8|承認|承認|採用|
|setting.export.rosterOrder|Code.gs 0ae00080e2cde4a5|setting.export.rosterOrder|生徒一覧の掲載順|—|生徒一覧の掲載順|Roster order|43462b8|承認|承認|採用|
|setting.export.studentNumberBlanksLast|Code.gs 31efaf31837efbc2|setting.export.studentNumberBlanksLast|出席番号の昇順（空欄は末尾）|—|出席番号の昇順（空欄は末尾）|Student number (blanks last)|43462b8|承認|承認|採用|
|setting.export.nameAscendingNumericOrder|Code.gs 5564ad73d619c404|setting.export.nameAscendingNumericOrder|名前の昇順（数字順に対応）|—|名前の昇順（数字順に対応）|Name (ascending, numeric order)|43462b8|承認|承認|採用|
|setting.export.studentOrder|Code.gs c58728d0046fb79b|setting.export.studentOrder|生徒の並び順|—|生徒の並び順|Student order|43462b8|承認|承認|採用|
|setting.export.gradeColumn|Code.gs d6b642e8a512a627|setting.export.gradeColumn|成績として出す列|—|成績として出す列|Grade column|43462b8|承認|承認|採用|
|setting.export.responseSheetColumns|Code.gs f15435d283e0df0a|setting.export.responseSheetColumns|回答シートから使う列|—|回答シートから使う列|Response sheet columns|43462b8|承認|承認|採用|
|setting.export.classDateColumn|Code.gs 087228dded2b4290|setting.export.classDateColumn|授業日の列|—|授業日の列|Class date column|43462b8|承認|承認|採用|
|setting.export.columnsAndOrder|Code.gs 52847c5b32f842fa|setting.export.columnsAndOrder|列と並び順へ|—|列と並び順へ|Columns and order|43462b8|承認|承認|採用|
|setting.export.leaveDatesBlankForNoLimit|Code.gs 541910c5a2a609fe|setting.export.leaveDatesBlankForNoLimit|空欄は制限なし。日付不明の回答は期間にかかわらずチェックします。|—|空欄は制限なし。日付不明の回答は期間にかかわらずチェックします。|Leave dates blank for no limit. Unknown dates are always checked.|43462b8|承認|承認|採用|
|setting.export.blankForNoLimit|Code.gs 9d6fa3ef32b290d7|setting.export.blankForNoLimit|（空欄は制限なし）|—|（空欄は制限なし）|(blank for no limit)|43462b8|承認|承認|採用|
|setting.export.endDate|Code.gs e57ea08d9d24d50c|setting.export.endDate|終了日|—|終了日|End date|43462b8|承認|承認|採用|
|setting.export.startDate|Code.gs 103ae95f306946f5|setting.export.startDate|開始日|—|開始日|Start date|43462b8|承認|承認|採用|
|setting.export.useAllDates|Code.gs b70ee85c329221c1|setting.export.useAllDates|全期間にする|—|全期間にする|Use all dates|43462b8|承認|承認|採用|
|setting.export.dateRange|Code.gs bd4baad09989ea03|setting.export.dateRange|対象期間|—|対象期間|Date range|43462b8|承認|承認|採用|
|setting.export.responseSheets|Code.gs ad758c9f8f52a302|setting.export.responseSheets|回答シート|—|回答シート|Response sheets|5d3c034|承認|承認|採用|
|setting.export.students2|Code.gs aaf0c341c15dee53|setting.export.students2|対象生徒|—|対象生徒|Students|5d3c034|承認|承認|採用|
|setting.export.responsesAllDates|Code.gs 37db4ffbf6534de7|setting.export.responsesAllDates|回答行数（全期間）|—|回答行数（全期間）|Responses (all dates)|5d3c034|承認|承認|採用|
|setting.export.selectAll|Code.gs 8c07db5583bc52c5|setting.export.selectAll|すべて選択|—|すべて選択|Select all|5d3c034|承認|承認|採用|
|setting.export.clearSelection|Code.gs 346546fb5b49fe3d|setting.export.clearSelection|選択を解除|—|選択を解除|Clear selection|5d3c034|承認|承認|採用|
|setting.export.selected|Code.gs 7edcf3ac3710fb19|setting.export.selected|選択中|—|選択中| selected|5d3c034|承認|承認|採用|
|setting.export.importJSON|Code.gs cdff9dcfe3234ee2|setting.export.importJSON|JSONを読み込む|—|JSONを読み込む|Import JSON|43462b8|承認|承認|採用|
|setting.export.gradeExportSettingsJSON|Code.gs 284693f0f3a214b2|setting.export.gradeExportSettingsJSON|成績出力設定のJSON入出力|—|成績出力設定のJSON入出力|Grade export settings (JSON)|43462b8|承認|承認|採用|
|setting.export.draftPending|Code.gs 59322c597361be63|setting.export.draftPending|下書き保存待ち|—|下書き保存待ち|Draft pending|43462b8|承認|承認|採用|
|setting.export.saveDraft|Code.gs 7f8e24591eb17397|setting.export.saveDraft|下書きを保存|—|下書きを保存|Save draft|43462b8|承認|承認|採用|
|setting.export.includeClassesAndDatesInThe|Code.gs ccc8a5b0a803e807|setting.export.includeClassesAndDatesInThe|対象クラス・期間もプリセットに含める|—|対象クラス・期間もプリセットに含める|Include classes and dates in the preset|43462b8|承認|承認|採用|
|setting.export.saveAs|Code.gs 25fd8bdaa0f14a0d|setting.export.saveAs|別名保存|—|別名保存|Save as|43462b8|承認|承認|採用|
|setting.export.presetName|Code.gs b97e80adb2491444|setting.export.presetName|プリセット名|—|プリセット名|Preset name|43462b8|承認|承認|採用|
|setting.export.load|Code.gs 039370a0f4cf86bd|setting.export.load|呼び出す|—|呼び出す|Load|43462b8|承認|承認|採用|
|setting.export.chooseAPreset2|Code.gs dc6ef8aa17e45df3|setting.export.chooseAPreset2|プリセットを選択|—|プリセットを選択|Choose a preset|43462b8|承認|承認|採用|
|setting.export.chooseClassesAndAClassDate|Code.gs a2094384abe9d81a|setting.export.chooseClassesAndAClassDate|出力するクラスと授業日の範囲を選びます。変更は下書きに自動保存されます。|—|出力するクラスと授業日の範囲を選びます。変更は下書きに自動保存されます。|Choose classes and a class date range. Changes are automatically saved as a draft.|43462b8|承認|承認|採用|
|setting.export.exportSteps|Code.gs 89e752bc8740162a|setting.export.exportSteps|出力の手順|—|出力の手順|Export steps|43462b8|承認|承認|採用|
|setting.export.backToCheck|Code.gs 746841c7fa272313|setting.export.backToCheck|出力前チェックへ戻る|—|出力前チェックへ戻る|Back to check|43462b8|承認|承認|採用|
|setting.export.classSchedule|Code.gs a15d4f875b6863c2|setting.export.classSchedule|授業予定の設定 |—|授業予定の設定 |Class schedule |43462b8|承認|承認|採用|
|setting.export.exportPreview2|Code.gs d6f12efd891f71a6|setting.export.exportPreview2|出力プレビュー|—|出力プレビュー|Export preview|43462b8|承認|承認|採用|
|setting.export.preExportCheck|Code.gs ae0f210ef4dcb813|setting.export.preExportCheck|出力前チェック|—|出力前チェック|Check grades|5d3c034|承認|承認|採用|
|setting.export.load2|Code.gs 5393cd4683c0a0db|setting.export.load2|読み込み|—|読み込み|Load|43462b8|承認|承認|採用|
|setting.export.loadExportSettingsAndSavedPresets|Code.gs 2314276a0e74fbbe|setting.export.loadExportSettingsAndSavedPresets|出力条件と保存済みプリセットを読み込みます。|—|出力条件と保存済みプリセットを読み込みます。|Load export settings and saved presets.|43462b8|承認|承認|採用|
|setting.export.loadingSettingsAndRoster|Code.gs 9b9d56c05d056839|setting.export.loadingSettingsAndRoster|設定と名簿を読み込んでいます…|—|設定と名簿を読み込んでいます…|Loading settings and roster…|43462b8|承認|承認|採用|
|setting.export.noLimit|Code.gs 9c5c4f91cb89f200|setting.export.noLimit|指定なし|—|指定なし|No limit|43462b8|承認|承認|採用|
|setting.export.allDates|Code.gs ab25a165e3ddda5b|setting.export.allDates|全期間|—|全期間|All dates|43462b8|承認|承認|採用|
|setting.export.loadingResponse|Code.gs 5b85261bb486fa21|setting.export.loadingResponse|回答を読み込んでいます…|—|回答を読み込んでいます…|Loading response…|43462b8|承認|承認|採用|
|setting.export.includeInBulkUpdate|Code.gs 5496ad3c2c1c7f76|setting.export.includeInBulkUpdate|一括適用に含める|—|一括適用に含める|Include in bulk update|43462b8|承認|承認|採用|
|setting.export.action2|Code.gs c0d966745c3778d4|setting.export.action2| の扱い|—| の扱い| action|43462b8|承認|承認|採用|
|setting.export.response2|Code.gs bdd1b32bf6892312|setting.export.response2|回答 |—|回答 |Response |43462b8|承認|承認|採用|
|setting.export.assignSessionsInDisplayOrder|Code.gs 9d987b738c8b62f1|setting.export.assignSessionsInDisplayOrder|表示順に授業回を入れる|—|表示順に授業回を入れる|Assign sessions in display order|43462b8|承認|承認|採用|
|setting.export.useForThisSession|Code.gs bc60f2b53e965c30|setting.export.useForThisSession|{n}回目の授業に使う|n|{n}回目の授業に使う|Use for session {n}|5d3c034|承認|承認|採用|
|setting.export.excludeThisResponse|Code.gs a481ceef4c5a4dfb|setting.export.excludeThisResponse|この回答を除外|—|この回答を除外|Exclude this response|43462b8|承認|承認|採用|
|setting.export.chooseAnAction|Code.gs 8934b3f9fae14fc4|setting.export.chooseAnAction|扱いを選択|—|扱いを選択|Choose an action|43462b8|承認|承認|採用|
|setting.export.dateForExport|Code.gs b02b43c9e6ec62fd|setting.export.dateForExport|出力に使う日付|—|出力に使う日付|Date for export|43462b8|承認|承認|採用|
|setting.export.dateHandling|Code.gs 9d2c1378c60184e8|setting.export.dateHandling|日付の扱い|—|日付の扱い|Date handling|43462b8|承認|承認|採用|
|setting.export.keepAsExtraOnTheRight|Code.gs 684e855b3894ba02|setting.export.keepAsExtraOnTheRight|予定外として右端に残す|—|予定外として右端に残す|Keep as unscheduled on the right|5d3c034|承認|承認|採用|
|setting.export.treatAsScheduledOrCorrectThe|Code.gs 38ea27b495547515|setting.export.treatAsScheduledOrCorrectThe|予定内にする／日付を補正|—|予定内にする／日付を補正|Treat as scheduled or correct the date|43462b8|承認|承認|採用|
|setting.export.chooseADateOptional|Code.gs 41da7d8ca06b7116|setting.export.chooseADateOptional|候補から選ぶ（任意）|—|候補から選ぶ（任意）|Choose a date (optional)|43462b8|承認|承認|採用|
|setting.export.nearbyClassDates|Code.gs 0c8e73689517fd1e|setting.export.nearbyClassDates|近い授業日の候補|—|近い授業日の候補|Nearby class dates|43462b8|承認|承認|採用|
|setting.export.grade2|Code.gs 92d4c2be83accd22|setting.export.grade2| / 評価 |—| / 評価 | / Grade |43462b8|承認|承認|採用|
|setting.export.unknown|Code.gs 3f3717e30e1fcb90|setting.export.unknown|不明|—|不明|Unknown|43462b8|承認|承認|採用|
|setting.export.submitted2|Code.gs 2472cc80379038b3|setting.export.submitted2| / 提出 |—| / 提出 | / Submitted |43462b8|承認|承認|採用|
|setting.export.couldntSaveTheDraftYourInput|Code.gs 3cee6a910de26f6a|setting.export.couldntSaveTheDraftYourInput|下書きの保存に失敗しました。入力は画面に残っています。|—|下書きの保存に失敗しました。入力は画面に残っています。|Couldn’t save the draft. Your input is still on screen. |43462b8|承認|承認|採用|
|setting.export.response3|Code.gs 60a9f17037311ed1|setting.export.response3|回答：|—|回答：|Response • |43462b8|承認|承認|採用|
|setting.export.studentsNo|Code.gs d42290c683502d13|setting.export.studentsNo|生徒一覧：No|—|生徒一覧：No|Students • No.|43462b8|承認|承認|採用|
|setting.export.studentsEmail|Code.gs 89e65b85f60a2c24|setting.export.studentsEmail|生徒一覧：メールアドレス|—|生徒一覧：メールアドレス|Students • Email|43462b8|承認|承認|採用|
|setting.export.studentsName|Code.gs fc993b0c2e811847|setting.export.studentsName|生徒一覧：名前|—|生徒一覧：名前|Students • Name|43462b8|承認|承認|採用|
|setting.export.studentsNumber|Code.gs 92caef26994df3f2|setting.export.studentsNumber|生徒一覧：出席番号|—|生徒一覧：出席番号|Students • Number|43462b8|承認|承認|採用|
|setting.export.missingField|Code.gs 38689bc0b65c9f44|setting.export.missingField|見つからない項目：|—|見つからない項目：|Missing field • |43462b8|承認|承認|採用|
|sheet.logNeeded|Code.gs ef62bef25d9951be|sheet.logNeeded|投稿結果の確認に必要なエラー履歴が残っています。管理画面で送信記録を確認してからクリアしてください。|—|投稿結果の確認に必要なエラー履歴が残っています。管理画面で送信記録を確認してからクリアしてください。|Some errors are the only record of a posting attempt. Resolve those posts in Manage before clearing the log.|88bf523|承認|承認|採用|
|sheet.ready|Code.gs ae5fe29a2366d09e|sheet.ready|必要なシートを準備しました（Classes、Students、Response mapping、Grading templates、Feedback posts、Errors、System records）。|—|必要なシートを準備しました（Classes、Students、Response mapping、Grading templates、Feedback posts、Errors、System records）。|The Turret sheets are ready (Classes, Students, Response mapping, Grading templates, Feedback posts, Errors and System records).|fb3df19|承認|承認|採用|
|sheet.classesNote|Code.gs 349f597ef60c43c4|sheet.classesNote|Classroom のクラス一覧です。「Sync (1)」で名簿を同期するクラスを選びます。|—|Classroom のクラス一覧です。「Sync (1)」で名簿を同期するクラスを選びます。|Classes lists your Classroom courses. Choose which ones to sync in Sync (1).|fb3df19|承認|承認|採用|
|sheet.courseNote|Code.gs 10761fa8fad1f946|sheet.courseNote|Classroom がクラスを識別するための ID です。変更しないでください。|—|Classroom がクラスを識別するための ID です。変更しないでください。|Classroom uses this ID to identify the course. Do not edit it.|fb3df19|承認|承認|採用|
|sheet.syncNote|Code.gs 49394b7d0cd59552|sheet.syncNote|同期するクラスの行に 1 を入力します。|—|同期するクラスの行に 1 を入力します。|Enter 1 for each class you want to sync.|fb3df19|承認|承認|採用|
|sheet.studentsNote|Code.gs d79b926ae4cc2b27|sheet.studentsNote|生徒と所属クラスを照合する名簿です。同期対象を変えたら生徒を再取得してください。No は再取得時に振り直されます。|—|生徒と所属クラスを照合する名簿です。同期対象を変えたら生徒を再取得してください。No は再取得時に振り直されます。|This roster links students to their classes. Refresh it after changing the classes to sync. No is reassigned on refresh.|fb3df19|承認|承認|採用|
|sheet.numberNote|Code.gs 13cbb2378ff3b31f|sheet.numberNote|出席番号（例 12）を入力できます。不明なら空欄のままにします。|—|出席番号（例 12）を入力できます。不明なら空欄のままにします。|Optional student number, such as 12. Leave it blank if unknown.|fb3df19|承認|承認|採用|
|sheet.excludeNote|Code.gs 14ce5197eecde05d|sheet.excludeNote|1 を入力すると送信・名前補完・成績出力から除外します。再取得後も除外は残ります。対象に戻すには空欄にします。|—|1 を入力すると送信・名前補完・成績出力から除外します。再取得後も除外は残ります。対象に戻すには空欄にします。|Enter 1 to exclude a student from posting, name lookup and grade exports. The exclusion survives roster refreshes. Leave blank to include the student.|fb3df19|承認|承認|採用|
|sheet.mappingNote|Code.gs b4bb821b415ece2d|sheet.mappingNote|回答タブとクラスを対応付けます。Source spreadsheet ID と Source sheet の組み合わせでタブを識別します。同じ組み合わせは1行にまとめてください。|—|回答タブとクラスを対応付けます。Source spreadsheet ID と Source sheet の組み合わせでタブを識別します。同じ組み合わせは1行にまとめてください。|Match each response tab to its class. Source spreadsheet ID and Source sheet together identify a tab. Keep only one row for each pair.|fb3df19|承認|承認|採用|
|sheet.assignmentNote|Code.gs 549ce02230f11c8b|sheet.assignmentNote|このタブの回答を返却するクラスを選択します。同名のクラスは ID で確認してください。|—|このタブの回答を返却するクラスを選択します。同名のクラスは ID で確認してください。|Select the class that should receive feedback for this tab. If names repeat, check the course ID.|fb3df19|承認|承認|採用|
|sheet.mappedCourseNote|Code.gs 4ee578aa0052ffdc|sheet.mappedCourseNote|Class name の選択に応じて ID が入ります。クラスは Class name で変更し、この列の数式は上書きしないでください。|—|Class name の選択に応じて ID が入ります。クラスは Class name で変更し、この列の数式は上書きしないでください。|The formula fills in the course ID. Change Class name to select a different class. Do not overwrite the formula.|fb3df19|承認|承認|採用|
|sheet.memoNote|Code.gs d93dc8cf945abcde|sheet.memoNote|学期など、教員用のメモを任意で入力できます。返却先の判定には使いません。|—|学期など、教員用のメモを任意で入力できます。返却先の判定には使いません。|Optional notes for teachers, such as the term. These notes do not determine the recipient.|fb3df19|承認|承認|採用|
|sheet.postsNote|Code.gs 91f55504db5c99e2|sheet.postsNote|個別返却の宛先と本文を投稿前に確認するシートです。ここで宛先や本文を直接変更すると送信を保留します。元の回答を示す情報は変更しないでください。|—|個別返却の宛先と本文を投稿前に確認するシートです。ここで宛先や本文を直接変更すると送信を保留します。元の回答を示す情報は変更しないでください。|Review each recipient and message before posting individual feedback. Editing a recipient or message here puts the post on hold. Keep the source information intact.|fb3df19|承認|承認|採用|
|sheet.statusNote|Code.gs b6673a264ffa0ba0|sheet.statusNote|手順書に沿って Error の行を Not posted に戻す場合を除き、Posting status は手動で変更しないでください。Posting unconfirmed の場合は状態を戻さず、Classroom の投稿と Turret の送信記録を照合してください。|—|手順書に沿って Error の行を Not posted に戻す場合を除き、Posting status は手動で変更しないでください。Posting unconfirmed の場合は状態を戻さず、Classroom の投稿と Turret の送信記録を照合してください。|Do not edit Posting status by hand, except to reset an Error row to Not posted as described in the guide. For Posting unconfirmed, check Classroom and compare the post with Turret’s records. Do not reset the status.|fb3df19|承認|承認|採用|
|sheet.errorsNote|Code.gs fd3ca52d0d860403|sheet.errorsNote|エラーの履歴です。Error message を読み、Sheet name と Row number で該当行を確認してください。履歴を消しても原因は解消されません。|—|エラーの履歴です。Error message を読み、Sheet name と Row number で該当行を確認してください。履歴を消しても原因は解消されません。|Error history. Check Error message, then use Sheet name and Row number to locate the affected row. Clearing this log does not fix the error.|fb3df19|承認|承認|採用|
|sheet.systemNote|Code.gs 38f1fa660b8fe089|sheet.systemNote|フォーム・採点・投稿に使う Turret の内部記録です。編集しないでください。行やシートも削除しないでください。|—|フォーム・採点・投稿に使う Turret の内部記録です。編集しないでください。行やシートも削除しないでください。|Internal Turret records for forms, grading and posts. Do not edit or delete these records.|fb3df19|承認|承認|採用|
|sheet.gradesNote|Code.gs e927327da177ed30|sheet.gradesNote|旧版の評価データから返却を準備するシートです。再処理の前に元の回答と Feedback posts を照合してください。|—|旧版の評価データから返却を準備するシートです。再処理の前に元の回答と Feedback posts を照合してください。|Legacy grade data used to prepare feedback. Check the source response and Feedback posts before processing a row again.|fb3df19|承認|承認|採用|
|sheet.processingNote|Code.gs 2dc8b4668459c46c|sheet.processingNote|準備に失敗した場合は Errors を確認してください。状態を変える前に、Feedback posts の送信行と Classroom の投稿の有無を確認します。|—|準備に失敗した場合は Errors を確認してください。状態を変える前に、Feedback posts の送信行と Classroom の投稿の有無を確認します。|Check Errors for preparation failures. Check for an existing Feedback posts row and Classroom post before changing this status.|fb3df19|承認|承認|採用|
|setting.migration.title|Code.gs c64e9f3539092845|setting.migration.title|旧ブックの移行|—|旧ブックの移行|Spreadsheet migration|fb3df19|承認|承認|採用|
|setting.migration.preview|Code.gs b98182530c0b7ed8|setting.migration.preview|移行を診断|—|移行を診断|Check migration|fb3df19|承認|承認|採用|
|setting.migration.apply|Code.gs baea94505d2e8217|setting.migration.apply|退避して移行|—|退避して移行|Back up and migrate|fb3df19|承認|承認|採用|
|setting.migration.resume|Code.gs 22a9cb06168e906b|setting.migration.resume|移行を再開|—|移行を再開|Resume migration|fb3df19|承認|承認|採用|
|setting.migration.restore|Code.gs f1167b96ba1ed958|setting.migration.restore|元のブックを復元|—|元のブックを復元|Restore the original spreadsheet|fb3df19|承認|承認|採用|
|setting.migration.check|Code.gs 00ef805e7a345300|setting.migration.check|旧版コードとマニフェストを手動で退避し、内容を確認してください。全アカウントの自動実行とトリガーを止め、下書きを控えて移行中の編集を中止してください。|—|旧版コードとマニフェストを手動で退避し、内容を確認してください。全アカウントの自動実行とトリガーを止め、下書きを控えて移行中の編集を中止してください。|Save and verify a copy of the old code and manifest yourself. Stop automation and triggers for every account. Keep drafts and pause edits until migration finishes.|fb3df19|承認|承認|採用|
|setting.migration.backup|Code.gs f68737e244858926|setting.migration.backup|マイドライブにブックの複製と設定ファイルを保存します。複製は別IDです。元のブックで操作を続けてください。複製からトリガーやフォーム接続は復元できません。|—|マイドライブにブックの複製と設定ファイルを保存します。複製は別IDです。元のブックで操作を続けてください。複製からトリガーやフォーム接続は復元できません。|Turret saves a copy of the spreadsheet and a settings file in My Drive. The copy has a different ID. Keep using the original spreadsheet. The copy does not restore triggers or form connections.|fb3df19|承認|承認|採用|
|setting.migration.changes|Code.gs bc9f7fc2bc877603|setting.migration.changes|管理シート名、固定見出し、既知の状態、名前補完式、設定を更新します。説明・配付言語を引き継ぎます。送信は行いません。|—|管理シート名、固定見出し、既知の状態、名前補完式、設定を更新します。説明・配付言語を引き継ぎます。送信は行いません。|Turret will rename management sheets and update fixed headers, known statuses, name lookup formulas and settings. The language for sheet notes and distribution stays the same. No messages will be sent.|fb3df19|承認|承認|採用|
|setting.migration.confirm|Code.gs 644287d555de7aac|setting.migration.confirm|旧版コードの退避を確認し、すべてのトリガーを停止しました。このブックを移行します。|—|旧版コードの退避を確認し、すべてのトリガーを停止しました。このブックを移行します。|I verified the old code backup and stopped all triggers. Migrate this spreadsheet.|fb3df19|承認|承認|採用|
|setting.migration.current|Code.gs 2d68279ab191ce6a|setting.migration.current|このブックは移行不要です。|—|このブックは移行不要です。|This spreadsheet does not need migration.|fb3df19|承認|承認|採用|
|setting.migration.complete|Code.gs 49938cebb745e6fa|setting.migration.complete|移行が完了しました。編集前に再読込してください。自動実行は停止したままです。|—|移行が完了しました。編集前に再読込してください。自動実行は停止したままです。|Migration complete. Reload the page before editing. Automation remains off.|fb3df19|承認|承認|採用|
|setting.migration.unavailable|Code.gs 1efe9be822c6a68d|setting.migration.unavailable|このブックは移行済みです。現在の状態では復元できません。再移行は不要です。|—|このブックは移行済みです。現在の状態では復元できません。再移行は不要です。|Migration is complete. Turret can’t restore this spreadsheet in its current state. You don’t need to migrate again.|fb3df19|承認|承認|採用|
|setting.migration.restoreCheck|Code.gs 4a185094a488880f|setting.migration.restoreCheck|元のブックで移行による変更を戻します。復元が完了したら、退避したコードを戻し、旧版を再デプロイしてから再読込してください。フォーム接続とトリガーは手動で確認してください。|—|元のブックで移行による変更を戻します。復元が完了したら、退避したコードを戻し、旧版を再デプロイしてから再読込してください。フォーム接続とトリガーは手動で確認してください。|Revert the migration changes in the original spreadsheet. After restoration finishes, restore the saved code and redeploy the old version before reloading. Check form connections and triggers manually.|fb3df19|承認|承認|採用|
|setting.migration.restored|Code.gs 9dc17d5dd3b6d0a7|setting.migration.restored|ブックを復元しました。旧版コードを戻して再デプロイし、再読込してください。フォーム接続とトリガーは手動で確認してください。|—|ブックを復元しました。旧版コードを戻して再デプロイし、再読込してください。フォーム接続とトリガーは手動で確認してください。|Spreadsheet restored. Restore the old code, redeploy and reload. Check form connections and triggers manually.|fb3df19|承認|承認|採用|
|setting.migration.files|Code.gs e58ae19c8dd9d588|setting.migration.files|退避先ID（ブック／設定）|—|退避先ID（ブック／設定）|Backup IDs (spreadsheet / settings)|fb3df19|承認|承認|採用|
|setting.contentLanguage|Code.gs cdcc56636f39d792|setting.contentLanguage|説明・配付言語|—|説明・配付言語|Language for sheet notes and distribution|fb3df19|承認|承認|採用|
|setting.currentLanguage|Code.gs d62a83b99cdc5077|setting.currentLanguage|現在の言語|—|現在の言語|Current language|fb3df19|承認|承認|採用|
|setting.changeLanguageTo|Code.gs 68f9fb7c8a327a4c|setting.changeLanguageTo|変更先|—|変更先|Change to|fb3df19|承認|承認|採用|
|setting.updateNotes|Code.gs febd9c7ac8c16259|setting.updateNotes|シートの説明を更新|—|シートの説明を更新|Update sheet notes|fb3df19|承認|承認|採用|
|setting.contentImpact|Code.gs fd6623e33ef13c5d|setting.contentImpact|このブックを使う全員に反映されます。見出しの標準説明を更新し、新規フォームと今後準備する返却の定型文に使います。独自メモ、既存フォーム、準備済みの返却文は変更しません。|—|このブックを使う全員に反映されます。見出しの標準説明を更新し、新規フォームと今後準備する返却の定型文に使います。独自メモ、既存フォーム、準備済みの返却文は変更しません。|This setting is shared by everyone using this spreadsheet. It updates standard header notes and sets the language for new forms and new feedback. Custom notes, existing forms and prepared feedback stay unchanged.|fb3df19|承認|承認|採用|
|setting.contentPackMissing|Code.gs 374e2cfcd74b600a|setting.contentPackMissing|{language} の言語パックがありません。新しい返却を準備する前に、パックを戻すか、利用できる言語への変更を確認してください。|language|{language} の言語パックがありません。新しい返却を準備する前に、パックを戻すか、利用できる言語への変更を確認してください。|The language pack for {language} is unavailable. Restore it or confirm a switch to an available language before preparing new feedback.|fb3df19|承認|承認|採用|
|common.recovery.CONTENT_PACK|Code.gs 0df52d253142271b|common.recovery.CONTENT_PACK|指定した言語パックがありません。設定を再読み込みし、パックを戻すか、説明・配付言語の変更を確認してください。|—|指定した言語パックがありません。設定を再読み込みし、パックを戻すか、説明・配付言語の変更を確認してください。|This language pack is unavailable. Reload the settings, then restore the pack or confirm a new language for sheet notes and distribution.|fb3df19|承認|承認|採用|
|setting.notesResult|Code.gs ffa3a9250c82bf4f|setting.notesResult|シートの説明を更新しました。変更したセルは{updated}件です。独自メモや標準文と確認できないメモを{preserved}件残しました。|preserved, updated|シートの説明を更新しました。変更したセルは{updated}件です。独自メモや標準文と確認できないメモを{preserved}件残しました。|Sheet notes updated. Cells changed: {updated}. Custom or unrecognized notes kept: {preserved}.|fb3df19|承認|承認|採用|
|setting.sheetLanguageLabel|Code.gs e3373d8ff89d98ba|setting.sheetLanguageLabel|シートの言語|—|シートの言語|Sheet language|88bf523|承認|承認|採用|
|setting.prepareSheets|Code.gs cb93d8d7e74a8baf|setting.prepareSheets|必要なシートを準備|—|必要なシートを準備|Set up sheets|88bf523|承認|承認|採用|
|setting.createBook|Code.gs 8c84c75efa88db05|setting.createBook|スプレッドシートを作成|—|スプレッドシートを作成|Create spreadsheet|43462b8|承認|承認|採用|
|setting.operationName|Code.gs f8166fea398201cf|setting.operationName|運用名|—|運用名|Spreadsheet name|88bf523|承認|承認|採用|
|setting.operationExample|Code.gs 1b7541359abaa741|setting.operationExample|例：化学・1学期中間|—|例：化学・1学期中間|Example: Chemistry midterm|88bf523|承認|承認|採用|
|setting.createIntro|Code.gs 8e15a63b925e540c|setting.createIntro|この管理画面用のスプレッドシートを作成します。|—|この管理画面用のスプレッドシートを作成します。|Create a spreadsheet for this Turret setup.|88bf523|承認|承認|採用|
|setting.existingBook|Code.gs de90e8ebb8bf025d|setting.existingBook|既存のturretスプシがある場合は、そのメニューの「管理画面を開く」を先に実行してください。|—|既存のturretスプシがある場合は、そのメニューの「管理画面を開く」を先に実行してください。|If you already use Turret, open that spreadsheet and select Turret → Open settings first.|88bf523|承認|承認|採用|
|setting.separateProject|Code.gs d07c4ab13eefcdd9|setting.separateProject|独立GASでは1プロジェクトにつき1つのブックを運用します。次の期間は別のGASに英語版の5ファイル（言語パックを含める場合は6ファイル）を配置し、設定JSONを再利用します。|—|独立GASでは1プロジェクトにつき1つのブックを運用します。次の期間は別のGASに英語版の5ファイル（言語パックを含める場合は6ファイル）を配置し、設定JSONを再利用します。|Each standalone Apps Script project manages one spreadsheet. For the next term, set up another project with five files for English or six files with a language pack. Import your settings JSON there.|fb3df19|承認|承認|採用|
|sheet.menu.title|Code.gs 19079dddc11ee98f|sheet.menu.title|操作画面|—|操作画面|Turret|43462b8|承認|承認|採用|
|sheet.menu.settings|Code.gs 08b66ddfc936fb1d|sheet.menu.settings|管理画面を開く|—|管理画面を開く|Open settings|43462b8|承認|承認|採用|
|sheet.menu.scoring|Code.gs 07e7a7fb0a6fa681|sheet.menu.scoring|採点画面を開く|—|採点画面を開く|Open grading|43462b8|承認|承認|採用|
|sheet.menu.templates|Code.gs 8888aaae5822f0c2|sheet.menu.templates|採点テンプレ作成画面へ|—|採点テンプレ作成画面へ|Create grading templates|43462b8|承認|承認|採用|
|sheet.menu.recheck|Code.gs 12de5254b70eddcf|sheet.menu.recheck|このシートを再チェック|—|このシートを再チェック|Recheck this sheet|43462b8|承認|承認|採用|
|sheet.menu.adopt|Code.gs d560750228ed1db7|sheet.menu.adopt|選択した回答を採用|—|選択した回答を採用|Use selected response|43462b8|承認|承認|採用|
|sheet.menu.extra|Code.gs a84e76a8c77f96cf|sheet.menu.extra|選択した授業日を予定外として残す|—|選択した授業日を予定外として残す|Keep selected date as unscheduled|43462b8|承認|承認|採用|
|sheet.gradeNumber|Code.gs c09e5333b68afa9f|sheet.gradeNumber|出席番号|—|出席番号|Student number|43462b8|承認|承認|採用|
|sheet.gradeExtra|Code.gs 315e7f68a484b61b|sheet.gradeExtra|（予定外）|—|（予定外）| (Unscheduled)|43462b8|承認|承認|採用|
|sheet.gradeSlot|Code.gs b8b40b12f2afe030|sheet.gradeSlot|（{slot}回目）|slot|（{slot}回目）| (Session {slot})|43462b8|承認|承認|採用|
|sheet.materialRetry|Code.gs 4ab593228f769197|sheet.materialRetry|資料の予約状態を確認できません。{minutes}分後に再確認します。|minutes|資料の予約状態を確認できません。{minutes}分後に再確認します。|Couldn’t check the scheduled material. Turret will retry in {minutes} minutes.|43462b8|承認|承認|採用|
|sheet.classes|Code.gs d6ee22336956208d|sheet.classes|クラス一覧|—|クラス一覧|Classes|43462b8|承認|承認|採用|
|sheet.mapping|Code.gs 1f217bacb57a2e24|sheet.mapping|対応表|—|対応表|Response mapping|43462b8|承認|承認|採用|
|sheet.errors|Code.gs 7dd14acdc55adabc|sheet.errors|エラー|—|エラー|Errors|43462b8|承認|承認|採用|
|sheet.system|Code.gs 9ac74be773e621b5|sheet.system|システム管理|—|システム管理|System records|43462b8|承認|承認|採用|
|sheet.evaluation|Code.gs 243dae321b506e44|sheet.evaluation|評価データ|—|評価データ|Grade data|43462b8|承認|承認|採用|
|sheet.templates|Code.gs 3d60139d30e27cf8|sheet.templates|採点テンプレ|—|採点テンプレ|Grading templates|43462b8|承認|承認|採用|
|sheet.oldSystem|Code.gs 02da3f204daa50c1|sheet.oldSystem|フォーム管理|—|フォーム管理|Form records|43462b8|承認|承認|採用|
|sheet.className|Code.gs c29cba9691f183ea|sheet.className|クラス名|—|クラス名|Class name|5d3c034|承認|承認|採用|
|sheet.courseId|Code.gs ad99a9dedeecda72|sheet.courseId|コースID|—|コースID|Course ID|5d3c034|承認|承認|採用|
|sheet.sync|Code.gs e195a9c631b1b673|sheet.sync|同期対象(1)|—|同期対象(1)|Sync (1)|43462b8|承認|承認|採用|
|sheet.number|Code.gs 9532372b115200df|sheet.number|出席番号（任意）|—|出席番号（任意）|Student number (optional)|43462b8|承認|承認|採用|
|sheet.name|Code.gs 50ba8ca993578109|sheet.name|名前|—|名前|Name|5d3c034|承認|承認|採用|
|sheet.exclude|Code.gs fbd5638a70ca3d6a|sheet.exclude|除外(1)|—|除外(1)|Exclude (1)|43462b8|承認|承認|採用|
|sheet.sourceId|Code.gs 0610848bcc83ce5a|sheet.sourceId|元SS_ID|—|元SS_ID|Source spreadsheet ID|43462b8|承認|承認|採用|
|sheet.sourceBook|Code.gs 50fba14b26204784|sheet.sourceBook|元スプシ名|—|元スプシ名|Source spreadsheet|43462b8|承認|承認|採用|
|sheet.sourceName|Code.gs b0a523fb313cce05|sheet.sourceName|元シート名|—|元シート名|Source sheet|43462b8|承認|承認|採用|
|sheet.sourceRow|Code.gs 877b220b670b4453|sheet.sourceRow|元行番号|—|元行番号|Source row|43462b8|承認|承認|採用|
|sheet.note|Code.gs 2a27f19dea3280a2|sheet.note|メモ|—|メモ|Notes|43462b8|承認|承認|採用|
|sheet.time|Code.gs 342e00b2067637a8|sheet.time|タイムスタンプ|—|タイムスタンプ|Timestamp|43462b8|承認|承認|採用|
|sheet.tab|Code.gs d92178454ba71839|sheet.tab|シート名|—|シート名|Sheet name|43462b8|承認|承認|採用|
|sheet.row|Code.gs be46abcc9b72f412|sheet.row|行番号|—|行番号|Row number|43462b8|承認|承認|採用|
|sheet.errorType|Code.gs a195e9a34e8c36ca|sheet.errorType|エラー種別|—|エラー種別|Error type|43462b8|承認|承認|採用|
|sheet.errorMessage|Code.gs 37da9dee201f713f|sheet.errorMessage|エラーメッセージ|—|エラーメッセージ|Error message|43462b8|承認|承認|採用|
|sheet.kind|Code.gs 433ca44f8b36f028|sheet.kind|種別|—|種別|Type|43462b8|承認|承認|採用|
|sheet.content|Code.gs fb4e7b9432127ef5|sheet.content|内容(JSON)|—|内容(JSON)|Content (JSON)|43462b8|承認|承認|採用|
|sheet.process|Code.gs dec451879ee23e12|sheet.process|処理状態|—|処理状態|Processing status|43462b8|承認|承認|採用|
|sheet.body|Code.gs ae897232c6b9545d|sheet.body|返信本文|—|返信本文|Feedback message|5d3c034|承認|承認|採用|
|sheet.management|Code.gs cbc8bb77bb860d48|sheet.management|管理|—|管理|Turret records|43462b8|承認|承認|採用|
|sheet.review|Code.gs ba1982e2b3e0b6ff|sheet.review|要確認|—|要確認|Needs review|43462b8|承認|承認|採用|
|sheet.waiting|Code.gs 4f8a726c8ba9a0a0|sheet.waiting|送信待ち|—|送信待ち|Ready to post|43462b8|承認|承認|採用|
|sheet.prepared|Code.gs 96168237160cc94c|sheet.prepared|準備〇|—|準備〇|Prepared|43462b8|承認|承認|採用|
|sheet.failed|Code.gs 3671b52e66f3e814|sheet.failed|準備×|—|準備×|Preparation failed|43462b8|承認|承認|採用|
|sheet.error|Code.gs 4eb9cf85ca1c3214|sheet.error|エラー|—|エラー|Error|43462b8|承認|承認|採用|
|sheet.templateName|Code.gs c90ae50dada93483|sheet.templateName|テンプレート名|—|テンプレート名|Template name|43462b8|承認|承認|採用|
|sheet.slot|Code.gs ce2ad3eee26de7ac|sheet.slot|枠{index}|index|枠{index}|Slot {index}|5d3c034|承認|承認|採用|
|sheet.output|Code.gs f42810a1886f038a|sheet.output|出力{index}|index|出力{index}|Output {index}|43462b8|承認|承認|採用|
|sheet.visible|Code.gs d9aca63e4e16ae80|sheet.visible|出力{index}を表示|index|出力{index}を表示|Show output {index}|43462b8|承認|承認|採用|
|sheet.enabled|Code.gs 9cee2bd91d60e203|sheet.enabled|使用する|—|使用する|Enabled|43462b8|承認|承認|採用|
|sheet.templateNote|Code.gs 5494663124cf36a2|sheet.templateNote|同じ名前の行が1つのテンプレートです。名前変更・複製は編集画面で行うと入力制限も引き継ぎます。|—|同じ名前の行が1つのテンプレートです。名前変更・複製は編集画面で行うと入力制限も引き継ぎます。|Rows with the same name form one template. Rename or duplicate it in the editor to keep score restrictions.|43462b8|承認|承認|採用|
|sheet.slotNote|Code.gs 0f5a13192a0b13e4|sheet.slotNote|枠{index}の条件。空欄は条件なし。数値の一致、&gt;、&gt;=、&lt;、&lt;= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。|index|枠{index}の条件。空欄は条件なし。数値の一致、&gt;、&gt;=、&lt;、&lt;= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。|Condition for slot {index}. Leave blank for no condition. Use a number, &gt;, &gt;=, &lt; or &lt;=. All conditions in a row must match. A blank score is different from 0 and matches no numeric condition. Set score restrictions in the editor.|5d3c034|承認|承認|採用|
|sheet.outputNote|Code.gs 28e5f7bd5373cc84|sheet.outputNote|出力{index}の文言。上から最初に一致する空欄でない文言を採用します。空欄ならその出力だけ次の行へ進み、0は文言として出力します。該当なしは空欄です。{firstSlot}〜{lastSlot}、{totalToken}が使えます。|firstSlot, index, lastSlot, totalToken|出力{index}の文言。上から最初に一致する空欄でない文言を採用します。空欄ならその出力だけ次の行へ進み、0は文言として出力します。該当なしは空欄です。{firstSlot}〜{lastSlot}、{totalToken}が使えます。|Text for output {index}. Use the first nonblank match from the top. Skip blanks for this output only and keep 0 as text. If nothing matches, leave blank. Use {firstSlot} through {lastSlot} and {totalToken} to insert scores.|43462b8|承認|承認|採用|
|sheet.visibleNote|Code.gs 365183ece5273145|sheet.visibleNote|出力{index}を採点画面の条件一覧に表示するか。空欄・1・はいは表示、0・いいえは非表示。非表示でも出力の生成と保存は行います。|index|出力{index}を採点画面の条件一覧に表示するか。空欄・1・はいは表示、0・いいえは非表示。非表示でも出力の生成と保存は行います。|Show output {index} in the list of grading conditions. Leave blank or enter 1 to show it. Enter 0 to hide it. Hidden outputs are still generated and saved.|43462b8|承認|承認|採用|
|sheet.enabledNote|Code.gs 7d656654858fb975|sheet.enabledNote|この行を使うか。空欄・1・はいは使用、0・いいえは不使用。不使用の行は採点に使いません。|—|この行を使うか。空欄・1・はいは使用、0・いいえは不使用。不使用の行は採点に使いません。|Leave blank or enter 1 to use this row. Enter 0 to skip it.|43462b8|承認|承認|採用|
|sheet.conflict|Code.gs 82821b91cf0c09be|sheet.conflict|候補：{names}。シートの言語または構成を確認してください。変更せずに停止しました。|names|候補：{names}。シートの言語または構成を確認してください。変更せずに停止しました。|Check the sheet language and headers for {names}. No changes were made.|43462b8|承認|承認|採用|
|sheet.languageSave|Code.gs 7940054ec741e3a3|sheet.languageSave|シート言語の保存を確認できません。ブックの設定を確認してください。|—|シート言語の保存を確認できません。ブックの設定を確認してください。|Couldn’t confirm the sheet language was saved. Check the spreadsheet settings.|43462b8|承認|承認|採用|
|sheet.recoverConfig|Code.gs 7577f11bb2978b22|sheet.recoverConfig|内部設定を復旧してからシートを準備してください。|—|内部設定を復旧してからシートを準備してください。|Restore the saved settings before setting up the sheets.|43462b8|承認|承認|採用|
|setting.unknownBook|Code.gs 0d7db87a98dee7a1|setting.unknownBook|Turret の管理タブが見つかりません。元の回答はそのまま残してください。新しく始める場合は空のブックでシートを準備してください。元の回答は自動では接続されません。|—|Turret の管理タブが見つかりません。元の回答はそのまま残してください。新しく始める場合は空のブックでシートを準備してください。元の回答は自動では接続されません。|No Turret sheets were found. Leave the original responses in place. To start fresh, set up the sheets in a blank spreadsheet. Turret won’t automatically connect to your existing responses.|fb3df19|承認|承認|採用|
|sheet.bindingConflict|Code.gs e0da733041935667|sheet.bindingConflict|列が見つからないか重複しています。列の設定と見出しを確認してください。候補：{names}|names|列が見つからないか重複しています。列の設定と見出しを確認してください。候補：{names}|A column is missing or ambiguous. Check the column settings and headers for {names}.|43462b8|承認|承認|採用|
|sheet.dateQuestion|Code.gs 24bf7ec246071c0f|sheet.dateQuestion|授業の日付を入力してください|—|授業の日付を入力してください|Enter the class date|43462b8|承認|承認|採用|
|setting.fixedColumns|Code.gs 46072e79d798ab42|setting.fixedColumns|システム専用列：{management} / {status}（自動作成・列名変更不可）　本文の保存列：{body}（固定）|body, management, status|システム専用列：{management} / {status}（自動作成・列名変更不可）　本文の保存列：{body}（固定）|Turret creates and manages {management} / {status}. The message column is {body}. These column names are fixed.|43462b8|承認|承認|採用|
|sheet.formTemplate|Code.gs bea4e1128bbcea9d|sheet.formTemplate|turret ひな形|—|turret ひな形|Turret template|43462b8|承認|承認|採用|
|sheet.formDescription|Code.gs 9ed98d823e77498b|sheet.formDescription|授業で学んだことを振り返ってください。|—|授業で学んだことを振り返ってください。|Reflect on what you learned in class.|fb3df19|承認|承認|採用|
|sheet.replyExample|Code.gs 294d4da743eca356|sheet.replyExample|評価：{score}|score|評価：{score}|Grade: {score}|fb3df19|承認|承認|採用|
|sheet.dateHelp|Code.gs 182e5a9113f087c4|sheet.dateHelp|回答する日ではなく、振り返りの対象となる授業の日付を入力してください。|—|回答する日ではなく、振り返りの対象となる授業の日付を入力してください。|Enter the date of the class you are reflecting on, even if you are responding on a different day.|43462b8|承認|承認|採用|
|sheet.importColumns|Code.gs fdb4e24feac14b0b|sheet.importColumns|読み込み先の列を確認し、異なる見出しは列の設定で指定し直してください。対象：{names}|names|読み込み先の列を確認し、異なる見出しは列の設定で指定し直してください。対象：{names}|Check the destination columns. Update the column settings for any headings that differ. Check {names}.|43462b8|承認|承認|採用|
|setting.next|Code.gs bb18caeaf590c433|setting.next|次へ：{step}|step|次へ：{step}|Next: {step}|43462b8|承認|承認|採用|
|setting.back|Code.gs 558f8f00d0c24924|setting.back|戻る|—|戻る|Back|43462b8|承認|承認|採用|
|setting.backToPrevious|Code.gs 9bca6c7116fb5c2d|setting.backToPrevious|前の画面に戻る|—|前の画面に戻る|Back to previous screen|43462b8|承認|承認|採用|
|setting.backToCheck|Code.gs e118ffa9f030138a|setting.backToCheck|出力前チェックへ戻る|—|出力前チェックへ戻る|Back to checks|43462b8|承認|承認|採用|
|setting.gradeNext1|Code.gs e58ebbb452775ecd|setting.gradeNext1|列と並び順へ →|—|列と並び順へ →|Columns and order →|43462b8|承認|承認|採用|
|setting.gradeNext2|Code.gs c8119e1d9e378999|setting.gradeNext2|出力前チェックを実行 →|—|出力前チェックを実行 →|Check grades →|43462b8|承認|承認|採用|
|setting.gradeNext3|Code.gs b199b15f9c667861|setting.gradeNext3|出力プレビューへ →|—|出力プレビューへ →|Preview export →|43462b8|承認|承認|採用|
|setting.maintenance|Code.gs 079cf25f145fd588|setting.maintenance|メンテナンス|—|メンテナンス|Maintenance|43462b8|承認|承認|採用|
|setting.automationSettings|Code.gs 4dd8016381d021a2|setting.automationSettings|自動実行の設定|—|自動実行の設定|Automation settings|43462b8|承認|承認|採用|
|scoring.saveHint|Code.gs c20dda777c13e228|scoring.saveHint|下書きをシートに保存します。Classroomには投稿しません。|—|下書きをシートに保存します。Classroomには投稿しません。|Save all drafts to the sheet. Nothing is posted to Classroom.|88bf523|承認|承認|採用|
|scoring.namesHint|Code.gs df9d4a87f67e34a2|scoring.namesHint|名前の自動表示を設定・修復（初回・異常時のみ）|—|名前の自動表示を設定・修復（初回・異常時のみ）|Set up or repair automatic names at first use or if names are missing|88bf523|承認|承認|採用|
|common.language|Code.gs 799d627a27cf9439|common.language|言語|—|言語|Language|88bf523|承認|承認|採用|
|common.japanese|Code.gs 1ab47353395c7ca2|common.japanese|日本語|—|日本語|Japanese|88bf523|承認|承認|採用|
|common.english|Code.gs 0f0dbcc702ec062e|common.english|English|—|English|English|88bf523|承認|承認|採用|
|common.theme|Code.gs bd5ba110bf2ce3c5|common.theme|外観|—|外観|Appearance|43462b8|承認|承認|採用|
|common.unsaved|Code.gs 8686c5f0e7b78897|common.unsaved|表示設定は未保存です。|—|表示設定は未保存です。|Display settings haven’t been saved.|43462b8|承認|承認|採用|
|common.loadFailed|Code.gs f38d98e2155dcff2|common.loadFailed|表示設定を読み込めません。|—|表示設定を読み込めません。|Couldn’t load display settings.|43462b8|承認|承認|採用|
|common.retry|Code.gs d0dc0233296183c9|common.retry|再試行|—|再試行|Try again|88bf523|承認|承認|採用|
|common.close|Code.gs d4ad70fccc0ae075|common.close|閉じる|—|閉じる|Close|88bf523|承認|承認|採用|
|common.navigation|Code.gs 4ca902919ca2cd21|common.navigation|画面の移動|—|画面の移動|Navigation|88bf523|承認|承認|採用|
|common.adminLink|Code.gs 1c689892e15aebe5|common.adminLink|管理画面|—|管理画面|Turret settings|88bf523|承認|承認|採用|
|common.gradingLink|Code.gs 16e29f929d9a3eb4|common.gradingLink|採点画面|—|採点画面|Grading|88bf523|承認|承認|採用|
|common.workbook|Code.gs dd17d6119b44c81b|common.workbook|運用スプレッドシート|—|運用スプレッドシート|Turret spreadsheet|88bf523|承認|承認|採用|
|setting.title|Code.gs 7533a4698d8bea95|setting.title|自動送信の設定と管理|—|自動送信の設定と管理|Turret – Settings and management|88bf523|承認|承認|採用|
|setting.nav|Code.gs 35c1ef652c15ae95|setting.nav|管理メニュー|—|管理メニュー|Main menu|88bf523|承認|承認|採用|
|setting.profile|Code.gs 35de62498ddb1103|setting.profile|設定を保存・出力|—|設定を保存・出力|Save and export settings|43462b8|承認|承認|採用|
|setting.refresh|Code.gs 9ebf5e4af493e82f|setting.refresh|状態を更新|—|状態を更新|Refresh status|88bf523|承認|承認|採用|
|setting.guide|Code.gs 42b1328ee33ff950|setting.guide|セットアップガイド|—|セットアップガイド|Setup guide|88bf523|承認|承認|採用|
|setting.steps|Code.gs 6aff49ed0147778c|setting.steps|設定の手順|—|設定の手順|Setup steps|88bf523|承認|承認|採用|
|setting.note|Code.gs 818454bf023509e0|setting.note|途中まででも保存できます。毎日の操作は必要ありません。|—|途中まででも保存できます。毎日の操作は必要ありません。|You can save your progress. Daily action isn’t required.|88bf523|承認|承認|採用|
|setting.welcome|Code.gs 999df81d01b1074d|setting.welcome|運用をはじめる|—|運用をはじめる|Get started|88bf523|承認|承認|採用|
|setting.exportSteps|Code.gs b64a0cc14caaa5ad|setting.exportSteps|出力の手順|—|出力の手順|Grade export steps|43462b8|承認|承認|採用|
|setting.grade1|Code.gs dfe74ef6d0163c8e|setting.grade1|対象と期間|—|対象と期間|Classes and dates|43462b8|承認|承認|採用|
|setting.grade2|Code.gs 8220347f4f30cb08|setting.grade2|列と並び順|—|列と並び順|Columns and order|43462b8|承認|承認|採用|
|setting.grade3|Code.gs a11443534f4f51b3|setting.grade3|出力前チェック|—|出力前チェック|Check grades|43462b8|承認|承認|採用|
|setting.grade4|Code.gs 9db635a97eb75954|setting.grade4|出力プレビュー|—|出力プレビュー|Preview export|43462b8|承認|承認|採用|
|setting.presets|Code.gs 92a811c11f9869f3|setting.presets|プリセット・設定|—|プリセット・設定|Presets and settings|43462b8|承認|承認|採用|
|scoring.title|Code.gs c3d0de75e5324646|scoring.title|Turret 採点|—|Turret 採点|Turret Grading|88bf523|承認|承認|採用|
|scoring.names|Code.gs c38e83ce63df9fa3|scoring.names|名前の自動表示|—|名前の自動表示|Show names automatically|88bf523|承認|承認|採用|
|scoring.keys|Code.gs 72853d5ac4e6af23|scoring.keys|キー操作|—|キー操作|Keyboard shortcuts|43462b8|承認|承認|採用|
|scoring.templates|Code.gs 552b5e81028cb9e9|scoring.templates|採点テンプレ|—|採点テンプレ|Grading templates|88bf523|承認|承認|採用|
|scoring.editTemplates|Code.gs 43ed052a32795211|scoring.editTemplates|採点テンプレの編集|—|採点テンプレの編集|Edit grading templates|88bf523|承認|承認|採用|
|templates.new|Code.gs 0c07973e2e225365|templates.new|新規|—|新規|New|88bf523|承認|承認|採用|
|templates.duplicate|Code.gs 21be728eb256f2c0|templates.duplicate|複製|—|複製|Duplicate|88bf523|承認|承認|採用|
|templates.help|Code.gs 5da6b9a27867973d|templates.help|書き方・AIへの依頼文|—|書き方・AIへの依頼文|Instructions and AI prompt|88bf523|承認|承認|採用|
|templates.save|Code.gs 408fa0c2f3779b22|templates.save|シートに保存|—|シートに保存|Save to sheet|88bf523|承認|承認|採用|
|templates.reload|Code.gs 3fa5133a3e9aef14|templates.reload|シートから再読込|—|シートから再読込|Reload from sheet|88bf523|承認|承認|採用|
|templates.sheet|Code.gs 6d37d5d6ca304915|templates.sheet|スプシを開く|—|スプシを開く|Open spreadsheet|88bf523|承認|承認|採用|
|templates.select|Code.gs 03ee4f4d7defe77a|templates.select|編集するテンプレート|—|編集するテンプレート|Template to edit|88bf523|承認|承認|採用|
|templates.heading|Code.gs 91da2c960bf62a32|templates.heading|採点テンプレート|—|採点テンプレート|Grading templates|88bf523|承認|承認|採用|
|templates.helpButton|Code.gs 985066cac58df605|templates.helpButton|ヘルプ|—|ヘルプ|Help|88bf523|承認|承認|採用|
|templates.rename|Code.gs 494cad4be5dc6a90|templates.rename|名前を変更|—|名前を変更|Rename template|88bf523|承認|承認|採用|
|templates.applyName|Code.gs d95d315d00f80cd9|templates.applyName|名前を確定|—|名前を確定|Apply name|88bf523|承認|承認|採用|
|templates.cancelName|Code.gs 822a22c8293b955f|templates.cancelName|名前の変更をキャンセル|—|名前の変更をキャンセル|Cancel rename|88bf523|承認|承認|採用|
|templates.more|Code.gs 2736a043f1621be5|templates.more|その他の操作|—|その他の操作|More actions|88bf523|承認|承認|採用|
|templates.duplicateRule|Code.gs 5fdca23df389826d|templates.duplicateRule|ルール{n}を複製|n|ルール{n}を複製|Duplicate rule {n}|88bf523|承認|承認|採用|
|templates.deleteRule|Code.gs 0b546c769229166d|templates.deleteRule|ルール{n}を削除|n|ルール{n}を削除|Delete rule {n}|88bf523|承認|承認|採用|
|setting.step.prepare|Code.gs 8e43397605e281e8|setting.step.prepare|シートを準備|—|シートを準備|Prepare sheets|88bf523|承認|承認|採用|
|setting.hint.prepare|Code.gs 17aea5423d17474d|setting.hint.prepare|新規作成・JSONの再利用|—|新規作成・JSONの再利用|Create sheets or reuse JSON|43462b8|承認|承認|採用|
|setting.step.classes|Code.gs 6f9f158d20323bf2|setting.step.classes|クラスと生徒|—|クラスと生徒|Classes and students|43462b8|承認|承認|採用|
|setting.hint.classes|Code.gs a3734c78942f4d71|setting.hint.classes|対象の選択・名簿の取得|—|対象の選択・名簿の取得|Choose classes and get rosters|43462b8|承認|承認|採用|
|setting.step.forms|Code.gs f5397bc3bb813161|setting.step.forms|フォームを準備|—|フォームを準備|Prepare forms|43462b8|承認|承認|採用|
|setting.hint.forms|Code.gs a66bbe87293f35aa|setting.hint.forms|ひな形・クラス別作成|—|ひな形・クラス別作成|Template and class forms|43462b8|承認|承認|採用|
|setting.step.fields|Code.gs 44f5befee01fa241|setting.step.fields|列の設定|—|列の設定|Set up columns|43462b8|承認|承認|採用|
|setting.hint.fields|Code.gs bdd913ff70b20cc0|setting.hint.fields|追加・順序・変換|—|追加・順序・変換|Add, order and convert|43462b8|承認|承認|採用|
|setting.step.sources|Code.gs edfe950dc58ede18|setting.step.sources|回答先と通知先|—|回答先と通知先|Responses and reminders|43462b8|承認|承認|採用|
|setting.hint.sources|Code.gs e0a2e0e9185a2ba0|setting.hint.sources|接続状況と定期メール|—|接続状況と定期メール|Connections and email|43462b8|承認|承認|採用|
|setting.step.template|Code.gs fb3fcda124adfaec|setting.step.template|メッセージ|—|メッセージ|Message|43462b8|承認|承認|採用|
|setting.hint.template|Code.gs 00c7c8d38e3cb7f0|setting.hint.template|本文と差し込み|—|本文と差し込み|Text and placeholders|43462b8|承認|承認|採用|
|setting.hint.publish|Code.gs cd056ba87c55587f|setting.hint.publish|配布・受付管理|—|配布・受付管理|Posting and form access|43462b8|承認|承認|採用|
|setting.hint.automation|Code.gs fdd8f586997c8e36|setting.hint.automation|日本時間・開始と停止|—|日本時間・開始と停止|Start and stop times in JST|43462b8|承認|承認|採用|
|common.error|Code.gs ff7d8233a9a7987c|common.error|メッセージを表示できません。|—|メッセージを表示できません。|Unable to display this message.|5d3c034|承認|承認|採用|
|templates.title|Code.gs 083d5996580c3277|templates.title|採点テンプレ作成|—|採点テンプレ作成|Create grading templates|88bf523|承認|承認|採用|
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
|setting.rateLimit#one_one|Code.gs 5c4625810315c136|13 利用制限|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|limited, pending, remaining|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|Classroom’s rate limit stopped posting. {remaining} post is left. {limited} hit the limit and {pending} wasn’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.|43462b8|承認|承認|採用|
|setting.rateLimit#one_other|Code.gs e4ad07b694db4107|13 利用制限|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|limited, pending, remaining|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|Classroom’s rate limit stopped posting. {remaining} post is left. {limited} hit the limit and {pending} weren’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.|43462b8|承認|承認|採用|
|setting.rateLimit#other_one|Code.gs 826c44180885cacf|13 利用制限|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|limited, pending, remaining|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|Classroom’s rate limit stopped posting. Of the {remaining} posts left, {limited} hit the limit and {pending} wasn’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.|43462b8|承認|承認|採用|
|setting.rateLimit#other_other|Code.gs 4fa9781f86ae999c|13 利用制限|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|limited, pending, remaining|Classroom の利用制限で返却が止まりました。残り{remaining}件のうち{limited}件は制限で投稿できず、{pending}件は未着手です。送信シートは消さず、時間をおいてシートで宛先と本文を確認し、「管理 → メンテナンス → 一括操作・旧データの移行 → 送信内容を確認」から未送信分を送信してください。自動実行がオンなら次回の定時送信を待てます。|Classroom’s rate limit stopped posting. Of the {remaining} posts left, {limited} hit the limit and {pending} weren’t attempted. Keep the Feedback posts sheet intact. Wait a while, check the recipients and messages in that sheet, then send the remaining “Not posted” items under Manage → Maintenance → Bulk actions and migration → Review posts. If automation is on, you can wait for the next scheduled run.|第3稿|承認|承認|採用|
|setting.reminderSetup|Code.gs 703be349960c618b|14 定期メール設定|宛先を保存しただけでは通知は始まりません。「設定 → 自動実行」で「定期メールを送る」を選び、宛先と時間帯を確認します。停止中なら「自動実行を開始」、稼働中なら「自動実行を更新」を押します。開始すると毎日、生徒への返却準備と送信も行います。定期メールだけの利用はできません。|—|宛先を保存しただけでは通知は始まりません。「設定 → 自動実行」で「定期メールを送る」を選び、宛先と時間帯を確認します。停止中なら「自動実行を開始」、稼働中なら「自動実行を更新」を押します。開始すると毎日、生徒への返却準備と送信も行います。定期メールだけの利用はできません。|Saving an email address alone won’t start reminders. In Settings → Automation, select Send email reminders. Check the address and schedule. Choose Start automation if it’s off or Update automation if it’s on. Automation also prepares and posts student feedback daily. Reminders can’t run on their own.|第2稿|承認|承認|採用|
|notification.repeats#one_one|Code.gs 609b98dcf66fa559|15 定期メール本文例|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|className, sets, ungraded|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|{className} has {ungraded} ungraded response and {sets} additional set of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded response.|5d3c034|承認|承認|採用|
|notification.repeats#one_other|Code.gs 827e9815eed7998f|15 定期メール本文例|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|className, sets, ungraded|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|{className} has {ungraded} ungraded response and {sets} additional sets of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded response.|5d3c034|承認|承認|採用|
|notification.repeats#other_one|Code.gs 181e98e648251b38|15 定期メール本文例|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|className, sets, ungraded|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|{className} has {ungraded} ungraded responses and {sets} additional set of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses.|第3稿|承認|承認|採用|
|notification.repeats#other_other|Code.gs 1fb2016ecef3af44|15 定期メール本文例|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|className, sets, ungraded|{className}　未採点{ungraded}件。ほかに、同じ授業日の重複回答が{sets}組あります。採点画面で採用する回答を選び、未採点の回答を採点してください。|{className} has {ungraded} ungraded responses and {sets} additional sets of repeat submissions to review. In Grading, choose which responses to use, then grade the ungraded responses.|43462b8|承認|承認|採用|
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
|setting.progressFor.notChecked|Code.gs 37ba942af0a257d9|setting.progressFor.notChecked|未確認|—|未確認|Not checked|43462b8|承認|承認|採用|
|setting.visibleProgress.resumeColumnSetup|Code.gs e882f4922696414d|setting.visibleProgress.resumeColumnSetup|列の設定を再開してください。|—|列の設定を再開してください。|Resume column setup.|43462b8|承認|承認|採用|
|setting.visibleProgress.openThisStepToTry|Code.gs 04e089fe3d048811|setting.visibleProgress.openThisStepToTry|最新情報を取得できません。手順を開いて再取得してください。|—|最新情報を取得できません。手順を開いて再取得してください。|Open this step to try loading again.|43462b8|承認|承認|採用|
|setting.updateTemplatePreview.theMessageIsEmpty|Code.gs 6ba530b339684b7f|setting.updateTemplatePreview.theMessageIsEmpty|本文は空です。|—|本文は空です。|The message is empty.|43462b8|承認|承認|採用|
|setting.updateTemplatePreview.couldnTRefreshThePreview|Code.gs d6cdac8fea148bfd|setting.updateTemplatePreview.couldnTRefreshThePreview|プレビューを更新できませんでした。|—|プレビューを更新できませんでした。|Couldn’t refresh the preview.|43462b8|承認|承認|採用|
|setting.updateTemplatePreview.updatingThePreview|Code.gs a4242669e0847cab|setting.updateTemplatePreview.updatingThePreview|仕上がりを更新しています…|—|仕上がりを更新しています…|Updating the preview…|43462b8|承認|承認|採用|
|setting.updateTemplatePreview.thePreviewUpdatesAsYou|Code.gs de8c06ce23603726|setting.updateTemplatePreview.thePreviewUpdatesAsYou|入力に合わせて自動更新します。|—|入力に合わせて自動更新します。|The preview updates as you type.|43462b8|承認|承認|採用|
|setting.updateTemplatePreview.updatingPreview|Code.gs 53c14eb043bae86b|setting.updateTemplatePreview.updatingPreview|プレビューを更新中…|—|プレビューを更新中…|Updating preview…|43462b8|承認|承認|採用|
|setting.runTemplatePreview.couldnTUpdatePreview|Code.gs 8477feb2cb479299|setting.runTemplatePreview.couldnTUpdatePreview|プレビューを更新できませんでした：|—|プレビューを更新できませんでした：|Couldn’t update preview. |43462b8|承認|承認|採用|
|setting.runTemplatePreview.selectRefreshPreviewToTry|Code.gs 8692bed7c2b19808|setting.runTemplatePreview.selectRefreshPreviewToTry|。「プレビューを更新」で再試行できます。|—|。「プレビューを更新」で再試行できます。| Select Refresh preview to try again.|43462b8|承認|承認|採用|
|setting.offerSettingsDownload.saveSettingsAsJSON|Code.gs 35b3aa58637ce7a3|setting.offerSettingsDownload.saveSettingsAsJSON|設定JSONを保存|—|設定JSONを保存|Save settings as JSON|43462b8|承認|承認|採用|
|setting.task.yourInputIsStillHere|Code.gs 12343240acc9c0c9|setting.task.yourInputIsStillHere|入力中の内容は保持しています。内容を確認して再実行してください。|—|入力中の内容は保持しています。内容を確認して再実行してください。|Your input is still here. Check it and try again.|5d3c034|承認|承認|採用|
|setting.helpButton.help|Code.gs 10ca4a602133929c|setting.helpButton.help|の説明|—|の説明| — help|43462b8|承認|承認|採用|
|setting.sheetButton.openSheet|Code.gs bbb266b3afb625dc|setting.sheetButton.openSheet|シートを開く|—|シートを開く|Open sheet|43462b8|承認|承認|採用|
|setting.sheetButton.createTheSheetFirst|Code.gs 5c5f90de67f0d49e|setting.sheetButton.createTheSheetFirst|先に対象シートを作成してください|—|先に対象シートを作成してください|Create the sheet first|43462b8|承認|承認|採用|
|setting.saveFooter.saveThisStep|Code.gs e75232e692152c90|setting.saveFooter.saveThisStep|この手順を保存|—|この手順を保存|Save this step|43462b8|承認|承認|採用|
|setting.saveFooter.saveSettings|Code.gs 5bc9e106b4297909|setting.saveFooter.saveSettings|設定の保存|—|設定の保存|Save settings|43462b8|承認|承認|採用|
|setting.saveFooter.youCanSaveUnfinishedSettings|Code.gs 20f3f811aed542e8|setting.saveFooter.youCanSaveUnfinishedSettings|未完成でも保存できます。|—|未完成でも保存できます。|You can save unfinished settings.|43462b8|承認|承認|採用|
|setting.saveFooter.undoChanges|Code.gs 00061ec3e6c4de3c|setting.saveFooter.undoChanges|入力を戻す|—|入力を戻す|Undo changes|43462b8|承認|承認|採用|
|setting.headerOptions.chooseAColumn|Code.gs 27c09f3bf28a4753|setting.headerOptions.chooseAColumn|列を選択|—|列を選択|Choose a column|43462b8|承認|承認|採用|
|setting.headerOptions.createNew|Code.gs bd14f77fe7b86e4c|setting.headerOptions.createNew|＋ 新規作成…|—|＋ 新規作成…|+ Create new…|43462b8|承認|承認|採用|
|setting.pageStatus.unsaved|Code.gs 11279e9b7d08633e|setting.pageStatus.unsaved|未保存|—|未保存|Unsaved|88bf523|承認|承認|採用|
|setting.pageStatus.complete|Code.gs 9b0fd7f6d717ed7c|setting.pageStatus.complete|設定済み|—|設定済み|Complete|43462b8|承認|承認|採用|
|setting.pageStatus.incomplete|Code.gs 2de6505a37a77a6f|setting.pageStatus.incomplete|未完了|—|未完了|Incomplete|43462b8|承認|承認|採用|
|setting.pageStatus.needsReview|Code.gs 295ea213bb46251a|setting.pageStatus.needsReview|要確認|—|要確認|Needs review|43462b8|承認|承認|採用|
|setting.pageStatus.next|Code.gs 48cc97b4a516bb3f|setting.pageStatus.next|次へ：|—|次へ：|Next: |43462b8|承認|承認|採用|
|setting.pageStatus.restoreYourSettings|Code.gs d200e841c3e5acdd|setting.pageStatus.restoreYourSettings|設定の復旧が必要です|—|設定の復旧が必要です|Restore your settings|43462b8|承認|承認|採用|
|setting.pageStatus.theLastSaveCouldnT|Code.gs 750cc3b8eb531ad7|setting.pageStatus.theLastSaveCouldnT|直前の保存を完全に復旧できませんでした。内部設定と設定JSONを確認してください。|—|直前の保存を完全に復旧できませんでした。内部設定と設定JSONを確認してください。|The last save couldn’t be fully restored. Check the stored settings and your JSON backup.|43462b8|承認|承認|採用|
|setting.pageStatus.toStopAutomationGoTo|Code.gs e19eadad8a517a0b|setting.pageStatus.toStopAutomationGoTo|「設定 → 自動実行」から自動実行を停止できます。|—|「設定 → 自動実行」から自動実行を停止できます。|To stop automation, go to Settings → Automation.|43462b8|承認|承認|採用|
|setting.step.reuseSettingsJSON|Code.gs 33371f95e169cbcd|setting.step.reuseSettingsJSON|前の設定を再利用(JSON)|—|前の設定を再利用(JSON)|Reuse settings (JSON)|88bf523|承認|承認|採用|
|setting.step.classes2|Code.gs 2760ef834f73666f|setting.step.classes2|クラス|—|クラス|Classes|43462b8|承認|承認|採用|
|setting.step.selected|Code.gs c597a27f5524dc72|setting.step.selected|選択中|—|選択中|Selected|43462b8|承認|承認|採用|
|setting.step.students|Code.gs 8a7b7cf4aed927ff|setting.step.students|生徒|—|生徒|Students|43462b8|承認|承認|採用|
|setting.step.getClasses|Code.gs 4b2fc888e9fd4463|setting.step.getClasses|1　クラス一覧を取得|—|1　クラス一覧を取得|1  Get classes|43462b8|承認|承認|採用|
|setting.step.classesAreSortedByThe|Code.gs 21dc511a31bf14de|setting.step.classesAreSortedByThe|取得時にクラス名の数字順で整列します。|—|取得時にクラス名の数字順で整列します。|Classes are sorted by the numbers in their names.|43462b8|承認|承認|採用|
|setting.step.getOrRefresh|Code.gs 89fd2ac606f6e16d|setting.step.getOrRefresh|取得・更新|—|取得・更新|Get or refresh|43462b8|承認|承認|採用|
|setting.step.selectClasses|Code.gs b672771103dbec70|setting.step.selectClasses|2　対象クラスを選択|—|2　対象クラスを選択|2  Select classes|43462b8|承認|承認|採用|
|setting.step.enterInTheSyncColumn|Code.gs 13de77a622758d1d|setting.step.enterInTheSyncColumn|Classes の「Sync (1)」に、同期するクラスごとに 1 を入力します。|—|Classes の「Sync (1)」に、同期するクラスごとに 1 を入力します。|In Classes, enter 1 under Sync (1) for each class to sync.|fb3df19|承認|承認|採用|
|setting.step.openClasses|Code.gs d3512911315cc7bc|setting.step.openClasses|クラス一覧を開く|—|クラス一覧を開く|Open classes|43462b8|承認|承認|採用|
|setting.step.getStudentsForSelectedClasses|Code.gs e259086d59c11c80|setting.step.getStudentsForSelectedClasses|3　選んだクラスの生徒を取得|—|3　選んだクラスの生徒を取得|3  Get students for selected classes|43462b8|承認|承認|採用|
|setting.step.getOrRefreshStudents|Code.gs 979dd4a9926a335d|setting.step.getOrRefreshStudents|生徒を取得・更新|—|生徒を取得・更新|Get or refresh students|43462b8|承認|承認|採用|
|setting.step.studentsAreSortedByClass|Code.gs 10d60dfbd658401e|setting.step.studentsAreSortedByClass|生徒はクラス別・出席番号順（空欄は名前順）で整列します。転退学者は Students の「Exclude (1)」に 1 を入力してください。再取得後も除外を保持し、送信・名前補完・成績出力の対象から外します。行を削除しただけの場合は、Classroomに登録が残っていると再取得で戻ります。|—|生徒はクラス別・出席番号順（空欄は名前順）で整列します。転退学者は Students の「Exclude (1)」に 1 を入力してください。再取得後も除外を保持し、送信・名前補完・成績出力の対象から外します。行を削除しただけの場合は、Classroomに登録が残っていると再取得で戻ります。|Students are sorted by class and student number, then by name for missing numbers. In Students, enter 1 under Exclude (1) for students who have left. They stay excluded from posting, name lookup and grade exports even after a refresh. If you delete a row, the student will reappear if still enrolled in Classroom.|fb3df19|承認|承認|採用|
|setting.step.checkStudents|Code.gs a8361606f094cb81|setting.step.checkStudents|生徒一覧を確認|—|生徒一覧を確認|Check students|43462b8|承認|承認|採用|
|setting.step.refreshSelection|Code.gs f2dec3bcefd00c82|setting.step.refreshSelection|選択状態を更新|—|選択状態を更新|Refresh selection|43462b8|承認|承認|採用|
|setting.step.sortRowsOnTheSheets|Code.gs ae3ff4f2459a2b98|setting.step.sortRowsOnTheSheets|並べ替えは各シート上で行ってください。手編集後は「選択状態を更新」で管理画面へ反映します。生徒の再取得時はNoを連番で振り直します。|—|並べ替えは各シート上で行ってください。手編集後は「選択状態を更新」で管理画面へ反映します。生徒の再取得時はNoを連番で振り直します。|Sort rows on the sheets. After editing, choose Refresh selection. Importing students renumbers the rows.|43462b8|承認|承認|採用|
|setting.step.responseConnections|Code.gs e1b1da4ef485d2a8|setting.step.responseConnections|回答先の接続|—|回答先の接続|Response connections|43462b8|承認|承認|採用|
|setting.step.checkUngradedResponsesPendingPosts|Code.gs e809d1f3ffb8b8b4|setting.step.checkUngradedResponsesPendingPosts|未採点・送信待ち・要確認は管理画面で確認します。返却記録の不整合や連続失敗は自動実行した本人にメールで通知します。|—|未採点・送信待ち・要確認は管理画面で確認します。返却記録の不整合や連続失敗は自動実行した本人にメールで通知します。|Check ungraded responses, feedback ready to post and issues in Manage. Turret emails the automation owner about inconsistent records or repeated failures.|5d3c034|承認|承認|採用|
|setting.mapping.responseSheetsAndClasses|Code.gs 00566323c279da11|setting.mapping.responseSheetsAndClasses|回答シートとクラスの対応表|—|回答シートとクラスの対応表|Response sheets and classes|43462b8|承認|承認|採用|
|setting.mapping.matchEachResponseSheetTo|Code.gs 3962440c24420af7|setting.mapping.matchEachResponseSheetTo|回答の送信先クラスを指定します。フォーム作成時に自動登録され、クラス名を選ぶとcourseIdが自動反映されます。|—|回答の送信先クラスを指定します。フォーム作成時に自動登録され、クラス名を選ぶとcourseIdが自動反映されます。|Match each response sheet to a class. Creating a form adds a row. Choosing a class fills in its course ID.|43462b8|承認|承認|採用|
|setting.mapping.openMappings|Code.gs e3b1f7116b6e9f53|setting.mapping.openMappings|対応表シートへ|—|対応表シートへ|Open Response mapping|5d3c034|承認|承認|採用|
|setting.mapping.refreshMappings|Code.gs 46b522e6fd6e1857|setting.mapping.refreshMappings|対応表を更新|—|対応表を更新|Refresh mappings|43462b8|承認|承認|採用|
|setting.mapping.refreshAfterAddingClassesOr|Code.gs d359d684c5efc7ea|setting.mapping.refreshAfterAddingClassesOr|クラス追加後や既存行の自動反映を整えるときに更新してください。割り当てとメモは保持します。|—|クラス追加後や既存行の自動反映を整えるときに更新してください。割り当てとメモは保持します。|Refresh after adding classes or to restore automatic lookups. Assignments and notes are kept.|43462b8|承認|承認|採用|
|setting.mapping.prepareFormsAndConnectResponses|Code.gs d65c5aaf02360ce1|setting.mapping.prepareFormsAndConnectResponses|先にフォームを準備して回答先を接続してください。|—|先にフォームを準備して回答先を接続してください。|Prepare forms and connect responses first.|43462b8|承認|承認|採用|
|setting.mapping.checkOrChangeClasses|Code.gs 9a445e7c3f90c076|setting.mapping.checkOrChangeClasses|クラスの割り当てを確認・変更|—|クラスの割り当てを確認・変更|Check or change classes|43462b8|承認|承認|採用|
|setting.sheetHelp.moveThisWindowToEdit|Code.gs 6acb6ee911708324|setting.sheetHelp.moveThisWindowToEdit|シートを編集後、「状態を更新」を押します。閉じた場合は、スプレッドシートの「操作画面 → 管理画面を開く」から開き直してください。|—|シートを編集後、「状態を更新」を押します。閉じた場合は、スプレッドシートの「操作画面 → 管理画面を開く」から開き直してください。|After editing the sheet, choose Refresh status. To reopen, select Turret → Open settings in the spreadsheet.|43462b8|承認|承認|採用|
|setting.columnMessages.someClassesStillNeedColumn|Code.gs 2458d3c7a82bfd30|setting.columnMessages.someClassesStillNeedColumn|全クラスへの反映が途中です。|—|全クラスへの反映が途中です。|Some classes still need column updates.|43462b8|承認|承認|採用|
|setting.columnMessages.resumeColumnSetup|Code.gs 3ead5517bf0498bc|setting.columnMessages.resumeColumnSetup|列の設定を再開|—|列の設定を再開|Resume column setup|43462b8|承認|承認|採用|
|setting.columnMessages.toCreateOnSaveMissing|Code.gs f7494ab3a3f75c0d|setting.columnMessages.toCreateOnSaveMissing|作成予定（保存時に不足分のみ追加）|—|作成予定（保存時に不足分のみ追加）|To create on save (missing columns only)|43462b8|承認|承認|採用|
|setting.fields.studentEmailColumn|Code.gs 24ca93775244b7d5|setting.fields.studentEmailColumn|生徒メールの列|—|生徒メールの列|Student email column|43462b8|承認|承認|採用|
|setting.fields.matchesRespondentsToTheRoster|Code.gs 902345b8dd1d1747|setting.fields.matchesRespondentsToTheRoster|回答者を名簿と照合します。|—|回答者を名簿と照合します。|Matches respondents to the roster.|43462b8|承認|承認|採用|
|setting.fields.studentNameColumn|Code.gs 8cd0240a121b0028|setting.fields.studentNameColumn|生徒名の列|—|生徒名の列|Student name column|43462b8|承認|承認|採用|
|setting.fields.showsStudentNamesInImported|Code.gs 3794fd3e34e6a251|setting.fields.showsStudentNamesInImported|取り込んだ回答の名前表示に使います。|—|取り込んだ回答の名前表示に使います。|Shows student names in imported responses.|43462b8|承認|承認|採用|
|setting.fields.columnThatMarksWorkAs|Code.gs c46475ffd66797b7|setting.fields.columnThatMarksWorkAs|採点済みを判定する列|—|採点済みを判定する列|Column that marks work as graded|43462b8|承認|承認|採用|
|setting.fields.aNonemptyValueIncludesThe|Code.gs e72015a67849fc98|setting.fields.aNonemptyValueIncludesThe|空でない回答を取り込みます。項目に未登録なら自動で追加します。|—|空でない回答を取り込みます。項目に未登録なら自動で追加します。|Turret includes only responses with a value in this column. It adds this field automatically if needed.|5d3c034|承認|承認|採用|
|setting.fields.addField|Code.gs a6b81cd3827d8b75|setting.fields.addField|取り込み項目を追加|—|取り込み項目を追加|Add field|43462b8|承認|承認|採用|
|setting.fields.columnRoles|Code.gs fce0c8b1da1e0caa|setting.fields.columnRoles|列の役割|—|列の役割|Column roles|43462b8|承認|承認|採用|
|setting.fields.allClassesUseTheSame|Code.gs d42f92b0049c5b11|setting.fields.allClassesUseTheSame|全クラスで共通の列を使います。保存済みの列名も候補に残します。|—|全クラスで共通の列を使います。保存済みの列名も候補に残します。|All classes use the same columns. Previously saved names are still available.|43462b8|承認|承認|採用|
|setting.fields.getColumnNamesFromResponses|Code.gs 6e878f497cbb423d|setting.fields.getColumnNamesFromResponses|回答シートから列名候補を取得|—|回答シートから列名候補を取得|Get column names from responses|43462b8|承認|承認|採用|
|setting.fields.loadingColumnNames|Code.gs 1c89042ea748609f|setting.fields.loadingColumnNames|列名候補を取得しています…|—|列名候補を取得しています…|Loading column names…|43462b8|承認|承認|採用|
|setting.fields.createdAutomaticallyFixedNamesMessage|Code.gs 854b5eda2e2edb82|setting.fields.createdAutomaticallyFixedNamesMessage|（自動作成・列名変更不可）　本文の保存列：|—|（自動作成・列名変更不可）　本文の保存列：| (created automatically, fixed names). Message column: |88bf523|承認|承認|採用|
|setting.fields.fixed|Code.gs 84dc81f4f06019d1|setting.fields.fixed|（固定）|—|（固定）| (fixed)|88bf523|承認|承認|採用|
|setting.fields.fieldsToIncludeInFeedback|Code.gs a4bc91b239b9f77f|setting.fields.fieldsToIncludeInFeedback|各列のメッセージへの取り込みルール|—|各列のメッセージへの取り込みルール|Fields to include in feedback|43462b8|承認|承認|採用|
|setting.fields.inTheBottomRowChoose|Code.gs 9fbb2b509cd8c11d|setting.fields.inTheBottomRowChoose|最下行で既存の列を選ぶか「新規作成」で列名を入力します。差し込み名は半角英数字とアンダースコアで指定します。同名の既存列と回答・採点値・入力規則は保持します。× は取り込みの解除だけで、作成済みの列と回答は残ります。|—|最下行で既存の列を選ぶか「新規作成」で列名を入力します。差し込み名は半角英数字とアンダースコアで指定します。同名の既存列と回答・採点値・入力規則は保持します。× は取り込みの解除だけで、作成済みの列と回答は残ります。|In the bottom row, choose a column or select Create new and type its name. Use letters, digits and underscores for placeholders. Existing answers, grades and validation rules are kept. × removes the field from feedback only. It keeps the column and answers.|43462b8|承認|承認|採用|
|setting.fields.addAFieldInThe|Code.gs 7144d722500b9576|setting.fields.addAFieldInThe|最下行で項目を追加できます。左端をドラッグして並べ替えると、保存時に全クラスの追加列がこの順に並びます。フォームの質問順は変わりません。|—|最下行で項目を追加できます。左端をドラッグして並べ替えると、保存時に全クラスの追加列がこの順に並びます。フォームの質問順は変わりません。|Add a field in the bottom row. Drag the left edge to reorder added columns for all classes on save. Form questions stay in their original order.|43462b8|承認|承認|採用|
|setting.fields.feedbackFieldRules|Code.gs 9dcf6b84454ae8e9|setting.fields.feedbackFieldRules|列の取り込みルール|—|列の取り込みルール|Feedback field rules|43462b8|承認|承認|採用|
|setting.fields.responseColumn|Code.gs 8a15c9300afba0ea|setting.fields.responseColumn|回答シートの列名|—|回答シートの列名|Response column|43462b8|承認|承認|採用|
|setting.fields.placeholder|Code.gs da4765b7e03de7f1|setting.fields.placeholder|差し込み名|—|差し込み名|Placeholder|43462b8|承認|承認|採用|
|setting.fields.format|Code.gs a80c9c3690b2997e|setting.fields.format|値の扱い|—|値の扱い|Format|43462b8|承認|承認|採用|
|setting.gradeExample.originalGrade|Code.gs ae4a18e35eea3fc9|setting.gradeExample.originalGrade|元の評価値|—|元の評価値|Original grade|43462b8|承認|承認|採用|
|setting.scaleSummary.more|Code.gs da38b8c18e699dab|setting.scaleSummary.more|/ ほか|—|/ ほか|/ more: |43462b8|承認|承認|採用|
|setting.scaleSummary.noConversionsYet|Code.gs 110e02ed01a3a0ab|setting.scaleSummary.noConversionsYet|変換表は未設定です|—|変換表は未設定です|No conversions yet|43462b8|承認|承認|採用|
|setting.gradeRows.originalValue|Code.gs c54e57094e482950|setting.gradeRows.originalValue|元の値|—|元の値|Original value|43462b8|承認|承認|採用|
|setting.gradeRows.displayAs|Code.gs da1ba94707c5b44d|setting.gradeRows.displayAs|表示する値|—|表示する値|Display as|43462b8|承認|承認|採用|
|setting.gradeRows.delete|Code.gs 5932d9388e740437|setting.gradeRows.delete|削除|—|削除|Delete|43462b8|承認|承認|採用|
|setting.gradeScale.sharedConversionsForLinkedFields|Code.gs b4d1b7f5fc93bd90|setting.gradeScale.sharedConversionsForLinkedFields|共通の変換表（継承する項目用）：|—|共通の変換表（継承する項目用）：|Shared conversions for linked fields: |43462b8|承認|承認|採用|
|setting.gradeScale.sharedConversions|Code.gs 0db167d04219233b|setting.gradeScale.sharedConversions|共通の変換表|—|共通の変換表|Shared conversions|43462b8|承認|承認|採用|
|setting.gradeScale.unmatchedValuesStayUnchangedNumbers|Code.gs e3ae23c4e6617639|setting.gradeScale.unmatchedValuesStayUnchangedNumbers|一致しない値はそのまま使用。数値の 5・05・+5.0 は同じ値です。|—|一致しない値はそのまま使用。数値の 5・05・+5.0 は同じ値です。|Unmatched values stay unchanged. Numbers such as 5, 05 and +5.0 are equivalent.|43462b8|承認|承認|採用|
|setting.gradeScale.addConversion|Code.gs 76ee26c87ea8519f|setting.gradeScale.addConversion|＋ 変換を追加|—|＋ 変換を追加|+ Add conversion|43462b8|承認|承認|採用|
|setting.fieldScale.gradeConversion|Code.gs 929d4232a5bad338|setting.fieldScale.gradeConversion|評価の変換：|—|評価の変換：|Grade conversion: |43462b8|承認|承認|採用|
|setting.fieldScale.shared|Code.gs 998371d22e9df757|setting.fieldScale.shared|（共通）|—|（共通）| (shared)|43462b8|承認|承認|採用|
|setting.fieldScale.useSharedConversions|Code.gs cd3ecd3ea885fa2a|setting.fieldScale.useSharedConversions|共通の変換表を使う|—|共通の変換表を使う|Use shared conversions|43462b8|承認|承認|採用|
|setting.fieldScale.customizeThisField|Code.gs cafdc42b0e670a24|setting.fieldScale.customizeThisField|この項目専用に変更|—|この項目専用に変更|Customize this field|43462b8|承認|承認|採用|
|setting.fieldScale.conversionsByField|Code.gs 0407e13a305b2a07|setting.fieldScale.conversionsByField|項目別の評価変換|—|項目別の評価変換|Conversions by field|43462b8|承認|承認|採用|
|setting.fieldScale.thisFieldUsesTheShared|Code.gs 29cce04c4867f7a7|setting.fieldScale.thisFieldUsesTheShared|下の共通の変換表を使います。専用に変更すると、項目ごとに編集できます。|—|下の共通の変換表を使います。専用に変更すると、項目ごとに編集できます。|This field uses the shared table below. Choose Customize this field to edit it separately.|43462b8|承認|承認|採用|
|setting.fieldCard.newColumnName|Code.gs 7595874af5bdec7b|setting.fieldCard.newColumnName|新しい列名|—|新しい列名|New column name|43462b8|承認|承認|採用|
|setting.fieldCard.toCreate|Code.gs 0ed593d8e4e3b27d|setting.fieldCard.toCreate|作成予定|—|作成予定|To create|43462b8|承認|承認|採用|
|setting.fieldCard.textAsEntered|Code.gs 2c99496dc2a09d9d|setting.fieldCard.textAsEntered|文字（そのまま）|—|文字（そのまま）|Text (as entered)|43462b8|承認|承認|採用|
|setting.fieldCard.date|Code.gs 75049d1fa88130ba|setting.fieldCard.date|日付|—|日付|Date|43462b8|承認|承認|採用|
|setting.fieldCard.gradeConvertToALevel|Code.gs 310bbc02bf638da8|setting.fieldCard.gradeConvertToALevel|評価（段階に変換）|—|評価（段階に変換）|Grade (convert to a level)|43462b8|承認|承認|採用|
|setting.fieldCard.field|Code.gs 23d0cb28b3327c6f|setting.fieldCard.field|項目|—|項目|Field |43462b8|承認|承認|採用|
|setting.fieldCard.move|Code.gs a1173b8882bf6569|setting.fieldCard.move|を移動|—|を移動| — move|43462b8|承認|承認|採用|
|setting.fieldCard.dragOrUseTheUp|Code.gs 808b228e84b5374d|setting.fieldCard.dragOrUseTheUp|ドラッグまたは上下キーで移動|—|ドラッグまたは上下キーで移動|Drag or use the up and down arrows|43462b8|承認|承認|採用|
|setting.fieldCard.eGFeedback|Code.gs a00dda0e8c7d645a|setting.fieldCard.eGFeedback|例：feedback|—|例：feedback|e.g. feedback|43462b8|承認|承認|採用|
|setting.fieldCard.removeFromFeedback|Code.gs 0d5adb25d58e75e0|setting.fieldCard.removeFromFeedback|を取り込みから外す|—|を取り込みから外す| — remove from feedback|43462b8|承認|承認|採用|
|setting.tokenItems.studentName|Code.gs ff56bee6da8224bd|setting.tokenItems.studentName|生徒の名前|—|生徒の名前|Student name|43462b8|承認|承認|採用|
|setting.tokenItems.studentsName|Code.gs 164856a7c3932194|setting.tokenItems.studentsName|生徒一覧・名前|—|生徒一覧・名前|Students · Name|43462b8|承認|承認|採用|
|setting.tokenItems.hanaYamada|Code.gs fe16165c7c643ce7|setting.tokenItems.hanaYamada|山田 はな|—|山田 はな|Hana Yamada|43462b8|承認|承認|採用|
|setting.tokenItems.className|Code.gs 0ad7b55ce9897926|setting.tokenItems.className|クラス名|—|クラス名|Class name|43462b8|承認|承認|採用|
|setting.tokenItems.studentsClass|Code.gs 30e51d49f417ef11|setting.tokenItems.studentsClass|生徒一覧・クラス名|—|生徒一覧・クラス名|Students · Class|43462b8|承認|承認|採用|
|setting.tokenItems.classA|Code.gs e80ae794d3363a76|setting.tokenItems.classA|1年A組|—|1年A組|Class 1A|43462b8|承認|承認|採用|
|setting.tokenItems.classroomCourseID|Code.gs b4b54b4a871d3685|setting.tokenItems.classroomCourseID|ClassroomのコースID|—|ClassroomのコースID|Classroom course ID|43462b8|承認|承認|採用|
|setting.tokenItems.studentsCourseID|Code.gs daa03b2e9c1c80cf|setting.tokenItems.studentsCourseID|生徒一覧・コースID|—|生徒一覧・コースID|Students · Course ID|43462b8|承認|承認|採用|
|setting.tokenItems.postNumber|Code.gs 6ac632a7fc2008c4|setting.tokenItems.postNumber|送信の通し番号|—|送信の通し番号|Post number|43462b8|承認|承認|採用|
|setting.tokenItems.feedbackPostsNo|Code.gs e2d12bdf3ec7e367|setting.tokenItems.feedbackPostsNo|送信シート・No|—|送信シート・No|Feedback posts · No.|43462b8|承認|承認|採用|
|setting.tokenItems.feedbackField|Code.gs 03fecef47f90af12|setting.tokenItems.feedbackField|取り込み項目|—|取り込み項目|Feedback field|43462b8|承認|承認|採用|
|setting.tokenItems.responseSheet|Code.gs 8db655061674e0b3|setting.tokenItems.responseSheet|回答シート・|—|回答シート・|Response sheet · |43462b8|承認|承認|採用|
|setting.tokenItems.sampleValue|Code.gs 978de804b000b9e0|setting.tokenItems.sampleValue|確認用の値|—|確認用の値|Sample value|43462b8|承認|承認|採用|
|setting.template.messageToStudents|Code.gs fea7b0ce8d3cc5bb|setting.template.messageToStudents|生徒に送る本文|—|生徒に送る本文|Message to students|43462b8|承認|承認|採用|
|setting.template.insertPlaceholdersSuchAsStudent|Code.gs a10d66aaaf2a081d|setting.template.insertPlaceholdersSuchAsStudent|候補から {student_name} などを挿入できます。値が空の項目は対応する行が省略されます。|student_name|候補から {student_name} などを挿入できます。値が空の項目は対応する行が省略されます。|Insert placeholders such as {student_name}. Lines for empty fields are omitted.|43462b8|承認|承認|採用|
|setting.template.typeYourMessageHere|Code.gs c28d3a0aa9650893|setting.template.typeYourMessageHere|ここに本文を入力してください|—|ここに本文を入力してください|Type your message here|43462b8|承認|承認|採用|
|setting.template.thePreviewUpdatesAsYou|Code.gs 01174b04e3a83c1d|setting.template.thePreviewUpdatesAsYou|入力に合わせて仕上がりを自動更新します。|—|入力に合わせて仕上がりを自動更新します。|The preview updates as you type.|43462b8|承認|承認|採用|
|setting.template.refreshPreview|Code.gs a138e7d3836872e7|setting.template.refreshPreview|プレビューを更新|—|プレビューを更新|Refresh preview|43462b8|承認|承認|採用|
|setting.template.insertAPlaceholder|Code.gs 8a03ca4deac6609d|setting.template.insertAPlaceholder|差し込み候補|—|差し込み候補|Insert a placeholder|43462b8|承認|承認|採用|
|setting.template.selectAPlaceholderToInsert|Code.gs 7b898eaec11d270a|setting.template.selectAPlaceholderToInsert|候補を押すと、本文のカーソル位置に挿入します。|—|候補を押すと、本文のカーソル位置に挿入します。|Select a placeholder to insert it at the cursor.|43462b8|承認|承認|採用|
|setting.template.placeholder|Code.gs 82cfd1f4014fa574|setting.template.placeholder|差し込み名：{|—|差し込み名：{|Placeholder: {|43462b8|承認|承認|採用|
|setting.template.source|Code.gs c35876128496331d|setting.template.source|取得元：|—|取得元：|Source: |43462b8|承認|承認|採用|
|setting.template.example|Code.gs 371c1fd30d4678d8|setting.template.example|例：|—|例：|Example:|43462b8|承認|承認|採用|
|setting.template.messagePreview|Code.gs ff3bff0b26863934|setting.template.messagePreview|仕上がりの確認|—|仕上がりの確認|Message preview|43462b8|承認|承認|採用|
|setting.template.sampleDataOnlyNothingWill|Code.gs 3fadd371b53b07db|setting.template.sampleDataOnlyNothingWill|架空のデータ・送信しません|—|架空のデータ・送信しません|Sample data only. Nothing will be sent.|43462b8|承認|承認|採用|
|setting.recipients.emailReminderRecipientsOptional|Code.gs 3d62e35e72bdc4e7|setting.recipients.emailReminderRecipientsOptional|定期メールの通知先（任意）|—|定期メールの通知先（任意）|Email reminder recipients (optional)|43462b8|承認|承認|採用|
|setting.recipients.recipients|Code.gs e94a0f130f1d0d75|setting.recipients.recipients|通知先|—|通知先|Recipients|43462b8|承認|承認|採用|
|setting.recipients.addRecipient|Code.gs 1765a825330b27dd|setting.recipients.addRecipient|宛先を追加|—|宛先を追加|Add recipient|43462b8|承認|承認|採用|
|setting.automation.dailySchedule|Code.gs effc4a217db4f783|setting.automation.dailySchedule|毎日の時間帯|—|毎日の時間帯|Daily schedule|43462b8|承認|承認|採用|
|setting.automation.japanStandardTimeJSTEach|Code.gs efb152a4fabd8c83|setting.automation.japanStandardTimeJSTEach|日本時間。指定した1時間の間に実行（分単位の定刻指定ではありません）|—|日本時間。指定した1時間の間に実行（分単位の定刻指定ではありません）|Japan Standard Time (JST). Each task runs within the selected hour, not at an exact minute.|43462b8|承認|承認|採用|
|setting.automation.checkAutomation|Code.gs 72381fd6eceb82b0|setting.automation.checkAutomation|稼働状況を確認|—|稼働状況を確認|Check automation|43462b8|承認|承認|採用|
|setting.automation.automationOn|Code.gs 5479fe84d5592f8d|setting.automation.automationOn|自動実行中|—|自動実行中|Automation on|43462b8|承認|承認|採用|
|setting.automation.off|Code.gs 96e363c00d473907|setting.automation.off|停止中|—|停止中|Off|43462b8|承認|承認|採用|
|setting.automation.prepareFeedback|Code.gs a3d2491fa93027dd|setting.automation.prepareFeedback|① 送信データを準備|—|① 送信データを準備|1. Prepare feedback|5d3c034|承認|承認|採用|
|setting.automation.postToStudents|Code.gs 26f5a5fa2b106de3|setting.automation.postToStudents|② 生徒に送信|—|② 生徒に送信|2. Post to students|5d3c034|承認|承認|採用|
|setting.automation.emailReminders|Code.gs f4864690b4e9432b|setting.automation.emailReminders|③ 定期メール|—|③ 定期メール|3. Email reminders|5d3c034|承認|承認|採用|
|setting.automation.sendEmailReminders|Code.gs b1b1448cb9ede251|setting.automation.sendEmailReminders|定期メールを送る|—|定期メールを送る|Send email reminders|43462b8|承認|承認|採用|
|setting.automation.includeErrorTypesAndSolutions|Code.gs 92d1f6d4db4c588a|setting.automation.includeErrorTypesAndSolutions|エラーの種類と対処を載せる|—|エラーの種類と対処を載せる|Include error types and solutions|43462b8|承認|承認|採用|
|setting.automation.none|Code.gs c3ab19ae987cc4af|setting.automation.none|未登録|—|未登録|None|43462b8|承認|承認|採用|
|setting.automation.currentReminders|Code.gs 4b4b3e4ce6547160|setting.automation.currentReminders|稼働中の通知|—|稼働中の通知|Current reminders|43462b8|承認|承認|採用|
|setting.automation.jstWithinTheHour|Code.gs 4070e7697c5d4f58|setting.automation.jstWithinTheHour|時台|—|時台|:00 JST (within the hour)|43462b8|承認|承認|採用|
|setting.automation.updateAutomation|Code.gs 0941819710e44e3f|setting.automation.updateAutomation|自動実行を更新|—|自動実行を更新|Update automation|5d3c034|承認|承認|採用|
|setting.automation.startAutomation|Code.gs d10c09383c3093cf|setting.automation.startAutomation|自動実行を開始|—|自動実行を開始|Start automation|5d3c034|承認|承認|採用|
|setting.automation.stopAutomation|Code.gs 97f6186054da56f0|setting.automation.stopAutomation|自動実行を停止|—|自動実行を停止|Stop automation|5d3c034|承認|承認|採用|
|setting.automation.resetScheduleInputs|Code.gs db2b9039171eea5e|setting.automation.resetScheduleInputs|時間帯の入力を戻す|—|時間帯の入力を戻す|Reset schedule inputs|5d3c034|承認|承認|採用|
|setting.automation.legacyTriggers|Code.gs 9ee9ea4edbfd0e94|setting.automation.legacyTriggers|以前の処理のトリガーが|—|以前の処理のトリガーが|Legacy triggers: |5d3c034|承認|承認|採用|
|setting.automation.reviewThemWhenStartingOr|Code.gs 7bbb8175c46b9591|setting.automation.reviewThemWhenStartingOr|件あります。開始・停止時に対象を確認します。|—|件あります。開始・停止時に対象を確認します。|. Review them when starting or stopping automation.|5d3c034|承認|承認|採用|
|setting.automation.triggerManagement|Code.gs c30b0f49460e673d|setting.automation.triggerManagement|トリガーの管理|—|トリガーの管理|Trigger management|5d3c034|承認|承認|採用|
|setting.automation.youCanManageOnlyThis|Code.gs 91ceb05b0c6028ad|setting.automation.youCanManageOnlyThis|このアカウントの管理対象トリガーだけを操作します。別の管理者のトリガーは表示できません。管理者を1人に決めて運用してください。|—|このアカウントの管理対象トリガーだけを操作します。別の管理者のトリガーは表示できません。管理者を1人に決めて運用してください。|You can manage only this account’s triggers. Other accounts’ triggers are hidden. Assign one person to manage automation.|5d3c034|承認|承認|採用|
|setting.automation.automationNotes|Code.gs a94cf2baa6bd3412|setting.automation.automationNotes|自動実行の補足（|—|自動実行の補足（|Automation notes (|5d3c034|承認|承認|採用|
|setting.automation.suffix|Code.gs f104809a54bcc7cc|setting.automation.suffix|件）|—|件）|)|5d3c034|承認|承認|採用|
|setting.automation.recentActivity|Code.gs 7eb9cfbf256b48ed|setting.automation.recentActivity|直近の実行|—|直近の実行|Recent activity|5d3c034|承認|承認|採用|
|setting.lastRuns.prepareFeedback|Code.gs cebf7504a90d1d50|setting.lastRuns.prepareFeedback|送信データ準備|—|送信データ準備|Prepare feedback|43462b8|承認|承認|採用|
|setting.lastRuns.post|Code.gs e3bdc3e3f37ce232|setting.lastRuns.post|送信|—|送信|Post|43462b8|承認|承認|採用|
|setting.lastRuns.reminders|Code.gs d89cb364b7d002fc|setting.lastRuns.reminders|通知|—|通知|Reminders|43462b8|承認|承認|採用|
|setting.lastRuns.complete|Code.gs 003b944fd2b48d2d|setting.lastRuns.complete|完了|—|完了|Complete|43462b8|承認|承認|採用|
|setting.lastRuns.failed|Code.gs cc93e74639234686|setting.lastRuns.failed|失敗|—|失敗|Failed|43462b8|承認|承認|採用|
|setting.lastRuns.posted|Code.gs 9ef6dc6be932124f|setting.lastRuns.posted|送信済み|—|送信済み|Posted|43462b8|承認|承認|採用|
|setting.lastRuns.nothingToDo|Code.gs f3deb8d913d38c80|setting.lastRuns.nothingToDo|対象なし|—|対象なし|Nothing to do|43462b8|承認|承認|採用|
|setting.lastRuns.postingResultUnknown|Code.gs 1e8c837e2ffb0c1e|setting.lastRuns.postingResultUnknown|送信結果不明|—|送信結果不明|Posting result unknown|43462b8|承認|承認|採用|
|setting.lastRuns.awaitingVerification|Code.gs 245149fd636dd3c2|setting.lastRuns.awaitingVerification|再確認待ち|—|再確認待ち|Awaiting verification|43462b8|承認|承認|採用|
|setting.lastRuns.didnTRun|Code.gs 25425365802488e8|setting.lastRuns.didnTRun|未実行|—|未実行|Didn’t run|43462b8|承認|承認|採用|
|setting.lastRuns.waitingToResume|Code.gs 3e796077ab41e4ce|setting.lastRuns.waitingToResume|継続待ち|—|継続待ち|Waiting to resume|43462b8|承認|承認|採用|
|setting.lastRuns.duration|Code.gs 5dc76bba458cc64f|setting.lastRuns.duration|· 所要時間|—|· 所要時間|· Duration: |43462b8|承認|承認|採用|
|setting.lastRuns.s|Code.gs c1592e4f1b3cb02f|setting.lastRuns.s|秒|—|秒| s|43462b8|承認|承認|採用|
|setting.lastRuns.noActivityYet|Code.gs bb14697f769e3cd2|setting.lastRuns.noActivityYet|まだ実行記録はありません。|—|まだ実行記録はありません。|No activity yet.|43462b8|承認|承認|採用|
|setting.diagnostics.noIssuesFoundInThe|Code.gs c202f70a8a76dddb|setting.diagnostics.noIssuesFoundInThe|今回の確認範囲では問題なし|—|今回の確認範囲では問題なし|No issues found in the data checked|43462b8|承認|承認|採用|
|setting.diagnostics.reviewNeeded|Code.gs be660802f47c7f94|setting.diagnostics.reviewNeeded|確認が必要|—|確認が必要|Review needed|43462b8|承認|承認|採用|
|setting.diagnostics.issuesFound|Code.gs 1f574908d7d617bb|setting.diagnostics.issuesFound|問題があります|—|問題があります|Issues found|43462b8|承認|承認|採用|
|setting.diagnostics.results|Code.gs 4285bd7e41e891f5|setting.diagnostics.results|確認結果|—|確認結果|Results|43462b8|承認|承認|採用|
|setting.diagnostics.sources|Code.gs 669c9a9f108255da|setting.diagnostics.sources|参照元|—|参照元|Sources|5d3c034|承認|承認|採用|
|setting.diagnostics.sheets|Code.gs 9e9a290c6627f7fa|setting.diagnostics.sheets|対象シート|—|対象シート|Sheets|43462b8|承認|承認|採用|
|setting.diagnostics.candidates|Code.gs 286e9c4df18754bb|setting.diagnostics.candidates|処理候補|—|処理候補|Candidates|43462b8|承認|承認|採用|
|setting.diagnostics.messagesChecked|Code.gs bfb2570f84179447|setting.diagnostics.messagesChecked|本文確認|—|本文確認|Messages checked|5d3c034|承認|承認|採用|
|setting.diagnostics.excluded|Code.gs 36ba2095eb011c03|setting.diagnostics.excluded|対象外|—|対象外|Excluded|43462b8|承認|承認|採用|
|setting.diagnostics.checked|Code.gs 3afa9d48db8203ac|setting.diagnostics.checked|確認済み|—|確認済み|Checked|43462b8|承認|承認|採用|
|setting.diagnostics.issues|Code.gs e8a00db64830c1c9|setting.diagnostics.issues|問題あり|—|問題あり|Issues|43462b8|承認|承認|採用|
|setting.diagnostics.review|Code.gs f9e7c2b47dcb6bb7|setting.diagnostics.review|確認|—|確認|Review|43462b8|承認|承認|採用|
|setting.diagnostics.next|Code.gs 035adb41d7e127fd|setting.diagnostics.next|次にすること：|—|次にすること：|Next: |43462b8|承認|承認|採用|
|setting.diagnostics.theCheckReachedItsLimit|Code.gs d0ee1b295968cd47|setting.diagnostics.theCheckReachedItsLimit|確認件数が上限に達しました。結果は一部のデータに限られます。未確認のデータが残っています。|—|確認件数が上限に達しました。結果は一部のデータに限られます。未確認のデータが残っています。|The check reached its limit. These are partial results. Some data hasn’t been checked.|43462b8|承認|承認|採用|
|setting.diagnostics.sampleRecipientsAndMessages|Code.gs 357e2d066d5368f3|setting.diagnostics.sampleRecipientsAndMessages|宛先と本文の確認例|—|宛先と本文の確認例|Sample recipients and messages|5d3c034|承認|承認|採用|
|setting.diagnostics.actualDataUpToExamples|Code.gs 21d0a1b4f0d8c8b8|setting.diagnostics.actualDataUpToExamples|実データ・最大10件|—|実データ・最大10件|Actual data, up to 10 examples|5d3c034|承認|承認|採用|
|setting.diagnostics.nameMissing|Code.gs 5db885eba53db455|setting.diagnostics.nameMissing|名前未設定|—|名前未設定|Name missing|5d3c034|承認|承認|採用|
|setting.diagnostics.classMissing|Code.gs 2ea8a8c6f7c5d474|setting.diagnostics.classMissing|クラス未設定|—|クラス未設定|Class missing|5d3c034|承認|承認|採用|
|setting.diagnostics.recipient|Code.gs 7420445c9b2abca5|setting.diagnostics.recipient|宛先|—|宛先|Recipient|5d3c034|承認|承認|採用|
|setting.diagnostics.notSet|Code.gs b82044bc0eb99f9b|setting.diagnostics.notSet|未設定|—|未設定|Not set|88bf523|承認|承認|採用|
|setting.diagnostics.courseID|Code.gs 89d2fa4299209802|setting.diagnostics.courseID|コースID|—|コースID|Course ID|5d3c034|承認|承認|採用|
|setting.diagnostics.row|Code.gs b48ac9e1552a7f45|setting.diagnostics.row|{row}行目|row|{row}行目|Row {row}|5d3c034|承認|承認|採用|
|setting.diagnostics.readyToPost|Code.gs 2db12102adfc1a87|setting.diagnostics.readyToPost|送信待ち|—|送信待ち|Ready to post|5d3c034|承認|承認|採用|
|setting.diagnostics.savedMessageFromTheFeedback|Code.gs 5bd50088b301e755|setting.diagnostics.savedMessageFromTheFeedback|送信シートに保存されている本文です。|—|送信シートに保存されている本文です。|Saved message from the Feedback posts sheet.|5d3c034|承認|承認|採用|
|setting.diagnostics.previewGeneratedFromYourCurrent|Code.gs dfc6d86d6a72f00a|setting.diagnostics.previewGeneratedFromYourCurrent|現在の設定で確認用に生成した本文です。|—|現在の設定で確認用に生成した本文です。|Preview generated from your current settings.|5d3c034|承認|承認|採用|
|setting.diagnostics.emptyMessage|Code.gs ebc6f31f70f9889d|setting.diagnostics.emptyMessage|（本文なし）|—|（本文なし）|(Empty message)|5d3c034|承認|承認|採用|
|setting.diagnostics.noMessagesToShowCheck|Code.gs 0c6a6561f717c3c3|setting.diagnostics.noMessagesToShowCheck|表示できる本文はありません。上の確認結果をご覧ください。|—|表示できる本文はありません。上の確認結果をご覧ください。|No messages to show. Check the results above.|5d3c034|承認|承認|採用|
|setting.diagnostics.preflightCheck|Code.gs a653a324b0f147b2|setting.diagnostics.preflightCheck|送信前の診断|—|送信前の診断|Preflight check|43462b8|承認|承認|採用|
|setting.diagnostics.readsActualDataWithoutChanging|Code.gs 64a0d697d5975293|setting.diagnostics.readsActualDataWithoutChanging|実データを読み取り専用で確認します。|—|実データを読み取り専用で確認します。|Reads actual data without changing it.|43462b8|承認|承認|採用|
|setting.diagnostics.thisChecksCurrentDataOnly|Code.gs a700566c47797c02|setting.diagnostics.thisChecksCurrentDataOnly|診断時点のデータを確認する機能です。Google Classroomへの投稿権限や、今後の送信成功を保証するものではありません。設定やデータを変更したら、再度診断してください。|—|診断時点のデータを確認する機能です。Google Classroomへの投稿権限や、今後の送信成功を保証するものではありません。設定やデータを変更したら、再度診断してください。|This checks current data only. It can’t guarantee Classroom posting permission or future success. Run it again after changing settings or data.|43462b8|承認|承認|採用|
|setting.diagnostics.checkSavedSettings|Code.gs b35c6a9e4ab1168a|setting.diagnostics.checkSavedSettings|保存済み設定で診断する|—|保存済み設定で診断する|Check saved settings|43462b8|承認|承認|採用|
|setting.diagnostics.showResults|Code.gs 3ce1ec398ae7c0d2|setting.diagnostics.showResults|診断結果を表示|—|診断結果を表示|Show results|43462b8|承認|承認|採用|
|setting.health.systemStatus|Code.gs 51b17fe526fd8085|setting.health.systemStatus|運用の状態|—|運用の状態|System status|43462b8|承認|承認|採用|
|setting.health.causeAndNextSteps|Code.gs 294b7c961c751777|setting.health.causeAndNextSteps|原因・次にすること|—|原因・次にすること|Cause and next steps|43462b8|承認|承認|採用|
|setting.health.checkSheet|Code.gs 10fabc8c81d42cce|setting.health.checkSheet|シートを確認|—|シートを確認|Check sheet|43462b8|承認|承認|採用|
|setting.health.settingsFeedbackRecordsAndRecent|Code.gs 5135e75046678a0d|setting.health.settingsFeedbackRecordsAndRecent|設定・送信シート・直近の実行に問題はありません。|—|設定・送信シート・直近の実行に問題はありません。|Settings, feedback records and recent runs look good.|43462b8|承認|承認|採用|
|setting.health.refreshAndCheckErrorsAnd|Code.gs 125691c0a3861853|setting.health.refreshAndCheckErrorsAnd|状態を更新し、エラーと直近の実行を確認してください。|—|状態を更新し、エラーと直近の実行を確認してください。|Refresh and check errors and recent activity.|43462b8|承認|承認|採用|
|setting.health.errorHistory|Code.gs 9b2ee7be42626262|setting.health.errorHistory|過去のエラー履歴|—|過去のエラー履歴|Error history|43462b8|承認|承認|採用|
|setting.health.suffix|Code.gs 0954504cfaac3705|setting.health.suffix|件 ·|—|件 ·| ·|43462b8|承認|承認|採用|
|setting.health.viewHistory|Code.gs 309ed280db0458a2|setting.health.viewHistory|履歴を確認|—|履歴を確認|View history|43462b8|承認|承認|採用|
|setting.runDiagnostics.settingsChangedDuringTheCheck|Code.gs d40efc9bce05e864|setting.runDiagnostics.settingsChangedDuringTheCheck|診断中に設定が変更されました。状態を更新して再診断してください。|—|診断中に設定が変更されました。状態を更新して再診断してください。|Settings changed during the check. Refresh and run it again.|43462b8|承認|承認|採用|
|setting.runDiagnostics.checkCompleteReviewTheScope|Code.gs e0586f5d32cfcde6|setting.runDiagnostics.checkCompleteReviewTheScope|診断が完了しました。確認範囲と本文をご確認ください。|—|診断が完了しました。確認範囲と本文をご確認ください。|Check complete. Review the scope and messages.|43462b8|承認|承認|採用|
|setting.runDiagnostics.checkCompleteReviewTheSuggested|Code.gs 0fd5e570cf8f8674|setting.runDiagnostics.checkCompleteReviewTheSuggested|診断が完了しました。確認結果の「次にすること」をご確認ください。|—|診断が完了しました。確認結果の「次にすること」をご確認ください。|Check complete. Review the suggested next steps.|43462b8|承認|承認|採用|
|setting.maintenanceSheetLinks.openSpreadsheet|Code.gs bb6ad2c67202d190|setting.maintenanceSheetLinks.openSpreadsheet|スプレッドシートを開く|—|スプレッドシートを開く|Open spreadsheet|43462b8|承認|承認|採用|
|setting.maintenanceSheetLinks.noSpreadsheetConnected|Code.gs f42956f6acf441bb|setting.maintenanceSheetLinks.noSpreadsheetConnected|スプレッドシート未接続|—|スプレッドシート未接続|No spreadsheet connected|43462b8|承認|承認|採用|
|setting.returnOverview.automationOff|Code.gs 2cc99355300d83fa|setting.returnOverview.automationOff|自動実行停止中|—|自動実行停止中|Automation off|43462b8|承認|承認|採用|
|setting.returnOverview.automationStatusUnknown|Code.gs 1d28c619692231b1|setting.returnOverview.automationStatusUnknown|自動実行の状態不明|—|自動実行の状態不明|Automation status unknown|43462b8|承認|承認|採用|
|setting.returnOverview.checkingFeedbackStatus|Code.gs f3c6b01d20a4945e|setting.returnOverview.checkingFeedbackStatus|返却状況を集計しています…|—|返却状況を集計しています…|Checking feedback status…|43462b8|承認|承認|採用|
|setting.returnOverview.selectRefreshForTheLatest|Code.gs 1f85f67c357e747c|setting.returnOverview.selectRefreshForTheLatest|情報更新で最新の返却状況を確認してください。|—|情報更新で最新の返却状況を確認してください。|Select Refresh for the latest feedback status.|43462b8|承認|承認|採用|
|setting.returnOverview.checkWhetherFeedbackWasPosted|Code.gs 7edf6cc878b8ec2c|setting.returnOverview.checkWhetherFeedbackWasPosted|投稿結果を確認してください|—|投稿結果を確認してください|Check whether feedback was posted|43462b8|承認|承認|採用|
|setting.returnOverview.reviewNeeded|Code.gs 7a69c0dff8b7cd4e|setting.returnOverview.reviewNeeded|確認が必要です|—|確認が必要です|Review needed|43462b8|承認|承認|採用|
|setting.returnOverview.runningNormally|Code.gs 214e0e69d11b94dd|setting.returnOverview.runningNormally|正常に稼働しています|—|正常に稼働しています|Running normally|43462b8|承認|承認|採用|
|setting.returnOverview.thesePostsWonTBe|Code.gs 985ef697cbbea29e|setting.returnOverview.thesePostsWonTBe|対象の送信行は自動で再送しません。|—|対象の送信行は自動で再送しません。|These posts won’t be retried automatically.|43462b8|承認|承認|採用|
|setting.returnOverview.checkTheClassBreakdownFor|Code.gs bc4d154e6963b206|setting.returnOverview.checkTheClassBreakdownFor|クラスの内訳から原因を確認してください。|—|クラスの内訳から原因を確認してください。|Check the class breakdown for details.|43462b8|承認|承認|採用|
|setting.returnOverview.checkAutomationSettings|Code.gs db4b61c2f6b12951|setting.returnOverview.checkAutomationSettings|自動実行の設定を確認してください。|—|自動実行の設定を確認してください。|Check automation settings.|43462b8|承認|承認|採用|
|setting.returnOverview.checkRunResultsInMaintenance|Code.gs 9abde50be877f05f|setting.returnOverview.checkRunResultsInMaintenance|メンテナンスで実行結果を確認してください。|—|メンテナンスで実行結果を確認してください。|Check run results in Maintenance.|43462b8|承認|承認|採用|
|setting.returnOverview.noActionNeeded|Code.gs c86d16b15d3774c0|setting.returnOverview.noActionNeeded|手動で対応する問題はありません。|—|手動で対応する問題はありません。|No action needed.|43462b8|承認|承認|採用|
|setting.returnOverview.daily|Code.gs b41150fccefd60ff|setting.returnOverview.daily|毎日|—|毎日|Daily |43462b8|承認|承認|採用|
|setting.returnOverview.runHistory|Code.gs 43afac634f4dccef|setting.returnOverview.runHistory|実行履歴|—|実行履歴|Run history|43462b8|承認|承認|採用|
|setting.returnOverview.preparation|Code.gs b56aeb2ebc7cd10b|setting.returnOverview.preparation|送信準備|—|送信準備|Preparation|43462b8|承認|承認|採用|
|setting.returnOverview.individualFeedback|Code.gs 8fc7dfe511597ec1|setting.returnOverview.individualFeedback|個別返却|—|個別返却|Individual feedback|5d3c034|承認|承認|採用|
|setting.returnOverview.postingResultUnknown|Code.gs fbf5509df0b6b799|setting.returnOverview.postingResultUnknown|投稿結果不明|—|投稿結果不明|Posting result unknown|43462b8|承認|承認|採用|
|setting.returnOverview.waitingToVerifyPostID|Code.gs ceb988e7165b8eff|setting.returnOverview.waitingToVerifyPostID|投稿IDの照合待ち|—|投稿IDの照合待ち|Waiting to verify post ID|43462b8|承認|承認|採用|
|setting.returnOverview.postedCheckRecords|Code.gs 790df02d99ad42ba|setting.returnOverview.postedCheckRecords|投稿済み・記録を確認|—|投稿済み・記録を確認|Posted. Check records|43462b8|承認|承認|採用|
|setting.returnOverview.postingFailed|Code.gs 97e6e28f61779627|setting.returnOverview.postingFailed|送信エラー|—|送信エラー|Posting failed|43462b8|承認|承認|採用|
|setting.returnOverview.conflictingRecords|Code.gs 8715821007b7a648|setting.returnOverview.conflictingRecords|記録の不整合|—|記録の不整合|Conflicting records|43462b8|承認|承認|採用|
|setting.returnOverview.checkRecipientAndOriginalResponse|Code.gs cf3c226daabaafb9|setting.returnOverview.checkRecipientAndOriginalResponse|送信先・元回答を確認|—|送信先・元回答を確認|Check recipient and original response|43462b8|承認|承認|採用|
|setting.returnOverview.checkPost|Code.gs a7c45840dde2ea04|setting.returnOverview.checkPost|投稿を確認 →|—|投稿を確認 →|Check post →|43462b8|承認|承認|採用|
|setting.returnOverview.openFeedbackSheet|Code.gs 802f4b3f5d8f9d34|setting.returnOverview.openFeedbackSheet|送信シートへ|—|送信シートへ|Open Feedback posts sheet|5d3c034|承認|承認|採用|
|setting.returnOverview.viewBreakdown|Code.gs 9a55b499bc47c8d6|setting.returnOverview.viewBreakdown|内訳を見る|—|内訳を見る|View breakdown|5d3c034|承認|承認|採用|
|setting.returnOverview.issuesWithoutASourceResponse|Code.gs 1ab41628337af4b2|setting.returnOverview.issuesWithoutASourceResponse|元回答のない問題|—|元回答のない問題|Issues without a source response: |43462b8|承認|承認|採用|
|setting.returnOverview.checkThePostingRecords|Code.gs 4fff1c59da457da2|setting.returnOverview.checkThePostingRecords|件。送信記録を確認してください。|—|件。送信記録を確認してください。|. Check the posting records.|43462b8|承認|承認|採用|
|setting.returnOverview.postingRecordsToReview|Code.gs 93ad981cfddfea3e|setting.returnOverview.postingRecordsToReview|確認が必要な送信記録|—|確認が必要な送信記録|Posting records to review|43462b8|承認|承認|採用|
|setting.returnOverview.feedbackPosts|Code.gs ed97fb4fb1666882|setting.returnOverview.feedbackPosts|送信シート|—|送信シート|Feedback posts|5d3c034|承認|承認|採用|
|setting.returnOverview.rows|Code.gs 60f402b031bc8cef|setting.returnOverview.rows|{row}行|row|{row}行|Row {row}|5d3c034|承認|承認|採用|
|setting.returnOverview.noRecoveryHistoryYet|Code.gs be2853683198aa6b|setting.returnOverview.noRecoveryHistoryYet|まだ復旧履歴はありません。|—|まだ復旧履歴はありません。|No recovery history yet.|5d3c034|承認|承認|採用|
|setting.returnOverview.feedbackByClass|Code.gs 7d2409c7cf6be75b|setting.returnOverview.feedbackByClass|クラス別の返却状況|—|クラス別の返却状況|Feedback by class|43462b8|承認|承認|採用|
|setting.returnOverview.classAndResponseTab|Code.gs 6e96b37fa4e8ea63|setting.returnOverview.classAndResponseTab|クラス・回答タブ|—|クラス・回答タブ|Class and response tab|43462b8|承認|承認|採用|
|setting.returnOverview.ungraded|Code.gs a3f7a784a7708745|setting.returnOverview.ungraded|未採点|—|未採点|Ungraded|43462b8|承認|承認|採用|
|setting.returnOverview.returned|Code.gs d4543621b7a0b757|setting.returnOverview.returned|返却済み|—|返却済み|Posted|5d3c034|承認|承認|採用|
|setting.returnOverview.total|Code.gs f52086c245750540|setting.returnOverview.total|合計|—|合計|Total|43462b8|承認|承認|採用|
|setting.returnOverview.manualAndAutomaticRepairs|Code.gs 6566908394640afd|setting.returnOverview.manualAndAutomaticRepairs|対応・自動修復の履歴|—|対応・自動修復の履歴|Manual and automatic repairs|43462b8|承認|承認|採用|
|setting.maintenance.recheckPostIDs|Code.gs 97b55bfaead593d4|setting.maintenance.recheckPostIDs|投稿IDを再照合|—|投稿IDを再照合|Recheck post IDs|43462b8|承認|承認|採用|
|setting.maintenance.errorHistory|Code.gs 565526b0eb705108|setting.maintenance.errorHistory|エラー履歴|—|エラー履歴|Error history|43462b8|承認|承認|採用|
|setting.maintenance.formAvailabilityAndMaterials|Code.gs f373b0bb0ef31f53|setting.maintenance.formAvailabilityAndMaterials|フォームの受付・資料投稿|—|フォームの受付・資料投稿|Form availability and materials|43462b8|承認|承認|採用|
|setting.maintenance.recheckingRepairsRecordsOnlyNothing|Code.gs b348827f227c85d9|setting.maintenance.recheckingRepairsRecordsOnlyNothing|再照合は記録の修復だけを行います。Classroomへの投稿はありません。|—|再照合は記録の修復だけを行います。Classroomへの投稿はありません。|Rechecking repairs records only. Nothing is posted to Classroom.|43462b8|承認|承認|採用|
|setting.maintenance.bulkActionsAndMigration|Code.gs 229d123ef3ec833d|setting.maintenance.bulkActionsAndMigration|一括操作・旧データの移行|—|一括操作・旧データの移行|Bulk actions and migration|43462b8|承認|承認|採用|
|setting.maintenance.clearData|Code.gs 6f5c75804feb8c1d|setting.maintenance.clearData|データのクリア|—|データのクリア|Clear data|43462b8|承認|承認|採用|
|setting.maintenance.legacyGradesSource|Code.gs fc3bf43ee09f70e5|setting.maintenance.legacyGradesSource|旧評価データ（移行元）|—|旧評価データ（移行元）|Legacy grades (source)|43462b8|承認|承認|採用|
|setting.maintenance.migrateBeforeClearing|Code.gs f40e894bf5f585ff|setting.maintenance.migrateBeforeClearing|件。移行前にクリアしないでください。|—|件。移行前にクリアしないでください。|. Migrate before clearing.|43462b8|承認|承認|採用|
|setting.maintenance.clear|Code.gs d9e69cf6412e6a72|setting.maintenance.clear|クリア|—|クリア|Clear|43462b8|承認|承認|採用|
|setting.maintenance.awaitingReview|Code.gs f7d4900feb88b3c4|setting.maintenance.awaitingReview|件 · 確認待ち|—|件 · 確認待ち| · Awaiting review: |43462b8|承認|承認|採用|
|setting.maintenance.errorLog|Code.gs 37d5d27ff526c561|setting.maintenance.errorLog|エラーログ|—|エラーログ|Error log|43462b8|承認|承認|採用|
|setting.recoveryAction.automationHistory|Code.gs 2a671102baaefe74|setting.recoveryAction.automationHistory|自動実行の履歴|—|自動実行の履歴|Automation history|43462b8|承認|承認|採用|
|setting.recoveryAction.noResponsesNeedReview|Code.gs 0732cc62df2a3e8d|setting.recoveryAction.noResponsesNeedReview|確認が必要な回答はありません。|—|確認が必要な回答はありません。|No responses need review.|5d3c034|承認|承認|採用|
|setting.recoveryAction.checkPost|Code.gs 82f1d8348cf6e58d|setting.recoveryAction.checkPost|投稿結果の確認|—|投稿結果の確認|Check post|43462b8|承認|承認|採用|
|setting.recoveryAction.aPostIDExistsIf|Code.gs d996563357a2f75c|setting.recoveryAction.aPostIDExistsIf|投稿IDがあります。保留にすると次回の定時送信で再照合します。|—|投稿IDがあります。保留にすると次回の定時送信で再照合します。|A post ID exists. If you decide later, the next scheduled run will check it again.|43462b8|承認|承認|採用|
|setting.recoveryAction.plannedMessage|Code.gs f2ebed0968ac7ff8|setting.recoveryAction.plannedMessage|送信予定だった内容|—|送信予定だった内容|Planned message|43462b8|承認|承認|採用|
|setting.recoveryAction.checkClassroom|Code.gs f7b72c82f4d36711|setting.recoveryAction.checkClassroom|Classroomで確認 ↗|—|Classroomで確認 ↗|Check Classroom ↗|43462b8|承認|承認|採用|
|setting.recoveryAction.decideLater|Code.gs e253f9d55a7daff0|setting.recoveryAction.decideLater|保留にする|—|保留にする|Decide later|43462b8|承認|承認|採用|
|setting.recoveryAction.recheckAllPostIDs|Code.gs 8e5b38b9b558934d|setting.recoveryAction.recheckAllPostIDs|全件の投稿IDを再照合|—|全件の投稿IDを再照合|Recheck all post IDs|43462b8|承認|承認|採用|
|setting.recoveryAction.checkClassroomHome|Code.gs 2d722271c9379aa1|setting.recoveryAction.checkClassroomHome|Classroomのホームで確認 ↗|—|Classroomのホームで確認 ↗|Check Classroom home ↗|43462b8|承認|承認|採用|
|setting.recoveryAction.resendThisPostOnly|Code.gs a63b8df5edb12fab|setting.recoveryAction.resendThisPostOnly|この1件を再送しますか？|—|この1件を再送しますか？|Resend this post only?|43462b8|承認|承認|採用|
|setting.recoveryAction.markAsPosted|Code.gs ef38ba7e41ab892e|setting.recoveryAction.markAsPosted|投稿済みとして記録しますか？|—|投稿済みとして記録しますか？|Mark as posted?|43462b8|承認|承認|採用|
|setting.recoveryAction.couldnTConfirmTheRecovery|Code.gs 89050e8cd6e49576|setting.recoveryAction.couldnTConfirmTheRecovery|復旧結果を確認できませんでした。情報更新してから状態を確認してください。|—|復旧結果を確認できませんでした。情報更新してから状態を確認してください。|Couldn’t confirm the recovery result. Refresh and check before continuing. |43462b8|承認|承認|採用|
|setting.recoveryAction.couldnTReloadSelectRefresh|Code.gs 6f798de385af4439|setting.recoveryAction.couldnTReloadSelectRefresh|画面の更新に失敗しました。情報更新してください。|—|画面の更新に失敗しました。情報更新してください。|Couldn’t reload. Select Refresh.|43462b8|承認|承認|採用|
|setting.settings.everythingForMigration|Code.gs 6e394b312c30427b|setting.settings.everythingForMigration|全部まとめて（引っ越し用）|—|全部まとめて（引っ越し用）|Everything (for migration)|43462b8|承認|承認|採用|
|setting.settings.oneFileWithManagementSettings|Code.gs 3e020e20610d909a|setting.settings.oneFileWithManagementSettings|管理設定・採点設定・採点テンプレパックを1ファイルにまとめます。読み込みでは3種類とも置き換えます。|—|管理設定・採点設定・採点テンプレパックを1ファイルにまとめます。読み込みでは3種類とも置き換えます。|One file with management settings, grading settings and grading templates. Importing replaces all three.|43462b8|承認|承認|採用|
|setting.settings.managementSettings|Code.gs 152ec1d12e3eb32d|setting.settings.managementSettings|管理設定|—|管理設定|Management settings|43462b8|承認|承認|採用|
|setting.settings.includesFeedbackFieldsMessageGraded|Code.gs 1241790ef4d6ffaa|setting.settings.includesFeedbackFieldsMessageGraded|取り込み項目・返信本文・採点済みの判定列・自動実行の希望時刻を保存します。読み込みでは管理設定を置き換えます。|—|取り込み項目・返信本文・採点済みの判定列・自動実行の希望時刻を保存します。読み込みでは管理設定を置き換えます。|Includes feedback fields, message, graded indicator and preferred schedule. Importing replaces management settings.|43462b8|承認|承認|採用|
|setting.settings.gradingSettings|Code.gs 3ccfb8e98f320b18|setting.settings.gradingSettings|採点設定|—|採点設定|Grading settings|5d3c034|承認|承認|採用|
|setting.settings.includesDisplayedColumnsScoresComments|Code.gs 5b03b2dfe4435f8f|setting.settings.includesDisplayedColumnsScoresComments|表示列・得点列・講評列とテンプレートの選択を保存します。点数や講評の中身、テンプレート本体は含みません。読み込みでは採点設定を置き換えます。|—|表示列・得点列・講評列とテンプレートの選択を保存します。点数や講評の中身、テンプレート本体は含みません。読み込みでは採点設定を置き換えます。|Saves which columns to use for display, scores and comments, plus your template choice. Does not include actual scores, comments or templates. Importing replaces grading settings.|5d3c034|承認|承認|採用|
|setting.settings.gradingTemplatePack|Code.gs 5aa8d954baa2bbc6|setting.settings.gradingTemplatePack|採点テンプレパック|—|採点テンプレパック|Grading template pack|5d3c034|承認|承認|採用|
|setting.settings.includesConditionsCommentsOutputVisibility|Code.gs f749ba65a7a2c79d|setting.settings.includesConditionsCommentsOutputVisibility|テンプレートの条件・講評文・出力ごとの表示・各枠の入力制限を保存します。読み込みでは追加します。同名のテンプレートが1つでもあると、全体を読み込みません。|—|テンプレートの条件・講評文・出力ごとの表示・各枠の入力制限を保存します。読み込みでは追加します。同名のテンプレートが1つでもあると、全体を読み込みません。|Includes conditions, comments, output visibility and input limits. Importing adds templates. If any name already exists, nothing is imported.|5d3c034|承認|承認|採用|
|setting.settings.currentSettings|Code.gs 3aad46aa549346ae|setting.settings.currentSettings|編集中の設定|—|編集中の設定|Current settings|43462b8|承認|承認|採用|
|setting.settings.saveFormsFieldsAndMessage|Code.gs ec167e4a50da909b|setting.settings.saveFormsFieldsAndMessage|フォーム・項目・本文をまとめて保存|—|フォーム・項目・本文をまとめて保存|Save forms, fields and message together|43462b8|承認|承認|採用|
|setting.settings.saveChanges|Code.gs eed25c8d8853558d|setting.settings.saveChanges|変更を保存|—|変更を保存|Save changes|43462b8|承認|承認|採用|
|setting.settings.scheduleChangesArePendingSaving|Code.gs 2f3e1b94d8a21149|setting.settings.scheduleChangesArePendingSaving|時間帯の入力は未確定です。ここで保存しても自動実行は変わりません。|—|時間帯の入力は未確定です。ここで保存しても自動実行は変わりません。|Schedule changes are pending. Saving here won’t change automation.|43462b8|承認|承認|採用|
|setting.settings.confirmScheduleInAutomation|Code.gs d6a437b66d526e54|setting.settings.confirmScheduleInAutomation|自動実行で時間帯を確定|—|自動実行で時間帯を確定|Confirm schedule in Automation|43462b8|承認|承認|採用|
|setting.settings.onlySavedSettingsAreExported|Code.gs fb43f2e5c470ec8f|setting.settings.onlySavedSettingsAreExported|書き出しは保存済みの内容が対象です。管理・採点・テンプレ編集の各画面で変更を保存してください。時間帯は自動実行画面で確定します。|—|書き出しは保存済みの内容が対象です。管理・採点・テンプレ編集の各画面で変更を保存してください。時間帯は自動実行画面で確定します。|Only saved settings are exported. Save your changes in management, grading and template editing first. Confirm schedules in Automation.|43462b8|承認|承認|採用|
|setting.settings.importAndExportJSON|Code.gs 14357204df931d72|setting.settings.importAndExportJSON|JSONの入出力|—|JSONの入出力|Import and export JSON|43462b8|承認|承認|採用|
|setting.settings.excludesRostersPostsActiveAutomation|Code.gs f4166ec83b74511e|setting.settings.excludesRostersPostsActiveAutomation|名簿・送信履歴・自動実行の有効状態に加え、回答・採点結果・フォーム受付終了予約も含みません。|—|名簿・送信履歴・自動実行の有効状態に加え、回答・採点結果・フォーム受付終了予約も含みません。|Excludes rosters, posts, active automation, responses, grades and scheduled form closing times.|43462b8|承認|承認|採用|
|setting.settings.moveRostersResponsesGradesAnd|Code.gs 48704be1e1a3666c|setting.settings.moveRostersResponsesGradesAnd|名簿・回答・採点結果・送信履歴の移行はスプレッドシート側で行ってください。|—|名簿・回答・採点結果・送信履歴の移行はスプレッドシート側で行ってください。|Move rosters, responses, grades and posting history in the spreadsheet.|43462b8|承認|承認|採用|
|setting.settings.export|Code.gs 6224657a5d4fc7a9|setting.settings.export|出力|—|出力|Export|43462b8|承認|承認|採用|
|setting.settings.exportType|Code.gs 27c09f7a74df8cbc|setting.settings.exportType|出力する種類|—|出力する種類|Export type|43462b8|承認|承認|採用|
|setting.settings.includeTheFormTemplateURL|Code.gs b5d8a52d0d21b158|setting.settings.includeTheFormTemplateURL|ひな形フォームのURLを含める|—|ひな形フォームのURLを含める|Include the form template URL|43462b8|承認|承認|採用|
|setting.settings.includeReminderEmailAddresses|Code.gs 3924acfee7b7df17|setting.settings.includeReminderEmailAddresses|通知先メールを含める|—|通知先メールを含める|Include reminder email addresses|43462b8|承認|承認|採用|
|setting.settings.exportJSON|Code.gs 24eb523988b8b677|setting.settings.exportJSON|JSONを書き出す|—|JSONを書き出す|Export JSON|43462b8|承認|承認|採用|
|setting.settings.import|Code.gs 0eaa3519486fa8ec|setting.settings.import|入力|—|入力|Import|43462b8|承認|承認|採用|
|setting.settings.jsonFile|Code.gs b010d1597e9bcead|setting.settings.jsonFile|読み込むJSONファイル|—|読み込むJSONファイル|JSON file|43462b8|承認|承認|採用|
|setting.settings.turretDetectsTheFileType|Code.gs 5415210666443b58|setting.settings.turretDetectsTheFileType|種類はファイルの内容から自動判定します。内容を確認してから適用してください。|—|種類はファイルの内容から自動判定します。内容を確認してから適用してください。|Turret detects the file type. Review before applying.|43462b8|承認|承認|採用|
|setting.settings.detected|Code.gs a48605ae344e27bd|setting.settings.detected|判定結果：|—|判定結果：|Detected:|43462b8|承認|承認|採用|
|setting.settings.applyReviewedSettings|Code.gs 1e6908b0e35e1c31|setting.settings.applyReviewedSettings|確認した設定を適用|—|確認した設定を適用|Apply reviewed settings|43462b8|承認|承認|採用|
|setting.settings.cancelImport|Code.gs a7217a2811bec76a|setting.settings.cancelImport|読み込みを取り消す|—|読み込みを取り消す|Cancel import|43462b8|承認|承認|採用|
|setting.legacyMigration.migrateLegacyGrades|Code.gs c557de8e7a0a9dbe|setting.legacyMigration.migrateLegacyGrades|旧評価データの移行|—|旧評価データの移行|Migrate legacy grades|43462b8|承認|承認|採用|
|setting.legacyMigration.prepareFeedbackUsesPreviouslyImported|Code.gs 4fd4b3b494cc1afd|setting.legacyMigration.prepareFeedbackUsesPreviouslyImported|「送信データを準備」で、旧取り込み値を優先して引き継ぎます。旧シートは確認用に残ります。|—|「送信データを準備」で、旧取り込み値を優先して引き継ぎます。旧シートは確認用に残ります。|Prepare feedback uses previously imported values first. The old sheet stays available for review.|43462b8|承認|承認|採用|
|setting.legacyMigration.notMigrated|Code.gs 5da5ac20c43b4c38|setting.legacyMigration.notMigrated|未移行|—|未移行|Not migrated: |43462b8|承認|承認|採用|
|setting.legacyMigration.checkLegacyGrades|Code.gs 0f02d0e436c65b49|setting.legacyMigration.checkLegacyGrades|旧評価データを確認|—|旧評価データを確認|Check legacy grades|43462b8|承認|承認|採用|
|setting.bulkReturn.feedbackRecords|Code.gs 66cd9af9482f5255|setting.bulkReturn.feedbackRecords|送信データ|—|送信データ|Feedback records|43462b8|承認|承認|採用|
|setting.bulkReturn.prepareFeedback|Code.gs b661eb0259e11d5d|setting.bulkReturn.prepareFeedback|1　送信データを準備|—|1　送信データを準備|1  Prepare feedback|43462b8|承認|承認|採用|
|setting.bulkReturn.gradedResponsesSaveMessagesAnd|Code.gs f5f4fd71fe68d600|setting.bulkReturn.gradedResponsesSaveMessagesAnd|採点済みの回答 → 返信本文と宛先を送信シートに保存|—|採点済みの回答 → 返信本文と宛先を送信シートに保存|Graded responses → Save messages and recipients to the Feedback posts sheet|5d3c034|承認|承認|採用|
|setting.bulkReturn.prepare|Code.gs 8f6c293bbd0e29a8|setting.bulkReturn.prepare|準備する|—|準備する|Prepare|43462b8|承認|承認|採用|
|setting.bulkReturn.postToStudents|Code.gs 75b025b816fa16ff|setting.bulkReturn.postToStudents|2　生徒に送信|—|2　生徒に送信|2  Post to students|43462b8|承認|承認|採用|
|setting.bulkReturn.savedUnpostedMessagesClassroom|Code.gs 12fab3de51336150|setting.bulkReturn.savedUnpostedMessagesClassroom|保存済みの未送信本文 → Classroom|—|保存済みの未送信本文 → Classroom|Saved, unposted messages → Classroom|43462b8|承認|承認|採用|
|setting.bulkReturn.reviewPosts|Code.gs bdcf11ce273e55f1|setting.bulkReturn.reviewPosts|送信内容を確認|—|送信内容を確認|Review posts|43462b8|承認|承認|採用|
|setting.bulkReturn.changingGradesOrTemplatesAfter|Code.gs 03053bcbfe75f5cc|setting.bulkReturn.changingGradesOrTemplatesAfter|準備後の採点・テンプレート変更で、保存済みの本文は自動更新されません。|—|準備後の採点・テンプレート変更で、保存済みの本文は自動更新されません。|Changing grades or templates after preparation won’t update saved messages.|43462b8|承認|承認|採用|
|setting.updateDirtyStatus.unsaved|Code.gs 0d2535a438668997|setting.updateDirtyStatus.unsaved|未保存：|—|未保存：|Unsaved: |5d3c034|承認|承認|採用|
|setting.updateDirtyStatus.inputIsKeptWhenSwitching|Code.gs 260a3a1c7d8f41c4|setting.updateDirtyStatus.inputIsKeptWhenSwitching|（画面の切り替え・状態の更新でも入力を保持）|—|（画面の切り替え・状態の更新でも入力を保持）| (input is kept when switching screens or refreshing)|5d3c034|承認|承認|採用|
|setting.updateDirtyStatus.showingSavedSettings|Code.gs 92d518b6e6262b43|setting.updateDirtyStatus.showingSavedSettings|保存済みの設定を表示しています|—|保存済みの設定を表示しています|Showing saved settings|5d3c034|承認|承認|採用|
|setting.requireSaved.saveTheseStepsFirstOr|Code.gs 688fcccac2a32ad6|setting.requireSaved.saveTheseStepsFirstOr|先に未保存の手順を保存するか「入力を戻す」を選んでください：|—|先に未保存の手順を保存するか「入力を戻す」を選んでください：|Save these steps first or choose Undo changes: |43462b8|承認|承認|採用|
|setting.requireSaved.yourInputIsStillHere|Code.gs dae9895a4ae68829|setting.requireSaved.yourInputIsStillHere|入力内容は保持しています。|—|入力内容は保持しています。|Your input is still here.|43462b8|承認|承認|採用|
|setting.refresh.couldnTLoadSettingsSelect|Code.gs 99fd61b89fc97783|setting.refresh.couldnTLoadSettingsSelect|現在の設定を取得できませんでした。「状態を更新」で再試行してください。自動実行の停止はできます。|—|現在の設定を取得できませんでした。「状態を更新」で再試行してください。自動実行の停止はできます。|Couldn’t load settings. Select Refresh status to try again. You can still stop automation.|5d3c034|承認|承認|採用|
|setting.saveWithColumns.couldnTCheckResponseColumns|Code.gs 989d628fa3a1578f|setting.saveWithColumns.couldnTCheckResponseColumns|回答列を確認できません。候補を再取得してください。|—|回答列を確認できません。候補を再取得してください。|Couldn’t check response columns. Load the names again.|43462b8|承認|承認|採用|
|setting.saveWithColumns.resumeColumnSetupFirst|Code.gs 14c1017339addf99|setting.saveWithColumns.resumeColumnSetupFirst|先に列の設定を再開してください。|—|先に列の設定を再開してください。|Resume column setup first.|43462b8|承認|承認|採用|
|setting.saveWithColumns.enterANewColumnName|Code.gs a7a6ac3198579a79|setting.saveWithColumns.enterANewColumnName|新しい列名を入力してください。|—|新しい列名を入力してください。|Enter a new column name.|43462b8|承認|承認|採用|
|setting.saveWithColumns.reviewColumnsToAdd|Code.gs 72a1c344098411e7|setting.saveWithColumns.reviewColumnsToAdd|追加する列を確認|—|追加する列を確認|Review columns to add|43462b8|承認|承認|採用|
|setting.saveWithColumns.across|Code.gs 17b166cb19320701|setting.saveWithColumns.across|全|—|全|Across |43462b8|承認|承認|採用|
|setting.saveWithColumns.theseColumnsWillBeAdded|Code.gs 5b91be218a6ebde0|setting.saveWithColumns.theseColumnsWillBeAdded|今後作成するフォームの回答タブに追加します。|—|今後作成するフォームの回答タブに追加します。|These columns will be added to new response tabs.|43462b8|承認|承認|採用|
|setting.saveWithColumns.existingResponsesAndGradesAre|Code.gs 3a286a11760a2540|setting.saveWithColumns.existingResponsesAndGradesAre|既存の回答と採点値は保持します。|—|既存の回答と採点値は保持します。|Existing responses and grades are kept.|43462b8|承認|承認|採用|
|setting.saveWithColumns.save|Code.gs add24dedb7a47226|setting.saveWithColumns.save|保存する|—|保存する|Save|43462b8|承認|承認|採用|
|setting.saveWithColumns.settingsSaved|Code.gs 8860748ed5d3ac98|setting.saveWithColumns.settingsSaved|設定を保存しました。|—|設定を保存しました。|Settings saved.|43462b8|承認|承認|採用|
|setting.saveWithColumns.yourScheduleEditsAreStill|Code.gs 758c4bf310cd7d4b|setting.saveWithColumns.yourScheduleEditsAreStill|時間帯の入力は保持しています。|—|時間帯の入力は保持しています。|Your schedule edits are still here.|43462b8|承認|承認|採用|
|setting.saveAllSettings.confirmTheScheduleInAutomation|Code.gs 28430d555ab5554d|setting.saveAllSettings.confirmTheScheduleInAutomation|時間帯は「自動実行」で確定してください。入力は保持しています。|—|時間帯は「自動実行」で確定してください。入力は保持しています。|Confirm the schedule in Automation. Your edits are still here.|43462b8|承認|承認|採用|
|setting.saveAllSettings.noChangesToSave|Code.gs 26e568b09d25c256|setting.saveAllSettings.noChangesToSave|保存する変更はありません。|—|保存する変更はありません。|No changes to save.|43462b8|承認|承認|採用|
|setting.saveAllSettings.settingsChangedElsewhereCheckEach|Code.gs d7218f7751c70b77|setting.saveAllSettings.settingsChangedElsewhereCheckEach|外部で設定が変更されています。各手順の入力を確認し、競合を解消してから保存してください。入力は保持しています。|—|外部で設定が変更されています。各手順の入力を確認し、競合を解消してから保存してください。入力は保持しています。|Settings changed elsewhere. Check each step and resolve conflicts before saving. Your input is still here.|43462b8|承認|承認|採用|
|setting.confirmAction.continue|Code.gs 1bfa5ce0f9fa2991|setting.confirmAction.continue|実行する|—|実行する|Continue|43462b8|承認|承認|採用|
|setting.actionSummary.recipientsStudentsListedOnThe|Code.gs 56981ad5ff6c020a|setting.actionSummary.recipientsStudentsListedOnThe|送信先：送信シートの生徒（Classroom）|—|送信先：送信シートの生徒（Classroom）|Recipients: students listed on the Feedback posts sheet (Classroom)|5d3c034|承認|承認|採用|
|setting.actionSummary.notPosted|Code.gs 7de38aa8ba666cac|setting.actionSummary.notPosted|未送信：|—|未送信：|Not posted: |43462b8|承認|承認|採用|
|setting.actionSummary.awaitingConfirmation|Code.gs fe2fe7b0d864b0fd|setting.actionSummary.awaitingConfirmation|送信確認待ち：|—|送信確認待ち：|Posting unconfirmed: |43462b8|承認|承認|採用|
|setting.actionSummary.noAutomaticRetry|Code.gs 7c3d177371d4baab|setting.actionSummary.noAutomaticRetry|件（自動再送しません）|—|件（自動再送しません）| (no automatic retry)|43462b8|承認|承認|採用|
|setting.actionSummary.youCanTUndoPosts|Code.gs d74d20c3189a183e|setting.actionSummary.youCanTUndoPosts|送信後のメッセージは取り消せません。先に送信シートの本文と宛先をご確認ください。|—|送信後のメッセージは取り消せません。先に送信シートの本文と宛先をご確認ください。|You can’t undo posts. Check the saved messages and recipients on the Feedback posts sheet first.|5d3c034|承認|承認|採用|
|setting.actionSummary.legacyGrades|Code.gs 769b056e165a09d1|setting.actionSummary.legacyGrades|対象：評価データ|—|対象：評価データ|Legacy grades: |43462b8|承認|承認|採用|
|setting.actionSummary.thisPermanentlyRemovesDataRows|Code.gs b364b6ca5b6fffa1|setting.actionSummary.thisPermanentlyRemovesDataRows|データ行を削除します。元のフォーム回答と送信シートは残ります。削除は元に戻せません。|—|データ行を削除します。元のフォーム回答と送信シートは残ります。削除は元に戻せません。|This permanently removes data rows. Original responses and the Feedback posts sheet are kept.|5d3c034|承認|承認|採用|
|setting.actionSummary.notPosted2|Code.gs 58417b441d5b979b|setting.actionSummary.notPosted2|未送信|—|未送信|Not posted: |43462b8|承認|承認|採用|
|setting.actionSummary.errorLog|Code.gs 30947b18027c754e|setting.actionSummary.errorLog|対象：エラーシート|—|対象：エラーシート|Error log: |43462b8|承認|承認|採用|
|setting.actionSummary.thisPermanentlyClearsTheLog|Code.gs 879ced36c4e31491|setting.actionSummary.thisPermanentlyClearsTheLog|エラーログを削除します。原因そのものは解消されません。削除は元に戻せません。|—|エラーログを削除します。原因そのものは解消されません。削除は元に戻せません。|This permanently clears the log. It won’t fix the underlying issues.|43462b8|承認|承認|採用|
|setting.runAction.postToStudents|Code.gs dab18dae046e5a2b|setting.runAction.postToStudents|生徒への送信|—|生徒への送信|Post to students|43462b8|承認|承認|採用|
|setting.runAction.clearLegacyGrades|Code.gs 3ba684593d3ebd73|setting.runAction.clearLegacyGrades|評価データの削除|—|評価データの削除|Clear legacy grades|43462b8|承認|承認|採用|
|setting.runAction.clearFeedbackRows|Code.gs 88c8de6741b741ad|setting.runAction.clearFeedbackRows|送信シートのクリア|—|送信シートのクリア|Clear feedback rows|43462b8|承認|承認|採用|
|setting.runAction.clearErrorLog|Code.gs 9a842b88f49978c0|setting.runAction.clearErrorLog|エラーログの削除|—|エラーログの削除|Clear error log|43462b8|承認|承認|採用|
|setting.runAction.done|Code.gs e4701cfbf400565c|setting.runAction.done|処理が完了しました。|—|処理が完了しました。|Done.|43462b8|承認|承認|採用|
|setting.configureSchedule.saveRecipientsInResponsesAnd|Code.gs 6250a982ee001e98|setting.configureSchedule.saveRecipientsInResponsesAnd|回答先と通知先で通知先を登録してください。|—|回答先と通知先で通知先を登録してください。|Save recipients in Responses and reminders first.|43462b8|承認|承認|採用|
|setting.configureSchedule.schedulePreparationFirstThenPosting|Code.gs da4560d4a32d1e8b|setting.configureSchedule.schedulePreparationFirstThenPosting|準備、送信、通知の順に時間帯を設定してください。|—|準備、送信、通知の順に時間帯を設定してください。|Schedule preparation first, then posting, then reminders.|43462b8|承認|承認|採用|
|setting.configureSchedule.thisStopsManagedAutomationCreated|Code.gs 39f25a3de157f8b1|setting.configureSchedule.thisStopsManagedAutomationCreated|このアカウントが作成した管理対象の自動実行を停止します。|—|このアカウントが作成した管理対象の自動実行を停止します。|This stops managed automation created by this account.|43462b8|承認|承認|採用|
|setting.configureSchedule.legacyTriggers|Code.gs a953570ab87342f2|setting.configureSchedule.legacyTriggers|以前の処理のトリガー|—|以前の処理のトリガー|Legacy triggers: |43462b8|承認|承認|採用|
|setting.configureSchedule.willAlsoBeRemoved|Code.gs 6507a7aab3c48a2f|setting.configureSchedule.willAlsoBeRemoved|件も削除します。|—|件も削除します。| will also be removed.|43462b8|承認|承認|採用|
|setting.configureSchedule.otherTriggersAndAccountsAre|Code.gs a69b4b887304ae5d|setting.configureSchedule.otherTriggersAndAccountsAre|他の用途や別アカウントのトリガーは対象外です。|—|他の用途や別アカウントのトリガーは対象外です。|Other triggers and accounts are unaffected.|43462b8|承認|承認|採用|
|setting.configureSchedule.dailyJST|Code.gs 65548df7d5dfaaec|setting.configureSchedule.dailyJST|毎日・日本時間|—|毎日・日本時間|Daily (JST)|43462b8|承認|承認|採用|
|setting.configureSchedule.prepareFeedback|Code.gs e7146d5a36cb8e64|setting.configureSchedule.prepareFeedback|送信データの準備：|—|送信データの準備：|Prepare feedback: |43462b8|承認|承認|採用|
|setting.configureSchedule.postToStudents|Code.gs b230e9877c54898b|setting.configureSchedule.postToStudents|生徒への送信：|—|生徒への送信：|Post to students: |43462b8|承認|承認|採用|
|setting.configureSchedule.emailReminders|Code.gs 3170517d125e279f|setting.configureSchedule.emailReminders|定期メール：|—|定期メール：|Email reminders: |43462b8|承認|承認|採用|
|setting.configureSchedule.emailRemindersOff|Code.gs 902ec92ab9ceba10|setting.configureSchedule.emailRemindersOff|定期メール：オフ|—|定期メール：オフ|Email reminders: off|43462b8|承認|承認|採用|
|setting.configureSchedule.willBeRemovedWhenSwitching|Code.gs 666ea0bf51316bdb|setting.configureSchedule.willBeRemovedWhenSwitching|件を削除して切り替えます。|—|件を削除して切り替えます。| will be removed when switching.|43462b8|承認|承認|採用|
|setting.configureSchedule.onceStartedFeedbackIsPosted|Code.gs 5041ec7f183ecf52|setting.configureSchedule.onceStartedFeedbackIsPosted|開始後は生徒へ自動的に送信されます。|—|開始後は生徒へ自動的に送信されます。|Once started, feedback is posted to students automatically.|43462b8|承認|承認|採用|
|setting.configureSchedule.stopAutomation|Code.gs 545fef35022620d4|setting.configureSchedule.stopAutomation|自動実行を停止する|—|自動実行を停止する|Stop automation|5d3c034|承認|承認|採用|
|setting.configureSchedule.updateAutomation|Code.gs 753d49d43ef03b25|setting.configureSchedule.updateAutomation|自動実行の設定を更新する|—|自動実行の設定を更新する|Update automation|5d3c034|承認|承認|採用|
|setting.configureSchedule.startAutomation|Code.gs a94e5285a471a7db|setting.configureSchedule.startAutomation|自動実行を開始する|—|自動実行を開始する|Start automation|5d3c034|承認|承認|採用|
|setting.configureSchedule.stop|Code.gs 11bc9b4da0ea83e4|setting.configureSchedule.stop|停止する|—|停止する|Stop|5d3c034|承認|承認|採用|
|setting.configureSchedule.automationSaved|Code.gs 24267357d1cae4ae|setting.configureSchedule.automationSaved|自動実行を設定しました。|—|自動実行を設定しました。|Automation saved.|5d3c034|承認|承認|採用|
|setting.configureSchedule.managedAutomationStoppedLegacyTriggers|Code.gs 80ecc3479a6789ab|setting.configureSchedule.managedAutomationStoppedLegacyTriggers|管理対象の自動実行は停止しましたが、以前の処理のトリガーが残っています。自動実行画面の注意事項を確認してください。|—|管理対象の自動実行は停止しましたが、以前の処理のトリガーが残っています。自動実行画面の注意事項を確認してください。|Managed automation stopped. Legacy triggers remain. Check the notes under Automation.|43462b8|承認|承認|採用|
|setting.configureSchedule.automationStopped|Code.gs 1c97be908bd65308|setting.configureSchedule.automationStopped|自動実行を停止しました。|—|自動実行を停止しました。|Automation stopped.|43462b8|承認|承認|採用|
|setting.configureSchedule.couldnTReloadAfterStopping|Code.gs de1eea061a658a20|setting.configureSchedule.couldnTReloadAfterStopping|ただし、停止後の画面更新に失敗しました。「状態を更新」で再取得してください。|—|ただし、停止後の画面更新に失敗しました。「状態を更新」で再取得してください。|Couldn’t reload after stopping. Select Refresh status.|5d3c034|承認|承認|採用|
|setting.profileSummary.review|Code.gs c283876d92b49e62|setting.profileSummary.review|確認事項：|—|確認事項：|Review: |43462b8|承認|承認|採用|
|setting.inspectFile.chooseAJSONFileUp|Code.gs 4cd33529433f4796|setting.inspectFile.chooseAJSONFileUp|設定ファイルは|—|設定ファイルは|Choose a JSON file up to |43462b8|承認|承認|採用|
|setting.inspectFile.inSize|Code.gs 608867fab16f7782|setting.inspectFile.inSize|以下のJSONを選んでください。|—|以下のJSONを選んでください。| in size.|43462b8|承認|承認|採用|
|setting.inspectFile.reviewTheImportedSettingsNothing|Code.gs bd8a08c566745885|setting.inspectFile.reviewTheImportedSettingsNothing|読み込んだ設定の内容を確認してください。まだ適用していません。|—|読み込んだ設定の内容を確認してください。まだ適用していません。|Review the imported settings. Nothing has been applied yet.|43462b8|承認|承認|採用|
|setting.applyProfile.applyImportedSettings|Code.gs dbdb844003efd95c|setting.applyProfile.applyImportedSettings|読み込んだ設定を適用する|—|読み込んだ設定を適用する|Apply imported settings|5d3c034|承認|承認|採用|
|setting.applyProfile.apply|Code.gs 2ebf9c4473008c8b|setting.applyProfile.apply|適用する|—|適用する|Apply|5d3c034|承認|承認|採用|
|setting.applyProfile.settingsApplied|Code.gs 3afc02d9149047dd|setting.applyProfile.settingsApplied|設定を適用しました。|—|設定を適用しました。|Settings applied.|5d3c034|承認|承認|採用|
|setting.applyProfile.settingsAppliedSelectRefreshTo|Code.gs ebde6ed108453a59|setting.applyProfile.settingsAppliedSelectRefreshTo|設定は適用しましたが、画面の更新に失敗しました。「状態を更新」で再取得してください。|—|設定は適用しましたが、画面の更新に失敗しました。「状態を更新」で再取得してください。|Settings applied, but the screen couldn’t be refreshed. Select Refresh status to reload.|88bf523|承認|承認|採用|
|setting.command.youHaveUnsavedChanges|Code.gs b92423cdaa319a8e|setting.command.youHaveUnsavedChanges|未保存の入力があります|—|未保存の入力があります|You have unsaved changes|43462b8|承認|承認|採用|
|setting.command.closingThisWindowWillDiscard|Code.gs dda4e73913cfa434|setting.command.closingThisWindowWillDiscard|画面を閉じると、未保存の入力は失われます。|—|画面を閉じると、未保存の入力は失われます。|Closing this window will discard unsaved input.|43462b8|承認|承認|採用|
|setting.command.toSaveYourChangesCancel|Code.gs 3b0077a42f59b421|setting.command.toSaveYourChangesCancel|保存する場合はキャンセルして、各手順の保存ボタンを押してください。|—|保存する場合はキャンセルして、各手順の保存ボタンを押してください。|To save your changes, cancel and save each step.|43462b8|承認|承認|採用|
|setting.command.closeWithoutSaving|Code.gs b5be8efe46ac17e0|setting.command.closeWithoutSaving|保存せず閉じる|—|保存せず閉じる|Close without saving|43462b8|承認|承認|採用|
|setting.command.closeThisBrowserTab|Code.gs 3db9777cc8ffb136|setting.command.closeThisBrowserTab|このブラウザーのタブを閉じてください。|—|このブラウザーのタブを閉じてください。|Close this browser tab.|43462b8|承認|承認|採用|
|setting.command.refreshedYourInputIsStill|Code.gs c1c4005b704e42ed|setting.command.refreshedYourInputIsStill|状態を更新しました。未保存の入力は保持しています。外部で設定が変わった場合、保存時に競合をお知らせします。|—|状態を更新しました。未保存の入力は保持しています。外部で設定が変わった場合、保存時に競合をお知らせします。|Refreshed. Your input is still here. You’ll see any conflicts when you save.|43462b8|承認|承認|採用|
|setting.command.loadedTheLatestData|Code.gs 89d501552ca3d27c|setting.command.loadedTheLatestData|最新の状態を読み込みました。|—|最新の状態を読み込みました。|Loaded the latest data.|43462b8|承認|承認|採用|
|setting.command.columnNamesComeFromSaved|Code.gs 5e3dc6dd208e476c|setting.command.columnNamesComeFromSaved|列名候補は保存済みの参照元から取得します。先に「回答先」を保存してください。|—|列名候補は保存済みの参照元から取得します。先に「回答先」を保存してください。|Column names come from saved sources. Save response sources first.|43462b8|承認|承認|採用|
|setting.command.columnNamesLoaded|Code.gs 0bddfd3eae93307a|setting.command.columnNamesLoaded|件の列名候補を取得しました。|—|件の列名候補を取得しました。| column names loaded.|43462b8|承認|承認|採用|
|setting.command.columnsUpdatedForAllClasses|Code.gs 1c91bfe68f7e83d0|setting.command.columnsUpdatedForAllClasses|全クラスの列設定を完了しました。|—|全クラスの列設定を完了しました。|Columns updated for all classes.|43462b8|承認|承認|採用|
|setting.command.settingsExportedUseTheLink|Code.gs b2ac0aa7e58afaf1|setting.command.settingsExportedUseTheLink|設定ファイルを書き出しました。自動で保存されない場合はリンクから保存してください。|—|設定ファイルを書き出しました。自動で保存されない場合はリンクから保存してください。|Settings exported. Use the link if the download didn’t start.|43462b8|承認|承認|採用|
|setting.handleClick.undoChangesForThisStep|Code.gs 58636a51274ab1bd|setting.handleClick.undoChangesForThisStep|この手順の入力を戻す|—|この手順の入力を戻す|Undo changes for this step|43462b8|承認|承認|採用|
|setting.handleClick.discardChangesTo|Code.gs 42818865ef81f6c0|setting.handleClick.discardChangesTo|未保存の「|—|未保存の「|Discard changes to “|43462b8|承認|承認|採用|
|setting.handleClick.andRestoreTheLastLoaded|Code.gs ef8b7702e20daac2|setting.handleClick.andRestoreTheLastLoaded|」の入力を破棄し、最後に読み込んだ設定に戻します。|—|」の入力を破棄し、最後に読み込んだ設定に戻します。|” and restore the last loaded settings.|43462b8|承認|承認|採用|
|setting.handleClick.changesToThisStepDiscarded|Code.gs f00f5f97c150a2fe|setting.handleClick.changesToThisStepDiscarded|この手順の入力を戻しました。|—|この手順の入力を戻しました。|Changes to this step discarded.|43462b8|承認|承認|採用|
|setting.handleClick.sheetOpened|Code.gs c239d38236a741a0|setting.handleClick.sheetOpened|シートを開きました。|—|シートを開きました。|Sheet opened.|43462b8|承認|承認|採用|
|setting.handleClick.selectRefreshAfterEditingYour|Code.gs 0b4e51cf7a5e5aff|setting.handleClick.selectRefreshAfterEditingYour|シートを編集したら「状態を更新」を押してください。入力中の内容は保持しています。|—|シートを編集したら「状態を更新」を押してください。入力中の内容は保持しています。|Select Refresh status after editing. Your input is kept.|5d3c034|承認|承認|採用|
|setting.formSettingsEditor.shortLabel|Code.gs 3133b48ce8ae45d8|setting.formSettingsEditor.shortLabel|の短い表記|—|の短い表記| — short label|43462b8|承認|承認|採用|
|setting.formSettingsEditor.editSettings|Code.gs f1a638aa75aeebcb|setting.formSettingsEditor.editSettings|設定を編集：|—|設定を編集：|Edit settings: |43462b8|承認|承認|採用|
|setting.formSettingsEditor.loadedSavedSettingsOnlyChanged|Code.gs 13dbde467dc0a161|setting.formSettingsEditor.loadedSavedSettingsOnlyChanged|保存済み設定を読み込みました。変更した項目だけを、選択したフォームへ反映します。各クラスの変更していない設定は保持します。|—|保存済み設定を読み込みました。変更した項目だけを、選択したフォームへ反映します。各クラスの変更していない設定は保持します。|Loaded saved settings. Only changed fields will be applied to the selected forms. Other class settings are kept.|43462b8|承認|承認|採用|
|setting.formSettingsEditor.formTitleClassLabelIs|Code.gs 5c68c820832964a1|setting.formSettingsEditor.formTitleClassLabelIs|フォーム名（{class_label} は短い表記）|class_label|フォーム名（{class_label} は短い表記）|Form title ({class_label} is the short label)|43462b8|承認|承認|採用|
|setting.formSettingsEditor.allowedDomainsOmit|Code.gs 68b39d3f32cfd240|setting.formSettingsEditor.allowedDomainsOmit|回答許可ドメイン（@なし）|—|回答許可ドメイン（@なし）|Allowed domains (omit @)|43462b8|承認|承認|採用|
|setting.formSettingsEditor.additionalEmailAddresses|Code.gs 5c26cd35aa235fce|setting.formSettingsEditor.additionalEmailAddresses|個別に許可するメール|—|個別に許可するメール|Additional email addresses|43462b8|承認|承認|採用|
|setting.formSettingsEditor.editShortClassLabels|Code.gs f692b73783c24013|setting.formSettingsEditor.editShortClassLabels|クラスの短い表記を編集|—|クラスの短い表記を編集|Edit short class labels|43462b8|承認|承認|採用|
|setting.formSettingsEditor.updatesFormAndMaterialTitles|Code.gs 3811d78cc00a8aa9|setting.formSettingsEditor.updatesFormAndMaterialTitles|フォーム名と資料タイトルへ反映します。回答タブ名は返却履歴を保持するため変更しません。|—|フォーム名と資料タイトルへ反映します。回答タブ名は返却履歴を保持するため変更しません。|Updates form and material titles. Response tab names stay unchanged to keep feedback history.|43462b8|承認|承認|採用|
|setting.formSettingsEditor.templateFolderAndResponseColumns|Code.gs a85b413b1fe5e3b5|setting.formSettingsEditor.templateFolderAndResponseColumns|ひな形・保存先・回答列の設定|—|ひな形・保存先・回答列の設定|Template, folder and response columns|43462b8|承認|承認|採用|
|setting.formSettingsEditor.template|Code.gs 5d7ffe16f52353bb|setting.formSettingsEditor.template|ひな形：|—|ひな形：|Template: |43462b8|承認|承認|採用|
|setting.formSettingsEditor.folder|Code.gs 896f27910fc673cd|setting.formSettingsEditor.folder|保存先：|—|保存先：|Folder: |43462b8|承認|承認|採用|
|setting.formSettingsEditor.emailColumn|Code.gs 2800011d14995946|setting.formSettingsEditor.emailColumn|メール列：|—|メール列：|Email column: |43462b8|承認|承認|採用|
|setting.formSettingsEditor.nameColumn|Code.gs c263eb7a2ace1345|setting.formSettingsEditor.nameColumn|／ 名前列：|—|／ 名前列：|/ Name column: |43462b8|承認|承認|採用|
|setting.formSettingsEditor.theseApplyWhenCreatingForms|Code.gs 121b9f868f9926da|setting.formSettingsEditor.theseApplyWhenCreatingForms|これらは作成時の設定です。設問はひな形を編集して「ひな形から更新」、評価・コメント列は専用の手順で追加できます。|—|これらは作成時の設定です。設問はひな形を編集して「ひな形から更新」、評価・コメント列は専用の手順で追加できます。|These apply when creating forms. Edit the template and choose Update from template for questions. Use Set up columns for grades and comments.|43462b8|承認|承認|採用|
|setting.formSettingsEditor.formsToUpdate|Code.gs c6ae3957325d23ba|setting.formSettingsEditor.formsToUpdate|変更を適用するフォーム|—|変更を適用するフォーム|Forms to update|43462b8|承認|承認|採用|
|setting.formSettingsEditor.saveTitlesAndTextUnder|Code.gs 8bfe6590cdd9ea68|setting.formSettingsEditor.saveTitlesAndTextUnder|投稿タイトルと投稿文は「資料を投稿」で保存してください。公開状態・予約日時・回答・採点結果は保持します。回答許可先を変更する場合は受付を一時停止し、完了後に元の状態へ戻します。|—|投稿タイトルと投稿文は「資料を投稿」で保存してください。公開状態・予約日時・回答・採点結果は保持します。回答許可先を変更する場合は受付を一時停止し、完了後に元の状態へ戻します。|Save titles and text under Post materials. Publication, schedules, answers and grades are kept. Changing access temporarily pauses responses, then restores the previous state.|43462b8|承認|承認|採用|
|setting.formSettingsEditor.reviewAndSaveChanges|Code.gs 940afc18163eebd6|setting.formSettingsEditor.reviewAndSaveChanges|変更内容を確認して保存|—|変更内容を確認して保存|Review and save changes|43462b8|承認|承認|採用|
|setting.formSettingsEditor.cancelEdits|Code.gs eec44a65f7e6a04d|setting.formSettingsEditor.cancelEdits|編集を取り消す|—|編集を取り消す|Cancel edits|43462b8|承認|承認|採用|
|setting.templateFormInput.editTemplate|Code.gs 193fedecd87c89cb|setting.templateFormInput.editTemplate|ひな形を編集|—|ひな形を編集|Edit template|43462b8|承認|承認|採用|
|setting.templateFormInput.loadSavedSettings|Code.gs 297793a9964bf08a|setting.templateFormInput.loadSavedSettings|保存済み設定を読み込む|—|保存済み設定を読み込む|Load saved settings|43462b8|承認|承認|採用|
|setting.templateFormInput.formTemplateURL|Code.gs b1cb46f573aeb15b|setting.templateFormInput.formTemplateURL|ひな形フォームURL|—|ひな形フォームURL|Form template URL|43462b8|承認|承認|採用|
|setting.templateFormInput.createsATemplateInThe|Code.gs a71d5e65773b2d6b|setting.templateFormInput.createsATemplateInThe|このスプレッドシートと同じフォルダに、必須の「授業の日付」を入れたひな形を作成し、URLを自動入力します。その他の設問を追加し、メール収集はフォーム側で必ず「確認済み」に設定してください。|—|このスプレッドシートと同じフォルダに、必須の「授業の日付」を入れたひな形を作成し、URLを自動入力します。その他の設問を追加し、メール収集はフォーム側で必ず「確認済み」に設定してください。|Creates a template in the spreadsheet folder with a required class date and fills in its URL. Add other questions and set email collection to Verified in Google Forms.|5d3c034|承認|承認|採用|
|setting.templateFormInput.createAFormTemplate|Code.gs a1ef11fe41d75636|setting.templateFormInput.createAFormTemplate|ひな形フォームを新規作成|—|ひな形フォームを新規作成|Create a form template|43462b8|承認|承認|採用|
|setting.templateFormInput.iSetSettingsResponsesCollect|Code.gs 7a7ccb5412b134b9|setting.templateFormInput.iSetSettingsResponsesCollect|ひな形の「設定 → 回答 → メールアドレスを収集する」を「確認済み」に設定した|—|ひな形の「設定 → 回答 → メールアドレスを収集する」を「確認済み」に設定した|I set Settings → Responses → Collect email addresses to Verified in the template|43462b8|承認|承認|採用|
|setting.templateFormInput.checkEmailCollection|Code.gs 8d96ee69ce8470e4|setting.templateFormInput.checkEmailCollection|メール収集の確認|—|メール収集の確認|Check email collection|43462b8|承認|承認|採用|
|setting.templateFormInput.turretChecksOnlyWhetherCollection|Code.gs ce04d5f2fd76dc4e|setting.templateFormInput.turretChecksOnlyWhetherCollection|メール収集の有効・無効は自動確認します。収集方式は自動判定できないため、フォーム画面で確認してください。|—|メール収集の有効・無効は自動確認します。収集方式は自動判定できないため、フォーム画面で確認してください。|Turret checks only whether collection is on. Check the collection method yourself in Google Forms.|43462b8|承認|承認|採用|
|setting.materialSettingsChanges.enterANewTopicName|Code.gs 787f24bd2212e967|setting.materialSettingsChanges.enterANewTopicName|新しいトピック名を入力してください。|—|新しいトピック名を入力してください。|Enter a new topic name.|43462b8|承認|承認|採用|
|setting.materialSettingsChanges.useUpToCharactersFor|Code.gs f7cc714517a90243|setting.materialSettingsChanges.useUpToCharactersFor|トピック名は100文字以内で指定してください。|—|トピック名は100文字以内で指定してください。|Use up to 100 characters for a topic.|43462b8|承認|承認|採用|
|setting.materialTopicSummary.keepExistingTopic|Code.gs c4ab6e54c55c6a83|setting.materialTopicSummary.keepExistingTopic|変更しない（既存のまま）|—|変更しない（既存のまま）|Keep existing topic|43462b8|承認|承認|採用|
|setting.materialTopicSummary.topic|Code.gs 38f95606f34470e3|setting.materialTopicSummary.topic|トピック：|—|トピック：|Topic: |43462b8|承認|承認|採用|
|setting.materialTopicSummary.noneRemoveAssignedTopic|Code.gs 6eae05b3aaf463af|setting.materialTopicSummary.noneRemoveAssignedTopic|（なし・登録済みのトピックを解除）|—|（なし・登録済みのトピックを解除）| (none, remove assigned topic)|43462b8|承認|承認|採用|
|setting.refreshMaterialTopics.couldnTLoadTopics|Code.gs d6ac21667c416350|setting.refreshMaterialTopics.couldnTLoadTopics|トピックを取得できませんでした：|—|トピックを取得できませんでした：|Couldn’t load topics. |43462b8|承認|承認|採用|
|setting.missingMaterialTopicsSummary.classesMissingThisTopic|Code.gs 68501a9e82f0ae2d|setting.missingMaterialTopicsSummary.classesMissingThisTopic|同名トピックがないクラス：|—|同名トピックがないクラス：|Classes missing this topic: |43462b8|承認|承認|採用|
|setting.missingMaterialTopicsSummary.turretWillCreateTheSame|Code.gs 5f12cebe81d789cb|setting.missingMaterialTopicsSummary.turretWillCreateTheSame|上記のクラスに同名トピックを作成して反映します。|—|上記のクラスに同名トピックを作成して反映します。|Turret will create the same topic for these classes.|43462b8|承認|承認|採用|
|setting.remoteMaterialDifferencesSummary.textDifferencesInClassroom|Code.gs 3f63031a6eb4796a|setting.remoteMaterialDifferencesSummary.textDifferencesInClassroom|Classroom側の文面の差分：|—|Classroom側の文面の差分：|Text differences in Classroom: |43462b8|承認|承認|採用|
|setting.batchMaterialSaveStatus.saved|Code.gs ca26fa48aed67bf1|setting.batchMaterialSaveStatus.saved|保存済み|—|保存済み|Saved|43462b8|承認|承認|採用|
|setting.requireMaterialSettings.selectTheseClassesAndChoose|Code.gs 51c1d95f8b1464d2|setting.requireMaterialSettings.selectTheseClassesAndChoose|先に対象のクラスを選択して「設定を保存」を押してください：|—|先に対象のクラスを選択して「設定を保存」を押してください：|Select these classes and choose Save settings first: |43462b8|承認|承認|採用|
|setting.updateMaterialSettingsControls.thisSavesOnlyTheTitle|Code.gs 90159aaffcdc5c37|setting.updateMaterialSettingsControls.thisSavesOnlyTheTitle|：このボタンは投稿タイトル・投稿文・トピックだけを保存します。|—|：このボタンは投稿タイトル・投稿文・トピックだけを保存します。|. This saves only the title, text and topic.|43462b8|承認|承認|採用|
|setting.updateMaterialSettingsControls.unsavedSaveBeforePosting|Code.gs 2ddeec2a65da6097|setting.updateMaterialSettingsControls.unsavedSaveBeforePosting|未保存：保存してから投稿してください。|—|未保存：保存してから投稿してください。|Unsaved. Save before posting.|43462b8|承認|承認|採用|
|setting.scheduleInputToIso.enterADateAndTime|Code.gs 609b6758dc293ba2|setting.scheduleInputToIso.enterADateAndTime|日本時間の日時を入力してください。|—|日本時間の日時を入力してください。|Enter a date and time in JST.|43462b8|承認|承認|採用|
|setting.scheduleInputToIso.invalidDateOrTime|Code.gs 72953a96fa5c6cab|setting.scheduleInputToIso.invalidDateOrTime|日時が不正です。|—|日時が不正です。|Invalid date or time.|43462b8|承認|承認|採用|
|setting.scheduleDisplay.jst|Code.gs 93613f617a4d89c7|setting.scheduleDisplay.jst|（日本時間）|—|（日本時間）| (JST)|43462b8|承認|承認|採用|
|setting.parseDateInputText.useYYYYMMDDOr|Code.gs 3a4c969fe3944eb0|setting.parseDateInputText.useYYYYMMDDOr|日付は年/月/日、日時は年/月/日 時:分で入力してください。|—|日付は年/月/日、日時は年/月/日 時:分で入力してください。|Use YYYY/MM/DD or YYYY/MM/DD HH:mm.|43462b8|承認|承認|採用|
|setting.parseDateInputText.invalidDateOrTime|Code.gs 7eb7e2b1472616aa|setting.parseDateInputText.invalidDateOrTime|日付・日時が不正です。|—|日付・日時が不正です。|Invalid date or time.|43462b8|承認|承認|採用|
|setting.dateInputControl.yyyyMMDD|Code.gs 643924ed26336a2c|setting.dateInputControl.yyyyMMDD|年/月/日|—|年/月/日|YYYY/MM/DD|43462b8|承認|承認|採用|
|setting.dateInputControl.yyyyMMDDHHMm|Code.gs aa210c5e6f8ba555|setting.dateInputControl.yyyyMMDDHHMm|年/月/日 時:分|—|年/月/日 時:分|YYYY/MM/DD HH:mm|43462b8|承認|承認|採用|
|setting.dateInputControl.chooseFromCalendar|Code.gs 39932fa99936eab0|setting.dateInputControl.chooseFromCalendar|をカレンダーで選択|—|をカレンダーで選択| — choose from calendar|43462b8|承認|承認|採用|
|setting.validatePublishingDates.enterAFutureDateAnd|Code.gs f3df2aecdd5c9461|setting.validatePublishingDates.enterAFutureDateAnd|未来の日時を入力してください。|—|未来の日時を入力してください。|Enter a future date and time.|43462b8|承認|承認|採用|
|setting.validatePublishingDates.responseClosingMustBeAfter|Code.gs 9ec69e081fb4ce22|setting.validatePublishingDates.responseClosingMustBeAfter|：受付終了日時は資料の公開予定より後にしてください。|—|：受付終了日時は資料の公開予定より後にしてください。|. Response closing must be after scheduled publication.|43462b8|承認|承認|採用|
|setting.savePublishingDates.datesSavedInIndividualClass|Code.gs 347cecb76831eda3|setting.savePublishingDates.datesSavedInIndividualClass|日時を各クラスの個別設定に保存しました。|—|日時を各クラスの個別設定に保存しました。|Dates saved in individual class settings.|43462b8|承認|承認|採用|
|setting.individualOperations.resumeSettingsUpdate|Code.gs 52b1853f6b420d53|setting.individualOperations.resumeSettingsUpdate|設定の更新を再開|—|設定の更新を再開|Resume settings update|5d3c034|承認|承認|採用|
|setting.individualOperations.closeForm|Code.gs b6ea908078c3f394|setting.individualOperations.closeForm|回答受付を停止|—|回答受付を停止|Stop accepting responses|88bf523|承認|承認|採用|
|setting.individualOperations.resumeUpdate|Code.gs f4b87a6ae2ef6856|setting.individualOperations.resumeUpdate|更新を再開|—|更新を再開|Resume update|5d3c034|承認|承認|採用|
|setting.individualOperations.repostMaterial|Code.gs e895d45f279d40e3|setting.individualOperations.repostMaterial|資料を再投稿|—|資料を再投稿|Repost material|88bf523|承認|承認|採用|
|setting.individualOperations.openForm|Code.gs 24e6c2011ee7c70f|setting.individualOperations.openForm|回答受付を開始|—|回答受付を開始|Start accepting responses|88bf523|承認|承認|採用|
|setting.individualOperations.updateFromTemplate|Code.gs 6d189c463c087731|setting.individualOperations.updateFromTemplate|ひな形から更新|—|ひな形から更新|Update from template|43462b8|承認|承認|採用|
|setting.individualOperations.cancelScheduledPost|Code.gs 24b929e7a7210feb|setting.individualOperations.cancelScheduledPost|資料の予約を取消|—|資料の予約を取消|Cancel scheduled post|88bf523|承認|承認|採用|
|setting.individualOperations.applyPostingTime|Code.gs 17201671acb9f629|setting.individualOperations.applyPostingTime|資料の予約日時を反映|—|資料の予約日時を反映|Apply posting time|43462b8|承認|承認|採用|
|setting.individualOperations.applyClosingTime|Code.gs 47c1a65df70d566a|setting.individualOperations.applyClosingTime|受付終了日時を反映|—|受付終了日時を反映|Apply closing time|43462b8|承認|承認|採用|
|setting.individualOperations.cancelScheduledClosing|Code.gs fcfb75602c1b7924|setting.individualOperations.cancelScheduledClosing|受付終了予約を取消|—|受付終了予約を取消|Cancel scheduled closing|88bf523|承認|承認|採用|
|setting.individualOperations.verifyPost|Code.gs 00bf2af32def2d3e|setting.individualOperations.verifyPost|投稿結果を照合|—|投稿結果を照合|Verify post|43462b8|承認|承認|採用|
|setting.individualOperations.checkPostingStatus|Code.gs c5199c76b299c386|setting.individualOperations.checkPostingStatus|投稿状態を確認|—|投稿状態を確認|Check posting status|43462b8|承認|承認|採用|
|setting.individualOperations.deletePost|Code.gs 85f2f23070ccf71c|setting.individualOperations.deletePost|投稿を削除|—|投稿を削除|Delete post|88bf523|承認|承認|採用|
|setting.individualOperations.loadSavedPostText|Code.gs b2b4647da5b41050|setting.individualOperations.loadSavedPostText|保存済みの投稿文面を読み込む|—|保存済みの投稿文面を読み込む|Load saved post text|43462b8|承認|承認|採用|
|setting.managedActionLabel.scheduleMaterial|Code.gs 6b76298cb4ae14d8|setting.managedActionLabel.scheduleMaterial|資料を予約|—|資料を予約|Schedule material|88bf523|承認|承認|採用|
|setting.managedActionLabel.changeScheduledTime|Code.gs ca544349af1c37e6|setting.managedActionLabel.changeScheduledTime|予約日時を変更|—|予約日時を変更|Change scheduled time|88bf523|承認|承認|採用|
|setting.managedActionLabel.setClosingTime|Code.gs 7fae3dd2d8256eb5|setting.managedActionLabel.setClosingTime|受付終了日時を設定|—|受付終了日時を設定|Set closing time|88bf523|承認|承認|採用|
|setting.managedActionSummary.publication|Code.gs 24ea63bbc5d0573b|setting.managedActionSummary.publication|資料公開：|—|資料公開：|Publication: |43462b8|承認|承認|採用|
|setting.managedActionSummary.responsesClose|Code.gs 84dc4b09365408ad|setting.managedActionSummary.responsesClose|受付終了：|—|受付終了：|Responses close: |43462b8|承認|承認|採用|
|setting.managedActionSummary.currentForm|Code.gs 8c16bbaa545661dd|setting.managedActionSummary.currentForm|現在のフォーム：|—|現在のフォーム：|Current form: |43462b8|承認|承認|採用|
|setting.managedActionSummary.acceptingResponses|Code.gs 96c74b85740d8fd2|setting.managedActionSummary.acceptingResponses|受付中|—|受付中|Accepting responses|43462b8|承認|承認|採用|
|setting.managedActionSummary.closed|Code.gs 230277734a5d0ef9|setting.managedActionSummary.closed|受付停止|—|受付停止|Closed|5d3c034|承認|承認|採用|
|setting.managedActionSummary.responsesOpen|Code.gs cc158e2a5ccda02b|setting.managedActionSummary.responsesOpen|回答受付開始：|—|回答受付開始：|Responses open: |43462b8|承認|承認|採用|
|setting.managedActionSummary.theFormOpensAfterPublication|Code.gs f90f8b392f9e702b|setting.managedActionSummary.theFormOpensAfterPublication|Classroomでの公開を確認してからフォームの受付を開始します。|—|Classroomでの公開を確認してからフォームの受付を開始します。|The form opens after publication in Classroom is confirmed.|43462b8|承認|承認|採用|
|setting.managedActionSummary.theTimerChecksAboutEvery|Code.gs c3395276832bcdfa|setting.managedActionSummary.theTimerChecksAboutEvery|約5分間隔で期限を確認し、受付を停止します。実行時刻は遅れる場合があります。|—|約5分間隔で期限を確認し、受付を停止します。実行時刻は遅れる場合があります。|The timer checks about every five minutes. Closing may be delayed.|43462b8|承認|承認|採用|
|setting.managedActionSummary.keepsTheMaterialAsA|Code.gs f05ac035a46c8ad5|setting.managedActionSummary.keepsTheMaterialAsA|資料を下書きとして保持します。フォーム受付と受付終了予約は変更しません。|—|資料を下書きとして保持します。フォーム受付と受付終了予約は変更しません。|Keeps the material as a draft. Form availability and scheduled closing are unchanged.|43462b8|承認|承認|採用|
|setting.managedActionSummary.cancelsClosingOnlyPublicationStays|Code.gs 0a3ca13ea6b9ce24|setting.managedActionSummary.cancelsClosingOnlyPublicationStays|受付終了の予約だけを取り消します。資料の公開予定は変更せず、フォーム受付も自動再開しません。|—|受付終了の予約だけを取り消します。資料の公開予定は変更せず、フォーム受付も自動再開しません。|Cancels closing only. Publication stays scheduled. The form won’t reopen automatically.|43462b8|承認|承認|採用|
|setting.managedActionSummary.postID|Code.gs a6403d36d530168f|setting.managedActionSummary.postID|投稿ID：|—|投稿ID：|Post ID: |43462b8|承認|承認|採用|
|setting.managedActionSummary.postedAt|Code.gs d2f580447bc433bc|setting.managedActionSummary.postedAt|投稿日時：|—|投稿日時：|Posted at: |43462b8|承認|承認|採用|
|setting.managedActionSummary.unavailable|Code.gs fb6ca63f177b78a7|setting.managedActionSummary.unavailable|未取得|—|未取得|Unavailable|43462b8|承認|承認|採用|
|setting.managedActionSummary.permanentlyDeletesThePostOnly|Code.gs 70356f5bc25a6250|setting.managedActionSummary.permanentlyDeletesThePostOnly|投稿だけを削除します。回答・採点・送信済み状態は保持されます。削除した投稿は元に戻せません。|—|投稿だけを削除します。回答・採点・送信済み状態は保持されます。削除した投稿は元に戻せません。|Permanently deletes the post only. Responses, grades and posting records are kept.|43462b8|承認|承認|採用|
|setting.managedStage.waitingForSetup|Code.gs 7261ab486666635b|setting.managedStage.waitingForSetup|準備待ち|—|準備待ち|Waiting for setup|5d3c034|承認|承認|採用|
|setting.managedStage.checkingCreation|Code.gs 4eaf2ba1c6c92129|setting.managedStage.checkingCreation|作成結果が未確認|—|作成結果が未確認|Creation unconfirmed|5d3c034|承認|承認|採用|
|setting.managedStage.formCreated|Code.gs 03de2553aa87223d|setting.managedStage.formCreated|フォーム作成済み|—|フォーム作成済み|Form created|5d3c034|承認|承認|採用|
|setting.managedStage.connectingResponses|Code.gs 6d968b3c3010472f|setting.managedStage.connectingResponses|回答先を設定中|—|回答先を設定中|Connecting responses|5d3c034|承認|承認|採用|
|setting.managedStage.preparingColumns|Code.gs d8550f0f4861c6e3|setting.managedStage.preparingColumns|列を準備中|—|列を準備中|Preparing columns|5d3c034|承認|承認|採用|
|setting.managedStage.readyToShare|Code.gs d7d38e2c96b0a81f|setting.managedStage.readyToShare|配布準備完了|—|配布準備完了|Ready to share|5d3c034|承認|承認|採用|
|setting.managedStage.checkingPost|Code.gs 7da7013a18eab12e|setting.managedStage.checkingPost|投稿結果が未確認|—|投稿結果が未確認|Posting unconfirmed|5d3c034|承認|承認|採用|
|setting.managedStage.checkingScheduleChange|Code.gs 44c7bd14dea73d95|setting.managedStage.checkingScheduleChange|予約変更の結果が未確認|—|予約変更の結果が未確認|Schedule change unconfirmed|5d3c034|承認|承認|採用|
|setting.managedStage.scheduled|Code.gs e9a9da21be9140af|setting.managedStage.scheduled|予約済み|—|予約済み|Scheduled|5d3c034|承認|承認|採用|
|setting.managedStage.draftMaterial|Code.gs 6f49e5a34525a3c7|setting.managedStage.draftMaterial|資料は下書き|—|資料は下書き|Draft material|5d3c034|承認|承認|採用|
|setting.managedStage.posted|Code.gs ba8c640b56920bc9|setting.managedStage.posted|投稿済み|—|投稿済み|Posted|5d3c034|承認|承認|採用|
|setting.managedStage.checkingDeletion|Code.gs 558e0adb49a5f162|setting.managedStage.checkingDeletion|削除結果が未確認|—|削除結果が未確認|Deletion unconfirmed|5d3c034|承認|承認|採用|
|setting.managedStage.postDeleted|Code.gs 2ccb72008df61e3c|setting.managedStage.postDeleted|投稿を削除済み|—|投稿を削除済み|Post deleted|5d3c034|承認|承認|採用|
|setting.page.title|Code.gs 888e670bd83e2add|setting.page.title|タイトル|—|タイトル|Title|43462b8|承認|承認|採用|
|setting.page.postText|Code.gs 6818807dc1c6fe70|setting.page.postText|投稿文|—|投稿文|Post text|43462b8|承認|承認|採用|
|setting.page.topic|Code.gs a1c0ccb4912afb97|setting.page.topic|トピック|—|トピック|Topic|43462b8|承認|承認|採用|
|setting.page.publicationTime|Code.gs 234db162bd393e5f|setting.page.publicationTime|公開日時|—|公開日時|Publication time|43462b8|承認|承認|採用|
|setting.page.open|Code.gs cba8460dbc693b40|setting.page.open|受付開始|—|受付開始|Open|43462b8|承認|承認|採用|
|setting.page.close|Code.gs 3866ce20870132fd|setting.page.close|受付終了|—|受付終了|Close|43462b8|承認|承認|採用|
|setting.job.checkStatus|Code.gs 2e866c91abbc94fc|setting.job.checkStatus|の状態を確認してください。|—|の状態を確認してください。| — check status.|43462b8|承認|承認|採用|
|setting.publicationPanel.postNowOrScheduleMaterials|Code.gs a3ed7b80884f6f96|setting.publicationPanel.postNowOrScheduleMaterials|Classroomの「授業」に資料を即時投稿、または日時を指定して予約します。タイトルには {class_label} を使えます。受付開始の「公開と同時」は公開確認後に開始します。タイマーは約5分間隔で、実行が遅れることがあります。|class_label|Classroomの「授業」に資料を即時投稿、または日時を指定して予約します。タイトルには {class_label} を使えます。受付開始の「公開と同時」は公開確認後に開始します。タイマーは約5分間隔で、実行が遅れることがあります。|Post now or schedule materials in Classroom Classwork. Use {class_label} in the title. Opening at publication waits for confirmation. The timer checks about every five minutes and may run late.|43462b8|承認|承認|採用|
|setting.publicationPanel.createClassFormsInPrepare|Code.gs f3dd2bdf4bba2fca|setting.publicationPanel.createClassFormsInPrepare|「フォームを準備」でクラス別のフォームを作成してください。|—|「フォームを準備」でクラス別のフォームを作成してください。|Create class forms in Prepare forms.|43462b8|承認|承認|採用|
|setting.publicationPanel.repairTimer|Code.gs 5354ddd966ee3808|setting.publicationPanel.repairTimer|タイマーを修復|—|タイマーを修復|Repair timer|43462b8|承認|承認|採用|
|setting.publicationPanel.reloadTopics|Code.gs 9c9038d8cba66fa9|setting.publicationPanel.reloadTopics|トピックを再取得|—|トピックを再取得|Reload topics|43462b8|承認|承認|採用|
|setting.publicationPanel.updateAllForms|Code.gs 1f90f200f3532e5f|setting.publicationPanel.updateAllForms|すべてのフォームを更新|—|すべてのフォームを更新|Update all forms|43462b8|承認|承認|採用|
|setting.publicationPanel.refreshStatus|Code.gs 5c9c4c3cfa45b2d0|setting.publicationPanel.refreshStatus|状態を再取得|—|状態を再取得|Refresh status|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.selectMultipleClassesToEdit|Code.gs c870a26bae8f36cf|setting.mountPublicationBoard.selectMultipleClassesToEdit|複数選択で表の先頭に共通の入力欄が開きます。色付きの編集箇所は未保存です。|—|複数選択で表の先頭に共通の入力欄が開きます。色付きの編集箇所は未保存です。|Select multiple classes to edit them together at the top. Highlighted edits are unsaved.|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.selectUnposted|Code.gs e922c1f6ffcc77da|setting.mountPublicationBoard.selectUnposted|未投稿だけ選択|—|未投稿だけ選択|Select unposted|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.clearSelection|Code.gs c4eb2cffcae3103d|setting.mountPublicationBoard.clearSelection|選択解除|—|選択解除|Clear selection|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.saveSettings|Code.gs 8bd9d658fb1f7a56|setting.mountPublicationBoard.saveSettings|設定を保存|—|設定を保存|Save settings|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.postToClasses|Code.gs a26808c49eae1249|setting.mountPublicationBoard.postToClasses|クラスに投稿|—|クラスに投稿|Post to classes|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.postsByClass|Code.gs 37057c68c8897dce|setting.mountPublicationBoard.postsByClass|クラス別の投稿一覧|—|クラス別の投稿一覧|Posts by class|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.classPostsAndFormAvailability|Code.gs 63d9cdf6baa1fced|setting.mountPublicationBoard.classPostsAndFormAvailability|クラス別の投稿とフォーム受付|—|クラス別の投稿とフォーム受付|Class posts and form availability|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.selectAllClasses|Code.gs ccc558e688da3d77|setting.mountPublicationBoard.selectAllClasses|全クラスを選択|—|全クラスを選択|Select all classes|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.content|Code.gs 23d1b3ff51ac4e50|setting.mountPublicationBoard.content|投稿内容|—|投稿内容|Content|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.classroomPost|Code.gs 5beb2b4be635a05a|setting.mountPublicationBoard.classroomPost|Classroom投稿|—|Classroom投稿|Classroom post|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.responses|Code.gs 16721d650ca96556|setting.mountPublicationBoard.responses|フォーム受付|—|フォーム受付|Responses|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.status|Code.gs 8121e60bc5af19d4|setting.mountPublicationBoard.status|状態|—|状態|Status|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.cancel|Code.gs 4788d3bc9fde3bc7|setting.mountPublicationBoard.cancel|キャンセル|—|キャンセル|Cancel|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.deleted|Code.gs 6c44410a1f467d79|setting.mountPublicationBoard.deleted|削除済み|—|削除済み|Deleted|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.scheduleCanceled|Code.gs 3bc39abbcbfac07a|setting.mountPublicationBoard.scheduleCanceled|予約解除|—|予約解除|Schedule canceled|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.notPosted|Code.gs 290d34880c366b7e|setting.mountPublicationBoard.notPosted|未投稿|—|未投稿|Not posted|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.target|Code.gs fdfb90addd3d9ecb|setting.mountPublicationBoard.target|対象|—|対象|Target|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.postNow|Code.gs 736c084777067060|setting.mountPublicationBoard.postNow|今すぐ投稿|—|今すぐ投稿|Post now|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.atPublication|Code.gs 32c4b0b68ce5369c|setting.mountPublicationBoard.atPublication|公開と同時|—|公開と同時|At publication|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.noClosingTime|Code.gs 0ebcee2b7e3231f8|setting.mountPublicationBoard.noClosingTime|終了なし|—|終了なし|No closing time|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.notSpecified|Code.gs 4cb3b21055aec2bd|setting.mountPublicationBoard.notSpecified|指定なし|—|指定なし|Not specified|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.blank|Code.gs 243f45cb7dabd4f0|setting.mountPublicationBoard.blank|（空欄）|—|（空欄）|(blank)|43462b8|承認|承認|採用|
|setting.badges.notYetOpen|Code.gs 7fba401c66d0afb6|setting.badges.notYetOpen|受付前|—|受付前|Not yet open|43462b8|承認|承認|採用|
|setting.badges.savedDataChangedReviewUnsaved|Code.gs 4b5acad56cca64d3|setting.badges.savedDataChangedReviewUnsaved|登録内容が変わりました。未保存の変更を確認してください。|—|登録内容が変わりました。未保存の変更を確認してください。|Saved data changed. Review unsaved edits.|43462b8|承認|承認|採用|
|setting.badges.form|Code.gs b439532beaac9bde|setting.badges.form|フォーム|—|フォーム|Form|43462b8|承認|承認|採用|
|setting.content.selectedRows|Code.gs 42888d90fdb50e6d|setting.content.selectedRows|選択行|—|選択行|Selected rows|43462b8|承認|承認|採用|
|setting.content.textEdited|Code.gs 1863c45bca8748f7|setting.content.textEdited|本文を編集済み|—|本文を編集済み|Text edited|43462b8|承認|承認|採用|
|setting.content.deleteText|Code.gs ef57bd889f8200dc|setting.content.deleteText|本文を削除|—|本文を削除|Delete text|43462b8|承認|承認|採用|
|setting.content.editText|Code.gs b233fd77ef7c53eb|setting.content.editText|本文を編集|—|本文を編集|Edit text|43462b8|承認|承認|採用|
|setting.content.addText|Code.gs 51cfe871d9f99111|setting.content.addText|本文を追加|—|本文を追加|Add text|43462b8|承認|承認|採用|
|setting.content.title|Code.gs 7b4d5cf7d77bdd36|setting.content.title|のタイトル|—|のタイトル| — title|43462b8|承認|承認|採用|
|setting.content.suffix|Code.gs c732993a3e5ce2b0|setting.content.suffix|の|—|の| — |43462b8|承認|承認|採用|
|setting.cell.edit|Code.gs 8bb49b6c2ffa896e|setting.cell.edit|を編集|—|を編集| — edit|43462b8|承認|承認|採用|
|setting.dates.open|Code.gs 48acdff219de5e37|setting.dates.open|開始|—|開始|Open|43462b8|承認|承認|採用|
|setting.dates.close|Code.gs 53b71ddbbda2f9b7|setting.dates.close|終了|—|終了|Close|43462b8|承認|承認|採用|
|setting.pageStatus.alreadyPublishedTimeCanT|Code.gs 739fe6e1a83ba38b|setting.pageStatus.alreadyPublishedTimeCanT|公開済みのため日時は変更できません|—|公開済みのため日時は変更できません|Already published. Time can’t be changed.|43462b8|承認|承認|採用|
|setting.pageStatus.select|Code.gs 0ee8518c1c35e0ce|setting.pageStatus.select|を選択|—|を選択| — select|43462b8|承認|承認|採用|
|setting.pageStatus.actions|Code.gs f5e59280fb9e10d6|setting.pageStatus.actions|の個別操作|—|の個別操作| — actions|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.restored|Code.gs 288c84d9d51303ef|setting.mountPublicationBoard.restored|を適用前に戻しました。|—|を適用前に戻しました。| restored.|43462b8|承認|承認|採用|
|setting.bulkCell.published|Code.gs 61af332a2506449c|setting.bulkCell.published|公開済み|—|公開済み|Published|43462b8|承認|承認|採用|
|setting.bulkCell.noChange|Code.gs ae1015e47ac14b3e|setting.bulkCell.noChange|変更しない|—|変更しない|No change|43462b8|承認|承認|採用|
|setting.bulkCell.bulkEdit|Code.gs 1b360a0461a4dea4|setting.bulkCell.bulkEdit|まとめて|—|まとめて|Bulk edit|43462b8|承認|承認|採用|
|setting.sync.willBeRestored|Code.gs 07ec3b6f0091dfa0|setting.sync.willBeRestored|を適用前に戻します。|—|を適用前に戻します。| will be restored.|43462b8|承認|承認|採用|
|setting.sync.youCanUndoApplyTo|Code.gs 04f2ac6d7f025de6|setting.sync.youCanUndoApplyTo|「選択行に適用」で変更した内容を保存前に取り消せます。|—|「選択行に適用」で変更した内容を保存前に取り消せます。|You can undo Apply to selected rows before saving.|43462b8|承認|承認|採用|
|setting.sync.bulkInputsResetBecauseFewer|Code.gs c3501cd6b2a5ac03|setting.sync.bulkInputsResetBecauseFewer|選択が2クラス未満になったため、まとめて変更する欄をリセットしました。|—|選択が2クラス未満になったため、まとめて変更する欄をリセットしました。|Bulk inputs reset because fewer than two classes are selected.|43462b8|承認|承認|採用|
|setting.sync.applyToSelectedRows|Code.gs 653a2dfee1ee494f|setting.sync.applyToSelectedRows|選択行に適用|—|選択行に適用|Apply to selected rows|43462b8|承認|承認|採用|
|setting.sync.saveChangesToSelectedClasses|Code.gs 8b043d0228aa066b|setting.sync.saveChangesToSelectedClasses|選択したクラスの変更を保存します。新しい投稿は行いません。|—|選択したクラスの変更を保存します。新しい投稿は行いません。|Save changes to selected classes without creating posts.|43462b8|承認|承認|採用|
|setting.sync.saveSelectedChangesAndPost|Code.gs c79442aaaec5d165|setting.sync.saveSelectedChangesAndPost|選択したクラスの変更を保存し、未投稿のクラスに投稿・予約します。|—|選択したクラスの変更を保存し、未投稿のクラスに投稿・予約します。|Save selected changes and post or schedule for classes with no posts yet.|43462b8|承認|承認|採用|
|setting.sync.bulkEditsPending|Code.gs 498ffea401d52809|setting.sync.bulkEditsPending|まとめて変更を編集中|—|まとめて変更を編集中|Bulk edits pending|5d3c034|承認|承認|採用|
|setting.sync.chooseApplyToSelectedRows|Code.gs 1160d1b8ba284f61|setting.sync.chooseApplyToSelectedRows|選択行に適用してください|—|選択行に適用してください|Choose Apply to selected rows|5d3c034|承認|承認|採用|
|setting.sync.postingAlsoSavesSettings|Code.gs 883d9b32f0b0159d|setting.sync.postingAlsoSavesSettings|投稿時に設定も保存します|—|投稿時に設定も保存します|Posting also saves settings|5d3c034|承認|承認|採用|
|setting.sync.settingsChanges|Code.gs 60dc9c12cb31319b|setting.sync.settingsChanges|設定の変更|—|設定の変更|Settings changes|5d3c034|承認|承認|採用|
|setting.sync.noNewPosts|Code.gs 16253cb410be8839|setting.sync.noNewPosts|新規投稿なし|—|新規投稿なし|No new posts|5d3c034|承認|承認|採用|
|setting.sync.existingMaterialsWonTBe|Code.gs a1f278789965c2a6|setting.sync.existingMaterialsWonTBe|既存の資料は再投稿しません|—|既存の資料は再投稿しません|Existing materials won’t be reposted|5d3c034|承認|承認|採用|
|setting.sync.selectClasses|Code.gs 6e859bf366949534|setting.sync.selectClasses|クラスを選択してください|—|クラスを選択してください|Select classes|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.addedToSelection|Code.gs f626dc8b71f5c152|setting.mountPublicationBoard.addedToSelection|を選択に追加しました。|—|を選択に追加しました。| added to selection.|43462b8|承認|承認|採用|
|setting.calendar.unpublished|Code.gs b6b50ab480619782|setting.calendar.unpublished|公開前の|—|公開前の|Unpublished: |43462b8|承認|承認|採用|
|setting.calendar.previousMonth|Code.gs c51f0a11a06c1522|setting.calendar.previousMonth|前の月|—|前の月|Previous month|43462b8|承認|承認|採用|
|setting.calendar.nextMonth|Code.gs 2819fcf9ff437f49|setting.calendar.nextMonth|次の月|—|次の月|Next month|43462b8|承認|承認|採用|
|setting.calendar.today|Code.gs 9f0516ed8f2a6e24|setting.calendar.today|今日|—|今日|Today|43462b8|承認|承認|採用|
|setting.calendar.time|Code.gs fc73a1856f97ddb7|setting.calendar.time|時刻|—|時刻|Time|43462b8|承認|承認|採用|
|setting.calendar.done|Code.gs f4f366d8c966e45a|setting.calendar.done|決定|—|決定|Done|43462b8|承認|承認|採用|
|setting.calendar.chooseDate|Code.gs b82ab6daad66c3d6|setting.calendar.chooseDate|日付を選択|—|日付を選択|Choose date|43462b8|承認|承認|採用|
|setting.calendar.enterTime|Code.gs e2034d9259a21995|setting.calendar.enterTime|時刻を入力|—|時刻を入力|Enter time|43462b8|承認|承認|採用|
|setting.calendar.chooseADate|Code.gs 529410872264bf06|setting.calendar.chooseADate|適用する日付を選んでください。|—|適用する日付を選んでください。|Choose a date.|43462b8|承認|承認|採用|
|setting.calendar.selectAFutureDateAnd|Code.gs c4acd8501f79029b|setting.calendar.selectAFutureDateAnd|未来の日時を指定してください。|—|未来の日時を指定してください。|Select a future date and time.|43462b8|承認|承認|採用|
|setting.calendar.chooseATimeAfterPublication|Code.gs 0ab3e523c4363992|setting.calendar.chooseATimeAfterPublication|の公開・受付開始より後を選んでください。|—|の公開・受付開始より後を選んでください。| — choose a time after publication and opening.|43462b8|承認|承認|採用|
|setting.writing.applyToSelectedRowsReplaces|Code.gs d46efe0cfd9e4005|setting.writing.applyToSelectedRowsReplaces|「選択行に適用」を押すと、選択中のクラスの本文が置き換わります。|—|「選択行に適用」を押すと、選択中のクラスの本文が置き換わります。|Apply to selected rows replaces the text for selected classes.|43462b8|承認|承認|採用|
|setting.writing.changesTheTextOnlyTitles|Code.gs a2f82cbf766f6fcd|setting.writing.changesTheTextOnlyTitles|タイトルや公開日時はそのままに、本文だけを変更します。|—|タイトルや公開日時はそのままに、本文だけを変更します。|Changes the text only. Titles and publication times stay unchanged.|43462b8|承認|承認|採用|
|setting.writing.postText|Code.gs 7c539aa2458ae577|setting.writing.postText|投稿本文|—|投稿本文|Post text|43462b8|承認|承認|採用|
|setting.writing.typeAMessageToStudents|Code.gs 2de0cf20595fe11d|setting.writing.typeAMessageToStudents|生徒に伝えたい内容を入力|—|生徒に伝えたい内容を入力|Type a message to students|43462b8|承認|承認|採用|
|setting.writing.textVariesByClass|Code.gs e6e9d30956ca7532|setting.writing.textVariesByClass|各クラスの本文は異なります|—|各クラスの本文は異なります|Text varies by class|43462b8|承認|承認|採用|
|setting.writing.applyToList|Code.gs ccbff4427604231b|setting.writing.applyToList|一覧に反映|—|一覧に反映|Apply to list|43462b8|承認|承認|採用|
|setting.writing.enterSharedText|Code.gs 95e8d4a26c1ad74b|setting.writing.enterSharedText|共通の本文を入力してください。|—|共通の本文を入力してください。|Enter shared text.|43462b8|承認|承認|採用|
|setting.topicMenu.createTopic|Code.gs 148f3e4ba75d3d37|setting.topicMenu.createTopic|＋ 新しいトピックを作成|—|＋ 新しいトピックを作成|+ Create topic|43462b8|承認|承認|採用|
|setting.topicMenu.createTopic2|Code.gs e993fc0fb84b802c|setting.topicMenu.createTopic2|新しいトピックを作成|—|新しいトピックを作成|Create topic|43462b8|承認|承認|採用|
|setting.topicMenu.topicName|Code.gs 3a8fbd6e513e3b89|setting.topicMenu.topicName|トピック名|—|トピック名|Topic name|43462b8|承認|承認|採用|
|setting.topicMenu.eGGeneExpression|Code.gs ca7384a8f29370a7|setting.topicMenu.eGGeneExpression|例　遺伝情報の発現|—|例　遺伝情報の発現|e.g. Gene expression|43462b8|承認|承認|採用|
|setting.topicMenu.createdOnSaveOrPost|Code.gs 73a2e9243de0b519|setting.topicMenu.createdOnSaveOrPost|設定の保存または投稿の確定時に作成します。同名のトピックがあるクラスでは既存のものを使います。|—|設定の保存または投稿の確定時に作成します。同名のトピックがあるクラスでは既存のものを使います。|Created on save or post confirmation. Classes with a matching topic will reuse it.|43462b8|承認|承認|採用|
|setting.topicMenu.enterToCharacters|Code.gs d0e7d5fccd5e8e9e|setting.topicMenu.enterToCharacters|1〜100文字のトピック名を入力してください。|—|1〜100文字のトピック名を入力してください。|Enter 1 to 100 characters.|43462b8|承認|承認|採用|
|setting.individual.undoUnsavedChanges|Code.gs 34edccd743e27d7c|setting.individual.undoUnsavedChanges|未保存の変更を戻す|—|未保存の変更を戻す|Undo unsaved changes|43462b8|承認|承認|採用|
|setting.individual.saveSettingsOrUndoUnsaved|Code.gs 0e0fba243a5e9dd3|setting.individual.saveSettingsOrUndoUnsaved|先に設定を保存するか、未保存の変更を戻してください。|—|先に設定を保存するか、未保存の変更を戻してください。|Save settings or undo unsaved changes first.|43462b8|承認|承認|採用|
|setting.individual.savedDataChanged|Code.gs 63f7645c120d6174|setting.individual.savedDataChanged|保存内容が更新されています|—|保存内容が更新されています|Saved data changed|43462b8|承認|承認|採用|
|setting.individual.responsesAndGrades|Code.gs 466aecdbd510a21c|setting.individual.responsesAndGrades|回答・採点|—|回答・採点|Responses and grades|43462b8|承認|承認|採用|
|setting.individual.openPost|Code.gs b9c4601145a1244b|setting.individual.openPost|投稿を開く|—|投稿を開く|Open post|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.appliedToListNothingSaved|Code.gs 1f61d745dd2f281e|setting.mountPublicationBoard.appliedToListNothingSaved|一覧に適用しました。保存・投稿はまだ行っていません。|—|一覧に適用しました。保存・投稿はまだ行っていません。|Applied to list. Nothing saved or posted yet.|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.noChanges|Code.gs bdf4642c2d27a325|setting.mountPublicationBoard.noChanges|変更はありません。|—|変更はありません。|No changes.|43462b8|承認|承認|採用|
|setting.submit.theSelectionNoLongerMatches|Code.gs 5d2ccb2e5926cc13|setting.submit.theSelectionNoLongerMatches|確認対象が一致しません。|—|確認対象が一致しません。|The selection no longer matches.|43462b8|承認|承認|採用|
|setting.submit.couldnTVerifyTheSelected|Code.gs d391227167b5ec2c|setting.submit.couldnTVerifyTheSelected|対象クラスを確認できませんでした。|—|対象クラスを確認できませんでした。|Couldn’t verify the selected classes.|43462b8|承認|承認|採用|
|setting.submit.schedulePost|Code.gs 8717499274c7a1f1|setting.submit.schedulePost|予約投稿|—|予約投稿|Schedule post|43462b8|承認|承認|採用|
|setting.submit.updateScheduledMaterial|Code.gs a12997f62aec9f7b|setting.submit.updateScheduledMaterial|予約済みの資料を更新|—|予約済みの資料を更新|Update scheduled material|43462b8|承認|承認|採用|
|setting.submit.updatePublishedSettings|Code.gs 40e2e4f0c0d04e71|setting.submit.updatePublishedSettings|公開中の設定を更新|—|公開中の設定を更新|Update published settings|43462b8|承認|承認|採用|
|setting.submit.newTopicForThisClass|Code.gs 6c80fb005d4ed0e0|setting.submit.newTopicForThisClass|このクラスにトピックを新規作成：|—|このクラスにトピックを新規作成：|New topic for this class: |43462b8|承認|承認|採用|
|setting.submit.checkThatTheSelectedForms|Code.gs 4499dfc82b1ddf7c|setting.submit.checkThatTheSelectedForms|対象フォームでメールアドレスの収集が「確認済み」に設定されていることを確認してください。|—|対象フォームでメールアドレスの収集が「確認済み」に設定されていることを確認してください。|Check that the selected forms collect Verified email addresses.|43462b8|承認|承認|採用|
|setting.submit.reviewSettingsAndPosts|Code.gs 1cfe997230294ab4|setting.submit.reviewSettingsAndPosts|保存と投稿の確認|—|保存と投稿の確認|Review settings and posts|43462b8|承認|承認|採用|
|setting.submit.reviewSettings|Code.gs 9553d93982679657|setting.submit.reviewSettings|設定の保存内容を確認|—|設定の保存内容を確認|Review settings|43462b8|承認|承認|採用|
|setting.submit.saveAndPostOrSchedule|Code.gs 3f6fe261dc6e61d0|setting.submit.saveAndPostOrSchedule|保存して投稿・予約|—|保存して投稿・予約|Save and post or schedule|43462b8|承認|承認|採用|
|setting.submit.working|Code.gs 22aea3f6e6283577|setting.submit.working|処理中|—|処理中|Working|43462b8|承認|承認|採用|
|setting.forms.loadingUpdates|Code.gs 6e495b0964f7ee1d|setting.forms.loadingUpdates|最新情報を取得中…|—|最新情報を取得中…|Loading updates…|43462b8|承認|承認|採用|
|setting.forms.showingPreviousData|Code.gs 92cecf3db84177ba|setting.forms.showingPreviousData|前回取得した内容を表示しています。|—|前回取得した内容を表示しています。|Showing previous data.|43462b8|承認|承認|採用|
|setting.forms.couldnTGetUpdates|Code.gs 8d338897617fb27f|setting.forms.couldnTGetUpdates|最新情報を取得できませんでした。|—|最新情報を取得できませんでした。|Couldn’t get updates.|43462b8|承認|承認|採用|
|setting.forms.retry|Code.gs b87b66174e72bc00|setting.forms.retry|再取得|—|再取得|Retry|43462b8|承認|承認|採用|
|setting.forms.loadingForms|Code.gs 92b8c883f1aecec3|setting.forms.loadingForms|フォーム情報を取得しています…|—|フォーム情報を取得しています…|Loading forms…|43462b8|承認|承認|採用|
|setting.forms.destinationFolderURL|Code.gs 2fb6812cdd4164a5|setting.forms.destinationFolderURL|保存先フォルダURL|—|保存先フォルダURL|Destination folder URL|43462b8|承認|承認|採用|
|setting.forms.formTitleClassLabelUses|Code.gs e333e2aa83a9116c|setting.forms.formTitleClassLabelUses|フォーム名（{class_label} は下の短い表記）|class_label|フォーム名（{class_label} は下の短い表記）|Form title ({class_label} uses the short label below)|43462b8|承認|承認|採用|
|setting.forms.schoolDomainsOmitEG|Code.gs 83791d7740b5dca4|setting.forms.schoolDomainsOmitEG|回答を許可する学校ドメイン（@なし・例：school.example）|—|回答を許可する学校ドメイン（@なし・例：school.example）|School domains (omit @, e.g. school.example)|43462b8|承認|承認|採用|
|setting.forms.otherAllowedEmailAddressesE|Code.gs 7b1fd072b1aa7afb|setting.forms.otherAllowedEmailAddressesE|個別に許可するメール（個人テスト用など）|—|個別に許可するメール（個人テスト用など）|Other allowed email addresses (e.g. test accounts)|43462b8|承認|承認|採用|
|setting.forms.existingEmailColumn|Code.gs 25962c51620c2168|setting.forms.existingEmailColumn|既存のメール列名|—|既存のメール列名|Existing email column|43462b8|承認|承認|採用|
|setting.forms.columnForStudentNames|Code.gs 7d2ba9b6de9ab766|setting.forms.columnForStudentNames|名前を補完する列|—|名前を補完する列|Column for student names|43462b8|承認|承認|採用|
|setting.forms.namesTrackingAnd|Code.gs 99828fbf1811ae7f|setting.forms.namesTrackingAnd|名前補完・管理・|—|名前補完・管理・|Names, tracking and |43462b8|承認|承認|採用|
|setting.forms.columnsAreCreatedAutomaticallyTracking|Code.gs 86bf525f92ed7ce9|setting.forms.columnsAreCreatedAutomaticallyTracking|の列は自動作成します。管理・送信状態の列名は変更できません。評価・コメント列は全クラス共通です。|—|の列は自動作成します。管理・送信状態の列名は変更できません。評価・コメント列は全クラス共通です。| columns are created automatically. Tracking and posting status names are fixed. Grades and comments use the same columns across classes.|43462b8|承認|承認|採用|
|setting.forms.setUpColumns|Code.gs 203bc33d82ee6243|setting.forms.setUpColumns|列の設定へ|—|列の設定へ|Set up columns|43462b8|承認|承認|採用|
|setting.forms.createFormsFromATemplate|Code.gs c461fa96c101dbdb|setting.forms.createFormsFromATemplate|ひな形からフォームを作成|—|ひな形からフォームを作成|Create forms from a template|43462b8|承認|承認|採用|
|setting.forms.responseTabsAndTrackingColumns|Code.gs 49a85e3a6c110235|setting.forms.responseTabsAndTrackingColumns|回答タブと管理用の列|—|回答タブと管理用の列|Response tabs and tracking columns|43462b8|承認|承認|採用|
|setting.forms.classLabels|Code.gs 066507c122ccf87a|setting.forms.classLabels|クラスの表記|—|クラスの表記|Class labels|43462b8|承認|承認|採用|
|setting.forms.chooseTheClassesFirst|Code.gs 1190efffa380015a|setting.forms.chooseTheClassesFirst|対象クラスを選択してください。|—|対象クラスを選択してください。|Choose the classes first.|43462b8|承認|承認|採用|
|setting.forms.selectClasses|Code.gs 253e1728c9cb01a1|setting.forms.selectClasses|クラスを選択する|—|クラスを選択する|Select classes|43462b8|承認|承認|採用|
|setting.forms.reviewCreation|Code.gs e8466563b29da844|setting.forms.reviewCreation|作成内容を確認|—|作成内容を確認|Review creation|43462b8|承認|承認|採用|
|setting.formRecords.continueSetup|Code.gs 26882c86be320b64|setting.formRecords.continueSetup|準備を続ける|—|準備を続ける|Continue setup|43462b8|承認|承認|採用|
|setting.formRecords.checkCreationResult|Code.gs 6d0bb711eddadeda|setting.formRecords.checkCreationResult|作成結果を照合|—|作成結果を照合|Check creation result|43462b8|承認|承認|採用|
|setting.formRecords.recreateThisFormOnly|Code.gs ad7c265d21a0bbf1|setting.formRecords.recreateThisFormOnly|このフォームだけ再作成|—|このフォームだけ再作成|Recreate this form only|43462b8|承認|承認|採用|
|setting.formRecords.post|Code.gs 08ce94ef19679424|setting.formRecords.post|投稿|—|投稿|Post|43462b8|承認|承認|採用|
|setting.formRecords.editSettings|Code.gs ff866a7d1c0466e1|setting.formRecords.editSettings|設定を編集|—|設定を編集|Edit settings|43462b8|承認|承認|採用|
|setting.formRecords.publicationScheduledFor|Code.gs 2dc44fd16e53424f|setting.formRecords.publicationScheduledFor|資料公開予定：|—|資料公開予定：|Publication scheduled for: |43462b8|承認|承認|採用|
|setting.formRecords.closed|Code.gs bfd55bbac46a526a|setting.formRecords.closed|停止確認済み|—|停止確認済み|Closed|43462b8|承認|承認|採用|
|setting.formRecords.closingFailedAwaitingRetry|Code.gs 9a298f8419fa9f2d|setting.formRecords.closingFailedAwaitingRetry|停止失敗・再試行待ち|—|停止失敗・再試行待ち|Closing failed, awaiting retry|43462b8|承認|承認|採用|
|setting.formRecords.awaitingConfirmation|Code.gs 3abe3dc80806cc68|setting.formRecords.awaitingConfirmation|確認待ち|—|確認待ち|Awaiting confirmation|43462b8|承認|承認|採用|
|setting.formRecords.settingsUpdateIncomplete|Code.gs 94a2047c087df16a|setting.formRecords.settingsUpdateIncomplete|設定の更新途中|—|設定の更新途中|Settings update incomplete|5d3c034|承認|承認|採用|
|setting.formRecords.updateIncomplete|Code.gs 24eac30b54fc1bab|setting.formRecords.updateIncomplete|更新途中|—|更新途中|Update incomplete|5d3c034|承認|承認|採用|
|setting.formRecords.atLastCheck|Code.gs 1528778a2df2b609|setting.formRecords.atLastCheck|最終確認時：回答受付|—|最終確認時：回答受付|At last check: |5d3c034|承認|承認|採用|
|setting.formRecords.open|Code.gs a80c338ace0cb2a6|setting.formRecords.open|中|—|中|open|5d3c034|承認|承認|採用|
|setting.formRecords.closed2|Code.gs 683144ad2bc0b51b|setting.formRecords.closed2|停止|—|停止|closed|5d3c034|承認|承認|採用|
|setting.formRecords.preparedForms|Code.gs 7b87e939d5fe729e|setting.formRecords.preparedForms|準備したフォーム|—|準備したフォーム|Prepared forms|43462b8|承認|承認|採用|
|setting.formRecords.individualFeedbackHistory|Code.gs 273542fc9265cba6|setting.formRecords.individualFeedbackHistory|個別返却の履歴|—|個別返却の履歴|Individual feedback history|43462b8|承認|承認|採用|
|setting.formRecords.actions|Code.gs 529d07ec51e1dbf3|setting.formRecords.actions|操作|—|操作|Actions|43462b8|承認|承認|採用|
|setting.formRecords.previous|Code.gs e8b83d99aa7dc472|setting.formRecords.previous|前の50件|—|前の50件|Previous 50|43462b8|承認|承認|採用|
|setting.formRecords.feedback|Code.gs 830556ac85a6a225|setting.formRecords.feedback|返却|—|返却|Feedback|43462b8|承認|承認|採用|
|setting.formRecords.next|Code.gs 1d298c970e7a833e|setting.formRecords.next|次の50件|—|次の50件|Next 50|43462b8|承認|承認|採用|
|setting.formRecords.noFormsCreatedYet|Code.gs 45ba5f53a298a3a2|setting.formRecords.noFormsCreatedYet|まだ作成履歴がありません。|—|まだ作成履歴がありません。|No forms created yet.|43462b8|承認|承認|採用|
|setting.operationCopy.copyForNextTerm|Code.gs 4e260732bc50ec8d|setting.operationCopy.copyForNextTerm|次の期間用に複製|—|次の期間用に複製|Copy for next term|43462b8|承認|承認|採用|
|setting.operationCopy.copiesRostersAndExportsSettings|Code.gs 7947a634ea90c47c|setting.operationCopy.copiesRostersAndExportsSettings|名簿を複製し、設定JSONを出力します。複製先でJSONを読み込み、Webデプロイと自動実行を設定してください。|—|名簿を複製し、設定JSONを出力します。複製先でJSONを読み込み、Webデプロイと自動実行を設定してください。|Copies rosters and exports settings as JSON. Import the file in the copy, deploy the web app and set up automation.|43462b8|承認|承認|採用|
|setting.operationCopy.newSpreadsheetName|Code.gs 138952bec735c00a|setting.operationCopy.newSpreadsheetName|新しい運用名|—|新しい運用名|New spreadsheet name|43462b8|承認|承認|採用|
|setting.operationCopy.reviewCopy|Code.gs 9343d80e9f08a4bd|setting.operationCopy.reviewCopy|複製内容を確認|—|複製内容を確認|Review copy|43462b8|承認|承認|採用|
|setting.returnHistory.manageIndividualPosts|Code.gs 4514d94c3951e0c4|setting.returnHistory.manageIndividualPosts|個別返却の投稿を管理|—|個別返却の投稿を管理|Manage individual posts|43462b8|承認|承認|採用|
|setting.returnHistory.individualFeedbackPosts|Code.gs e72030dde896eb56|setting.returnHistory.individualFeedbackPosts|個別返却の投稿管理|—|個別返却の投稿管理|Individual feedback posts|43462b8|承認|承認|採用|
|setting.returnHistory.deletingKeepsResponsesGradesAnd|Code.gs 958e40c706fde523|setting.returnHistory.deletingKeepsResponsesGradesAnd|削除しても回答・採点・送信済み状態は保持され、再送しません。|—|削除しても回答・採点・送信済み状態は保持され、再送しません。|Deleting keeps responses, grades and sent status. Nothing is resent.|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.closeResponsesAfterScheduledPublication|Code.gs 4044489de656a80a|setting.registerAllPublishingSettings.closeResponsesAfterScheduledPublication|受付終了日時は資料の公開予定より後にしてください。|—|受付終了日時は資料の公開予定より後にしてください。|Close responses after scheduled publication.|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.noEligibleForms|Code.gs 3c524d15ffa3a8d4|setting.registerAllPublishingSettings.noEligibleForms|登録できる対象がありません。|—|登録できる対象がありません。|No eligible forms.|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.target|Code.gs ac4b4243e9c0b2dc|setting.registerAllPublishingSettings.target|対象：|—|対象：|Target: |43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.materialPublication|Code.gs 0f5abe6dbb72ea86|setting.registerAllPublishingSettings.materialPublication|資料の公開日時：|—|資料の公開日時：|Material publication: |43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.responsesClose|Code.gs 47e776c4fb2922b4|setting.registerAllPublishingSettings.responsesClose|フォームの受付終了日時：|—|フォームの受付終了日時：|Responses close: |43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.savesTextTopicsAndEntered|Code.gs 92df4882105e57ae|setting.registerAllPublishingSettings.savesTextTopicsAndEntered|文面・トピックと入力済みの日時を各クラスの個別設定へ保存します。日時の登録では投稿・受付開始・終了タイマーの有効化を行いません。途中で失敗した場合、成功済みの登録は保持されます。|—|文面・トピックと入力済みの日時を各クラスの個別設定へ保存します。日時の登録では投稿・受付開始・終了タイマーの有効化を行いません。途中で失敗した場合、成功済みの登録は保持されます。|Saves text, topics and entered times per class. This won’t post, open forms or activate closing timers. Completed saves are kept if a later one fails.|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.classesChangedSelectRefresh|Code.gs 341e56a6e7fb9fb6|setting.registerAllPublishingSettings.classesChangedSelectRefresh|対象クラスが変わりました。状態を更新してください。|—|対象クラスが変わりました。状態を更新してください。|Classes changed. Select Refresh status.|5d3c034|承認|承認|採用|
|setting.registerAllPublishingSettings.bulkSaveComplete|Code.gs d61de7f57805dcd3|setting.registerAllPublishingSettings.bulkSaveComplete|一括登録が完了しました。|—|一括登録が完了しました。|Bulk save complete.|43462b8|承認|承認|採用|
|setting.formCommand.reloadSavedTimes|Code.gs f104efd923ceee4f|setting.formCommand.reloadSavedTimes|保存済みの日時を読み直す|—|保存済みの日時を読み直す|Reload saved times|43462b8|承認|承認|採用|
|setting.formCommand.restoreSavedTimesForThis|Code.gs 2394188a5f659587|setting.formCommand.restoreSavedTimesForThis|このクラスの入力中の日時を、保存済みの日時に戻します。|—|このクラスの入力中の日時を、保存済みの日時に戻します。|Restore saved times for this class.|43462b8|承認|承認|採用|
|setting.formCommand.reload|Code.gs 7145011dd5ac3045|setting.formCommand.reload|読み直す|—|読み直す|Reload|43462b8|承認|承認|採用|
|setting.formCommand.noEligibleFormsForScheduling|Code.gs e97bb378929fe932|setting.formCommand.noEligibleFormsForScheduling|日時を登録できる対象がありません。|—|日時を登録できる対象がありません。|No eligible forms for scheduling.|43462b8|承認|承認|採用|
|setting.formCommand.enterTimesToApplyBlank|Code.gs 05bf065a99f7a8a4|setting.formCommand.enterTimesToApplyBlank|一括登録する日時を入力してください。空欄は変更しません。|—|一括登録する日時を入力してください。空欄は変更しません。|Enter times to apply. Blank fields stay unchanged.|43462b8|承認|承認|採用|
|setting.formCommand.saveTimes|Code.gs 5cc826c535e5b4fb|setting.formCommand.saveTimes|日時を保存|—|日時を保存|Save times|43462b8|承認|承認|採用|
|setting.formCommand.closeResponses|Code.gs 5b3d95cf17cd6b89|setting.formCommand.closeResponses|受付終了日時：|—|受付終了日時：|Close responses: |43462b8|承認|承認|採用|
|setting.formCommand.savesTimesPerClassWithout|Code.gs 21331cac6fbcf533|setting.formCommand.savesTimesPerClassWithout|各クラスの個別設定へ保存します。投稿・受付開始・終了タイマーの有効化は行いません。|—|各クラスの個別設定へ保存します。投稿・受付開始・終了タイマーの有効化は行いません。|Saves times per class without posting, opening forms or activating closing timers.|43462b8|承認|承認|採用|
|setting.formCommand.save|Code.gs 035a429acf46e011|setting.formCommand.save|保存|—|保存|Save|43462b8|承認|承認|採用|
|setting.formCommand.statusChangedCheckAgain|Code.gs 9f7011a13000f68e|setting.formCommand.statusChangedCheckAgain|対象の状態が更新されました。再確認してください。|—|対象の状態が更新されました。再確認してください。|Status changed. Check again.|43462b8|承認|承認|採用|
|setting.formCommand.selectAnAvailableAction|Code.gs 8dbfd928c2763d3a|setting.formCommand.selectAnAvailableAction|現在の状態で実行できる操作を選択してください。|—|現在の状態で実行できる操作を選択してください。|Select an available action.|43462b8|承認|承認|採用|
|setting.formCommand.noEditablePosts|Code.gs f043003664e168fa|setting.formCommand.noEditablePosts|投稿設定を編集できる対象がありません。|—|投稿設定を編集できる対象がありません。|No editable posts.|43462b8|承認|承認|採用|
|setting.formCommand.enterATitle|Code.gs d94b71f3dfcce50b|setting.formCommand.enterATitle|投稿タイトルを入力してください。|—|投稿タイトルを入力してください。|Enter a title.|43462b8|承認|承認|採用|
|setting.formCommand.chooseResumeSettingsUpdateFor|Code.gs e0343737492ed99c|setting.formCommand.chooseResumeSettingsUpdateFor|更新が途中のクラスで「設定の更新を再開」を完了してください：|—|更新が途中のクラスで「設定の更新を再開」を完了してください：|Choose Resume settings update for these classes first: |43462b8|承認|承認|採用|
|setting.formCommand.bulkSave|Code.gs 6271fe758ebdf4bc|setting.formCommand.bulkSave|一括登録|—|一括登録|Bulk save|43462b8|承認|承認|採用|
|setting.formCommand.alreadySavedForAllClasses|Code.gs e2e525b0126413ee|setting.formCommand.alreadySavedForAllClasses|すべてのクラスに登録済みです。|—|すべてのクラスに登録済みです。|Already saved for all classes.|43462b8|承認|承認|採用|
|setting.formCommand.noPostText|Code.gs 6697c85f6a64872f|setting.formCommand.noPostText|（投稿文なし）|—|（投稿文なし）|(No post text)|43462b8|承認|承認|採用|
|setting.formCommand.savesTitlesTextAndTopics|Code.gs f810a0a0a5531fac|setting.formCommand.savesTitlesTextAndTopics|各クラスの投稿タイトル・投稿文・トピックを保存します。個別の文面も置き換わり、投稿済み・予約済みの資料にも反映します。|—|各クラスの投稿タイトル・投稿文・トピックを保存します。個別の文面も置き換わり、投稿済み・予約済みの資料にも反映します。|Saves titles, text and topics for each class. Replaces individual text and updates posted and scheduled materials.|43462b8|承認|承認|採用|
|setting.formCommand.bulkClassroomSettings|Code.gs 0cd5c4ff94917d59|setting.formCommand.bulkClassroomSettings|クラスルーム投稿の一括登録|—|クラスルーム投稿の一括登録|Bulk Classroom settings|43462b8|承認|承認|採用|
|setting.formCommand.applyToClasses|Code.gs 5b963bf029214d18|setting.formCommand.applyToClasses|各クラスに反映|—|各クラスに反映|Apply to classes|43462b8|承認|承認|採用|
|setting.formCommand.statusChangedCheckAgainBefore|Code.gs cfb67ee041a6af2b|setting.formCommand.statusChangedCheckAgainBefore|対象の状態が更新されました。内容を再確認して、もう一度反映してください。|—|対象の状態が更新されました。内容を再確認して、もう一度反映してください。|Status changed. Check again before applying.|43462b8|承認|承認|採用|
|setting.formCommand.remainingSavesStopped|Code.gs 45c83a15e15658fc|setting.formCommand.remainingSavesStopped|。残りの登録を停止しました。|—|。残りの登録を停止しました。| Remaining saves stopped.|43462b8|承認|承認|採用|
|setting.formCommand.applied|Code.gs da41f31c499bbbe3|setting.formCommand.applied|反映完了|—|反映完了|Applied|43462b8|承認|承認|採用|
|setting.formCommand.reloadPostSettings|Code.gs 72d93117d35f5485|setting.formCommand.reloadPostSettings|投稿設定を読み直す|—|投稿設定を読み直す|Reload post settings|43462b8|承認|承認|採用|
|setting.formCommand.replaceUnsavedTitlesAndText|Code.gs 31fe57c359140292|setting.formCommand.replaceUnsavedTitlesAndText|未保存の投稿タイトル・投稿文を、保存済みの内容に戻します。|—|未保存の投稿タイトル・投稿文を、保存済みの内容に戻します。|Replace unsaved titles and text with saved values.|43462b8|承認|承認|採用|
|setting.formCommand.load|Code.gs 05f8552f5850e927|setting.formCommand.load|読み込む|—|読み込む|Load|43462b8|承認|承認|採用|
|setting.formCommand.savesTheTitleTextAnd|Code.gs 904bf6f77f5229d9|setting.formCommand.savesTheTitleTextAnd|投稿タイトル・投稿文・トピックを保存します。投稿済み・予約済みの資料にも反映します。|—|投稿タイトル・投稿文・トピックを保存します。投稿済み・予約済みの資料にも反映します。|Saves the title, text and topic. Updates posted and scheduled materials too.|43462b8|承認|承認|採用|
|setting.formCommand.savePostSettings|Code.gs 3c5dd518c7e3b89d|setting.formCommand.savePostSettings|投稿設定を保存|—|投稿設定を保存|Save post settings|43462b8|承認|承認|採用|
|setting.formCommand.postSettingsSaved|Code.gs 9a17795210f04230|setting.formCommand.postSettingsSaved|投稿設定を保存しました。|—|投稿設定を保存しました。|Post settings saved.|43462b8|承認|承認|採用|
|setting.formCommand.loadSavedSettingsForNew|Code.gs de47f5a74d4f3286|setting.formCommand.loadSavedSettingsForNew|保存済み設定を新規作成欄へ読み込む|—|保存済み設定を新規作成欄へ読み込む|Load saved settings for new forms|43462b8|承認|承認|採用|
|setting.formCommand.replaceTheCurrentInputsWith|Code.gs 1d3e3d5357cd8822|setting.formCommand.replaceTheCurrentInputsWith|入力中の新規作成設定を、直近の保存済み設定に置き換えます。既存フォームは変更しません。|—|入力中の新規作成設定を、直近の保存済み設定に置き換えます。既存フォームは変更しません。|Replace the current inputs with the latest saved settings. Existing forms stay unchanged.|43462b8|承認|承認|採用|
|setting.formCommand.replaceEdits|Code.gs 5d71269609be39bc|setting.formCommand.replaceEdits|編集中の設定を置き換える|—|編集中の設定を置き換える|Replace edits|43462b8|承認|承認|採用|
|setting.formCommand.discardUnsavedEditsAndLoad|Code.gs 38e21bc5204adcb5|setting.formCommand.discardUnsavedEditsAndLoad|保存していないフォーム設定の編集を取り消し、選択したフォームの設定を読み込みます。|—|保存していないフォーム設定の編集を取り消し、選択したフォームの設定を読み込みます。|Discard unsaved edits and load the selected form’s settings.|43462b8|承認|承認|採用|
|setting.formCommand.cancelSettingsEdits|Code.gs 79c5430c162acce5|setting.formCommand.cancelSettingsEdits|設定の編集を取り消す|—|設定の編集を取り消す|Cancel settings edits|43462b8|承認|承認|採用|
|setting.formCommand.discardUnsavedFormSettings|Code.gs e18df5024e876175|setting.formCommand.discardUnsavedFormSettings|保存していないフォーム設定の変更を取り消します。|—|保存していないフォーム設定の変更を取り消します。|Discard unsaved form settings.|43462b8|承認|承認|採用|
|setting.formCommand.discard|Code.gs 85ca201bad9a05d6|setting.formCommand.discard|取り消す|—|取り消す|Discard|43462b8|承認|承認|採用|
|setting.formCommand.selectFormsToUpdate|Code.gs 0b784630f52e53a1|setting.formCommand.selectFormsToUpdate|適用するフォームを選択してください。|—|適用するフォームを選択してください。|Select forms to update.|43462b8|承認|承認|採用|
|setting.formCommand.settingsAreUnchanged|Code.gs 021ee3671b491388|setting.formCommand.settingsAreUnchanged|設定は変更されていません。|—|設定は変更されていません。|Settings are unchanged.|43462b8|承認|承認|採用|
|setting.formCommand.noChange|Code.gs cb7629de7e5a4356|setting.formCommand.noChange|変更なし|—|変更なし|No change|43462b8|承認|承認|採用|
|setting.formCommand.appliesOnlyChangedFieldsKeeps|Code.gs 134c7db2d2a34202|setting.formCommand.appliesOnlyChangedFieldsKeeps|選択したフォームの変更項目だけを反映します。回答タブ名・回答・採点・投稿ID・公開予約は保持します。回答許可先の変更中は受付を一時停止します。|—|選択したフォームの変更項目だけを反映します。回答タブ名・回答・採点・投稿ID・公開予約は保持します。回答許可先の変更中は受付を一時停止します。|Applies only changed fields. Keeps tab names, responses, grades, post IDs and schedules. Responses pause during access changes.|43462b8|承認|承認|採用|
|setting.formCommand.saveFormSettings|Code.gs 6aefbdf96ed1b596|setting.formCommand.saveFormSettings|フォーム設定の変更を保存|—|フォーム設定の変更を保存|Save form settings|43462b8|承認|承認|採用|
|setting.formCommand.settingsUpdated|Code.gs 5bac65971c555065|setting.formCommand.settingsUpdated|設定変更完了|—|設定変更完了|Settings updated|43462b8|承認|承認|採用|
|setting.formCommand.chooseResumeSettingsUpdateFor2|Code.gs 8fac1ccce11386d8|setting.formCommand.chooseResumeSettingsUpdateFor2|途中の設定は一覧の「設定の更新を再開」で続けられます。確認後の競合は編集を開き直してください。|—|途中の設定は一覧の「設定の更新を再開」で続けられます。確認後の競合は編集を開き直してください。|Choose Resume settings update for incomplete changes. Reopen editing if there’s a conflict.|43462b8|承認|承認|採用|
|setting.formCommand.resumeEarlierSettingsUpdate|Code.gs 0d9a75f5c7d715a2|setting.formCommand.resumeEarlierSettingsUpdate|旧バージョンの設定更新を再開|—|旧バージョンの設定更新を再開|Resume earlier settings update|5d3c034|承認|承認|採用|
|setting.formCommand.keepTheCurrentClassroomTopic|Code.gs 65a6bbcddcf93d10|setting.formCommand.keepTheCurrentClassroomTopic|トピックは変更せず、現在のClassroomの設定を保持して他の変更を再開します。トピックを変更する場合は、再開の完了後に「資料を投稿」でトピックを選び直して保存してください。|—|トピックは変更せず、現在のClassroomの設定を保持して他の変更を再開します。トピックを変更する場合は、再開の完了後に「資料を投稿」でトピックを選び直して保存してください。|Keep the current Classroom topic and resume other changes. To change the topic, choose it under Post materials after this finishes, then save.|5d3c034|承認|承認|採用|
|setting.formCommand.resume|Code.gs 2d6e7c69ac1d5046|setting.formCommand.resume|再開する|—|再開する|Resume|5d3c034|承認|承認|採用|
|setting.formCommand.settingsUpdateComplete|Code.gs a25b453fa2c43644|setting.formCommand.settingsUpdateComplete|設定の更新が完了しました。|—|設定の更新が完了しました。|Settings update complete.|43462b8|承認|承認|採用|
|setting.formCommand.columnSetupComplete|Code.gs 10d97618508ab033|setting.formCommand.columnSetupComplete|列の設定を完了しました。|—|列の設定を完了しました。|Column setup complete.|43462b8|承認|承認|採用|
|setting.formCommand.repairPublicationAndClosingTimer|Code.gs 2ae728199f8f149b|setting.formCommand.repairPublicationAndClosingTimer|予約確認・受付終了タイマーを修復|—|予約確認・受付終了タイマーを修復|Repair publication and closing timer|43462b8|承認|承認|採用|
|setting.formCommand.restoresChecksForScheduledPublication|Code.gs 35b2a805e7dfc8ea|setting.formCommand.restoresChecksForScheduledPublication|予約投稿の公開状態と受付終了の確認を復旧します。|—|予約投稿の公開状態と受付終了の確認を復旧します。|Restores checks for scheduled publication and closing times.|43462b8|承認|承認|採用|
|setting.formCommand.repair|Code.gs d2cefd1b6233c884|setting.formCommand.repair|修復する|—|修復する|Repair|43462b8|承認|承認|採用|
|setting.formCommand.saveClassScheduleEditsBefore|Code.gs e9005533cd05c4ea|setting.formCommand.saveClassScheduleEditsBefore|個別設定の日時を保存してから投稿してください。|—|個別設定の日時を保存してから投稿してください。|Save class schedule edits before posting.|43462b8|承認|承認|採用|
|setting.formCommand.noApplicableForms|Code.gs e75618e6a5e28d07|setting.formCommand.noApplicableForms|操作対象のフォームがありません。|—|操作対象のフォームがありません。|No applicable forms.|43462b8|承認|承認|採用|
|setting.formCommand.bulkPosting|Code.gs b3e1f0d9bfc012a0|setting.formCommand.bulkPosting|一括投稿|—|一括投稿|Bulk posting|43462b8|承認|承認|採用|
|setting.formCommand.excluded|Code.gs 10cb7fe58da39ba0|setting.formCommand.excluded|対象外：|—|対象外：|Excluded: |43462b8|承認|承認|採用|
|setting.formCommand.confirmAndContinue|Code.gs b30219931a035283|setting.formCommand.confirmAndContinue|確認済み・実行する|—|確認済み・実行する|Confirm and continue|43462b8|承認|承認|採用|
|setting.formCommand.remainingPostsStoppedCheckEach|Code.gs 33e5ee1b0eeccbc2|setting.formCommand.remainingPostsStoppedCheckEach|。残りの送信を停止しました。各クラスの投稿状態を確認してください。|—|。残りの送信を停止しました。各クラスの投稿状態を確認してください。| Remaining posts stopped. Check each class’s posting status.|43462b8|承認|承認|採用|
|setting.formCommand.couldnTRefreshStatus|Code.gs d023b089ae3f487c|setting.formCommand.couldnTRefreshStatus|状態の再取得に失敗しました。|—|状態の再取得に失敗しました。|Couldn’t refresh status. |5d3c034|承認|承認|採用|
|setting.formCommand.confirmedComplete|Code.gs b1a6ac75dd72dedb|setting.formCommand.confirmedComplete|完了応答を確認|—|完了応答を確認|Confirmed complete|43462b8|承認|承認|採用|
|setting.formCommand.noQuestionsAddedRemovedOr|Code.gs 706311b84d62cbcc|setting.formCommand.noQuestionsAddedRemovedOr|質問の追加・削除・内容変更なし|—|質問の追加・削除・内容変更なし|No questions added, removed or changed|43462b8|承認|承認|採用|
|setting.formCommand.updatedColumns|Code.gs c85ddbdef6ceea96|setting.formCommand.updatedColumns|更新後の列：|—|更新後の列：|Updated columns: |43462b8|承認|承認|採用|
|setting.formCommand.keptAtTheRight|Code.gs 24ab2b9e7e8678e7|setting.formCommand.keptAtTheRight|右端に保存：|—|右端に保存：|Kept at the right: |43462b8|承認|承認|採用|
|setting.formCommand.none|Code.gs 71755cd90fe05c58|setting.formCommand.none|なし|—|なし|None|43462b8|承認|承認|採用|
|setting.formCommand.removedBecauseEmpty|Code.gs a87da631ce3654c7|setting.formCommand.removedBecauseEmpty|空のため削除：|—|空のため削除：|Removed because empty: |43462b8|承認|承認|採用|
|setting.formCommand.originalColumnNamesKeptFor|Code.gs 8e263e8c853e9fe1|setting.formCommand.originalColumnNamesKeptFor|質問文変更後も既存の回答列名を維持：|—|質問文変更後も既存の回答列名を維持：|Original column names kept for renamed questions: |43462b8|承認|承認|採用|
|setting.formCommand.responsesPauseDuringUpdatesAnd|Code.gs b6c78bfba4e05e47|setting.formCommand.responsesPauseDuringUpdatesAnd|回答受付を一時停止して更新し、完了後に元の受付状態へ戻します。ただし、受付終了日時を過ぎたフォームは停止したままにします。質問の削除はフォーム内の回答にも影響します。回答シートの既存データは保持します。テーマ・公開範囲・クラス別タイトルは変更しません。|—|回答受付を一時停止して更新し、完了後に元の受付状態へ戻します。ただし、受付終了日時を過ぎたフォームは停止したままにします。質問の削除はフォーム内の回答にも影響します。回答シートの既存データは保持します。テーマ・公開範囲・クラス別タイトルは変更しません。|Responses pause during updates and return to their previous state unless closing time has passed. Deleting questions affects answers in Forms. Existing sheet data, theme, access and class titles are kept.|43462b8|承認|承認|採用|
|setting.formCommand.applyTemplateChanges|Code.gs 5b41c982a7c4358d|setting.formCommand.applyTemplateChanges|ひな形の変更を反映|—|ひな形の変更を反映|Apply template changes|43462b8|承認|承認|採用|
|setting.formCommand.update|Code.gs afe48f6dc98bed83|setting.formCommand.update|更新する|—|更新する|Update|43462b8|承認|承認|採用|
|setting.formCommand.updatingFormAndResponseColumns|Code.gs ec011db6cb20d394|setting.formCommand.updatingFormAndResponseColumns|のフォームと回答列を更新しています…|—|のフォームと回答列を更新しています…| — updating form and response columns…|43462b8|承認|承認|採用|
|setting.formCommand.updated|Code.gs 5831c08ba9e75ec8|setting.formCommand.updated|更新完了|—|更新完了|Updated|43462b8|承認|承認|採用|
|setting.formCommand.formsAndResponseColumnsUpdated|Code.gs f09be5faf77cafa2|setting.formCommand.formsAndResponseColumnsUpdated|フォーム更新と回答列の整理が完了しました。|—|フォーム更新と回答列の整理が完了しました。|Forms and response columns updated.|43462b8|承認|承認|採用|
|setting.formCommand.createTemplate|Code.gs 5ed4193d4f746767|setting.formCommand.createTemplate|ひな形を新規作成|—|ひな形を新規作成|Create template|43462b8|承認|承認|採用|
|setting.formCommand.replaceTheEnteredURLWith|Code.gs d4dea1334348688d|setting.formCommand.replaceTheEnteredURLWith|入力中のひな形URLを、新しく作成するフォームのURLに置き換えます。既存のフォームは残ります。|—|入力中のひな形URLを、新しく作成するフォームのURLに置き換えます。既存のフォームは残ります。|Replace the entered URL with the new template URL. Existing forms stay unchanged.|43462b8|承認|承認|採用|
|setting.formCommand.createAndReplace|Code.gs 40910e7a63dd8e7b|setting.formCommand.createAndReplace|作成して置き換える|—|作成して置き換える|Create and replace|43462b8|承認|承認|採用|
|setting.formCommand.templateCreatedWithALesson|Code.gs cb93ed9378c01bba|setting.formCommand.templateCreatedWithALesson|授業日の項目があるひな形を作成し、URLを入力しました。「ひな形を編集」でその他の設問を追加し、メール収集を必ず「確認済み」に設定してください。|—|授業日の項目があるひな形を作成し、URLを入力しました。「ひな形を編集」でその他の設問を追加し、メール収集を必ず「確認済み」に設定してください。|Template created with a class date. URL filled in. Choose Edit template to add questions and set email collection to Verified.|5d3c034|承認|承認|採用|
|setting.formCommand.createWorkspace|Code.gs 5d4681fae9af54f7|setting.formCommand.createWorkspace|運用を作成する|—|運用を作成する|Create workspace|88bf523|承認|承認|採用|
|setting.formCommand.createsANewSpreadsheet|Code.gs fac49703ff316080|setting.formCommand.createsANewSpreadsheet|新しいスプレッドシートを作成します。|—|新しいスプレッドシートを作成します。|Creates a new spreadsheet.|88bf523|承認|承認|採用|
|setting.formCommand.create|Code.gs 4015da2d5dbb8f24|setting.formCommand.create|作成する|—|作成する|Create|88bf523|承認|承認|採用|
|setting.formCommand.spreadsheetCreated|Code.gs 3a5beb80b9456944|setting.formCommand.spreadsheetCreated|運用スプレッドシートを作成しました。|—|運用スプレッドシートを作成しました。|Spreadsheet created.|88bf523|承認|承認|採用|
|setting.formCommand.copiesRostersAndExportsSettings|Code.gs 8d3f948f604f5f6d|setting.formCommand.copiesRostersAndExportsSettings|名簿を複製し、設定JSONを出力します。複製先でJSONを読み込んでください。回答・送信待ち・旧フォームへの接続は引き継ぎません。元の運用は保持します。|—|名簿を複製し、設定JSONを出力します。複製先でJSONを読み込んでください。回答・送信待ち・旧フォームへの接続は引き継ぎません。元の運用は保持します。|Copies rosters and exports settings. Import the JSON file in the copy. Responses, feedback ready to post and old form connections aren’t copied. The original stays unchanged.|5d3c034|承認|承認|採用|
|setting.formCommand.copy|Code.gs a2fb8e34c5d83c4e|setting.formCommand.copy|複製する|—|複製する|Copy|43462b8|承認|承認|採用|
|setting.formCommand.reviewCopy|Code.gs 0fa15dcaf59fd3ea|setting.formCommand.reviewCopy|複製先を確認|—|複製先を確認|Review copy|43462b8|承認|承認|採用|
|setting.formCommand.copyCompleteSaveTheJSON|Code.gs 0e2011267f6fe171|setting.formCommand.copyCompleteSaveTheJSON|複製しました。設定JSONを保存し、新しい運用の管理画面で読み込んでください。|—|複製しました。設定JSONを保存し、新しい運用の管理画面で読み込んでください。|Copy complete. Save the JSON file, then import it in the new spreadsheet’s Turret settings.|5d3c034|承認|承認|採用|
|setting.formCommand.openNewWorkspace|Code.gs e1306965a697e334|setting.formCommand.openNewWorkspace|新しい運用を開く|—|新しい運用を開く|Open new workspace|43462b8|承認|承認|採用|
|setting.formCommand.allSelectedClassesAreReady|Code.gs e5219104515ea7b5|setting.formCommand.allSelectedClassesAreReady|選択したクラスはすべて準備済みです。作成済みのフォームをスキップしました。|—|選択したクラスはすべて準備済みです。作成済みのフォームをスキップしました。|All selected classes are ready. Existing forms were skipped.|43462b8|承認|承認|採用|
|setting.formCommand.createNew|Code.gs ca24d444a1be079b|setting.formCommand.createNew|新規作成|—|新規作成|Create new|43462b8|承認|承認|採用|
|setting.formCommand.resumeSetup|Code.gs e7caa84d3f35efac|setting.formCommand.resumeSetup|準備を再開|—|準備を再開|Resume setup|43462b8|承認|承認|採用|
|setting.formCommand.checkAndResume|Code.gs b9bfa87933b71763|setting.formCommand.checkAndResume|照合して再開|—|照合して再開|Check and resume|43462b8|承認|承認|採用|
|setting.formCommand.recreate|Code.gs e18363e22927d066|setting.formCommand.recreate|再作成|—|再作成|Recreate|43462b8|承認|承認|採用|
|setting.formCommand.skipReady|Code.gs 2ed5eda08a2e6731|setting.formCommand.skipReady|スキップ（準備済み）|—|スキップ（準備済み）|Skip (ready)|43462b8|承認|承認|採用|
|setting.formCommand.readyFormsStayUnchangedIncomplete|Code.gs e555683abf864703|setting.formCommand.readyFormsStayUnchangedIncomplete|準備済みのフォームは変更しません。途中のフォームは保存済みの設定で再開します。|—|準備済みのフォームは変更しません。途中のフォームは保存済みの設定で再開します。|Ready forms stay unchanged. Incomplete forms resume with saved settings.|43462b8|承認|承認|採用|
|setting.formCommand.nameTrackingAnd|Code.gs f88ae093a3c07afa|setting.formCommand.nameTrackingAnd|{name}・Turret records・|name|{name}・Turret records・|{name}, Turret records and |fb3df19|承認|承認|採用|
|setting.formCommand.columnsAreCreatedAutomatically|Code.gs 8dd359232e8ce92c|setting.formCommand.columnsAreCreatedAutomatically|は自動作成します。|—|は自動作成します。| columns are created automatically.|43462b8|承認|承認|採用|
|setting.formCommand.checkGradeAndCommentColumns|Code.gs a6d9b70f2cfeb274|setting.formCommand.checkGradeAndCommentColumns|評価・コメント列は「列の設定」で確認できます。|—|評価・コメント列は「列の設定」で確認できます。|Check grade and comment columns in Set up columns.|43462b8|承認|承認|採用|
|setting.formCommand.preparesUnpublishedFormsAndResponse|Code.gs 000542e217f456fc|setting.formCommand.preparesUnpublishedFormsAndResponse|非公開のフォームと回答タブを準備します。資料投稿は別操作です。|—|非公開のフォームと回答タブを準備します。資料投稿は別操作です。|Prepares unpublished forms and response tabs. Posting materials is a separate action.|43462b8|承認|承認|採用|
|setting.formCommand.recreate2|Code.gs d7e9c02cb3b2b6a5|setting.formCommand.recreate2|再作成の対象：|—|再作成の対象：|Recreate: |43462b8|承認|承認|採用|
|setting.formCommand.checkThatThePreviousCreation|Code.gs a93c1a18a818a7fc|setting.formCommand.checkThatThePreviousCreation|前回の作成処理が終了し、Driveの保存先フォルダにも対象のフォームがないことを確認してください。実行直前にも照合し、見つかったフォームは再作成せず利用します。|—|前回の作成処理が終了し、Driveの保存先フォルダにも対象のフォームがないことを確認してください。実行直前にも照合し、見つかったフォームは再作成せず利用します。|Check that the previous creation process has ended and no matching form exists in the Drive folder. Turret checks again and reuses any form it finds.|43462b8|承認|承認|採用|
|setting.formCommand.prepareForms|Code.gs 12803a54384b79ba|setting.formCommand.prepareForms|フォームを準備する|—|フォームを準備する|Prepare forms|43462b8|承認|承認|採用|
|setting.formCommand.preparing|Code.gs dff0186bb065850c|setting.formCommand.preparing|を準備しています…|—|を準備しています…| — preparing…|43462b8|承認|承認|採用|
|setting.formCommand.couldnTFindAnExisting|Code.gs 144f83cd0f2a0e5c|setting.formCommand.couldnTFindAnExisting|作成済みフォームが見つかりません。作成内容を再確認してください。|—|作成済みフォームが見つかりません。作成内容を再確認してください。|Couldn’t find an existing form. Review the creation details.|43462b8|承認|承認|採用|
|setting.formCommand.setupIsIncompleteChooseContinue|Code.gs 26c506c4452919c5|setting.formCommand.setupIsIncompleteChooseContinue|準備が途中です。「準備を続ける」で再開してください。|—|準備が途中です。「準備を続ける」で再開してください。|Setup is incomplete. Choose Continue setup.|43462b8|承認|承認|採用|
|setting.formCommand.preparedUnfinishedFormsAndResponse|Code.gs 6fa2c765d4f21a68|setting.formCommand.preparedUnfinishedFormsAndResponse|未完了のフォームと回答先を準備しました。準備済みのフォームはスキップしました。次の「列の設定」で必要な列を設定してください。|—|未完了のフォームと回答先を準備しました。準備済みのフォームはスキップしました。次の「列の設定」で必要な列を設定してください。|Prepared unfinished forms and response tabs. Ready forms were skipped. Continue to Set up columns.|43462b8|承認|承認|採用|
|setting.formCommand.checkThatNoMatchingForm|Code.gs 6f0934be03c6ee7b|setting.formCommand.checkThatNoMatchingForm|Driveの保存先フォルダに対象のフォームがないことと、前回の作成処理が終了していることを確認してください。少し待って再度照合すると、作成済みフォームが見つかる場合があります。|—|Driveの保存先フォルダに対象のフォームがないことと、前回の作成処理が終了していることを確認してください。少し待って再度照合すると、作成済みフォームが見つかる場合があります。|Check that no matching form exists in the Drive folder and the previous process has ended. Wait and check again in case the form appears.|43462b8|承認|承認|採用|
|setting.formCommand.turretWillCheckAgainAnd|Code.gs 8c01b24dc15c91d5|setting.formCommand.turretWillCheckAgainAnd|再度照合し、見つかればそのフォームを使います。見つからない場合だけ、保存済みの設定でこの1件を再作成します。ほかのクラスのフォームは変更しません。|—|再度照合し、見つかればそのフォームを使います。見つからない場合だけ、保存済みの設定でこの1件を再作成します。ほかのクラスのフォームは変更しません。|Turret will check again and reuse any matching form. Only if none exists will it recreate this form from saved settings. Other classes stay unchanged.|43462b8|承認|承認|採用|
|setting.formCommand.confirmMissingAndRecreate|Code.gs feb360f93fac05cc|setting.formCommand.confirmMissingAndRecreate|存在しないことを確認して再作成|—|存在しないことを確認して再作成|Confirm missing and recreate|43462b8|承認|承認|採用|
|setting.formCommand.formAndResponseTabReady|Code.gs d913f1b8f1626b75|setting.formCommand.formAndResponseTabReady|フォームと回答先を準備しました。|—|フォームと回答先を準備しました。|Form and response tab ready.|43462b8|承認|承認|採用|
|setting.formCommand.resultsUpdated|Code.gs 6c58d368f350163a|setting.formCommand.resultsUpdated|処理結果を更新しました。|—|処理結果を更新しました。|Results updated.|43462b8|承認|承認|採用|
|setting.formCommand.saveIndividualSchedulesFirst|Code.gs b503527e67b4f2b8|setting.formCommand.saveIndividualSchedulesFirst|個別設定の日時を保存してから実行してください。|—|個別設定の日時を保存してから実行してください。|Save individual schedules first.|43462b8|承認|承認|採用|
|setting.formCommand.confirm|Code.gs b5cbeaf61cd8b154|setting.formCommand.confirm|確認済み・|—|確認済み・|Confirm: |43462b8|承認|承認|採用|
|setting.formCommand.complete|Code.gs 6a0d11c5f3f1c583|setting.formCommand.complete|しました。|—|しました。| complete.|43462b8|承認|承認|採用|
|setting.confirmScope|Code.gs 2543755924411e9d|setting.confirmScope|対象と影響を確認しました|—|対象と影響を確認しました|I checked the targets and what will change|43462b8|承認|承認|採用|
|setting.loading|Code.gs 948a5c306c08e68a|setting.loading|設定とシートの状態を読み込んでいます…|—|設定とシートの状態を読み込んでいます…|Loading settings and sheets…|88bf523|承認|承認|採用|
|setting.checking|Code.gs 1e9df9e68489c47b|setting.checking|保存済みの設定を確認しています|—|保存済みの設定を確認しています|Checking saved settings|88bf523|承認|承認|採用|
|setting.switchLanguage|Code.gs f03c5bcd43c01a51|setting.switchLanguage|Switch to English|—|Switch to English|Switch to Japanese|88bf523|承認|承認|採用|
|setting.about|Code.gs a8bddf6225e71f78|setting.about|Turret について・ライセンス|—|Turret について・ライセンス|About Turret and license|88bf523|承認|承認|採用|
|setting.reuseIntro|Code.gs 9d8824f36a3b8e2a|setting.reuseIntro|運用名を入力して新しいスプレッドシートを作成した後、設定JSONを選択します。|—|運用名を入力して新しいスプレッドシートを作成した後、設定JSONを選択します。|Enter a name, create the spreadsheet, then select your settings JSON file.|fb3df19|承認|承認|採用|
|setting.license|Code.gs edf267c34103d0d1|setting.license|MIT License|—|MIT License|MIT License|88bf523|承認|承認|採用|
|setting.footer|Code.gs dd2e91e00d473594|setting.footer|Classroom 自動送信|—|Classroom 自動送信|Classroom automation|88bf523|承認|承認|採用|
|setting.weekdays|Code.gs 9f70aa6763169c69|setting.weekdays|日 月 火 水 木 金 土|—|日 月 火 水 木 金 土|Sun Mon Tue Wed Thu Fri Sat|43462b8|承認|承認|採用|
|setting.getStudents|Code.gs 12cea0aba6ed8b58|setting.getStudents|クラスと生徒（生徒を取得・更新）|—|クラスと生徒（生徒を取得・更新）|Classes and students (Get or refresh students)|43462b8|承認|承認|採用|
|setting.linkClasses|Code.gs f50ff8bbf83881ac|setting.linkClasses|フォームを準備（クラスの割り当て）|—|フォームを準備（クラスの割り当て）|Prepare forms (check class mappings)|43462b8|承認|承認|採用|
|setting.required|Code.gs 5263625ea5fa1516|setting.required|開始するには、次の設定を完了してください。|—|開始するには、次の設定を完了してください。|Before starting, complete these settings. |43462b8|承認|承認|採用|
|setting.checkSettings|Code.gs c3f2ba6626c44dce|setting.checkSettings|設定の復旧と送信前の診断を確認してください。|—|設定の復旧と送信前の診断を確認してください。|Check settings recovery and run the preflight check.|43462b8|承認|承認|採用|
|setting.clearRows|Code.gs 9b33e81db7a06019|setting.clearRows|送信シートのデータ行をクリアします。|—|送信シートのデータ行をクリアします。|Clear data rows in the Feedback posts sheet.|5d3c034|承認|承認|採用|
|setting.rows|Code.gs a4ee4a737e07a49f|setting.rows|データ行数|—|データ行数|Rows|43462b8|承認|承認|採用|
|setting.clearUnsent|Code.gs c01253b6337212ac|setting.clearUnsent|未送信の行も消えます。先に送信を済ませてください。消した行は自動で再作成されません。元に戻せません。|—|未送信の行も消えます。先に送信を済ませてください。消した行は自動で再作成されません。元に戻せません。|Unposted rows will be deleted too. Post them first. Deleted rows are not automatically recreated. You can’t undo this.|43462b8|承認|承認|採用|
|setting.keepPosts|Code.gs 443232648ab58c4f|setting.keepPosts|回答、採点、Classroom の投稿、投稿IDの履歴、エラー履歴は残ります。未解決の返却がある場合はクリアできません。「管理」で投稿と記録を確認してください。|—|回答、採点、Classroom の投稿、投稿IDの履歴、エラー履歴は残ります。未解決の返却がある場合はクリアできません。「管理」で投稿と記録を確認してください。|Responses, grades, Classroom posts, post ID history and error history are kept. Clearing stops if any feedback is unresolved. Check posts and records in Manage.|43462b8|承認|承認|採用|
|setting.stale|Code.gs 29b2fc17d5ffd426|setting.stale|設定が変更されたか、データの競合があります。「状態を更新」で対象と内容を再確認してください。|—|設定が変更されたか、データの競合があります。「状態を更新」で対象と内容を再確認してください。|Data changed after review. Select Refresh status and check the targets and content again.|43462b8|承認|承認|採用|
|setting.unresolved|Code.gs f864356e80073ede|setting.unresolved|未解決の返却があるためクリアできません。「管理」で投稿と記録を確認してください。|—|未解決の返却があるためクリアできません。「管理」で投稿と記録を確認してください。|You cannot clear unresolved feedback. Check posts and records in Manage.|43462b8|承認|承認|採用|
|setting.permissions|Code.gs 59dad9d70156cc64|setting.permissions|操作するアカウントとアクセス権を確認してください。|—|操作するアカウントとアクセス権を確認してください。|Check the account and its permissions.|43462b8|承認|承認|採用|
|setting.invalid|Code.gs b81b69ff8b92057e|setting.invalid|入力内容と対象を確認してください。|—|入力内容と対象を確認してください。|Check your input and selection.|43462b8|承認|承認|採用|
|setting.limit|Code.gs 1b5e0fffba0660e5|setting.limit|利用制限に達しました。しばらく待ち、投稿状態を確認してください。|—|利用制限に達しました。しばらく待ち、投稿状態を確認してください。|Usage limit reached. Wait and check posting status before trying again.|43462b8|承認|承認|採用|
|setting.failure|Code.gs 3584ab8c0cc35b0c|setting.failure|処理結果を確認できません。「状態を更新」で結果を確認し、投稿の有無が分かるまで再送しないでください。|—|処理結果を確認できません。「状態を更新」で結果を確認し、投稿の有無が分かるまで再送しないでください。|Couldn’t confirm the result. Select Refresh status and check what happened. Don’t retry a post until you know whether it was posted.|5d3c034|承認|承認|採用|
|setting.conflict|Code.gs f8c1fda2ab044fcf|setting.conflict|再送せず管理で記録を確認|—|再送せず管理で記録を確認|Don’t resend. Check the records in Manage.|5d3c034|承認|承認|採用|
|setting.verify|Code.gs f79fcc109b791f0f|setting.verify|管理で投稿IDを再照合|—|管理で投稿IDを再照合|In Manage → Maintenance, recheck post IDs.|5d3c034|承認|承認|採用|
|setting.unknown|Code.gs 2bdd5b313f43660a|setting.unknown|管理で投稿を確認。不明なら保留にする|—|管理で投稿を確認。不明なら保留にする|In Manage, choose Check post. If unsure, choose Decide later.|5d3c034|承認|承認|採用|
|setting.postError|Code.gs cdc9a5b685560552|setting.postError|Classroomの権限と宛先を確認|—|Classroomの権限と宛先を確認|Check Classroom permissions and recipient.|5d3c034|承認|承認|採用|
|setting.saveAgain|Code.gs 150fdb044df76ec6|setting.saveAgain|採点画面で該当行を再保存|—|採点画面で該当行を再保存|Save the row again in Grading.|5d3c034|承認|承認|採用|
|setting.duplicate|Code.gs f192c320346cde5f|setting.duplicate|採点画面で採用する回答を選択|—|採点画面で採用する回答を選択|Choose the response in Grading.|5d3c034|承認|承認|採用|
|setting.date|Code.gs 3683ae188f890be0|setting.date|回答シートで日付を確認|—|回答シートで日付を確認|Check dates on the response sheet.|5d3c034|承認|承認|採用|
|setting.mapping|Code.gs c11b383480cd8377|setting.mapping|回答先とクラスの割り当てを確認|—|回答先とクラスの割り当てを確認|Check response and class mappings.|5d3c034|承認|承認|採用|
|setting.roster|Code.gs 5a420aff526c551c|setting.roster|名簿とクラスを確認|—|名簿とクラスを確認|Check the roster and class.|5d3c034|承認|承認|採用|
|setting.body|Code.gs 8ae8e5a5d5f563a4|setting.body|本文設定を確認|—|本文設定を確認|Check the message settings.|5d3c034|承認|承認|採用|
|setting.header|Code.gs 01d7609ee374e467|setting.header|回答タブの見出しを確認|—|回答タブの見出しを確認|Check the response tab headers.|5d3c034|承認|承認|採用|
|setting.other|Code.gs 8eb2d7c996cbc60e|setting.other|原因を特定できません。管理で確認|—|原因を特定できません。管理で確認|Cause unknown. Check Manage.|5d3c034|承認|承認|採用|
|setting.runAttention|Code.gs 29412aef2a02dbe1|setting.runAttention|実行履歴とエラー履歴を確認してください。|—|実行履歴とエラー履歴を確認してください。|Check run history and error history.|43462b8|承認|承認|採用|
|setting.readFailed|Code.gs 9db684b7bbdefb7b|setting.readFailed|取得失敗。「状態を更新」で再試行してください。|—|取得失敗。「状態を更新」で再試行してください。|Load failed. Select Refresh status to try again.|5d3c034|承認|承認|採用|
|setting.saveFailed|Code.gs b7a6cd61451aec17|setting.saveFailed|保存失敗。設定を確認してください。|—|保存失敗。設定を確認してください。|Save failed. Check your settings.|43462b8|承認|承認|採用|
|setting.sheetsReady|Code.gs 7824404d7a3743a6|setting.sheetsReady|必要なシートを作成済み|—|必要なシートを作成済み|Sheets ready.|43462b8|承認|承認|採用|
|setting.sheetsFirst|Code.gs 076adae36317f689|setting.sheetsFirst|最初に管理用シートを準備します|—|最初に管理用シートを準備します|Start by preparing the sheets.|43462b8|承認|承認|採用|
|setting.rosterReady|Code.gs 09caceff82f1f03b|setting.rosterReady|取得済みの生徒数|—|取得済みの生徒数|Students imported: |43462b8|承認|承認|採用|
|setting.rosterFirst|Code.gs 8d00d73e7fc02b5a|setting.rosterFirst|対象クラスの生徒一覧を取得・確認してください|—|対象クラスの生徒一覧を取得・確認してください|Get and check students for the selected classes.|43462b8|承認|承認|採用|
|setting.connected|Code.gs 0235fb336fe0dd5f|setting.connected|回答先を登録済みです。|—|回答先を登録済みです。|Responses connected.|43462b8|承認|承認|採用|
|setting.connect|Code.gs 5f936d0255affa8b|setting.connect|「フォームを準備」で回答先を自動接続します|—|「フォームを準備」で回答先を自動接続します|Use Prepare forms to connect responses.|43462b8|承認|承認|採用|
|setting.mapped|Code.gs a448ef736214782a|setting.mapped|割り当て済み|—|割り当て済み|Mappings: |43462b8|承認|承認|採用|
|setting.mapFirst|Code.gs 16c71f2c3b56899e|setting.mapFirst|生徒一覧を取得し、対応表で各フォームの送信先クラスを選んでください。|—|生徒一覧を取得し、対応表で各フォームの送信先クラスを選んでください。|Get students, then check the class for each form in the mappings sheet.|43462b8|承認|承認|採用|
|setting.previewReady|Code.gs 11f1f72fd2dcbcef|setting.previewReady|本文を登録済み。プレビューで内容を確認できます|—|本文を登録済み。プレビューで内容を確認できます|Message saved. Check the preview.|43462b8|承認|承認|採用|
|setting.unknownToken|Code.gs 6a7931e06a03273e|setting.unknownToken|差し込み名を確認してください。|—|差し込み名を確認してください。|Check the placeholders.|43462b8|承認|承認|採用|
|setting.write|Code.gs bd270ca32a8fea84|setting.write|送る文面を作成します|—|送る文面を作成します|Write the message to students.|43462b8|承認|承認|採用|
|setting.running|Code.gs fb1db721fbf91989|setting.running|自動実行画面で稼働状態を確認してください|—|自動実行画面で稼働状態を確認してください|Check the active schedule below.|43462b8|承認|承認|採用|
|setting.start|Code.gs 08ea45f740b2ca82|setting.start|希望の時間帯を選び、確認して開始します|—|希望の時間帯を選び、確認して開始します|Choose times and review before starting.|43462b8|承認|承認|採用|
|setting.checkForms|Code.gs 760fb725f76aaa2f|setting.checkForms|準備・更新途中のフォームとクラスの割り当てを確認してください。|—|準備・更新途中のフォームとクラスの割り当てを確認してください。|Check incomplete forms, updates and class mappings.|43462b8|承認|承認|採用|
|setting.readyForms|Code.gs 57fbb8e967da7fb8|setting.readyForms|回答先を準備済み|—|回答先を準備済み|Responses connected.|43462b8|承認|承認|採用|
|setting.newForms|Code.gs 8b8a7dfaca9c4d1b|setting.newForms|ひな形からフォームを準備します。|—|ひな形からフォームを準備します。|Prepare class forms from a template.|43462b8|承認|承認|採用|
|setting.resetStatus|Code.gs dd6f4361d1c4279d|setting.resetStatus|明確な失敗の場合だけ、原因を解消し、宛先と本文を照合し、Classroom に投稿がないことを確認してから該当行の状態を戻します。シート / 列 / 値|—|明確な失敗の場合だけ、原因を解消し、宛先と本文を照合し、Classroom に投稿がないことを確認してから該当行の状態を戻します。シート / 列 / 値|Only for a confirmed failure, fix the cause, check recipient and text, and confirm there is no Classroom post. Then reset that row. Sheet / column / value|43462b8|承認|承認|採用|
|setting.restore|Code.gs cecc4acf5db6ea9e|setting.restore|設定の復旧が必要|—|設定の復旧が必要|Settings recovery needed|43462b8|承認|承認|採用|
|setting.compare|Code.gs e7bdcf8b7ee50d3a|setting.compare|保存内容を読み取れません。|—|保存内容を読み取れません。|Couldn’t read saved settings.|43462b8|承認|承認|採用|
|setting.stopFirst|Code.gs f163c9115db02d58|setting.stopFirst|自動実行を停止し、バックアップと設定を照合してください。|—|自動実行を停止し、バックアップと設定を照合してください。|Stop automation and compare settings with the backup.|43462b8|承認|承認|採用|
|setting.reviewPosts|Code.gs 76dba3c1c4b728cf|setting.reviewPosts|投稿結果を確認する|—|投稿結果を確認する|Check posts|43462b8|承認|承認|採用|
|setting.noRetry|Code.gs 9dc56b05397f0670|setting.noRetry|自動再送を止めている行です。|—|自動再送を止めている行です。|Automatic retries are blocked.|43462b8|承認|承認|採用|
|setting.reviewAction|Code.gs 1f7b416c2a9ac4f3|setting.reviewAction|投稿済みなら記録のみ。未投稿と確認できる場合だけ再送します。|—|投稿済みなら記録のみ。未投稿と確認できる場合だけ再送します。|In Manage, select Check post. Mark existing posts as posted. Resend only after confirming there’s no post.|43462b8|承認|承認|採用|
|setting.postingFailed|Code.gs 75b6f34efe917b10|setting.postingFailed|送信できなかった行|—|送信できなかった行|Posting failed|43462b8|承認|承認|採用|
|setting.postingCause|Code.gs 6dbb17956b736c47|setting.postingCause|宛先や権限などの確認が必要です。|—|宛先や権限などの確認が必要です。|Check recipients and permissions.|43462b8|承認|承認|採用|
|setting.legacyError|Code.gs e01c4582fc72d21f|setting.legacyError|旧評価データの移行で準備できなかった行|—|旧評価データの移行で準備できなかった行|Legacy migration failed|43462b8|承認|承認|採用|
|setting.checkLegacy|Code.gs 1647476230924c0d|setting.checkLegacy|生徒・対応表・本文を確認してください。|—|生徒・対応表・本文を確認してください。|Check students, mappings and messages.|43462b8|承認|承認|採用|
|setting.repairLegacy|Code.gs 881dc30bdc3f5821|setting.repairLegacy|送信行と照合してから移行を再開してください。|—|送信行と照合してから移行を再開してください。|Run the preflight check. Match existing posts before resuming migration.|43462b8|承認|承認|採用|
|setting.writeback|Code.gs 84efa4647d98a9e3|setting.writeback|元フォームへの書き戻しの記録|—|元フォームへの書き戻しの記録|Response status updates|43462b8|承認|承認|採用|
|setting.past|Code.gs 163842190ac058f5|setting.past|復旧済みの記録も残ります。|—|復旧済みの記録も残ります。|Includes resolved issues.|43462b8|承認|承認|採用|
|setting.repairWrite|Code.gs 47b7e3b4b50f18c7|setting.repairWrite|元の回答タブと権限を確認してください。|—|元の回答タブと権限を確認してください。|Check tab names, status columns and permissions, then prepare feedback to sync matched rows.|43462b8|承認|承認|採用|
|setting.pastErrors|Code.gs 58669a61160655a3|setting.pastErrors|エラー履歴|—|エラー履歴|Error history|43462b8|承認|承認|採用|
|setting.old|Code.gs 72671fa49b2502dd|setting.old|現在の未解決件数とは異なります。|—|現在の未解決件数とは異なります。|Historical count, including resolved errors.|43462b8|承認|承認|採用|
|setting.compareRows|Code.gs 3c815ef97bbe219b|setting.compareRows|日時と対象行を照合してください。|—|日時と対象行を照合してください。|Check dates and rows. Clearing the log doesn’t fix issues.|43462b8|承認|承認|採用|
|setting.checkReminders|Code.gs 04d33acdf835caef|setting.checkReminders|定期メールは要確認|—|定期メールは要確認|Check reminders|43462b8|承認|承認|採用|
|setting.confirmReminder|Code.gs aaa5d90a5b8691cb|setting.confirmReminder|自動実行で宛先・時間帯と直近の結果を確認してください。|—|自動実行で宛先・時間帯と直近の結果を確認してください。|Check recipients, times and recent activity in Automation.|43462b8|承認|承認|採用|
|setting.lastRun|Code.gs b4124e2d7223fd9a|setting.lastRun|直近の自動実行を確認|—|直近の自動実行を確認|Review recent runs|43462b8|承認|承認|採用|
|setting.runIssue|Code.gs 65a47955d45c4d52|setting.runIssue|直近の結果に問題があります。|—|直近の結果に問題があります。|A recent run needs attention.|43462b8|承認|承認|採用|
|setting.checkLogs|Code.gs 8b9fcd55964e6b0c|setting.checkLogs|自動実行と Apps Script の実行履歴を確認してください。|—|自動実行と Apps Script の実行履歴を確認してください。|Compare Automation with Apps Script executions and error history.|43462b8|承認|承認|採用|
|setting.runMissing|Code.gs ac91c069338f544b|setting.runMissing|実行履歴を読み取れません|—|実行履歴を読み取れません|Run history unavailable|43462b8|承認|承認|採用|
|setting.checkApps|Code.gs 38b7609b22cbd831|setting.checkApps|Apps Script の実行履歴を確認してください。|—|Apps Script の実行履歴を確認してください。|Check Apps Script executions.|43462b8|承認|承認|採用|
|setting.reminderNotice|Code.gs cc6d98f05807931f|setting.reminderNotice|通知先と定期メールの履歴を確認してください。|—|通知先と定期メールの履歴を確認してください。|Check recipients, the reminder trigger and run history. If delivery is uncertain, check sent mail. Don’t resend today.|43462b8|承認|承認|採用|
|setting.initialFormState|Code.gs 60d516381b899c19|setting.initialFormState|作成時は非公開で準備します。|—|作成時は非公開で準備します。|New forms start unpublished.|43462b8|承認|承認|採用|
|setting.repair|Code.gs 6ca8a25d64a2f762|setting.repair|自動修復|—|自動修復|Automatic repair|5d3c034|承認|承認|採用|
|setting.record|Code.gs 6f80be7bdee7cf8d|setting.record|記録修正|—|記録修正|Marked as posted|5d3c034|承認|承認|採用|
|setting.resent|Code.gs 5a49691b8abaa2c8|setting.resent|再送完了|—|再送完了|Resent|5d3c034|承認|承認|採用|
|setting.recoveryWarning|Code.gs bca0e39ecefaff3d|setting.recoveryWarning|設定を復旧してください。|—|設定を復旧してください。|Settings could not be loaded safely. Empty inputs may be missing saved data. Compare with your JSON backup before saving.|43462b8|承認|承認|採用|
|setting.overviewFailed|Code.gs 7868037c0f979ee9|setting.overviewFailed|設定、回答列、アクセス権を確認し、情報更新してください。|—|設定、回答列、アクセス権を確認し、情報更新してください。|Check settings, response columns and access, then select Refresh.|43462b8|承認|承認|採用|
|setting.publicationWarning|Code.gs 30f06aa5fd8cc18c|setting.publicationWarning|投稿の状態を確認してください。|—|投稿の状態を確認してください。|Check the material status in Post materials.|43462b8|承認|承認|採用|
|setting.blocked|Code.gs 77e77a74174cbe97|setting.blocked|再送や状態の変更はせず、元回答、名簿、送信先、Classroom の投稿と送信記録を照合してください。|—|再送や状態の変更はせず、元回答、名簿、送信先、Classroom の投稿と送信記録を照合してください。|Don’t resend or edit the status. Compare the original response, roster, recipient, Classroom post and posting record.|43462b8|承認|承認|採用|
|setting.automationImpact|Code.gs 4a59a829ecb6c1bc|setting.automationImpact|定期メールだけの利用はできません。毎日、生徒への返却準備と送信も行います。|—|定期メールだけの利用はできません。毎日、生徒への返却準備と送信も行います。|Reminders can’t run alone. Automation prepares and posts feedback to students every day.|43462b8|承認|承認|採用|
|setting.restoreAlert|Code.gs f2d2af1400b5b250|setting.restoreAlert|設定の復旧が必要です。自動実行を停止し、内部設定と設定JSONを確認してください。|—|設定の復旧が必要です。自動実行を停止し、内部設定と設定JSONを確認してください。|Stop automation and check internal settings and the JSON backup.|43462b8|承認|承認|採用|
|setting.rowSuffix|Code.gs 3d740bb427427dcd|setting.rowSuffix|{row}行|row|{row}行|Row {row}|5d3c034|承認|承認|採用|
|setting.diagnose.columns|Code.gs 4af090fe1fab6da2|setting.diagnose.columns|の列|—|の列| columns|43462b8|承認|承認|採用|
|setting.diagnose.missingColumns|Code.gs e5e4afd8b682b6ba|setting.diagnose.missingColumns|不足している列: |—|不足している列: |Missing columns: |43462b8|承認|承認|採用|
|setting.diagnose.checkYourColumnSettingsOr|Code.gs 03b083ab4b6af6bf|setting.diagnose.checkYourColumnSettingsOr|列の設定、またはシートの見出しを確認してください。|—|列の設定、またはシートの見出しを確認してください。|Check your column settings or the sheet headers.|43462b8|承認|承認|採用|
|setting.diagnose.duplicateColumns|Code.gs 9fd5edbb55f54977|setting.diagnose.duplicateColumns|重複した列名: |—|重複した列名: |Duplicate columns: |43462b8|承認|承認|採用|
|setting.diagnose.resolveDuplicateColumnNames|Code.gs ae72cb9184999cba|setting.diagnose.resolveDuplicateColumnNames|同じ名前の列を整理してください。|—|同じ名前の列を整理してください。|Resolve duplicate column names.|43462b8|承認|承認|採用|
|setting.diagnose.columnOrder|Code.gs 5cc6b5c7cf2ce109|setting.diagnose.columnOrder|の列順|—|の列順| column order|43462b8|承認|承認|採用|
|setting.diagnose.theColumnOrderOrCount|Code.gs 79b3c71763eab9e1|setting.diagnose.theColumnOrderOrCount|保存された設定と列の順序・数が一致しません。|—|保存された設定と列の順序・数が一致しません。|The column order or count differs from saved settings.|43462b8|承認|承認|採用|
|setting.diagnose.backUpDataFirstThen|Code.gs fb1bf8f50e566a52|setting.diagnose.backUpDataFirstThen|データを退避し、設定とシートの見出しを照合してください。|—|データを退避し、設定とシートの見出しを照合してください。|Back up data first, then compare settings and headers.|43462b8|承認|承認|採用|
|setting.diagnose.savedSettings|Code.gs 10ac3c3ad1dbd2d7|setting.diagnose.savedSettings|保存済み設定の読み取り|—|保存済み設定の読み取り|Saved settings|43462b8|承認|承認|採用|
|setting.diagnose.aSettingsReadFailed|Code.gs 68aab7a792ae9a70|setting.diagnose.aSettingsReadFailed|設定の読み取りに失敗した記録があります。|—|設定の読み取りに失敗した記録があります。|A settings read failed.|43462b8|承認|承認|採用|
|setting.diagnose.compareSettingsAndBackupBefore|Code.gs b41e7a5f7c79db83|setting.diagnose.compareSettingsAndBackupBefore|設定とバックアップを確認してから設定を保存してください。|—|設定とバックアップを確認してから設定を保存してください。|Compare settings and backup before saving.|43462b8|承認|承認|採用|
|setting.diagnose.setup|Code.gs 5b415277c473bfcd|setting.diagnose.setup|設定の入力|—|設定の入力|Setup|43462b8|承認|承認|採用|
|setting.diagnose.saveEachSetupStep|Code.gs 9e5f1e9a122ff1c7|setting.diagnose.saveEachSetupStep|設定の各手順を保存してください。|—|設定の各手順を保存してください。|Save each setup step.|43462b8|承認|承認|採用|
|setting.diagnose.messagePlaceholders|Code.gs 801c06f92a204af7|setting.diagnose.messagePlaceholders|本文の差し込み|—|本文の差し込み|Message placeholders|43462b8|承認|承認|採用|
|setting.diagnose.choosePlaceholdersFromTheSuggestions|Code.gs 0939ebaab34d8c84|setting.diagnose.choosePlaceholdersFromTheSuggestions|本文の候補から差し込み名を選び直してください。|—|本文の候補から差し込み名を選び直してください。|Choose placeholders from the suggestions.|43462b8|承認|承認|採用|
|setting.diagnose.students|Code.gs 3af002899dc99f3e|setting.diagnose.students|生徒一覧|—|生徒一覧|Students|43462b8|承認|承認|採用|
|setting.diagnose.noMatchingStudents|Code.gs 54b7fbb022fc62c0|setting.diagnose.noMatchingStudents|照合できる生徒がいません。|—|照合できる生徒がいません。|No matching students.|43462b8|承認|承認|採用|
|setting.diagnose.selectClassesAndImportStudents|Code.gs 051a722c2d607ab7|setting.diagnose.selectClassesAndImportStudents|クラスを選択して生徒一覧を取得してください。|—|クラスを選択して生徒一覧を取得してください。|Select classes and import students.|43462b8|承認|承認|採用|
|setting.diagnose.classMappings|Code.gs 6b3e58cb01f4fd8b|setting.diagnose.classMappings|対応表|—|対応表|Response mapping|5d3c034|承認|承認|採用|
|setting.diagnose.aSourceSheetHasMultiple|Code.gs 4e3eae69b37dfe1b|setting.diagnose.aSourceSheetHasMultiple|同じ元シートの割り当てが重複しています。|—|同じ元シートの割り当てが重複しています。|A source sheet has multiple assignments.|43462b8|承認|承認|採用|
|setting.diagnose.keepOneMappingPerSheet|Code.gs b0764ad9c9b542af|setting.diagnose.keepOneMappingPerSheet|対応表を1シートにつき1行に整理してください。|—|対応表を1シートにつき1行に整理してください。|Keep one mapping per sheet.|43462b8|承認|承認|採用|
|setting.diagnose.legacyGrades|Code.gs a7a0bdc5254a42bf|setting.diagnose.legacyGrades|旧評価データ|—|旧評価データ|Legacy grades|43462b8|承認|承認|採用|
|setting.diagnose.legacyGradeColumns|Code.gs 9056e8df787e1320|setting.diagnose.legacyGradeColumns|旧評価データの項目列|—|旧評価データの項目列|Legacy grade columns|43462b8|承認|承認|採用|
|setting.diagnose.checkMappedFieldsAndFinish|Code.gs e943362d496e18e4|setting.diagnose.checkMappedFieldsAndFinish|旧項目の列対応を確認し、移行を完了してから項目を変更してください。|—|旧項目の列対応を確認し、移行を完了してから項目を変更してください。|Check mapped fields and finish migration before changing them.|43462b8|承認|承認|採用|
|setting.diagnose.feedbackPosts|Code.gs e1c226ac38c58f31|setting.diagnose.feedbackPosts|送信シート|—|送信シート|Feedback posts|43462b8|承認|承認|採用|
|setting.diagnose.feedbackColumns|Code.gs 6847f25295e4385c|setting.diagnose.feedbackColumns|送信シートの列|—|送信シートの列|Feedback columns|43462b8|承認|承認|採用|
|setting.diagnose.noDataRowsPreparingFeedback|Code.gs 011d925f1c338351|setting.diagnose.noDataRowsPreparingFeedback|データ行はありません。送信データを準備すると、現在の設定に合わせて見出しを更新します。|—|データ行はありません。送信データを準備すると、現在の設定に合わせて見出しを更新します。|No data rows. Preparing feedback updates the headers for the current settings.|43462b8|承認|承認|採用|
|setting.diagnose.formConnectionAndFeedbackRequirements|Code.gs d8e55aba4c990c6c|setting.diagnose.formConnectionAndFeedbackRequirements|フォームの接続・返却条件|—|フォームの接続・返却条件|Form connection and feedback requirements|43462b8|承認|承認|採用|
|setting.diagnose.checkResponseTabsTrackingColumns|Code.gs ffa999f9430ae55a|setting.diagnose.checkResponseTabsTrackingColumns|回答タブ・管理列・対応表とアクセス権を確認してください。|—|回答タブ・管理列・対応表とアクセス権を確認してください。|Check response tabs, tracking columns, mappings and access.|43462b8|承認|承認|採用|
|setting.diagnose.row|Code.gs f2e274bbcdefa96f|setting.diagnose.row|{row}行|row|{row}行|Row {row}|5d3c034|承認|承認|採用|
|setting.diagnose.checkStudentsMappingsAndThe|Code.gs 076808433d142207|setting.diagnose.checkStudentsMappingsAndThe|生徒一覧・対応表と対象行を確認してください。|—|生徒一覧・対応表と対象行を確認してください。|Check students, mappings and the affected row.|5d3c034|承認|承認|採用|
|setting.diagnose.invalidSourceResponse|Code.gs da7a461b7ca5f87b|setting.diagnose.invalidSourceResponse|元回答の情報が不正です。|—|元回答の情報が不正です。|Invalid source response.|43462b8|承認|承認|採用|
|setting.diagnose.couldnTVerifyTheSource|Code.gs ad9d885a8cc5bf3b|setting.diagnose.couldnTVerifyTheSource|元回答を確認できません。|—|元回答を確認できません。|Couldn’t verify the source response.|43462b8|承認|承認|採用|
|setting.diagnose.checkTheResponseAndSaved|Code.gs e88a035b9c1cf6e5|setting.diagnose.checkTheResponseAndSaved|採点画面で回答と保存状態を確認してください。|—|採点画面で回答と保存状態を確認してください。|Check the response and saved grades in Grading.|43462b8|承認|承認|採用|
|setting.diagnose.alreadyReturnedOrTheSaved|Code.gs acd154384789255f|setting.diagnose.alreadyReturnedOrTheSaved|返却済み、または保存済みの宛先と元回答が一致しません。|—|返却済み、または保存済みの宛先と元回答が一致しません。|Already posted or the saved recipient no longer matches the source.|5d3c034|承認|承認|採用|
|setting.diagnose.compareTheFeedbackSheetAnd|Code.gs 97ce7a45611e061a|setting.diagnose.compareTheFeedbackSheetAnd|送信シートと投稿を照合してください。|—|送信シートと投稿を照合してください。|Compare the Feedback posts sheet and existing posts.|5d3c034|承認|承認|採用|
|setting.diagnose.theStudentOrClassCannot|Code.gs 480bd1b524a690c3|setting.diagnose.theStudentOrClassCannot|送信先の生徒・クラスを一意に特定できません。|—|送信先の生徒・クラスを一意に特定できません。|The student or class cannot be identified uniquely.|43462b8|承認|承認|採用|
|setting.diagnose.theRecipientDoesnTMatch|Code.gs 45b265600064d97d|setting.diagnose.theRecipientDoesnTMatch|生徒一覧と宛先が一致しません。|—|生徒一覧と宛先が一致しません。|The recipient doesn’t match the roster.|43462b8|承認|承認|採用|
|setting.diagnose.thisStudentIsExcludedFrom|Code.gs 18ad31a915312d3c|setting.diagnose.thisStudentIsExcludedFrom|このクラスの生徒は名簿で除外されています。|—|このクラスの生徒は名簿で除外されています。|This student is excluded from the class roster.|43462b8|承認|承認|採用|
|setting.diagnose.checkTheStudentIDAnd|Code.gs 5b2150cc24109c33|setting.diagnose.checkTheStudentIDAnd|studentIdまたはコースIDを確認してください。|—|studentIdまたはコースIDを確認してください。|Check the student ID and course ID.|43462b8|承認|承認|採用|
|setting.diagnose.theNameOrGeneratedMessage|Code.gs ed5d67ba4611adbe|setting.diagnose.theNameOrGeneratedMessage|名前または生成される本文が空です。|—|名前または生成される本文が空です。|The name or generated message is empty.|43462b8|承認|承認|採用|
|setting.diagnose.checkTheMessagePlaceholdersAnd|Code.gs 3fe3b3c31c50d8fb|setting.diagnose.checkTheMessagePlaceholdersAnd|本文・差し込み項目と生徒名を確認してください。|—|本文・差し込み項目と生徒名を確認してください。|Check the message, placeholders and student name.|43462b8|承認|承認|採用|
|setting.diagnose.checkThePostingResult|Code.gs e79dfd1eb7fe8413|setting.diagnose.checkThePostingResult|投稿結果の確認が必要です。|—|投稿結果の確認が必要です。|Check the posting result.|43462b8|承認|承認|採用|
|setting.diagnose.compareClassroomPostsWithThe|Code.gs 3704e946e54cdae9|setting.diagnose.compareClassroomPostsWithThe|Classroomの投稿と送信先を照合してください。|—|Classroomの投稿と送信先を照合してください。|Compare Classroom posts with the intended recipients.|43462b8|承認|承認|採用|
|setting.diagnose.readyToPost|Code.gs 6abcefb78fe48b67|setting.diagnose.readyToPost|送信待ち|—|送信待ち|Ready to post|43462b8|承認|承認|採用|
|setting.diagnose.multipleFeedbackRowsReferTo|Code.gs bf118ed3c77f442d|setting.diagnose.multipleFeedbackRowsReferTo|同じ元回答の送信行が重複しています。|—|同じ元回答の送信行が重複しています。|Multiple feedback rows refer to the same response.|43462b8|承認|承認|採用|
|setting.diagnose.checkWhetherFeedbackWasPosted|Code.gs 1f2e93f6f1a2a531|setting.diagnose.checkWhetherFeedbackWasPosted|投稿の有無を確認し、重複行を整理してください。|—|投稿の有無を確認し、重複行を整理してください。|Check whether feedback was posted and resolve duplicate rows.|43462b8|承認|承認|採用|
|setting.diagnose.theSavedRecipientIsIncomplete|Code.gs 99de27845aa56ee9|setting.diagnose.theSavedRecipientIsIncomplete|保存済みの宛先が不完全です。|—|保存済みの宛先が不完全です。|The saved recipient is incomplete.|43462b8|承認|承認|採用|
|setting.diagnose.checkCourseAndStudentIDs|Code.gs c650ed3afc6dfdf0|setting.diagnose.checkCourseAndStudentIDs|送信シートのコースIDとstudentIdを確認してください。|—|送信シートのコースIDとstudentIdを確認してください。|Check course and student IDs on the Feedback posts sheet.|5d3c034|承認|承認|採用|
|setting.diagnose.awaitingLegacyMigration|Code.gs 40b2db1605bbfbf5|setting.diagnose.awaitingLegacyMigration|旧評価データの移行待ち|—|旧評価データの移行待ち|Awaiting legacy migration|43462b8|承認|承認|採用|
|setting.diagnose.formResponseSheets|Code.gs 945aa050ba253985|setting.diagnose.formResponseSheets|フォームの対象シート|—|フォームの対象シート|Form response sheets|43462b8|承認|承認|採用|
|setting.diagnose.noSheetsMatchTheConfigured|Code.gs 9b434a10370b669c|setting.diagnose.noSheetsMatchTheConfigured|設定した先頭文字に一致するシートがありません。|—|設定した先頭文字に一致するシートがありません。|No sheets match the configured prefix.|43462b8|承認|承認|採用|
|setting.diagnose.checkTheSheetNamePrefix|Code.gs 83058b808fdef0e5|setting.diagnose.checkTheSheetNamePrefix|対象シート名の先頭文字を確認してください。|—|対象シート名の先頭文字を確認してください。|Check the sheet name prefix.|43462b8|承認|承認|採用|
|setting.diagnose.connectionAndColumns|Code.gs 3a59b2ea7c3005ba|setting.diagnose.connectionAndColumns|の接続と列|—|の接続と列| connection and columns|43462b8|承認|承認|採用|
|setting.diagnose.accessibleWithAllRequiredColumns|Code.gs 13ea49abb183c8a1|setting.diagnose.accessibleWithAllRequiredColumns|参照でき、必要な列が揃っています。|—|参照でき、必要な列が揃っています。|Accessible with all required columns.|43462b8|承認|承認|採用|
|setting.diagnose.couldnTVerifyThePosting|Code.gs 99f15eb149e677bc|setting.diagnose.couldnTVerifyThePosting|送信行を確認できません。|—|送信行を確認できません。|Couldn’t verify the posting record.|5d3c034|承認|承認|採用|
|setting.diagnose.compareWithClassroomPostingHistory|Code.gs 74489ee26be3e814|setting.diagnose.compareWithClassroomPostingHistory|Classroomの投稿履歴と照合してください。|—|Classroomの投稿履歴と照合してください。|Compare with Classroom posting history.|5d3c034|承認|承認|採用|
|setting.diagnose.awaitingPreparation|Code.gs 6865f63fabe417da|setting.diagnose.awaitingPreparation|送信データ準備待ち|—|送信データ準備待ち|Awaiting preparation|43462b8|承認|承認|採用|
|setting.diagnose.formAccess|Code.gs 3a79cb1250415d69|setting.diagnose.formAccess|フォームの接続・読み取り|—|フォームの接続・読み取り|Form access|43462b8|承認|承認|採用|
|setting.diagnose.checkSourceURLAccessAnd|Code.gs f317fa50191ec8ec|setting.diagnose.checkSourceURLAccessAnd|参照元URL・アクセス権・列の設定を確認してください。|—|参照元URL・アクセス権・列の設定を確認してください。|Check source URL, access and column settings.|43462b8|承認|承認|採用|
|setting.diagnose.gradeConversion|Code.gs 287c5d8cac0e913b|setting.diagnose.gradeConversion|評価変換 / |—|評価変換 / |Grade conversion / |43462b8|承認|承認|採用|
|setting.diagnose.unmatchedOriginalValuesWillAppear|Code.gs e39b57da1852c4bb|setting.diagnose.unmatchedOriginalValuesWillAppear|件は変換表にないため、そのまま本文に使います。|—|件は変換表にないため、そのまま本文に使います。| unmatched. Original values will appear in feedback.|43462b8|承認|承認|採用|
|setting.diagnose.keepTheOriginalValuesOr|Code.gs 3faad5c680ca8e28|setting.diagnose.keepTheOriginalValuesOr|元の値を使うか、評価変換表に追加するか確認してください。|—|元の値を使うか、評価変換表に追加するか確認してください。|Keep the original values or add them to the conversion table.|43462b8|承認|承認|採用|
|setting.diagnose.preflightLimit|Code.gs 61bc95c547570ea5|setting.diagnose.preflightLimit|診断範囲の上限|—|診断範囲の上限|Preflight limit|43462b8|承認|承認|採用|
|setting.diagnose.checkedUpToCandidatesAnd|Code.gs d6093efcac3c5320|setting.diagnose.checkedUpToCandidatesAnd|対象候補500件・読取データ行5000行までを確認しました。未確認の行があります。|—|対象候補500件・読取データ行5000行までを確認しました。未確認の行があります。|Checked up to 500 candidates and 5,000 data rows. Some rows are unchecked.|43462b8|承認|承認|採用|
|setting.diagnose.organizeOlderDataAndCheck|Code.gs c9eb819f634d2740|setting.diagnose.organizeOlderDataAndCheck|対象や過去データを整理し、分けて確認してください。|—|対象や過去データを整理し、分けて確認してください。|Organize older data and check smaller batches.|43462b8|承認|承認|採用|
|setting.diagnose.currentCandidates|Code.gs 6715372196b530fe|setting.diagnose.currentCandidates|今回の処理対象|—|今回の処理対象|Current candidates|43462b8|承認|承認|採用|
|setting.diagnose.noOutstandingGradedResponsesOr|Code.gs 33a4071243b8c8ae|setting.diagnose.noOutstandingGradedResponsesOr|確認できる未処理の採点済み回答・送信待ち行がありません。|—|確認できる未処理の採点済み回答・送信待ち行がありません。|No graded responses awaiting preparation or feedback ready to post found.|5d3c034|承認|承認|採用|
|setting.diagnose.checkResponsesTheGradedIndicator|Code.gs 1683b02839f8b5dd|setting.diagnose.checkResponsesTheGradedIndicator|回答・採点済み判定列・処理状態を確認してください。|—|回答・採点済み判定列・処理状態を確認してください。|Check responses, the graded indicator and processing status.|43462b8|承認|承認|採用|
|setting.import.responseSpreadsheetURL|Code.gs da5be59dd95be70c|setting.import.responseSpreadsheetURL|フォーム回答スプレッドシートのURL|—|フォーム回答スプレッドシートのURL|Response spreadsheet URL|5d3c034|承認|承認|採用|
|setting.import.formTemplateURL|Code.gs 5e26ea3556fa95e6|setting.import.formTemplateURL|ひな形フォームのURL|—|ひな形フォームのURL|Form template URL|5d3c034|承認|承認|採用|
|setting.import.reminderRecipients|Code.gs 673071a8c3d27558|setting.import.reminderRecipients|通知先メール|—|通知先メール|Reminder recipients|5d3c034|承認|承認|採用|
|setting.import.replaceManagementSettingsFields|Code.gs d59acff00233e6b9|setting.import.replaceManagementSettingsFields|管理設定を置き換えます。取り込み項目 |—|管理設定を置き換えます。取り込み項目 |Replace management settings. Fields: |43462b8|承認|承認|採用|
|setting.import.messageLength|Code.gs d0e645e7c52c74f5|setting.import.messageLength|件／本文 |—|件／本文 |. Message length: |43462b8|承認|承認|採用|
|setting.import.characters|Code.gs ceaef7f2b0ee45de|setting.import.characters|文字／|—|文字／| characters. |43462b8|承認|承認|採用|
|setting.import.willAlsoBeReplaced|Code.gs e2561b56802b2002|setting.import.willAlsoBeReplaced|も置き換えます。|—|も置き換えます。| will also be replaced.|43462b8|承認|承認|採用|
|setting.import.formURLsAndReminderRecipients|Code.gs 09ea11221efa9257|setting.import.formURLsAndReminderRecipients|フォームのURL・通知先メールは保持します。|—|フォームのURL・通知先メールは保持します。|Form URLs and reminder recipients are kept.|43462b8|承認|承認|採用|
|setting.import.stopAutomationBeforeApplyingImporting|Code.gs 64b12e09ed33b3a0|setting.import.stopAutomationBeforeApplyingImporting|自動実行を停止してから適用してください。適用しても自動実行は開始しません。|—|自動実行を停止してから適用してください。適用しても自動実行は開始しません。|Stop automation before applying. Importing won’t start it.|43462b8|承認|承認|採用|
|setting.import.replaceGradingSettingsTemplate|Code.gs df4f210f16bd5d51|setting.import.replaceGradingSettingsTemplate|採点設定を置き換えます。テンプレート：|—|採点設定を置き換えます。テンプレート：|Replace grading settings. Template: |43462b8|承認|承認|採用|
|setting.import.none|Code.gs b176fd2d768d91c5|setting.import.none|未選択|—|未選択|none|43462b8|承認|承認|採用|
|setting.import.saveGradingEditsFirstReopen|Code.gs a4b6944be7dadd31|setting.import.saveGradingEditsFirstReopen|採点画面の未保存の設定を先に保存してください。適用後は採点画面を開き直し、列設定を確認してください。|—|採点画面の未保存の設定を先に保存してください。適用後は採点画面を開き直し、列設定を確認してください。|Save grading edits first. Reopen Grading after import and check columns.|43462b8|承認|承認|採用|
|setting.import.thisTemplateIsnTAvailable|Code.gs 1b098dd9e783f746|setting.import.thisTemplateIsnTAvailable|選択したテンプレートは読み込み先にありません。テンプレパックも読み込んでください。|—|選択したテンプレートは読み込み先にありません。テンプレパックも読み込んでください。|This template isn’t available here. Import the template pack too.|43462b8|承認|承認|採用|
|setting.import.gradingTemplates|Code.gs 9eaa69c2a7c0a3f0|setting.import.gradingTemplates|採点テンプレート |—|採点テンプレート |Grading templates: |43462b8|承認|承認|採用|
|setting.import.break|Code.gs d4984515f82f3825|setting.import.break|件を|—|件を|. |43462b8|承認|承認|採用|
|setting.import.replaceAllExistingTemplates|Code.gs 5f3b67190b3f00d0|setting.import.replaceAllExistingTemplates|適用し、既存のテンプレートをすべて置き換えます。|—|適用し、既存のテンプレートをすべて置き換えます。|Replace all existing templates.|43462b8|承認|承認|採用|
|setting.import.addTemplatesDuplicateNamesAre|Code.gs e67d5944c5cc10d3|setting.import.addTemplatesDuplicateNamesAre|追加します。同名のテンプレートは追加できません。|—|追加します。同名のテンプレートは追加できません。|Add templates. Duplicate names are not allowed.|43462b8|承認|承認|採用|
|setting.import.saveTemplateEditsBeforeImporting|Code.gs 4050f5fc9bb9ec5f|setting.import.saveTemplateEditsBeforeImporting|テンプレ編集画面の未保存の内容を先に保存してください。適用後はシートから再読込してください。|—|テンプレ編集画面の未保存の内容を先に保存してください。適用後はシートから再読込してください。|Save template edits before importing. Reload from the sheet afterwards.|43462b8|承認|承認|採用|
|setting.timer.couldnTStartThePublication|Code.gs b702de843fe5c13b|setting.timer.couldnTStartThePublication|予約投稿の確認タイマーを起動できません。「タイマーを修復」を実行してください。|—|予約投稿の確認タイマーを起動できません。「タイマーを修復」を実行してください。|Couldn’t start the publication timer. Choose Repair timer.|43462b8|承認|承認|採用|
|setting.timer.theTimerStartsWhenYou|Code.gs babed79f069b2610|setting.timer.theTimerStartsWhenYou|予約投稿または受付終了の実行時に専用タイマーを登録します。|—|予約投稿または受付終了の実行時に専用タイマーを登録します。|The timer starts when you schedule a post or closing time.|43462b8|承認|承認|採用|
|setting.timer.useTheAccountAndSpreadsheet|Code.gs 39c7c58096748196|setting.timer.useTheAccountAndSpreadsheet|受付終了タイマーを設定した管理者・運用で確認してください。|—|受付終了タイマーを設定した管理者・運用で確認してください。|Use the account and spreadsheet that set the closing timer.|43462b8|承認|承認|採用|
|setting.timer.checkingPublicationAndFormTimes|Code.gs c9ba6b2e54e955fe|setting.timer.checkingPublicationAndFormTimes|予約投稿の公開状態と受付開始・終了を約5分間隔で確認します。実行時刻は遅れる場合があります。|—|予約投稿の公開状態と受付開始・終了を約5分間隔で確認します。実行時刻は遅れる場合があります。|Checking publication and form times about every five minutes. Execution may be delayed.|43462b8|承認|承認|採用|
|setting.timer.timerMissingChooseRepairTimer|Code.gs 4ec25d5d07f4629a|setting.timer.timerMissingChooseRepairTimer|予約確認・受付終了タイマーが見つかりません。「タイマーを修復」を実行してください。|—|予約確認・受付終了タイマーが見つかりません。「タイマーを修復」を実行してください。|Timer missing. Choose Repair timer.|43462b8|承認|承認|採用|
|setting.warning.confirmRecipientsAgainUnderSettings|Code.gs f18edbcc70fda036|setting.warning.confirmRecipientsAgainUnderSettings|通知先の再確認が必要です。「自動実行を更新」で反映してください。|—|通知先の再確認が必要です。「自動実行を更新」で反映してください。|Confirm recipients again under Settings → Automation. Choose Update automation.|43462b8|承認|承認|採用|
|setting.warning.reminderTriggerMissingChooseUpdate|Code.gs b541396b5660e011|setting.warning.reminderTriggerMissingChooseUpdate|通知トリガーが見つかりません。「自動実行を更新」で作り直してください。|—|通知トリガーが見つかりません。「自動実行を更新」で作り直してください。|Reminder trigger missing. Choose Update automation.|43462b8|承認|承認|採用|
|setting.warning.reminderHistoryUnavailableRetriesAre|Code.gs 3b93755699f15b48|setting.warning.reminderHistoryUnavailableRetriesAre|通知の送信記録を確認できないため、再送を停止しています。実行履歴と送信済みメールを確認してください。|—|通知の送信記録を確認できないため、再送を停止しています。実行履歴と送信済みメールを確認してください。|Reminder history unavailable. Retries are blocked. Check run history and sent mail.|43462b8|承認|承認|採用|
|setting.warning.reminderDeliveryUncertainNoMore|Code.gs 683884cce8d09cef|setting.warning.reminderDeliveryUncertainNoMore|通知の送信結果不明です。同日中の再送を止めています。|—|通知の送信結果不明です。同日中の再送を止めています。|Reminder delivery uncertain. No more attempts today.|43462b8|承認|承認|採用|
|setting.warning.reminderFailed|Code.gs dee1ab76e3d2d3ad|setting.warning.reminderFailed|通知の実行に失敗しました。|—|通知の実行に失敗しました。|Reminder failed.|43462b8|承認|承認|採用|
|setting.warning.theLastReminderDidnT|Code.gs 6875ab8b210453ec|setting.warning.theLastReminderDidnT|直近の通知が未実行です。|—|直近の通知が未実行です。|The last reminder didn’t run.|43462b8|承認|承認|採用|
|setting.warning.timesAreInJSTTasks|Code.gs ace95b4e9274c566|setting.warning.timesAreInJSTTasks|実行時刻はAsia/Tokyoの指定した時台です。分単位の定刻は保証されません。|—|実行時刻はAsia/Tokyoの指定した時台です。分単位の定刻は保証されません。|Times are in JST. Tasks run within the selected hour.|43462b8|承認|承認|採用|
|setting.warning.otherAccountsTriggersAreHidden|Code.gs e1510b4c1e28a820|setting.warning.otherAccountsTriggersAreHidden|他のアカウントが作成したトリガーは確認できません。管理者を一人に決め、他のアカウントの旧トリガーは各作成者が停止してください。|—|他のアカウントが作成したトリガーは確認できません。管理者を一人に決め、他のアカウントの旧トリガーは各作成者が停止してください。|Other accounts’ triggers are hidden. Assign one owner and have other owners stop their old triggers.|43462b8|承認|承認|採用|
|setting.warning.onlyTheOwnerCanStart|Code.gs 2e975a79225db088|setting.warning.onlyTheOwnerCanStart|別の管理者の自動実行設定です。自動実行を更新・停止はその管理者アカウントで行ってください。|—|別の管理者の自動実行設定です。自動実行を更新・停止はその管理者アカウントで行ってください。|Only the owner can start, update or stop this automation.|43462b8|承認|承認|採用|
|setting.warning.theSavedAndActiveSchedules|Code.gs dc1a197d032d510e|setting.warning.theSavedAndActiveSchedules|保存した時間帯と稼働中の時間帯が異なります。「自動実行を更新」で反映してください。|—|保存した時間帯と稼働中の時間帯が異なります。「自動実行を更新」で反映してください。|The saved and active schedules differ. Choose Update automation.|43462b8|承認|承認|採用|
|setting.warning.inactiveTriggersRemainChooseUpdate|Code.gs f98c21d255a1d779|setting.warning.inactiveTriggersRemainChooseUpdate|無効な管理用トリガーが残っています。実行は抑止されています。自動実行を更新または停止で削除を再試行できます。|—|無効な管理用トリガーが残っています。実行は抑止されています。自動実行を更新または停止で削除を再試行できます。|Inactive triggers remain. Choose Update automation or Stop automation to retry removal.|43462b8|承認|承認|採用|
|setting.warning.triggerMissingChooseUpdateAutomation|Code.gs 17f7e5d36cfe4316|setting.warning.triggerMissingChooseUpdateAutomation|稼働予定のトリガーが見つかりません。「自動実行を更新」で作り直してください。|—|稼働予定のトリガーが見つかりません。「自動実行を更新」で作り直してください。|Trigger missing. Choose Update automation to restore it.|43462b8|承認|承認|採用|
|setting.warning.recentActivityUnavailable|Code.gs 018283845c42c83b|setting.warning.recentActivityUnavailable|最近の実行結果を読み取れませんでした。|—|最近の実行結果を読み取れませんでした。|Recent activity unavailable.|43462b8|承認|承認|採用|
|setting.warning.legacy|Code.gs efccb254152a4474|setting.warning.legacy|旧処理のトリガーが{count}件あります。切り替える場合は旧トリガーの置換を確認してください。|count|旧処理のトリガーが{count}件あります。切り替える場合は旧トリガーの置換を確認してください。|Legacy triggers: {count}. Confirm replacement when switching.|43462b8|承認|承認|採用|
|setting.exportKind1|Code.gs a2a4d79da31b8a62|setting.exportKind1|【成績出力】すべて|—|【成績出力】すべて|Grade export · All|43462b8|承認|承認|採用|
|setting.exportKind2|Code.gs e6c144740fe4df0b|setting.exportKind2|出力設定・授業日・補正ルールを保存します。読み込みでは新しいプリセットを追加します。|—|出力設定・授業日・補正ルールを保存します。読み込みでは新しいプリセットを追加します。|Exports settings, class dates and corrections. Import creates a new preset.|43462b8|承認|承認|採用|
|setting.exportKind3|Code.gs 8e33777d0ef26721|setting.exportKind3|【成績出力】並び順＋対応関係|—|【成績出力】並び順＋対応関係|Grade export · Layout and mapping|43462b8|承認|承認|採用|
|setting.exportKind4|Code.gs f7a699941afd3510|setting.exportKind4|出力列・並び順・クラスと授業の対応を保存します。|—|出力列・並び順・クラスと授業の対応を保存します。|Exports columns, order and class mappings.|43462b8|承認|承認|採用|
|setting.exportKind5|Code.gs ec6a37e05d1ae8dc|setting.exportKind5|【成績出力】補正ルール|—|【成績出力】補正ルール|Grade export · Correction rules|43462b8|承認|承認|採用|
|setting.exportKind6|Code.gs e8334718e49bcae8|setting.exportKind6|基準となる授業日と補正・採否の判断を保存します。競合は確認して統合します。|—|基準となる授業日と補正・採否の判断を保存します。競合は確認して統合します。|Exports class dates, corrections and response decisions. Review conflicts before merging.|43462b8|承認|承認|採用|
|setting.restoreGuide|Code.gs 6a6b19a2b87a6622|setting.restoreGuide|「設定 → 自動実行」で停止し、バックアップと設定を照合してください。docs/setup.md の設定復旧手順を参照してください。|—|「設定 → 自動実行」で停止し、バックアップと設定を照合してください。docs/setup.md の設定復旧手順を参照してください。|Stop automation under Settings → Automation. Compare settings and backup, then follow the recovery steps in docs/setup.md.|43462b8|承認|承認|採用|
|setting.configInvalid|Code.gs 8f90570295d0778c|setting.configInvalid|フォーム接続、列、メッセージと差し込み名を確認してください。|—|フォーム接続、列、メッセージと差し込み名を確認してください。|Check form connections, columns, message and placeholders.|43462b8|承認|承認|採用|
|setting.legacyInvalid|Code.gs 6d333d6eb7004547|setting.legacyInvalid|旧評価データの列が不足または重複しています。|—|旧評価データの列が不足または重複しています。|Legacy grade columns are missing or duplicated.|43462b8|承認|承認|採用|
|setting.unavailable|Code.gs eb085660d15d340c|setting.unavailable|回答の状態を取得できません。|—|回答の状態を取得できません。|Couldn’t load response status.|43462b8|承認|承認|採用|
|setting.sourceUnavailable|Code.gs f517c0f69ac47c7c|setting.sourceUnavailable|回答先の読み取りに失敗しました。|—|回答先の読み取りに失敗しました。|Couldn’t read the response spreadsheet.|43462b8|承認|承認|採用|
|setting.unmappedField|Code.gs 3d91e5943779983b|setting.unmappedField|差し込み「{field}」に対応する項目がありません。|field|差し込み「{field}」に対応する項目がありません。|No field matches the placeholder “{field}”.|43462b8|承認|承認|採用|
|setting.formNotice|Code.gs 09a346091fe67d55|setting.formNotice|各フォームの「設定 → 回答 → メールアドレスを収集する」が「確認済み」になっていることを確認してください。収集方式の自動判定はできません。|—|各フォームの「設定 → 回答 → メールアドレスを収集する」が「確認済み」になっていることを確認してください。収集方式の自動判定はできません。|Check Settings → Responses → Collect email addresses in each form. It must be set to Verified. Turret can’t detect this method.|43462b8|承認|承認|採用|
|setting.staleConfig|Code.gs f91a8a5ae8abca88|setting.staleConfig|画面を開いた後に設定が変更されました。再読込して確認してください。|—|画面を開いた後に設定が変更されました。再読込して確認してください。|Settings changed. Refresh and check again.|43462b8|承認|承認|採用|
|setting.staleRows|Code.gs f4eb33a893eae591|setting.staleRows|確認対象のデータが変更されました。再読込して件数と内容を確認してください。|—|確認対象のデータが変更されました。再読込して件数と内容を確認してください。|The selected data changed. Refresh and check the count and content.|43462b8|承認|承認|採用|
|setting.classesUpdated|Code.gs 65a0857e0856e1f0|setting.classesUpdated|Classes を更新しました。対象クラスごとに「Sync (1)」に 1 を入力してください。|—|Classes を更新しました。対象クラスごとに「Sync (1)」に 1 を入力してください。|Classes updated. Enter 1 under Sync (1) for each class to include.|fb3df19|承認|承認|採用|
|setting.classesSorted|Code.gs cfc4cbf95715256f|setting.classesSorted|クラス一覧を整列しました。|—|クラス一覧を整列しました。|Classes sorted.|43462b8|承認|承認|採用|
|setting.studentsSorted|Code.gs c3a154ebd3af8935|setting.studentsSorted|Students を並べ替えました。転退学者は「Exclude (1)」に 1 を入力すると再取得後も除外します。|—|Students を並べ替えました。転退学者は「Exclude (1)」に 1 を入力すると再取得後も除外します。|Students sorted. Enter 1 under Exclude (1) to keep students excluded after a refresh.|fb3df19|承認|承認|採用|
|setting.prepared|Code.gs e4c6d86e54759266|setting.prepared|送信データの準備が終了しました。まだ投稿していません。送信シートとエラーを確認してください。|—|送信データの準備が終了しました。まだ投稿していません。送信シートとエラーを確認してください。|Preparation complete. Check the Feedback posts sheet and errors. No feedback was posted.|88bf523|承認|承認|採用|
|setting.dataCleared|Code.gs 25abff191d91931c|setting.dataCleared|「{name}」のデータ行をクリアしました。|name|「{name}」のデータ行をクリアしました。|Cleared the data rows in “{name}”.|43462b8|承認|承認|採用|
|setting.mappingUpdated|Code.gs 432e9821385d1fd4|setting.mappingUpdated|対応表を更新しました（{count}件）。既存の割り当てとメモは保持しています。|count|対応表を更新しました（{count}件）。既存の割り当てとメモは保持しています。|Mappings updated: {count}. Existing assignments and notes are kept.|43462b8|承認|承認|採用|
|setting.emptyClasses|Code.gs c10f14abbb412b23|setting.emptyClasses|クラス一覧が空です。既存の生徒一覧は保持しています。|—|クラス一覧が空です。既存の生徒一覧は保持しています。|No classes. Existing students are kept.|43462b8|承認|承認|採用|
|setting.noSync|Code.gs b81e9bf4f279db45|setting.noSync|同期対象クラスがありません。Classes の「Sync (1)」に 1 を入力してください。既存の生徒一覧は保持しています。|—|同期対象クラスがありません。Classes の「Sync (1)」に 1 を入力してください。既存の生徒一覧は保持しています。|No classes selected. In Classes, enter 1 under Sync (1) for each class to include. The existing roster is unchanged.|fb3df19|承認|承認|採用|
|setting.rosterUpdated|Code.gs 8347569c4991cad4|setting.rosterUpdated|生徒一覧を更新しました（対象{included}名、除外{excluded}名）。|excluded, included|生徒一覧を更新しました（対象{included}名、除外{excluded}名）。|Roster updated. Included: {included}. Excluded: {excluded}.|43462b8|承認|承認|採用|
|setting.deliverySummary|Code.gs 3673bfec0b88a2c3|setting.deliverySummary|投稿済み {posted}、エラー {errors}、要確認 {review}、残り {remaining}。管理で記録を確認してください。|errors, posted, remaining, review|投稿済み {posted}、エラー {errors}、要確認 {review}、残り {remaining}。管理で記録を確認してください。|Posted: {posted}. Errors: {errors}. Review: {review}. Remaining: {remaining}. Check the records in Manage.|43462b8|承認|承認|採用|
|setting.repairSummary|Code.gs 351efbd96d6ef3b3|setting.repairSummary|照合結果　修復 {fixed} 件、保留 {review} 件。投稿はしていません。|fixed, review|照合結果　修復 {fixed} 件、保留 {review} 件。投稿はしていません。|Records repaired: {fixed}. On hold: {review}. Nothing posted.|88bf523|承認|承認|採用|
|setting.marked|Code.gs d824749a5284efb7|setting.marked|送信済みに修正しました。再送はしていません。|—|送信済みに修正しました。再送はしていません。|Marked as posted. Nothing was resent.|43462b8|承認|承認|採用|
|setting.postedOne|Code.gs 53205a73b8c97d64|setting.postedOne|対象の1件を再送しました。|—|対象の1件を再送しました。|Resent this post only.|43462b8|承認|承認|採用|
|setting.checkAgain|Code.gs e28b3dd4474795e2|setting.checkAgain|再送結果を確認してください。|—|再送結果を確認してください。|Check Classroom and the posting record before continuing.|43462b8|承認|承認|採用|
|setting.timerFailed|Code.gs 26c58886527bb2ab|setting.timerFailed|タイマーの状態を確認できません。|—|タイマーの状態を確認できません。|Couldn’t check timer status.|43462b8|承認|承認|採用|
|setting.intakeFailed|Code.gs f6c1b23e47cab097|setting.intakeFailed|受付の状態を確認できません。フォームの受付とタイマーを確認してください。|—|受付の状態を確認できません。フォームの受付とタイマーを確認してください。|Check form availability and timer status.|43462b8|承認|承認|採用|
|setting.formMissing|Code.gs cfdd3d326162f0b6|setting.formMissing|作成済みフォームが見つかりません。少し待って再度照合してください。前回の実行が終了し、保存先にもない場合だけ「このフォームだけ再作成」を選んでください。|—|作成済みフォームが見つかりません。少し待って再度照合してください。前回の実行が終了し、保存先にもない場合だけ「このフォームだけ再作成」を選んでください。|Turret couldn’t find the form it created. Wait a moment and check again. If the previous run has ended and there is no form in the destination folder, choose “Recreate this form only.”|88bf523|承認|承認|採用|
|setting.formStopped|Code.gs 25383b26dc25e9d6|setting.formStopped|フォームの処理が途中です。状態を再取得し、対象のフォームと回答タブを確認してください。|—|フォームの処理が途中です。状態を再取得し、対象のフォームと回答タブを確認してください。|Form setup incomplete. Refresh status and check the form and response tab.|43462b8|承認|承認|採用|
|setting.checkHeaders|Code.gs 2a5fc2a28972095c|setting.checkHeaders|列名を取得できない回答先があります。接続、対象タブ、権限を確認してください。|—|列名を取得できない回答先があります。接続、対象タブ、権限を確認してください。|Some column names could not be loaded. Check response connections, tab names and permissions.|43462b8|承認|承認|採用|
|setting.verifyCopy|Code.gs 2539ce52f527b670|setting.verifyCopy|複製先を確認してください。新しい回答、名簿、残ったタブを確認するまで再実行しないでください。|—|複製先を確認してください。新しい回答、名簿、残ったタブを確認するまで再実行しないでください。|Check the copy. Review new responses, rosters and remaining tabs before retrying.|43462b8|承認|承認|採用|
|setting.formName|Code.gs 1a5c5432e5781329|setting.formName|フォーム名|—|フォーム名|Form name|5d3c034|承認|承認|採用|
|setting.materialName|Code.gs 5e96f1ce19197ada|setting.materialName|資料タイトル|—|資料タイトル|Material title|5d3c034|承認|承認|採用|
|setting.materialText|Code.gs 412caf60aebcdbdc|setting.materialText|資料の本文|—|資料の本文|Material text|5d3c034|承認|承認|採用|
|setting.topicLabel|Code.gs 2c3e41debccd9fa7|setting.topicLabel|トピック|—|トピック|Topic|5d3c034|承認|承認|採用|
|setting.shortLabel|Code.gs 7b58b1aaf597a0d2|setting.shortLabel|クラスの表記|—|クラスの表記|Class label|5d3c034|承認|承認|採用|
|setting.domains|Code.gs 6d8fdce8c6e385be|setting.domains|回答許可ドメイン|—|回答許可ドメイン|Allowed domains|5d3c034|承認|承認|採用|
|setting.emails|Code.gs 9c998a36f37612dc|setting.emails|回答許可メール|—|回答許可メール|Allowed email addresses|5d3c034|承認|承認|採用|
|setting.remoteTitle|Code.gs a5857ef14c214b94|setting.remoteTitle|Classroom の資料タイトル|—|Classroom の資料タイトル|Classroom title|5d3c034|承認|承認|採用|
|setting.remoteBody|Code.gs 68e4631f84dfb215|setting.remoteBody|Classroom の資料本文|—|Classroom の資料本文|Classroom text|5d3c034|承認|承認|採用|
|setting.empty|Code.gs 074e987178e5acdf|setting.empty|（空欄）|—|（空欄）|(blank)|5d3c034|承認|承認|採用|
|setting.checkColumns|Code.gs f3f8d4fca40a100a|setting.checkColumns|列の設定と実際の見出しを照合し、重複や不足がないか確認してください。|—|列の設定と実際の見出しを照合し、重複や不足がないか確認してください。|Compare column settings with the actual headers. Check for missing or duplicate columns.|43462b8|承認|承認|採用|
|setting.ownerCheck|Code.gs 27ecb3021ec79aa5|setting.ownerCheck|自動実行を設定したアカウントでトリガーと稼働状況を確認してください。|—|自動実行を設定したアカウントでトリガーと稼働状況を確認してください。|Check triggers and automation status using the account that set up automation.|5d3c034|承認|承認|採用|
|setting.reviewBlocked|Code.gs 57d1ed17d0a1de7c|setting.reviewBlocked|再送せず、管理で宛先、投稿、記録を照合してください。|—|再送せず、管理で宛先、投稿、記録を照合してください。|Don’t resend. Check recipients, posts and records in Manage.|43462b8|承認|承認|採用|
|setting.importFailed|Code.gs f2f467d7cf49d1a5|setting.importFailed|設定ファイルの種類と内容を確認し、状態を更新してください。|—|設定ファイルの種類と内容を確認し、状態を更新してください。|Check the file type and contents, then refresh status.|43462b8|承認|承認|採用|
|setting.checkWindow|Code.gs 115c38b43eed2994|setting.checkWindow|公開予定と受付時間を日本時間で確認してください。|—|公開予定と受付時間を日本時間で確認してください。|Check publication and form availability times in JST.|43462b8|承認|承認|採用|
|setting.opened|Code.gs 267ff6ab2c93a438|setting.opened|「{label}」を開きました。シートを編集後、管理画面で再読込してください。|label|「{label}」を開きました。シートを編集後、管理画面で再読込してください。|Opened “{label}”. Select Refresh status after editing.|43462b8|承認|承認|採用|
|setting.example.studentName|Code.gs 4a8a60d33f49c5e5|setting.example.studentName|生徒の名前|—|生徒の名前|Student name|43462b8|承認|承認|採用|
|setting.example.studentLookup|Code.gs 972a1326519ee29d|setting.example.studentLookup|生徒一覧の名前|—|生徒一覧の名前|Student name from the roster|43462b8|承認|承認|採用|
|setting.example.exampleName|Code.gs a4cf90a2c2cd18a1|setting.example.exampleName|山田 太郎（例）|—|山田 太郎（例）|Alex Sample|43462b8|承認|承認|採用|
|setting.example.className|Code.gs 32ceeece29b10142|setting.example.className|クラス名|—|クラス名|Class name|43462b8|承認|承認|採用|
|setting.example.destination|Code.gs 3512354a425fc2a6|setting.example.destination|送信先のクラス|—|送信先のクラス|Destination class|43462b8|承認|承認|採用|
|setting.example.sampleClass|Code.gs 785f478c4dc95b6b|setting.example.sampleClass|サンプル授業|—|サンプル授業|Sample class|43462b8|承認|承認|採用|
|setting.example.course|Code.gs db763a5440bc285c|setting.example.course|ClassroomのコースID|—|ClassroomのコースID|Classroom course ID|43462b8|承認|承認|採用|
|setting.example.id|Code.gs e413a8e430f4828d|setting.example.id|クラス一覧のコースID|—|クラス一覧のコースID|Course ID from the class list|43462b8|承認|承認|採用|
|setting.example.number|Code.gs ceb66fc2235611da|setting.example.number|送信データの番号|—|送信データの番号|Post number|43462b8|承認|承認|採用|
|setting.example.sourceNumber|Code.gs 83cd4d7066e7c9d3|setting.example.sourceNumber|送信シートのNo|—|送信シートのNo|Feedback row number|43462b8|承認|承認|採用|
|setting.example.missingConversion|Code.gs 468892697abdef5d|setting.example.missingConversion|（変換先未設定）|—|（変換先未設定）|(No conversion)|43462b8|承認|承認|採用|
|setting.example.column|Code.gs 25be88326cff957a|setting.example.column|フォームの「{column}」列|column|フォームの「{column}」列|Form column “{column}”|43462b8|承認|承認|採用|
|setting.example.value|Code.gs a2584ab8ba84b818|setting.example.value|「{column}」の回答例|column|「{column}」の回答例|Sample answer for “{column}”|43462b8|承認|承認|採用|
|setting.formUpdate.added|Code.gs d027a58ff2ed8186|setting.formUpdate.added|追加: |—|追加: |Add: |43462b8|承認|承認|採用|
|setting.formUpdate.changed|Code.gs 374c56b23c56da5e|setting.formUpdate.changed|変更: |—|変更: |Change: |43462b8|承認|承認|採用|
|setting.formUpdate.removed|Code.gs f02520180654f82f|setting.formUpdate.removed|削除: |—|削除: |Remove: |43462b8|承認|承認|採用|
|setting.formUpdate.intro|Code.gs b57656f3e464775e|setting.formUpdate.intro|説明・セクション|—|説明・セクション|Description or section|43462b8|承認|承認|採用|
|setting.formUpdate.description|Code.gs 82fa72aa44b76340|setting.formUpdate.description|フォームの説明文を変更|—|フォームの説明文を変更|Change the form description|43462b8|承認|承認|採用|
|setting.formUpdate.skip|Code.gs d099a5b68c42f827|setting.formUpdate.skip|回答の検証ルール・質問内の画像・選択肢の画像・シャッフル設定は同期対象外です。既存の設定は保持します。追加した質問では必要に応じて各フォームで設定してください。|—|回答の検証ルール・質問内の画像・選択肢の画像・シャッフル設定は同期対象外です。既存の設定は保持します。追加した質問では必要に応じて各フォームで設定してください。|Validation, question images, option images and shuffling are not synced. Existing settings stay in place. Configure new questions in each form as needed.|43462b8|承認|承認|採用|
|setting.formUpdate.doNotEdit|Code.gs 01a54a7405c242a2|setting.formUpdate.doNotEdit|更新中はひな形・配付先フォーム・回答シートを手動編集しないでください。|—|更新中はひな形・配付先フォーム・回答シートを手動編集しないでください。|Don’t edit the template, class forms or response sheets during the update.|43462b8|承認|承認|採用|
|setting.historyMissing|Code.gs 4d0a3dc8b430cea1|setting.historyMissing| エラー記録を確認できませんでした。管理 → メンテナンスで確認してください。|—| エラー記録を確認できませんでした。管理 → メンテナンスで確認してください。| Check error history in Manage → Maintenance.|43462b8|承認|承認|採用|
|setting.runErrors|Code.gs bf0d982db91ff251|setting.runErrors| 新しいエラー記録が{count}件あります。管理 → メンテナンスで確認してください。|count| 新しいエラー記録が{count}件あります。管理 → メンテナンスで確認してください。| New errors: {count}. Check Manage → Maintenance.|43462b8|承認|承認|採用|
|setting.runCounts|Code.gs 323a04f677456889|setting.runCounts|完了 {done}、保留 {held}、残り {left}。|done, held, left|完了 {done}、保留 {held}、残り {left}。|Complete: {done}. On hold: {held}. Remaining: {left}.|5d3c034|承認|承認|採用|
|setting.columnsPurpose|Code.gs 2d9789d6edbe4287|setting.columnsPurpose|ここでは返却するメッセージに使う列を選びます。採点画面で表示・入力する列は「採点画面」で設定します。|—|ここでは返却するメッセージに使う列を選びます。採点画面で表示・入力する列は「採点画面」で設定します。|Choose columns for feedback messages here. Choose which columns to display and edit in Grading.|43462b8|承認|承認|採用|
|setting.savedData|Code.gs 68ed6b760950cfaa|setting.savedData|設定を保存しました。既存データは保持しています。|—|設定を保存しました。既存データは保持しています。|Settings saved. Existing data kept.|5d3c034|承認|承認|採用|
|setting.jsonSaved|Code.gs 05c4502e794d622a|setting.jsonSaved|設定を適用しました。各画面で確認してください。自動実行は開始していません。|—|設定を適用しました。各画面で確認してください。自動実行は開始していません。|Settings applied. Review each screen. Automation hasn’t been started.|5d3c034|承認|承認|採用|
|setting.repairTimer|Code.gs 70fbaa3b1bb7ffc7|setting.repairTimer|タイマーが正常に動いていません。設定したアカウントで「タイマーを修復」を押してください。|—|タイマーが正常に動いていません。設定したアカウントで「タイマーを修復」を押してください。|Timer unavailable. Use the owner account and choose Repair timer.|43462b8|承認|承認|採用|
|setting.intakeConnection|Code.gs 95438980375e0017|setting.intakeConnection|接続失敗。フォームの権限と受付状況を確認してください。|—|接続失敗。フォームの権限と受付状況を確認してください。|Connection failed. Check form access and availability.|43462b8|承認|承認|採用|
|setting.folderCheck|Code.gs 5dbf838642a9f26c|setting.folderCheck|保存先フォルダを確認してください|—|保存先フォルダを確認してください|Check the destination folder.|43462b8|承認|承認|採用|
|setting.waitingForTab|Code.gs c30059f065fe0697|setting.waitingForTab|回答タブの生成待ちです。「準備を続ける」で再確認してください。|—|回答タブの生成待ちです。「準備を続ける」で再確認してください。|Waiting for the response tab. Choose Continue setup to check again.|5d3c034|承認|承認|採用|
|setting.classCount#one|Code.gs 2101a2bb494ae761|setting.classCount|{count}クラス|count|{count}クラス|{count} class|43462b8|承認|承認|採用|
|setting.classCount#other|Code.gs db08312964055ce7|setting.classCount|{count}クラス|count|{count}クラス|{count} classes|43462b8|承認|承認|採用|
|setting.rowCount#one|Code.gs 1d498ef8bde426b4|setting.rowCount|{count} 行|count|{count} 行|{count} row|43462b8|承認|承認|採用|
|setting.rowCount#other|Code.gs 8b59f157e3a48623|setting.rowCount|{count} 行|count|{count} 行|{count} rows|43462b8|承認|承認|採用|
|setting.selectedClasses#one|Code.gs 339a13a12cc0aaf1|setting.selectedClasses|{count}クラスを選択中|count|{count}クラスを選択中|{count} class selected|43462b8|承認|承認|採用|
|setting.selectedClasses#other|Code.gs 507cbde0dd3ccfb8|setting.selectedClasses|{count}クラスを選択中|count|{count}クラスを選択中|{count} classes selected|43462b8|承認|承認|採用|
|setting.truncated|Code.gs 2020bb82e50b05db|setting.truncated|（表示を省略）|—|（表示を省略）|(Preview truncated)|43462b8|承認|承認|採用|
|setting.missingColumn|Code.gs 96c4a979576e5ef6|setting.missingColumn|で不足しています。質問名を選び直すか、追加列なら「新規作成」を選んでください。|—|で不足しています。質問名を選び直すか、追加列なら「新規作成」を選んでください。| missing this column. Choose the question again, or select Create new for an added column.|43462b8|承認|承認|採用|
|setting.migrationRemaining|Code.gs 6fb4cf899ac0a34f|setting.migrationRemaining| · 未移行|—| · 未移行| · Still to migrate: |43462b8|承認|承認|採用|
|setting.postRemaining|Code.gs d85d61b42ce65ea8|setting.postRemaining| · 未送信|—| · 未送信| · Not posted: |43462b8|承認|承認|採用|
|setting.reviewRecord|Code.gs 7912bb11245ad51e|setting.reviewRecord|Classroom で宛先と本文を確認します。投稿がある場合だけ記録を修正します。今は「保留にする」で閉じ、後で「管理 → 投稿を確認」から再開できます。|—|Classroom で宛先と本文を確認します。投稿がある場合だけ記録を修正します。今は「保留にする」で閉じ、後で「管理 → 投稿を確認」から再開できます。|Check the recipient and text in Classroom. Only correct the record if the post exists. Choose Decide later to close. Resume in Manage → Check post.|43462b8|承認|承認|採用|
|setting.addMissing|Code.gs ddc1acd6330a5df0|setting.addMissing|の不足分を追加します。|—|の不足分を追加します。|, only missing columns will be added. |43462b8|承認|承認|採用|
|setting.recheckBeforePosting|Code.gs 540e0ed65b3139c0|setting.recheckBeforePosting|未送信の件数は候補です。投稿直前に照合し、宛先の変更や記録の不整合がある行は送信しません。|—|未送信の件数は候補です。投稿直前に照合し、宛先の変更や記録の不整合がある行は送信しません。|The unposted count is an estimate. Turret checks again before posting and skips changed recipients and conflicting records.|43462b8|承認|承認|採用|
|templates.copy.columnCount|Code.gs 46176f033082492e|templates.copy.columnCount|{line}行目は{count}列です。枠1〜5と出力1〜3の8列で入力してください。|count, line|{line}行目は{count}列です。枠1〜5と出力1〜3の8列で入力してください。|Line {line}: expected 8 columns (slots 1–5 and outputs 1–3), found {count}.|5d3c034|承認|承認|採用|
|templates.copy.moveRuleUp|Code.gs 6a2f7784cf823d13|templates.copy.moveRuleUp|ルール{n}を上へ|n|ルール{n}を上へ|Move rule {n} up|5d3c034|承認|承認|採用|
|templates.copy.moveRuleDown|Code.gs b2fd4f23959a5df5|templates.copy.moveRuleDown|ルール{n}を下へ|n|ルール{n}を下へ|Move rule {n} down|5d3c034|承認|承認|採用|
|templates.copy.useRule|Code.gs 9ac0106353679c6f|templates.copy.useRule|ルール{n}を使用|n|ルール{n}を使用|Use rule {n}|5d3c034|承認|承認|採用|
|templates.copy.showRuleConditions|Code.gs 975cd0f9b8ac22a6|templates.copy.showRuleConditions|ルール{n}の出力{k}の条件を表示|k, n|ルール{n}の出力{k}の条件を表示|Show conditions for Output {k} in rule {n}|5d3c034|承認|承認|採用|
|templates.copy.position|Code.gs 5d33d09f3c86a5da|templates.copy.position|{row}行 {column}|column, row|{row}行 {column}|Row {row}, {column}|5d3c034|承認|承認|採用|
|scoring.copy.lockSlot1|Code.gs 08b422949bda55ef|scoring.copy.lockSlot1|枠1の入力をロック|—|枠1の入力をロック|Lock entry for Slot 1|5d3c034|承認|承認|採用|
|scoring.copy.lockSlot2|Code.gs a9b94d7120c87aab|scoring.copy.lockSlot2|枠2の入力をロック|—|枠2の入力をロック|Lock entry for Slot 2|5d3c034|承認|承認|採用|
|scoring.copy.lockSlot3|Code.gs 182b9965778e5885|scoring.copy.lockSlot3|枠3の入力をロック|—|枠3の入力をロック|Lock entry for Slot 3|5d3c034|承認|承認|採用|
|scoring.copy.lockSlot4|Code.gs 50ee293be226a02b|scoring.copy.lockSlot4|枠4の入力をロック|—|枠4の入力をロック|Lock entry for Slot 4|5d3c034|承認|承認|採用|
|scoring.copy.lockSlot5|Code.gs 0fb49a789ea4d93f|scoring.copy.lockSlot5|枠5の入力をロック|—|枠5の入力をロック|Lock entry for Slot 5|5d3c034|承認|承認|採用|
|setting.export.sessionCount|Code.gs cebc3eb6344daa52|setting.export.sessionCount|授業回数 {count}回|count|授業回数 {count}回|Sessions: {count}|5d3c034|承認|承認|採用|
|setting.export.classHeading|Code.gs 9d5510bc65755860|setting.export.classHeading|クラス|—|クラス|Class|88bf523|承認|承認|採用|
|setting.export.classesHeading|Code.gs 25a4ae0c9a06487c|setting.export.classesHeading|クラス|—|クラス|Classes|5d3c034|承認|承認|採用|
|setting.sync.postCounts|Code.gs d88e0f0b69ca10bf|setting.sync.postCounts|今すぐ投稿 {now}件　予約 {scheduled}件|now, scheduled|今すぐ投稿 {now}件　予約 {scheduled}件|Post now: {now} · Schedule: {scheduled}|5d3c034|承認|承認|採用|
|setting.sync.updateCount#one|Code.gs 1cf5fd6cdbbd76dc|setting.sync.updateCount|既存の投稿・予約も{count}件更新|count|既存の投稿・予約も{count}件更新|Also updating {count} existing post or schedule|5d3c034|承認|承認|採用|
|setting.sync.updateCount#other|Code.gs bc90921d357adef5|setting.sync.updateCount|既存の投稿・予約も{count}件更新|count|既存の投稿・予約も{count}件更新|Also updating {count} existing posts or schedules|5d3c034|承認|承認|採用|
|common.duplicateTemplate|Code.gs 6c8adf73f4d78d5f|common.duplicateTemplate|ファイル内の{index}番目のテンプレートが、登録済みのテンプレートまたはファイル内の別のテンプレートと同名です。何も読み込まれていません。名前を変更してから、もう一度読み込んでください。|index|ファイル内の{index}番目のテンプレートが、登録済みのテンプレートまたはファイル内の別のテンプレートと同名です。何も読み込まれていません。名前を変更してから、もう一度読み込んでください。|Template {index} has a name that already exists in Turret or elsewhere in the file. Nothing was imported. Rename it, then import the file again.|88bf523|承認|承認|採用|
|setting.mountPublicationBoard.undoLastEdit|Code.gs 44705b10e9997d87|setting.mountPublicationBoard.undoLastEdit|適用を取り消す|—|適用を取り消す|Undo last bulk edit|5d3c034|承認|承認|採用|
|common.recovery.ACCESS_PUBLISH|Code.gs b618bbd16f724347|common.recovery.ACCESS_PUBLISH|フォームの公開方式が対応していません。Google フォームでひな形とクラス用フォームの公開設定を確認してください。|—|フォームの公開方式が対応していません。Google フォームでひな形とクラス用フォームの公開設定を確認してください。|This form’s publishing mode isn’t supported. Check its publishing settings in Google Forms.|88bf523|承認|承認|採用|
|common.recovery.ACCESS_REVIEW|Code.gs e6205d36d886561f|common.recovery.ACCESS_REVIEW|回答者の権限を確認できません。フォームの回答を許可する範囲と実際の共有先を照合してください。|—|回答者の権限を確認できません。フォームの回答を許可する範囲と実際の共有先を照合してください。|Turret couldn’t verify who can respond. Compare the intended audience with the response permissions in Google Forms.|88bf523|承認|承認|採用|
|common.recovery.ACCESS_ROSTER|Code.gs 2ccf9762d8d7c022|common.recovery.ACCESS_ROSTER|生徒全員の権限を確認できません。名簿と回答許可の範囲を照合してください。|—|生徒全員の権限を確認できません。名簿と回答許可の範囲を照合してください。|Some students may lack access. Compare the roster with the allowed audience.|5d3c034|承認|承認|採用|
|common.recovery.ACTION_CONFIRM|Code.gs 3e0fcb0a66293ebc|common.recovery.ACTION_CONFIRM|操作が未確認です。対象と内容を確認して承認してください。|—|操作が未確認です。対象と内容を確認して承認してください。|Confirmation pending. Check the target and confirm the action.|5d3c034|承認|承認|採用|
|common.recovery.ACTION_SELECT|Code.gs 7bd6c861092d7147|common.recovery.ACTION_SELECT|操作が無効です。状態を更新し、利用できる操作を選んでください。|—|操作が無効です。状態を更新し、利用できる操作を選んでください。|Action unavailable. Refresh and select an available action.|5d3c034|承認|承認|採用|
|common.recovery.MIGRATION_ACTIVE|Code.gs 767a0a69a0eb6b42|common.recovery.MIGRATION_ACTIVE|ブックの移行が途中です。「管理」で移行状況を診断し、再開または復元してください。|—|ブックの移行が途中です。「管理」で移行状況を診断し、再開または復元してください。|Spreadsheet migration is incomplete. In Manage, check the migration and resume or restore the spreadsheet.|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_RELOAD|Code.gs bf3ed42488d34a4e|common.recovery.MIGRATION_RELOAD|移行前の画面です。下書きを控えて再読込し、採点列を確認してください。|—|移行前の画面です。下書きを控えて再読込し、採点列を確認してください。|This page predates migration. Keep a copy of your draft, reload, and check the grade columns.|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_CHANGED|Code.gs 5bb28ad6b287a561|common.recovery.MIGRATION_CHANGED|ブック、設定、退避内容を照合できません。元のブックと退避先を確認してから、再度診断してください。|—|ブック、設定、退避内容を照合できません。元のブックと退避先を確認してから、再度診断してください。|The spreadsheet, settings or backup could not be verified. Check the original and backup before running the migration check again.|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_STOP|Code.gs 8904f95834d8bccc|common.recovery.MIGRATION_STOP|自動実行と予約処理を停止してください。各管理者のApps Scriptでトリガーを確認し、残っているものを削除してから移行してください。|—|自動実行と予約処理を停止してください。各管理者のApps Scriptでトリガーを確認し、残っているものを削除してから移行してください。|Stop automation and scheduled tasks. Check the Apps Script triggers for every account that manages Turret and remove any that remain before migration.|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_PROTECTED|Code.gs 708d4f594803df82|common.recovery.MIGRATION_PROTECTED|保護されたシートまたは範囲があります。ブックの所有者と保護設定を確認してください。|—|保護されたシートまたは範囲があります。ブックの所有者と保護設定を確認してください。|A sheet or range is protected. Check the protection settings with the spreadsheet owner.|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_LAYOUT|Code.gs 5062ac8aebe0d8f0|common.recovery.MIGRATION_LAYOUT|シート名の重複、言語の混在、見出しの違いを確認してください。回答シートの接続は維持してください。|—|シート名の重複、言語の混在、見出しの違いを確認してください。回答シートの接続は維持してください。|Check for duplicate sheet names, mixed languages and unexpected headers. Keep response sheets connected.|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_SOURCE|Code.gs 1b681384284dddf9|common.recovery.MIGRATION_SOURCE|回答の参照先、クラスの対応、宛先を確認してください。自動移行できるのはこのブック内の回答だけです。|—|回答の参照先、クラスの対応、宛先を確認してください。自動移行できるのはこのブック内の回答だけです。|Check the response links, class mapping and recipients. Automatic migration only supports responses in this spreadsheet.|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_PENDING|Code.gs 4dc86ac69d274e98|common.recovery.MIGRATION_PENDING|旧版で更新途中の処理、予約、採点、投稿結果を確認してください。準備済みで未送信の返却は、旧版で送信または整理してください。宛名・本文・投稿結果を照合できない場合は保留し、再送しないでください。|—|旧版で更新途中の処理、予約、採点、投稿結果を確認してください。準備済みで未送信の返却は、旧版で送信または整理してください。宛名・本文・投稿結果を照合できない場合は保留し、再送しないでください。|Check unfinished updates, schedules, grading and unconfirmed posts in the old version. Send or clear prepared but unsent feedback in the old version. If you cannot verify the greeting, message or posting result, keep the post on hold. Do not resend it.|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_STATUS|Code.gs 3923da9736a7b987|common.recovery.MIGRATION_STATUS|判定できない状態があります。旧版で回答、評価、投稿の記録を確認してください。|—|判定できない状態があります。旧版で回答、評価、投稿の記録を確認してください。|A status is unknown. Check the response, grade and posting records in the old version.|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_FORMULA|Code.gs ac0381d7c336fc1b|common.recovery.MIGRATION_FORMULA|改名予定のシートを参照する数式や間接参照を確認してください。独自の数式は変更しません。|—|改名予定のシートを参照する数式や間接参照を確認してください。独自の数式は変更しません。|Check formulas that reference sheets to be renamed, including indirect references. Turret will leave custom formulas intact.|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_BACKUP|Code.gs 61c2bd1b6fab07ee|common.recovery.MIGRATION_BACKUP|退避結果を確認できません。マイドライブのブック複製と設定ファイルを確認してください。|—|退避結果を確認できません。マイドライブのブック複製と設定ファイルを確認してください。|Could not verify the backup. Check the spreadsheet copy and settings file in My Drive.|fb3df19|承認|承認|採用|
|common.recovery.APP_BUSY|Code.gs 219eedea9b0b8ccf|common.recovery.APP_BUSY|別の処理が実行中です。終了を待ち、最新状態を確認してください。|—|別の処理が実行中です。終了を待ち、最新状態を確認してください。|Another operation is running. Wait, then check the latest status.|5d3c034|承認|承認|採用|
|common.recovery.APP_FILES|Code.gs c58bd19b236de591|common.recovery.APP_FILES|画面の一部が見つかりません。Apps Script で Scoring.html と Setting.html を同じ版に更新してください。|—|画面の一部が見つかりません。Apps Script で Scoring.html と Setting.html を同じ版に更新してください。|Some parts of the page are missing. In Apps Script, update Scoring.html and Setting.html to the same release.|88bf523|承認|承認|採用|
|common.recovery.AUTOMATION_READ|Code.gs dee3f6f60670b2e8|common.recovery.AUTOMATION_READ|自動実行の保存情報が読めません。自動実行の担当アカウントと既存のトリガーを確認してください。|—|自動実行の保存情報が読めません。自動実行の担当アカウントと既存のトリガーを確認してください。|Turret couldn’t read the automation settings. Check the account that manages automation and its existing triggers.|88bf523|承認|承認|採用|
|common.recovery.AUTOMATION_READY|Code.gs 0399b9f029ce9e46|common.recovery.AUTOMATION_READY|開始条件が未完了です。設定の進捗と送信前の診断を確認してください。|—|開始条件が未完了です。設定の進捗と送信前の診断を確認してください。|Automation is not ready. Check setup progress and preflight results.|5d3c034|承認|承認|採用|
|common.recovery.AUTOMATION_SAVE|Code.gs d45bf984b6c9ef55|common.recovery.AUTOMATION_SAVE|自動実行の保存結果を確認できません。「状態を更新」で設定内容と稼働状況を確認してください。|—|自動実行の保存結果を確認できません。「状態を更新」で設定内容と稼働状況を確認してください。|Turret couldn’t confirm that automation settings were saved. Select Refresh status to check the settings and whether automation is running.|88bf523|承認|承認|採用|
|common.recovery.COPY_SAVE|Code.gs 96570b564fe6039e|common.recovery.COPY_SAVE|複製先の初期化後、完了記録の保存を確認できません。再複製せず、複製先と記録を確認してください。|—|複製先の初期化後、完了記録の保存を確認できません。再複製せず、複製先と記録を確認してください。|The copy was initialized, but its completion record is unconfirmed. Do not copy again. Check the copy and its record.|88bf523|承認|承認|採用|
|common.recovery.BOOK_COPY|Code.gs 0f7e385807290f75|common.recovery.BOOK_COPY|複製先を確認できません。元のブックを変更せず、再実行する前にDriveで複製先のID、名簿、新回答と残ったタブを確認してください。|—|複製先を確認できません。元のブックを変更せず、再実行する前にDriveで複製先のID、名簿、新回答と残ったタブを確認してください。|Before copying again, check the copy in Drive. Verify its ID, roster, new responses and remaining tabs. Leave the original unchanged.|5d3c034|承認|承認|採用|
|common.recovery.BOOK_CREATE|Code.gs bf3bea2582f281ee|common.recovery.BOOK_CREATE|作成結果が不明です。重複作成せずDriveで運用ブックを探してください。|—|作成結果が不明です。重複作成せずDriveで運用ブックを探してください。|Creation unverified. Check Drive for the spreadsheet before creating another.|5d3c034|承認|承認|採用|
|common.recovery.BOOK_NAME|Code.gs 016262fd568bf909|common.recovery.BOOK_NAME|運用名が不正です。1〜100文字で入力してください。|—|運用名が不正です。1〜100文字で入力してください。|Invalid spreadsheet name. Use 1–100 characters.|88bf523|承認|承認|採用|
|common.recovery.BOOK_SEPARATE|Code.gs fab711ab9910059e|common.recovery.BOOK_SEPARATE|別のApps Scriptプロジェクトに英語版の5ファイルと、必要に応じて言語パック1ファイルを配置し、設定JSONを再利用してください。|—|別のApps Scriptプロジェクトに英語版の5ファイルと、必要に応じて言語パック1ファイルを配置し、設定JSONを再利用してください。|Use a separate Apps Script project. Add the five English files and, if needed, one language pack. Import your settings JSON there.|fb3df19|承認|承認|採用|
|common.recovery.CLEAR_CHECK|Code.gs 40818b5c8b98e8cd|common.recovery.CLEAR_CHECK|クリアの結果を確認できません。もう一度クリアする前に、対象のシートを確認してください。|—|クリアの結果を確認できません。もう一度クリアする前に、対象のシートを確認してください。|Turret couldn’t confirm what was cleared. Check the sheet before trying to clear it again.|88bf523|承認|承認|採用|
|common.recovery.CLASS_FETCH|Code.gs e104a692966bef7f|common.recovery.CLASS_FETCH|クラス一覧がありません。「設定 → クラスと生徒」で「取得・更新」を押してください。|—|クラス一覧がありません。「設定 → クラスと生徒」で「取得・更新」を押してください。|The list hasn’t been loaded. Select Get or refresh under Settings → Classes and students.|88bf523|承認|承認|採用|
|common.recovery.CLASS_HEADERS|Code.gs c3235ff9103b43d3|common.recovery.CLASS_HEADERS|クラス一覧の構成が違います。元の見出しを確認してください。|—|クラス一覧の構成が違います。元の見出しを確認してください。|Class list structure changed. Check the original headers.|5d3c034|承認|承認|採用|
|common.recovery.CLASS_KEYS|Code.gs 928b86fdc0c59878|common.recovery.CLASS_KEYS|クラスを特定できません。空欄・重複と同名クラスのコースIDを確認してください。|—|クラスを特定できません。空欄・重複と同名クラスのコースIDを確認してください。|Turret can’t identify the class. Check for blanks and duplicates, and use course IDs for classes with the same name.|88bf523|承認|承認|採用|
|common.recovery.CLASS_RESPONSE|Code.gs cfb1f1c8f4e0d547|common.recovery.CLASS_RESPONSE|クラス取得結果が不正です。既存一覧を残し、Classroomのクラス名とIDを確認してください。|—|クラス取得結果が不正です。既存一覧を残し、Classroomのクラス名とIDを確認してください。|Invalid class list. Keep existing records and check class names and IDs in Classroom.|5d3c034|承認|承認|採用|
|common.recovery.CLASS_SELECT|Code.gs 5160264e3d1e5bf2|common.recovery.CLASS_SELECT|同期対象のクラスが未選択です。Classes の「Sync (1)」に、対象クラスごとに 1 を入力してください。|—|同期対象のクラスが未選択です。Classes の「Sync (1)」に、対象クラスごとに 1 を入力してください。|No class selected. In the Classes sheet, enter 1 in the Sync (1) column for each class to use.|fb3df19|承認|承認|採用|
|common.recovery.CLOSE_VERIFY|Code.gs 5b3215c6263c6067|common.recovery.CLOSE_VERIFY|受付停止に失敗しました。フォームで受付中か確認し、必要なら手動で停止してください。|—|受付停止に失敗しました。フォームで受付中か確認し、必要なら手動で停止してください。|Closing failed. Check the form and stop accepting responses manually if needed.|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_CHOICES|Code.gs c75b5836c005c289|common.recovery.COLUMN_CHOICES|選択肢が不正です。文字列で30個以内、各150文字以内にしてください。|—|選択肢が不正です。文字列で30個以内、各150文字以内にしてください。|Invalid choices. Use up to 30 text options of 150 characters each.|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_EXTRA|Code.gs bd5165b4c8657175|common.recovery.COLUMN_EXTRA|追加列が不正です。50列以内、列名は1〜150文字にしてください。|—|追加列が不正です。50列以内、列名は1〜150文字にしてください。|Invalid extra columns. Use up to 50 columns with names of 1–150 characters.|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_MANUAL|Code.gs c9a73210b0d399a6|common.recovery.COLUMN_MANUAL|Turretで作成した回答タブがありません。手動で接続した場合は、回答シートに列を追加してください。|—|Turretで作成した回答タブがありません。手動で接続した場合は、回答シートに列を追加してください。|No response tabs created by Turret were found. For sheets you linked manually, add columns in the spreadsheet.|88bf523|承認|承認|採用|
|common.recovery.COLUMN_NAME|Code.gs 424b3839a8d5841e|common.recovery.COLUMN_NAME|見出しが無効か重複しています。質問名と既存列の空欄・重複を確認してください。|—|見出しが無効か重複しています。質問名と既存列の空欄・重複を確認してください。|Invalid or duplicate header. Check question names and existing headers for gaps or conflicts.|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_REFRESH|Code.gs 646ab96e5aee4221|common.recovery.COLUMN_REFRESH|回答列が変わりました。列名候補を再取得してください。|—|回答列が変わりました。列名候補を再取得してください。|Response columns changed. Reload available headers.|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_REQUIRED|Code.gs db07089f72ec100e|common.recovery.COLUMN_REQUIRED|質問列、メール、名前、送信状態などの必須列を現在の設定と照合してください。|—|質問列、メール、名前、送信状態などの必須列を現在の設定と照合してください。|Check the question, email, name and status columns against the current settings.|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_RESERVED|Code.gs b2c1abbf7596d2c0|common.recovery.COLUMN_RESERVED|予約列は使えません。システム列以外を選び、追加列には質問列も使わないでください。|—|予約列は使えません。システム列以外を選び、追加列には質問列も使わないでください。|Reserved column. Avoid system fields and keep extra columns separate from questions.|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_RESUME|Code.gs 522279b688779aa7|common.recovery.COLUMN_RESUME|列設定の完了が未確認です。列の設定から再開し、反映を確認してください。|—|列設定の完了が未確認です。列の設定から再開し、反映を確認してください。|Column setup incomplete. Resume column setup and verify the result.|5d3c034|承認|承認|採用|
|common.recovery.CONFIG_CHECK|Code.gs 72f05f7348f4d455|common.recovery.CONFIG_CHECK|保存を確認できません。復旧状態と該当設定を再取得し、変更前後を照合してください。|—|保存を確認できません。復旧状態と該当設定を再取得し、変更前後を照合してください。|Save unverified. Reload recovery status and compare the affected settings before retrying.|5d3c034|承認|承認|採用|
|common.recovery.CONFIG_MIGRATION|Code.gs 54fee11171eb7171|common.recovery.CONFIG_MIGRATION|設定移行を確認できません。旧シートを残し、新旧の保存内容を照合してください。|—|設定移行を確認できません。旧シートを残し、新旧の保存内容を照合してください。|Migration is unverified. Keep the old sheet and compare both versions.|5d3c034|承認|承認|採用|
|common.recovery.CONFIG_READ|Code.gs 36e01abba6d25977|common.recovery.CONFIG_READ|保存設定を読めません。旧設定を残し、設定JSONか内部バックアップから復旧してください。|—|保存設定を読めません。旧設定を残し、設定JSONか内部バックアップから復旧してください。|Saved settings are unreadable. Keep the old settings and restore from a settings file or internal backup.|88bf523|承認|承認|採用|
|common.recovery.CONFIG_RESTORE|Code.gs 76ca01e9475e1ff1|common.recovery.CONFIG_RESTORE|設定の復旧が未完了です。自動実行を停止し、バックアップと内部設定を照合してください。|—|設定の復旧が未完了です。自動実行を停止し、バックアップと内部設定を照合してください。|Recovery is incomplete. Stop automation and compare stored settings with the backup.|5d3c034|承認|承認|採用|
|common.recovery.CONFIG_SIZE|Code.gs 12018c339891befd|common.recovery.CONFIG_SIZE|設定が大きすぎます。回答先と「列の設定」の取り込み項目を減らし、UTF-8で8,000バイト以内にしてください。|—|設定が大きすぎます。回答先と「列の設定」の取り込み項目を減らし、UTF-8で8,000バイト以内にしてください。|Settings too large. Reduce response sources or feedback fields to fit within 8,000 UTF-8 bytes.|88bf523|承認|承認|採用|
|common.recovery.CONFIG_STEP|Code.gs 13739d001fce7bf4|common.recovery.CONFIG_STEP|手順と保存項目が合いません。対象の手順を開き直し、該当項目だけを保存してください。|—|手順と保存項目が合いません。対象の手順を開き直し、該当項目だけを保存してください。|Fields do not match this step. Reopen the correct step and save only its fields.|5d3c034|承認|承認|採用|
|common.recovery.CONNECT|Code.gs 426dd62b830ab6a0|common.recovery.CONNECT|運用スプレッドシートが未接続です。既存のスプレッドシートで「操作画面 → 管理画面を開く」を選んでください。まだない場合だけ新規作成してください。|—|運用スプレッドシートが未接続です。既存のスプレッドシートで「操作画面 → 管理画面を開く」を選んでください。まだない場合だけ新規作成してください。|No Turret spreadsheet is connected. In the existing spreadsheet, choose Turret → Open settings. Create a new spreadsheet only if you don’t have one.|88bf523|承認|承認|採用|
|common.recovery.EMAIL_COLLECTION|Code.gs 51213b28a1b5666f|common.recovery.EMAIL_COLLECTION|メール収集が無効です。該当フォームで「確認済み」を手動で選び、設定を確認してください。|—|メール収集が無効です。該当フォームで「確認済み」を手動で選び、設定を確認してください。|Email collection is off. Manually select Verified in the relevant form and check the setting.|5d3c034|承認|承認|採用|
|common.recovery.EXPORT_SIZE|Code.gs 970d061b3abbb7d0|common.recovery.EXPORT_SIZE|一括出力には大きすぎます。個別に出力するか設定を整理してください。|—|一括出力には大きすぎます。個別に出力するか設定を整理してください。|Export too large. Export sections separately or reduce the content.|5d3c034|承認|承認|採用|
|common.recovery.FIELD_FIXED|Code.gs 1db7469a3f64a3ea|common.recovery.FIELD_FIXED|固定列名が変更されています。送信状態（Posting status）と返信本文（Feedback message）の列には元の見出しを使ってください。|—|固定列名が変更されています。送信状態（Posting status）と返信本文（Feedback message）の列には元の見出しを使ってください。|Fixed column names have changed. Keep the original headers for Posting status and Feedback message.|fb3df19|承認|承認|採用|
|common.recovery.FIELD_KEY|Code.gs 13f201a814ea0c37|common.recovery.FIELD_KEY|項目キーが無効です。英字か下線で始まる一意の英数字・下線にし、予約語を避けてください。|—|項目キーが無効です。英字か下線で始まる一意の英数字・下線にし、予約語を避けてください。|Invalid field key. Use a unique, nonreserved key starting with a letter or underscore, followed by letters, digits or underscores.|5d3c034|承認|承認|採用|
|common.recovery.FIELD_REQUIRED|Code.gs 5900ef9aa12cc595|common.recovery.FIELD_REQUIRED|必要な列名、取り込み項目の型とフォーム側ヘッダを確認してください。|—|必要な列名、取り込み項目の型とフォーム側ヘッダを確認してください。|Check the required column names, field types and response headers.|5d3c034|承認|承認|採用|
|common.recovery.FIELD_SCORE|Code.gs 5a323534eec2c1f9|common.recovery.FIELD_SCORE|採点済みを判定する列が未登録です。「列の設定」の「各列のメッセージへの取り込みルール」に追加してください。|—|採点済みを判定する列が未登録です。「列の設定」の「各列のメッセージへの取り込みルール」に追加してください。|The column that marks work as graded is missing. In Set up columns, add it under Fields to include in feedback.|88bf523|承認|承認|採用|
|common.recovery.FOLDER_ACCESS|Code.gs 373df6b628ce5d01|common.recovery.FOLDER_ACCESS|保存先が見つかりません。Driveの配置とフォルダ権限を確認してください。|—|保存先が見つかりません。Driveの配置とフォルダ権限を確認してください。|Folder unavailable. Check its location and access in Drive.|5d3c034|承認|承認|採用|
|common.recovery.FORM_BATCH|Code.gs e4c86e3b989b09eb|common.recovery.FORM_BATCH|対象件数が範囲外です。1〜100件を選択してください。|—|対象件数が範囲外です。1〜100件を選択してください。|Invalid selection size. Select 1–100 items.|5d3c034|承認|承認|採用|
|common.recovery.FORM_CHUNK|Code.gs ddfc4c84bad25aee|common.recovery.FORM_CHUNK|更新は途中です。更新を再開し、完了後に回答受付の状態を確認してください。|—|更新は途中です。更新を再開し、完了後に回答受付の状態を確認してください。|The update is incomplete. Resume it, then check that the form accepts responses as intended.|5d3c034|承認|承認|採用|
|common.recovery.FORM_DEST|Code.gs 2aba1d66931e3796|common.recovery.FORM_DEST|作成先の指定が不正です。フォームとフォルダのURLかIDを確認してください。|—|作成先の指定が不正です。フォームとフォルダのURLかIDを確認してください。|Invalid destination. Check the form and folder URLs or IDs.|5d3c034|承認|承認|採用|
|common.recovery.FORM_EXTERNAL|Code.gs 6e1f4bce504e6e52|common.recovery.FORM_EXTERNAL|フォームが、確認した更新内容と違う状態です。Turret以外で編集していないか、質問と回答列、受付状態を確認してください。|—|フォームが、確認した更新内容と違う状態です。Turret以外で編集していないか、質問と回答列、受付状態を確認してください。|The form doesn’t match the update you reviewed. Check for edits made outside Turret, then check the questions, response columns and whether the form accepts responses.|88bf523|承認|承認|採用|
|common.recovery.FORM_FIELDS|Code.gs 03217e34357165de|common.recovery.FORM_FIELDS|作成・編集の入力が不正です。必須欄と文字数を確認してください。|—|作成・編集の入力が不正です。必須欄と文字数を確認してください。|Invalid form details. Check required fields and length limits.|5d3c034|承認|承認|採用|
|common.recovery.FORM_FIND|Code.gs 4f0c3326c962b86e|common.recovery.FORM_FIND|作成結果を確認できません。再作成せず、Driveでフォームを探し、作成結果を照合してください。|—|作成結果を確認できません。再作成せず、Driveでフォームを探し、作成結果を照合してください。|Turret couldn’t confirm that the form was created. Do not recreate it. Check the form ID in Drive against its creation record.|88bf523|承認|承認|採用|
|common.recovery.FORM_GATE|Code.gs 320ff2842f4dfb27|common.recovery.FORM_GATE|フォームの準備・更新を完了し、投稿結果を確認してから続けてください。|—|フォームの準備・更新を完了し、投稿結果を確認してから続けてください。|Finish form setup and any pending updates, then check the post before continuing.|5d3c034|承認|承認|採用|
|common.recovery.FORM_PATTERN|Code.gs a7c646cdc329e495|common.recovery.FORM_PATTERN|フォーム名にクラスの差し込みを入れてください。|—|フォーム名にクラスの差し込みを入れてください。|Include the class label placeholder in the form name.|5d3c034|承認|承認|採用|
|common.recovery.FORM_PLAN|Code.gs 4c5f94eb18ad3f74|common.recovery.FORM_PLAN|フォームの更新状況を確認できません。ひな形とこのクラスのフォームの質問を見比べ、回答受付の状態も確認してください。|—|フォームの更新状況を確認できません。ひな形とこのクラスのフォームの質問を見比べ、回答受付の状態も確認してください。|Turret can’t verify the update. Compare the questions in the template and the class form. Check whether the form is accepting responses.|88bf523|承認|承認|採用|
|common.recovery.FORM_RECORD|Code.gs f60975df43c35c70|common.recovery.FORM_RECORD|フォームの作成記録を特定できません。最新の作成履歴から対象を選び直してください。|—|フォームの作成記録を特定できません。最新の作成履歴から対象を選び直してください。|Creation record not found. Refresh creation history and reselect the form.|5d3c034|承認|承認|採用|
|common.recovery.FORM_RESUME|Code.gs a76d6ce0b9b4e4ba|common.recovery.FORM_RESUME|フォーム更新が途中です。「更新を再開」で完了してから次に進んでください。|—|フォーム更新が途中です。「更新を再開」で完了してから次に進んでください。|Form update pending. Resume and complete it before proceeding.|5d3c034|承認|承認|採用|
|common.recovery.GRADE_ADJUST|Code.gs 309d67c2d8c46fa7|common.recovery.GRADE_ADJUST|補正の指定が正しくありません。元の回答、クラス、日付と授業回の割り当てを確認してください。|—|補正の指定が正しくありません。元の回答、クラス、日付と授業回の割り当てを確認してください。|Invalid adjustment. Check the original response, class, date and assigned session.|88bf523|承認|承認|採用|
|common.recovery.GRADE_CLASS|Code.gs 507cfa1f0e978641|common.recovery.GRADE_CLASS|クラスか列の指定が正しくありません。対象クラス、生徒の並び順と先頭に置く列を確認してください。|—|クラスか列の指定が正しくありません。対象クラス、生徒の並び順と先頭に置く列を確認してください。|Invalid class or column selection. Check the selected classes, student order and leading columns.|88bf523|承認|承認|採用|
|common.recovery.GRADE_CONFLICT|Code.gs 1fc10a784ff5c0bc|common.recovery.GRADE_CONFLICT|補正ルールが競合しています。採用するルールを選択してください。|—|補正ルールが競合しています。採用するルールを選択してください。|Adjustment rules conflict. Choose which rules to keep.|5d3c034|承認|承認|採用|
|common.recovery.GRADE_DATES|Code.gs 0a1a89a0806091ef|common.recovery.GRADE_DATES|授業日の指定が不正です。日付列・期間・授業回数と各日付を照合してください。|—|授業日の指定が不正です。日付列・期間・授業回数と各日付を照合してください。|Invalid class dates. Check the date column, date range, number of sessions and each class date.|88bf523|承認|承認|採用|
|common.recovery.GRADE_DUP|Code.gs 825ca359245d90a7|common.recovery.GRADE_DUP|重複回答の判断が不正です。採用する回答を選び直してください。|—|重複回答の判断が不正です。採用する回答を選び直してください。|Invalid duplicate decision. Reselect the response to use.|5d3c034|承認|承認|採用|
|common.recovery.GRADE_PRESET|Code.gs ff7bc1e89043e8c0|common.recovery.GRADE_PRESET|プリセット名が不正です。1〜100文字で入力してください。|—|プリセット名が不正です。1〜100文字で入力してください。|Invalid preset name. Use 1–100 characters.|5d3c034|承認|承認|採用|
|common.recovery.GRADE_RESTORE|Code.gs 74bfd93a1b093e4a|common.recovery.GRADE_RESTORE|成績出力の設定が不完全です。出力を止め、システム管理シート（System records）をバックアップと照合してください。復旧後、必要に応じて成績出力設定のJSONを読み込んでください。|—|成績出力の設定が不完全です。出力を止め、システム管理シート（System records）をバックアップと照合してください。復旧後、必要に応じて成績出力設定のJSONを読み込んでください。|Grade export settings are incomplete. Stop exporting and compare the System records sheet with your backup. Once the records are readable, import your grade export settings JSON if needed.|fb3df19|承認|承認|採用|
|common.recovery.GRADE_ROSTER|Code.gs 88ec66e7a5a5aded|common.recovery.GRADE_ROSTER|補正するクラスが生徒一覧にありません。対象クラスを確認し、「生徒を取得・更新」を押してください。|—|補正するクラスが生徒一覧にありません。対象クラスを確認し、「生徒を取得・更新」を押してください。|This class isn’t in the roster. Select Get or refresh students before adjusting its grades.|88bf523|承認|承認|採用|
|common.recovery.GRADE_SPACE|Code.gs c249e98feffb74a8|common.recovery.GRADE_SPACE|保存容量不足です。不要なプリセットをJSONに退避してから削除してください。|—|保存容量不足です。不要なプリセットをJSONに退避してから削除してください。|Storage full. Export unused presets to JSON before deleting them.|5d3c034|承認|承認|採用|
|common.recovery.GRADE_SPLIT|Code.gs edc57ca22a6dd6b0|common.recovery.GRADE_SPLIT|成績設定が大きすぎます。期間別にプリセットを分けてください。|—|成績設定が大きすぎます。期間別にプリセットを分けてください。|Grade settings too large. Split presets by period.|5d3c034|承認|承認|採用|
|common.recovery.GRADE_STALE|Code.gs 30667d31c1dc397e|common.recovery.GRADE_STALE|成績設定が変わりました。入力を控え、最新の記録を再読込して照合してください。|—|成績設定が変わりました。入力を控え、最新の記録を再読込して照合してください。|Grade settings changed. Copy your edits and compare them with reloaded records.|5d3c034|承認|承認|採用|
|common.recovery.GRADE_VERIFY|Code.gs 3c42e3ee919a5404|common.recovery.GRADE_VERIFY|成績設定の保存が未確認です。再読込して保存内容を確認してください。|—|成績設定の保存が未確認です。再読込して保存内容を確認してください。|Grade save unverified. Reload and check what was saved.|5d3c034|承認|承認|採用|
|common.recovery.ICS_EVENT|Code.gs d45f4039f29f7b70|common.recovery.ICS_EVENT|予定情報が不正です。授業名と開始日時を確認し、ICSを書き出し直してください。|—|予定情報が不正です。授業名と開始日時を確認し、ICSを書き出し直してください。|Invalid event. Check the class title and start time, then export the ICS again.|5d3c034|承認|承認|採用|
|common.recovery.ICS_ID|Code.gs b7243bd6705dfccd|common.recovery.ICS_ID|異なる予定が同一IDです。予定IDを一意にして再出力してください。|—|異なる予定が同一IDです。予定IDを一意にして再出力してください。|Different events share an ID. Give each a unique ID and export again.|5d3c034|承認|承認|採用|
|common.recovery.ICS_ZONE|Code.gs 424787e9e96df76a|common.recovery.ICS_ZONE|未対応の時間帯です。日本時間かUTCで書き出してください。|—|未対応の時間帯です。日本時間かUTCで書き出してください。|Unsupported time zone. Export in JST or UTC.|5d3c034|承認|承認|採用|
|common.recovery.IMPORT_FILE|Code.gs d87ae19b0b8b4576|common.recovery.IMPORT_FILE|ファイルの形式が正しくありません。書き出したJSONを選び、種類と内容を確認してください。|—|ファイルの形式が正しくありません。書き出したJSONを選び、種類と内容を確認してください。|Turret couldn’t read the file. Select an exported JSON file and check its type and contents.|88bf523|承認|承認|採用|
|common.recovery.IMPORT_SIZE|Code.gs 79ab71b35baa3a97|common.recovery.IMPORT_SIZE|管理設定は128 KiB以内のJSONファイルを選んでください。|—|管理設定は128 KiB以内のJSONファイルを選んでください。|Choose a settings JSON file no larger than 128 KiB.|88bf523|承認|承認|採用|
|common.recovery.IMPORT_STALE|Code.gs 7e73230cf172b033|common.recovery.IMPORT_STALE|確認後にファイルか設定が変わりました。再読込し、再確認してから適用してください。|—|確認後にファイルか設定が変わりました。再読込し、再確認してから適用してください。|File or settings changed. Reload and review again before applying.|5d3c034|承認|承認|採用|
|common.recovery.IMPORT_STOP|Code.gs c03f4b5d6b5acfa8|common.recovery.IMPORT_STOP|自動実行中です。停止を確認してから設定を適用してください。|—|自動実行中です。停止を確認してから設定を適用してください。|Automation active. Confirm it has stopped before applying settings.|5d3c034|承認|承認|採用|
|common.recovery.IMPORT_TEMPLATE|Code.gs 3aa85ea127bf6f83|common.recovery.IMPORT_TEMPLATE|選択中のテンプレートが含まれていません。対応するテンプレートを含む一括設定を用意してください。|—|選択中のテンプレートが含まれていません。対応するテンプレートを含む一括設定を用意してください。|Selected template missing. Use a bundle containing that template.|5d3c034|承認|承認|採用|
|common.recovery.IMPORT_VERSION|Code.gs 6a2340f158fce24c|common.recovery.IMPORT_VERSION|一括設定の版が合いません。対応するバージョン1の一括ファイルを選んでください。|—|一括設定の版が合いません。対応するバージョン1の一括ファイルを選んでください。|Incompatible bundle. Select a version 1 configuration bundle.|5d3c034|承認|承認|採用|
|common.recovery.LEGACY_EVAL|Code.gs fe59fb36a0a606f9|common.recovery.LEGACY_EVAL|旧評価データの列を移行できません。元の表を控え、必須列の不足、空欄、重複を確認してください。|—|旧評価データの列を移行できません。元の表を控え、必須列の不足、空欄、重複を確認してください。|Columns in the old Grade data sheet can’t be migrated. Back up the sheet and check for missing, blank or duplicate headers.|88bf523|承認|承認|採用|
|common.recovery.LEGACY_SOURCE|Code.gs cb28d0b6c1884a70|common.recovery.LEGACY_SOURCE|旧評価行の元回答が不明です。送信前に行と回答元を照合してください。|—|旧評価行の元回答が不明です。送信前に行と回答元を照合してください。|A legacy row has an invalid source. Match it to the original response before posting feedback.|88bf523|承認|承認|採用|
|common.recovery.MAP_CLASS|Code.gs 9c204395bec9f9b3|common.recovery.MAP_CLASS|対応表と登録フォームのクラスが違います。取込前に両者を照合してください。|—|対応表と登録フォームのクラスが違います。取込前に両者を照合してください。|Mapped and registered classes differ. Verify both before importing.|5d3c034|承認|承認|採用|
|common.recovery.MAP_DUP|Code.gs 8f9c22c29d18b87e|common.recovery.MAP_DUP|同じ回答タブへの割当が重複しています。1タブ1行に整理してください。|—|同じ回答タブへの割当が重複しています。1タブ1行に整理してください。|A response tab is mapped twice. Keep one row per tab.|5d3c034|承認|承認|採用|
|common.recovery.MAP_HEADERS|Code.gs bc88bc605f20ce4a|common.recovery.MAP_HEADERS|対応表の見出しが違います。「設定 → フォームを準備」の「対応表シートへ」で確認してください。|—|対応表の見出しが違います。「設定 → フォームを準備」の「対応表シートへ」で確認してください。|The headers in Response mapping have changed. Go to Settings → Prepare forms and select Open Response mapping to check them.|88bf523|承認|承認|採用|
|common.recovery.MAP_RESTORE|Code.gs cea783a0d958ff7f|common.recovery.MAP_RESTORE|対応表の復旧が未完了です。取り込みと送信を止め、回答タブとクラスの対応を照合してください。|—|対応表の復旧が未完了です。取り込みと送信を止め、回答タブとクラスの対応を照合してください。|Response mapping was not fully restored. Stop preparing and posting feedback until you verify the class for each response tab.|88bf523|承認|承認|採用|
|common.recovery.META_COLUMNS|Code.gs b504f354b01ab0e7|common.recovery.META_COLUMNS|管理列と送信状態列を特定できません。元のデータを退避し、見出しの重複を確認してください。それぞれ別の列が必要です。|—|管理列と送信状態列を特定できません。元のデータを退避し、見出しの重複を確認してください。それぞれ別の列が必要です。|Turret can’t identify the Turret records and Posting status columns. Back up your data and check for duplicate headers. Each needs its own column.|88bf523|承認|承認|採用|
|common.recovery.META_SAVE|Code.gs 9f71816bd6a8fc49|common.recovery.META_SAVE|管理列の保存結果が不明です。下書きを残し、点数・講評と管理列を照合してください。|—|管理列の保存結果が不明です。下書きを残し、点数・講評と管理列を照合してください。|Turret couldn’t confirm that the tracking column (Turret records) was saved. Keep your drafts and check scores, comments and that column.|88bf523|承認|承認|採用|
|common.recovery.VERIFY_EMAIL|Code.gs ca2b0d82b8907236|common.recovery.VERIFY_EMAIL|該当フォームのメールアドレス収集で「確認済み」を手動で選び、確認後にチェックを入れてください。|—|該当フォームのメールアドレス収集で「確認済み」を手動で選び、確認後にチェックを入れてください。|Manually select Verified for email collection in the form, then check the confirmation box.|5d3c034|承認|承認|採用|
|common.recovery.OWNER|Code.gs 81ba49001798ddd7|common.recovery.OWNER|自動実行の所有者と同じアカウントで操作してください。|—|自動実行の所有者と同じアカウントで操作してください。|Use the account that manages automation.|5d3c034|承認|承認|採用|
|common.recovery.SETTINGS_CHECK|Code.gs 28a56c5cffddab04|common.recovery.SETTINGS_CHECK|設定の保存結果を確認できません。「状態を更新」で保存した日時や設定内容と回答受付の状態を確認してください。|—|設定の保存結果を確認できません。「状態を更新」で保存した日時や設定内容と回答受付の状態を確認してください。|Turret couldn’t confirm that the settings were saved. Select Refresh status and check the saved times, other settings and whether the form accepts responses.|88bf523|承認|承認|採用|
|common.recovery.META_DATA|Code.gs f03387470b18126f|common.recovery.META_DATA|管理列の記録を読めません。採点と送信を止め、既存データを退避して管理列の内容を照合してください。|—|管理列の記録を読めません。採点と送信を止め、既存データを退避して管理列の内容を照合してください。|Turret can’t read the Turret records column. Stop grading and posting feedback. Back up the existing data and check the records.|88bf523|承認|承認|採用|
|common.recovery.META_NOTE|Code.gs 05b6b02c3ee49056|common.recovery.META_NOTE|移行情報を確認できません。管理列の見出しセルにあるメモと移行前の情報を照合してください。|—|移行情報を確認できません。管理列の見出しセルにあるメモと移行前の情報を照合してください。|Migration details couldn’t be confirmed. Compare the note on the Turret records header with the original records.|88bf523|承認|承認|採用|
|common.recovery.NAME_COLUMNS|Code.gs fb7e7f9aeac04f8a|common.recovery.NAME_COLUMNS|名前表示の列が不正です。メールと名前に別々の一意な列を指定してください。|—|名前表示の列が不正です。メールと名前に別々の一意な列を指定してください。|Name lookup columns invalid. Assign separate, unique email and name columns.|5d3c034|承認|承認|採用|
|common.recovery.NAME_CONTENT|Code.gs 4ace4f35a65cc75b|common.recovery.NAME_CONTENT|既存の名前・数式があります。必要な名前は名簿へ反映し、数式を退避してください。|—|既存の名前・数式があります。必要な名前は名簿へ反映し、数式を退避してください。|Existing names or formulas found. Update the roster and back up custom formulas first.|5d3c034|承認|承認|採用|
|common.recovery.NAME_FORMULA|Code.gs 5483765dc2e1fec1|common.recovery.NAME_FORMULA|名前の表示を設定できません。名前列の数式とテーブル設定を確認してください。|—|名前の表示を設定できません。名前列の数式とテーブル設定を確認してください。|Name lookup failed. Check formulas and table settings in the name column.|5d3c034|承認|承認|採用|
|common.recovery.NAME_MANAGED|Code.gs 7f2c74fb1bac52d7|common.recovery.NAME_MANAGED|名前の自動表示の対象外です。Turretで作成したフォームの回答タブを選んでください。|—|名前の自動表示の対象外です。Turretで作成したフォームの回答タブを選んでください。|Show names automatically is unavailable for this tab. Select a response tab for a form created by Turret.|88bf523|承認|承認|採用|
|common.recovery.NAME_RESTORE|Code.gs a04e0998eba27cda|common.recovery.NAME_RESTORE|名前列の復旧を確認できません。再実行前に元の名前・数式と比較してください。|—|名前列の復旧を確認できません。再実行前に元の名前・数式と比較してください。|Name recovery unverified. Compare names and formulas with the originals before retrying.|5d3c034|承認|承認|採用|
|common.recovery.NOTIFY_ADDRESS|Code.gs 56159244b91cbad0|common.recovery.NOTIFY_ADDRESS|通知先が不正です。宛先メールを確認してください。|—|通知先が不正です。宛先メールを確認してください。|Invalid notification recipient. Check the email address.|5d3c034|承認|承認|採用|
|common.recovery.NOTIFY_OPT|Code.gs 363ddfae39038915|common.recovery.NOTIFY_OPT|通知の選択が不正です。メール通知を使うか選び直してください。|—|通知の選択が不正です。メール通知を使うか選び直してください。|Invalid notification choice. Reselect whether to use email.|5d3c034|承認|承認|採用|
|common.recovery.OLD_CHOICES|Code.gs ef19946950881b3c|common.recovery.OLD_CHOICES|どの回答を採用したかの旧記録を移せません。旧シートを残し、記録の形式と対応する回答を確認してください。|—|どの回答を採用したかの旧記録を移せません。旧シートを残し、記録の形式と対応する回答を確認してください。|Your earlier choices of which responses to use can’t be migrated. Keep the old sheet and check the records and matching responses.|88bf523|承認|承認|採用|
|common.recovery.OLD_SCORES|Code.gs 30d3fde3e467547d|common.recovery.OLD_SCORES|以前の採点記録を移せません。旧シートを残し、各記録を元の回答と照合してください。|—|以前の採点記録を移せません。旧シートを残し、各記録を元の回答と照合してください。|Earlier grading records can’t be migrated. Keep the old sheet and check each record against its original response.|88bf523|承認|承認|採用|
|common.recovery.OPEN_VERIFY|Code.gs 74ca67267c9c70f3|common.recovery.OPEN_VERIFY|受付開始に失敗しました。フォームの受付状態と開始条件を確認してください。|—|受付開始に失敗しました。フォームの受付状態と開始条件を確認してください。|Opening failed. Check whether the form accepts responses and review its opening conditions.|5d3c034|承認|承認|採用|
|common.recovery.OWNER_SCOPE|Code.gs c44bbd62f16ae3c7|common.recovery.OWNER_SCOPE|別の運用スプレッドシートの記録です。複製元を変更せず、対象のスプレッドシートに戻ってください。|—|別の運用スプレッドシートの記録です。複製元を変更せず、対象のスプレッドシートに戻ってください。|This record belongs to a different spreadsheet. Leave the original untouched and open the correct spreadsheet.|88bf523|承認|承認|採用|
|common.recovery.PAST_CLOSE|Code.gs 4abc2337a06d07c5|common.recovery.PAST_CLOSE|終了期限を過ぎています。受付開始前に終了予約を変更または取消してください。|—|終了期限を過ぎています。受付開始前に終了予約を変更または取消してください。|Closing time passed. Change or cancel it before opening.|5d3c034|承認|承認|採用|
|common.recovery.POST_CANCEL|Code.gs 5821c1941be6b531|common.recovery.POST_CANCEL|公開後は日時を変えられません。予約の取消は個別操作で行ってください。|—|公開後は日時を変えられません。予約の取消は個別操作で行ってください。|Published dates cannot change. Cancel pending schedules individually.|5d3c034|承認|承認|採用|
|common.recovery.POST_CHECK|Code.gs 3059f652a3df9263|common.recovery.POST_CHECK|投稿結果が未確認です。再投稿せず、「状態を更新」でClassroomの投稿・予約と投稿IDを照合してください。自動では再投稿しません。|—|投稿結果が未確認です。再投稿せず、「状態を更新」でClassroomの投稿・予約と投稿IDを照合してください。自動では再投稿しません。|Posting is unconfirmed. Do not post again. Select Refresh status, then check the post or schedule and its ID in Classroom. Turret won’t repost automatically.|88bf523|承認|承認|採用|
|common.recovery.POST_DELETE|Code.gs 96c02326629a34c8|common.recovery.POST_DELETE|投稿が残っています。対象を照合し、削除する場合だけ再実行してください。|—|投稿が残っています。対象を照合し、削除する場合だけ再実行してください。|Post still present. Verify the target before retrying deletion.|5d3c034|承認|承認|採用|
|common.recovery.POST_EDIT|Code.gs ea39bbc4bfc61447|common.recovery.POST_EDIT|変更項目が無効です。投稿設定ではタイトル・本文・トピックから変更項目を選んでください。|—|変更項目が無効です。投稿設定ではタイトル・本文・トピックから変更項目を選んでください。|Invalid changes. For post settings, edit the title, body or topic.|5d3c034|承認|承認|採用|
|common.recovery.POST_GONE|Code.gs bbb9dad5f7278442|common.recovery.POST_GONE|対象の投稿または予約がありません。状態を更新し、対象を選び直してください。|—|対象の投稿または予約がありません。状態を更新し、対象を選び直してください。|Post or schedule missing. Refresh status and select the target again.|5d3c034|承認|承認|採用|
|common.recovery.POST_SAVE|Code.gs 128f0c6996efc671|common.recovery.POST_SAVE|タイトルと本文が未保存です。投稿・予約前に設定を保存してください。|—|タイトルと本文が未保存です。投稿・予約前に設定を保存してください。|Title and body unsaved. Save settings before posting or scheduling.|5d3c034|承認|承認|採用|
|common.recovery.POST_TARGETS|Code.gs 91d220e53957fe5c|common.recovery.POST_TARGETS|対象クラスの件数か重複が不正です。重複を除き、確認は10件、実行は3件以内にしてください。|—|対象クラスの件数か重複が不正です。重複を除き、確認は10件、実行は3件以内にしてください。|Invalid targets. Remove duplicates. Preview up to 10 classes or apply up to 3 at a time.|5d3c034|承認|承認|採用|
|common.recovery.POST_TITLE|Code.gs 23a2814d5b54f9b7|common.recovery.POST_TITLE|クラス名を入れた後のタイトルが正しくありません。クラス表示と投稿タイトルをプレビューで確認してください。|—|クラス名を入れた後のタイトルが正しくありません。クラス表示と投稿タイトルをプレビューで確認してください。|The title is invalid after the class label is added. Preview the class label and post title.|88bf523|承認|承認|採用|
|common.recovery.PREP_WAIT|Code.gs ceff116de5988b1c|common.recovery.PREP_WAIT|回答列の反映待ちです。少し待って「準備を続ける」で確認してください。|—|回答列の反映待ちです。少し待って「準備を続ける」で確認してください。|The response columns aren’t ready yet. Wait a moment, then select Continue setup.|88bf523|承認|承認|採用|
|common.recovery.PREVIEW_STALE|Code.gs ba7a471c9081c66b|common.recovery.PREVIEW_STALE|確認後に内容が変わりました。最新状態を取得して変更内容を再確認してください。|—|確認後に内容が変わりました。最新状態を取得して変更内容を再確認してください。|Details changed. Refresh and review changes again.|5d3c034|承認|承認|採用|
|common.recovery.QUESTION_BRANCH|Code.gs 13585631045f8115|common.recovery.QUESTION_BRANCH|分岐先がありません。フォームで対象セクションを確認してください。|—|分岐先がありません。フォームで対象セクションを確認してください。|Branch destination missing. Check the target section in Forms.|5d3c034|承認|承認|採用|
|common.recovery.QUESTION_IMAGE|Code.gs c34a90861acb9ce8|common.recovery.QUESTION_IMAGE|元画像が変わりました。ひな形の画像を元に戻してから再開してください。|—|元画像が変わりました。ひな形の画像を元に戻してから再開してください。|Image changed. Restore the original template image before resuming.|5d3c034|承認|承認|採用|
|common.recovery.QUESTION_LINK|Code.gs d1cac6bff7b48e09|common.recovery.QUESTION_LINK|質問を一意に対応付けられません。ひな形とクラス用フォームの質問IDと重複を確認してください。|—|質問を一意に対応付けられません。ひな形とクラス用フォームの質問IDと重複を確認してください。|Questions can’t be matched. Check question IDs and duplicates in the template and class form.|88bf523|承認|承認|採用|
|common.recovery.QUESTION_MANUAL|Code.gs c509a70962d88f38|common.recovery.QUESTION_MANUAL|自動更新の対象外です。対象項目や画像を各フォームで編集してください。|—|自動更新の対象外です。対象項目や画像を各フォームで編集してください。|Automatic update unsupported. Edit the affected item or image in each form.|5d3c034|承認|承認|採用|
|common.recovery.QUESTION_TYPE|Code.gs 0a3b2f9ecd927352|common.recovery.QUESTION_TYPE|質問の種類が変わりました。ひな形で別の質問として追加してください。|—|質問の種類が変わりました。ひな形で別の質問として追加してください。|Question type changed. Add it as a new question in the template.|5d3c034|承認|承認|採用|
|common.recovery.QUIZ_MODE|Code.gs e3af41d178064214|common.recovery.QUIZ_MODE|テスト設定を自動更新できません。採点履歴を保護し、各フォームで設定を確認してください。|—|テスト設定を自動更新できません。採点履歴を保護し、各フォームで設定を確認してください。|Quiz settings can’t be updated automatically. Keep the grading history and check the settings in each form.|88bf523|承認|承認|採用|
|common.recovery.RECORD_READ|Code.gs 24b33d6193d1d5d0|common.recovery.RECORD_READ|システム管理シート（System records）の記録を確認できません。既存タブは削除せず、見出し・ID・重複を照合してください。|—|システム管理シート（System records）の記録を確認できません。既存タブは削除せず、見出し・ID・重複を照合してください。|Turret couldn’t verify the System records sheet. Keep the existing tabs and check the headers, record IDs and any duplicates.|fb3df19|承認|承認|採用|
|common.recovery.RECORD_SIZE|Code.gs b30625eddd123739|common.recovery.RECORD_SIZE|記録が大きすぎます。説明文を短くするか、対象を減らしてください。|—|記録が大きすぎます。説明文を短くするか、対象を減らしてください。|The Turret record is too large. Shorten the descriptions or select fewer items.|88bf523|承認|承認|採用|
|common.recovery.REPLY_BODY|Code.gs d712c7c60786665e|common.recovery.REPLY_BODY|メッセージの本文がありません。「設定 → メッセージ」で本文を入力してください。|—|メッセージの本文がありません。「設定 → メッセージ」で本文を入力してください。|No message template. Enter the message text under Settings → Message.|88bf523|承認|承認|採用|
|common.recovery.RESPONDERS|Code.gs 0a945cc3f7dfe31c|common.recovery.RESPONDERS|回答者の指定が不正です。学校ドメインか個別メールを指定してください。|—|回答者の指定が不正です。学校ドメインか個別メールを指定してください。|Invalid audience. Enter a school domain or individual emails.|5d3c034|承認|承認|採用|
|common.recovery.RETURN_HEADER|Code.gs 513ebf01f8ccfd32|common.recovery.RETURN_HEADER|既存の列構成と一致しません。既存データを退避し、送信状態と必須列の見出しを照合するまで返却しないでください。|—|既存の列構成と一致しません。既存データを退避し、送信状態と必須列の見出しを照合するまで返却しないでください。|The existing columns don’t match the settings. Back up the data and check the Posting status column and all required headers before posting feedback.|88bf523|承認|承認|採用|
|common.recovery.RETURN_HISTORY|Code.gs 32167f91f14a9077|common.recovery.RETURN_HISTORY|送信履歴がある列です。削除や改名をやめ、既存の列名を維持してください。|—|送信履歴がある列です。削除や改名をやめ、既存の列名を維持してください。|This column has posting history. Keep its original name and data. Don’t delete it.|88bf523|承認|承認|採用|
|common.recovery.RETURN_MATCH|Code.gs 8360d461385e8620|common.recovery.RETURN_MATCH|元回答との対応が不明です。再送せずクラス・宛先・元回答を照合してください。|—|元回答との対応が不明です。再送せずクラス・宛先・元回答を照合してください。|Source mismatch. Do not resend. Verify the class, recipient and original response.|5d3c034|承認|承認|採用|
|common.recovery.RETURN_REPAIR|Code.gs 92baa6190c3d5214|common.recovery.RETURN_REPAIR|投稿済みの記録を修正できたか確認できません。再送せず、投稿・元の回答・送信シートの行を照合し、記録だけを直してください。|—|投稿済みの記録を修正できたか確認できません。再送せず、投稿・元の回答・送信シートの行を照合し、記録だけを直してください。|Turret couldn’t confirm the correction. Do not resend. Check the post, original response and corresponding row in Feedback posts. Correct only the record.|88bf523|承認|承認|採用|
|common.recovery.RETURN_RESELECT|Code.gs fb6318247cc0df91|common.recovery.RETURN_RESELECT|確認対象が見つからないか変更されました。「管理」で「状態を更新」を押し、最新の送信記録と投稿を確認して選び直してください。|—|確認対象が見つからないか変更されました。「管理」で「状態を更新」を押し、最新の送信記録と投稿を確認して選び直してください。|The selected feedback is missing or has changed. In Manage, select Refresh status. Check the record and the post before selecting again.|88bf523|承認|承認|採用|
|common.recovery.ROSTER_DUP|Code.gs 08a7e151b8cebbaa|common.recovery.ROSTER_DUP|同一生徒・クラスが重複しています。出席番号が同じでも1行に整理してください。|—|同一生徒・クラスが重複しています。出席番号が同じでも1行に整理してください。|A student is listed more than once in the same class. Keep one row, even if the student numbers match.|88bf523|承認|承認|採用|
|common.recovery.ROSTER_EXCLUDE|Code.gs bbba0f3298a4440d|common.recovery.ROSTER_EXCLUDE|Students の「Exclude (1)」は、空欄または 1 にしてください。|—|Students の「Exclude (1)」は、空欄または 1 にしてください。|In Students, leave Exclude (1) blank or enter 1.|fb3df19|承認|承認|採用|
|common.recovery.ROSTER_FETCH|Code.gs 04bcca211375c3b0|common.recovery.ROSTER_FETCH|生徒一覧がありません。対象クラスを確認し、「クラスと生徒」で「生徒を取得・更新」を押してください。|—|生徒一覧がありません。対象クラスを確認し、「クラスと生徒」で「生徒を取得・更新」を押してください。|No roster found. Check the selected classes, then select Get or refresh students.|88bf523|承認|承認|採用|
|common.recovery.ROSTER_HEADERS|Code.gs 64b3ae11a5eaa1cf|common.recovery.ROSTER_HEADERS|名簿の列が不足または不一致です。既存データを退避し、列名と重複を確認してください。|—|名簿の列が不足または不一致です。既存データを退避し、列名と重複を確認してください。|Roster columns do not match. Back up the data and check for missing or duplicate headers.|5d3c034|承認|承認|採用|
|common.recovery.ROSTER_KEY|Code.gs b0056ef1cfb30e95|common.recovery.ROSTER_KEY|宛先を特定できません。生徒一覧でメールとコースIDの空欄を補ってください。|—|宛先を特定できません。生徒一覧でメールとコースIDの空欄を補ってください。|Recipient unknown. Fill in missing emails and course IDs in the roster.|5d3c034|承認|承認|採用|
|common.recovery.ROSTER_RESPONSE|Code.gs 06737950d2e521f4|common.recovery.ROSTER_RESPONSE|取得した生徒一覧に問題があります。現名簿を残し、Classroomの空欄・重複を確認して「生徒を取得・更新」を押してください。|—|取得した生徒一覧に問題があります。現名簿を残し、Classroomの空欄・重複を確認して「生徒を取得・更新」を押してください。|The student list is invalid. Keep the current roster. Check Classroom for blanks and duplicates, then select Get or refresh students.|88bf523|承認|承認|採用|
|common.recovery.ROSTER_RESTORE|Code.gs d5e315074ba23706|common.recovery.ROSTER_RESTORE|名簿の復旧が未完了です。送信を止め、元の名簿と出席番号・除外列を照合してください。|—|名簿の復旧が未完了です。送信を止め、元の名簿と出席番号・除外列を照合してください。|The roster was not fully restored. Do not post feedback. Compare student numbers and exclusions with the original roster.|88bf523|承認|承認|採用|
|common.recovery.RULE_CONFLICT|Code.gs 9faa3cd74974d9ec|common.recovery.RULE_CONFLICT|表が変更されました。入力制限を含め編集内容を控えて再読込してください。|—|表が変更されました。入力制限を含め編集内容を控えて再読込してください。|Table changed. Copy edits including input limits before reloading.|5d3c034|承認|承認|採用|
|common.recovery.RULE_COUNT|Code.gs d43a884b7b322c90|common.recovery.RULE_COUNT|テンプレートは100件、ルールは各500行、合計2,000行までです。|—|テンプレートは100件、ルールは各500行、合計2,000行までです。|Use up to 100 templates, 500 rules per template and 2,000 rules in total.|5d3c034|承認|承認|採用|
|common.recovery.RULE_FLAG|Code.gs f7373ab83e1a13b0|common.recovery.RULE_FLAG|表示と使用の指定は1、0、空欄のどれかにしてください。|—|表示と使用の指定は1、0、空欄のどれかにしてください。|For visibility and enabled flags, enter 1 or 0, or leave the cell blank.|5d3c034|承認|承認|採用|
|common.recovery.RULE_LENGTH|Code.gs edae765ba95b2659|common.recovery.RULE_LENGTH|文字数超過です。条件は100文字、出力は10,000文字以内にしてください。|—|文字数超過です。条件は100文字、出力は10,000文字以内にしてください。|Text too long. Limit conditions to 100 characters and outputs to 10,000.|5d3c034|承認|承認|採用|
|common.recovery.RULE_NAME|Code.gs 4ae2f1c16ed0ec89|common.recovery.RULE_NAME|名前が不正か重複しています。100文字以内の一意の名前を付けてください。|—|名前が不正か重複しています。100文字以内の一意の名前を付けてください。|Template name invalid or duplicated. Use a unique name of up to 100 characters.|5d3c034|承認|承認|採用|
|common.recovery.RULE_PACK|Code.gs f10de390aa2f6e2c|common.recovery.RULE_PACK|パック形式が違います。原本を保管し、5枠の入力制限と3出力の表示設定を含むv2配列を用意してください。|—|パック形式が違います。原本を保管し、5枠の入力制限と3出力の表示設定を含むv2配列を用意してください。|Invalid pack. Keep the original and use a v2 array with five input limits and three output visibility settings.|5d3c034|承認|承認|採用|
|common.recovery.RULE_POLICY|Code.gs ec20f95f43b44404|common.recovery.RULE_POLICY|各テンプレートの5枠の入力制限を確認してください。点数の一覧には重複しない数値を1〜20件指定します。|—|各テンプレートの5枠の入力制限を確認してください。点数の一覧には重複しない数値を1〜20件指定します。|Check the input limits for all five slots. Each score list must contain 1 to 20 distinct numbers.|5d3c034|承認|承認|採用|
|common.recovery.RULE_RENAME|Code.gs 1792ac1586c87930|common.recovery.RULE_RENAME|制限付きテンプレートがありません。表の名前を元に戻し、編集画面で改名・削除してください。|—|制限付きテンプレートがありません。表の名前を元に戻し、編集画面で改名・削除してください。|Template with limits missing. Restore its sheet name and use the editor to rename or delete it.|5d3c034|承認|承認|採用|
|common.recovery.RULE_RESTORE|Code.gs 3886b2081da20f51|common.recovery.RULE_RESTORE|採点テンプレートの保存または復旧が未確認です。自動実行を停止し、処理の終了後に表と入力制限をバックアップと照合してください。|—|採点テンプレートの保存または復旧が未確認です。自動実行を停止し、処理の終了後に表と入力制限をバックアップと照合してください。|Template changes or recovery are unconfirmed. Stop automation. Once the operation finishes, compare the table and input limits with your backup.|5d3c034|承認|承認|採用|
|common.recovery.RULE_ITEM_SIZE|Code.gs e16af94452643142|common.recovery.RULE_ITEM_SIZE|テンプレート名と入力制限を合わせて1件8,000バイト以内にしてください。|—|テンプレート名と入力制限を合わせて1件8,000バイト以内にしてください。|Shorten the template name or simplify its input rules. Each template name and its rules must fit within 8,000 UTF-8 bytes.|5d3c034|承認|承認|採用|
|common.recovery.RULE_SPACE|Code.gs 53b3091bcc682a1a|common.recovery.RULE_SPACE|内部容量不足です。バックアップを取り、設定とテンプレートを合計450,000バイト以内に整理してください。|—|内部容量不足です。バックアップを取り、設定とテンプレートを合計450,000バイト以内に整理してください。|Storage full. Back up templates and settings, then reduce the total to 450,000 bytes.|5d3c034|承認|承認|採用|
|common.recovery.RULE_SYNTAX|Code.gs 2d35473a866be4da|common.recovery.RULE_SYNTAX|条件が不正です。数値か比較式（例 &gt;=2）を確認してください。|—|条件が不正です。数値か比較式（例 &gt;=2）を確認してください。|Invalid condition. Use a number or a comparison such as &gt;=2.|5d3c034|承認|承認|採用|
|common.recovery.RULE_TABLE|Code.gs a243e566029f3d75|common.recovery.RULE_TABLE|表と設定JSONを退避し、旧表を別名で残して13列の表を作り直してください。旧パックはバージョン2の形式にしてください。|—|表と設定JSONを退避し、旧表を別名で残して13列の表を作り直してください。旧パックはバージョン2の形式にしてください。|Back up the template sheet and settings JSON. Rename the old sheet and create a new 13-column table. Use version 2 for template packs.|5d3c034|承認|承認|採用|
|common.recovery.SCALE|Code.gs b31b24f0cd699045|common.recovery.SCALE|評価変換表が未設定か不正です。変換前後を埋め、変換元を一意にしてください。|—|評価変換表が未設定か不正です。変換前後を埋め、変換元を一意にしてください。|Conversion table missing or invalid. Fill in both sides and keep source values unique.|5d3c034|承認|承認|採用|
|common.recovery.SCORE_BACKUP|Code.gs 0f422d01cb16f8d2|common.recovery.SCORE_BACKUP|内部バックアップがないか破損しています。正常な採点設定のJSONを用意してください。|—|内部バックアップがないか破損しています。正常な採点設定のJSONを用意してください。|The internal backup is missing or damaged. Use a valid grading settings JSON file.|88bf523|承認|承認|採用|
|common.recovery.SCORE_COMPARE|Code.gs 1daab1c12432e6f4|common.recovery.SCORE_COMPARE|比較対象が更新されました。回答を再読込し、採用する回答を確認してください。|—|比較対象が更新されました。回答を再読込し、採用する回答を確認してください。|Responses changed. Reload the comparison and review which responses to use.|5d3c034|承認|承認|採用|
|common.recovery.SCORE_DRAFT|Code.gs 82c0565ec4cad647|common.recovery.SCORE_DRAFT|列設定が変わりました。下書きを残し、保存先の列と元の設定を照合してください。|—|列設定が変わりました。下書きを残し、保存先の列と元の設定を照合してください。|Column settings changed. Keep your drafts and compare the target columns with your original settings.|5d3c034|承認|承認|採用|
|common.recovery.SCORE_FILE|Code.gs f632ac628e49ef8e|common.recovery.SCORE_FILE|採点設定ファイルの構成が違います。現在の書き出し例と項目・型・必須キーを照合してください。|—|採点設定ファイルの構成が違います。現在の書き出し例と項目・型・必須キーを照合してください。|Invalid grading settings file. Compare its fields, types and required keys with a current export.|88bf523|承認|承認|採用|
|common.recovery.SCORE_HEADER|Code.gs d6c71530389a0abb|common.recovery.SCORE_HEADER|設定したヘッダがありません。回答タブの見出しと範囲を確認してください。|—|設定したヘッダがありません。回答タブの見出しと範囲を確認してください。|Column not found. Check response headers and column range.|88bf523|承認|承認|採用|
|common.recovery.SCORE_LETTER|Code.gs ffd99d653d40e798|common.recovery.SCORE_LETTER|列記号が不正です。A、AAなどの列記号を指定してください。|—|列記号が不正です。A、AAなどの列記号を指定してください。|Invalid column letter. Use A or AA, for example.|5d3c034|承認|承認|採用|
|common.recovery.SCORE_OVERLAP|Code.gs ada8eaa160fb12dd|common.recovery.SCORE_OVERLAP|採点・講評の列が重複しています。出力と入力を別の列にしてください。|—|採点・講評の列が重複しています。出力と入力を別の列にしてください。|Score or feedback columns overlap. Assign distinct columns.|5d3c034|承認|承認|採用|
|common.recovery.SCORE_POINTS|Code.gs 58a4b8f9004d73bb|common.recovery.SCORE_POINTS|点数が不正です。対象の枠に有効な数値を入れ、選択式なら候補から選んでください。|—|点数が不正です。対象の枠に有効な数値を入れ、選択式なら候補から選んでください。|Invalid score. Enter a valid number or choose an allowed score for this slot.|5d3c034|承認|承認|採用|
|common.recovery.SCORE_PROTECTED|Code.gs 71950a301f9fece7|common.recovery.SCORE_PROTECTED|回答者の識別や送信状態に使う列には採点値を保存できません。別の採点列を選んでください。|—|回答者の識別や送信状態に使う列には採点値を保存できません。別の採点列を選んでください。|Identity and posting status columns are protected. Choose a different grading column.|88bf523|承認|承認|採用|
|common.recovery.SCORE_RESTORE|Code.gs 20debeba274605ea|common.recovery.SCORE_RESTORE|保存済みの採点設定を読み取れません。下書きを控え、「採点設定のエクスポート/インポート」で「インポート前に復元」を使うか、正常な採点設定のJSONを読み込んでください。|—|保存済みの採点設定を読み取れません。下書きを控え、「採点設定のエクスポート/インポート」で「インポート前に復元」を使うか、正常な採点設定のJSONを読み込んでください。|Turret couldn’t read the saved grading settings. Keep a copy of your drafts. Under Export or import grading settings, choose Restore pre-import settings or import a valid grading settings JSON file.|88bf523|承認|承認|採用|
|setting.fields.prepareFirst|Code.gs 71843d3d320d7a08|setting.fields.prepareFirst|先に「シートを準備」で「必要なシートを準備」を押してください。|—|先に「シートを準備」で「必要なシートを準備」を押してください。|Go to Prepare sheets and select Set up sheets.|fb3df19|承認|承認|採用|
|setting.postMaterial|Code.gs 6e53c8cf23f2e8ce|setting.postMaterial|資料を投稿|—|資料を投稿|Post material|88bf523|承認|承認|採用|
|common.recovery.SCORE_SAVE|Code.gs 381c635928ff4975|common.recovery.SCORE_SAVE|採点設定の保存結果を確認できません。下書きを控え、再度保存する前に画面を開き直して設定を確認してください。|—|採点設定の保存結果を確認できません。下書きを控え、再度保存する前に画面を開き直して設定を確認してください。|Turret couldn’t confirm that your grading settings were saved. Keep a copy of your drafts. Reopen the page and check the settings before saving again.|88bf523|承認|承認|採用|
|common.recovery.SCORE_START|Code.gs 3ab9001f2ff4a404|common.recovery.SCORE_START|ヘッダ行と開始行には、1以上の整数を入力してください。|—|ヘッダ行と開始行には、1以上の整数を入力してください。|Enter a whole number of 1 or more for the header row and start row.|88bf523|承認|承認|採用|
|common.recovery.CONFIG_INPUT|Code.gs 0fd3430d96ef9796|common.recovery.CONFIG_INPUT|設定項目の形式が不正です。入力内容を確認し、ファイルを使う場合は書き出したJSONと照合してください。|—|設定項目の形式が不正です。入力内容を確認し、ファイルを使う場合は書き出したJSONと照合してください。|The settings are in the wrong format. Check your entries. If you’re importing a file, compare it with an exported JSON file.|88bf523|承認|承認|採用|
|common.recovery.TRIGGER_REMOVED|Code.gs 10525bf2d4103f96|common.recovery.TRIGGER_REMOVED|旧トリガーは削除済みで、以前の時間帯を復元できません。「状態を更新」で新しい自動実行の設定と稼働状況を確認してください。|—|旧トリガーは削除済みで、以前の時間帯を復元できません。「状態を更新」で新しい自動実行の設定と稼働状況を確認してください。|The old triggers were removed. Their schedules can’t be restored. Select Refresh status to check the new settings and whether automation is running.|88bf523|承認|承認|採用|
|common.recovery.SCORE_ROW|Code.gs a5e0096533e9ee95|common.recovery.SCORE_ROW|採点を保存する行が不正です。下書きを残し、元の回答と対象行を照合してください。|—|採点を保存する行が不正です。下書きを残し、元の回答と対象行を照合してください。|The selected row can’t be graded. Keep your draft and check the row against the original response.|88bf523|承認|承認|採用|
|common.recovery.SCORE_SIZE|Code.gs db8831b4f917b14e|common.recovery.SCORE_SIZE|採点設定が大きすぎます。UTF-8で8,000バイト以内にしてください。|—|採点設定が大きすぎます。UTF-8で8,000バイト以内にしてください。|Grading settings are too large. Reduce them to 8,000 UTF-8 bytes or less.|88bf523|承認|承認|採用|
|common.recovery.SCORE_TARGET|Code.gs 9086762701e902e6|common.recovery.SCORE_TARGET|採点対象が未選択か変更されました。下書きを残し、対象一覧を更新して選び直してください。|—|採点対象が未選択か変更されました。下書きを残し、対象一覧を更新して選び直してください。|The response sheet is not selected or has changed. Keep your drafts, refresh the list and select it again.|88bf523|承認|承認|採用|
|common.recovery.SCORE_TEMPLATE|Code.gs 1232c944c7aad761|common.recovery.SCORE_TEMPLATE|テンプレートが変更または削除されました。選び直して「設定を保存」を押してください。|—|テンプレートが変更または削除されました。選び直して「設定を保存」を押してください。|The template has changed or was deleted. Select a template again and choose Save settings.|88bf523|承認|承認|採用|
|common.recovery.SETTINGS_EXTERNAL|Code.gs a6848e5b6bb715e2|common.recovery.SETTINGS_EXTERNAL|更新中に外部変更がありました。以前の値か確認済みの値に戻して再開してください。|—|更新中に外部変更がありました。以前の値か確認済みの値に戻して再開してください。|External edit detected. Restore the original or confirmed value before resuming.|5d3c034|承認|承認|採用|
|common.recovery.SETTINGS_RESUME|Code.gs 8d31b63f7b30aa21|common.recovery.SETTINGS_RESUME|設定更新が途中です。「設定の更新を再開」で完了してください。|—|設定更新が途中です。「設定の更新を再開」で完了してください。|The settings update is incomplete. Select Resume settings update to finish it.|88bf523|承認|承認|採用|
|common.recovery.SHEET_MISSING|Code.gs 71582cdc89e26428|common.recovery.SHEET_MISSING|対象シートがありません。設定の該当手順でシートを作成してください。|—|対象シートがありません。設定の該当手順でシートを作成してください。|Sheet not found. Complete the corresponding step in Settings first.|5d3c034|承認|承認|採用|
|common.recovery.SORT_CLEAN|Code.gs 26673014ae8a460c|common.recovery.SORT_CLEAN|整列用の一時列が残りました。「設定 → クラスと生徒」で該当する一覧の取得を再実行し、シートの末尾を確認してください。|—|整列用の一時列が残りました。「設定 → クラスと生徒」で該当する一覧の取得を再実行し、シートの末尾を確認してください。|A temporary sorting column remains. In Settings → Classes and students, select Get or refresh for classes or Get or refresh students for the roster. Check the last column.|88bf523|承認|承認|採用|
|common.recovery.SOURCE_CONNECT|Code.gs 58e02c882b103ec4|common.recovery.SOURCE_CONNECT|回答先のURLまたはIDを確認し、回答スプレッドシートを接続してください。|—|回答先のURLまたはIDを確認し、回答スプレッドシートを接続してください。|Check the response spreadsheet URL or ID and connect the correct spreadsheet.|5d3c034|承認|承認|採用|
|common.recovery.SOURCE_PREFIX|Code.gs baeb410feb47c6a7|common.recovery.SOURCE_PREFIX|対象タブを特定できません。接続先とタブ名の接頭辞を確認してください。|—|対象タブを特定できません。接続先とタブ名の接頭辞を確認してください。|No matching tab. Check the spreadsheet and tab name prefix.|5d3c034|承認|承認|採用|
|common.recovery.SUBMIT_CREATE|Code.gs 495db428b560c5c7|common.recovery.SUBMIT_CREATE|回答トリガーの作成が未確認です。Apps Scriptで未登録の残存分だけを確認・削除して再試行してください。|—|回答トリガーの作成が未確認です。Apps Scriptで未登録の残存分だけを確認・削除して再試行してください。|Response trigger unverified. Identify and remove only leftover unregistered triggers in Apps Script before retrying.|5d3c034|承認|承認|採用|
|common.recovery.SUBMIT_SCOPE|Code.gs 3ba7b734590dc714|common.recovery.SUBMIT_SCOPE|別運用の回答トリガーです。運用先を確認し、対象外の登録を変更しないでください。|—|別運用の回答トリガーです。運用先を確認し、対象外の登録を変更しないでください。|This response trigger belongs to another Turret spreadsheet. Open the correct spreadsheet and leave the trigger unchanged.|88bf523|承認|承認|採用|
|common.recovery.TAB_ID|Code.gs bb82c28127542d53|common.recovery.TAB_ID|回答先が見つからないか登録と異なります。フォームの回答先ブックとタブIDを照合してください。|—|回答先が見つからないか登録と異なります。フォームの回答先ブックとタブIDを照合してください。|Response destination missing or changed. Verify the linked spreadsheet and tab ID.|5d3c034|承認|承認|採用|
|common.recovery.TAB_NAME|Code.gs ae86acf1af6e29ed|common.recovery.TAB_NAME|回答タブ名や登録が重複・不一致です。タブ名と作成記録を一対一で照合してください。|—|回答タブ名や登録が重複・不一致です。タブ名と作成記録を一対一で照合してください。|Tab names or records conflict. Match each response tab to one creation record.|5d3c034|承認|承認|採用|
|common.recovery.TEMPLATE_DATE|Code.gs e79f11996ff14d6e|common.recovery.TEMPLATE_DATE|ひな形の設問が変更されました。Google フォームで「授業の日付を入力してください」の設問を確認してください。|—|ひな形の設問が変更されました。Google フォームで「授業の日付を入力してください」の設問を確認してください。|The template questions changed. In Google Forms, check the “Enter the class date” question.|88bf523|承認|承認|採用|
|common.recovery.TEMPLATE_FIND|Code.gs 0258549a72ad6bcb|common.recovery.TEMPLATE_FIND|ひな形の作成結果が不明です。作り直す前にマイドライブでひな形を探し、あれば編集URLを入力してください。|—|ひな形の作成結果が不明です。作り直す前にマイドライブでひな形を探し、あれば編集URLを入力してください。|Creation unconfirmed. Look for the template in My Drive before creating another. If it’s there, enter its edit URL.|88bf523|承認|承認|採用|
|common.recovery.TEMPLATE_INIT|Code.gs 2f2a4627c778ad61|common.recovery.TEMPLATE_INIT|ひな形は作成済みです。同じ画面で初期設定を再試行してください。|—|ひな形は作成済みです。同じ画面で初期設定を再試行してください。|Template created. Retry setup from this screen.|5d3c034|承認|承認|採用|
|common.recovery.TEMPLATE_LINK|Code.gs 312bfee5fda1ee5a|common.recovery.TEMPLATE_LINK|ひな形は作成済みです。履歴に残らなかったため編集URLを入力してください。|—|ひな形は作成済みです。履歴に残らなかったため編集URLを入力してください。|Template created but not recorded. Enter its edit URL.|5d3c034|承認|承認|採用|
|common.recovery.TEMPLATE_MOVE|Code.gs 6e4f5c17692c2746|common.recovery.TEMPLATE_MOVE|ひな形の配置が未確認です。フォルダ権限を確認し、同じ画面で再試行してください。|—|ひな形の配置が未確認です。フォルダ権限を確認し、同じ画面で再試行してください。|Template location unverified. Check folder access and retry from this screen.|5d3c034|承認|承認|採用|
|common.recovery.TEMPLATE_SESSION|Code.gs 6b6f17f37d158c9c|common.recovery.TEMPLATE_SESSION|ひな形の作成情報が無効です。画面を開き直し、履歴を確認してください。|—|ひな形の作成情報が無効です。画面を開き直し、履歴を確認してください。|Template session invalid. Reopen the screen and check creation history.|5d3c034|承認|承認|採用|
|common.recovery.TEMPLATE_URL|Code.gs 8da4b99362619afa|common.recovery.TEMPLATE_URL|ひな形フォームの編集URLが未登録か不正です。「設定 → フォームを準備」で編集用URLを指定してください。|—|ひな形フォームの編集URLが未登録か不正です。「設定 → フォームを準備」で編集用URLを指定してください。|The template link is missing or invalid. Enter its edit URL under Settings → Prepare forms.|88bf523|承認|承認|採用|
|common.recovery.TIMER_CREATE|Code.gs 2aff92baf1f40ab5|common.recovery.TIMER_CREATE|タイマーの作成が未確認です。修復前にApps Scriptで未登録のトリガーを確認してください。|—|タイマーの作成が未確認です。修復前にApps Scriptで未登録のトリガーを確認してください。|Timer creation unverified. Check for unregistered triggers in Apps Script before repair.|5d3c034|承認|承認|採用|
|common.recovery.TIMER_RECORD|Code.gs aeadb7186e382a1d|common.recovery.TIMER_RECORD|受付タイマーの記録を読めません。フォームの受付と登録トリガーを確認してください。|—|受付タイマーの記録を読めません。フォームの受付と登録トリガーを確認してください。|Timer record unreadable. Check form availability and installed triggers.|5d3c034|承認|承認|採用|
|common.recovery.TIMER_SCOPE|Code.gs ddda33692368efc7|common.recovery.TIMER_SCOPE|別運用の受付タイマーです。対象ブックとスクリプトを照合してください。|—|別運用の受付タイマーです。対象ブックとスクリプトを照合してください。|This timer belongs to another Turret spreadsheet. Check the spreadsheet and script.|88bf523|承認|承認|採用|
|common.recovery.TIME_FORMAT|Code.gs ac4f24df9882e51d|common.recovery.TIME_FORMAT|日時の形式が不正です。タイムゾーンを含めて指定してください。|—|日時の形式が不正です。タイムゾーンを含めて指定してください。|Invalid date or time. Include a time zone.|5d3c034|承認|承認|採用|
|common.recovery.TIME_FUTURE|Code.gs 0260d66f62090ca4|common.recovery.TIME_FUTURE|過去の日時です。未来の日時を指定してください。|—|過去の日時です。未来の日時を指定してください。|Time has passed. Choose a future date and time.|5d3c034|承認|承認|採用|
|common.recovery.TIME_HOURS|Code.gs b20fccb87c8b3e59|common.recovery.TIME_HOURS|自動実行の時刻は0〜23の整数で指定してください。|—|自動実行の時刻は0〜23の整数で指定してください。|Use whole hours from 0 through 23 for automation.|5d3c034|承認|承認|採用|
|common.recovery.TIME_ORDER|Code.gs dc32d9544b6dd734|common.recovery.TIME_ORDER|終了が早すぎます。公開予定と受付開始の両方より後にしてください。|—|終了が早すぎます。公開予定と受付開始の両方より後にしてください。|Closing is too early. Set it after publication and opening.|5d3c034|承認|承認|採用|
|common.recovery.TIME_OVERLAP|Code.gs e3113048f718a1e4|common.recovery.TIME_OVERLAP|準備、送信、通知の順に別々の時間帯を選んでください。|—|準備、送信、通知の順に別々の時間帯を選んでください。|Choose separate hours for preparation, posting and reminders, in that order.|5d3c034|承認|承認|採用|
|common.recovery.TOPIC_CONFIRM|Code.gs 93a51c9e2769accf|common.recovery.TOPIC_CONFIRM|トピックの作成が未承認です。不足分を確認して作成を承認してください。|—|トピックの作成が未承認です。不足分を確認して作成を承認してください。|Topic creation pending. Review missing topics and confirm creation.|5d3c034|承認|承認|採用|
|common.recovery.TOPIC_DUP|Code.gs 130c296df152bc9e|common.recovery.TOPIC_DUP|トピックが重複しています。Classroomで名前とIDを一意にしてください。|—|トピックが重複しています。Classroomで名前とIDを一意にしてください。|Duplicate topics. Check names and IDs in Classroom and resolve duplicates.|5d3c034|承認|承認|採用|
|common.recovery.TOPIC_FIND|Code.gs c79e4ee09a7f019f|common.recovery.TOPIC_FIND|トピックの作成結果が不明です。再作成せず、Classroomで同名のトピックを確認して「設定の更新を再開」を選んでください。|—|トピックの作成結果が不明です。再作成せず、Classroomで同名のトピックを確認して「設定の更新を再開」を選んでください。|Topic creation is unconfirmed. Do not create it again. Check Classroom for the topic, then select Resume settings update.|88bf523|承認|承認|採用|
|common.recovery.TOPIC_NAME|Code.gs edcfcd98ea6028a2|common.recovery.TOPIC_NAME|トピック一覧を更新し、対象を選び直してください。新しい名前は100文字以内です。|—|トピック一覧を更新し、対象を選び直してください。新しい名前は100文字以内です。|Reload topics and check your selection. Use up to 100 characters for a new name.|5d3c034|承認|承認|採用|
|common.recovery.TRIGGER_CONSENT|Code.gs 609a50a0114ee2ba|common.recovery.TRIGGER_CONSENT|旧トリガーの置換が未確認です。対象を確認し、切替を承認してください。|—|旧トリガーの置換が未確認です。対象を確認し、切替を承認してください。|Replacement not confirmed. Review the old triggers and confirm the switch.|5d3c034|承認|承認|採用|
|common.recovery.TRIGGER_PARTIAL|Code.gs 4315568110728835|common.recovery.TRIGGER_PARTIAL|以前のトリガーをすべて停止できず、新しい自動実行は開始していません。削除済みの時間帯は元に戻りません。残ったトリガーを確認してから切り替えてください。|—|以前のトリガーをすべて停止できず、新しい自動実行は開始していません。削除済みの時間帯は元に戻りません。残ったトリガーを確認してから切り替えてください。|Some old triggers could not be removed. The new automation hasn’t started. Deleted schedules can’t be restored. Check the remaining triggers before switching.|88bf523|承認|承認|採用|
|common.recovery.TRIGGER_START|Code.gs 803d3dbc1134dc94|common.recovery.TRIGGER_START|新しい自動実行は無効です。状態を更新し、残存トリガーを確認してください。|—|新しい自動実行は無効です。状態を更新し、残存トリガーを確認してください。|New automation is inactive. Refresh and check remaining triggers.|5d3c034|承認|承認|採用|
|common.recovery.UPDATE_GATE|Code.gs d711eadb00949ad7|common.recovery.UPDATE_GATE|更新が途中です。対象のフォーム・列・設定の更新を再開し完了してください。|—|更新が途中です。対象のフォーム・列・設定の更新を再開し完了してください。|Pending update. Resume and finish the affected form, columns or settings.|5d3c034|承認|承認|採用|
|setting.warning.legacyStop|Code.gs 9c26645c47e4d661|setting.warning.legacyStop|旧トリガーを一部停止できませんでした。旧処理が動く可能性があります。残った旧トリガーを停止してください。|—|旧トリガーを一部停止できませんでした。旧処理が動く可能性があります。残った旧トリガーを停止してください。|Some legacy triggers may still run. Check Apps Script and stop the remaining legacy triggers.|5d3c034|承認|承認|採用|
|setting.unknownHistory|Code.gs 820446596a0c49da|setting.unknownHistory|過去の復旧操作|—|過去の復旧操作|Previous recovery action|5d3c034|承認|承認|採用|
|setting.placeholderConfig|Code.gs a873f5b6395ed98c|setting.placeholderConfig|設定を読み取れません。表示中の仮の値は保存済みの設定ではありません。|—|設定を読み取れません。表示中の仮の値は保存済みの設定ではありません。|Settings unavailable. These placeholders do not show your saved settings.|5d3c034|承認|承認|採用|
|setting.runNoPrep|Code.gs 5867382e3e367184|setting.runNoPrep|当日の準備が未実行です。|—|当日の準備が未実行です。|Feedback wasn’t prepared today.|5d3c034|承認|承認|採用|
|setting.runNoProgress|Code.gs 943e08c95ad5e07c|setting.runNoProgress|進捗がないため停止しました。|—|進捗がないため停止しました。|Posting stopped because no progress was made.|5d3c034|承認|承認|採用|
|setting.runLimit|Code.gs 885895be9f1680e1|setting.runLimit|同日の再開上限です。|—|同日の再開上限です。|The daily limit for resuming posts was reached.|5d3c034|承認|承認|採用|
|setting.runTicket|Code.gs 447bdd81bb5d1722|setting.runTicket|再開予約に失敗しました。|—|再開予約に失敗しました。|Turret couldn’t schedule the next attempt.|5d3c034|承認|承認|採用|
|setting.runChanged|Code.gs ff32172499086d0b|setting.runChanged|未送信の回答・送信状態または本文が変わったため停止しました。残りの送信行を確認してください。|—|未送信の回答・送信状態または本文が変わったため停止しました。残りの送信行を確認してください。|Posting stopped because a pending response, posting status or message changed. Check the remaining rows in Feedback posts.|88bf523|承認|承認|採用|
|setting.savedReload|Code.gs 8b0c2684d27d4ee7|setting.savedReload|自動実行を設定しました。画面を更新できません。「状態を更新」で稼働状況を確認してください。|—|自動実行を設定しました。画面を更新できません。「状態を更新」で稼働状況を確認してください。|Automation settings saved, but the screen couldn’t be refreshed. Select Refresh status to check whether automation is running.|88bf523|承認|承認|採用|
|common.recovery.INIT_CHECK|Code.gs 6566463d25dae1d5|common.recovery.INIT_CHECK|シートの準備結果を確認できません。既存タブを残し、英語のタブ名と見出し、保存済み設定、説明・配付言語を確認してください。|—|シートの準備結果を確認できません。既存タブを残し、英語のタブ名と見出し、保存済み設定、説明・配付言語を確認してください。|Setup is unconfirmed. Keep the existing tabs and check their English names and headers, saved settings and the language for sheet notes and distribution.|fb3df19|承認|承認|採用|
|common.recovery.PREPARE_CHECK|Code.gs 1fe98ef738303554|common.recovery.PREPARE_CHECK|準備の結果を確認できません。送信前に元の回答と送信シートを照合してください。|—|準備の結果を確認できません。送信前に元の回答と送信シートを照合してください。|Preparation is unconfirmed. Compare the original responses with Feedback posts before posting.|5d3c034|承認|承認|採用|
|common.recovery.RETURN_CHECK|Code.gs c8976c6cdd417618|common.recovery.RETURN_CHECK|送信の結果を確認できません。再送せず、Classroomの投稿・宛先・送信記録を照合してください。|—|送信の結果を確認できません。再送せず、Classroomの投稿・宛先・送信記録を照合してください。|Posting is unconfirmed. Do not resend. Check Classroom posts, recipients and posting records.|5d3c034|承認|承認|採用|
|common.recovery.ROSTER_CHECK|Code.gs 6bc1c047b01fdd21|common.recovery.ROSTER_CHECK|名簿の更新結果を確認できません。送信前に対象クラスと名簿を照合してください。|—|名簿の更新結果を確認できません。送信前に対象クラスと名簿を照合してください。|Roster update unconfirmed. Check the selected classes and roster before posting.|5d3c034|承認|承認|採用|
|common.recovery.MAP_CHECK|Code.gs dbf7ac49f64823a0|common.recovery.MAP_CHECK|対応表の更新結果を確認できません。送信前に各回答タブとクラスの対応を照合してください。|—|対応表の更新結果を確認できません。送信前に各回答タブとクラスの対応を照合してください。|Response mapping update is unconfirmed. Check the class for each response tab before posting.|88bf523|承認|承認|採用|
|common.recovery.DAILY_CHECK|Code.gs c4e54bffe165b43e|common.recovery.DAILY_CHECK|自動実行の結果を確認できません。再実行せず、処理履歴・投稿・送信先を照合してください。|—|自動実行の結果を確認できません。再実行せず、処理履歴・投稿・送信先を照合してください。|Turret couldn’t confirm the automation results. Do not run it again. Check the run history, posts and recipients.|88bf523|承認|承認|採用|

## 出典照合済みの固定文

下表の行番号はこの版での位置。出典表の根拠欄に残る旧行番号は監査時（43462b8）の参考位置。関数・使用箇所の照合値と出現数をIDで確認する。

|ID|出典|原文|
|---|---|---|
|b817d074c10dd1fa|Code.gs:36|設定(編集不可)|
|4ca8bf43e60945fc|Code.gs:37|設定シート|
|b9764eae5742f899|Code.gs:39|送信シート|
|3990602661100d3b|Code.gs:40|生徒一覧|
|86548aed866cdb9c|Code.gs:42,43,66,67,69,2451|メールアドレス|
|3f0552145d176458|Code.gs:42,43,66,69,2452|名前|
|fc486ce7319b096e|Code.gs:42,43,46,62,66|クラス名|
|92dc5317b45c9209|Code.gs:42,43,62,66|コースID|
|9eae9c5d7f4abcd0|Code.gs:43|出席番号（任意）|
|f3ba72963a349cea|Code.gs:44|除外(1)|
|12889388c9c2ecac|Code.gs:46,60|元SS_ID|
|a0904968071741f0|Code.gs:46|元スプシ名|
|de1953c42f33979d|Code.gs:46,60|元シート名|
|3a8482a602a358ad|Code.gs:46|メモ|
|0abc09b0920e1bac|Code.gs:47|管理|
|48f2af928af8d553|Code.gs:54|クラス一覧|
|107bd059fdc195bc|Code.gs:54|対応表|
|400df24594f346ed|Code.gs:54|採点テンプレ|
|91f185d1ba964b03|Code.gs:55,81|エラー|
|344bf0a56e66b9a7|Code.gs:55|システム管理|
|d7a2a684aa8b2c3d|Code.gs:55|評価データ|
|3e7e6855559e1439|Code.gs:60|元行番号|
|2e8efcb5654f74df|Code.gs:62|同期対象(1)|
|da0c7ac61848523f|Code.gs:65|テンプレート名|
|f04b12da6f08c8c5|Code.gs:65|枠{index}|
|a06786dbfe9216f3|Code.gs:65|出力{index}|
|9bd6190bd84bf056|Code.gs:65|出力{index}を表示|
|23a4456b61cbe76b|Code.gs:65|使用する|
|f71e0940aaca2a95|Code.gs:66,67,2453|送信状態|
|5c01eeb28877843e|Code.gs:67,1238,1575,1638,1666|タイムスタンプ|
|4a3f5422ab4ce2ee|Code.gs:67|シート名|
|6f839f880337b23b|Code.gs:67|行番号|
|329cc0d5e86bea70|Code.gs:67|エラー種別|
|85906b87a3a17cdb|Code.gs:67|エラーメッセージ|
|de68f5e6164d66ae|Code.gs:68|種別|
|f9cb9d1f2565ce06|Code.gs:68,1256|内容(JSON)|
|b25821c0cfc4d7dd|Code.gs:69|処理状態|
|a2f857f0ba8466a8|Code.gs:81|未|
|7174365c6f78ff17|Code.gs:81|済|
|feaf70c8caf22a98|Code.gs:81|送信確認待ち|
|569d21bb5ad87863|Code.gs:82|送信待ち|
|f6dae6ddf06416b0|Code.gs:82|要確認|
|e5c2c00f7519227c|Code.gs:82|準備〇|
|a8d13d50140e5dbb|Code.gs:82|準備×|
|f0239e7aaf1a7fb0|Code.gs:89|同じ名前の行が1つのテンプレートです。名前変更・複製は編集画面で行うと入力制限も引き継ぎます。|
|5d7c4658cfedfa0c|Code.gs:90|枠{index}の条件。空欄は条件なし。数値の一致、&gt;、&gt;=、&lt;、&lt;= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。|
|1b4e26d887133803|Code.gs:91|出力{index}の文言。上から最初に一致する空欄でない文言を採用します。空欄ならその出力だけ次の行へ進み、0は文言として出力します。該当なしは空欄です。{枠1}〜{枠5}、{合計}が使えます。|
|cf6eb95214bf1c10|Code.gs:92|出力{index}を採点画面の条件一覧に表示するか。空欄・1・はいは表示、0・いいえは非表示。非表示でも出力の生成と保存は行います。|
|1be904048590bb76|Code.gs:93|この行を使うか。空欄・1・はいは使用、0・いいえは不使用。不使用の行は採点に使いません。|
|f69b5635af475ef3|Code.gs:103,2456|返信本文|
|2d108ce3973b4771|Code.gs:117|フォーム管理|
|690fa9380c8b612d|Code.gs:127|Score|
|dc094f6a96b63f11|Code.gs:316|授業日|
|af0521f888fab03d|Code.gs:316|授業の日付を入力してください|
|28a7feee9306fb99|Code.gs:316,2461|授業の日付を入力してください。|
|95dd3ebdae88482f|Code.gs:364|管理列が重複しています。|
|7972baa63efb01bd|Code.gs:424|回答シートが変更されました。読み直してください。|
|71244b613bcea566|Code.gs:441|回答タブの管理登録が重複しています。フォームの登録を確認してください。|
|2af6989caa9c8800|Code.gs:455|登録された回答タブとシートIDが違います。|
|bff1390bc5b393fc|Code.gs:488|返却対象の登録または接頭辞が一致していません。管理画面で確認してください。|
|41b09172652c3614|Code.gs:501|採点対象の回答シートを選択してください。|
|dcbda4737f1af872|Code.gs:503|登録された採点対象ではありません。対象一覧を読み直してください。|
|372f9c7f3c8e33cf|Code.gs:506|採点対象が変更されました。一覧を読み直してください。|
|576db7a532ae0389|Code.gs:522|名前補完はturretで管理しているフォームの回答シートで利用できます。|
|b4b54689383c1267|Code.gs:524|フォーム・列・設定の更新を完了してから名前を補完してください。|
|ea1e88cfba92f46c|Code.gs:617|元回答を特定できません。下書きと回答を確認してください。|
|04a44d0563f080df|Code.gs:619|回答が変更されました。元回答と下書きを確認してください。|
|8660f3da12a91027|Code.gs:633|採点が変更されました。最新の点数・講評と下書きを確認してください。|
|6850abc33e730083|Code.gs:639|保存する行は100件以内で指定してください。|
|36634e1789fd1601|Code.gs:662|採点の列設定が変更されました。元の列設定に戻して保存するか、下書きの内容と保存先を確認してください。|
|6214aac769b89f22|Code.gs:664|保存する回答行が不正です。|
|7dc0c2a8b8232230|Code.gs:859|採点テンプレは旧形式、またはヘッダ構成が異なります。元のシートと設定JSONをバックアップした後、採点テンプレシートを別名で保管し、新しい13列の表を作り直してください。旧パックはバージョン2の形式で作り直してください。自動変換は行いません。|
|3eca8beca40df8c4|Code.gs:862|採点テンプレパックはバージョン2を指定してください。旧形式は取り込めません。元のJSONをバックアップし、入力制限と出力別表示を含むバージョン2で作り直してください。|
|d70c7be58389deee|Code.gs:863|採点テンプレートを配列で指定してください。|
|f535c6e442988bbf|Code.gs:865|バージョン2の各テンプレートには枠1〜5の入力制限を含めてください。|
|6c75ea74679ed3a7|Code.gs:866|バージョン2の各ルールには出力1〜3の表示設定を含めてください。|
|f3789bd1440a451c|Code.gs:874|条件は数値、&gt;1、&gt;=2、&lt;3、&lt;=2 の形式で入力してください。|
|f1e3b2e3eaa8eaac|Code.gs:885|合計|
|434418ba1d008a8f|Code.gs:908|テンプレートは100件以内で指定してください。|
|c799605dc8c296cf|Code.gs:911|テンプレート名が空欄です。|
|8ec15e898c00c3a9|Code.gs:914|テンプレート名が重複、または長すぎます。|
|6d755179744b2e8e|Code.gs:917|ルールは500行以内で指定してください。|
|2c9e9cafb74211d5|Code.gs:918|表全体のルールは2000行以内で指定してください。|
|51abd04c1d460120|Code.gs:922|条件は100文字以内で入力してください。|
|00eebb06cf912416|Code.gs:923|出力は10000文字以内で入力してください。|
|59fc7213a2191691|Code.gs:943|採点テンプレの入力制限を読み取れません。設定JSONと内部設定を確認してください。|
|5d62f24c33eef613|Code.gs:944|採点テンプレの入力制限と名前が一致しません。設定JSONと内部設定を確認してください。|
|e805394b25a934ca|Code.gs:946|入力制限があるテンプレートがシートにありません。シートで改名・削除した場合は元の名前に戻し、編集画面で名前変更・削除してください。入力制限を別の名前へ自動で引き継ぐことはできません。|
|ef6cb45a8cc55751|Code.gs:961|採点テンプレ|
|4d2d800e16919569|Code.gs:961|行: テンプレート名が空欄です。|
|0bb6588b2c4e1f69|Code.gs:1003|内部設定の容量が不足しています。不要なテンプレートや設定をバックアップして整理してください（450,000バイト以内）。|
|fe1871e1c92d99a9|Code.gs:1012|採点テンプレの入力制限の保存を確認できません。|
|dd16029aa35b048e|Code.gs:1022|採点テンプレの保存中マーカーを解除できません。|
|589101dac32f8fba|Code.gs:1044|採点テンプレートの復元値が一致しません。|
|46fdd3eadacbf808|Code.gs:1055|シートが変更されています。入力制限も含めて編集内容をコピーしてから再読込してください。|
|6e4b8ac436fdffe7|Code.gs:1065,1072|シートが変更されています。編集内容をコピーしてから再読込してください。|
|983f468680d57733|Code.gs:1071|採点テンプレの保存中マーカーを確認できません。|
|0cf685aa72077826|Code.gs:1082|採点テンプレの保存結果が一致しません。|
|5593752f2d4ccc55|Code.gs:1090|採点テンプレの保存に失敗し、復旧も完了していません。シートと入力制限をバックアップから確認してください。|
|d43cc9c7b2eae309|Code.gs:1140,1144,1145,1154,1155,1172|ルール|
|668876f48b638846|Code.gs:1140,1205|枠|
|41b92075ae91951d|Code.gs:1144|は設定した点数では成立しません。|
|e540d3345bdb150f|Code.gs:1145|には出力がありません。|
|505bdd4c6fa8b7fa|Code.gs:1154|と|
|d81a9b2db3b96ee6|Code.gs:1154,1155,1172|の出力|
|27404e8f793ffb19|Code.gs:1154|が重複します。上の行を優先します。|
|6af012767b7ce6ed|Code.gs:1155|は上のルール|
|06f7560ed5e6c529|Code.gs:1155|に覆われ、一度も使われません。|
|883e22a2196cd93d|Code.gs:1158|重複の表示は最初の200件です（全|
|a5809a54f81301a5|Code.gs:1158|件）。|
|03c018a072525250|Code.gs:1159|任意の数値を使う枠があるため、書式・条件区間の重複・単一の上位行による被覆のみを確認しました。条件漏れや複数行による被覆の網羅性は保証しません。|
|73265a2a96cb8340|Code.gs:1161|組合せが多いため、条件漏れと到達不能の全件検査を省略しました。点数の種類かルール数を減らしてください。|
|3cb209c7b1d696fd|Code.gs:1172|は上のルールに覆われ、一度も使われません。|
|ebfc862ca343c91d|Code.gs:1173,1204|出力|
|b60231a879daa513|Code.gs:1173|に当てはまるルールがない点数の組合せがあります。|
|dd17e3582be9d6ed|Code.gs:1180,1181|枠|
|79dad288c3c53553|Code.gs:1180|には有限の数値を入力してください。|
|35615b088b441b3b|Code.gs:1181|は設定した点数から選んでください。|
|4fe1cbddd0926b0e|Code.gs:1186|枠1〜5の点数は5要素以内の配列で指定してください。|
|4b27e672f235a994|Code.gs:1205|条件なし|
|e520da376c645523|Code.gs:1213|授業日の列はヘッダ名で指定してください。|
|138c1c0e17019740|Code.gs:1215|列は A、AA のような列記号で指定してください。|
|abaf50d3b6fa6041|Code.gs:1231|設定したヘッダがありません。列設定を確認してください。|
|822414a7516cd0f6|Code.gs:1243|採点列がシートの範囲外です。|
|e95d84b77f930d43|Code.gs:1244|回答の識別・送信状態の列へ採点値は保存できません。|
|0dc4ddb3df124d29|Code.gs:1246|講評の出力列が重複しています。|
|649054512d5c23f6|Code.gs:1247|講評列と採点列が重複しています。|
|70d64b8f5f4a7a7f|Code.gs:1256|識別子|
|01973bd79f45c042|Code.gs:1268|管理列のJSONを読み取れません。既存データを確認してください。|
|ee0686f9dcc5466a|Code.gs:1273|管理列の記録形式が不正です。既存データを確認してください。|
|cf9ecba5ffe64fb5|Code.gs:1307|管理列ヘッダのメモを確認してください。|
|a64fc233c45d1591|Code.gs:1310|管理列ヘッダのメモの形式が不正です。|
|0c30c348196c5922|Code.gs:1333|管理列の移行前情報を保存確認できません。|
|28ccad8e58947a38|Code.gs:1338|送信状態列を一意に確認できません。管理列は送信状態と分けてください。|
|37ae633c612a2660|Code.gs:1383|管理列の保存を確認できません。再実行してください。|
|e54c776a05e2e498|Code.gs:1404|旧採点保存記録の回答を特定できません。旧シートを保持します。|
|f96ea5c82bdff227|Code.gs:1407|旧採点保存記録の移行先を確認できません。旧シートを保持します。|
|e726ce6a646901df|Code.gs:1412|旧重複判断の移行先を確認できません。旧シートを保持します。|
|2fd3d795e1faea70|Code.gs:1423|旧重複判断の形式を確認してください。|
|4b16b555f3f3e692|Code.gs:1545|対応表と登録済みフォームのクラスが一致しません。|
|c0520ce112b9b3fe|Code.gs:1655|重複回答が変更されました。採点画面を読み直してください。|
|13e1ff03a377ae4a|Code.gs:1674|回答が更新されました。比較画面を読み直してください。|
|fa1017eb4a37f30d|Code.gs:1675|採用する回答を選択してください。|
|bbd1326072fbebc3|Code.gs:1717|運用スプレッドシートの式作成サイドバーから実行してください。|
|a61832d58a18b36e|Code.gs:1719|_rules の条件式または本文のセルを選択してください。|
|81e6f8956f9e0f15|Code.gs:1721|条件式または本文の列を選択してください。|
|7b04bdb45d24d8df|Code.gs:1764|別の処理を実行中です。終了してからもう一度実行してください。|
|f4d2c06f7e6e5aa5|Code.gs:1923|差し込みは {score} です。例: 評価：{score}|
|322d1dea7b947479|Code.gs:1924|固定トークンも同じ書き方です。例: {student_name}, {class_name}, {course_id}, {row_no}|
|e2db721e27872b21|Code.gs:1925|値だけの行は、値が空なら自動で非表示になります。|
|f32aeb676567746a|Code.gs:1926|括弧や見出しを付けた行も、対応する値が空ならその行は自動で消えます。|
|6460ffa5ebb3bc27|Code.gs:1965,1971|保存する設定項目の形式が不正です。|
|c052cefe182b4402|Code.gs:1974|この手順では保存できない設定です。|
|7de1ae1befbd5d61|Code.gs:1975|送信状態はシステム専用列です。列名は変更できません。|
|af1c237f44d0f74a|Code.gs:1976|送信シートの本文列名は固定です。変更できません。|
|441b367f9ef01b03|Code.gs:1990|画面を開いた後に設定が変更されました。再読込してから保存してください。|
|615a06e24460d2d2|Code.gs:2034|フォーム回答スプレッドシートが未設定です。|
|cd1a1d97ac441bb3|Code.gs:2038|対象シート名の接頭辞が未設定です。管理画面の「フォームを準備」で回答先を接続してください。|
|37c04d5247aff7f6|Code.gs:2048|URLの形式が不正です:|
|3834cea57e5cbf56|Code.gs:2053|URLの解析に失敗しました:|
|fde43b7800cf4e0b|Code.gs:2066|に対象シートがありません。|
|7804ac550ff62f7f|Code.gs:2068|接頭辞「|
|15e8c70ba90fbca3|Code.gs:2068|」を確認してください。|
|5e87a7aaa24e93bd|Code.gs:2087|のヘッダー取得に失敗しました:|
|b5a717f8cf596283|Code.gs:2092|対象シートからヘッダー候補を取得できませんでした。|
|9b283585fb229eb1|Code.gs:2143|見出しが空です。既存データを確認してください。|
|7e257e0835b8f466|Code.gs:2224|生徒一覧に必要な列がありません。|
|5942d90b9ad764af|Code.gs:2227|生徒一覧のメールアドレス・コースIDが空欄です。|
|ef7d4ee830583a19|Code.gs:2229|同じ生徒・クラスの行が重複しています。出席番号が一致する場合も重複行を整理してください。|
|026ec8b17f026138|Code.gs:2263|整列対象が不正です。|
|c4a28b88ec7d3d4a|Code.gs:2268,3583|クラス一覧の構成が一致しません。|
|b6434aa054a976f0|Code.gs:2372|採点の保存を完了してください|
|b461aeca3de9832e|Code.gs:2373|重複回答を採点画面で選んでください|
|a1cb01158adb608e|Code.gs:2374|授業日を確認してください|
|8bb38989f52170b2|Code.gs:2375|名簿とクラスの割り当てを確認してください|
|a1c05c81a9bcbb4f|Code.gs:2450|フォームの回答|
|7904e3150c13bb10|Code.gs:2454,2473,2474|評価|
|45e4434c4c0a50ff|Code.gs:2462|授業日付|
|2efbada1deee104b|Code.gs:2467|改行除去|
|34a78ce9cda04242|Code.gs:2468|提出内容|
|be05f70211ab9a78|Code.gs:2479,2480|評価理由|
|d940e449174e608d|Code.gs:2485,2486|改善点|
|fae1c9af03693c1f|Code.gs:2491|評価：＜score＞\n\n|
|444cb82140062641|Code.gs:2492|【理由】\n＜reason＞\n\n|
|07752cfc333ff554|Code.gs:2493|【改善】\n＜advice＞\n\n|
|320ade7080f591da|Code.gs:2494|【提出内容（抜粋）】\n授業日付：＜lesson_date＞\n＜submission＞|
|7dd05bc90b4cfb57|Code.gs:2604|回答先が未設定です。管理画面の「フォームを準備」で回答先を接続してください。|
|5ca41831840fc484|Code.gs:2607|対象シート名の接頭辞が未設定です。「フォームを準備」で回答先を接続してください。|
|0c6832ea6aa3c2f7|Code.gs:2610|返信本文の列名が送信シートの固定列名と重複しています。|
|96e1d9eb5919bdd3|Code.gs:2613|取り込み項目を1件以上設定してください。|
|aaf64a1de919b6ca|Code.gs:2620|番目の項目に評価変換表を1件以上設定してください。|
|1e7eaf12db2b127b|Code.gs:2624|必要な列名が未設定です。|
|8a8c6e16766907ed|Code.gs:2636|項目キーは半角英数字とアンダースコアで入力してください。|
|a0c040d91017f750|Code.gs:2639,2706|フォーム側ヘッダを入力してください。|
|cf9f73f3794ef369|Code.gs:2642|項目キーが重複しています。|
|cbc38972373aa9e9|Code.gs:2645,2705|未対応の項目タイプです。|
|15578535417a9a8e|Code.gs:2651|送信シートの列名が重複しています。|
|f6194ff82fb9bcf5|Code.gs:2665|設定の形式が不正です。|
|ffaf02f04fd37f7a|Code.gs:2666|メール通知を利用しない確認は真偽値で指定してください。|
|24ac95fdee164837|Code.gs:2668|文字列で入力してください。|
|bc3230ae142b0ee9|Code.gs:2670|「管理」はシステム専用列です。列の用途には指定できません。|
|7373e59228c044a0|Code.gs:2672|配列で入力してください。|
|3a818b22f90188a3|Code.gs:2676|通知先メールアドレスが不正です。|
|6f96527057495a0c|Code.gs:2679|対象シート名の接頭辞が不正です。|
|41b9437515e9fe78|Code.gs:2683,2685|参照元URLの形式が不正です。|
|7aae19839ff7e0f6|Code.gs:2688|参照元URLが空です。|
|38def93ac4954d81|Code.gs:2696|項目の形式が不正です。|
|c49a471289152c13|Code.gs:2698|項目は文字列で入力してください。|
|1840aab4e7d9ca1f|Code.gs:2702|項目キーが不正です。|
|6b2205a1276183e2|Code.gs:2703|項目キーが重複または予約済みです。|
|8b7a14272d722835|Code.gs:2707|「管理」はシステム専用列です。本文の項目には指定できません。|
|cf0cf588278badae|Code.gs:2725|スプレッドシートURLまたはIDが空です。|
|03f6ad67cf269c6d|Code.gs:2735|スプレッドシートURLまたはIDの形式が不正です。|
|f9db9300595548ed|Code.gs:2763|旧Configの設定を読み取れません。旧シートを保持して復旧してください。|
|ade1bc13b139f0ad|Code.gs:2830|内部設定を読み取れません。設定JSONまたは内部バックアップから復旧してください。|
|502905eabce2e98a|Code.gs:2834|保存済み設定を読み取れません。旧設定を保持して復旧してください。|
|40d9d5db67653059|Code.gs:2840|設定の形式が不正です。旧設定を残してバックアップと照合してください。|
|43bb48e619e23b5a|Code.gs:2877|評価変換表は配列で入力してください。|
|a364aab8e515512f|Code.gs:2882|評価変換表の変換前・変換後は空でない文字列を入力してください。|
|cf115f3eb727b017|Code.gs:2885|評価変換表の変換前が重複しています。|
|db48af9c513ab195|Code.gs:2893|設定データが大きすぎます（|
|b10de91319b1c61f|Code.gs:2893|バイト）。フォーム回答スプレッドシートの件数や取り込み項目の数を減らしてください。|
|91165149aa1f7cfe|Code.gs:2900|内部設定の保存を確認できません。|
|f7d1a50fe1721340|Code.gs:2902|内部設定の移行を確認できません。|
|9d1b820b98b02702|Code.gs:2911|復元値が一致しません|
|b419ebf32b0673ef|Code.gs:2916|設定保存に失敗し、復旧も完了していません。自動実行を停止し、内部設定と設定JSONを確認してください。|
|34b3e9e5a67a05dc|Code.gs:3029|送信シートなど既存シートの構成が設定と一致しません。先にデータを退避し、列を確認してください。|
|b84da6826b2c515b|Code.gs:3044|「生徒一覧」の構成が一致しません。既存データを退避してから見出しを確認してください。|
|2bc27959e026f462|Code.gs:3266|元回答シートが見つかりません:|
|7a6cee08806b39e7|Code.gs:3267|元回答シートの状態列が見つかりません:|
|b81847692e3df57d|Code.gs:3272|元回答と送信シートのメールアドレスが一致しません。|
|caedef7471761acb|Code.gs:3302|生徒一覧シートが見つかりません。|
|f42447255d1fbc00|Code.gs:3337|管理画面の「フォームを準備」で回答先スプレッドシートを接続してください。|
|45f6cffb88bb7f40|Code.gs:3365|FORM_SS に対象シートがありません。接頭辞を確認してください。|
|63dc0d32853221ad|Code.gs:3394|対応表の割り当てが重複しています。対象タブを1行に整理してください。|
|bfe7481f45573377|Code.gs:3430|対応表が重複しています。同じ回答シートの行を1行に整理してください。|
|e0f0e86aa519b695|Code.gs:3441|クラス一覧の名前の空欄・コースIDの重複を確認してください。|
|c1ddaba3bd2c2d96|Code.gs:3467|対応表の|
|00edd7e0254f53df|Code.gs:3467|行目のクラスを特定できません。同名クラスはコースIDを確認してください。|
|86fa5468ed86040c|Code.gs:3533|クラス一覧の構成が一致しません。見出しを確認してください。|
|fd644a615fa1396e|Code.gs:3540|クラス一覧の取得結果が不正です。|
|385e6e6a30e37e4a|Code.gs:3545|取得したクラス一覧に空欄または重複があります。既存一覧は保持しています。|
|450cf07996b97f6e|Code.gs:3551|クラス一覧を更新しました（|
|fc1d735cd8132f1d|Code.gs:3551|件）。同期対象は保持しています。|
|d30e0a23f0ad5b16|Code.gs:3601|取得した生徒一覧に空欄または重複があります。既存名簿は保持しています。|
|d593ff6b56d0bc4b|Code.gs:3624|生徒一覧の取得結果が不正です。|
|6fb78bf9905c1cff|Code.gs:3651|旧評価データの項目列が重複しています。移行を完了するか、旧列の対応を確認してください。|
|ca212ef8cab0fa3e|Code.gs:3673|旧評価データの列名が重複または空欄です。移行前に列を確認してください。|
|8e07d26654671ce4|Code.gs:3683|旧評価データの移行に必要な列がありません。旧設定・列を確認してください。|
|49edac62ff97be7c|Code.gs:3691|turret:準備未完了|
|d4cada801eac0047|Code.gs:3724|scoreSourceHeader に対応する項目が見つかりません。|
|57e58fa8cf1d6fff|Code.gs:3820|回答表示を修復|
|f38b73d44dcf6d4f|Code.gs:3852|生徒一覧にデータがありません。|
|d5ccc42181703ec6|Code.gs:3859|生徒一覧のヘッダに必要な列がありません。|
|34820518d6b24503|Code.gs:3897|旧評価データの元回答情報が不正です。行|
|29668769d5fd461d|Code.gs:3897|の元SS_ID・元シート名・元行番号を確認してください。|
|9080e445a0ac51ee|Code.gs:4075|送信行が変更されました。|
|64cdec1dd4fd17e8|Code.gs:4078|投稿の試行が変わりました。|
|0540c9e564270c9b|Code.gs:4086|クラスの対応が変更されました。|
|f3b3b14eaec0b4be|Code.gs:4088|元回答タブ・行を確認してください。|
|855bc17254fa5a64|Code.gs:4092|元回答タブが変更されました。|
|52715e68b32efb8a|Code.gs:4094|元回答の見出しを確認してください。|
|8714a684b37f8fd0|Code.gs:4101|元回答または状態・メール列を確認してください。|
|9b8fb0134310258d|Code.gs:4106|元回答が投稿時から変わりました。|
|57aa7d312ae6eaf5|Code.gs:4114|Turret返却確認|
|bc4908ffd7479a89|Code.gs:4174|送信シートに「送信状態」列が必要です。|
|a7a1f69e1db872de|Code.gs:4250|確認対象を選び直してください。|
|9572d682de97bab7|Code.gs:4304|再処理対象|
|f5e9f8e82e2fb217|Code.gs:4304|件（利用制限で未投稿 1件、未着手|
|d9f1620e9bfd38c8|Code.gs:4304|件）。|
|e632284d3b4fd771|Code.gs:4304|未着手|
|2d304ce95890f90a|Code.gs:4304|件。|
|5ea557eaa28abf92|Code.gs:4319|送信シートが変更されました。情報を更新してください。|
|8b6c94cc6452ce26|Code.gs:4320|照合する送信行はありません。|
|2872763ccf38f59b|Code.gs:4321|送信シートにデータがありません。|
|aeb79965159e202d|Code.gs:4331|送信シートのヘッダに必要な列がありません。|
|d9870d458401e131|Code.gs:4346|確認対象が変更されました。情報を更新してください。|
|1353bc8400e617cf|Code.gs:4429|投稿先との矛盾があるため、記録を変更できません。|
|d67cfe7ec5b88f5c|Code.gs:4444|自動修復|
|8a9afd0e79198ad9|Code.gs:4500|元回答とクラスの対応を確認してください。|
|ecb90e8eb461660b|Code.gs:4509|記録修正|
|93cf5fed5e88d759|Code.gs:4510|送信済みに修正しました。再送はしていません。|
|b8d35f1512fb6bc8|Code.gs:4584|投稿IDが返されず、結果を確認できません。|
|f138768271b7a32b|Code.gs:4622|Classroomの利用制限が続いています。時間をおいて再実行してください。|
|df0b170e82c82968|Code.gs:4654|再送完了|
|5aa685ec5df9d353|Code.gs:4664|時間の上限に達しました。|
|24a799223a07ea5b|Code.gs:4664|情報更新して続きを確認してください。|
|9f6af28924af269b|Code.gs:4666|対象の1件を再送しました。|
|7a49238e090850ea|Code.gs:4667|再送に失敗しました。権限・宛先とエラーを確認してください。|
|a1393dc2206b7a5c|Code.gs:4668|再送を保留しました。投稿と送信記録を確認してください。|
|64891d0a3b46a5a5|Code.gs:4669|送信処理が終了しました。\n|
|d39b5c34264489c5|Code.gs:4670|送信成功：|
|23e2f580a79713c4|Code.gs:4670|件\n|
|776161cea8943b23|Code.gs:4671|エラー　：|
|501cfe2dedf5cff6|Code.gs:4671|件（エラーシート参照）\n|
|91ae1d846f80fe06|Code.gs:4672|要確認　：|
|e10767e7cc55b89b|Code.gs:4672|件（送信確認待ち・エラーシート参照）|
|a6639969d9ab0f11|Code.gs:4769|採点済み判定列を確認してください。|
|5156fd9729f30a76|Code.gs:5048|列記号が空です|
|289cf242522baf4e|Code.gs:5052|不正な列記号。|
|342b121d5e4d8bd9|Code.gs:5061|列番号が不正です。|
|5bc7f8f0c276b3b8|Code.gs:5253|採点値入力列が重複しています|
|b40bf1d288883386|Code.gs:5271|旧設定キーが検出されました。現在の採点設定JSONと項目を照合してください。|
|d4318937a01cc63b|Code.gs:5320|config が空です|
|4e52d556039d3f4f|Code.gs:5737|row payload が空です|
|a3d0246e467a8524|Code.gs:5740|rowNumber が不正です。|
|70fcf1ace7f170d2|Code.gs:5745|scores の配列長が SCORE_COLS と一致しません|
|714ba41a463bf5c5|Code.gs:5836|インポートデータが不正です:  は配列で指定してください|
|6c8e486f504b3762|Code.gs:5839|インポートデータが不正です:  は長さ  で指定してください|
|deab79f27d2a2e59|Code.gs:5843,5852,5895|インポートデータが不正です。設定JSONの項目・形式を確認してください。|
|3e7d350c081afdd3|Code.gs:5859|インポートデータが不正です: mergeRules はオブジェクトで指定してください|
|dddacf4e1c46049b|Code.gs:5864|インポートデータが不正です: mergeRules のキーは列記号で指定してください|
|d2e0485e45fa4726|Code.gs:5874|インポートデータが不正です: ruleOutputSlots は配列で指定してください|
|3a92017a4a4da937|Code.gs:5877|インポートデータが不正です: ruleOutputSlots は最大3件です|
|ef6b5036467bd75c|Code.gs:5882|インポートデータが不正です: ruleOutputSlots[|
|2ded30f36ac5efc1|Code.gs:5882|] はオブジェクトで指定してください|
|f61d476579e85d5a|Code.gs:5902|インポートデータが不正です: commentTemplate はオブジェクトで指定してください|
|414c0becac261096|Code.gs:5917|インポートデータが不正です: config はオブジェクトで指定してください|
|b2beb8d6c6a84ae5|Code.gs:5952|インポートデータが不正です: config.colChecks は長さ5の配列で指定してください|
|3ea53c07375707b4|Code.gs:5962|インポートデータが不正です: config.nameCol は列記号（A, AA など）で指定してください|
|172861645d93e8d8|Code.gs:5965|インポートデータが不正です: config.commentCol は列記号（A, AA など）で指定してください|
|4778b9b9f159ab18|Code.gs:5996|インポートデータが不正です|
|9e482dfc3b6040fc|Code.gs:6002|インポートデータが不正です: meta はオブジェクトで指定してください|
|76f4b47d8169fc4b|Code.gs:6016|config が見つかりません|
|8fd946151867e3b8|Code.gs:6020|採点設定はUTF-8で8,000バイト以内にしてください。|
|7101a73c91e6c116|Administration.gs:3|クラス一覧|
|1e0cdf67d9633af5|Administration.gs:3|生徒一覧|
|eecc5ff2ea9085e7|Administration.gs:4|対応表|
|9754e2099ae2c37e|Administration.gs:5|評価データ|
|1ae5cb6f0263bf47|Administration.gs:5|送信シート|
|edcd626fc8202b88|Administration.gs:5|エラー|
|d1fade7f40f90353|Administration.gs:10|システム管理|
|fa53ceb3d97f4b69|Administration.gs:29|ICSは2MB以内で指定してください。|
|49e0bc07a5beb886|Administration.gs:31|iCalendar形式ではありません。|
|1486a5f0be2bde7c|Administration.gs:34,36|ICSの予定が不正です。|
|ffcbe12e4e69bb92|Administration.gs:38|授業名または開始日時のない予定です。|
|fbf2fd3c5f34dc8b|Administration.gs:40|ICSの日時が不正です。|
|b949e2f5def1eef1|Administration.gs:53|繰り返し予定には未対応です。各授業を個別予定として書き出してください。|
|28a8cb21a0187501|Administration.gs:54|ICSのタイムゾーンに対応していません。日本時間またはUTCで書き出してください。|
|1bcbc702d95ce1ac|Administration.gs:57|ICSの予定が閉じられていません。|
|75221b131a6dedec|Administration.gs:58|ICSに同じIDの異なる予定があります。|
|2d312a117c64b479|Administration.gs:68|日付不明|
|ce5f595303cb1d9e|Administration.gs:218|成績出力の形式|
|cd4d6e52e269d648|Administration.gs:220|成績出力設定|
|b081d28515318406|Administration.gs:221|対象クラス・並び順が不正です。|
|fe9fef7249b604d6|Administration.gs:222|列または日付の形式が不正です。|
|1669912d2f76011c|Administration.gs:223|期間の日付が不正です。|
|04c3096e5f7a1b9f|Administration.gs:224|先頭列が不正です。|
|4009b00ffee8c7b2|Administration.gs:225|クラスの対応|
|4c2757af642bdff2|Administration.gs:226|対応関係の形式が不正です。|
|bd64dc74abb59780|Administration.gs:227|授業日一覧が不正です。|
|a1d98e7a769b4c60|Administration.gs:228|授業日|
|e906528d23c7b4d0|Administration.gs:228|授業日の形式が不正です。|
|83c849772f06f310|Administration.gs:229|補正ルール|
|9f467c9ad6134ff2|Administration.gs:231|授業回数が不正です。|
|c0acc2bfdde1d8bb|Administration.gs:232|授業回数|
|b6b0e7febbca7cbb|Administration.gs:232|授業回数・日付が不正です。|
|6be8cd6e3f489f77|Administration.gs:233|補正ルールが不正です。|
|315090ae0ac0e7e7|Administration.gs:234|個別回答の識別情報が不正です。|
|2c99fc8021a16a32|Administration.gs:235|クラス日付補正の形式が不正です。|
|977312ba9c55724e|Administration.gs:237|日付補正|
|5a696bbac2032b37|Administration.gs:238|補正先の日付が不正です。|
|95ac0dc5195148cf|Administration.gs:239|回答の形式が不正です。|
|c8eff422d72e862f|Administration.gs:240|補正元が不正です。|
|f6f5506fe3f67308|Administration.gs:242|重複判断|
|66b4f9bbbdc73a78|Administration.gs:242|重複判断が不正です。|
|938d9253642bca73|Administration.gs:242|授業割り当て|
|621690b0e5fdaee4|Administration.gs:242|授業割り当てが不正です。|
|e93fa4afbe6dcd96|Administration.gs:243|先頭列の判断|
|c451490b425d6130|Administration.gs:243|先頭列の判断が不正です。|
|d8154f4782350408|Administration.gs:244|補正ルールの対象が重複しています。|
|ac0192a0e28d209a|Administration.gs:245|成績出力設定が大きすぎます。期間別のプリセットに分けてください。|
|9f049e3f0aba75d2|Administration.gs:268|成績出力設定が別の画面で変更されました。再読み込みしてください。|
|fab3604ddd698d3f|Administration.gs:269|保存量が上限を超えました。不要なプリセットをJSONに退避して削除してください。|
|ed7118a8de0957e9|Administration.gs:292|管理記録が移動または変更されました。再読み込みしてください。|
|b8e88172458b7c4e|Administration.gs:296|管理記録の行数が変更されました。再読み込みしてください。|
|e29075fbdc915488|Administration.gs:303|成績出力設定の保存を確認できません。再読み込みしてください。|
|f31ca211bc2ba394|Administration.gs:346|生徒一覧に必要な列がありません:|
|49ec2fa39084d73c|Administration.gs:383,1959,2083|タイムスタンプ|
|a49620e9d97cf8cb|Administration.gs:427|補正する対象クラスを確認してください。|
|44e9d13315f5b9de|Administration.gs:438|設定が変更されました。読み込み直してください。|
|e773eb7e33ab68a7|Administration.gs:443|プリセット名は1〜100文字で入力してください。|
|64e8dadb7ab5e6fa|Administration.gs:449|保存操作が不正です。|
|2987c105de6ddcb5|Administration.gs:466|補正するクラスが生徒一覧にありません。|
|9f081bb757488d06|Administration.gs:500|出力条件が変更されました。保存済みの設定を再読み込みしてください。|
|587aa8a1d3376b8b|Administration.gs:503|確認中に設定が変更されました。情報更新してください。|
|78fdab12bb0659cd|Administration.gs:630|回答を指定してください。|
|814b93fef5053160|Administration.gs:632,634|回答が変更されました。最新データで再確認してください。|
|177259c1b482b2d3|Administration.gs:644|出力設定や採否が変更されました。出力前チェックで情報更新してください。|
|6cbc0aabf94a2256|Administration.gs:645|プレビュー後に回答・名簿・成績が変更されました。もう一度確認してください。|
|b8e143aaadbb79e0|Administration.gs:649|未解決の確認事項があります。先に確認してください。|
|f392604455413695|Administration.gs:659|JSONが1MiBを超えました。プリセットを分けてください。|
|4ccb779583f6f156|Administration.gs:663|成績出力JSONは1MiB以内で指定してください。|
|b693e86f52f509db|Administration.gs:664|成績出力JSON|
|6deefb355267817e|Administration.gs:665|成績出力JSONの種類または版が不正です。|
|887a59da7f2153cb|Administration.gs:672|授業日:|
|e33a201e4d87c2d0|Administration.gs:672|授業日|
|0b7ad86396e3c49c|Administration.gs:682|確認後に成績出力設定が変更されました。再読み込みしてください。|
|ca6e79224091c081|Administration.gs:685|競合する補正ルールの扱いを選んでください。|
|eabb3b0cf00ed602|Administration.gs:712|ひな形フォームのURLが不正です。|
|e35281d64cc4d0da|Administration.gs:714|ひな形フォームの編集URLを指定してください。|
|fe3fdb7918a0bd08|Administration.gs:740|システム管理シートの構成が異なります。既存データは変更していません。|
|70fb33a8df4a320b|Administration.gs:754,770|システム管理の記録形式・IDが不正です。|
|64dfd905f29d7045|Administration.gs:768|システム管理の記録を読み取れません。|
|f2bad1dfe7ef1a13|Administration.gs:774|資料が削除されたため予約確認を停止しました。|
|4078afb40585b6c7|Administration.gs:775|資料の予約が解除されたため予約確認を停止しました。|
|fe890841a4c22659|Administration.gs:786|別の運用の記録です。複製元のフォーム・投稿は操作できません。|
|256e0ce713a1c76c|Administration.gs:792,1766,2801|管理対象の記録がありません。|
|14babedec5524d2e|Administration.gs:794,2802|記録が更新されました。状態を更新してください。|
|2a07e091c944f5c2|Administration.gs:802|管理情報が大きすぎます。説明文・対象を短くしてください。|
|3389429ab66f7e85|Administration.gs:820|システム管理の記録位置が変更されました。|
|6acfe897930433c2|Administration.gs:898|ひな形作成の識別情報が不正です。画面を開き直してください。|
|71c6cd5976d6dd7b|Administration.gs:914|ひな形の作成結果を確認できません。二重作成を防ぐため停止しました。マイドライブの「turret ひな形」を確認し、作成済みなら編集URLを入力してください。|
|b7d590bf7dc4a5ae|Administration.gs:918|turretスプレッドシートの保存先フォルダを取得できません。Driveの配置とアクセス権を確認してください。|
|9d541c517a1ed625|Administration.gs:929|ひな形は作成済みですが履歴を保存できませんでした。次の編集URLを入力してください。|
|73c0036e402cd3cf|Administration.gs:961|ひな形は作成済みですが初期設定が完了していません。同じ画面から再試行してください。|
|9fd45ba69981354e|Administration.gs:979|ひな形は作成済みですが、同じフォルダへの配置完了を確認できません。フォルダのアクセス権を確認し、同じ画面で再試行してください。|
|1fb52b223bc995b2|Administration.gs:986|対象クラスを確認してください。|
|b480ab12d0dbfb83|Administration.gs:1005|履歴のページ番号が不正です。|
|b499522c119d6a9b|Administration.gs:1036|確認する資料の指定が不正です。|
|145c4a097ea463ac|Administration.gs:1051|フォームを準備|
|5b4e58b72f0a23fc|Administration.gs:1052|資料を投稿|
|86bc5fd693db376e|Administration.gs:1054|既存の回答先を登録済み|
|46734afb0066fda8|Administration.gs:1055|既存フォームの共有はClassroom側で確認してください|
|3cbfe71155bb9512|Administration.gs:1055|フォームの準備後に投稿します|
|5c838567fa36433c|Administration.gs:1057|件のフォームが更新途中です|
|1be1e1b3b488f2a6|Administration.gs:1057|一覧の更新再開ボタンでフォーム・設定の更新を完了してください|
|51001ed7fa47f5ea|Administration.gs:1062|件のフォームが準備途中です|
|c6453ccc074414cc|Administration.gs:1062|フォームと回答先を準備済み|
|874f56bd48601004|Administration.gs:1062|回答先の登録を確認してください|
|033533deb17fff21|Administration.gs:1063|件の資料を投稿済み|
|ff62a9a6b1adeeca|Administration.gs:1063|件を予約済み|
|506b1e73ee97e8f1|Administration.gs:1063|・結果の照合が必要です|
|6505a4b74ebc56ab|Administration.gs:1070|フォーム・フォルダのURLまたはIDを確認してください。|
|03f994d2726f524c|Administration.gs:1075|作成設定がありません。|
|4f433cce21dd40fe|Administration.gs:1077|ひな形の設定画面でメールアドレスの収集が「確認済み」であることを確認し、確認欄にチェックしてください。|
|e214f5fafd234ad1|Administration.gs:1087|入力を確認してください:|
|2c1594413db113b2|Administration.gs:1089,1673|フォーム名に {class_label} を含めてください。|
|acd03ec2a104be15|Administration.gs:1093|列名が重複しています。|
|b46f646ef66c441c|Administration.gs:1096|学校ドメインまたは回答を許可するメールを入力してください。|
|c5b3ccdacc0adf41|Administration.gs:1098|回答者の指定が不正です。個人アカウントはメールで指定してください。|
|f3b2f3193946bf36|Administration.gs:1106|入力用プルダウンの選択肢は文字列または配列で指定してください。|
|555522ac3beed05e|Administration.gs:1108|選択肢は文字列で入力してください。|
|b05111251a17d73d|Administration.gs:1110|選択肢は30個以内・各150文字以内にしてください。|
|23755a06cb7438a3|Administration.gs:1117|記録の版を確認できません。|
|6b459af91a2bdc13|Administration.gs:1121|新規投稿できません。投稿状態を確認してください。|
|d5045d95c66c38da|Administration.gs:1124|日時の項目が不正です。|
|5a3736f12c7c271c|Administration.gs:1127|公開済みの日時変更はできません。予約取消は個別操作で実行してください。|
|c44722b1f46ae303|Administration.gs:1149|対象クラスの件数・重複を確認してください。|
|415bd0bc686ca1a1|Administration.gs:1183|確認内容が変わりました。再確認してください。|
|e69927183c9f5031|Administration.gs:1184|フォームのメール収集が「確認済み」であることを確認してください。|
|ffefc2d1cdbf48a0|Administration.gs:1202|追加列は50列以内の配列で指定してください。|
|1b098cbf9db0466d|Administration.gs:1204|追加列の名前を1〜150文字で入力してください。|
|046259e8487527c5|Administration.gs:1221|既存の列設定と一致しません。列と項目で確認してください。|
|87b4f15e7f4be9d5|Administration.gs:1310,1730,1872|フォームのメール収集を有効にしてください。|
|1a78cd7e3912d989|Administration.gs:1315|指定外または確認できない回答者権限があります。回答範囲を確認してください。|
|713f59fe2e2703fa|Administration.gs:1318|対象クラスの生徒全員に回答権限がありません。生徒一覧と回答範囲を確認してください。|
|f817e6c67d6d7b12|Administration.gs:1326,1382|生徒一覧を取得してください。|
|3c8e16a7607f1734|Administration.gs:1339,2094|設定が更新されました。状態を更新してください。|
|d58279e89a72fb73|Administration.gs:1344|列の設定が途中です。列の設定を再開してください。|
|54373fc3bec92ec0|Administration.gs:1352|ひな形を新しい公開方式のフォームへ更新してください。|
|e41c15fc4ac64d13|Administration.gs:1353|ひな形のメール収集を有効にしてください。|
|b0dad43fc25bbca8|Administration.gs:1359|回答タブ名が重複または不正です。|
|f9142ffc88992e81|Administration.gs:1364|回答タブ名が別の作成記録と重複しています。|
|df7ed30f283930f5|Administration.gs:1369|回答タブ名が重複または作成記録と一致しません。|
|f452a24cc428dfde|Administration.gs:1377|作成・投稿結果を一覧から照合してください。|
|dc402e16f8e5b0e3|Administration.gs:1385|生徒を回答許可の範囲に含めてください。|
|7e23b1d6ce00fbaf|Administration.gs:1404|プレビュー後に設定が更新されました。再確認してください。|
|56a633bfadc3f20b|Administration.gs:1412|管理対象の記録がありません。作成内容を再確認してください。|
|922dfcb8206251f5|Administration.gs:1445|登録済み回答タブが見つかりません。|
|227b7bf123ef69d1|Administration.gs:1473|フォーム作成結果が未確認です。Driveを確認し、作成済みフォームIDを照合してください。|
|f01b38f98ed4b943|Administration.gs:1479|作成したフォームIDを確認できません。作成結果の照合が必要です。|
|ce584d60f61c257b|Administration.gs:1483|フォームの公開方式を確認してください。|
|856441b8c840057b|Administration.gs:1493|回答先が別のスプシです。フォームの設定を確認してください。|
|f5ff76bb5d7a7a54|Administration.gs:1504|同名の回答タブがあります。|
|8d6f5461f94afbc7|Administration.gs:1507|回答タブにメール列がありません。列名を確認してください。|
|7faa9fea38b8fcf4|Administration.gs:1508|フォームの質問見出しが重複しています。|
|df0db2c1c85614f2|Administration.gs:1515|追加列と質問名が重複しています。|
|ec830c0f4ebf2cad|Administration.gs:1518|準備中にフォームの質問列が変更されました。回答タブを確認してください。|
|01180ad60529da70|Administration.gs:1521|追加列の配置が変わっています。|
|ecfdb34de92f2b92|Administration.gs:1547|作成結果の検索が未完了、または複数のフォームが見つかりました。一意に確認できないため再作成しません。Driveを確認してから再度照合してください。|
|8ad987681db1ff3f|Administration.gs:1548|保存済みのフォームIDがあります。再作成せず、Driveのフォームを確認してください。|
|3c734a405d1a19bd|Administration.gs:1555|フォームの作成記録ではありません。|
|ba254be3a48be282|Administration.gs:1557|先に作成結果を照合し、最新の状態で再作成を確認してください。|
|5aaf0bdfd741bc02|Administration.gs:1586,1668|トピックの入力を確認してください。|
|9528be3ca0538f6f|Administration.gs:1588|トピック名は100文字以内で指定してください。|
|4ca6ecdbbac45b8e|Administration.gs:1601|トピック一覧を確認できません。再読み込みしてください。|
|7c69594b17a5f5e0|Administration.gs:1603|トピック一覧の形式を確認できません。|
|a42604dbcff6b478|Administration.gs:1605|トピック名またはIDが重複しています。Classroomで一意にしてから再確認してください。|
|d574067d60ee2e2d|Administration.gs:1609|トピック一覧の続きが不正です。再読み込みしてください。|
|0344e25ef10cc635|Administration.gs:1619,1622|先に対象クラスを選択してください。|
|b752147bb8a5cb95|Administration.gs:1646|トピックが更新されています。Classroomのトピックを確認してください。|
|54d5f9618908455f|Administration.gs:1651|選択したトピックが見つかりません。Classroomのトピックを確認してください。|
|ff0df1655f2196da|Administration.gs:1652|トピック作成の確認が必要です。|
|4dc6490415ee392c|Administration.gs:1653|トピックの作成結果が未確認です。Classroomで同名トピックを確認し、設定の更新を再開してください。自動では再作成しません。|
|c48348dcc0c15581|Administration.gs:1656|作成したトピックを確認できません。設定の更新を再開して結果を照合してください。|
|48be64d750dc486c|Administration.gs:1663|変更する設定がありません。|
|d497949b65b9d58b|Administration.gs:1665|変更できない設定が含まれています。|
|be964f38f2050029|Administration.gs:1666|トピックの変更指定を確認してください。|
|e260d1f0191dff8e|Administration.gs:1670,1746,1746|（空欄）|
|e965f852303384d5|Administration.gs:1672|入力を確認してください。|
|f1bb6482bf01ac81|Administration.gs:1678|フォーム名|
|21c4d21ca4cd9124|Administration.gs:1678|資料タイトル|
|21917938b4c0b5bc|Administration.gs:1678|資料の本文|
|9bf205399c8c6509|Administration.gs:1678|トピック|
|47fd2fff67d1dcd8|Administration.gs:1682|クラスの表記を確認してください。|
|e5c5f01326da12e7|Administration.gs:1684|クラスの表記|
|10c86e8eae5df00d|Administration.gs:1690|展開後のタイトルを確認してください。|
|522df89bafcc8cff|Administration.gs:1694|回答者の指定が不正です。学校ドメインまたは個別メールを指定してください。|
|0346506b938d562f|Administration.gs:1695|回答許可ドメイン|
|3b604621d619be3e|Administration.gs:1695|回答許可メール|
|ad570077e6455a4a|Administration.gs:1710|フォームの準備と投稿結果の照合を完了してください。|
|4f0ea8dab48ee9af|Administration.gs:1711|更新が途中です。フォーム・列・設定の更新を再開して完了してください。|
|c1c8e85149e702b5|Administration.gs:1716|対象クラスの生徒全員を回答許可の範囲に含めてください。|
|1bd815fc4a85d36c|Administration.gs:1733|回答者権限を安全に変更できません。フォーム画面で権限を確認してください。|
|37201ef4f06e37dd|Administration.gs:1738,1883|資料の投稿状態を確認してください。|
|00a3deacdf9bec37|Administration.gs:1746|Classroom の資料タイトル|
|0b7ec073ee382137|Administration.gs:1746|Classroom の資料本文|
|9939fcaabcbaeb86|Administration.gs:1755|トピック：Classroom トピックID|
|3aab14fd2e7035f3|Administration.gs:1755|→ （空欄）|
|5824f440038d7188|Administration.gs:1763|対象フォームを1〜100件選択してください。|
|7ba6ad7d32eee258|Administration.gs:1767|記録が更新されました。編集を開き直してください。|
|e08551745c9b5c2f|Administration.gs:1771,1805|共通文面は投稿設定の保存と同時に登録してください。|
|cc0e93025311e9c9|Administration.gs:1782|投稿設定では投稿タイトル・投稿文・トピックだけを保存してください。|
|3b3ae256c49b0fd1|Administration.gs:1786|一括登録の対象を1〜10件指定してください。|
|1153084a5031128f|Administration.gs:1789|一括登録の対象または確認内容が不正です。|
|b9ce081548374e65|Administration.gs:1816|確認後に設定・フォーム・資料・トピックが更新されました。再確認してください。|
|e416c2f962d5ed87|Administration.gs:1817|不足するトピックを作成する確認が必要です。|
|23e726984cbd002e|Administration.gs:1864|更新途中に手動変更されています。元の値または確認した値へ戻してから設定の更新を再開してください。|
|3d11d2d43ea2167a|Administration.gs:1876|更新途中に回答者権限が変更されています。フォーム画面で確認してください。|
|9a72cf250b806a74|Administration.gs:1921|列の設定が途中です。「列の設定」で再開してください。|
|c11e76c31b44525c|Administration.gs:1945|設定が変更されました。再読み込みしてください。|
|888c3e3f85899398|Administration.gs:1949|turretで作成した回答タブがありません。手動接続の回答シートにはスプレッドシートで列を追加してください。|
|eccbf2fd2d6b369a|Administration.gs:1950|回答列が変更されました。列名候補を再取得してください。|
|f4226d74cf5b780c|Administration.gs:1952|新しい列名が不正です。|
|290e6a28f4a9f629|Administration.gs:1954|回答シートの列名が重複しています。|
|e9f30570649a0171|Administration.gs:1956|評価変換表を設定してください。|
|0be1c6b76852b663|Administration.gs:1958|作成候補の列を登録してください。|
|5651bd8b45339869|Administration.gs:1960|既存列・質問列・システム列と重複しています。|
|ca6e83ddfc202112|Administration.gs:1975|列設定の記録が更新されました。状態を更新してください。|
|4956e7c9cea095cf|Administration.gs:1985|列設定の途中で管理設定が変更されました。以前の設定を確認してください。|
|23816f5de6ba9f38|Administration.gs:1987|設定データが大きすぎます。取り込み項目を減らしてください。|
|aa7984de441c6f39|Administration.gs:1997|送信履歴がある列は削除・改名できません。既存の送信シートの列名を確認してください。|
|00982a05dba4bb70|Administration.gs:2002|準備または投稿確認が途中の回答タブがあります。「フォームを準備」「資料を投稿」で状態を確認してください。|
|f3620d25969d8b85|Administration.gs:2006|更新を再開してください。|
|55ba5f9e2a0b61a2|Administration.gs:2007|回答タブが重複しています。|
|afe5f0305920731f|Administration.gs:2009|送信状態列が設定と一致しません。|
|5f84a1b23e89203d|Administration.gs:2013|見つからない質問列があります。既存の質問を選ぶか「新規作成」で追加してください。|
|a99da88d48ee048e|Administration.gs:2014|質問列が変更されました。|
|094dd4d66fda8811|Administration.gs:2019|管理情報が大きすぎます。追加列を減らしてください。|
|cb14a177b1c13921|Administration.gs:2028|対象フォームまたは質問列が変更されました。元の構成を確認してください。|
|3b7674a9885adc86|Administration.gs:2037|保存中に回答列が変更されました。|
|6bb8716955fe1486|Administration.gs:2053|列の設定が途中で中断しました。失敗した箇所を確認し、「列の設定を再開」で続けてください。|
|658c5d788b40fe17|Administration.gs:2075,2548|設定の更新を再開して完了してください。|
|e329855924a1bcc3|Administration.gs:2076|フォーム更新を完了してから列を設定してください。|
|42a08dff9cf30d1e|Administration.gs:2084|名前・送信状態などの必要な列を確認してください。|
|f6acadd9b5b0495b|Administration.gs:2087|追加する列名が重複しています。|
|1f00ad4f6e7de94f|Administration.gs:2088|システム列やフォームの質問列は追加列に指定できません。|
|2eda93eefc897ae3|Administration.gs:2095|対象の回答タブを1〜100件選択してください。|
|2376e89d024cd278|Administration.gs:2097|列名のみの設定は真偽値で指定してください。|
|ad336f793f346e0b|Administration.gs:2098|列名のみの設定では入力用の選択肢は指定できません。|
|45b9df7ccf482c66|Administration.gs:2099|追加する列を入力してください。|
|6c5984a0fe94a5e1|Administration.gs:2102|列の設定が途中です。「列の設定を再開」を実行してください。|
|7087e61e2fa35822|Administration.gs:2117|確認後に回答列や設定が変更されました。再確認してください。|
|c2976d8f58c63a05|Administration.gs:2147|列の設定中に回答列が変更されました。見出しを確認してください。|
|74be7adacffa22d4|Administration.gs:2175|追加列の保存結果を確認できません。列の設定を再開してください。|
|fac0200b7c1d8e67|Administration.gs:2202|名前の自動表示に必要な列が不足または重複しています。|
|4babf2f7a85f7abb|Administration.gs:2204|メール列と名前列は別の列を指定してください。|
|fa4a4cae4e2b7c50|Administration.gs:2226|生徒一覧の列が不足または重複しています。|
|e6a88f72618761a1|Administration.gs:2249|名前列の|
|7ac47c46cc390666|Administration.gs:2249|行に、独自の数式または名簿と異なる名前があります。既存の内容は変更していません。必要な名前を生徒一覧へ反映し、独自数式は別の場所へ保管してから再実行してください。|
|4754d7fbae82b719|Administration.gs:2258|名前の自動表示の設定と復旧を確認できません。回答タブの名前列を確認してください。|
|b33f7ba403808c97|Administration.gs:2260|名前の自動表示を設定できませんでした。名前列の数式・テーブル設定を確認してください。|
|0f1090661621848a|Administration.gs:2267|フォーム・列・設定の更新を完了してから名前の自動表示を設定してください。|
|3e8aa7b89e624048|Administration.gs:2289|複製中にひな形が変更されました。質問の対応を確認してください。|
|24013d424436bb63|Administration.gs:2292,2295|複製した質問の対応を確認できません。|
|72ab2b195c4bed74|Administration.gs:2299|回答列の反映待ちです。「準備を続ける」で再確認してください。|
|b00610128219c7ea|Administration.gs:2319|未対応のフォーム項目です。|
|b2b732554b4df8a1|Administration.gs:2364|回答列の見出しが空欄または重複しています。列名を確認してください。|
|2c160dcfd3ece2c8|Administration.gs:2376|既存の回答列を確認できません。|
|976562c004f35698|Administration.gs:2381|管理用の回答列がありません。|
|aa1e9790622081fe|Administration.gs:2384|ひな形の質問IDを取得できません。|
|fa3d085dcfcb2043|Administration.gs:2385|未対応の質問種類があります。動画・ファイルアップロードなどを含むフォームはフォーム画面で編集してください。|
|ddd2bdbc6b2dbcb9|Administration.gs:2391|ひな形と配付先の質問の対応が重複しています。|
|a8485fc738e343a4|Administration.gs:2394|質問の対応が重複しています。|
|afd96d09f481b9eb|Administration.gs:2395|質問の種類を変更する場合は、ひな形で別の質問として追加してください。|
|0540ff5f3dad9a24|Administration.gs:2396|画像の追加・差し替えは自動更新の対象外です。各フォームの画面で設定してください。初回複製では画像も引き継ぎます。|
|51bfb8def4ab669e|Administration.gs:2400,2412|追加する質問のIDが配付先と衝突しています。|
|9035931952a7a526|Administration.gs:2423,2429|分岐先のセクションがありません。|
|94db6e4a4dcc671a|Administration.gs:2436|質問IDが重複しています。|
|7ad36a8c6de7621e|Administration.gs:2441|質問名が既存の回答列・管理列と衝突しています。|
|aceb152fa4e7fcfb|Administration.gs:2494|回答列の反映待ちです。「更新を再開」で再確認してください。|
|e83b4b8cdac559a5|Administration.gs:2495|更新中に回答列が変更されました。列名を確認してください。|
|7a43f2202463f5d6|Administration.gs:2516|並べ替え対象の回答列がありません。|
|7e604f343b5cdd54|Administration.gs:2523|回答列の並べ替え結果を確認できません。「更新を再開」で再確認してください。|
|6723383ef9e3f88b|Administration.gs:2530|回答列の設定が途中です。「列の設定」の「列の設定を再開」を完了してから処理してください。|
|bd4447c1d0c56483|Administration.gs:2531|フォームの更新が途中です。「資料を投稿」の「更新を再開」を完了してから処理してください。|
|c53a018e78445123|Administration.gs:2536|フォームの準備・投稿結果の確認を完了してください。|
|68d58d3b82c3d58c|Administration.gs:2538|フォームと回答先の対応が変更されています。|
|74dc02fc2f0b878a|Administration.gs:2550|回答列の設定を再開し、完了してからフォームを更新してください。|
|51ebef37966fe719|Administration.gs:2551|フォームの更新が途中です。「更新を再開」を実行してください。|
|621937faa15b161c|Administration.gs:2554|配付済みフォームのメール収集を有効にしてください。|
|f3ab85511623d8fa|Administration.gs:2555|ひな形と配付先のテスト設定が異なります。採点履歴を保護するため更新を停止しました。|
|488566678d6224b5|Administration.gs:2556|テスト形式のフォームは正解・採点設定を完全に取得できないため、自動更新の対象外です。複製・配付は利用できます。|
|e505cd6cb36ba47a|Administration.gs:2557|配付先に未対応の質問種類があります。動画・ファイルアップロードなどを含むフォームはフォーム画面で編集してください。|
|4c3c44ae07b419b1|Administration.gs:2591|更新対象の質問がなくなりました。フォームの外部変更を確認してください。|
|8c0a04a472c952f2|Administration.gs:2624|ひな形の画像が変更されました。元の画像に戻してから再開してください。|
|3c23c39fc993b8ff|Administration.gs:2627|未対応の更新項目です。|
|193040ecb052ce0d|Administration.gs:2650,2702|フォームが更新計画と一致しません。外部での変更を確認してください。|
|cdda00e9c36191b0|Administration.gs:2660|追加した質問の結果を一意に確認できません。フォームの外部変更を確認してください。|
|160fd3b2aad5d90b|Administration.gs:2664|フォームの更新結果が計画と一致しません。外部での変更を確認してください。|
|e9ccbd0b021358c4|Administration.gs:2668|更新を分割して保存しました。「更新を再開」で続きを反映してください。|
|cd7c18c61353f306|Administration.gs:2674|確認後にフォーム・回答列が更新されました。変更内容を再確認してください。|
|cd9e863aa20f8cfa|Administration.gs:2699|フォームの更新結果を確認できません。「更新を再開」で照合してください。|
|bc8bcdcd88d1bc34|Administration.gs:2736|日時はタイムゾーンを含む正しい形式で指定してください。|
|3b5ef8a7f633e7f7|Administration.gs:2739,2741|日時が不正です。|
|2e708139833ff21c|Administration.gs:2742|未来の日時を指定してください。|
|f0e69859d472a2ac|Administration.gs:2752|受付終了日時は資料の公開予定より後にしてください。|
|525fa4fe3e9d466f|Administration.gs:2753|受付終了日時は受付開始より後にしてください。|
|b3d8e80ded780b5c|Administration.gs:2765|フォームの受付を開始できませんでした。|
|fbff36353eb60c65|Administration.gs:2781|フォームの受付を停止できませんでした。|
|840aa322f925415e|Administration.gs:2795|対象を1〜100件指定してください。|
|6ecaacd96d8c3d4b|Administration.gs:2796|登録する日時の形式が不正です。|
|ac0a89cd871dfcdf|Administration.gs:2799|対象の更新情報がありません。状態を更新してください。|
|e7a167db845a32a0|Administration.gs:2803|フォームの準備・更新・投稿結果の確認を完了してください。|
|e85745f78b05d034|Administration.gs:2809|管理情報が大きすぎます。|
|872000358ba14085|Administration.gs:2821|資料の状態を確認できません。投稿結果を照合してください。|
|2bc99f998245112b|Administration.gs:2822|資料IDが一致しません。|
|0d7bf15975293d4f|Administration.gs:2848|記録が更新されました。最新の状態を確認してください。|
|6f3399e1b27c9e73|Administration.gs:2849|一括投稿できる状態ではありません。フォームの準備と投稿状態を確認してください。|
|90741eb3726b9106|Administration.gs:2850|設定の更新が途中です。「設定の更新を再開」を完了してください。|
|dc730e14c7b3028f|Administration.gs:2851|フォームの更新が途中です。「更新を再開」を完了してください。|
|6ebe0fa7894f50be|Administration.gs:2853|投稿状態を確認してください。|
|4365dd124aaa5c64|Administration.gs:2863|受付終了日時を過ぎています。終了予約を変更・取消してください。|
|2fdc49727b1bae2b|Administration.gs:2866|フォームの準備を完了してください。|
|d7283c2fb2b7fd32|Administration.gs:2873|受付終了の予約がありません。|
|9fe74cd969d47465|Administration.gs:2876|削除対象の投稿がありません。|
|129e449e79e5d0ef|Administration.gs:2879|投稿タイトルと投稿文の「設定を保存」を押してから投稿・予約してください。|
|4dd218e9fa100f62|Administration.gs:2880|フォームの準備が完了していません。|
|9712c7c4a7e45c18|Administration.gs:2881|投稿済み・予約済み、または投稿結果の確認待ちです。投稿結果を照合してください。|
|efbae71bd4033b23|Administration.gs:2882|予約を変更できません。公開状態・投稿結果を照合してください。|
|e723b401c5d81280|Administration.gs:2883|資料の予約がありません。|
|e084fbb40e3cac2d|Administration.gs:2884|受付終了日時を過ぎています。終了予約を変更・取消してから受付を開始してください。|
|0081965d8204d265|Administration.gs:2889|資料はすでに公開または削除されています。投稿結果を照合してください。|
|c5f2f963329859a7|Administration.gs:2893|公開予約が変わりました。投稿状態を確認してください。|
|e82a6d567e4740fc|Administration.gs:2900|操作が不正です。|
|4025e85aae863441|Administration.gs:2917|確認後に内容が更新されました。再確認してください。|
|9d4c7361c73c7072|Administration.gs:2918,3015|フォームのメール収集が「確認済み」であることを確認してから実行してください。|
|130211245ed53dd2|Administration.gs:2928|記録が更新されました。状態を更新して投稿結果を照合してください。|
|7598325fcd2a068b|Administration.gs:2992|対象を1〜|
|dbfc277eec899015|Administration.gs:2992|件指定してください。|
|bc2bdcc5bfa291a2|Administration.gs:2996|一括投稿の対象または操作が不正です。|
|328572be0662b3ff|Administration.gs:2997|一括投稿の対象が重複しています。|
|d2e7d47f1c06f610|Administration.gs:3051|投稿結果を一意に照合できません。Classroomで確認してください。自動では再投稿しません。|
|a0e47e68377a620c|Administration.gs:3057|投稿が残っています。対象を確認して削除を再実行できます。|
|bf92c790bdbcd734|Administration.gs:3137|採点テンプレ作成画面が見つかりません。Scoring.html を更新してください。|
|322880a57d2e6e09|Administration.gs:3139|管理画面|
|6a32d63cf4292a42|Administration.gs:3139|採点画面|
|40b22a42dfc68c62|Administration.gs:3144|共通スタイルが見つかりません。Setting.html を更新してください。|
|306196c4e920784d|Administration.gs:3282|既存の運用に接続済みです。別の運用は別のGASプロジェクトで作成してください。|
|6759685da9e6215a|Administration.gs:3286|運用名を1〜100文字で入力してください。|
|62cda4dfe9fb0ae3|Administration.gs:3288|前回の作成結果を確認してください。Driveに作成されたスプシを確認し、重複作成を避けてください。|
|518ae040c4f85a2c|Administration.gs:3304|新しい運用名を1〜100文字で入力してください。|
|a821ab2b743c20b0|Administration.gs:3314|確認後に設定が更新されました。|
|61f2d4ea8865248f|Administration.gs:3317|複製先の初期化結果を確認してください。新しい回答を消さないよう、初期化を自動で繰り返しません。|
|5f50b5aacb9ec518|Administration.gs:3318|複製結果をDriveで確認してください。自動では再複製しません。|
|d747f2d590c01746|Administration.gs:3322|複製したスプシIDを確認できません。Driveで作成結果を確認してください。|
|e2f63fd5b8520238|Administration.gs:3325|複製元は変更できません。複製先IDを確認してください。|
|b43cb9df2732cc08|Administration.gs:3327|複製先のIDが一致しません。Driveで確認してください。|
|7271ccb5d39484a4|Administration.gs:3346|複製先の対象タブが変更されました。|
|d0261dcb6fcdbb7d|Administration.gs:3357|次期コピーの初期化を停止しました。複製先の名簿・残ったタブ・新回答を確認してください。|
|462daede90da7006|Administration.gs:3580|送信エラー|
|81bb733657b2a250|Administration.gs:3580|反映〇|
|ad42a63341ace44b|Administration.gs:3907|現在の設定を表示できないため、入力欄は空です。空欄を保存済み設定とみなさないでください。|
|045f7110dbd7f1cb|Administration.gs:3956|確認用|
|2b122699b383f61c|Administration.gs:3966|自動実行の情報を読み取れません。Apps Scriptのトリガー画面で状態を確認してください。|
|4ee12536b04ab6ce|Administration.gs:3979|シートの準備|
|7e0d8a8963eeaf49|Administration.gs:3979|必要なシートを作成済み|
|b08b4f21053dbba5|Administration.gs:3979|最初に管理用シートを準備します|
|b8c8173a0ba3c4a6|Administration.gs:3980|クラスの選択|
|6a43c38612c0366f|Administration.gs:3980|クラスを選択中|
|e5e979dbf8faa6c2|Administration.gs:3980|一覧を取得し、Classes の「Sync (1)」に 1 を入力します|
|c0181288eaa79801|Administration.gs:3981|生徒の取得|
|aa2b6354c5107d98|Administration.gs:3981|名の名簿を取得済み|
|f2ac23f8ddfb61d4|Administration.gs:3981|対象クラスの生徒一覧を取得・確認してください|
|fac56ce4d598cdd3|Administration.gs:3982|回答先|
|0b6aed2beeeb2690|Administration.gs:3982|回答先を登録済みです。|
|dbe409764a54dcb9|Administration.gs:3982|「フォームを準備」で回答先を自動接続します|
|57f8b1220a713bf9|Administration.gs:3983|クラスとの対応|
|824fb75f96638838|Administration.gs:3983|生徒一覧を取得すると、対応表（Response mapping）が必要か確認できます|
|2e55b31425d6db12|Administration.gs:3983|任意。同じ生徒が複数クラスにいなければ省略できます|
|28203fddd083dc4c|Administration.gs:3983|件を割り当て済み|
|e532b37c919f3e47|Administration.gs:3983|対応表（Response mapping）で各フォームの送信先クラスを選んでください|
|b56cb4626d7d5a90|Administration.gs:3984|列と取り込み項目|
|0919f7ed6cfa8307|Administration.gs:3984|項目を登録済み|
|1d2b7869e6dff6e8|Administration.gs:3984|フォームの列と、その用途を指定します|
|26c6a42a2b6fbac2|Administration.gs:3985|返信本文|
|2630ed31c521819c|Administration.gs:3985|本文を登録済み。プレビューで内容を確認できます|
|6970fa0034e15db0|Administration.gs:3985|送る文面を作成します|
|c2f1808f3973b657|Administration.gs:3986|自動実行|
|6dbc11eca1e38f87|Administration.gs:3986|管理トリガーを設定済み。自動実行画面で稼働状態を確認してください|
|5390c2ba3780a693|Administration.gs:3986|希望の時間帯を選び、確認して開始します|
|0f6e8d7c66c3b4b3|Administration.gs:3991|列の設定が途中です。列の設定を再開してください。|
|949db127a43a3eab|Administration.gs:3996|フォームを準備|
|2de1bcd2d8b7616b|Administration.gs:3996|資料を投稿|
|b6ded5666ffe3130|Administration.gs:3996|フォームの履歴を確認できません。該当手順で再取得してください。|
|0a1fca098e2b247b|Administration.gs:4001|保存済み設定の読み込みに失敗しました。内部バックアップから表示した設定と設定JSONを確認してから保存してください。|
|a0e38a1de51431f9|Administration.gs:4022|設定の復旧が必要|
|e45b272571b0a0b5|Administration.gs:4022|保存または読み取りに問題があります。|
|9bb42a9ab3ab38be|Administration.gs:4023|投稿結果を確認する|
|4a4ab7653ddb41d5|Administration.gs:4023|自動再送を止めている行です。|
|de38a425c5e730f5|Administration.gs:4023|「管理」の送信記録から投稿を確認します。投稿済みなら記録だけ修正し、未投稿と確認できた場合だけ再送してください。|
|4468db6a2567c678|Administration.gs:4024|送信できなかった行|
|b11372b00b5b4bdb|Administration.gs:4024|宛先や権限などの確認が必要です。|
|36980f1fa009d43b|Administration.gs:4024|エラーシートの原因を解消し、宛先・本文と未投稿を確認してから対象の送信状態を「未」に戻します。|
|39246d968c2569de|Administration.gs:4026|旧評価データの移行で準備できなかった行|
|881b4b43e730c7b9|Administration.gs:4027|生徒・対応表（Response mapping）・本文を確認してください。|
|1a0ea094426dc075|Administration.gs:4027|設定診断で原因を確認し、修正してください。既存の送信行がある場合は先に照合し、旧評価データ（Grade data）の該当行の処理状態（Processing status）を空欄にして本文を再生成します。|
|ee671edcdf2a8aa6|Administration.gs:4030|元フォームへの書き戻しの記録|
|f295891f808df539|Administration.gs:4031|過去の失敗ログです。すでに復旧済みの場合も残ります。|
|fc4d3d41d741db8d|Administration.gs:4031|元フォームのシート名・状態列・アクセス権を確認し、「送信データを準備」を実行すると、照合できた送信行の状態を回答タブに反映します。|
|b154820153b50895|Administration.gs:4032|エラー履歴|
|4a2c0e574d3ac04f|Administration.gs:4032|過去のログ件数です。現在の未解決件数とは異なります。|
|629de0cd7cc43e0d|Administration.gs:4032|日時と対象行を照合してください。ログのクリアだけでは原因や送信状態は修復されません。|
|dd976d430f238ee3|Administration.gs:4037|履歴の形式|
|45f02c7a754e0e09|Administration.gs:4046|定期メールは要確認|
|8b0a823052831330|Administration.gs:4046|自動実行で宛先・時間帯と直近の結果を確認してください。|
|4fe2338f29e9f7c9|Administration.gs:4048|直近の自動実行を確認|
|14398ccf7ea736ea|Administration.gs:4049|処理ごとの直近の実行に失敗・要確認の記録があります。|
|a506c883beaee62a|Administration.gs:4049|自動実行画面の実行結果とApps Scriptの実行履歴を確認し、対象行とエラーを照合してください。|
|6687bbd0288c71a3|Administration.gs:4051|実行履歴を読み取れません|
|8676061bee69c3ba|Administration.gs:4051|履歴の保存内容を確認できません。|
|1817a61c533e940f|Administration.gs:4051|Apps Scriptの実行履歴から直近の処理結果を確認してください。|
|c06fae919f9ecac2|Administration.gs:4060|設定が変更されました。再読込してから診断してください。|
|7f7773f1b01aa78f|Administration.gs:4286|自動実行を開始する準備ができていません。|
|d2c7437cf9eff745|Administration.gs:4287|設定の復旧と確認が必要です。|
|a2f343c679c5dbea|Administration.gs:4287|を確認してください。|
|3fab6fa8ef0f751e|Administration.gs:4294|対象のシート操作が不正です。|
|fc0cb58ab5221e26|Administration.gs:4296|シートがありません。先に該当手順で作成してください。|
|31e36a2b1619062b|Administration.gs:4308|未対応の操作です。|
|ac62a7b56258574d|Administration.gs:4314|操作内容の確認が必要です。|
|797e182b6abaa2d3|Administration.gs:4424|保存済みのひな形フォームURLがありません。「フォームを準備」でひな形からフォームを作成してください。|
|b34555898f1e818b|Administration.gs:4441|設定ファイルの種類を選んでください。|
|3da42e222d6bc697|Administration.gs:4446|設定JSONは1MiB以内にしてください。|
|6f62fe1f0cee3c7d|Administration.gs:4448,4528|JSONを読み取れません。書き出したファイルを選んでください。|
|af554169f6ed5cd3|Administration.gs:4449,4529,4682,4683|設定JSON|
|f8193279768d23dc|Administration.gs:4450|設定JSONの種類を判定できません。turretから書き出したファイルを選んでください。|
|5e23d971e2e39b26|Administration.gs:4485|設定ファイルが大きすぎます。個別の出力、または内容の整理を行ってください。|
|23a570ad812bd750|Administration.gs:4493,4496|採点設定|
|ae8ed274ca2abc31|Administration.gs:4515,4516|採点テンプレパック|
|40d570aa16ab41ee|Administration.gs:4526|管理設定JSONは128KiB以内にしてください。|
|5db021c584f71b82|Administration.gs:4526|設定JSONは1MiB以内にしてください。|
|9dfc81290a352972|Administration.gs:4532|一括設定JSON|
|cae80611fe1dad10|Administration.gs:4533|未対応の一括設定JSONの形式またはバージョンです。|
|caec117fcd05c380|Administration.gs:4538|採点設定で選択したテンプレートがパッケージにありません。|
|e8cb23c8f6ec4f37|Administration.gs:4608|確認後にファイルまたは設定が変更されました。再読み込みしてから適用してください。|
|d027c796ef5dbe53|Administration.gs:4614,4742|別の管理者が自動実行を管理しています。同じ管理者アカウントで設定を適用してください。|
|5528bcf6635815e5|Administration.gs:4615,4744|設定JSONを適用する前に、自動実行を停止してください。|
|9b56a9fe20820033|Administration.gs:4618|管理設定はUTF-8で8,000バイト以内にしてください。|
|cb885c83ad3f9d7d|Administration.gs:4624|採点テンプレートに不正な条件があります。|
|3501f60351e4f1ac|Administration.gs:4641,4757|ひな形フォームURLの保存を確認できません。|
|7756281f0acdecba|Administration.gs:4647|採点設定の保存を確認できません。|
|73509132ac62e55c|Administration.gs:4655|復元値が一致しません|
|791f27aa68c451c3|Administration.gs:4660|設定JSONの適用に失敗し、復旧も完了していません。自動実行を停止し、設定JSONと内部設定を確認してください。|
|abc8e391dbe65710|Administration.gs:4669|オブジェクトで指定してください。|
|401075cb637834ed|Administration.gs:4674|設定に未対応の項目があります。|
|34848f939b974f62|Administration.gs:4679|設定JSONは128KB以内のテキストで指定してください。|
|0d3a30de682a6e6d|Administration.gs:4681|JSONを読み取れません。設定書き出しで作成したファイルを選んでください。|
|fbc9544c72475ae4|Administration.gs:4685|未対応の設定ファイル、またはバージョンです。|
|246c206e26524fd0|Administration.gs:4686|接続先を含む設定か指定されていません。|
|55abd7f015caf2b2|Administration.gs:4687|新しい設定JSONでは接続先を個別に選んでください。|
|1a12b72db0eb4cd1|Administration.gs:4689,4693|設定|
|a50fffaa978d5fa7|Administration.gs:4695|設定の項目がありません:|
|7235c8b3d30a8abf|Administration.gs:4697|取り込み項目fieldsは配列で指定してください。|
|e7d68a3a247aa61e|Administration.gs:4699,4700|取り込み項目|
|548ecc95d648d7cd|Administration.gs:4703|フォームURLと通知先は配列で指定してください。|
|344d1de0649944b9|Administration.gs:4706|通知先メールは配列で指定してください。|
|8b07a5f536d65076|Administration.gs:4708,4709|自動実行時間|
|b170924697dad73d|Administration.gs:4726|フォーム回答スプレッドシートのURL|
|7b8840a2a57105cd|Administration.gs:4727|ひな形フォームのURL|
|d203795bd138adb5|Administration.gs:4728|通知先メール|
|2fec3e3babe04d37|Administration.gs:4729|取り込み項目|
|0385e0a155d0602b|Administration.gs:4729|件／本文|
|be18541364516312|Administration.gs:4729|文字／|
|5be164edd1178728|Administration.gs:4730|も置き換えます|
|74a71d17ed3fd30e|Administration.gs:4730|フォームのURL・通知先メールは保持します|
|478150f2e060ff34|Administration.gs:4732|適用しても自動実行は開始しません。実行中の自動処理がある場合は、先に停止してください。|
|08e5a7e7147e6fc2|Administration.gs:4739|設定が変更されました。再読込してから適用してください。|
|3dd9fc1e0a88ef22|Administration.gs:4763|ひな形フォームURLの復元にも失敗しました。設定を確認してください。|
|b80c21d1e46e0f24|Administration.gs:4766|希望時刻の復元にも失敗しました。再読込して自動実行設定を確認してください。|
|4a2a60337790ea19|Administration.gs:4770|設定JSONを適用しました。自動実行は開始していません。各手順の設定を確認してください。|
|cbdebd84de490a29|Administration.gs:4794|受付終了タイマーの登録情報を読めません。|
|dbe7dfcdd5c24357|Administration.gs:4795|受付終了タイマーの登録情報が不正です。|
|4cbdc328ecccdeba|Administration.gs:4801|別の運用の受付終了タイマーです。|
|8f6f606295cca51b|Administration.gs:4811|受付終了タイマーの作成結果が未確認です。Apps Scriptの未登録トリガーを確認してから修復してください。|
|78b4b3ee11056417|Administration.gs:4817|受付終了タイマーの保存結果が未確認です。状態を更新してください。|
|4fcb296d751b775c|Administration.gs:4862|フォームが受付中のままです。|
|005a50667afbf401|Administration.gs:4908|別の運用の回答トリガーが登録されています。|
|9a9cf76e5f418c6d|Administration.gs:4911|回答トリガーの作成結果を確認してください。Apps Scriptで残った未登録トリガーを確認・削除してから再実行してください。|
|f7a8952ec6bc9906|Administration.gs:4950|自動実行の時刻設定が不正です。|
|867f4d6cc58b20db|Administration.gs:4953|時刻は0〜23の整数で入力してください。|
|bf5ea115cf5952e7|Administration.gs:4956|リマインダーの有効・無効を選択してください。|
|139e8cd6b7e66485|Administration.gs:4958|時間帯は送信データ準備、送信、リマインダーの順に重ならないよう設定してください。|
|1a76efc316eb1cce|Administration.gs:4960|通知詳細の設定が不正です。|
|de98bceab960cf6a|Administration.gs:5009|自動実行の保存結果を確認できません。画面を再読込して状態を確認してください。|
|e0ccbb1d7737c316|Administration.gs:5013|自動実行の設定を保存できませんでした。「状態を更新」で設定内容と稼働状況を確認してください。|
|48935e6b42fce3e0|Administration.gs:5018|自動実行の設定が別の操作で変更されました。画面を再読込してください。|
|cb7a5687d47e9b33|Administration.gs:5023|別の管理者が自動実行を管理しています。同じ管理者アカウントで操作してください。|
|b2d1bd77e3c00023|Administration.gs:5047|通知先メールアドレスを確認してください。|
|b7fc780743474352|Administration.gs:5145|画面を開いた後に送信設定が変更されました。再読込して内容を確認してください。|
|4c2737f7b2bb28fe|Administration.gs:5154|通知の運用先を確認してください。|
|30534be6aad2229e|Administration.gs:5157|旧トリガーの置換確認が必要です。対象を確認してから切り替えてください。|
|0bf5d0d3d94be9f4|Administration.gs:5166|自動実行トリガーの作成に失敗しました。新しいトリガーは有効化していません。画面を再読込してください。|
|9724e7713e831c8c|Administration.gs:5171|旧トリガーを一部削除できませんでした。新しい自動実行は有効化していません。削除済みの旧時間帯は復元できないため、残った旧トリガーを確認して切り替えを再実行してください。|
|de36f97f39cdc0f2|Administration.gs:5229|処理が完了しました。処理対象の状態とエラーシートも確認してください。|
|706bdc283f589702|Administration.gs:5229|処理に失敗しました。Apps Scriptの実行履歴とエラーシートを確認してください。|
|3afc91603f964f1c|Administration.gs:5237|送信成功：|
|e282d2ca65929154|Administration.gs:5237|件、エラー：|
|f185d2427b14ca32|Administration.gs:5237|件、要確認：|
|3d61117166f263c4|Administration.gs:5237|件。送信シートとエラーシートで確認してください。|
|0ecb4a52135ff56e|Administration.gs:5242|定期メールを送信しました。|
|a3dd893d36d97e45|Administration.gs:5242|通知対象なし（0件）。|
|bf1675306a78a1e9|Administration.gs:5242|送信結果不明のため同日中の再送を止めています。|
|d52ea9b751d2a041|Administration.gs:5245|ロック競合のため未実行です。|
|6c63c13f1d6d2fca|Administration.gs:5247|完了|
|a7d7baba28feb181|Administration.gs:5247|件、保留|
|409c7d456bb86ddb|Administration.gs:5247|件、|
|16b6009d04ef2ffa|Administration.gs:5248|当日の準備が未実行です。|
|785946a7432d945a|Administration.gs:5279|日付が変わったため当日の再開を停止しました。未着手|
|d50fbc7823a123de|Administration.gs:5279|件。|
|09154ce479dae542|Administration.gs:5294|日付変更|
|1f99c33186f0fa44|Administration.gs:5302|再試行の予約に失敗しました。|
|52c0f2437f652aca|Administration.gs:5344|ロック競合のため未実行です。|
|e47d5b48038cc3cd|Administration.gs:5350|再試行の上限です。|
|ae688e698ef2e8b1|Setting.html:4,660|自動送信の設定と管理|
|109eedce84479c2c|Setting.html:660|管理メニュー|
|bb710d142533955a|Setting.html:670|設定の手順|
|bd59fed4c8b6f93c|Setting.html:660|採点画面|
|97c6f76da6139ed4|Setting.html:660|運用スプレッドシート|
|eb01ce50cc5e7f37|Setting.html:660|設定を保存・出力|
|ef0fd13e9febbea3|Setting.html:660|状態を更新|
|d877170afe2ed7b0|Setting.html:660,698|閉じる|
|94ce03a76a42502a|Setting.html:660|設定|
|e825b1e8bf4f9cb0|Setting.html:660|管理|
|29ce302d5ded9bd8|Setting.html:660|成績出力|
|7942e7d5f0ab8cf0|Setting.html:670|セットアップガイド|
|45a44a97b0267f10|Setting.html:671|途中まででも保存できます。|
|bc448723894df06f|Setting.html:671|毎日の操作は必要ありません。|
|9698cce069ffba92|Setting.html:671|設定とシートの状態を読み込んでいます…|
|99c5e181bf314fc4|Setting.html:674|保存済みの設定を確認しています|
|abbbaccd430d2c1d|Setting.html:678|MIT License|
|ab61888e2947d9a4|Setting.html:688|The above copyright notice and this permission notice shall be included in all|
|707713f571bab8b6|Setting.html:691|THE SOFTWARE IS PROVIDED|
|770367c2693d0d3d|Setting.html:696|OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE|
|c495f0cbd7f91da3|Setting.html:700|対象と影響を確認しました|
|3e5d3a2e05e82412|Setting.html:700|キャンセル|
|2666097d471d80da|Setting.html:700|実行する|
|ea51e254519fde46|Setting.html:716|件|
|87231cffee496a9f|Setting.html:823|回答表示を修復|
|d9c4c7a8c74d4f61|Setting.html:823|自動修復|
|960729f2fc7d4221|Setting.html:823|記録修正|
|1569009e26b00719|Setting.html:823|再送完了|
|18868e560caa358f|Setting.html:1105|管理|
|7dd9d69176577dbb|Setting.html:2474|Classroom|
|3713e51325227102|Setting.html:2621|年|
|277b2bbd65a358db|Setting.html:2621|月|
|778bc4aca5b4b82a|Setting.html:3343|日付不明|
|40f6b1492564f1df|Scoring.html:6|採点くん|
|fb441611fc99c53f|Scoring.html:483|講評・改善点|
|ec6fb211a4351d2f|Scoring.html:1968,3330|出力|
|44dc3f8930e28c7c|Scoring.html:2060|合計|
|153e538a43f81ff0|Scoring.html:3566|数値、&amp;gt;1、&amp;gt;=2、&amp;lt;3、&amp;lt;=2 を指定できます。空欄は条件なし。同じ行の条件はすべて満たす必要があります。点数未入力と0は区別します。|
|cca771cb2c2e6c55|Scoring.html:3566|条件に一致したときの文言です。空欄なら次の行を調べます。一致する文言がなければ空欄にします。{枠1}〜{枠5} と {合計} で点数を差し込めます。|
|86e915ca51546d6e|Scoring.html:3622|枠1|
|e7fbfec751c9699e|Scoring.html:3622|枠2|
|1f2273588e977cdf|Scoring.html:3622|枠3|
|4f22179dc42cfacb|Scoring.html:3622|枠4|
|34f4b3866f7ef834|Scoring.html:3622|枠5|
|c3b664bf1560753a|Scoring.html:3622|出力1|
|d36dece939204f76|Scoring.html:3622|出力2|
|c24e68d3d5ca79dd|Scoring.html:3622|出力3|

## 追加の監査記録

|ID|照合値|版|Neon|Opus|採否|
|---|---|---|---|---|---|
|sheet.mappingCreated|c74413f4ad6d9577|43462b8|承認|承認|採用|
|sheet.classFallback|5a6e831603ffd389|43462b8|承認|承認|採用|
|sheet.pasted|3a65ef0ac55048a8|43462b8|承認|承認|採用|
|setting.configApplied|9c0a8cb242a86168|43462b8|承認|承認|採用|
|setting.templateApplied|f994facbd7c5b9a0|43462b8|承認|承認|採用|
|setting.responseRepair|129d9cb1e1fa838d|5d3c034|承認|承認|採用|
|sheet.clearConfirm|3ed57cbc619a6649|43462b8|承認|承認|採用|
|sheet.evaluationMissing|5459a693a6b99cc6|5d3c034|承認|承認|採用|
|sheet.evaluationEmpty|82b57583852cfc10|5d3c034|承認|承認|採用|
|sheet.evaluationCleared|9f00e6a612d113e7|5d3c034|承認|承認|採用|
|sheet.evaluationConfirm|0572646bf46ae14b|5d3c034|承認|承認|採用|
|sheet.sendMissing|e82e414e635062ef|43462b8|承認|承認|採用|
|sheet.sendEmpty|0552cb6fdb0fc65e|43462b8|承認|承認|採用|
|sheet.sendCleared|3ae28c49251226eb|43462b8|承認|承認|採用|
|sheet.sendConfirm|3599ea86d810723b|43462b8|承認|承認|採用|
|sheet.errorsMissing|4ee70a91ef1b2ef2|5d3c034|承認|承認|採用|
|sheet.errorsCleared|7e737e5f0bc7ecb5|5d3c034|承認|承認|採用|
|sheet.errorsConfirm|f478d0fdd604887c|5d3c034|承認|承認|採用|
|notification.legacy|6e333c55007c3e16|43462b8|承認|承認|採用|
|sheet.failure.empty|2b515626c9f41aee|43462b8|承認|承認|採用|
|sheet.failure.mapping|e150ddcccb0fb46c|5d3c034|承認|承認|採用|
|sheet.failure.missing|c63979c0ab59dbb7|43462b8|承認|承認|採用|
|sheet.failure.excluded|0696b010d8553ad6|43462b8|承認|承認|採用|
|sheet.failure.id|e4cde0720274e979|43462b8|承認|承認|採用|
|sheet.failure.blank|e7897a03b7d6d783|43462b8|承認|承認|採用|
|sheet.failure.required|ad27d5bbf930ef2c|43462b8|承認|承認|採用|
|sheet.failure.origin|e7774c46d6abc36b|43462b8|承認|承認|採用|
|sheet.failure.duplicate|c7e771ea8bc93704|43462b8|承認|承認|採用|
|sheet.failure.source|751a9d39ca5f3af0|43462b8|承認|承認|採用|
|sheet.failure.roster|212e68ddaf19c52b|43462b8|承認|承認|採用|
|sheet.failure.changed|e68eb31694f57629|43462b8|承認|承認|採用|
|sheet.failure.duplicateHeader|2082676d79a89874|43462b8|承認|承認|採用|
|sheet.failure.missingHeader|590cd881b66570a2|43462b8|承認|承認|採用|
|sheet.failure.record|e71d7861aaf167a3|5d3c034|承認|承認|採用|
|sheet.failure.retry|4002012141f3eafa|5d3c034|承認|承認|採用|
|sheet.failure.denied|1d9e2e8eb63af1fc|5d3c034|承認|承認|採用|
|sheet.failure.unknown|d344f9063185b15f|5d3c034|承認|承認|採用|
|sheet.failure.update|7646bd63b9cd89ea|5d3c034|承認|承認|採用|
|sheet.failure.response|dcb68f493bf4f82c|43462b8|承認|承認|採用|
|setting.newReflection|5136e2d0cbec7f6d|5d3c034|承認|承認|採用|
|setting.newResponses|b8dee2aaf244aa16|5d3c034|承認|承認|採用|
|setting.newEmail|faadcc5693905b7f|5d3c034|承認|承認|採用|
|setting.newName|94b8af7d98512a88|5d3c034|承認|承認|採用|
|setting.newStatus|90e3073f7f792a60|5d3c034|承認|承認|採用|
|notification.alertSubject|90e689c3c6cef6ed|43462b8|承認|承認|採用|
|notification.CONFLICT|431245a40b9c69df|43462b8|承認|承認|採用|
|notification.failed|2dbd458456287c18|43462b8|承認|承認|採用|
|notification.ownerNext|16dd7ce74bc433a5|43462b8|承認|承認|採用|
|notification.asOf|9407c2387193f4f3|43462b8|承認|承認|採用|
|notification.totals|80b2cf620ba1dbd8|43462b8|承認|承認|採用|
|notification.attention|460eff4310b19276|43462b8|承認|承認|採用|
|notification.fallbackClass|1382609249aa44b5|43462b8|承認|承認|採用|
|notification.separator|9a6e0c854ea846ca|43462b8|承認|承認|採用|
|notification.grade|36fdb6fc20b2b280|43462b8|承認|承認|採用|
|notification.waitingAuto|3185f116dd827e82|43462b8|承認|承認|採用|
|notification.verifyAuto|c84adbdf90bc0763|43462b8|承認|承認|採用|
|notification.automation|b34556dbcfaadc51|43462b8|承認|承認|採用|
|notification.limited|c0093f8bf573faab|43462b8|承認|承認|採用|
|notification.previous|7cc7ce8e36f213a2|43462b8|承認|承認|採用|
|notification.conflict|c1ff9ae44bdac030|43462b8|承認|承認|採用|
|notification.action.conflict|5d5d99052d527b73|43462b8|承認|承認|採用|
|notification.verify|ef1b9c3959ea57ad|43462b8|承認|承認|採用|
|notification.action.verify|7bf0901557ff88b0|43462b8|承認|承認|採用|
|notification.unknown|ba25227e06cd2fb5|43462b8|承認|承認|採用|
|notification.error|f8511fa7c0c0a8b0|43462b8|承認|承認|採用|
|notification.action.error|8489366bc7ce777f|43462b8|承認|承認|採用|
|notification.save|85a19b8913cc8b09|43462b8|承認|承認|採用|
|notification.action.save|c8df3a613c7fbe4f|43462b8|承認|承認|採用|
|notification.duplicate|f90baa9da92a9f0c|43462b8|承認|承認|採用|
|notification.action.duplicate|1c969e2cf3630533|43462b8|承認|承認|採用|
|notification.date|943739f677912e3a|43462b8|承認|承認|採用|
|notification.action.date|b72aa91a790e0eba|43462b8|承認|承認|採用|
|notification.mapping|b39621e336285536|43462b8|承認|承認|採用|
|notification.action.mapping|b983ef08bdf3711b|43462b8|承認|承認|採用|
|notification.roster|1d9633249cbd09fa|43462b8|承認|承認|採用|
|notification.action.roster|96cd2cd9a4bc5783|43462b8|承認|承認|採用|
|notification.body|abc10e91018ed342|43462b8|承認|承認|採用|
|notification.action.body|5d9021135fb4be47|43462b8|承認|承認|採用|
|notification.header|ec46af469dbfe655|43462b8|承認|承認|採用|
|notification.action.header|ed689cc1aefd7fb6|43462b8|承認|承認|採用|
|notification.other|433d1b4c8f9ffac9|43462b8|承認|承認|採用|
|notification.action.other|258cddefbdda5d09|43462b8|承認|承認|採用|
|notification.publication|1b0b574669ced3ae|43462b8|承認|承認|採用|
|notification.action.publication|dde242bb0876cac7|5d3c034|承認|承認|採用|
|notification.orphan|01454ad2f6b90735|43462b8|承認|承認|採用|
|notification.action.orphan|d5bc84e23af3db9a|43462b8|承認|承認|採用|
|notification.failures|9575cb520725b852|43462b8|承認|承認|採用|
|notification.action.failures|f050eba35560b8d8|43462b8|承認|承認|採用|
|notification.ungraded#one|cf2d2720b9c9fc1c|43462b8|承認|承認|採用|
|notification.ungraded#other|1d0b0f174d631d0a|43462b8|承認|承認|採用|
|notification.waiting#one|dde3dabba7f1a8bf|43462b8|承認|承認|採用|
|notification.waiting#other|da00af5161a82bc9|43462b8|承認|承認|採用|
|notification.review#one|2fe05cc3fa0087e1|43462b8|承認|承認|採用|
|notification.review#other|6498b6e4bc0e8aca|43462b8|承認|承認|採用|
|notification.sets#one|ad31e896e693c9be|43462b8|承認|承認|採用|
|notification.sets#other|3032887714fe1129|43462b8|承認|承認|採用|
|notification.count|23c9c5c525ea82a6|43462b8|承認|承認|採用|
|sheet.menu.admin|3fe2916b8bf63d24|43462b8|承認|承認|採用|
|sheet.menu.grading|b0c0be9d672f7597|43462b8|承認|承認|採用|
|sheet.menu.templatesLink|265b45f3047de3fa|43462b8|承認|承認|採用|
|sheet.menu.active|b869584afb202fce|43462b8|承認|承認|採用|
|sheet.menu.opening|6d3b704b3594c1cd|43462b8|承認|承認|採用|
|sheet.menu.open|91a4bf19f60c914e|43462b8|承認|承認|採用|
|sheet.menu.url|0c8ce457c58b8458|43462b8|承認|承認|採用|
|sheet.menu.copy|19fcfffeca92a376|43462b8|承認|承認|採用|
|sheet.menu.copied|2adb50f978228b0f|43462b8|承認|承認|採用|
|sheet.menu.manual|5ad0c1c382915b0b|43462b8|承認|承認|採用|
|sheet.menu.blocked|8ac7c3ab604817b7|43462b8|承認|承認|採用|
|sheet.menu.connected|935cbadfca652fa0|43462b8|承認|承認|採用|
|sheet.menu.deploy|4c1bfb1039c571b9|43462b8|承認|承認|採用|
|sheet.menu.access|89f0f01e8ef2f372|5d3c034|承認|承認|採用|
|sheet.menu.owner|69fcfab9d95da630|43462b8|承認|承認|採用|
|sheet.menu.gradeFailed|9747f2cdb369dca5|5d3c034|承認|承認|採用|
|sheet.menu.gradeUnknown|39da13dc11a0e9d7|5d3c034|承認|承認|採用|
|sheet.menu.count|7d4891e1b151adca|43462b8|承認|承認|採用|
|sheet.menu.none|0d61a9e205b56b80|43462b8|承認|承認|採用|
|sheet.menu.refresh|264da9c8c7fa6f9e|43462b8|承認|承認|採用|
|sheet.menu.selectColumns|adf2c88ce9988ae6|43462b8|承認|承認|採用|
|sheet.menu.responses|b50a00dbadf231e9|43462b8|承認|承認|採用|
|sheet.menu.excluded|0ddf9127799db4da|43462b8|承認|承認|採用|
|sheet.menu.mappings|50b0e89af920f4ac|43462b8|承認|承認|採用|
|sheet.menu.repeat|c217b0a800d219bd|43462b8|承認|承認|採用|
|sheet.menu.extraRow|aef6459e8c283d1d|43462b8|承認|承認|採用|
|sheet.menu.action|46679e309d988471|43462b8|承認|承認|採用|
|sheet.menu.selectRow|277c15cd01e241f0|43462b8|承認|承認|採用|
|sheet.greeting|59c02d1942bbce56|43462b8|承認|承認|採用|
|sheet.feedbackTitle|28d35815e4619885|43462b8|承認|承認|採用|
|scoring.copy.daysLate#one|ecd9664ba71f5d43|43462b8|承認|承認|採用|
|scoring.copy.daysLate#other|c3a6b6dd0ad90db4|43462b8|承認|承認|採用|
|scoring.copy.daysEarly#one|d97a99fe5a022a4e|43462b8|承認|承認|採用|
|scoring.copy.daysEarly#other|66ed599cb040b368|43462b8|承認|承認|採用|
|scoring.copy.seconds#one|a1f582531042a745|43462b8|承認|承認|採用|
|scoring.copy.seconds#other|d48393dc222f73d4|43462b8|承認|承認|採用|
|templates.copy.rowsHeadersSkipped#one|234747e2fbe2e319|5d3c034|承認|承認|採用|
|templates.copy.rowsHeadersSkipped#other|cd7c5cfdf553cc19|5d3c034|承認|承認|採用|
|templates.copy.rowsAppendedUnsaved#one|f5f93195c337be10|43462b8|承認|承認|採用|
|templates.copy.rowsAppendedUnsaved#other|0ade760381b14e86|43462b8|承認|承認|採用|
|setting.export.changesApplied#one|adc9872d4cf66c40|43462b8|承認|承認|採用|
|setting.export.changesApplied#other|5820c59ad9d40e2d|43462b8|承認|承認|採用|
|setting.export.eventsWillReplaceTheBaseSchedule#one|2e6227ec2362aac9|43462b8|承認|承認|採用|
|setting.export.eventsWillReplaceTheBaseSchedule#other|1843505ac464ee8c|43462b8|承認|承認|採用|
|scoring.deprecated|8225c8045b814ff8|43462b8|承認|承認|採用|
|templates.sourceRow|bd79fe8750a954e8|43462b8|承認|承認|採用|
|setting.grades.number|1e1b99467b3d1bba|43462b8|承認|承認|採用|
|setting.grades.name|7ef237d233438655|43462b8|承認|承認|採用|
|setting.grades.email|a5331b650d227141|43462b8|承認|承認|採用|
|scoring.newerEdits|b547f8067f4c4077|43462b8|承認|承認|採用|
|scoring.write|555a3e0b78d69228|43462b8|承認|承認|採用|
|setting.grades.importName|9db9b03491b25081|43462b8|承認|承認|採用|
|setting.grades.importAll|53d48bb6e8a9cdd0|43462b8|承認|承認|採用|
|setting.grades.importLayout|96db3b9595113257|43462b8|承認|承認|採用|
|setting.grades.importRules|733ea6b01def1315|43462b8|承認|承認|採用|
|setting.grades.importWarning|be146155e3ed8abf|43462b8|承認|承認|採用|
|setting.grades.importDone|6d40736fa3d36f70|43462b8|承認|承認|採用|
|setting.grades.icsFailure|291460b9c4da47af|43462b8|承認|承認|採用|
|setting.grades.saveFailure|68fccc957947b7a3|43462b8|承認|承認|採用|
|setting.grades.downloadFailure|352b9b7f97439b89|5d3c034|承認|承認|採用|
|setting.grades.readFailure|795efd4128a0ee62|43462b8|承認|承認|採用|
|setting.grades.studentUnit|6541cb048c52668c|43462b8|承認|承認|採用|
|setting.grades.classUnit|388e87f65dd41032|43462b8|承認|承認|採用|
|setting.grades.oneRow|44ec8a5886d14db9|43462b8|承認|承認|採用|
|setting.grades.manyRows|c8cb65ef6a41c846|43462b8|承認|承認|採用|
|scoring.permission|14dc16b5ba64b7b3|5d3c034|承認|承認|採用|
|scoring.roster|8d4fdcbc5165755f|5d3c034|承認|承認|採用|
|scoring.rules|2bae3f312ace211c|43462b8|承認|承認|採用|
|scoring.list|813f7eeb4f72e663|43462b8|承認|承認|採用|
|scoring.read|e87f81ddd2f1f5be|43462b8|承認|承認|採用|
|scoring.check|3570efe7a2e72597|43462b8|承認|承認|採用|
|scoring.oneCharacter|ccebbc33eed71539|5d3c034|承認|承認|採用|
|common.firstSlot|6109d34c9ea76192|43462b8|承認|承認|採用|
|common.lastSlot|e87f9f197b45026d|43462b8|承認|承認|採用|
|common.totalToken|f09a86645c935149|43462b8|承認|承認|採用|
|setting.grades.source|9359bfec3049d6e3|43462b8|承認|承認|採用|
|setting.grades.saveTitle|198cd35562a52cda|43462b8|承認|承認|採用|
|setting.grades.noDate|e788389a025890c3|5d3c034|承認|承認|採用|
|setting.grades.classMissing|61b9127b302d1e7e|43462b8|承認|承認|採用|
|setting.grades.duplicateEmail|1cc832fb7e9f52dd|43462b8|承認|承認|採用|
|setting.grades.absent|cbd5c68e0386a832|43462b8|承認|承認|採用|
|setting.grades.field|dc86007ef4cf35b3|43462b8|承認|承認|採用|
|setting.grades.markFailed|2d4562101487e2a4|43462b8|承認|承認|採用|
|setting.grades.calendar|651baff103a4b8db|43462b8|承認|承認|採用|
|setting.grades.stale|bd77465d9d424286|43462b8|承認|承認|採用|
|setting.grades.unknown|631769864c48a7f9|43462b8|承認|承認|採用|
|setting.grades.future|1868b04c9ae6ecb6|43462b8|承認|承認|採用|
|setting.grades.extra|a4c73ff5ac8eed96|43462b8|承認|承認|採用|
|setting.grades.duplicate|fce5916381b466d4|43462b8|承認|承認|採用|
|setting.grades.multiple|ae60a9a3f3e2811f|43462b8|承認|承認|採用|
|setting.grades.adoption|c69086098c1844ba|43462b8|承認|承認|採用|
|setting.grades.empty|b052ed6e02f76ce5|43462b8|承認|承認|採用|
|setting.grades.mapping|3bb9fa3d8731d134|5d3c034|承認|承認|採用|
|setting.grades.roster|fea17b4f98891e26|43462b8|承認|承認|採用|
|setting.grades.columns|719ca0640020bc83|43462b8|承認|承認|採用|
|setting.grades.recheck|1f857f2c4cb87f85|43462b8|承認|承認|採用|
|templates.requestFailed|f7a56484dd9946f2|5d3c034|承認|承認|採用|
|templates.syntax|4e2bbe8bc8d26562|43462b8|承認|承認|採用|
|templates.impossible|e233eb98f561e82e|43462b8|承認|承認|採用|
|templates.noOutput|1fef37b9233804bb|43462b8|承認|承認|採用|
|templates.overlap|dcb2a9e51bc0e50d|43462b8|承認|承認|採用|
|templates.unreachable|7fa72cefcd9dba1f|43462b8|承認|承認|採用|
|templates.limit|f66fbba0df564d07|43462b8|承認|承認|採用|
|templates.unrestricted|fad48ad90513bfbd|43462b8|承認|承認|採用|
|templates.large|1837961e2121e9c0|43462b8|承認|承認|採用|
|templates.gap|a00f4853b4df5bd3|43462b8|承認|承認|採用|
|scoring.scoreColumn|4448ab96b7b65a79|43462b8|承認|承認|採用|
|scoring.lockColumn|1a0942edd56d2641|43462b8|承認|承認|採用|
|scoring.syncDraft|10d6e5f9945eca14|43462b8|承認|承認|採用|
|scoring.rowNumber|4072dd0be607e59c|43462b8|承認|承認|採用|
|scoring.partial|622ab645407cc3d9|43462b8|承認|承認|採用|
|scoring.gradeConflict|92dfd5c9339861c0|43462b8|承認|承認|採用|
|scoring.unverified|14262a5fee2326e3|43462b8|承認|承認|採用|
|scoring.invalid|0f1b06f296afd7ba|5d3c034|承認|承認|採用|
|scoring.saveUnknown|3d38cfe732dffb6f|5d3c034|承認|承認|採用|
|scoring.targetWarning|358ec0df195d6f15|5d3c034|承認|承認|採用|
|scoring.posted|15d82e9686ffdcb1|43462b8|承認|承認|採用|
|scoring.notPosted|241b5d7cc718c33a|43462b8|承認|承認|採用|
|scoring.waiting|8b750e1631d68d0d|43462b8|承認|承認|採用|
|scoring.prepared|4b5bfb08767c740b|43462b8|承認|承認|採用|
|scoring.review|b0885760b3e454a5|43462b8|承認|承認|採用|
|scoring.failed|96a2754f1c1d10e3|43462b8|承認|承認|採用|
|scoring.outputNumber|e26132deff3ff0c9|43462b8|承認|承認|採用|
|scoring.comments|2b4a7fd7cdb19b47|43462b8|承認|承認|採用|
|scoring.alreadyPosted|ed806726377c25a7|43462b8|承認|承認|採用|
|scoring.hold|8d18677bbfd686db|43462b8|承認|承認|採用|
|scoring.automatic|7ded860cae09fb69|43462b8|承認|承認|採用|
|scoring.manual|7a96d9ff2023762b|43462b8|承認|承認|採用|
|scoring.checkAutomation|2d24a16e4f1d91a0|43462b8|承認|承認|採用|
|scoring.startLast|e4078c70fb6f14cf|43462b8|承認|承認|採用|
|scoring.lock|5362199a7e06767f|5d3c034|承認|承認|採用|
|templates.copy.aIInstructionsCopied|a589c769297c193f|43462b8|承認|承認|採用|
|templates.copy.cSVWithHeadersCopied|65b54821a3471402|43462b8|承認|承認|採用|
|templates.copy.enterUpTo500Rules|f40bb83f41424aa6|5d3c034|承認|承認|採用|
|templates.copy.reviewTheImportBeforeAppending|03123884a9e7e2a7|43462b8|承認|承認|採用|
|templates.copy.previewReady|8c863bade38b30e3|43462b8|承認|承認|採用|
|templates.copy.blank|c74b56fb94713937|43462b8|承認|承認|採用|
|templates.copy.output|1c9a6b9fa1a096e9|5d3c034|承認|承認|採用|
|templates.copy.noIssuesFound|df41e83888c75932|43462b8|承認|承認|採用|
|templates.copy.fixErrorsBeforeSavingWarningsDo|de68a825daf136bb|43462b8|承認|承認|採用|
|templates.copy.total|9d14a255f5adf0ca|43462b8|承認|承認|採用|
|templates.copy.partialCheck|d00455f024eea931|43462b8|承認|承認|採用|
|templates.copy.checkComplete|c2d1cb25d307dba7|43462b8|承認|承認|採用|
|templates.copy.blank2|fd0cae37c68dd4e3|43462b8|承認|承認|採用|
|templates.copy.slot|bb1b431a4cfaadfc|43462b8|承認|承認|採用|
|templates.copy.example|2a84a7f6b70cc667|43462b8|承認|承認|採用|
|templates.copy.detail|c08392d86f4cfbc0|43462b8|承認|承認|採用|
|templates.copy.sheetRow|ecb4ac7bad212470|43462b8|承認|承認|採用|
|templates.copy.checking|83e3242ecf934007|43462b8|承認|承認|採用|
|templates.copy.savedToTheSheet|9d4d59db8abd8db0|43462b8|承認|承認|採用|
|templates.copy.saving|490eac4834e9a8ea|43462b8|承認|承認|採用|
|templates.copy.discardUnsavedChangesAndReloadFrom|3d540ace992a3129|43462b8|承認|承認|採用|
|templates.copy.deleteThisTemplateTheChangeTakes|9d932128951b9cdf|43462b8|承認|承認|採用|
|templates.copy.copy|59fd65159f9e1af1|43462b8|承認|承認|採用|
|templates.copy.newTemplate|f98568f03f009f46|43462b8|承認|承認|採用|
|templates.copy.selectAndCopyTheDisplayedText|90b9b43b7155d172|43462b8|承認|承認|採用|
|templates.copy.couldntCopySelectAndCopyThe|e9c345f56671b807|43462b8|承認|承認|採用|
|templates.copy.useTheRubricAboveAndSpecify|9c594d7f73755308|43462b8|承認|承認|採用|
|templates.copy.restrictionsAreAlreadySetInThe|233084f0d0189a15|43462b8|承認|承認|採用|
|templates.copy.specifyForEachSlot|0d4c487e5c700069|43462b8|承認|承認|採用|
|templates.copy.anyFiniteNumberIncludingZeroNegatives|d929ddefa49cfbec|43462b8|承認|承認|採用|
|templates.copy.allowedScores|3ad6fb87b5ddbfd8|43462b8|承認|承認|採用|
|templates.copy.usePlainTextWithoutTabsInsert|73705b40f1954262|43462b8|承認|承認|採用|
|templates.copy.aMissingScoreFailsNumericConditions|88e9caf84aa8ca1d|43462b8|承認|承認|採用|
|templates.copy.readRowsFromTheTopFor|c661fd6969ab4f52|43462b8|承認|承認|採用|
|templates.copy.aConditionIsBlankAnyScore|d96f2a10cd8823d6|43462b8|承認|承認|採用|
|templates.copy.includeAllEightColumnsInEvery|12c7b1d88c1d6558|43462b8|承認|承認|採用|
|templates.copy.tableFormatReturnOnlyEightColumn|fbd6c2d47da85267|43462b8|承認|承認|採用|
|templates.copy.slotsAndOutputsSlot1Criterion|57da6bf43afa2943|43462b8|承認|承認|採用|
|templates.copy.requestFillInTheBlanksAnd|fbf7b2fed26bd5a4|43462b8|承認|承認|採用|
|templates.copy.createRulesForAGradingTemplate|fee67441dd640aec|43462b8|承認|承認|採用|
|templates.copy.couldntDecodeTheFileSwitchBetween|1ec9d5ec983bf10c|43462b8|承認|承認|採用|
|templates.copy.chooseACSVFileUpTo|6100547693f2fb3e|43462b8|承認|承認|採用|
|templates.copy.enterDataBelowTheHeaders|b4cf6f70d192ad7f|43462b8|承認|承認|採用|
|templates.copy.couldntIdentifyTheDelimiterQuoteText|07f32b59aa73b608|43462b8|承認|承認|採用|
|templates.copy.spreadsheetTabSeparated|e62b5362fb3d3118|43462b8|承認|承認|採用|
|templates.copy.missingClosingQuote|a8bfcf1a2b01664f|5d3c034|承認|承認|採用|
|templates.copy.unexpectedCharactersAfterAClosingQuote|72818a43f0b77965|5d3c034|承認|承認|採用|
|templates.copy.hasInvalidQuotesQuoteTheWhole|88834a9934d29c51|5d3c034|承認|承認|採用|
|templates.copy.containsHeadersPlaceThemAtThe|5d7cdc9f720df523|5d3c034|承認|承認|採用|
|templates.copy.selectNewToCreateATemplate|d89b79d81e9f9c42|43462b8|承認|承認|採用|
|templates.copy.loadedFromTheSheet|37aaad35edc70249|43462b8|承認|承認|採用|
|templates.copy.rule|c9f92883d43cf16f|5d3c034|承認|承認|採用|
|templates.copy.noOutput|f971540005967554|43462b8|承認|承認|採用|
|templates.copy.noCondition|7cf3c5d50a3dc091|43462b8|承認|承認|採用|
|templates.copy.testScoreForSlot|aeb2168f1e89430a|43462b8|承認|承認|採用|
|templates.copy.allowedValues|fb4ace28885bdf17|43462b8|承認|承認|採用|
|templates.copy.example123|35c41b05e49b5f84|43462b8|承認|承認|採用|
|templates.copy.fromList|3a196ce4f9cc52bb|43462b8|承認|承認|採用|
|templates.copy.anyNumber|566787bb79195598|43462b8|承認|承認|採用|
|templates.copy.allowedScores2|b1f3ebe521ef4094|43462b8|承認|承認|採用|
|templates.copy.slot2|2cf8ccc65c8fa18c|43462b8|承認|承認|採用|
|templates.copy.removeDuplicateScores|ed3676887b2a8979|43462b8|承認|承認|採用|
|templates.copy.enterFiniteNumbers|99454a336557ba1b|43462b8|承認|承認|採用|
|templates.copy.specify1To20Scores|31048fec4671ade6|43462b8|承認|承認|採用|
|templates.copy.cellsPastedUnsaved|1d4612d3ed9547e7|43462b8|承認|承認|採用|
|templates.copy.detail3|70e6e9e8af55d938|5d3c034|承認|承認|採用|
|templates.copy.thePastedCellsExceed8Columns|be84303bd6d249f4|5d3c034|承認|承認|採用|
|templates.copy.useANumber123|5af3780ff92a767c|43462b8|承認|承認|採用|
|templates.copy.limitEachOutputTo10000|3aadaf0ce9177990|43462b8|承認|承認|採用|
|templates.copy.copyARectangleWithTheSame|18fa545626af4051|43462b8|承認|承認|採用|
|templates.copy.pasteUpTo8Columns|9c1ae214d03ce4e0|43462b8|承認|承認|採用|
|templates.copy.missingClosingQuoteInPastedText|68ccfba9a98268b4|43462b8|承認|承認|採用|
|templates.copy.unexpectedCharactersAfterAClosingQuote2|dd40324cf38904e5|43462b8|承認|承認|採用|
|templates.copy.pasteUpTo5MB|f8cabdaea6da658a|43462b8|承認|承認|採用|
|templates.copy.selected|6d27169c3739750f|5d3c034|承認|承認|採用|
|templates.copy.unsavedChanges|e78cc8e3b3e7decb|43462b8|承認|承認|採用|
|templates.copy.output3|299c5a223b9cedc3|43462b8|承認|承認|採用|
|templates.copy.output2|2ad5c506fc667ff5|43462b8|承認|承認|採用|
|templates.copy.output1|130fe1aae3d5a702|43462b8|承認|承認|採用|
|templates.copy.slot5|a96014b663914ff1|43462b8|承認|承認|採用|
|templates.copy.slot4|e85c7e81ea9230f3|43462b8|承認|承認|採用|
|templates.copy.slot3|28fb3136acecef9a|43462b8|承認|承認|採用|
|templates.copy.slot22|29864f7a3b44df3a|43462b8|承認|承認|採用|
|templates.copy.slot1|55afbac9e8c60a85|43462b8|承認|承認|採用|
|templates.copy.try|1cb26737efb086b7|43462b8|承認|承認|採用|
|templates.copy.previewTheCurrentTemplateWithSample|62b3a5508d56735c|43462b8|承認|承認|採用|
|templates.copy.tryScores|42b6fbdbe7c73328|43462b8|承認|承認|採用|
|templates.copy.aboutTestingOutput|bc07a972c785c4aa|43462b8|承認|承認|採用|
|templates.copy.tryScores2|49feb0c560397bcb|43462b8|承認|承認|採用|
|templates.copy.appendRows|b40b48664aff418f|43462b8|承認|承認|採用|
|templates.copy.reviewImport|9af2eddc041b7923|43462b8|承認|承認|採用|
|templates.copy.cSVWithSlots15And|20e8715a118d9593|43462b8|承認|承認|採用|
|templates.copy.shiftJISExcel|2a6274c011dff9de|43462b8|承認|承認|採用|
|templates.copy.encoding|8b81a8ff741d869c|43462b8|承認|承認|採用|
|templates.copy.cSVFile|2c33f01438e77e5c|43462b8|承認|承認|採用|
|templates.copy.pasteEightColumnsBelowTheHeader|eb9741d3c4157da9|43462b8|承認|承認|採用|
|templates.copy.importCSV|6291002e3c04e689|43462b8|承認|承認|採用|
|templates.copy.aboutCSVImport|181c866b884190ec|43462b8|承認|承認|採用|
|templates.copy.pasteOrLoadCSV|b5cd2e713eab8ee7|43462b8|承認|承認|採用|
|templates.copy.checkRules|13b87a9c6cfff273|43462b8|承認|承認|採用|
|templates.copy.importCSV2|43ddb3f78f75e234|43462b8|承認|承認|採用|
|templates.copy.copyTable|ba8855bc37cb180e|43462b8|承認|承認|採用|
|templates.copy.addRow|c18128eedf01b147|43462b8|承認|承認|採用|
|templates.copy.rowActions|9da0bc6b8f6c58b8|43462b8|承認|承認|採用|
|templates.copy.onlyCheckedRulesAreEvaluated|9748091c90066f14|43462b8|承認|承認|採用|
|templates.copy.enableRules|06aa317cf7a23d21|43462b8|承認|承認|採用|
|templates.copy.aboutEnablingRules|fba0f1d20b63c693|43462b8|承認|承認|採用|
|templates.copy.use|68550820c0ef170c|43462b8|承認|承認|採用|
|templates.copy.show3|7ff2dff51729d2af|43462b8|承認|承認|採用|
|templates.copy.show2|0cf6cd9cd8e20938|43462b8|承認|承認|採用|
|templates.copy.chooseWhichConditionsAppearInGrading|9b875959b88abfcd|43462b8|承認|承認|採用|
|templates.copy.showInRules|aedd67c8167c27d0|43462b8|承認|承認|採用|
|templates.copy.aboutShowingOutputs|389865269d89642d|43462b8|承認|承認|採用|
|templates.copy.show1|97fa33c38fb5822b|43462b8|承認|承認|採用|
|templates.copy.aBlankOutputSkipsToThe|5a3b1300787a5602|43462b8|承認|承認|採用|
|templates.copy.outputText|d155d7e94e560624|43462b8|承認|承認|採用|
|templates.copy.aboutOutputText|46bf703fce1d2306|43462b8|承認|承認|採用|
|templates.copy.enterANumber123|d988305fe9fc98eb|43462b8|承認|承認|採用|
|templates.copy.slotConditions|c8f6b3c35e3e61aa|43462b8|承認|承認|採用|
|templates.copy.aboutConditions|d7132de4c7c05bfa|43462b8|承認|承認|採用|
|templates.copy.forEachOutputUseTheFirst|4b357a2495d137bf|43462b8|承認|承認|採用|
|templates.copy.rulePriority|a4bef7d1e64f0c77|43462b8|承認|承認|採用|
|templates.copy.aboutRulePriority|81ed6436750dd1e7|43462b8|承認|承認|採用|
|templates.copy.order|ed5088ab9fb3bf3a|43462b8|承認|承認|採用|
|templates.copy.gradingConditionsAndOutputs|ba4f9fcc7db59e77|43462b8|承認|承認|採用|
|templates.copy.byDefaultAnyNumberIsAllowed|d0ebc794e326db78|43462b8|承認|承認|採用|
|templates.copy.allowedScores3|af79a87596a004c8|43462b8|承認|承認|採用|
|templates.copy.aboutAllowedScores|e02fdad1c551465a|43462b8|承認|承認|採用|
|scoring.copy.missingFromThisSheet|06c17f2b3fe3ed87|43462b8|承認|承認|採用|
|scoring.copy.turnOffRepeatChecks|38fe3c8a4f9ad093|43462b8|承認|承認|採用|
|scoring.copy.detectTheTemplatesClassDateColumn|55247f3822fc6a59|43462b8|承認|承認|採用|
|scoring.copy.decisionSavedThisDidNotPost|305e0258239da95a|43462b8|承認|承認|採用|
|scoring.copy.savingDecision|9cda579c142f23ba|43462b8|承認|承認|採用|
|scoring.copy.chooseWhichResponsesToUse|de95c219a4fd22c9|43462b8|承認|承認|採用|
|scoring.copy.alreadyPosted|63fbf71ad05679e2|43462b8|承認|承認|採用|
|scoring.copy.thisResponseChangedReloadGrading|884afefd62c1a2c6|43462b8|承認|承認|採用|
|scoring.copy.loadingResponses|a029b5ed2489632a|43462b8|承認|承認|採用|
|scoring.copy.feedback|8a39d9082b1509f6|43462b8|承認|承認|採用|
|scoring.copy.classDate|753703541a565dcd|43462b8|承認|承認|採用|
|scoring.copy.notRecorded|8298124fde630434|43462b8|承認|承認|採用|
|scoring.copy.submitted|d1e101b4b8297d73|43462b8|承認|承認|採用|
|scoring.copy.submissions|03624d39320bd603|43462b8|承認|承認|採用|
|scoring.copy.compare|7d9485fd4783f07c|43462b8|承認|承認|採用|
|scoring.copy.partiallySavedCheckScoresAndComments|8579340c0a4d2cf2|43462b8|承認|承認|採用|
|scoring.copy.postingStatus|eb1a09b038e62d5f|43462b8|承認|承認|採用|
|scoring.copy.onTime|a1229cae43fd1ec1|5d3c034|承認|承認|採用|
|scoring.copy.submitted2|ca73f1f4a81d13d6|43462b8|承認|承認|採用|
|scoring.copy.unknown|fb21da185c952729|43462b8|承認|承認|採用|
|scoring.copy.classDate2|b74c568ff2de1023|43462b8|承認|承認|採用|
|scoring.copy.over99Days|38c6816dc0d10cf6|43462b8|承認|承認|採用|
|scoring.copy.beforeClass|a41349efafdacbb6|43462b8|承認|承認|採用|
|scoring.copy.unknownSubmissionDate|176efa00c4ba96f9|43462b8|承認|承認|採用|
|scoring.copy.unknownDate|f4458924f8f9ea22|43462b8|承認|承認|採用|
|scoring.copy.partiallySavedCheckScoresAndComments2|09c0f1f45fa46bdf|43462b8|承認|承認|採用|
|scoring.copy.checkClassMappingFeedbackOnHold|a2eea2e1b810cbe7|43462b8|承認|承認|採用|
|scoring.copy.checkTheClassDateFeedbackOn|89bcef0758d79d2c|43462b8|承認|承認|採用|
|scoring.copy.repeatSubmissionsExcludedFromFeedback|dbee017b05248975|43462b8|承認|承認|採用|
|scoring.copy.repeatSubmissionsSelected|51f5ebd0614d69b5|43462b8|承認|承認|採用|
|scoring.copy.repeatSubmissionsFeedbackOnHoldUntil|34a878347f1bbb1b|43462b8|承認|承認|採用|
|scoring.copy.noRepeatsForThisDate|41df01b15ef6ea4d|43462b8|承認|承認|採用|
|scoring.copy.noClassDateColumnRepeatCheck|63e946ea3e8e098d|43462b8|承認|承認|採用|
|scoring.copy.repeatCheckUnavailable|7289bb82406c4cf5|43462b8|承認|承認|採用|
|scoring.copy.couldntLoadTheSheetList|dc45a0b7d2720109|43462b8|承認|承認|採用|
|scoring.copy.starting|a969068216dc8399|43462b8|承認|承認|採用|
|scoring.copy.noResponseSheetsFound|a9a500fd3eb4ab96|43462b8|承認|承認|採用|
|scoring.copy.couldntLoadSettings|9e1b0c9b06249afa|43462b8|承認|承認|採用|
|scoring.copy.connectTheTurretSpreadsheetInManage|ee1ef1ecdbabfe11|5d3c034|承認|承認|採用|
|scoring.copy.starting2|3a034aa7813105ee|43462b8|承認|承認|採用|
|scoring.copy.couldntRestore|541491c028478e6d|43462b8|承認|承認|採用|
|scoring.copy.restored|456cf0a59d153d41|43462b8|承認|承認|採用|
|scoring.copy.restoring|23457fc455f1056f|43462b8|承認|承認|採用|
|scoring.copy.restoreTheMostRecentSettingsBackup|bd14bb6d95f7a709|43462b8|承認|承認|採用|
|scoring.copy.couldntReadTheFile|d507b5b6f89c454a|43462b8|承認|承認|採用|
|scoring.copy.importComplete|62bdd9690021e796|43462b8|承認|承認|採用|
|scoring.copy.importing|d0d450701a7c16a5|43462b8|承認|承認|採用|
|scoring.copy.couldntKeepUnsavedGradesSaveGrades|1030448b18f0362b|43462b8|承認|承認|採用|
|scoring.copy.importCanceled|91c8587fde79a589|43462b8|承認|承認|採用|
|scoring.copy.applyTheseSettings|0492db6dbf3b6c53|43462b8|承認|承認|採用|
|scoring.copy.checkTheFollowing|7dfb6ce92fe0ea45|43462b8|承認|承認|採用|
|scoring.copy.checkingSettings|2dba365e29a1798f|43462b8|承認|承認|採用|
|scoring.copy.chooseAJSONFileUpTo|bb9d61996867dba9|43462b8|承認|承認|採用|
|scoring.copy.couldntImport|cf3ced8702722812|43462b8|承認|承認|採用|
|scoring.copy.couldntPrepareTheRulesSheet|d2be682f5b7c2edd|43462b8|承認|承認|採用|
|scoring.copy.templateHeadersAreReady|8c9b06bfce55aafa|43462b8|承認|承認|採用|
|scoring.copy.preparingTheTemplateSheet|b13d79946f082d7d|43462b8|承認|承認|採用|
|scoring.copy.couldntExportTheTemplatePack|389c0489d4ec4a46|43462b8|承認|承認|採用|
|scoring.copy.exportingTemplatePack|659555ffcfbad01d|43462b8|承認|承認|採用|
|scoring.copy.jSONExportedUseTheLinkIf|6a3a6cecad14a1fd|43462b8|承認|承認|採用|
|scoring.copy.couldntExport|b5c8edb53487ba42|43462b8|承認|承認|採用|
|scoring.copy.exporting|1e16e52bdac14ff8|43462b8|承認|承認|採用|
|scoring.copy.loadSettingsFirst|68512cdef266ecf6|43462b8|承認|承認|採用|
|scoring.copy.couldntSave|919799fc414e8721|43462b8|承認|承認|採用|
|scoring.copy.saved|d3d0f36eba1be304|43462b8|承認|承認|採用|
|scoring.copy.headerRowSavedCheckColumnsAfter|c6b174a144b23c4d|43462b8|承認|承認|採用|
|scoring.copy.saving|2a5e500088893c38|43462b8|承認|承認|採用|
|scoring.copy.someEnabledCommentsHaveNoColumn|1bbd39c1366042bf|5d3c034|承認|承認|採用|
|scoring.copy.couldntSaveDuplicateScoreColumns|8003efdd32d6753e|43462b8|承認|承認|採用|
|scoring.copy.duplicateScoreColumns|82c07cf65d75a089|43462b8|承認|承認|採用|
|scoring.copy.selectAnotherColumn|48a481bc6537893c|43462b8|承認|承認|採用|
|scoring.copy.missingColumn|ead9344a8af87d0c|43462b8|承認|承認|採用|
|scoring.copy.missing|fe28246cb849c92d|43462b8|承認|承認|採用|
|scoring.copy.loadAResponseSheetToChange|ebe94ab31ef78556|43462b8|承認|承認|採用|
|scoring.copy.correctTheHeaderRowOrChoose|2fc76d15a9baa1e1|43462b8|承認|承認|採用|
|scoring.copy.noData|17b5f4961871032b|43462b8|承認|承認|採用|
|scoring.copy.loading|2c04797a5eb3397d|43462b8|承認|承認|採用|
|scoring.copy.couldntLoad|c4a15e63cff5e510|43462b8|承認|承認|採用|
|scoring.copy.couldntSetUpAutomaticNames|314133a27fd5539d|43462b8|承認|承認|採用|
|scoring.copy.student|6d01afd183944b95|43462b8|承認|承認|採用|
|scoring.copy.student2|de8e2d8143150bde|43462b8|承認|承認|採用|
|scoring.copy.displaySettingsChangedSelectLoadTo|4e95b832000d8f04|5d3c034|承認|承認|採用|
|scoring.copy.total|c7bda1b199ab1451|43462b8|承認|承認|採用|
|scoring.copy.automaticNamesSetUpUnmatched|5aa59c6e9b144953|43462b8|承認|承認|採用|
|scoring.copy.settingUpAutomaticNames|8c124df2981d60c3|43462b8|承認|承認|採用|
|scoring.copy.characters|6cf43e22e955abfe|5d3c034|承認|承認|採用|
|scoring.copy.connectionFailed|305a582c725cdb70|43462b8|承認|承認|採用|
|scoring.copy.couldntVerifyTheSave|c49cf98c3310df56|43462b8|承認|承認|採用|
|scoring.copy.anotherOperationIsInProgressTry|1e87db308805a3e0|43462b8|承認|承認|採用|
|scoring.copy.busyRetryingIn|ea8f1c15050c1bf7|43462b8|承認|承認|採用|
|scoring.copy.couldntUpdateTheDisplaySelectLoad|42914116af90f272|43462b8|承認|承認|採用|
|scoring.copy.total2|047653b79a3c00a4|43462b8|承認|承認|採用|
|scoring.copy.savedToSheet|131fc9a02a915275|43462b8|承認|承認|採用|
|scoring.copy.draftsForFailedRowsAreIntact|f887aedcc0704569|43462b8|承認|承認|採用|
|scoring.copy.saved2|9e0330aa2a89562d|43462b8|承認|承認|採用|
|scoring.copy.failed|28aaf5ad2b5cf93a|43462b8|承認|承認|採用|
|scoring.copy.savingToTheSheet|a5cc5eac4fab5499|43462b8|承認|承認|採用|
|scoring.copy.savedToTheSheet|fc0dac3411c7c4e5|43462b8|承認|承認|採用|
|scoring.copy.couldntLoadDrafts|85b967de245a827b|43462b8|承認|承認|採用|
|scoring.copy.draftSavedInThisBrowserNot|01fc3e4a4b9e06c5|43462b8|承認|承認|採用|
|scoring.copy.yourDraftIsIntact|14f6080f19c9d9cb|43462b8|承認|承認|採用|
|scoring.copy.waitForRulesBeforeSavingSelect|5e464eb6c9d2ea29|43462b8|承認|承認|採用|
|scoring.copy.couldntReadDraftsKeepThisWindow|1c1fb5160f994b20|43462b8|承認|承認|採用|
|scoring.copy.couldntSaveInThisBrowserKeep|7837f268f42c0bfe|43462b8|承認|承認|採用|
|scoring.copy.anotherWindowChangedThisDraftCopy|50317a95db1b3cdb|43462b8|承認|承認|採用|
|scoring.copy.couldntReadDrafts|18b1852423730214|43462b8|承認|承認|採用|
|scoring.copy.chooseAResponseSheet|efb6a6e9510a8947|43462b8|承認|承認|採用|
|scoring.copy.thisBrowserHasADraftCompare|ab3195e16372fb3d|43462b8|承認|承認|採用|
|scoring.copy.draft|12d91e88f7b8ee7a|43462b8|承認|承認|採用|
|scoring.copy.compareTheResponseAndTheDraft|bc45bd09f2a178d2|43462b8|承認|承認|採用|
|scoring.copy.yourCommentsAreIntact|2c452de840af4bcd|43462b8|承認|承認|採用|
|scoring.copy.waitingForRulesYourInputIs|78b90c5779d16c9e|43462b8|承認|承認|採用|
|scoring.copy.waitingForRulesYourCommentsAre|ca2cce87be955f26|43462b8|承認|承認|採用|
|scoring.copy.reloadTheTemplateConditions|7c866c6d10d9524d|43462b8|承認|承認|採用|
|scoring.copy.requiresAScoreAllowedByThe|472a5772bb0fea83|43462b8|承認|承認|採用|
|scoring.copy.slot|c3022c499b82f306|5d3c034|承認|承認|採用|
|scoring.copy.requiresANumber|9f83343e3238532f|43462b8|承認|承認|採用|
|scoring.copy.unused|11d163d406fe11a5|43462b8|承認|承認|採用|
|scoring.copy.couldntLoadRulesSelectRecalculateTo|212e05a7cb5f432d|43462b8|承認|承認|採用|
|scoring.copy.loadFailed|826b40caa3d42026|43462b8|承認|承認|採用|
|scoring.copy.noRules|a2cb2f4f738d428a|43462b8|承認|承認|採用|
|scoring.copy.noVisibleRules|66019113e456136e|43462b8|承認|承認|採用|
|scoring.copy.rulesUnavailableOrNotSet|55a8b835f00aa780|43462b8|承認|承認|採用|
|scoring.copy.loadingRules|1f16d2bc7aa71cba|43462b8|承認|承認|採用|
|scoring.copy.noCondition|f1c8b2c95d58e850|43462b8|承認|承認|採用|
|scoring.copy.currentRules|64c33ff91cf98389|5d3c034|承認|承認|採用|
|scoring.copy.currentRulesNone|cc69b2203d5f2c84|43462b8|承認|承認|採用|
|scoring.copy.theTemplateWasDeletedOrDisabled|7845f568c1484a5c|43462b8|承認|承認|採用|
|scoring.copy.none|79f50539a734a240|43462b8|承認|承認|採用|
|scoring.copy.couldntLoad2|49fbec53f7af7ecc|43462b8|承認|承認|採用|
|scoring.copy.error|a029f96c4604cdd7|43462b8|承認|承認|採用|
|scoring.copy.unsavedChanges|a3d1cf89271ddbaf|43462b8|承認|承認|採用|
|scoring.copy.requiresAScoreFromTheList|0e2741907e71b936|43462b8|承認|承認|採用|
|scoring.copy.couldntGetTheLink|fe192dd80fd58f0c|43462b8|承認|承認|採用|
|scoring.copy.couldntGetTheLink2|bb07c37ddfba6c38|43462b8|承認|承認|採用|
|scoring.copy.gettingLink|0458b67b920864eb|43462b8|承認|承認|採用|
|scoring.copy.saveDraftsOnOtherSheetsBefore|81d548af224139a9|43462b8|承認|承認|採用|
|scoring.copy.saveUsingTheCurrentSettingsBefore|818525887cfd7586|43462b8|承認|承認|採用|
|scoring.copy.draftsPending|238aa4527dcb6767|43462b8|承認|承認|採用|
|scoring.copy.couldntReadDraftsChangesAreOn|5ae6c248a54c22f6|43462b8|承認|承認|採用|
|scoring.copy.waitForTheCurrentOperationTo|f17be3d96ec13e53|43462b8|承認|承認|採用|
|scoring.copy.unsavedDraftsRemainSelectTheSheet|091ecdd9e40abcb3|43462b8|承認|承認|採用|
|scoring.copy.couldntSaveTheLabel|b4c62521faa79414|43462b8|承認|承認|採用|
|scoring.copy.discardThisDraftFirstCopyAny|d468b1c6d8cec222|5d3c034|承認|承認|採用|
|scoring.copy.status|360c99e15b85561b|43462b8|承認|承認|採用|
|scoring.copy.putDecisionOnHold|91ece8e0d03d5a9c|43462b8|承認|承認|採用|
|scoring.copy.useSelectedResponses|05b079cefaff707c|43462b8|承認|承認|採用|
|scoring.copy.chooseOneResponsePerClassSession|cb3a4c7591f9860b|43462b8|承認|承認|採用|
|scoring.copy.gradeTheOtherResponse|77a9403ce063dc62|43462b8|承認|承認|採用|
|scoring.copy.responseOnTheRight|ee44182006026b65|43462b8|承認|承認|採用|
|scoring.copy.theseResponsesAndGradesAreSaved|aa2628475787ee20|43462b8|承認|承認|採用|
|scoring.copy.compareResponsesForTheSameClass|f0065aa225ecea0a|43462b8|承認|承認|採用|
|scoring.copy.importTemplatePack|de3562dddbc084a4|43462b8|承認|承認|採用|
|scoring.copy.exportTemplatePack|6fec8b6c724c9b1b|43462b8|承認|承認|採用|
|scoring.copy.exportOrImportTemplatePacks|19fc842bf5c34583|43462b8|承認|承認|採用|
|scoring.copy.restorePreImportSettings|b3a4b4593c2b48fe|43462b8|承認|承認|採用|
|scoring.copy.import|4bb3e9486eb6bb97|43462b8|承認|承認|採用|
|scoring.copy.export|f6889b9279bea1cb|43462b8|承認|承認|採用|
|scoring.copy.exportSavedSettingsToJSONSave|128a39e8135219f9|43462b8|承認|承認|採用|
|scoring.copy.exportOrImportGradingSettings|477c8345594a5f5d|43462b8|承認|承認|採用|
|scoring.copy.saveSettings|5989fa1e114e4c4a|43462b8|承認|承認|採用|
|scoring.copy.openRulesSpreadsheet|934ffdcf01add2da|43462b8|承認|承認|採用|
|scoring.copy.prepareTemplateSheet|1f3a0106637513bc|43462b8|承認|承認|採用|
|scoring.copy.editRules|dc163d65b0233d79|43462b8|承認|承認|採用|
|scoring.copy.reload|e8adbada68aa257f|43462b8|承認|承認|採用|
|scoring.copy.reloadTemplates|8134a74f4e325f70|43462b8|承認|承認|採用|
|scoring.copy.chooseATemplateForAutomaticComments|db98184d146bb807|43462b8|承認|承認|採用|
|scoring.copy.selectASavedTemplateToGenerate|65b23bdfbfe97d37|43462b8|承認|承認|採用|
|scoring.copy.gradingTemplate|eedd5115e9ff4d75|43462b8|承認|承認|採用|
|scoring.copy.aboutGradingTemplates|4e5ce99e1d101490|43462b8|承認|承認|採用|
|scoring.copy.turretWarnsYouWhenSavingIf|a9f90941c0a12b75|43462b8|承認|承認|採用|
|scoring.copy.onlyCheckedCommentsAppearAndCan|8f2675240808ff87|43462b8|承認|承認|採用|
|scoring.copy.allowEditing|7af938f5663f9f46|43462b8|承認|承認|採用|
|scoring.copy.aboutOutputColumns|03e678f4e202b7fb|43462b8|承認|承認|採用|
|scoring.copy.slot3|291cd1706719e6af|43462b8|承認|承認|採用|
|scoring.copy.slot2|7624add2ebefe31f|43462b8|承認|承認|採用|
|scoring.copy.slot1|49cb330fb705505b|43462b8|承認|承認|採用|
|scoring.copy.onlyAssignedSlotsAreUsedLeave|d39ef1cf7ba1888b|5d3c034|承認|承認|採用|
|scoring.copy.chooseDestinationHeadersForOutputs1|5053276837e235a9|43462b8|承認|承認|採用|
|scoring.copy.commentColumnsUpTo3|796a6dd0a57407e3|43462b8|承認|承認|採用|
|scoring.copy.aboutCommentColumns|647665c58de4391e|43462b8|承認|承認|採用|
|scoring.copy.commentColumns|651a4d212822f6c1|43462b8|承認|承認|採用|
|scoring.copy.useADifferentColumnForEach|4113df87555f8575|43462b8|承認|承認|採用|
|scoring.copy.chooseAHeaderForEachSlot|8fba9c6e10773653|43462b8|承認|承認|採用|
|scoring.copy.scoreColumns|ecb0319b9790b458|43462b8|承認|承認|採用|
|scoring.copy.aboutScoreColumns|f250be810ac671a9|43462b8|承認|承認|採用|
|scoring.copy.scoreColumns2|e354c0c1968ab536|43462b8|承認|承認|採用|
|scoring.copy.leaveUnusedSlotsBlank|dac9717a2159bcb3|43462b8|承認|承認|採用|
|scoring.copy.chooseTheHeadersToShowIn|269fcf69ca576482|43462b8|承認|承認|採用|
|scoring.copy.displayedColumns|53e7f2a940484ace|43462b8|承認|承認|採用|
|scoring.copy.aboutDisplayedColumns|50c5e990e02fb027|43462b8|承認|承認|採用|
|scoring.copy.columnsToDisplay|eb56da7c30250e5a|43462b8|承認|承認|採用|
|scoring.copy.leaveBlankToHideNames|ec38e8da4e96e123|43462b8|承認|承認|採用|
|scoring.copy.chooseAHeaderTurretFollowsIt|18769d9634f57b79|43462b8|承認|承認|採用|
|scoring.copy.studentNameColumn|ee9fd2258b6bb5f7|43462b8|承認|承認|採用|
|scoring.copy.aboutStudentNames|39efe5d1effee74f|43462b8|承認|承認|採用|
|scoring.copy.thisIsIndependentOfTheFirst|e08f6c70f89b8dea|5d3c034|承認|承認|採用|
|scoring.copy.row1|153ad0d02b620c3e|43462b8|承認|承認|採用|
|scoring.copy.ifBlankTurretUses|eaa9dba926c69797|43462b8|承認|承認|採用|
|scoring.copy.example|6168764479dad303|43462b8|承認|承認|採用|
|scoring.copy.thisRowSuppliesTheColumnNames|704fc9b21e3217a8|43462b8|承認|承認|採用|
|scoring.copy.headerRow|6be90d2240de8593|43462b8|承認|承認|採用|
|scoring.copy.aboutTheHeaderRow|a6aa1d39c99e4b15|43462b8|承認|承認|採用|
|scoring.copy.compareResponsesFromTheSameStudent|0528dd37fa41418b|43462b8|承認|承認|採用|
|scoring.copy.repeatSubmissions|ffa3c8dcba264c38|43462b8|承認|承認|採用|
|scoring.copy.aboutRepeatSubmissions|795bbefc8db36718|43462b8|承認|承認|採用|
|scoring.copy.classDateColumnForRepeatSubmissions|a16b333396821ddb|43462b8|承認|承認|採用|
|scoring.copy.screenTitleThisBrowserOnly|254680154708aec6|43462b8|承認|承認|採用|
|scoring.copy.chooseGradingColumnsAndCommentRules|d91e2fbb27076931|43462b8|承認|承認|採用|
|scoring.copy.closeSettings|84df83000015e4df|43462b8|承認|承認|採用|
|scoring.copy.responseSheetsComeFromManageDisplay|d2976b3171ad21d8|5d3c034|承認|承認|採用|
|scoring.copy.gradingSettings|a57aeeb163e5e949|5d3c034|承認|承認|採用|
|scoring.copy.aboutGradingSettings|57604bdd92df92e2|5d3c034|承認|承認|採用|
|scoring.copy.turretKeepsDraftsInThisBrowser|784ed8414f4f7ad1|5d3c034|承認|承認|採用|
|scoring.copy.savingGrades|0d7727cae18f0ef1|5d3c034|承認|承認|採用|
|scoring.copy.aboutSavingGrades|2dc975b7d35332c7|5d3c034|承認|承認|採用|
|scoring.copy.discardThisRowsDraftAndReload|d366639749d71efd|43462b8|承認|承認|採用|
|scoring.copy.recalculateThisComment|d3bea924bae7aaaa|43462b8|承認|承認|採用|
|scoring.copy.recalculateToGenerateAnEditableComment|902749564817ee0e|43462b8|承認|承認|採用|
|scoring.copy.commentsAndSuggestions|395526bea0034b1d|43462b8|承認|承認|採用|
|scoring.copy.commentsAndSuggestionsUpTo3|06a2c25263f00a1b|43462b8|承認|承認|採用|
|scoring.copy.currentRules2|198ac2241e85bd71|43462b8|承認|承認|採用|
|scoring.copy.lockTheScoreAbove|aac57837fb5df15f|5d3c034|承認|承認|採用|
|scoring.copy.lockScoreEntry|2ef32783b7bc60de|5d3c034|承認|承認|採用|
|scoring.copy.aBlankScoreKeepsTheValue|ffe33a80f319305b|43462b8|承認|承認|採用|
|scoring.copy.slot5Label|c2ee345b4f597961|43462b8|承認|承認|採用|
|scoring.copy.slot5|3ce533475b73b1e5|43462b8|承認|承認|採用|
|scoring.copy.slot4Label|6f6450f0a4cb0edc|43462b8|承認|承認|採用|
|scoring.copy.slot4|53286287d4c6651f|43462b8|承認|承認|採用|
|scoring.copy.slot3Label|61b2f34ff327b70d|43462b8|承認|承認|採用|
|scoring.copy.slot32|ea8a838d841e6ed6|43462b8|承認|承認|採用|
|scoring.copy.slot2Label|ef78faeac00a71f9|43462b8|承認|承認|採用|
|scoring.copy.slot22|d4d27c6ae10d1800|43462b8|承認|承認|採用|
|scoring.copy.slot1Label|5680c8ab36fbcdc0|43462b8|承認|承認|採用|
|scoring.copy.slot12|106c734cf3b51df4|43462b8|承認|承認|採用|
|scoring.copy.criteriaAndScores|912eef644a07e81c|43462b8|承認|承認|採用|
|scoring.copy.gradingArea|d89460c5a56ad369|43462b8|承認|承認|採用|
|scoring.copy.responsesScrollable|039574cfcf108335|43462b8|承認|承認|採用|
|scoring.copy.openSettings|d82d67ecb475ad7d|43462b8|承認|承認|採用|
|scoring.copy.loadTheSelectedSheetAndStart|a3c4f378242ba763|43462b8|承認|承認|採用|
|scoring.copy.chooseARegisteredResponseSheetEnter|719a4e1891d830e2|43462b8|承認|承認|採用|
|scoring.copy.sheetAndStartRow|cbe94ad6d590bd72|43462b8|承認|承認|採用|
|scoring.copy.aboutSheetAndStartRow|980c5a5bab6a0021|43462b8|承認|承認|採用|
|scoring.copy.startGradingAtTheLastRow|2835156bf73a94e1|43462b8|承認|承認|採用|
|scoring.copy.startAtLastRow|1fb2756190537f44|43462b8|承認|承認|採用|
|scoring.copy.startRow|a50d4407e692b7ee|5d3c034|承認|承認|採用|
|scoring.copy.firstRowToGrade|680d16f58fa2a9bf|5d3c034|承認|承認|採用|
|scoring.copy.sheet|260cf301f6224f9b|43462b8|承認|承認|採用|
|scoring.copy.chooseAResponseSheet2|2baf178dcf891def|43462b8|承認|承認|採用|
|scoring.copy.openResponseSpreadsheet|66695c42b3f59fa9|43462b8|承認|承認|採用|
|scoring.copy.actions|08329f3d5ee3291a|43462b8|承認|承認|採用|
|scoring.copy.header|9c4c9ff84c577580|43462b8|承認|承認|採用|
|scoring.copy.row2|deba95f5ba14268f|43462b8|承認|承認|採用|
|scoring.copy.studentResponse|9aca71d0f24a2e19|43462b8|承認|承認|採用|
|scoring.copy.saveAll|0ae80d3799dc2a18|5d3c034|承認|承認|採用|
|scoring.copy.returnFromALabelToIts|bcd65e6481bb1807|5d3c034|承認|承認|採用|
|scoring.copy.inCommentsGoToTheNext|ee30b4f1b2d7ba3a|5d3c034|承認|承認|採用|
|scoring.copy.goToRules|ea6aa5948cf8d793|5d3c034|承認|承認|採用|
|scoring.copy.openGradingSpreadsheet|9160a1f54aa4dc4c|5d3c034|承認|承認|採用|
|scoring.copy.recalculateAllScoresAndComments|41b9b2157c994b1b|5d3c034|承認|承認|採用|
|scoring.copy.editLabelOrReturnToScore|456bc29276414695|5d3c034|承認|承認|採用|
|scoring.copy.replaceASingleDigitScoreOr|709e1b721685f43c|5d3c034|承認|承認|採用|
|scoring.copy.nextScoreThenComments|1d187ae1328c53ba|5d3c034|承認|承認|採用|
|scoring.copy.switchResponseSheets|d6f124157f560451|5d3c034|承認|承認|採用|
|scoring.copy.moveBetweenScoresThenToComments|2cceb376b8b7e991|5d3c034|承認|承認|採用|
|scoring.copy.previousOrNextStudent|137f97429fc8938b|5d3c034|承認|承認|採用|
|scoring.copy.keyboardShortcuts|68447e333196b4e1|43462b8|承認|承認|採用|
|setting.export.loadClassDates|5ea19b7b7635e80e|43462b8|承認|承認|採用|
|setting.export.chooseAnICSFileUpTo|ef05cb456737fe3e|43462b8|承認|承認|採用|
|setting.export.chooseTheValueToExport|61ff0b8202c2fc49|43462b8|承認|承認|採用|
|setting.export.chooseAClassDateAnd1|fe20bb9113af36ed|43462b8|承認|承認|採用|
|setting.export.save|85da2ad4dd608385|5d3c034|承認|承認|採用|
|setting.export.download|3d14ef10aa82293a|5d3c034|承認|承認|採用|
|setting.export.theGradesWillBeSavedTo|51a1e707fb677574|5d3c034|承認|承認|採用|
|setting.export.students|fbf524403837189c|43462b8|承認|承認|採用|
|setting.export.confirmExport|b8aee29b1b153891|5d3c034|承認|承認|採用|
|setting.export.gradeExportSettingsJSONCreated|dec705c65223b79f|43462b8|承認|承認|採用|
|setting.export.delete|62c1c1f07dea5f65|43462b8|承認|承認|採用|
|setting.export.theWorkingDraftAndOriginalResponses|06832d696d97dc26|43462b8|承認|承認|採用|
|setting.export.deletePreset|9a744d1ebbf11298|43462b8|承認|承認|採用|
|setting.export.chooseAPreset|f425f2b066741ebb|43462b8|承認|承認|採用|
|setting.export.presetSaved|da0458be08827ead|43462b8|承認|承認|採用|
|setting.export.draftSaved|50da390bcf126d56|43462b8|承認|承認|採用|
|setting.export.assignAResponseToEachOf|1a7f0ea7200fcad7|43462b8|承認|承認|採用|
|setting.export.chooseTheClassDateAndGrade|d812d9e2799bc7e4|43462b8|承認|承認|採用|
|setting.export.chooseAClass|cde1bf7f4722cdc5|43462b8|承認|承認|採用|
|setting.export.discardUnsavedInput|03b68aec90061f8b|43462b8|承認|承認|採用|
|setting.export.reloadSavedSettings|fc2c1458a2369cef|43462b8|承認|承認|採用|
|setting.export.draftSaved2|c2739b5a6c821c49|43462b8|承認|承認|採用|
|setting.export.chooseACorrectedDate|1bd9802b4a46e566|5d3c034|承認|承認|採用|
|setting.export.unknownDate|09626862d418f960|5d3c034|承認|承認|採用|
|setting.export.assignAtMostOneResponseTo|529fa5f234002e45|43462b8|承認|承認|採用|
|setting.export.chooseAnActionForEachResponse|d756659124b1de95|43462b8|承認|承認|採用|
|setting.export.checkComplete|a2c8960269300596|43462b8|承認|承認|採用|
|setting.export.applyYourPendingEditsFirst|56a71c53ab54f8a3|43462b8|承認|承認|採用|
|setting.export.useImportedDecision|e18a8cd2cf271e7c|43462b8|承認|承認|採用|
|setting.export.keepCurrentDecision|31d72395c621baf8|43462b8|承認|承認|採用|
|setting.export.chooseWhichToKeep|93f3f4f9bc370f07|43462b8|承認|承認|採用|
|setting.export.imported|6b2d484745582f06|43462b8|承認|承認|採用|
|setting.export.current|7e204862ffee9d50|43462b8|承認|承認|採用|
|setting.export.reviewExport|953f514575e5ae5d|5d3c034|承認|承認|採用|
|setting.export.checkedNoErrors|7d9ec1828765c412|5d3c034|承認|承認|採用|
|setting.export.reviewThePreExportCheck|8daf9d21357d4f84|5d3c034|承認|承認|採用|
|setting.export.uTF8WithBOM|6b41b361c26a9ab8|5d3c034|承認|承認|採用|
|setting.export.cSVFilesWillBeCombinedInto|01718bdf6bb76d72|5d3c034|承認|承認|採用|
|setting.export.eachClassSessionHasItsOwn|cca21d3e0516bd0b|43462b8|承認|承認|採用|
|setting.export.exportFiles|b5def124c10a1dcc|5d3c034|承認|承認|採用|
|setting.export.setSessionsForThisDate|1ed997981c26b992|43462b8|承認|承認|採用|
|setting.export.sessions|2a10969385f15eeb|43462b8|承認|承認|採用|
|setting.export.classDate|c5963795b4ddab24|5d3c034|承認|承認|採用|
|setting.export.setTheNumberOfSessionsFor|f5a770313ae798c9|43462b8|承認|承認|採用|
|setting.export.correctIndividualDatesIncludingTyposThat|afaaeadc0156e4cc|43462b8|承認|承認|採用|
|setting.export.nothingToReviewInThisStep|121f23e152fd7ee4|43462b8|承認|承認|採用|
|setting.export.applyChangesForThisClass|a4e86dac583d78a0|43462b8|承認|承認|採用|
|setting.export.individualAndBulkChanges|bf91042f5628295d|43462b8|承認|承認|採用|
|setting.export.classToReview|76844a93f8e9d43d|43462b8|承認|承認|採用|
|setting.export.markedAsScheduled|12b045557d355f0f|5d3c034|承認|承認|採用|
|setting.export.markedAsExtra|e45f3db16ffd479b|5d3c034|承認|承認|採用|
|setting.export.detail|c1b478ca80450ffb|5d3c034|承認|承認|採用|
|setting.export.dateCorrected|828c376254d2515e|43462b8|承認|承認|採用|
|setting.export.keepAsExtra|d8b4132ed33b71ab|5d3c034|承認|承認|採用|
|setting.export.responseSelected|e479efed6833183a|43462b8|承認|承認|採用|
|setting.export.splitSessions|bc0fea2aafdb0cfb|43462b8|承認|承認|採用|
|setting.export.undo|bdc9ec1ba8feccb3|5d3c034|承認|承認|採用|
|setting.export.exportPreview|220cab84bbd8de52|43462b8|承認|承認|採用|
|setting.export.sheet|e0c68ee9568ebc06|5d3c034|承認|承認|採用|
|setting.export.action|6e2d1eb13c7f0714|5d3c034|承認|承認|採用|
|setting.export.grade|4383604125025f0b|5d3c034|承認|承認|採用|
|setting.export.response|7bbe4e297e0f0b18|5d3c034|承認|承認|採用|
|setting.export.submitted|2678d0cf054078e7|5d3c034|承認|承認|採用|
|setting.export.student|fc5580c1e9916d6b|5d3c034|承認|承認|採用|
|setting.export.classes|ebd5a359e7f462d1|5d3c034|承認|承認|採用|
|setting.export.reason|10bad7c08a7757e1|5d3c034|承認|承認|採用|
|setting.export.correctOnlyDateTyposAndSelect|e3823d7d90664327|5d3c034|承認|承認|採用|
|setting.export.applyPendingEditsUnderIndividualAnd|3ab7c23dc1be3521|43462b8|承認|承認|採用|
|setting.export.splitSessions2|a5d602658dc0227b|5d3c034|承認|承認|採用|
|setting.export.close|47dc208f605be035|5d3c034|承認|承認|採用|
|setting.export.showDetails|98c5afd1cc748922|5d3c034|承認|承認|採用|
|setting.export.blank|1328f4d41174b73e|5d3c034|承認|承認|採用|
|setting.export.reviewIndividually|4999832545d5e19c|43462b8|承認|承認|採用|
|setting.export.useThisResponse|8080f767bf60b19c|43462b8|承認|承認|採用|
|setting.export.assignSession|14d3f46921afdc4e|43462b8|承認|承認|採用|
|setting.export.keepAsExtra2|d5470a1fe984acca|5d3c034|承認|承認|採用|
|setting.export.correctOnSheet|05cb7ee88616b3da|43462b8|承認|承認|採用|
|setting.export.reviewSelection|d49e07c8e7e615d3|43462b8|承認|承認|採用|
|setting.export.sessionNeeded|46b7e83ed7b49983|43462b8|承認|承認|採用|
|setting.export.reviewCorrection|80990afc07a58592|43462b8|承認|承認|採用|
|setting.export.useThisValue|74adb577fba8d058|43462b8|承認|承認|採用|
|setting.export.chooseAValue|7ee523c3ffa10c0f|43462b8|承認|承認|採用|
|setting.export.repeatSubmission|594a9ddabc848a59|43462b8|承認|承認|採用|
|setting.export.afterSubmissionDate|db90739484487be1|43462b8|承認|承認|採用|
|setting.export.unscheduled|2b9747fa90b24d8d|43462b8|承認|承認|採用|
|setting.export.selectRefreshInThePreExport|f99854d89af2e9e2|5d3c034|承認|承認|採用|
|setting.export.confirmSessions|a7558294249310ed|43462b8|承認|承認|採用|
|setting.export.assignASessionEvenForStudents|d9c69bfbda4994fb|43462b8|承認|承認|採用|
|setting.export.classSession|752c185973264a85|43462b8|承認|承認|採用|
|setting.export.exclude|d0f64f74d3ff4012|43462b8|承認|承認|採用|
|setting.export.session2|193c27b0c99b1ac4|5d3c034|承認|承認|採用|
|setting.export.session1|35369f9ab6c98fd7|5d3c034|承認|承認|採用|
|setting.export.chooseASession|31418cbb824645a9|43462b8|承認|承認|採用|
|setting.export.responseSheet|a3c870c995d9161f|43462b8|承認|承認|採用|
|setting.export.runPreExportCheck|7b0299a9e0dcfbea|5d3c034|承認|承認|採用|
|setting.export.blankCellsRepresentMissingValuesThe|cef9db585ac47eca|5d3c034|承認|承認|採用|
|setting.export.exampleWithFictionalData|e204c8fceb13df5a|43462b8|承認|承認|採用|
|setting.export.sampleExport|43f935390513b256|43462b8|承認|承認|採用|
|setting.export.review|d7286abaf059180f|43462b8|承認|承認|採用|
|setting.export.sampleResponse|14ccb07557ca630a|43462b8|承認|承認|採用|
|setting.export.samRivera|f300981e6e5963aa|43462b8|承認|承認|採用|
|setting.export.alexLee|54861598896070ac|43462b8|承認|承認|採用|
|setting.export.addColumn|e462f4057d26f1ce|43462b8|承認|承認|採用|
|setting.export.leadingColumns|abd54bef561421fb|43462b8|承認|承認|採用|
|setting.export.rosterOrder|0ae00080e2cde4a5|43462b8|承認|承認|採用|
|setting.export.studentNumberBlanksLast|31efaf31837efbc2|43462b8|承認|承認|採用|
|setting.export.nameAscendingNumericOrder|5564ad73d619c404|43462b8|承認|承認|採用|
|setting.export.studentOrder|c58728d0046fb79b|43462b8|承認|承認|採用|
|setting.export.gradeColumn|d6b642e8a512a627|43462b8|承認|承認|採用|
|setting.export.responseSheetColumns|f15435d283e0df0a|43462b8|承認|承認|採用|
|setting.export.classDateColumn|087228dded2b4290|43462b8|承認|承認|採用|
|setting.export.columnsAndOrder|52847c5b32f842fa|43462b8|承認|承認|採用|
|setting.export.leaveDatesBlankForNoLimit|541910c5a2a609fe|43462b8|承認|承認|採用|
|setting.export.blankForNoLimit|9d6fa3ef32b290d7|43462b8|承認|承認|採用|
|setting.export.endDate|e57ea08d9d24d50c|43462b8|承認|承認|採用|
|setting.export.startDate|103ae95f306946f5|43462b8|承認|承認|採用|
|setting.export.useAllDates|b70ee85c329221c1|43462b8|承認|承認|採用|
|setting.export.dateRange|bd4baad09989ea03|43462b8|承認|承認|採用|
|setting.export.responseSheets|ad758c9f8f52a302|5d3c034|承認|承認|採用|
|setting.export.students2|aaf0c341c15dee53|5d3c034|承認|承認|採用|
|setting.export.responsesAllDates|37db4ffbf6534de7|5d3c034|承認|承認|採用|
|setting.export.selectAll|8c07db5583bc52c5|5d3c034|承認|承認|採用|
|setting.export.clearSelection|346546fb5b49fe3d|5d3c034|承認|承認|採用|
|setting.export.selected|7edcf3ac3710fb19|5d3c034|承認|承認|採用|
|setting.export.importJSON|cdff9dcfe3234ee2|43462b8|承認|承認|採用|
|setting.export.gradeExportSettingsJSON|284693f0f3a214b2|43462b8|承認|承認|採用|
|setting.export.draftPending|59322c597361be63|43462b8|承認|承認|採用|
|setting.export.saveDraft|7f8e24591eb17397|43462b8|承認|承認|採用|
|setting.export.includeClassesAndDatesInThe|ccc8a5b0a803e807|43462b8|承認|承認|採用|
|setting.export.saveAs|25fd8bdaa0f14a0d|43462b8|承認|承認|採用|
|setting.export.presetName|b97e80adb2491444|43462b8|承認|承認|採用|
|setting.export.load|039370a0f4cf86bd|43462b8|承認|承認|採用|
|setting.export.chooseAPreset2|dc6ef8aa17e45df3|43462b8|承認|承認|採用|
|setting.export.chooseClassesAndAClassDate|a2094384abe9d81a|43462b8|承認|承認|採用|
|setting.export.exportSteps|89e752bc8740162a|43462b8|承認|承認|採用|
|setting.export.backToCheck|746841c7fa272313|43462b8|承認|承認|採用|
|setting.export.classSchedule|a15d4f875b6863c2|43462b8|承認|承認|採用|
|setting.export.exportPreview2|d6f12efd891f71a6|43462b8|承認|承認|採用|
|setting.export.preExportCheck|ae0f210ef4dcb813|5d3c034|承認|承認|採用|
|setting.export.load2|5393cd4683c0a0db|43462b8|承認|承認|採用|
|setting.export.loadExportSettingsAndSavedPresets|2314276a0e74fbbe|43462b8|承認|承認|採用|
|setting.export.loadingSettingsAndRoster|9b9d56c05d056839|43462b8|承認|承認|採用|
|setting.export.noLimit|9c5c4f91cb89f200|43462b8|承認|承認|採用|
|setting.export.allDates|ab25a165e3ddda5b|43462b8|承認|承認|採用|
|setting.export.loadingResponse|5b85261bb486fa21|43462b8|承認|承認|採用|
|setting.export.includeInBulkUpdate|5496ad3c2c1c7f76|43462b8|承認|承認|採用|
|setting.export.action2|c0d966745c3778d4|43462b8|承認|承認|採用|
|setting.export.response2|bdd1b32bf6892312|43462b8|承認|承認|採用|
|setting.export.assignSessionsInDisplayOrder|9d987b738c8b62f1|43462b8|承認|承認|採用|
|setting.export.useForThisSession|bc60f2b53e965c30|5d3c034|承認|承認|採用|
|setting.export.excludeThisResponse|a481ceef4c5a4dfb|43462b8|承認|承認|採用|
|setting.export.chooseAnAction|8934b3f9fae14fc4|43462b8|承認|承認|採用|
|setting.export.dateForExport|b02b43c9e6ec62fd|43462b8|承認|承認|採用|
|setting.export.dateHandling|9d2c1378c60184e8|43462b8|承認|承認|採用|
|setting.export.keepAsExtraOnTheRight|684e855b3894ba02|5d3c034|承認|承認|採用|
|setting.export.treatAsScheduledOrCorrectThe|38ea27b495547515|43462b8|承認|承認|採用|
|setting.export.chooseADateOptional|41da7d8ca06b7116|43462b8|承認|承認|採用|
|setting.export.nearbyClassDates|0c8e73689517fd1e|43462b8|承認|承認|採用|
|setting.export.grade2|92d4c2be83accd22|43462b8|承認|承認|採用|
|setting.export.unknown|3f3717e30e1fcb90|43462b8|承認|承認|採用|
|setting.export.submitted2|2472cc80379038b3|43462b8|承認|承認|採用|
|setting.export.couldntSaveTheDraftYourInput|3cee6a910de26f6a|43462b8|承認|承認|採用|
|setting.export.response3|60a9f17037311ed1|43462b8|承認|承認|採用|
|setting.export.studentsNo|d42290c683502d13|43462b8|承認|承認|採用|
|setting.export.studentsEmail|89e65b85f60a2c24|43462b8|承認|承認|採用|
|setting.export.studentsName|fc993b0c2e811847|43462b8|承認|承認|採用|
|setting.export.studentsNumber|92caef26994df3f2|43462b8|承認|承認|採用|
|setting.export.missingField|38689bc0b65c9f44|43462b8|承認|承認|採用|
|setting.createBook|8c84c75efa88db05|43462b8|承認|承認|採用|
|sheet.menu.title|19079dddc11ee98f|43462b8|承認|承認|採用|
|sheet.menu.settings|08b66ddfc936fb1d|43462b8|承認|承認|採用|
|sheet.menu.scoring|07e7a7fb0a6fa681|43462b8|承認|承認|採用|
|sheet.menu.templates|8888aaae5822f0c2|43462b8|承認|承認|採用|
|sheet.menu.recheck|12de5254b70eddcf|43462b8|承認|承認|採用|
|sheet.menu.adopt|d560750228ed1db7|43462b8|承認|承認|採用|
|sheet.menu.extra|a84e76a8c77f96cf|43462b8|承認|承認|採用|
|sheet.gradeNumber|c09e5333b68afa9f|43462b8|承認|承認|採用|
|sheet.gradeExtra|315e7f68a484b61b|43462b8|承認|承認|採用|
|sheet.gradeSlot|b8b40b12f2afe030|43462b8|承認|承認|採用|
|sheet.materialRetry|4ab593228f769197|43462b8|承認|承認|採用|
|sheet.classes|d6ee22336956208d|43462b8|承認|承認|採用|
|sheet.mapping|1f217bacb57a2e24|43462b8|承認|承認|採用|
|sheet.errors|7dd14acdc55adabc|43462b8|承認|承認|採用|
|sheet.system|9ac74be773e621b5|43462b8|承認|承認|採用|
|sheet.evaluation|243dae321b506e44|43462b8|承認|承認|採用|
|sheet.templates|3d60139d30e27cf8|43462b8|承認|承認|採用|
|sheet.oldSystem|02da3f204daa50c1|43462b8|承認|承認|採用|
|sheet.className|c29cba9691f183ea|5d3c034|承認|承認|採用|
|sheet.courseId|ad99a9dedeecda72|5d3c034|承認|承認|採用|
|sheet.sync|e195a9c631b1b673|43462b8|承認|承認|採用|
|sheet.number|9532372b115200df|43462b8|承認|承認|採用|
|sheet.name|50ba8ca993578109|5d3c034|承認|承認|採用|
|sheet.exclude|fbd5638a70ca3d6a|43462b8|承認|承認|採用|
|sheet.sourceId|0610848bcc83ce5a|43462b8|承認|承認|採用|
|sheet.sourceBook|50fba14b26204784|43462b8|承認|承認|採用|
|sheet.sourceName|b0a523fb313cce05|43462b8|承認|承認|採用|
|sheet.sourceRow|877b220b670b4453|43462b8|承認|承認|採用|
|sheet.note|2a27f19dea3280a2|43462b8|承認|承認|採用|
|sheet.time|342e00b2067637a8|43462b8|承認|承認|採用|
|sheet.tab|d92178454ba71839|43462b8|承認|承認|採用|
|sheet.row|be46abcc9b72f412|43462b8|承認|承認|採用|
|sheet.errorType|a195e9a34e8c36ca|43462b8|承認|承認|採用|
|sheet.errorMessage|37da9dee201f713f|43462b8|承認|承認|採用|
|sheet.kind|433ca44f8b36f028|43462b8|承認|承認|採用|
|sheet.content|fb4e7b9432127ef5|43462b8|承認|承認|採用|
|sheet.process|dec451879ee23e12|43462b8|承認|承認|採用|
|sheet.body|ae897232c6b9545d|5d3c034|承認|承認|採用|
|sheet.management|cbc8bb77bb860d48|43462b8|承認|承認|採用|
|sheet.review|ba1982e2b3e0b6ff|43462b8|承認|承認|採用|
|sheet.waiting|4f8a726c8ba9a0a0|43462b8|承認|承認|採用|
|sheet.prepared|96168237160cc94c|43462b8|承認|承認|採用|
|sheet.failed|3671b52e66f3e814|43462b8|承認|承認|採用|
|sheet.error|4eb9cf85ca1c3214|43462b8|承認|承認|採用|
|sheet.templateName|c90ae50dada93483|43462b8|承認|承認|採用|
|sheet.slot|ce2ad3eee26de7ac|5d3c034|承認|承認|採用|
|sheet.output|f42810a1886f038a|43462b8|承認|承認|採用|
|sheet.visible|d9aca63e4e16ae80|43462b8|承認|承認|採用|
|sheet.enabled|9cee2bd91d60e203|43462b8|承認|承認|採用|
|sheet.templateNote|5494663124cf36a2|43462b8|承認|承認|採用|
|sheet.slotNote|0f5a13192a0b13e4|5d3c034|承認|承認|採用|
|sheet.outputNote|28e5f7bd5373cc84|43462b8|承認|承認|採用|
|sheet.visibleNote|365183ece5273145|43462b8|承認|承認|採用|
|sheet.enabledNote|7d656654858fb975|43462b8|承認|承認|採用|
|sheet.conflict|82821b91cf0c09be|43462b8|承認|承認|採用|
|sheet.languageSave|7940054ec741e3a3|43462b8|承認|承認|採用|
|sheet.recoverConfig|7577f11bb2978b22|43462b8|承認|承認|採用|
|sheet.bindingConflict|e0da733041935667|43462b8|承認|承認|採用|
|sheet.dateQuestion|24bf7ec246071c0f|43462b8|承認|承認|採用|
|setting.fixedColumns|46072e79d798ab42|43462b8|承認|承認|採用|
|sheet.formTemplate|bea4e1128bbcea9d|43462b8|承認|承認|採用|
|sheet.dateHelp|182e5a9113f087c4|43462b8|承認|承認|採用|
|sheet.importColumns|fdb4e24feac14b0b|43462b8|承認|承認|採用|
|setting.next|bb18caeaf590c433|43462b8|承認|承認|採用|
|setting.back|558f8f00d0c24924|43462b8|承認|承認|採用|
|setting.backToPrevious|9bca6c7116fb5c2d|43462b8|承認|承認|採用|
|setting.backToCheck|e118ffa9f030138a|43462b8|承認|承認|採用|
|setting.gradeNext1|e58ebbb452775ecd|43462b8|承認|承認|採用|
|setting.gradeNext2|c8119e1d9e378999|43462b8|承認|承認|採用|
|setting.gradeNext3|b199b15f9c667861|43462b8|承認|承認|採用|
|setting.maintenance|079cf25f145fd588|43462b8|承認|承認|採用|
|setting.automationSettings|4dd8016381d021a2|43462b8|承認|承認|採用|
|common.theme|bd5ba110bf2ce3c5|43462b8|承認|承認|採用|
|common.unsaved|8686c5f0e7b78897|43462b8|承認|承認|採用|
|common.loadFailed|f38d98e2155dcff2|43462b8|承認|承認|採用|
|setting.profile|35de62498ddb1103|43462b8|承認|承認|採用|
|setting.exportSteps|b64a0cc14caaa5ad|43462b8|承認|承認|採用|
|setting.grade1|dfe74ef6d0163c8e|43462b8|承認|承認|採用|
|setting.grade2|8220347f4f30cb08|43462b8|承認|承認|採用|
|setting.grade3|a11443534f4f51b3|43462b8|承認|承認|採用|
|setting.grade4|9db635a97eb75954|43462b8|承認|承認|採用|
|setting.presets|92a811c11f9869f3|43462b8|承認|承認|採用|
|scoring.keys|72853d5ac4e6af23|43462b8|承認|承認|採用|
|setting.hint.prepare|17aea5423d17474d|43462b8|承認|承認|採用|
|setting.step.classes|6f9f158d20323bf2|43462b8|承認|承認|採用|
|setting.hint.classes|a3734c78942f4d71|43462b8|承認|承認|採用|
|setting.step.forms|f5397bc3bb813161|43462b8|承認|承認|採用|
|setting.hint.forms|a66bbe87293f35aa|43462b8|承認|承認|採用|
|setting.step.fields|44f5befee01fa241|43462b8|承認|承認|採用|
|setting.hint.fields|bdd913ff70b20cc0|43462b8|承認|承認|採用|
|setting.step.sources|edfe950dc58ede18|43462b8|承認|承認|採用|
|setting.hint.sources|e0a2e0e9185a2ba0|43462b8|承認|承認|採用|
|setting.step.template|fb3fcda124adfaec|43462b8|承認|承認|採用|
|setting.hint.template|00c7c8d38e3cb7f0|43462b8|承認|承認|採用|
|setting.hint.publish|cd056ba87c55587f|43462b8|承認|承認|採用|
|setting.hint.automation|fdd8f586997c8e36|43462b8|承認|承認|採用|
|common.error|ff7d8233a9a7987c|5d3c034|承認|承認|採用|
|setting.rateLimit#one_one|5c4625810315c136|43462b8|承認|承認|採用|
|setting.rateLimit#one_other|e4ad07b694db4107|43462b8|承認|承認|採用|
|setting.rateLimit#other_one|826c44180885cacf|43462b8|承認|承認|採用|
|notification.repeats#one_one|609b98dcf66fa559|5d3c034|承認|承認|採用|
|notification.repeats#one_other|827e9815eed7998f|5d3c034|承認|承認|採用|
|notification.repeats#other_other|1fb2016ecef3af44|43462b8|承認|承認|採用|
|setting.progressFor.notChecked|37ba942af0a257d9|43462b8|承認|承認|採用|
|setting.visibleProgress.resumeColumnSetup|e882f4922696414d|43462b8|承認|承認|採用|
|setting.visibleProgress.openThisStepToTry|04e089fe3d048811|43462b8|承認|承認|採用|
|setting.updateTemplatePreview.theMessageIsEmpty|6ba530b339684b7f|43462b8|承認|承認|採用|
|setting.updateTemplatePreview.couldnTRefreshThePreview|d6cdac8fea148bfd|43462b8|承認|承認|採用|
|setting.updateTemplatePreview.updatingThePreview|a4242669e0847cab|43462b8|承認|承認|採用|
|setting.updateTemplatePreview.thePreviewUpdatesAsYou|de8c06ce23603726|43462b8|承認|承認|採用|
|setting.updateTemplatePreview.updatingPreview|53c14eb043bae86b|43462b8|承認|承認|採用|
|setting.runTemplatePreview.couldnTUpdatePreview|8477feb2cb479299|43462b8|承認|承認|採用|
|setting.runTemplatePreview.selectRefreshPreviewToTry|8692bed7c2b19808|43462b8|承認|承認|採用|
|setting.offerSettingsDownload.saveSettingsAsJSON|35b3aa58637ce7a3|43462b8|承認|承認|採用|
|setting.task.yourInputIsStillHere|12343240acc9c0c9|5d3c034|承認|承認|採用|
|setting.helpButton.help|10ca4a602133929c|43462b8|承認|承認|採用|
|setting.sheetButton.openSheet|bbb266b3afb625dc|43462b8|承認|承認|採用|
|setting.sheetButton.createTheSheetFirst|5c5f90de67f0d49e|43462b8|承認|承認|採用|
|setting.saveFooter.saveThisStep|e75232e692152c90|43462b8|承認|承認|採用|
|setting.saveFooter.saveSettings|5bc9e106b4297909|43462b8|承認|承認|採用|
|setting.saveFooter.youCanSaveUnfinishedSettings|20f3f811aed542e8|43462b8|承認|承認|採用|
|setting.saveFooter.undoChanges|00061ec3e6c4de3c|43462b8|承認|承認|採用|
|setting.headerOptions.chooseAColumn|27c09f3bf28a4753|43462b8|承認|承認|採用|
|setting.headerOptions.createNew|bd14f77fe7b86e4c|43462b8|承認|承認|採用|
|setting.pageStatus.complete|9b0fd7f6d717ed7c|43462b8|承認|承認|採用|
|setting.pageStatus.incomplete|2de6505a37a77a6f|43462b8|承認|承認|採用|
|setting.pageStatus.needsReview|295ea213bb46251a|43462b8|承認|承認|採用|
|setting.pageStatus.next|48cc97b4a516bb3f|43462b8|承認|承認|採用|
|setting.pageStatus.restoreYourSettings|d200e841c3e5acdd|43462b8|承認|承認|採用|
|setting.pageStatus.theLastSaveCouldnT|750cc3b8eb531ad7|43462b8|承認|承認|採用|
|setting.pageStatus.toStopAutomationGoTo|e19eadad8a517a0b|43462b8|承認|承認|採用|
|setting.step.classes2|2760ef834f73666f|43462b8|承認|承認|採用|
|setting.step.selected|c597a27f5524dc72|43462b8|承認|承認|採用|
|setting.step.students|8a7b7cf4aed927ff|43462b8|承認|承認|採用|
|setting.step.getClasses|4b2fc888e9fd4463|43462b8|承認|承認|採用|
|setting.step.classesAreSortedByThe|21dc511a31bf14de|43462b8|承認|承認|採用|
|setting.step.getOrRefresh|89fd2ac606f6e16d|43462b8|承認|承認|採用|
|setting.step.selectClasses|b672771103dbec70|43462b8|承認|承認|採用|
|setting.step.openClasses|d3512911315cc7bc|43462b8|承認|承認|採用|
|setting.step.getStudentsForSelectedClasses|e259086d59c11c80|43462b8|承認|承認|採用|
|setting.step.getOrRefreshStudents|979dd4a9926a335d|43462b8|承認|承認|採用|
|setting.step.checkStudents|a8361606f094cb81|43462b8|承認|承認|採用|
|setting.step.refreshSelection|f2dec3bcefd00c82|43462b8|承認|承認|採用|
|setting.step.sortRowsOnTheSheets|ae3ff4f2459a2b98|43462b8|承認|承認|採用|
|setting.step.responseConnections|e1b1da4ef485d2a8|43462b8|承認|承認|採用|
|setting.step.checkUngradedResponsesPendingPosts|e809d1f3ffb8b8b4|5d3c034|承認|承認|採用|
|setting.mapping.responseSheetsAndClasses|00566323c279da11|43462b8|承認|承認|採用|
|setting.mapping.matchEachResponseSheetTo|3962440c24420af7|43462b8|承認|承認|採用|
|setting.mapping.openMappings|e3b1f7116b6e9f53|5d3c034|承認|承認|採用|
|setting.mapping.refreshMappings|46b522e6fd6e1857|43462b8|承認|承認|採用|
|setting.mapping.refreshAfterAddingClassesOr|d359d684c5efc7ea|43462b8|承認|承認|採用|
|setting.mapping.prepareFormsAndConnectResponses|d65c5aaf02360ce1|43462b8|承認|承認|採用|
|setting.mapping.checkOrChangeClasses|9a445e7c3f90c076|43462b8|承認|承認|採用|
|setting.sheetHelp.moveThisWindowToEdit|6acb6ee911708324|43462b8|承認|承認|採用|
|setting.columnMessages.someClassesStillNeedColumn|2458d3c7a82bfd30|43462b8|承認|承認|採用|
|setting.columnMessages.resumeColumnSetup|3ead5517bf0498bc|43462b8|承認|承認|採用|
|setting.columnMessages.toCreateOnSaveMissing|f7494ab3a3f75c0d|43462b8|承認|承認|採用|
|setting.fields.studentEmailColumn|24ca93775244b7d5|43462b8|承認|承認|採用|
|setting.fields.matchesRespondentsToTheRoster|902345b8dd1d1747|43462b8|承認|承認|採用|
|setting.fields.studentNameColumn|8cd0240a121b0028|43462b8|承認|承認|採用|
|setting.fields.showsStudentNamesInImported|3794fd3e34e6a251|43462b8|承認|承認|採用|
|setting.fields.columnThatMarksWorkAs|c46475ffd66797b7|43462b8|承認|承認|採用|
|setting.fields.aNonemptyValueIncludesThe|e72015a67849fc98|5d3c034|承認|承認|採用|
|setting.fields.addField|a6b81cd3827d8b75|43462b8|承認|承認|採用|
|setting.fields.columnRoles|fce0c8b1da1e0caa|43462b8|承認|承認|採用|
|setting.fields.allClassesUseTheSame|d42f92b0049c5b11|43462b8|承認|承認|採用|
|setting.fields.getColumnNamesFromResponses|6e878f497cbb423d|43462b8|承認|承認|採用|
|setting.fields.loadingColumnNames|1c89042ea748609f|43462b8|承認|承認|採用|
|setting.fields.fieldsToIncludeInFeedback|a4bc91b239b9f77f|43462b8|承認|承認|採用|
|setting.fields.inTheBottomRowChoose|9fbb2b509cd8c11d|43462b8|承認|承認|採用|
|setting.fields.addAFieldInThe|7144d722500b9576|43462b8|承認|承認|採用|
|setting.fields.feedbackFieldRules|9dcf6b84454ae8e9|43462b8|承認|承認|採用|
|setting.fields.responseColumn|8a15c9300afba0ea|43462b8|承認|承認|採用|
|setting.fields.placeholder|da4765b7e03de7f1|43462b8|承認|承認|採用|
|setting.fields.format|a80c9c3690b2997e|43462b8|承認|承認|採用|
|setting.gradeExample.originalGrade|ae4a18e35eea3fc9|43462b8|承認|承認|採用|
|setting.scaleSummary.more|da38b8c18e699dab|43462b8|承認|承認|採用|
|setting.scaleSummary.noConversionsYet|110e02ed01a3a0ab|43462b8|承認|承認|採用|
|setting.gradeRows.originalValue|c54e57094e482950|43462b8|承認|承認|採用|
|setting.gradeRows.displayAs|da1ba94707c5b44d|43462b8|承認|承認|採用|
|setting.gradeRows.delete|5932d9388e740437|43462b8|承認|承認|採用|
|setting.gradeScale.sharedConversionsForLinkedFields|b4d1b7f5fc93bd90|43462b8|承認|承認|採用|
|setting.gradeScale.sharedConversions|0db167d04219233b|43462b8|承認|承認|採用|
|setting.gradeScale.unmatchedValuesStayUnchangedNumbers|e3ae23c4e6617639|43462b8|承認|承認|採用|
|setting.gradeScale.addConversion|76ee26c87ea8519f|43462b8|承認|承認|採用|
|setting.fieldScale.gradeConversion|929d4232a5bad338|43462b8|承認|承認|採用|
|setting.fieldScale.shared|998371d22e9df757|43462b8|承認|承認|採用|
|setting.fieldScale.useSharedConversions|cd3ecd3ea885fa2a|43462b8|承認|承認|採用|
|setting.fieldScale.customizeThisField|cafdc42b0e670a24|43462b8|承認|承認|採用|
|setting.fieldScale.conversionsByField|0407e13a305b2a07|43462b8|承認|承認|採用|
|setting.fieldScale.thisFieldUsesTheShared|29cce04c4867f7a7|43462b8|承認|承認|採用|
|setting.fieldCard.newColumnName|7595874af5bdec7b|43462b8|承認|承認|採用|
|setting.fieldCard.toCreate|0ed593d8e4e3b27d|43462b8|承認|承認|採用|
|setting.fieldCard.textAsEntered|2c99496dc2a09d9d|43462b8|承認|承認|採用|
|setting.fieldCard.date|75049d1fa88130ba|43462b8|承認|承認|採用|
|setting.fieldCard.gradeConvertToALevel|310bbc02bf638da8|43462b8|承認|承認|採用|
|setting.fieldCard.field|23d0cb28b3327c6f|43462b8|承認|承認|採用|
|setting.fieldCard.move|a1173b8882bf6569|43462b8|承認|承認|採用|
|setting.fieldCard.dragOrUseTheUp|808b228e84b5374d|43462b8|承認|承認|採用|
|setting.fieldCard.eGFeedback|a00dda0e8c7d645a|43462b8|承認|承認|採用|
|setting.fieldCard.removeFromFeedback|0d5adb25d58e75e0|43462b8|承認|承認|採用|
|setting.tokenItems.studentName|ff56bee6da8224bd|43462b8|承認|承認|採用|
|setting.tokenItems.studentsName|164856a7c3932194|43462b8|承認|承認|採用|
|setting.tokenItems.hanaYamada|fe16165c7c643ce7|43462b8|承認|承認|採用|
|setting.tokenItems.className|0ad7b55ce9897926|43462b8|承認|承認|採用|
|setting.tokenItems.studentsClass|30e51d49f417ef11|43462b8|承認|承認|採用|
|setting.tokenItems.classA|e80ae794d3363a76|43462b8|承認|承認|採用|
|setting.tokenItems.classroomCourseID|b4b54b4a871d3685|43462b8|承認|承認|採用|
|setting.tokenItems.studentsCourseID|daa03b2e9c1c80cf|43462b8|承認|承認|採用|
|setting.tokenItems.postNumber|6ac632a7fc2008c4|43462b8|承認|承認|採用|
|setting.tokenItems.feedbackPostsNo|e2d12bdf3ec7e367|43462b8|承認|承認|採用|
|setting.tokenItems.feedbackField|03fecef47f90af12|43462b8|承認|承認|採用|
|setting.tokenItems.responseSheet|8db655061674e0b3|43462b8|承認|承認|採用|
|setting.tokenItems.sampleValue|978de804b000b9e0|43462b8|承認|承認|採用|
|setting.template.messageToStudents|fea7b0ce8d3cc5bb|43462b8|承認|承認|採用|
|setting.template.insertPlaceholdersSuchAsStudent|a10d66aaaf2a081d|43462b8|承認|承認|採用|
|setting.template.typeYourMessageHere|c28d3a0aa9650893|43462b8|承認|承認|採用|
|setting.template.thePreviewUpdatesAsYou|01174b04e3a83c1d|43462b8|承認|承認|採用|
|setting.template.refreshPreview|a138e7d3836872e7|43462b8|承認|承認|採用|
|setting.template.insertAPlaceholder|8a03ca4deac6609d|43462b8|承認|承認|採用|
|setting.template.selectAPlaceholderToInsert|7b898eaec11d270a|43462b8|承認|承認|採用|
|setting.template.placeholder|82cfd1f4014fa574|43462b8|承認|承認|採用|
|setting.template.source|c35876128496331d|43462b8|承認|承認|採用|
|setting.template.example|371c1fd30d4678d8|43462b8|承認|承認|採用|
|setting.template.messagePreview|ff3bff0b26863934|43462b8|承認|承認|採用|
|setting.template.sampleDataOnlyNothingWill|3fadd371b53b07db|43462b8|承認|承認|採用|
|setting.recipients.emailReminderRecipientsOptional|3d62e35e72bdc4e7|43462b8|承認|承認|採用|
|setting.recipients.recipients|e94a0f130f1d0d75|43462b8|承認|承認|採用|
|setting.recipients.addRecipient|1765a825330b27dd|43462b8|承認|承認|採用|
|setting.automation.dailySchedule|effc4a217db4f783|43462b8|承認|承認|採用|
|setting.automation.japanStandardTimeJSTEach|efb152a4fabd8c83|43462b8|承認|承認|採用|
|setting.automation.checkAutomation|72381fd6eceb82b0|43462b8|承認|承認|採用|
|setting.automation.automationOn|5479fe84d5592f8d|43462b8|承認|承認|採用|
|setting.automation.off|96e363c00d473907|43462b8|承認|承認|採用|
|setting.automation.prepareFeedback|a3d2491fa93027dd|5d3c034|承認|承認|採用|
|setting.automation.postToStudents|26f5a5fa2b106de3|5d3c034|承認|承認|採用|
|setting.automation.emailReminders|f4864690b4e9432b|5d3c034|承認|承認|採用|
|setting.automation.sendEmailReminders|b1b1448cb9ede251|43462b8|承認|承認|採用|
|setting.automation.includeErrorTypesAndSolutions|92d1f6d4db4c588a|43462b8|承認|承認|採用|
|setting.automation.none|c3ab19ae987cc4af|43462b8|承認|承認|採用|
|setting.automation.currentReminders|4b4b3e4ce6547160|43462b8|承認|承認|採用|
|setting.automation.jstWithinTheHour|4070e7697c5d4f58|43462b8|承認|承認|採用|
|setting.automation.updateAutomation|0941819710e44e3f|5d3c034|承認|承認|採用|
|setting.automation.startAutomation|d10c09383c3093cf|5d3c034|承認|承認|採用|
|setting.automation.stopAutomation|97f6186054da56f0|5d3c034|承認|承認|採用|
|setting.automation.resetScheduleInputs|db2b9039171eea5e|5d3c034|承認|承認|採用|
|setting.automation.legacyTriggers|9ee9ea4edbfd0e94|5d3c034|承認|承認|採用|
|setting.automation.reviewThemWhenStartingOr|7bbb8175c46b9591|5d3c034|承認|承認|採用|
|setting.automation.triggerManagement|c30b0f49460e673d|5d3c034|承認|承認|採用|
|setting.automation.youCanManageOnlyThis|91ceb05b0c6028ad|5d3c034|承認|承認|採用|
|setting.automation.automationNotes|a94cf2baa6bd3412|5d3c034|承認|承認|採用|
|setting.automation.suffix|f104809a54bcc7cc|5d3c034|承認|承認|採用|
|setting.automation.recentActivity|7eb9cfbf256b48ed|5d3c034|承認|承認|採用|
|setting.lastRuns.prepareFeedback|cebf7504a90d1d50|43462b8|承認|承認|採用|
|setting.lastRuns.post|e3bdc3e3f37ce232|43462b8|承認|承認|採用|
|setting.lastRuns.reminders|d89cb364b7d002fc|43462b8|承認|承認|採用|
|setting.lastRuns.complete|003b944fd2b48d2d|43462b8|承認|承認|採用|
|setting.lastRuns.failed|cc93e74639234686|43462b8|承認|承認|採用|
|setting.lastRuns.posted|9ef6dc6be932124f|43462b8|承認|承認|採用|
|setting.lastRuns.nothingToDo|f3deb8d913d38c80|43462b8|承認|承認|採用|
|setting.lastRuns.postingResultUnknown|1e8c837e2ffb0c1e|43462b8|承認|承認|採用|
|setting.lastRuns.awaitingVerification|245149fd636dd3c2|43462b8|承認|承認|採用|
|setting.lastRuns.didnTRun|25425365802488e8|43462b8|承認|承認|採用|
|setting.lastRuns.waitingToResume|3e796077ab41e4ce|43462b8|承認|承認|採用|
|setting.lastRuns.duration|5dc76bba458cc64f|43462b8|承認|承認|採用|
|setting.lastRuns.s|c1592e4f1b3cb02f|43462b8|承認|承認|採用|
|setting.lastRuns.noActivityYet|bb14697f769e3cd2|43462b8|承認|承認|採用|
|setting.diagnostics.noIssuesFoundInThe|c202f70a8a76dddb|43462b8|承認|承認|採用|
|setting.diagnostics.reviewNeeded|be660802f47c7f94|43462b8|承認|承認|採用|
|setting.diagnostics.issuesFound|1f574908d7d617bb|43462b8|承認|承認|採用|
|setting.diagnostics.results|4285bd7e41e891f5|43462b8|承認|承認|採用|
|setting.diagnostics.sources|669c9a9f108255da|5d3c034|承認|承認|採用|
|setting.diagnostics.sheets|9e9a290c6627f7fa|43462b8|承認|承認|採用|
|setting.diagnostics.candidates|286e9c4df18754bb|43462b8|承認|承認|採用|
|setting.diagnostics.messagesChecked|bfb2570f84179447|5d3c034|承認|承認|採用|
|setting.diagnostics.excluded|36ba2095eb011c03|43462b8|承認|承認|採用|
|setting.diagnostics.checked|3afa9d48db8203ac|43462b8|承認|承認|採用|
|setting.diagnostics.issues|e8a00db64830c1c9|43462b8|承認|承認|採用|
|setting.diagnostics.review|f9e7c2b47dcb6bb7|43462b8|承認|承認|採用|
|setting.diagnostics.next|035adb41d7e127fd|43462b8|承認|承認|採用|
|setting.diagnostics.theCheckReachedItsLimit|d0ee1b295968cd47|43462b8|承認|承認|採用|
|setting.diagnostics.sampleRecipientsAndMessages|357e2d066d5368f3|5d3c034|承認|承認|採用|
|setting.diagnostics.actualDataUpToExamples|21d0a1b4f0d8c8b8|5d3c034|承認|承認|採用|
|setting.diagnostics.nameMissing|5db885eba53db455|5d3c034|承認|承認|採用|
|setting.diagnostics.classMissing|2ea8a8c6f7c5d474|5d3c034|承認|承認|採用|
|setting.diagnostics.recipient|7420445c9b2abca5|5d3c034|承認|承認|採用|
|setting.diagnostics.courseID|89d2fa4299209802|5d3c034|承認|承認|採用|
|setting.diagnostics.row|b48ac9e1552a7f45|5d3c034|承認|承認|採用|
|setting.diagnostics.readyToPost|2db12102adfc1a87|5d3c034|承認|承認|採用|
|setting.diagnostics.savedMessageFromTheFeedback|5bd50088b301e755|5d3c034|承認|承認|採用|
|setting.diagnostics.previewGeneratedFromYourCurrent|dfc6d86d6a72f00a|5d3c034|承認|承認|採用|
|setting.diagnostics.emptyMessage|ebc6f31f70f9889d|5d3c034|承認|承認|採用|
|setting.diagnostics.noMessagesToShowCheck|0c6a6561f717c3c3|5d3c034|承認|承認|採用|
|setting.diagnostics.preflightCheck|a653a324b0f147b2|43462b8|承認|承認|採用|
|setting.diagnostics.readsActualDataWithoutChanging|64a0d697d5975293|43462b8|承認|承認|採用|
|setting.diagnostics.thisChecksCurrentDataOnly|a700566c47797c02|43462b8|承認|承認|採用|
|setting.diagnostics.checkSavedSettings|b35c6a9e4ab1168a|43462b8|承認|承認|採用|
|setting.diagnostics.showResults|3ce1ec398ae7c0d2|43462b8|承認|承認|採用|
|setting.health.systemStatus|51b17fe526fd8085|43462b8|承認|承認|採用|
|setting.health.causeAndNextSteps|294b7c961c751777|43462b8|承認|承認|採用|
|setting.health.checkSheet|10fabc8c81d42cce|43462b8|承認|承認|採用|
|setting.health.settingsFeedbackRecordsAndRecent|5135e75046678a0d|43462b8|承認|承認|採用|
|setting.health.refreshAndCheckErrorsAnd|125691c0a3861853|43462b8|承認|承認|採用|
|setting.health.errorHistory|9b2ee7be42626262|43462b8|承認|承認|採用|
|setting.health.suffix|0954504cfaac3705|43462b8|承認|承認|採用|
|setting.health.viewHistory|309ed280db0458a2|43462b8|承認|承認|採用|
|setting.runDiagnostics.settingsChangedDuringTheCheck|d40efc9bce05e864|43462b8|承認|承認|採用|
|setting.runDiagnostics.checkCompleteReviewTheScope|e0586f5d32cfcde6|43462b8|承認|承認|採用|
|setting.runDiagnostics.checkCompleteReviewTheSuggested|0fd5e570cf8f8674|43462b8|承認|承認|採用|
|setting.maintenanceSheetLinks.openSpreadsheet|bb6ad2c67202d190|43462b8|承認|承認|採用|
|setting.maintenanceSheetLinks.noSpreadsheetConnected|f42956f6acf441bb|43462b8|承認|承認|採用|
|setting.returnOverview.automationOff|2cc99355300d83fa|43462b8|承認|承認|採用|
|setting.returnOverview.automationStatusUnknown|1d28c619692231b1|43462b8|承認|承認|採用|
|setting.returnOverview.checkingFeedbackStatus|f3c6b01d20a4945e|43462b8|承認|承認|採用|
|setting.returnOverview.selectRefreshForTheLatest|1f85f67c357e747c|43462b8|承認|承認|採用|
|setting.returnOverview.checkWhetherFeedbackWasPosted|7edf6cc878b8ec2c|43462b8|承認|承認|採用|
|setting.returnOverview.reviewNeeded|7a69c0dff8b7cd4e|43462b8|承認|承認|採用|
|setting.returnOverview.runningNormally|214e0e69d11b94dd|43462b8|承認|承認|採用|
|setting.returnOverview.thesePostsWonTBe|985ef697cbbea29e|43462b8|承認|承認|採用|
|setting.returnOverview.checkTheClassBreakdownFor|bc4d154e6963b206|43462b8|承認|承認|採用|
|setting.returnOverview.checkAutomationSettings|db4b61c2f6b12951|43462b8|承認|承認|採用|
|setting.returnOverview.checkRunResultsInMaintenance|9abde50be877f05f|43462b8|承認|承認|採用|
|setting.returnOverview.noActionNeeded|c86d16b15d3774c0|43462b8|承認|承認|採用|
|setting.returnOverview.daily|b41150fccefd60ff|43462b8|承認|承認|採用|
|setting.returnOverview.runHistory|43afac634f4dccef|43462b8|承認|承認|採用|
|setting.returnOverview.preparation|b56aeb2ebc7cd10b|43462b8|承認|承認|採用|
|setting.returnOverview.individualFeedback|8fc7dfe511597ec1|5d3c034|承認|承認|採用|
|setting.returnOverview.postingResultUnknown|fbf5509df0b6b799|43462b8|承認|承認|採用|
|setting.returnOverview.waitingToVerifyPostID|ceb988e7165b8eff|43462b8|承認|承認|採用|
|setting.returnOverview.postedCheckRecords|790df02d99ad42ba|43462b8|承認|承認|採用|
|setting.returnOverview.postingFailed|97e6e28f61779627|43462b8|承認|承認|採用|
|setting.returnOverview.conflictingRecords|8715821007b7a648|43462b8|承認|承認|採用|
|setting.returnOverview.checkRecipientAndOriginalResponse|cf3c226daabaafb9|43462b8|承認|承認|採用|
|setting.returnOverview.checkPost|a7c45840dde2ea04|43462b8|承認|承認|採用|
|setting.returnOverview.openFeedbackSheet|802f4b3f5d8f9d34|5d3c034|承認|承認|採用|
|setting.returnOverview.viewBreakdown|9a55b499bc47c8d6|5d3c034|承認|承認|採用|
|setting.returnOverview.issuesWithoutASourceResponse|1ab41628337af4b2|43462b8|承認|承認|採用|
|setting.returnOverview.checkThePostingRecords|4fff1c59da457da2|43462b8|承認|承認|採用|
|setting.returnOverview.postingRecordsToReview|93ad981cfddfea3e|43462b8|承認|承認|採用|
|setting.returnOverview.feedbackPosts|ed97fb4fb1666882|5d3c034|承認|承認|採用|
|setting.returnOverview.rows|60f402b031bc8cef|5d3c034|承認|承認|採用|
|setting.returnOverview.noRecoveryHistoryYet|be2853683198aa6b|5d3c034|承認|承認|採用|
|setting.returnOverview.feedbackByClass|7d2409c7cf6be75b|43462b8|承認|承認|採用|
|setting.returnOverview.classAndResponseTab|6e96b37fa4e8ea63|43462b8|承認|承認|採用|
|setting.returnOverview.ungraded|a3f7a784a7708745|43462b8|承認|承認|採用|
|setting.returnOverview.returned|d4543621b7a0b757|5d3c034|承認|承認|採用|
|setting.returnOverview.total|f52086c245750540|43462b8|承認|承認|採用|
|setting.returnOverview.manualAndAutomaticRepairs|6566908394640afd|43462b8|承認|承認|採用|
|setting.maintenance.recheckPostIDs|97b55bfaead593d4|43462b8|承認|承認|採用|
|setting.maintenance.errorHistory|565526b0eb705108|43462b8|承認|承認|採用|
|setting.maintenance.formAvailabilityAndMaterials|f373b0bb0ef31f53|43462b8|承認|承認|採用|
|setting.maintenance.recheckingRepairsRecordsOnlyNothing|b348827f227c85d9|43462b8|承認|承認|採用|
|setting.maintenance.bulkActionsAndMigration|229d123ef3ec833d|43462b8|承認|承認|採用|
|setting.maintenance.clearData|6f5c75804feb8c1d|43462b8|承認|承認|採用|
|setting.maintenance.legacyGradesSource|fc3bf43ee09f70e5|43462b8|承認|承認|採用|
|setting.maintenance.migrateBeforeClearing|f40e894bf5f585ff|43462b8|承認|承認|採用|
|setting.maintenance.clear|d9e69cf6412e6a72|43462b8|承認|承認|採用|
|setting.maintenance.awaitingReview|f7d4900feb88b3c4|43462b8|承認|承認|採用|
|setting.maintenance.errorLog|37d5d27ff526c561|43462b8|承認|承認|採用|
|setting.recoveryAction.automationHistory|2a671102baaefe74|43462b8|承認|承認|採用|
|setting.recoveryAction.noResponsesNeedReview|0732cc62df2a3e8d|5d3c034|承認|承認|採用|
|setting.recoveryAction.checkPost|82f1d8348cf6e58d|43462b8|承認|承認|採用|
|setting.recoveryAction.aPostIDExistsIf|d996563357a2f75c|43462b8|承認|承認|採用|
|setting.recoveryAction.plannedMessage|f2ebed0968ac7ff8|43462b8|承認|承認|採用|
|setting.recoveryAction.checkClassroom|f7b72c82f4d36711|43462b8|承認|承認|採用|
|setting.recoveryAction.decideLater|e253f9d55a7daff0|43462b8|承認|承認|採用|
|setting.recoveryAction.recheckAllPostIDs|8e5b38b9b558934d|43462b8|承認|承認|採用|
|setting.recoveryAction.checkClassroomHome|2d722271c9379aa1|43462b8|承認|承認|採用|
|setting.recoveryAction.resendThisPostOnly|a63b8df5edb12fab|43462b8|承認|承認|採用|
|setting.recoveryAction.markAsPosted|ef38ba7e41ab892e|43462b8|承認|承認|採用|
|setting.recoveryAction.couldnTConfirmTheRecovery|89050e8cd6e49576|43462b8|承認|承認|採用|
|setting.recoveryAction.couldnTReloadSelectRefresh|6f798de385af4439|43462b8|承認|承認|採用|
|setting.settings.everythingForMigration|6e394b312c30427b|43462b8|承認|承認|採用|
|setting.settings.oneFileWithManagementSettings|3e020e20610d909a|43462b8|承認|承認|採用|
|setting.settings.managementSettings|152ec1d12e3eb32d|43462b8|承認|承認|採用|
|setting.settings.includesFeedbackFieldsMessageGraded|1241790ef4d6ffaa|43462b8|承認|承認|採用|
|setting.settings.gradingSettings|3ccfb8e98f320b18|5d3c034|承認|承認|採用|
|setting.settings.includesDisplayedColumnsScoresComments|5b03b2dfe4435f8f|5d3c034|承認|承認|採用|
|setting.settings.gradingTemplatePack|5aa8d954baa2bbc6|5d3c034|承認|承認|採用|
|setting.settings.includesConditionsCommentsOutputVisibility|f749ba65a7a2c79d|5d3c034|承認|承認|採用|
|setting.settings.currentSettings|3aad46aa549346ae|43462b8|承認|承認|採用|
|setting.settings.saveFormsFieldsAndMessage|ec167e4a50da909b|43462b8|承認|承認|採用|
|setting.settings.saveChanges|eed25c8d8853558d|43462b8|承認|承認|採用|
|setting.settings.scheduleChangesArePendingSaving|2f3e1b94d8a21149|43462b8|承認|承認|採用|
|setting.settings.confirmScheduleInAutomation|d6a437b66d526e54|43462b8|承認|承認|採用|
|setting.settings.onlySavedSettingsAreExported|fb43f2e5c470ec8f|43462b8|承認|承認|採用|
|setting.settings.importAndExportJSON|14357204df931d72|43462b8|承認|承認|採用|
|setting.settings.excludesRostersPostsActiveAutomation|f4166ec83b74511e|43462b8|承認|承認|採用|
|setting.settings.moveRostersResponsesGradesAnd|48704be1e1a3666c|43462b8|承認|承認|採用|
|setting.settings.export|6224657a5d4fc7a9|43462b8|承認|承認|採用|
|setting.settings.exportType|27c09f7a74df8cbc|43462b8|承認|承認|採用|
|setting.settings.includeTheFormTemplateURL|b5d8a52d0d21b158|43462b8|承認|承認|採用|
|setting.settings.includeReminderEmailAddresses|3924acfee7b7df17|43462b8|承認|承認|採用|
|setting.settings.exportJSON|24eb523988b8b677|43462b8|承認|承認|採用|
|setting.settings.import|0eaa3519486fa8ec|43462b8|承認|承認|採用|
|setting.settings.jsonFile|b010d1597e9bcead|43462b8|承認|承認|採用|
|setting.settings.turretDetectsTheFileType|5415210666443b58|43462b8|承認|承認|採用|
|setting.settings.detected|a48605ae344e27bd|43462b8|承認|承認|採用|
|setting.settings.applyReviewedSettings|1e6908b0e35e1c31|43462b8|承認|承認|採用|
|setting.settings.cancelImport|a7217a2811bec76a|43462b8|承認|承認|採用|
|setting.legacyMigration.migrateLegacyGrades|c557de8e7a0a9dbe|43462b8|承認|承認|採用|
|setting.legacyMigration.prepareFeedbackUsesPreviouslyImported|4fd4b3b494cc1afd|43462b8|承認|承認|採用|
|setting.legacyMigration.notMigrated|5da5ac20c43b4c38|43462b8|承認|承認|採用|
|setting.legacyMigration.checkLegacyGrades|0f02d0e436c65b49|43462b8|承認|承認|採用|
|setting.bulkReturn.feedbackRecords|66cd9af9482f5255|43462b8|承認|承認|採用|
|setting.bulkReturn.prepareFeedback|b661eb0259e11d5d|43462b8|承認|承認|採用|
|setting.bulkReturn.gradedResponsesSaveMessagesAnd|f5f4fd71fe68d600|5d3c034|承認|承認|採用|
|setting.bulkReturn.prepare|8f6c293bbd0e29a8|43462b8|承認|承認|採用|
|setting.bulkReturn.postToStudents|75b025b816fa16ff|43462b8|承認|承認|採用|
|setting.bulkReturn.savedUnpostedMessagesClassroom|12fab3de51336150|43462b8|承認|承認|採用|
|setting.bulkReturn.reviewPosts|bdcf11ce273e55f1|43462b8|承認|承認|採用|
|setting.bulkReturn.changingGradesOrTemplatesAfter|03053bcbfe75f5cc|43462b8|承認|承認|採用|
|setting.updateDirtyStatus.unsaved|0d2535a438668997|5d3c034|承認|承認|採用|
|setting.updateDirtyStatus.inputIsKeptWhenSwitching|260a3a1c7d8f41c4|5d3c034|承認|承認|採用|
|setting.updateDirtyStatus.showingSavedSettings|92d518b6e6262b43|5d3c034|承認|承認|採用|
|setting.requireSaved.saveTheseStepsFirstOr|688fcccac2a32ad6|43462b8|承認|承認|採用|
|setting.requireSaved.yourInputIsStillHere|dae9895a4ae68829|43462b8|承認|承認|採用|
|setting.refresh.couldnTLoadSettingsSelect|99fd61b89fc97783|5d3c034|承認|承認|採用|
|setting.saveWithColumns.couldnTCheckResponseColumns|989d628fa3a1578f|43462b8|承認|承認|採用|
|setting.saveWithColumns.resumeColumnSetupFirst|14c1017339addf99|43462b8|承認|承認|採用|
|setting.saveWithColumns.enterANewColumnName|a7a6ac3198579a79|43462b8|承認|承認|採用|
|setting.saveWithColumns.reviewColumnsToAdd|72a1c344098411e7|43462b8|承認|承認|採用|
|setting.saveWithColumns.across|17b166cb19320701|43462b8|承認|承認|採用|
|setting.saveWithColumns.theseColumnsWillBeAdded|5b91be218a6ebde0|43462b8|承認|承認|採用|
|setting.saveWithColumns.existingResponsesAndGradesAre|3a286a11760a2540|43462b8|承認|承認|採用|
|setting.saveWithColumns.save|add24dedb7a47226|43462b8|承認|承認|採用|
|setting.saveWithColumns.settingsSaved|8860748ed5d3ac98|43462b8|承認|承認|採用|
|setting.saveWithColumns.yourScheduleEditsAreStill|758c4bf310cd7d4b|43462b8|承認|承認|採用|
|setting.saveAllSettings.confirmTheScheduleInAutomation|28430d555ab5554d|43462b8|承認|承認|採用|
|setting.saveAllSettings.noChangesToSave|26e568b09d25c256|43462b8|承認|承認|採用|
|setting.saveAllSettings.settingsChangedElsewhereCheckEach|d7218f7751c70b77|43462b8|承認|承認|採用|
|setting.confirmAction.continue|1bfa5ce0f9fa2991|43462b8|承認|承認|採用|
|setting.actionSummary.recipientsStudentsListedOnThe|56981ad5ff6c020a|5d3c034|承認|承認|採用|
|setting.actionSummary.notPosted|7de38aa8ba666cac|43462b8|承認|承認|採用|
|setting.actionSummary.awaitingConfirmation|fe2fe7b0d864b0fd|43462b8|承認|承認|採用|
|setting.actionSummary.noAutomaticRetry|7c3d177371d4baab|43462b8|承認|承認|採用|
|setting.actionSummary.youCanTUndoPosts|d74d20c3189a183e|5d3c034|承認|承認|採用|
|setting.actionSummary.legacyGrades|769b056e165a09d1|43462b8|承認|承認|採用|
|setting.actionSummary.thisPermanentlyRemovesDataRows|b364b6ca5b6fffa1|5d3c034|承認|承認|採用|
|setting.actionSummary.notPosted2|58417b441d5b979b|43462b8|承認|承認|採用|
|setting.actionSummary.errorLog|30947b18027c754e|43462b8|承認|承認|採用|
|setting.actionSummary.thisPermanentlyClearsTheLog|879ced36c4e31491|43462b8|承認|承認|採用|
|setting.runAction.postToStudents|dab18dae046e5a2b|43462b8|承認|承認|採用|
|setting.runAction.clearLegacyGrades|3ba684593d3ebd73|43462b8|承認|承認|採用|
|setting.runAction.clearFeedbackRows|88c8de6741b741ad|43462b8|承認|承認|採用|
|setting.runAction.clearErrorLog|9a842b88f49978c0|43462b8|承認|承認|採用|
|setting.runAction.done|e4701cfbf400565c|43462b8|承認|承認|採用|
|setting.configureSchedule.saveRecipientsInResponsesAnd|6250a982ee001e98|43462b8|承認|承認|採用|
|setting.configureSchedule.schedulePreparationFirstThenPosting|da4560d4a32d1e8b|43462b8|承認|承認|採用|
|setting.configureSchedule.thisStopsManagedAutomationCreated|39f25a3de157f8b1|43462b8|承認|承認|採用|
|setting.configureSchedule.legacyTriggers|a953570ab87342f2|43462b8|承認|承認|採用|
|setting.configureSchedule.willAlsoBeRemoved|6507a7aab3c48a2f|43462b8|承認|承認|採用|
|setting.configureSchedule.otherTriggersAndAccountsAre|a69b4b887304ae5d|43462b8|承認|承認|採用|
|setting.configureSchedule.dailyJST|65548df7d5dfaaec|43462b8|承認|承認|採用|
|setting.configureSchedule.prepareFeedback|e7146d5a36cb8e64|43462b8|承認|承認|採用|
|setting.configureSchedule.postToStudents|b230e9877c54898b|43462b8|承認|承認|採用|
|setting.configureSchedule.emailReminders|3170517d125e279f|43462b8|承認|承認|採用|
|setting.configureSchedule.emailRemindersOff|902ec92ab9ceba10|43462b8|承認|承認|採用|
|setting.configureSchedule.willBeRemovedWhenSwitching|666ea0bf51316bdb|43462b8|承認|承認|採用|
|setting.configureSchedule.onceStartedFeedbackIsPosted|5041ec7f183ecf52|43462b8|承認|承認|採用|
|setting.configureSchedule.stopAutomation|545fef35022620d4|5d3c034|承認|承認|採用|
|setting.configureSchedule.updateAutomation|753d49d43ef03b25|5d3c034|承認|承認|採用|
|setting.configureSchedule.startAutomation|a94e5285a471a7db|5d3c034|承認|承認|採用|
|setting.configureSchedule.stop|11bc9b4da0ea83e4|5d3c034|承認|承認|採用|
|setting.configureSchedule.automationSaved|24267357d1cae4ae|5d3c034|承認|承認|採用|
|setting.configureSchedule.managedAutomationStoppedLegacyTriggers|80ecc3479a6789ab|43462b8|承認|承認|採用|
|setting.configureSchedule.automationStopped|1c97be908bd65308|43462b8|承認|承認|採用|
|setting.configureSchedule.couldnTReloadAfterStopping|de1eea061a658a20|5d3c034|承認|承認|採用|
|setting.profileSummary.review|c283876d92b49e62|43462b8|承認|承認|採用|
|setting.inspectFile.chooseAJSONFileUp|4cd33529433f4796|43462b8|承認|承認|採用|
|setting.inspectFile.inSize|608867fab16f7782|43462b8|承認|承認|採用|
|setting.inspectFile.reviewTheImportedSettingsNothing|bd8a08c566745885|43462b8|承認|承認|採用|
|setting.applyProfile.applyImportedSettings|dbdb844003efd95c|5d3c034|承認|承認|採用|
|setting.applyProfile.apply|2ebf9c4473008c8b|5d3c034|承認|承認|採用|
|setting.applyProfile.settingsApplied|3afc02d9149047dd|5d3c034|承認|承認|採用|
|setting.command.youHaveUnsavedChanges|b92423cdaa319a8e|43462b8|承認|承認|採用|
|setting.command.closingThisWindowWillDiscard|dda4e73913cfa434|43462b8|承認|承認|採用|
|setting.command.toSaveYourChangesCancel|3b0077a42f59b421|43462b8|承認|承認|採用|
|setting.command.closeWithoutSaving|b5be8efe46ac17e0|43462b8|承認|承認|採用|
|setting.command.closeThisBrowserTab|3db9777cc8ffb136|43462b8|承認|承認|採用|
|setting.command.refreshedYourInputIsStill|c1c4005b704e42ed|43462b8|承認|承認|採用|
|setting.command.loadedTheLatestData|89d501552ca3d27c|43462b8|承認|承認|採用|
|setting.command.columnNamesComeFromSaved|5e3dc6dd208e476c|43462b8|承認|承認|採用|
|setting.command.columnNamesLoaded|0bddfd3eae93307a|43462b8|承認|承認|採用|
|setting.command.columnsUpdatedForAllClasses|1c91bfe68f7e83d0|43462b8|承認|承認|採用|
|setting.command.settingsExportedUseTheLink|b2ac0aa7e58afaf1|43462b8|承認|承認|採用|
|setting.handleClick.undoChangesForThisStep|58636a51274ab1bd|43462b8|承認|承認|採用|
|setting.handleClick.discardChangesTo|42818865ef81f6c0|43462b8|承認|承認|採用|
|setting.handleClick.andRestoreTheLastLoaded|ef8b7702e20daac2|43462b8|承認|承認|採用|
|setting.handleClick.changesToThisStepDiscarded|f00f5f97c150a2fe|43462b8|承認|承認|採用|
|setting.handleClick.sheetOpened|c239d38236a741a0|43462b8|承認|承認|採用|
|setting.handleClick.selectRefreshAfterEditingYour|0b4e51cf7a5e5aff|5d3c034|承認|承認|採用|
|setting.formSettingsEditor.shortLabel|3133b48ce8ae45d8|43462b8|承認|承認|採用|
|setting.formSettingsEditor.editSettings|f1a638aa75aeebcb|43462b8|承認|承認|採用|
|setting.formSettingsEditor.loadedSavedSettingsOnlyChanged|13dbde467dc0a161|43462b8|承認|承認|採用|
|setting.formSettingsEditor.formTitleClassLabelIs|5c68c820832964a1|43462b8|承認|承認|採用|
|setting.formSettingsEditor.allowedDomainsOmit|68b39d3f32cfd240|43462b8|承認|承認|採用|
|setting.formSettingsEditor.additionalEmailAddresses|5c26cd35aa235fce|43462b8|承認|承認|採用|
|setting.formSettingsEditor.editShortClassLabels|f692b73783c24013|43462b8|承認|承認|採用|
|setting.formSettingsEditor.updatesFormAndMaterialTitles|3811d78cc00a8aa9|43462b8|承認|承認|採用|
|setting.formSettingsEditor.templateFolderAndResponseColumns|a85b413b1fe5e3b5|43462b8|承認|承認|採用|
|setting.formSettingsEditor.template|5d7ffe16f52353bb|43462b8|承認|承認|採用|
|setting.formSettingsEditor.folder|896f27910fc673cd|43462b8|承認|承認|採用|
|setting.formSettingsEditor.emailColumn|2800011d14995946|43462b8|承認|承認|採用|
|setting.formSettingsEditor.nameColumn|c263eb7a2ace1345|43462b8|承認|承認|採用|
|setting.formSettingsEditor.theseApplyWhenCreatingForms|121b9f868f9926da|43462b8|承認|承認|採用|
|setting.formSettingsEditor.formsToUpdate|c6ae3957325d23ba|43462b8|承認|承認|採用|
|setting.formSettingsEditor.saveTitlesAndTextUnder|8bfe6590cdd9ea68|43462b8|承認|承認|採用|
|setting.formSettingsEditor.reviewAndSaveChanges|940afc18163eebd6|43462b8|承認|承認|採用|
|setting.formSettingsEditor.cancelEdits|eec44a65f7e6a04d|43462b8|承認|承認|採用|
|setting.templateFormInput.editTemplate|193fedecd87c89cb|43462b8|承認|承認|採用|
|setting.templateFormInput.loadSavedSettings|297793a9964bf08a|43462b8|承認|承認|採用|
|setting.templateFormInput.formTemplateURL|b1cb46f573aeb15b|43462b8|承認|承認|採用|
|setting.templateFormInput.createsATemplateInThe|a71d5e65773b2d6b|5d3c034|承認|承認|採用|
|setting.templateFormInput.createAFormTemplate|a1ef11fe41d75636|43462b8|承認|承認|採用|
|setting.templateFormInput.iSetSettingsResponsesCollect|7a7ccb5412b134b9|43462b8|承認|承認|採用|
|setting.templateFormInput.checkEmailCollection|8d96ee69ce8470e4|43462b8|承認|承認|採用|
|setting.templateFormInput.turretChecksOnlyWhetherCollection|ce04d5f2fd76dc4e|43462b8|承認|承認|採用|
|setting.materialSettingsChanges.enterANewTopicName|787f24bd2212e967|43462b8|承認|承認|採用|
|setting.materialSettingsChanges.useUpToCharactersFor|f7cc714517a90243|43462b8|承認|承認|採用|
|setting.materialTopicSummary.keepExistingTopic|c4ab6e54c55c6a83|43462b8|承認|承認|採用|
|setting.materialTopicSummary.topic|38f95606f34470e3|43462b8|承認|承認|採用|
|setting.materialTopicSummary.noneRemoveAssignedTopic|6eae05b3aaf463af|43462b8|承認|承認|採用|
|setting.refreshMaterialTopics.couldnTLoadTopics|d6ac21667c416350|43462b8|承認|承認|採用|
|setting.missingMaterialTopicsSummary.classesMissingThisTopic|68501a9e82f0ae2d|43462b8|承認|承認|採用|
|setting.missingMaterialTopicsSummary.turretWillCreateTheSame|5f12cebe81d789cb|43462b8|承認|承認|採用|
|setting.remoteMaterialDifferencesSummary.textDifferencesInClassroom|3f63031a6eb4796a|43462b8|承認|承認|採用|
|setting.batchMaterialSaveStatus.saved|ca26fa48aed67bf1|43462b8|承認|承認|採用|
|setting.requireMaterialSettings.selectTheseClassesAndChoose|51c1d95f8b1464d2|43462b8|承認|承認|採用|
|setting.updateMaterialSettingsControls.thisSavesOnlyTheTitle|90159aaffcdc5c37|43462b8|承認|承認|採用|
|setting.updateMaterialSettingsControls.unsavedSaveBeforePosting|2ddeec2a65da6097|43462b8|承認|承認|採用|
|setting.scheduleInputToIso.enterADateAndTime|609b6758dc293ba2|43462b8|承認|承認|採用|
|setting.scheduleInputToIso.invalidDateOrTime|72953a96fa5c6cab|43462b8|承認|承認|採用|
|setting.scheduleDisplay.jst|93613f617a4d89c7|43462b8|承認|承認|採用|
|setting.parseDateInputText.useYYYYMMDDOr|3a4c969fe3944eb0|43462b8|承認|承認|採用|
|setting.parseDateInputText.invalidDateOrTime|7eb7e2b1472616aa|43462b8|承認|承認|採用|
|setting.dateInputControl.yyyyMMDD|643924ed26336a2c|43462b8|承認|承認|採用|
|setting.dateInputControl.yyyyMMDDHHMm|aa210c5e6f8ba555|43462b8|承認|承認|採用|
|setting.dateInputControl.chooseFromCalendar|39932fa99936eab0|43462b8|承認|承認|採用|
|setting.validatePublishingDates.enterAFutureDateAnd|f3df2aecdd5c9461|43462b8|承認|承認|採用|
|setting.validatePublishingDates.responseClosingMustBeAfter|9ec69e081fb4ce22|43462b8|承認|承認|採用|
|setting.savePublishingDates.datesSavedInIndividualClass|347cecb76831eda3|43462b8|承認|承認|採用|
|setting.individualOperations.resumeSettingsUpdate|52b1853f6b420d53|5d3c034|承認|承認|採用|
|setting.individualOperations.resumeUpdate|f4b87a6ae2ef6856|5d3c034|承認|承認|採用|
|setting.individualOperations.updateFromTemplate|6d189c463c087731|43462b8|承認|承認|採用|
|setting.individualOperations.applyPostingTime|17201671acb9f629|43462b8|承認|承認|採用|
|setting.individualOperations.applyClosingTime|47c1a65df70d566a|43462b8|承認|承認|採用|
|setting.individualOperations.verifyPost|00bf2af32def2d3e|43462b8|承認|承認|採用|
|setting.individualOperations.checkPostingStatus|c5199c76b299c386|43462b8|承認|承認|採用|
|setting.individualOperations.loadSavedPostText|b2b4647da5b41050|43462b8|承認|承認|採用|
|setting.managedActionSummary.publication|24ea63bbc5d0573b|43462b8|承認|承認|採用|
|setting.managedActionSummary.responsesClose|84dc4b09365408ad|43462b8|承認|承認|採用|
|setting.managedActionSummary.currentForm|8c16bbaa545661dd|43462b8|承認|承認|採用|
|setting.managedActionSummary.acceptingResponses|96c74b85740d8fd2|43462b8|承認|承認|採用|
|setting.managedActionSummary.closed|230277734a5d0ef9|5d3c034|承認|承認|採用|
|setting.managedActionSummary.responsesOpen|cc158e2a5ccda02b|43462b8|承認|承認|採用|
|setting.managedActionSummary.theFormOpensAfterPublication|f90f8b392f9e702b|43462b8|承認|承認|採用|
|setting.managedActionSummary.theTimerChecksAboutEvery|c3395276832bcdfa|43462b8|承認|承認|採用|
|setting.managedActionSummary.keepsTheMaterialAsA|f05ac035a46c8ad5|43462b8|承認|承認|採用|
|setting.managedActionSummary.cancelsClosingOnlyPublicationStays|0a3ca13ea6b9ce24|43462b8|承認|承認|採用|
|setting.managedActionSummary.postID|a6403d36d530168f|43462b8|承認|承認|採用|
|setting.managedActionSummary.postedAt|d2f580447bc433bc|43462b8|承認|承認|採用|
|setting.managedActionSummary.unavailable|fb6ca63f177b78a7|43462b8|承認|承認|採用|
|setting.managedActionSummary.permanentlyDeletesThePostOnly|70356f5bc25a6250|43462b8|承認|承認|採用|
|setting.managedStage.waitingForSetup|7261ab486666635b|5d3c034|承認|承認|採用|
|setting.managedStage.checkingCreation|4eaf2ba1c6c92129|5d3c034|承認|承認|採用|
|setting.managedStage.formCreated|03de2553aa87223d|5d3c034|承認|承認|採用|
|setting.managedStage.connectingResponses|6d968b3c3010472f|5d3c034|承認|承認|採用|
|setting.managedStage.preparingColumns|d8550f0f4861c6e3|5d3c034|承認|承認|採用|
|setting.managedStage.readyToShare|d7d38e2c96b0a81f|5d3c034|承認|承認|採用|
|setting.managedStage.checkingPost|7da7013a18eab12e|5d3c034|承認|承認|採用|
|setting.managedStage.checkingScheduleChange|44c7bd14dea73d95|5d3c034|承認|承認|採用|
|setting.managedStage.scheduled|e9a9da21be9140af|5d3c034|承認|承認|採用|
|setting.managedStage.draftMaterial|6f49e5a34525a3c7|5d3c034|承認|承認|採用|
|setting.managedStage.posted|ba8c640b56920bc9|5d3c034|承認|承認|採用|
|setting.managedStage.checkingDeletion|558e0adb49a5f162|5d3c034|承認|承認|採用|
|setting.managedStage.postDeleted|2ccb72008df61e3c|5d3c034|承認|承認|採用|
|setting.page.title|888e670bd83e2add|43462b8|承認|承認|採用|
|setting.page.postText|6818807dc1c6fe70|43462b8|承認|承認|採用|
|setting.page.topic|a1c0ccb4912afb97|43462b8|承認|承認|採用|
|setting.page.publicationTime|234db162bd393e5f|43462b8|承認|承認|採用|
|setting.page.open|cba8460dbc693b40|43462b8|承認|承認|採用|
|setting.page.close|3866ce20870132fd|43462b8|承認|承認|採用|
|setting.job.checkStatus|2e866c91abbc94fc|43462b8|承認|承認|採用|
|setting.publicationPanel.postNowOrScheduleMaterials|a3ed7b80884f6f96|43462b8|承認|承認|採用|
|setting.publicationPanel.createClassFormsInPrepare|f3dd2bdf4bba2fca|43462b8|承認|承認|採用|
|setting.publicationPanel.repairTimer|5354ddd966ee3808|43462b8|承認|承認|採用|
|setting.publicationPanel.reloadTopics|9c9038d8cba66fa9|43462b8|承認|承認|採用|
|setting.publicationPanel.updateAllForms|1f90f200f3532e5f|43462b8|承認|承認|採用|
|setting.publicationPanel.refreshStatus|5c9c4c3cfa45b2d0|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.selectMultipleClassesToEdit|c870a26bae8f36cf|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.selectUnposted|e922c1f6ffcc77da|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.clearSelection|c4eb2cffcae3103d|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.saveSettings|8bd9d658fb1f7a56|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.postToClasses|a26808c49eae1249|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.postsByClass|37057c68c8897dce|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.classPostsAndFormAvailability|63d9cdf6baa1fced|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.selectAllClasses|ccc558e688da3d77|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.content|23d1b3ff51ac4e50|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.classroomPost|5beb2b4be635a05a|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.responses|16721d650ca96556|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.status|8121e60bc5af19d4|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.cancel|4788d3bc9fde3bc7|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.deleted|6c44410a1f467d79|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.scheduleCanceled|3bc39abbcbfac07a|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.notPosted|290d34880c366b7e|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.target|fdfb90addd3d9ecb|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.postNow|736c084777067060|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.atPublication|32c4b0b68ce5369c|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.noClosingTime|0ebcee2b7e3231f8|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.notSpecified|4cb3b21055aec2bd|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.blank|243f45cb7dabd4f0|43462b8|承認|承認|採用|
|setting.badges.notYetOpen|7fba401c66d0afb6|43462b8|承認|承認|採用|
|setting.badges.savedDataChangedReviewUnsaved|4b5acad56cca64d3|43462b8|承認|承認|採用|
|setting.badges.form|b439532beaac9bde|43462b8|承認|承認|採用|
|setting.content.selectedRows|42888d90fdb50e6d|43462b8|承認|承認|採用|
|setting.content.textEdited|1863c45bca8748f7|43462b8|承認|承認|採用|
|setting.content.deleteText|ef57bd889f8200dc|43462b8|承認|承認|採用|
|setting.content.editText|b233fd77ef7c53eb|43462b8|承認|承認|採用|
|setting.content.addText|51cfe871d9f99111|43462b8|承認|承認|採用|
|setting.content.title|7b4d5cf7d77bdd36|43462b8|承認|承認|採用|
|setting.content.suffix|c732993a3e5ce2b0|43462b8|承認|承認|採用|
|setting.cell.edit|8bb49b6c2ffa896e|43462b8|承認|承認|採用|
|setting.dates.open|48acdff219de5e37|43462b8|承認|承認|採用|
|setting.dates.close|53b71ddbbda2f9b7|43462b8|承認|承認|採用|
|setting.pageStatus.alreadyPublishedTimeCanT|739fe6e1a83ba38b|43462b8|承認|承認|採用|
|setting.pageStatus.select|0ee8518c1c35e0ce|43462b8|承認|承認|採用|
|setting.pageStatus.actions|f5e59280fb9e10d6|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.restored|288c84d9d51303ef|43462b8|承認|承認|採用|
|setting.bulkCell.published|61af332a2506449c|43462b8|承認|承認|採用|
|setting.bulkCell.noChange|ae1015e47ac14b3e|43462b8|承認|承認|採用|
|setting.bulkCell.bulkEdit|1b360a0461a4dea4|43462b8|承認|承認|採用|
|setting.sync.willBeRestored|07ec3b6f0091dfa0|43462b8|承認|承認|採用|
|setting.sync.youCanUndoApplyTo|04f2ac6d7f025de6|43462b8|承認|承認|採用|
|setting.sync.bulkInputsResetBecauseFewer|c3501cd6b2a5ac03|43462b8|承認|承認|採用|
|setting.sync.applyToSelectedRows|653a2dfee1ee494f|43462b8|承認|承認|採用|
|setting.sync.saveChangesToSelectedClasses|8b043d0228aa066b|43462b8|承認|承認|採用|
|setting.sync.saveSelectedChangesAndPost|c79442aaaec5d165|43462b8|承認|承認|採用|
|setting.sync.bulkEditsPending|498ffea401d52809|5d3c034|承認|承認|採用|
|setting.sync.chooseApplyToSelectedRows|1160d1b8ba284f61|5d3c034|承認|承認|採用|
|setting.sync.postingAlsoSavesSettings|883d9b32f0b0159d|5d3c034|承認|承認|採用|
|setting.sync.settingsChanges|60dc9c12cb31319b|5d3c034|承認|承認|採用|
|setting.sync.noNewPosts|16253cb410be8839|5d3c034|承認|承認|採用|
|setting.sync.existingMaterialsWonTBe|a1f278789965c2a6|5d3c034|承認|承認|採用|
|setting.sync.selectClasses|6e859bf366949534|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.addedToSelection|f626dc8b71f5c152|43462b8|承認|承認|採用|
|setting.calendar.unpublished|b6b50ab480619782|43462b8|承認|承認|採用|
|setting.calendar.previousMonth|c51f0a11a06c1522|43462b8|承認|承認|採用|
|setting.calendar.nextMonth|2819fcf9ff437f49|43462b8|承認|承認|採用|
|setting.calendar.today|9f0516ed8f2a6e24|43462b8|承認|承認|採用|
|setting.calendar.time|fc73a1856f97ddb7|43462b8|承認|承認|採用|
|setting.calendar.done|f4f366d8c966e45a|43462b8|承認|承認|採用|
|setting.calendar.chooseDate|b82ab6daad66c3d6|43462b8|承認|承認|採用|
|setting.calendar.enterTime|e2034d9259a21995|43462b8|承認|承認|採用|
|setting.calendar.chooseADate|529410872264bf06|43462b8|承認|承認|採用|
|setting.calendar.selectAFutureDateAnd|c4acd8501f79029b|43462b8|承認|承認|採用|
|setting.calendar.chooseATimeAfterPublication|0ab3e523c4363992|43462b8|承認|承認|採用|
|setting.writing.applyToSelectedRowsReplaces|d46efe0cfd9e4005|43462b8|承認|承認|採用|
|setting.writing.changesTheTextOnlyTitles|a2f82cbf766f6fcd|43462b8|承認|承認|採用|
|setting.writing.postText|7c539aa2458ae577|43462b8|承認|承認|採用|
|setting.writing.typeAMessageToStudents|2de0cf20595fe11d|43462b8|承認|承認|採用|
|setting.writing.textVariesByClass|e6e9d30956ca7532|43462b8|承認|承認|採用|
|setting.writing.applyToList|ccbff4427604231b|43462b8|承認|承認|採用|
|setting.writing.enterSharedText|95e8d4a26c1ad74b|43462b8|承認|承認|採用|
|setting.topicMenu.createTopic|148f3e4ba75d3d37|43462b8|承認|承認|採用|
|setting.topicMenu.createTopic2|e993fc0fb84b802c|43462b8|承認|承認|採用|
|setting.topicMenu.topicName|3a8fbd6e513e3b89|43462b8|承認|承認|採用|
|setting.topicMenu.eGGeneExpression|ca7384a8f29370a7|43462b8|承認|承認|採用|
|setting.topicMenu.createdOnSaveOrPost|73a2e9243de0b519|43462b8|承認|承認|採用|
|setting.topicMenu.enterToCharacters|d0e7d5fccd5e8e9e|43462b8|承認|承認|採用|
|setting.individual.undoUnsavedChanges|34edccd743e27d7c|43462b8|承認|承認|採用|
|setting.individual.saveSettingsOrUndoUnsaved|0e0fba243a5e9dd3|43462b8|承認|承認|採用|
|setting.individual.savedDataChanged|63f7645c120d6174|43462b8|承認|承認|採用|
|setting.individual.responsesAndGrades|466aecdbd510a21c|43462b8|承認|承認|採用|
|setting.individual.openPost|b9c4601145a1244b|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.appliedToListNothingSaved|1f61d745dd2f281e|43462b8|承認|承認|採用|
|setting.mountPublicationBoard.noChanges|bdf4642c2d27a325|43462b8|承認|承認|採用|
|setting.submit.theSelectionNoLongerMatches|5d2ccb2e5926cc13|43462b8|承認|承認|採用|
|setting.submit.couldnTVerifyTheSelected|d391227167b5ec2c|43462b8|承認|承認|採用|
|setting.submit.schedulePost|8717499274c7a1f1|43462b8|承認|承認|採用|
|setting.submit.updateScheduledMaterial|a12997f62aec9f7b|43462b8|承認|承認|採用|
|setting.submit.updatePublishedSettings|40e2e4f0c0d04e71|43462b8|承認|承認|採用|
|setting.submit.newTopicForThisClass|6c80fb005d4ed0e0|43462b8|承認|承認|採用|
|setting.submit.checkThatTheSelectedForms|4499dfc82b1ddf7c|43462b8|承認|承認|採用|
|setting.submit.reviewSettingsAndPosts|1cfe997230294ab4|43462b8|承認|承認|採用|
|setting.submit.reviewSettings|9553d93982679657|43462b8|承認|承認|採用|
|setting.submit.saveAndPostOrSchedule|3f6fe261dc6e61d0|43462b8|承認|承認|採用|
|setting.submit.working|22aea3f6e6283577|43462b8|承認|承認|採用|
|setting.forms.loadingUpdates|6e495b0964f7ee1d|43462b8|承認|承認|採用|
|setting.forms.showingPreviousData|92cecf3db84177ba|43462b8|承認|承認|採用|
|setting.forms.couldnTGetUpdates|8d338897617fb27f|43462b8|承認|承認|採用|
|setting.forms.retry|b87b66174e72bc00|43462b8|承認|承認|採用|
|setting.forms.loadingForms|92b8c883f1aecec3|43462b8|承認|承認|採用|
|setting.forms.destinationFolderURL|2fb6812cdd4164a5|43462b8|承認|承認|採用|
|setting.forms.formTitleClassLabelUses|e333e2aa83a9116c|43462b8|承認|承認|採用|
|setting.forms.schoolDomainsOmitEG|83791d7740b5dca4|43462b8|承認|承認|採用|
|setting.forms.otherAllowedEmailAddressesE|7b1fd072b1aa7afb|43462b8|承認|承認|採用|
|setting.forms.existingEmailColumn|25962c51620c2168|43462b8|承認|承認|採用|
|setting.forms.columnForStudentNames|7d2ba9b6de9ab766|43462b8|承認|承認|採用|
|setting.forms.namesTrackingAnd|99828fbf1811ae7f|43462b8|承認|承認|採用|
|setting.forms.columnsAreCreatedAutomaticallyTracking|86bf525f92ed7ce9|43462b8|承認|承認|採用|
|setting.forms.setUpColumns|203bc33d82ee6243|43462b8|承認|承認|採用|
|setting.forms.createFormsFromATemplate|c461fa96c101dbdb|43462b8|承認|承認|採用|
|setting.forms.responseTabsAndTrackingColumns|49a85e3a6c110235|43462b8|承認|承認|採用|
|setting.forms.classLabels|066507c122ccf87a|43462b8|承認|承認|採用|
|setting.forms.chooseTheClassesFirst|1190efffa380015a|43462b8|承認|承認|採用|
|setting.forms.selectClasses|253e1728c9cb01a1|43462b8|承認|承認|採用|
|setting.forms.reviewCreation|e8466563b29da844|43462b8|承認|承認|採用|
|setting.formRecords.continueSetup|26882c86be320b64|43462b8|承認|承認|採用|
|setting.formRecords.checkCreationResult|6d0bb711eddadeda|43462b8|承認|承認|採用|
|setting.formRecords.recreateThisFormOnly|ad7c265d21a0bbf1|43462b8|承認|承認|採用|
|setting.formRecords.post|08ce94ef19679424|43462b8|承認|承認|採用|
|setting.formRecords.editSettings|ff866a7d1c0466e1|43462b8|承認|承認|採用|
|setting.formRecords.publicationScheduledFor|2dc44fd16e53424f|43462b8|承認|承認|採用|
|setting.formRecords.closed|bfd55bbac46a526a|43462b8|承認|承認|採用|
|setting.formRecords.closingFailedAwaitingRetry|9a298f8419fa9f2d|43462b8|承認|承認|採用|
|setting.formRecords.awaitingConfirmation|3abe3dc80806cc68|43462b8|承認|承認|採用|
|setting.formRecords.settingsUpdateIncomplete|94a2047c087df16a|5d3c034|承認|承認|採用|
|setting.formRecords.updateIncomplete|24eac30b54fc1bab|5d3c034|承認|承認|採用|
|setting.formRecords.atLastCheck|1528778a2df2b609|5d3c034|承認|承認|採用|
|setting.formRecords.open|a80c338ace0cb2a6|5d3c034|承認|承認|採用|
|setting.formRecords.closed2|683144ad2bc0b51b|5d3c034|承認|承認|採用|
|setting.formRecords.preparedForms|7b87e939d5fe729e|43462b8|承認|承認|採用|
|setting.formRecords.individualFeedbackHistory|273542fc9265cba6|43462b8|承認|承認|採用|
|setting.formRecords.actions|529d07ec51e1dbf3|43462b8|承認|承認|採用|
|setting.formRecords.previous|e8b83d99aa7dc472|43462b8|承認|承認|採用|
|setting.formRecords.feedback|830556ac85a6a225|43462b8|承認|承認|採用|
|setting.formRecords.next|1d298c970e7a833e|43462b8|承認|承認|採用|
|setting.formRecords.noFormsCreatedYet|45ba5f53a298a3a2|43462b8|承認|承認|採用|
|setting.operationCopy.copyForNextTerm|4e260732bc50ec8d|43462b8|承認|承認|採用|
|setting.operationCopy.copiesRostersAndExportsSettings|7947a634ea90c47c|43462b8|承認|承認|採用|
|setting.operationCopy.newSpreadsheetName|138952bec735c00a|43462b8|承認|承認|採用|
|setting.operationCopy.reviewCopy|9343d80e9f08a4bd|43462b8|承認|承認|採用|
|setting.returnHistory.manageIndividualPosts|4514d94c3951e0c4|43462b8|承認|承認|採用|
|setting.returnHistory.individualFeedbackPosts|e72030dde896eb56|43462b8|承認|承認|採用|
|setting.returnHistory.deletingKeepsResponsesGradesAnd|958e40c706fde523|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.closeResponsesAfterScheduledPublication|4044489de656a80a|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.noEligibleForms|3c524d15ffa3a8d4|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.target|ac4b4243e9c0b2dc|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.materialPublication|0f5abe6dbb72ea86|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.responsesClose|47e776c4fb2922b4|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.savesTextTopicsAndEntered|92df4882105e57ae|43462b8|承認|承認|採用|
|setting.registerAllPublishingSettings.classesChangedSelectRefresh|341e56a6e7fb9fb6|5d3c034|承認|承認|採用|
|setting.registerAllPublishingSettings.bulkSaveComplete|d61de7f57805dcd3|43462b8|承認|承認|採用|
|setting.formCommand.reloadSavedTimes|f104efd923ceee4f|43462b8|承認|承認|採用|
|setting.formCommand.restoreSavedTimesForThis|2394188a5f659587|43462b8|承認|承認|採用|
|setting.formCommand.reload|7145011dd5ac3045|43462b8|承認|承認|採用|
|setting.formCommand.noEligibleFormsForScheduling|e97bb378929fe932|43462b8|承認|承認|採用|
|setting.formCommand.enterTimesToApplyBlank|05bf065a99f7a8a4|43462b8|承認|承認|採用|
|setting.formCommand.saveTimes|5cc826c535e5b4fb|43462b8|承認|承認|採用|
|setting.formCommand.closeResponses|5b3d95cf17cd6b89|43462b8|承認|承認|採用|
|setting.formCommand.savesTimesPerClassWithout|21331cac6fbcf533|43462b8|承認|承認|採用|
|setting.formCommand.save|035a429acf46e011|43462b8|承認|承認|採用|
|setting.formCommand.statusChangedCheckAgain|9f7011a13000f68e|43462b8|承認|承認|採用|
|setting.formCommand.selectAnAvailableAction|8dbfd928c2763d3a|43462b8|承認|承認|採用|
|setting.formCommand.noEditablePosts|f043003664e168fa|43462b8|承認|承認|採用|
|setting.formCommand.enterATitle|d94b71f3dfcce50b|43462b8|承認|承認|採用|
|setting.formCommand.chooseResumeSettingsUpdateFor|e0343737492ed99c|43462b8|承認|承認|採用|
|setting.formCommand.bulkSave|6271fe758ebdf4bc|43462b8|承認|承認|採用|
|setting.formCommand.alreadySavedForAllClasses|e2e525b0126413ee|43462b8|承認|承認|採用|
|setting.formCommand.noPostText|6697c85f6a64872f|43462b8|承認|承認|採用|
|setting.formCommand.savesTitlesTextAndTopics|f810a0a0a5531fac|43462b8|承認|承認|採用|
|setting.formCommand.bulkClassroomSettings|0cd5c4ff94917d59|43462b8|承認|承認|採用|
|setting.formCommand.applyToClasses|5b963bf029214d18|43462b8|承認|承認|採用|
|setting.formCommand.statusChangedCheckAgainBefore|cfb67ee041a6af2b|43462b8|承認|承認|採用|
|setting.formCommand.remainingSavesStopped|45c83a15e15658fc|43462b8|承認|承認|採用|
|setting.formCommand.applied|da41f31c499bbbe3|43462b8|承認|承認|採用|
|setting.formCommand.reloadPostSettings|72d93117d35f5485|43462b8|承認|承認|採用|
|setting.formCommand.replaceUnsavedTitlesAndText|31fe57c359140292|43462b8|承認|承認|採用|
|setting.formCommand.load|05f8552f5850e927|43462b8|承認|承認|採用|
|setting.formCommand.savesTheTitleTextAnd|904bf6f77f5229d9|43462b8|承認|承認|採用|
|setting.formCommand.savePostSettings|3c5dd518c7e3b89d|43462b8|承認|承認|採用|
|setting.formCommand.postSettingsSaved|9a17795210f04230|43462b8|承認|承認|採用|
|setting.formCommand.loadSavedSettingsForNew|de47f5a74d4f3286|43462b8|承認|承認|採用|
|setting.formCommand.replaceTheCurrentInputsWith|1d3e3d5357cd8822|43462b8|承認|承認|採用|
|setting.formCommand.replaceEdits|5d71269609be39bc|43462b8|承認|承認|採用|
|setting.formCommand.discardUnsavedEditsAndLoad|38e21bc5204adcb5|43462b8|承認|承認|採用|
|setting.formCommand.cancelSettingsEdits|79c5430c162acce5|43462b8|承認|承認|採用|
|setting.formCommand.discardUnsavedFormSettings|e18df5024e876175|43462b8|承認|承認|採用|
|setting.formCommand.discard|85ca201bad9a05d6|43462b8|承認|承認|採用|
|setting.formCommand.selectFormsToUpdate|0b784630f52e53a1|43462b8|承認|承認|採用|
|setting.formCommand.settingsAreUnchanged|021ee3671b491388|43462b8|承認|承認|採用|
|setting.formCommand.noChange|cb7629de7e5a4356|43462b8|承認|承認|採用|
|setting.formCommand.appliesOnlyChangedFieldsKeeps|134c7db2d2a34202|43462b8|承認|承認|採用|
|setting.formCommand.saveFormSettings|6aefbdf96ed1b596|43462b8|承認|承認|採用|
|setting.formCommand.settingsUpdated|5bac65971c555065|43462b8|承認|承認|採用|
|setting.formCommand.chooseResumeSettingsUpdateFor2|8fac1ccce11386d8|43462b8|承認|承認|採用|
|setting.formCommand.resumeEarlierSettingsUpdate|0d9a75f5c7d715a2|5d3c034|承認|承認|採用|
|setting.formCommand.keepTheCurrentClassroomTopic|65a6bbcddcf93d10|5d3c034|承認|承認|採用|
|setting.formCommand.resume|2d6e7c69ac1d5046|5d3c034|承認|承認|採用|
|setting.formCommand.settingsUpdateComplete|a25b453fa2c43644|43462b8|承認|承認|採用|
|setting.formCommand.columnSetupComplete|10d97618508ab033|43462b8|承認|承認|採用|
|setting.formCommand.repairPublicationAndClosingTimer|2ae728199f8f149b|43462b8|承認|承認|採用|
|setting.formCommand.restoresChecksForScheduledPublication|35b2a805e7dfc8ea|43462b8|承認|承認|採用|
|setting.formCommand.repair|d2cefd1b6233c884|43462b8|承認|承認|採用|
|setting.formCommand.saveClassScheduleEditsBefore|e9005533cd05c4ea|43462b8|承認|承認|採用|
|setting.formCommand.noApplicableForms|e75618e6a5e28d07|43462b8|承認|承認|採用|
|setting.formCommand.bulkPosting|b3e1f0d9bfc012a0|43462b8|承認|承認|採用|
|setting.formCommand.excluded|10cb7fe58da39ba0|43462b8|承認|承認|採用|
|setting.formCommand.confirmAndContinue|b30219931a035283|43462b8|承認|承認|採用|
|setting.formCommand.remainingPostsStoppedCheckEach|33e5ee1b0eeccbc2|43462b8|承認|承認|採用|
|setting.formCommand.couldnTRefreshStatus|d023b089ae3f487c|5d3c034|承認|承認|採用|
|setting.formCommand.confirmedComplete|b1a6ac75dd72dedb|43462b8|承認|承認|採用|
|setting.formCommand.noQuestionsAddedRemovedOr|706311b84d62cbcc|43462b8|承認|承認|採用|
|setting.formCommand.updatedColumns|c85ddbdef6ceea96|43462b8|承認|承認|採用|
|setting.formCommand.keptAtTheRight|24ab2b9e7e8678e7|43462b8|承認|承認|採用|
|setting.formCommand.none|71755cd90fe05c58|43462b8|承認|承認|採用|
|setting.formCommand.removedBecauseEmpty|a87da631ce3654c7|43462b8|承認|承認|採用|
|setting.formCommand.originalColumnNamesKeptFor|8e263e8c853e9fe1|43462b8|承認|承認|採用|
|setting.formCommand.responsesPauseDuringUpdatesAnd|b6c78bfba4e05e47|43462b8|承認|承認|採用|
|setting.formCommand.applyTemplateChanges|5b41c982a7c4358d|43462b8|承認|承認|採用|
|setting.formCommand.update|afe48f6dc98bed83|43462b8|承認|承認|採用|
|setting.formCommand.updatingFormAndResponseColumns|ec011db6cb20d394|43462b8|承認|承認|採用|
|setting.formCommand.updated|5831c08ba9e75ec8|43462b8|承認|承認|採用|
|setting.formCommand.formsAndResponseColumnsUpdated|f09be5faf77cafa2|43462b8|承認|承認|採用|
|setting.formCommand.createTemplate|5ed4193d4f746767|43462b8|承認|承認|採用|
|setting.formCommand.replaceTheEnteredURLWith|d4dea1334348688d|43462b8|承認|承認|採用|
|setting.formCommand.createAndReplace|40910e7a63dd8e7b|43462b8|承認|承認|採用|
|setting.formCommand.templateCreatedWithALesson|cb93ed9378c01bba|5d3c034|承認|承認|採用|
|setting.formCommand.copiesRostersAndExportsSettings|8d3f948f604f5f6d|5d3c034|承認|承認|採用|
|setting.formCommand.copy|a2fb8e34c5d83c4e|43462b8|承認|承認|採用|
|setting.formCommand.reviewCopy|0fa15dcaf59fd3ea|43462b8|承認|承認|採用|
|setting.formCommand.copyCompleteSaveTheJSON|0e2011267f6fe171|5d3c034|承認|承認|採用|
|setting.formCommand.openNewWorkspace|e1306965a697e334|43462b8|承認|承認|採用|
|setting.formCommand.allSelectedClassesAreReady|e5219104515ea7b5|43462b8|承認|承認|採用|
|setting.formCommand.createNew|ca24d444a1be079b|43462b8|承認|承認|採用|
|setting.formCommand.resumeSetup|e7caa84d3f35efac|43462b8|承認|承認|採用|
|setting.formCommand.checkAndResume|b9bfa87933b71763|43462b8|承認|承認|採用|
|setting.formCommand.recreate|e18363e22927d066|43462b8|承認|承認|採用|
|setting.formCommand.skipReady|2ed5eda08a2e6731|43462b8|承認|承認|採用|
|setting.formCommand.readyFormsStayUnchangedIncomplete|e555683abf864703|43462b8|承認|承認|採用|
|setting.formCommand.columnsAreCreatedAutomatically|8dd359232e8ce92c|43462b8|承認|承認|採用|
|setting.formCommand.checkGradeAndCommentColumns|a6d9b70f2cfeb274|43462b8|承認|承認|採用|
|setting.formCommand.preparesUnpublishedFormsAndResponse|000542e217f456fc|43462b8|承認|承認|採用|
|setting.formCommand.recreate2|d7e9c02cb3b2b6a5|43462b8|承認|承認|採用|
|setting.formCommand.checkThatThePreviousCreation|a93c1a18a818a7fc|43462b8|承認|承認|採用|
|setting.formCommand.prepareForms|12803a54384b79ba|43462b8|承認|承認|採用|
|setting.formCommand.preparing|dff0186bb065850c|43462b8|承認|承認|採用|
|setting.formCommand.couldnTFindAnExisting|144f83cd0f2a0e5c|43462b8|承認|承認|採用|
|setting.formCommand.setupIsIncompleteChooseContinue|26c506c4452919c5|43462b8|承認|承認|採用|
|setting.formCommand.preparedUnfinishedFormsAndResponse|6fa2c765d4f21a68|43462b8|承認|承認|採用|
|setting.formCommand.checkThatNoMatchingForm|6f0934be03c6ee7b|43462b8|承認|承認|採用|
|setting.formCommand.turretWillCheckAgainAnd|8c01b24dc15c91d5|43462b8|承認|承認|採用|
|setting.formCommand.confirmMissingAndRecreate|feb360f93fac05cc|43462b8|承認|承認|採用|
|setting.formCommand.formAndResponseTabReady|d913f1b8f1626b75|43462b8|承認|承認|採用|
|setting.formCommand.resultsUpdated|6c58d368f350163a|43462b8|承認|承認|採用|
|setting.formCommand.saveIndividualSchedulesFirst|b503527e67b4f2b8|43462b8|承認|承認|採用|
|setting.formCommand.confirm|b5cbeaf61cd8b154|43462b8|承認|承認|採用|
|setting.formCommand.complete|6a0d11c5f3f1c583|43462b8|承認|承認|採用|
|setting.confirmScope|2543755924411e9d|43462b8|承認|承認|採用|
|setting.weekdays|9f70aa6763169c69|43462b8|承認|承認|採用|
|setting.getStudents|12cea0aba6ed8b58|43462b8|承認|承認|採用|
|setting.linkClasses|f50ff8bbf83881ac|43462b8|承認|承認|採用|
|setting.required|5263625ea5fa1516|43462b8|承認|承認|採用|
|setting.checkSettings|c3f2ba6626c44dce|43462b8|承認|承認|採用|
|setting.clearRows|9b33e81db7a06019|5d3c034|承認|承認|採用|
|setting.rows|a4ee4a737e07a49f|43462b8|承認|承認|採用|
|setting.clearUnsent|c01253b6337212ac|43462b8|承認|承認|採用|
|setting.keepPosts|443232648ab58c4f|43462b8|承認|承認|採用|
|setting.stale|29b2fc17d5ffd426|43462b8|承認|承認|採用|
|setting.unresolved|f864356e80073ede|43462b8|承認|承認|採用|
|setting.permissions|59dad9d70156cc64|43462b8|承認|承認|採用|
|setting.invalid|b81b69ff8b92057e|43462b8|承認|承認|採用|
|setting.limit|1b5e0fffba0660e5|43462b8|承認|承認|採用|
|setting.failure|3584ab8c0cc35b0c|5d3c034|承認|承認|採用|
|setting.conflict|f8c1fda2ab044fcf|5d3c034|承認|承認|採用|
|setting.verify|f79fcc109b791f0f|5d3c034|承認|承認|採用|
|setting.unknown|2bdd5b313f43660a|5d3c034|承認|承認|採用|
|setting.postError|cdc9a5b685560552|5d3c034|承認|承認|採用|
|setting.saveAgain|150fdb044df76ec6|5d3c034|承認|承認|採用|
|setting.duplicate|f192c320346cde5f|5d3c034|承認|承認|採用|
|setting.date|3683ae188f890be0|5d3c034|承認|承認|採用|
|setting.mapping|c11b383480cd8377|5d3c034|承認|承認|採用|
|setting.roster|5a420aff526c551c|5d3c034|承認|承認|採用|
|setting.body|8ae8e5a5d5f563a4|5d3c034|承認|承認|採用|
|setting.header|01d7609ee374e467|5d3c034|承認|承認|採用|
|setting.other|8eb2d7c996cbc60e|5d3c034|承認|承認|採用|
|setting.runAttention|29412aef2a02dbe1|43462b8|承認|承認|採用|
|setting.readFailed|9db684b7bbdefb7b|5d3c034|承認|承認|採用|
|setting.saveFailed|b7a6cd61451aec17|43462b8|承認|承認|採用|
|setting.sheetsReady|7824404d7a3743a6|43462b8|承認|承認|採用|
|setting.sheetsFirst|076adae36317f689|43462b8|承認|承認|採用|
|setting.rosterReady|09caceff82f1f03b|43462b8|承認|承認|採用|
|setting.rosterFirst|8d00d73e7fc02b5a|43462b8|承認|承認|採用|
|setting.connected|0235fb336fe0dd5f|43462b8|承認|承認|採用|
|setting.connect|5f936d0255affa8b|43462b8|承認|承認|採用|
|setting.mapped|a448ef736214782a|43462b8|承認|承認|採用|
|setting.mapFirst|16c71f2c3b56899e|43462b8|承認|承認|採用|
|setting.previewReady|11f1f72fd2dcbcef|43462b8|承認|承認|採用|
|setting.unknownToken|6a7931e06a03273e|43462b8|承認|承認|採用|
|setting.write|bd270ca32a8fea84|43462b8|承認|承認|採用|
|setting.running|fb1db721fbf91989|43462b8|承認|承認|採用|
|setting.start|08ea45f740b2ca82|43462b8|承認|承認|採用|
|setting.checkForms|760fb725f76aaa2f|43462b8|承認|承認|採用|
|setting.readyForms|57fbb8e967da7fb8|43462b8|承認|承認|採用|
|setting.newForms|8b8a7dfaca9c4d1b|43462b8|承認|承認|採用|
|setting.resetStatus|dd6f4361d1c4279d|43462b8|承認|承認|採用|
|setting.restore|cecc4acf5db6ea9e|43462b8|承認|承認|採用|
|setting.compare|e7bdcf8b7ee50d3a|43462b8|承認|承認|採用|
|setting.stopFirst|f163c9115db02d58|43462b8|承認|承認|採用|
|setting.reviewPosts|76dba3c1c4b728cf|43462b8|承認|承認|採用|
|setting.noRetry|9dc56b05397f0670|43462b8|承認|承認|採用|
|setting.reviewAction|1f7b416c2a9ac4f3|43462b8|承認|承認|採用|
|setting.postingFailed|75b6f34efe917b10|43462b8|承認|承認|採用|
|setting.postingCause|6dbb17956b736c47|43462b8|承認|承認|採用|
|setting.legacyError|e01c4582fc72d21f|43462b8|承認|承認|採用|
|setting.checkLegacy|1647476230924c0d|43462b8|承認|承認|採用|
|setting.repairLegacy|881dc30bdc3f5821|43462b8|承認|承認|採用|
|setting.writeback|84efa4647d98a9e3|43462b8|承認|承認|採用|
|setting.past|163842190ac058f5|43462b8|承認|承認|採用|
|setting.repairWrite|47b7e3b4b50f18c7|43462b8|承認|承認|採用|
|setting.pastErrors|58669a61160655a3|43462b8|承認|承認|採用|
|setting.old|72671fa49b2502dd|43462b8|承認|承認|採用|
|setting.compareRows|3c815ef97bbe219b|43462b8|承認|承認|採用|
|setting.checkReminders|04d33acdf835caef|43462b8|承認|承認|採用|
|setting.confirmReminder|aaa5d90a5b8691cb|43462b8|承認|承認|採用|
|setting.lastRun|b4124e2d7223fd9a|43462b8|承認|承認|採用|
|setting.runIssue|65a47955d45c4d52|43462b8|承認|承認|採用|
|setting.checkLogs|8b9fcd55964e6b0c|43462b8|承認|承認|採用|
|setting.runMissing|ac91c069338f544b|43462b8|承認|承認|採用|
|setting.checkApps|38b7609b22cbd831|43462b8|承認|承認|採用|
|setting.reminderNotice|cc6d98f05807931f|43462b8|承認|承認|採用|
|setting.initialFormState|60d516381b899c19|43462b8|承認|承認|採用|
|setting.repair|6ca8a25d64a2f762|5d3c034|承認|承認|採用|
|setting.record|6f80be7bdee7cf8d|5d3c034|承認|承認|採用|
|setting.resent|5a49691b8abaa2c8|5d3c034|承認|承認|採用|
|setting.recoveryWarning|bca0e39ecefaff3d|43462b8|承認|承認|採用|
|setting.overviewFailed|7868037c0f979ee9|43462b8|承認|承認|採用|
|setting.publicationWarning|30f06aa5fd8cc18c|43462b8|承認|承認|採用|
|setting.blocked|77e77a74174cbe97|43462b8|承認|承認|採用|
|setting.automationImpact|4a59a829ecb6c1bc|43462b8|承認|承認|採用|
|setting.restoreAlert|f2d2af1400b5b250|43462b8|承認|承認|採用|
|setting.rowSuffix|3d740bb427427dcd|5d3c034|承認|承認|採用|
|setting.diagnose.columns|4af090fe1fab6da2|43462b8|承認|承認|採用|
|setting.diagnose.missingColumns|e5e4afd8b682b6ba|43462b8|承認|承認|採用|
|setting.diagnose.checkYourColumnSettingsOr|03b083ab4b6af6bf|43462b8|承認|承認|採用|
|setting.diagnose.duplicateColumns|9fd5edbb55f54977|43462b8|承認|承認|採用|
|setting.diagnose.resolveDuplicateColumnNames|ae72cb9184999cba|43462b8|承認|承認|採用|
|setting.diagnose.columnOrder|5cc6b5c7cf2ce109|43462b8|承認|承認|採用|
|setting.diagnose.theColumnOrderOrCount|79b3c71763eab9e1|43462b8|承認|承認|採用|
|setting.diagnose.backUpDataFirstThen|fb1bf8f50e566a52|43462b8|承認|承認|採用|
|setting.diagnose.savedSettings|10ac3c3ad1dbd2d7|43462b8|承認|承認|採用|
|setting.diagnose.aSettingsReadFailed|68aab7a792ae9a70|43462b8|承認|承認|採用|
|setting.diagnose.compareSettingsAndBackupBefore|b41e7a5f7c79db83|43462b8|承認|承認|採用|
|setting.diagnose.setup|5b415277c473bfcd|43462b8|承認|承認|採用|
|setting.diagnose.saveEachSetupStep|9e5f1e9a122ff1c7|43462b8|承認|承認|採用|
|setting.diagnose.messagePlaceholders|801c06f92a204af7|43462b8|承認|承認|採用|
|setting.diagnose.choosePlaceholdersFromTheSuggestions|0939ebaab34d8c84|43462b8|承認|承認|採用|
|setting.diagnose.students|3af002899dc99f3e|43462b8|承認|承認|採用|
|setting.diagnose.noMatchingStudents|54b7fbb022fc62c0|43462b8|承認|承認|採用|
|setting.diagnose.selectClassesAndImportStudents|051a722c2d607ab7|43462b8|承認|承認|採用|
|setting.diagnose.classMappings|6b3e58cb01f4fd8b|5d3c034|承認|承認|採用|
|setting.diagnose.aSourceSheetHasMultiple|4e3eae69b37dfe1b|43462b8|承認|承認|採用|
|setting.diagnose.keepOneMappingPerSheet|b0764ad9c9b542af|43462b8|承認|承認|採用|
|setting.diagnose.legacyGrades|a7a0bdc5254a42bf|43462b8|承認|承認|採用|
|setting.diagnose.legacyGradeColumns|9056e8df787e1320|43462b8|承認|承認|採用|
|setting.diagnose.checkMappedFieldsAndFinish|e943362d496e18e4|43462b8|承認|承認|採用|
|setting.diagnose.feedbackPosts|e1c226ac38c58f31|43462b8|承認|承認|採用|
|setting.diagnose.feedbackColumns|6847f25295e4385c|43462b8|承認|承認|採用|
|setting.diagnose.noDataRowsPreparingFeedback|011d925f1c338351|43462b8|承認|承認|採用|
|setting.diagnose.formConnectionAndFeedbackRequirements|d8e55aba4c990c6c|43462b8|承認|承認|採用|
|setting.diagnose.checkResponseTabsTrackingColumns|ffa999f9430ae55a|43462b8|承認|承認|採用|
|setting.diagnose.row|f2e274bbcdefa96f|5d3c034|承認|承認|採用|
|setting.diagnose.checkStudentsMappingsAndThe|076808433d142207|5d3c034|承認|承認|採用|
|setting.diagnose.invalidSourceResponse|da7a461b7ca5f87b|43462b8|承認|承認|採用|
|setting.diagnose.couldnTVerifyTheSource|ad9d885a8cc5bf3b|43462b8|承認|承認|採用|
|setting.diagnose.checkTheResponseAndSaved|e88a035b9c1cf6e5|43462b8|承認|承認|採用|
|setting.diagnose.alreadyReturnedOrTheSaved|acd154384789255f|5d3c034|承認|承認|採用|
|setting.diagnose.compareTheFeedbackSheetAnd|97ce7a45611e061a|5d3c034|承認|承認|採用|
|setting.diagnose.theStudentOrClassCannot|480bd1b524a690c3|43462b8|承認|承認|採用|
|setting.diagnose.theRecipientDoesnTMatch|45b265600064d97d|43462b8|承認|承認|採用|
|setting.diagnose.thisStudentIsExcludedFrom|18ad31a915312d3c|43462b8|承認|承認|採用|
|setting.diagnose.checkTheStudentIDAnd|5b2150cc24109c33|43462b8|承認|承認|採用|
|setting.diagnose.theNameOrGeneratedMessage|ed5d67ba4611adbe|43462b8|承認|承認|採用|
|setting.diagnose.checkTheMessagePlaceholdersAnd|3fe3b3c31c50d8fb|43462b8|承認|承認|採用|
|setting.diagnose.checkThePostingResult|e79dfd1eb7fe8413|43462b8|承認|承認|採用|
|setting.diagnose.compareClassroomPostsWithThe|3704e946e54cdae9|43462b8|承認|承認|採用|
|setting.diagnose.readyToPost|6abcefb78fe48b67|43462b8|承認|承認|採用|
|setting.diagnose.multipleFeedbackRowsReferTo|bf118ed3c77f442d|43462b8|承認|承認|採用|
|setting.diagnose.checkWhetherFeedbackWasPosted|1f2e93f6f1a2a531|43462b8|承認|承認|採用|
|setting.diagnose.theSavedRecipientIsIncomplete|99de27845aa56ee9|43462b8|承認|承認|採用|
|setting.diagnose.checkCourseAndStudentIDs|c650ed3afc6dfdf0|5d3c034|承認|承認|採用|
|setting.diagnose.awaitingLegacyMigration|40b2db1605bbfbf5|43462b8|承認|承認|採用|
|setting.diagnose.formResponseSheets|945aa050ba253985|43462b8|承認|承認|採用|
|setting.diagnose.noSheetsMatchTheConfigured|9b434a10370b669c|43462b8|承認|承認|採用|
|setting.diagnose.checkTheSheetNamePrefix|83058b808fdef0e5|43462b8|承認|承認|採用|
|setting.diagnose.connectionAndColumns|3a59b2ea7c3005ba|43462b8|承認|承認|採用|
|setting.diagnose.accessibleWithAllRequiredColumns|13ea49abb183c8a1|43462b8|承認|承認|採用|
|setting.diagnose.couldnTVerifyThePosting|99f15eb149e677bc|5d3c034|承認|承認|採用|
|setting.diagnose.compareWithClassroomPostingHistory|74489ee26be3e814|5d3c034|承認|承認|採用|
|setting.diagnose.awaitingPreparation|6865f63fabe417da|43462b8|承認|承認|採用|
|setting.diagnose.formAccess|3a79cb1250415d69|43462b8|承認|承認|採用|
|setting.diagnose.checkSourceURLAccessAnd|f317fa50191ec8ec|43462b8|承認|承認|採用|
|setting.diagnose.gradeConversion|287c5d8cac0e913b|43462b8|承認|承認|採用|
|setting.diagnose.unmatchedOriginalValuesWillAppear|e39b57da1852c4bb|43462b8|承認|承認|採用|
|setting.diagnose.keepTheOriginalValuesOr|3faad5c680ca8e28|43462b8|承認|承認|採用|
|setting.diagnose.preflightLimit|61bc95c547570ea5|43462b8|承認|承認|採用|
|setting.diagnose.checkedUpToCandidatesAnd|d6093efcac3c5320|43462b8|承認|承認|採用|
|setting.diagnose.organizeOlderDataAndCheck|c9eb819f634d2740|43462b8|承認|承認|採用|
|setting.diagnose.currentCandidates|6715372196b530fe|43462b8|承認|承認|採用|
|setting.diagnose.noOutstandingGradedResponsesOr|33a4071243b8c8ae|5d3c034|承認|承認|採用|
|setting.diagnose.checkResponsesTheGradedIndicator|1683b02839f8b5dd|43462b8|承認|承認|採用|
|setting.import.responseSpreadsheetURL|da5be59dd95be70c|5d3c034|承認|承認|採用|
|setting.import.formTemplateURL|5e26ea3556fa95e6|5d3c034|承認|承認|採用|
|setting.import.reminderRecipients|673071a8c3d27558|5d3c034|承認|承認|採用|
|setting.import.replaceManagementSettingsFields|d59acff00233e6b9|43462b8|承認|承認|採用|
|setting.import.messageLength|d0e645e7c52c74f5|43462b8|承認|承認|採用|
|setting.import.characters|ceaef7f2b0ee45de|43462b8|承認|承認|採用|
|setting.import.willAlsoBeReplaced|e2561b56802b2002|43462b8|承認|承認|採用|
|setting.import.formURLsAndReminderRecipients|09ea11221efa9257|43462b8|承認|承認|採用|
|setting.import.stopAutomationBeforeApplyingImporting|64b12e09ed33b3a0|43462b8|承認|承認|採用|
|setting.import.replaceGradingSettingsTemplate|df4f210f16bd5d51|43462b8|承認|承認|採用|
|setting.import.none|b176fd2d768d91c5|43462b8|承認|承認|採用|
|setting.import.saveGradingEditsFirstReopen|a4b6944be7dadd31|43462b8|承認|承認|採用|
|setting.import.thisTemplateIsnTAvailable|1b098dd9e783f746|43462b8|承認|承認|採用|
|setting.import.gradingTemplates|9eaa69c2a7c0a3f0|43462b8|承認|承認|採用|
|setting.import.break|d4984515f82f3825|43462b8|承認|承認|採用|
|setting.import.replaceAllExistingTemplates|5f3b67190b3f00d0|43462b8|承認|承認|採用|
|setting.import.addTemplatesDuplicateNamesAre|e67d5944c5cc10d3|43462b8|承認|承認|採用|
|setting.import.saveTemplateEditsBeforeImporting|4050f5fc9bb9ec5f|43462b8|承認|承認|採用|
|setting.timer.couldnTStartThePublication|b702de843fe5c13b|43462b8|承認|承認|採用|
|setting.timer.theTimerStartsWhenYou|babed79f069b2610|43462b8|承認|承認|採用|
|setting.timer.useTheAccountAndSpreadsheet|39c7c58096748196|43462b8|承認|承認|採用|
|setting.timer.checkingPublicationAndFormTimes|c9ba6b2e54e955fe|43462b8|承認|承認|採用|
|setting.timer.timerMissingChooseRepairTimer|4ec25d5d07f4629a|43462b8|承認|承認|採用|
|setting.warning.confirmRecipientsAgainUnderSettings|f18edbcc70fda036|43462b8|承認|承認|採用|
|setting.warning.reminderTriggerMissingChooseUpdate|b541396b5660e011|43462b8|承認|承認|採用|
|setting.warning.reminderHistoryUnavailableRetriesAre|3b93755699f15b48|43462b8|承認|承認|採用|
|setting.warning.reminderDeliveryUncertainNoMore|683884cce8d09cef|43462b8|承認|承認|採用|
|setting.warning.reminderFailed|dee1ab76e3d2d3ad|43462b8|承認|承認|採用|
|setting.warning.theLastReminderDidnT|6875ab8b210453ec|43462b8|承認|承認|採用|
|setting.warning.timesAreInJSTTasks|ace95b4e9274c566|43462b8|承認|承認|採用|
|setting.warning.otherAccountsTriggersAreHidden|e1510b4c1e28a820|43462b8|承認|承認|採用|
|setting.warning.onlyTheOwnerCanStart|2e975a79225db088|43462b8|承認|承認|採用|
|setting.warning.theSavedAndActiveSchedules|dc1a197d032d510e|43462b8|承認|承認|採用|
|setting.warning.inactiveTriggersRemainChooseUpdate|f98c21d255a1d779|43462b8|承認|承認|採用|
|setting.warning.triggerMissingChooseUpdateAutomation|17f7e5d36cfe4316|43462b8|承認|承認|採用|
|setting.warning.recentActivityUnavailable|018283845c42c83b|43462b8|承認|承認|採用|
|setting.warning.legacy|efccb254152a4474|43462b8|承認|承認|採用|
|setting.exportKind1|a2a4d79da31b8a62|43462b8|承認|承認|採用|
|setting.exportKind2|e6c144740fe4df0b|43462b8|承認|承認|採用|
|setting.exportKind3|8e33777d0ef26721|43462b8|承認|承認|採用|
|setting.exportKind4|f7a699941afd3510|43462b8|承認|承認|採用|
|setting.exportKind5|ec6a37e05d1ae8dc|43462b8|承認|承認|採用|
|setting.exportKind6|e8334718e49bcae8|43462b8|承認|承認|採用|
|setting.restoreGuide|6a6b19a2b87a6622|43462b8|承認|承認|採用|
|setting.configInvalid|8f90570295d0778c|43462b8|承認|承認|採用|
|setting.legacyInvalid|6d333d6eb7004547|43462b8|承認|承認|採用|
|setting.unavailable|eb085660d15d340c|43462b8|承認|承認|採用|
|setting.sourceUnavailable|f517c0f69ac47c7c|43462b8|承認|承認|採用|
|setting.unmappedField|3d91e5943779983b|43462b8|承認|承認|採用|
|setting.formNotice|09a346091fe67d55|43462b8|承認|承認|採用|
|setting.staleConfig|f91a8a5ae8abca88|43462b8|承認|承認|採用|
|setting.staleRows|f4eb33a893eae591|43462b8|承認|承認|採用|
|setting.classesSorted|cfc4cbf95715256f|43462b8|承認|承認|採用|
|setting.dataCleared|25abff191d91931c|43462b8|承認|承認|採用|
|setting.mappingUpdated|432e9821385d1fd4|43462b8|承認|承認|採用|
|setting.emptyClasses|c10f14abbb412b23|43462b8|承認|承認|採用|
|setting.rosterUpdated|8347569c4991cad4|43462b8|承認|承認|採用|
|setting.deliverySummary|3673bfec0b88a2c3|43462b8|承認|承認|採用|
|setting.marked|d824749a5284efb7|43462b8|承認|承認|採用|
|setting.postedOne|53205a73b8c97d64|43462b8|承認|承認|採用|
|setting.checkAgain|e28b3dd4474795e2|43462b8|承認|承認|採用|
|setting.timerFailed|26c58886527bb2ab|43462b8|承認|承認|採用|
|setting.intakeFailed|f6c1b23e47cab097|43462b8|承認|承認|採用|
|setting.formStopped|25383b26dc25e9d6|43462b8|承認|承認|採用|
|setting.checkHeaders|2a5fc2a28972095c|43462b8|承認|承認|採用|
|setting.verifyCopy|2539ce52f527b670|43462b8|承認|承認|採用|
|setting.formName|1a5c5432e5781329|5d3c034|承認|承認|採用|
|setting.materialName|5e96f1ce19197ada|5d3c034|承認|承認|採用|
|setting.materialText|412caf60aebcdbdc|5d3c034|承認|承認|採用|
|setting.topicLabel|2c3e41debccd9fa7|5d3c034|承認|承認|採用|
|setting.shortLabel|7b58b1aaf597a0d2|5d3c034|承認|承認|採用|
|setting.domains|6d8fdce8c6e385be|5d3c034|承認|承認|採用|
|setting.emails|9c998a36f37612dc|5d3c034|承認|承認|採用|
|setting.remoteTitle|a5857ef14c214b94|5d3c034|承認|承認|採用|
|setting.remoteBody|68e4631f84dfb215|5d3c034|承認|承認|採用|
|setting.empty|074e987178e5acdf|5d3c034|承認|承認|採用|
|setting.checkColumns|f3f8d4fca40a100a|43462b8|承認|承認|採用|
|setting.ownerCheck|27ecb3021ec79aa5|5d3c034|承認|承認|採用|
|setting.reviewBlocked|57d1ed17d0a1de7c|43462b8|承認|承認|採用|
|setting.importFailed|f2f467d7cf49d1a5|43462b8|承認|承認|採用|
|setting.checkWindow|115c38b43eed2994|43462b8|承認|承認|採用|
|setting.opened|267ff6ab2c93a438|43462b8|承認|承認|採用|
|setting.example.studentName|4a8a60d33f49c5e5|43462b8|承認|承認|採用|
|setting.example.studentLookup|972a1326519ee29d|43462b8|承認|承認|採用|
|setting.example.exampleName|a4cf90a2c2cd18a1|43462b8|承認|承認|採用|
|setting.example.className|32ceeece29b10142|43462b8|承認|承認|採用|
|setting.example.destination|3512354a425fc2a6|43462b8|承認|承認|採用|
|setting.example.sampleClass|785f478c4dc95b6b|43462b8|承認|承認|採用|
|setting.example.course|db763a5440bc285c|43462b8|承認|承認|採用|
|setting.example.id|e413a8e430f4828d|43462b8|承認|承認|採用|
|setting.example.number|ceb66fc2235611da|43462b8|承認|承認|採用|
|setting.example.sourceNumber|83cd4d7066e7c9d3|43462b8|承認|承認|採用|
|setting.example.missingConversion|468892697abdef5d|43462b8|承認|承認|採用|
|setting.example.column|25be88326cff957a|43462b8|承認|承認|採用|
|setting.example.value|a2584ab8ba84b818|43462b8|承認|承認|採用|
|setting.formUpdate.added|d027a58ff2ed8186|43462b8|承認|承認|採用|
|setting.formUpdate.changed|374c56b23c56da5e|43462b8|承認|承認|採用|
|setting.formUpdate.removed|f02520180654f82f|43462b8|承認|承認|採用|
|setting.formUpdate.intro|b57656f3e464775e|43462b8|承認|承認|採用|
|setting.formUpdate.description|82fa72aa44b76340|43462b8|承認|承認|採用|
|setting.formUpdate.skip|d099a5b68c42f827|43462b8|承認|承認|採用|
|setting.formUpdate.doNotEdit|01a54a7405c242a2|43462b8|承認|承認|採用|
|setting.historyMissing|4d0a3dc8b430cea1|43462b8|承認|承認|採用|
|setting.runErrors|bf0d982db91ff251|43462b8|承認|承認|採用|
|setting.runCounts|323a04f677456889|5d3c034|承認|承認|採用|
|setting.columnsPurpose|2d9789d6edbe4287|43462b8|承認|承認|採用|
|setting.savedData|68ed6b760950cfaa|5d3c034|承認|承認|採用|
|setting.jsonSaved|05c4502e794d622a|5d3c034|承認|承認|採用|
|setting.repairTimer|70fbaa3b1bb7ffc7|43462b8|承認|承認|採用|
|setting.intakeConnection|95438980375e0017|43462b8|承認|承認|採用|
|setting.folderCheck|5dbf838642a9f26c|43462b8|承認|承認|採用|
|setting.waitingForTab|c30059f065fe0697|5d3c034|承認|承認|採用|
|setting.classCount#one|2101a2bb494ae761|43462b8|承認|承認|採用|
|setting.classCount#other|db08312964055ce7|43462b8|承認|承認|採用|
|setting.rowCount#one|1d498ef8bde426b4|43462b8|承認|承認|採用|
|setting.rowCount#other|8b59f157e3a48623|43462b8|承認|承認|採用|
|setting.selectedClasses#one|339a13a12cc0aaf1|43462b8|承認|承認|採用|
|setting.selectedClasses#other|507cbde0dd3ccfb8|43462b8|承認|承認|採用|
|setting.truncated|2020bb82e50b05db|43462b8|承認|承認|採用|
|setting.missingColumn|96c4a979576e5ef6|43462b8|承認|承認|採用|
|setting.migrationRemaining|6fb4cf899ac0a34f|43462b8|承認|承認|採用|
|setting.postRemaining|d85d61b42ce65ea8|43462b8|承認|承認|採用|
|setting.reviewRecord|7912bb11245ad51e|43462b8|承認|承認|採用|
|setting.addMissing|ddc1acd6330a5df0|43462b8|承認|承認|採用|
|setting.recheckBeforePosting|540e0ed65b3139c0|43462b8|承認|承認|採用|
|templates.copy.columnCount|46176f033082492e|5d3c034|承認|承認|採用|
|templates.copy.moveRuleUp|6a2f7784cf823d13|5d3c034|承認|承認|採用|
|templates.copy.moveRuleDown|b2fd4f23959a5df5|5d3c034|承認|承認|採用|
|templates.copy.useRule|9ac0106353679c6f|5d3c034|承認|承認|採用|
|templates.copy.showRuleConditions|975cd0f9b8ac22a6|5d3c034|承認|承認|採用|
|templates.copy.position|5d33d09f3c86a5da|5d3c034|承認|承認|採用|
|scoring.copy.lockSlot1|08b422949bda55ef|5d3c034|承認|承認|採用|
|scoring.copy.lockSlot2|a9b94d7120c87aab|5d3c034|承認|承認|採用|
|scoring.copy.lockSlot3|182b9965778e5885|5d3c034|承認|承認|採用|
|scoring.copy.lockSlot4|50ee293be226a02b|5d3c034|承認|承認|採用|
|scoring.copy.lockSlot5|0fb49a789ea4d93f|5d3c034|承認|承認|採用|
|setting.export.sessionCount|cebc3eb6344daa52|5d3c034|承認|承認|採用|
|setting.export.classesHeading|25a4ae0c9a06487c|5d3c034|承認|承認|採用|
|setting.sync.postCounts|d88e0f0b69ca10bf|5d3c034|承認|承認|採用|
|setting.sync.updateCount#one|1cf5fd6cdbbd76dc|5d3c034|承認|承認|採用|
|setting.sync.updateCount#other|bc90921d357adef5|5d3c034|承認|承認|採用|
|setting.mountPublicationBoard.undoLastEdit|44705b10e9997d87|5d3c034|承認|承認|採用|
|common.recovery.ACCESS_ROSTER|2ccf9762d8d7c022|5d3c034|承認|承認|採用|
|common.recovery.ACTION_CONFIRM|3e0fcb0a66293ebc|5d3c034|承認|承認|採用|
|common.recovery.ACTION_SELECT|7bd6c861092d7147|5d3c034|承認|承認|採用|
|common.recovery.APP_BUSY|219eedea9b0b8ccf|5d3c034|承認|承認|採用|
|common.recovery.AUTOMATION_READY|0399b9f029ce9e46|5d3c034|承認|承認|採用|
|common.recovery.BOOK_COPY|0f7e385807290f75|5d3c034|承認|承認|採用|
|common.recovery.BOOK_CREATE|bf3bea2582f281ee|5d3c034|承認|承認|採用|
|common.recovery.CLASS_HEADERS|c3235ff9103b43d3|5d3c034|承認|承認|採用|
|common.recovery.CLASS_RESPONSE|cfb1f1c8f4e0d547|5d3c034|承認|承認|採用|
|common.recovery.CLOSE_VERIFY|5b3215c6263c6067|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_CHOICES|c75b5836c005c289|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_EXTRA|bd5165b4c8657175|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_NAME|424b3839a8d5841e|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_REFRESH|646ab96e5aee4221|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_REQUIRED|db07089f72ec100e|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_RESERVED|b2c1abbf7596d2c0|5d3c034|承認|承認|採用|
|common.recovery.COLUMN_RESUME|522279b688779aa7|5d3c034|承認|承認|採用|
|common.recovery.CONFIG_CHECK|72f05f7348f4d455|5d3c034|承認|承認|採用|
|common.recovery.CONFIG_MIGRATION|54fee11171eb7171|5d3c034|承認|承認|採用|
|common.recovery.CONFIG_RESTORE|76ca01e9475e1ff1|5d3c034|承認|承認|採用|
|common.recovery.CONFIG_STEP|13739d001fce7bf4|5d3c034|承認|承認|採用|
|common.recovery.EMAIL_COLLECTION|51213b28a1b5666f|5d3c034|承認|承認|採用|
|common.recovery.EXPORT_SIZE|970d061b3abbb7d0|5d3c034|承認|承認|採用|
|common.recovery.FIELD_KEY|13f201a814ea0c37|5d3c034|承認|承認|採用|
|common.recovery.FIELD_REQUIRED|5900ef9aa12cc595|5d3c034|承認|承認|採用|
|common.recovery.FOLDER_ACCESS|373df6b628ce5d01|5d3c034|承認|承認|採用|
|common.recovery.FORM_BATCH|e4c86e3b989b09eb|5d3c034|承認|承認|採用|
|common.recovery.FORM_CHUNK|ddfc4c84bad25aee|5d3c034|承認|承認|採用|
|common.recovery.FORM_DEST|2aba1d66931e3796|5d3c034|承認|承認|採用|
|common.recovery.FORM_FIELDS|03217e34357165de|5d3c034|承認|承認|採用|
|common.recovery.FORM_GATE|320ff2842f4dfb27|5d3c034|承認|承認|採用|
|common.recovery.FORM_PATTERN|a7c646cdc329e495|5d3c034|承認|承認|採用|
|common.recovery.FORM_RECORD|f60975df43c35c70|5d3c034|承認|承認|採用|
|common.recovery.FORM_RESUME|a76d6ce0b9b4e4ba|5d3c034|承認|承認|採用|
|common.recovery.GRADE_CONFLICT|1fc10a784ff5c0bc|5d3c034|承認|承認|採用|
|common.recovery.GRADE_DUP|825ca359245d90a7|5d3c034|承認|承認|採用|
|common.recovery.GRADE_PRESET|ff7bc1e89043e8c0|5d3c034|承認|承認|採用|
|common.recovery.GRADE_SPACE|c249e98feffb74a8|5d3c034|承認|承認|採用|
|common.recovery.GRADE_SPLIT|edc57ca22a6dd6b0|5d3c034|承認|承認|採用|
|common.recovery.GRADE_STALE|30667d31c1dc397e|5d3c034|承認|承認|採用|
|common.recovery.GRADE_VERIFY|3c42e3ee919a5404|5d3c034|承認|承認|採用|
|common.recovery.ICS_EVENT|d45f4039f29f7b70|5d3c034|承認|承認|採用|
|common.recovery.ICS_ID|b7243bd6705dfccd|5d3c034|承認|承認|採用|
|common.recovery.ICS_ZONE|424787e9e96df76a|5d3c034|承認|承認|採用|
|common.recovery.IMPORT_STALE|7e73230cf172b033|5d3c034|承認|承認|採用|
|common.recovery.IMPORT_STOP|c03f4b5d6b5acfa8|5d3c034|承認|承認|採用|
|common.recovery.IMPORT_TEMPLATE|3aa85ea127bf6f83|5d3c034|承認|承認|採用|
|common.recovery.IMPORT_VERSION|6a2340f158fce24c|5d3c034|承認|承認|採用|
|common.recovery.MAP_CLASS|9c204395bec9f9b3|5d3c034|承認|承認|採用|
|common.recovery.MAP_DUP|8f9c22c29d18b87e|5d3c034|承認|承認|採用|
|common.recovery.VERIFY_EMAIL|ca2b0d82b8907236|5d3c034|承認|承認|採用|
|common.recovery.OWNER|81ba49001798ddd7|5d3c034|承認|承認|採用|
|common.recovery.NAME_COLUMNS|fb7e7f9aeac04f8a|5d3c034|承認|承認|採用|
|common.recovery.NAME_CONTENT|4ace4f35a65cc75b|5d3c034|承認|承認|採用|
|common.recovery.NAME_FORMULA|5483765dc2e1fec1|5d3c034|承認|承認|採用|
|common.recovery.NAME_RESTORE|a04e0998eba27cda|5d3c034|承認|承認|採用|
|common.recovery.NOTIFY_ADDRESS|56159244b91cbad0|5d3c034|承認|承認|採用|
|common.recovery.NOTIFY_OPT|363ddfae39038915|5d3c034|承認|承認|採用|
|common.recovery.OPEN_VERIFY|74ca67267c9c70f3|5d3c034|承認|承認|採用|
|common.recovery.PAST_CLOSE|4abc2337a06d07c5|5d3c034|承認|承認|採用|
|common.recovery.POST_CANCEL|5821c1941be6b531|5d3c034|承認|承認|採用|
|common.recovery.POST_DELETE|96c02326629a34c8|5d3c034|承認|承認|採用|
|common.recovery.POST_EDIT|ea39bbc4bfc61447|5d3c034|承認|承認|採用|
|common.recovery.POST_GONE|bbb9dad5f7278442|5d3c034|承認|承認|採用|
|common.recovery.POST_SAVE|128f0c6996efc671|5d3c034|承認|承認|採用|
|common.recovery.POST_TARGETS|91d220e53957fe5c|5d3c034|承認|承認|採用|
|common.recovery.PREVIEW_STALE|ba7a471c9081c66b|5d3c034|承認|承認|採用|
|common.recovery.QUESTION_BRANCH|13585631045f8115|5d3c034|承認|承認|採用|
|common.recovery.QUESTION_IMAGE|c34a90861acb9ce8|5d3c034|承認|承認|採用|
|common.recovery.QUESTION_MANUAL|c509a70962d88f38|5d3c034|承認|承認|採用|
|common.recovery.QUESTION_TYPE|0a3b2f9ecd927352|5d3c034|承認|承認|採用|
|common.recovery.RESPONDERS|0a945cc3f7dfe31c|5d3c034|承認|承認|採用|
|common.recovery.RETURN_MATCH|8360d461385e8620|5d3c034|承認|承認|採用|
|common.recovery.ROSTER_HEADERS|64b3ae11a5eaa1cf|5d3c034|承認|承認|採用|
|common.recovery.ROSTER_KEY|b0056ef1cfb30e95|5d3c034|承認|承認|採用|
|common.recovery.RULE_CONFLICT|9faa3cd74974d9ec|5d3c034|承認|承認|採用|
|common.recovery.RULE_COUNT|d43a884b7b322c90|5d3c034|承認|承認|採用|
|common.recovery.RULE_FLAG|f7373ab83e1a13b0|5d3c034|承認|承認|採用|
|common.recovery.RULE_LENGTH|edae765ba95b2659|5d3c034|承認|承認|採用|
|common.recovery.RULE_NAME|4ae2f1c16ed0ec89|5d3c034|承認|承認|採用|
|common.recovery.RULE_PACK|f10de390aa2f6e2c|5d3c034|承認|承認|採用|
|common.recovery.RULE_POLICY|ec20f95f43b44404|5d3c034|承認|承認|採用|
|common.recovery.RULE_RENAME|1792ac1586c87930|5d3c034|承認|承認|採用|
|common.recovery.RULE_RESTORE|3886b2081da20f51|5d3c034|承認|承認|採用|
|common.recovery.RULE_ITEM_SIZE|e16af94452643142|5d3c034|承認|承認|採用|
|common.recovery.RULE_SPACE|53b3091bcc682a1a|5d3c034|承認|承認|採用|
|common.recovery.RULE_SYNTAX|2d35473a866be4da|5d3c034|承認|承認|採用|
|common.recovery.RULE_TABLE|a243e566029f3d75|5d3c034|承認|承認|採用|
|common.recovery.SCALE|b31b24f0cd699045|5d3c034|承認|承認|採用|
|common.recovery.SCORE_COMPARE|1daab1c12432e6f4|5d3c034|承認|承認|採用|
|common.recovery.SCORE_DRAFT|82c0565ec4cad647|5d3c034|承認|承認|採用|
|common.recovery.SCORE_LETTER|ffd99d653d40e798|5d3c034|承認|承認|採用|
|common.recovery.SCORE_OVERLAP|ada8eaa160fb12dd|5d3c034|承認|承認|採用|
|common.recovery.SCORE_POINTS|58a4b8f9004d73bb|5d3c034|承認|承認|採用|
|common.recovery.SETTINGS_EXTERNAL|a6848e5b6bb715e2|5d3c034|承認|承認|採用|
|common.recovery.SHEET_MISSING|71582cdc89e26428|5d3c034|承認|承認|採用|
|common.recovery.SOURCE_CONNECT|58e02c882b103ec4|5d3c034|承認|承認|採用|
|common.recovery.SOURCE_PREFIX|baeb410feb47c6a7|5d3c034|承認|承認|採用|
|common.recovery.SUBMIT_CREATE|495db428b560c5c7|5d3c034|承認|承認|採用|
|common.recovery.TAB_ID|bb82c28127542d53|5d3c034|承認|承認|採用|
|common.recovery.TAB_NAME|ae86acf1af6e29ed|5d3c034|承認|承認|採用|
|common.recovery.TEMPLATE_INIT|2f2a4627c778ad61|5d3c034|承認|承認|採用|
|common.recovery.TEMPLATE_LINK|312bfee5fda1ee5a|5d3c034|承認|承認|採用|
|common.recovery.TEMPLATE_MOVE|6e4f5c17692c2746|5d3c034|承認|承認|採用|
|common.recovery.TEMPLATE_SESSION|6b6f17f37d158c9c|5d3c034|承認|承認|採用|
|common.recovery.TIMER_CREATE|2aff92baf1f40ab5|5d3c034|承認|承認|採用|
|common.recovery.TIMER_RECORD|aeadb7186e382a1d|5d3c034|承認|承認|採用|
|common.recovery.TIME_FORMAT|ac4f24df9882e51d|5d3c034|承認|承認|採用|
|common.recovery.TIME_FUTURE|0260d66f62090ca4|5d3c034|承認|承認|採用|
|common.recovery.TIME_HOURS|b20fccb87c8b3e59|5d3c034|承認|承認|採用|
|common.recovery.TIME_ORDER|dc32d9544b6dd734|5d3c034|承認|承認|採用|
|common.recovery.TIME_OVERLAP|e3113048f718a1e4|5d3c034|承認|承認|採用|
|common.recovery.TOPIC_CONFIRM|93a51c9e2769accf|5d3c034|承認|承認|採用|
|common.recovery.TOPIC_DUP|130c296df152bc9e|5d3c034|承認|承認|採用|
|common.recovery.TOPIC_NAME|edcfcd98ea6028a2|5d3c034|承認|承認|採用|
|common.recovery.TRIGGER_CONSENT|609a50a0114ee2ba|5d3c034|承認|承認|採用|
|common.recovery.TRIGGER_START|803d3dbc1134dc94|5d3c034|承認|承認|採用|
|common.recovery.UPDATE_GATE|d711eadb00949ad7|5d3c034|承認|承認|採用|
|setting.warning.legacyStop|9c26645c47e4d661|5d3c034|承認|承認|採用|
|setting.unknownHistory|820446596a0c49da|5d3c034|承認|承認|採用|
|setting.placeholderConfig|a873f5b6395ed98c|5d3c034|承認|承認|採用|
|setting.runNoPrep|5867382e3e367184|5d3c034|承認|承認|採用|
|setting.runNoProgress|943e08c95ad5e07c|5d3c034|承認|承認|採用|
|setting.runLimit|885895be9f1680e1|5d3c034|承認|承認|採用|
|setting.runTicket|447bdd81bb5d1722|5d3c034|承認|承認|採用|
|common.recovery.PREPARE_CHECK|1fe98ef738303554|5d3c034|承認|承認|採用|
|common.recovery.RETURN_CHECK|c8976c6cdd417618|5d3c034|承認|承認|採用|
|common.recovery.ROSTER_CHECK|6bc1c047b01fdd21|5d3c034|承認|承認|採用|
|sheet.clearBlocked|03f6448e4ae448b3|88bf523|承認|承認|採用|
|sheet.failure.mismatch|85f79fd5f1fb54a3|88bf523|承認|承認|採用|
|notification.action.unknown|e9ddb3211b894ee1|88bf523|承認|承認|採用|
|common.menuLanguage|a1e1f4c940d5538e|88bf523|承認|承認|採用|
|scoring.missingHeader|f9fd29d81ccff014|88bf523|承認|承認|採用|
|scoring.config|8d980a5e15777f78|88bf523|承認|承認|採用|
|templates.copy.limitTemplatesTo500Rules|47a13149704a38a7|88bf523|承認|承認|採用|
|templates.copy.delete|dccdab27ec493c2d|88bf523|承認|承認|採用|
|templates.copy.down|3362eb5f0421d456|88bf523|承認|承認|採用|
|templates.copy.up|560e4ef1293de7fe|88bf523|承認|承認|採用|
|templates.copy.allCurrentEdits|a04758f1e927e682|88bf523|承認|承認|採用|
|templates.copy.showBackupJSON|6111a19bda3280c4|88bf523|承認|承認|採用|
|templates.copy.backUpAllCurrentEdits|38ffc73edff8c228|88bf523|承認|承認|採用|
|templates.copy.aRowWithNoConditionsAlways|3ab4b7b8d056f358|88bf523|承認|承認|採用|
|templates.copy.13SheetColumns|ff039d3556f0ed70|88bf523|承認|承認|採用|
|templates.copy.copyTheInstructionsCompleteTheBlanks|3158bdd55bd41e03|88bf523|承認|承認|採用|
|templates.copy.instructionsForAI|134c0213caed557b|88bf523|承認|承認|採用|
|templates.copy.copyInstructions|a8ecb773f9525f2b|88bf523|承認|承認|採用|
|templates.copy.useArrowsOrTabToMove|565314764b4a189d|88bf523|承認|承認|採用|
|templates.copy.editTheTable|31924c9380569ccf|88bf523|承認|承認|採用|
|templates.copy.aboutEditingTheTable|290fef904d2b28da|88bf523|承認|承認|採用|
|templates.copy.clearSelection|dc0b0343bb765a00|88bf523|承認|承認|採用|
|templates.copy.redo|58b3f1f952582c45|88bf523|承認|承認|採用|
|templates.copy.undo|35cf7ee9219c2e18|88bf523|承認|承認|採用|
|templates.copy.name|f058cb4ca25efbc7|88bf523|承認|承認|採用|
|templates.copy.createOrDuplicateATemplateEdit|995ac9d0eedf5428|88bf523|承認|承認|採用|
|templates.copy.editTemplates|120833b566a6770b|88bf523|承認|承認|採用|
|templates.copy.aboutEditingTemplates|90de333e4d7ba15a|88bf523|承認|承認|採用|
|templates.copy.instructionsAndAIPrompt|121c2015bc20f859|88bf523|承認|承認|採用|
|scoring.copy.couldntSaveTheStartOption|36a9ec9c4f3945ee|88bf523|承認|承認|採用|
|scoring.copy.couldntSaveLocks|f0e834a68d1f0bd0|88bf523|承認|承認|採用|
|scoring.copy.couldntSaveTheStartRow|8b4f518e3ce6f2c0|88bf523|承認|承認|採用|
|scoring.copy.turretGrading|6665f463aa517247|88bf523|承認|承認|採用|
|scoring.displayHint|95ee1544d754b507|88bf523|承認|承認|採用|
|scoring.copy.useThisWhenConnectingAnExisting|6f8530a77e0c1c5c|88bf523|承認|承認|採用|
|scoring.copy.aboutAutomaticNames|2ccb73be33c8b34f|88bf523|承認|承認|採用|
|setting.export.total|0286632cbb1d10eb|88bf523|承認|承認|採用|
|setting.export.savedDecisions|d03760f87f256ad7|88bf523|承認|承認|採用|
|setting.export.more|00a6986b6a6cb737|88bf523|承認|承認|採用|
|setting.export.schedule|e233dff575762a75|88bf523|承認|承認|採用|
|setting.export.responsesToReview|fa24516c0439bd14|88bf523|承認|承認|採用|
|setting.export.skipICS|42954aee726f355d|88bf523|承認|承認|採用|
|setting.export.iCSFile|a09cddc38c39b444|88bf523|承認|承認|採用|
|setting.export.useIndividualEventsInJapanTime|c5c3738cda2d28f9|88bf523|承認|承認|採用|
|setting.export.matchingEventTitle|3a5e119e88001009|88bf523|承認|承認|採用|
|setting.export.matchICSEventsToClasses|77ba79cdcabd8343|88bf523|承認|承認|採用|
|setting.export.iCSIsOptionalSavedEvents|24fdb9126fff408f|88bf523|承認|承認|採用|
|sheet.logNeeded|ef62bef25d9951be|88bf523|承認|承認|採用|
|setting.sheetLanguageLabel|e3373d8ff89d98ba|88bf523|承認|承認|採用|
|setting.prepareSheets|cb93d8d7e74a8baf|88bf523|承認|承認|採用|
|setting.operationName|f8166fea398201cf|88bf523|承認|承認|採用|
|setting.operationExample|1b7541359abaa741|88bf523|承認|承認|採用|
|setting.createIntro|8e15a63b925e540c|88bf523|承認|承認|採用|
|setting.existingBook|de90e8ebb8bf025d|88bf523|承認|承認|採用|
|scoring.saveHint|c20dda777c13e228|88bf523|承認|承認|採用|
|scoring.namesHint|df9d4a87f67e34a2|88bf523|承認|承認|採用|
|common.language|799d627a27cf9439|88bf523|承認|承認|採用|
|common.japanese|1ab47353395c7ca2|88bf523|承認|承認|採用|
|common.english|0f0dbcc702ec062e|88bf523|承認|承認|採用|
|common.retry|d0dc0233296183c9|88bf523|承認|承認|採用|
|common.close|d4ad70fccc0ae075|88bf523|承認|承認|採用|
|common.navigation|4ca902919ca2cd21|88bf523|承認|承認|採用|
|common.adminLink|1c689892e15aebe5|88bf523|承認|承認|採用|
|common.gradingLink|16e29f929d9a3eb4|88bf523|承認|承認|採用|
|common.workbook|dd17d6119b44c81b|88bf523|承認|承認|採用|
|setting.title|7533a4698d8bea95|88bf523|承認|承認|採用|
|setting.nav|35c1ef652c15ae95|88bf523|承認|承認|採用|
|setting.refresh|9ebf5e4af493e82f|88bf523|承認|承認|採用|
|setting.guide|42b1328ee33ff950|88bf523|承認|承認|採用|
|setting.steps|6aff49ed0147778c|88bf523|承認|承認|採用|
|setting.note|818454bf023509e0|88bf523|承認|承認|採用|
|setting.welcome|999df81d01b1074d|88bf523|承認|承認|採用|
|scoring.title|c3d0de75e5324646|88bf523|承認|承認|採用|
|scoring.names|c38e83ce63df9fa3|88bf523|承認|承認|採用|
|scoring.templates|552b5e81028cb9e9|88bf523|承認|承認|採用|
|scoring.editTemplates|43ed052a32795211|88bf523|承認|承認|採用|
|templates.new|0c07973e2e225365|88bf523|承認|承認|採用|
|templates.duplicate|21be728eb256f2c0|88bf523|承認|承認|採用|
|templates.help|5da6b9a27867973d|88bf523|承認|承認|採用|
|templates.save|408fa0c2f3779b22|88bf523|承認|承認|採用|
|templates.reload|3fa5133a3e9aef14|88bf523|承認|承認|採用|
|templates.sheet|6d37d5d6ca304915|88bf523|承認|承認|採用|
|templates.select|03ee4f4d7defe77a|88bf523|承認|承認|採用|
|templates.heading|91da2c960bf62a32|88bf523|承認|承認|採用|
|templates.helpButton|985066cac58df605|88bf523|承認|承認|採用|
|templates.rename|494cad4be5dc6a90|88bf523|承認|承認|採用|
|templates.applyName|d95d315d00f80cd9|88bf523|承認|承認|採用|
|templates.cancelName|822a22c8293b955f|88bf523|承認|承認|採用|
|templates.more|2736a043f1621be5|88bf523|承認|承認|採用|
|templates.duplicateRule|5fdca23df389826d|88bf523|承認|承認|採用|
|templates.deleteRule|0b546c769229166d|88bf523|承認|承認|採用|
|setting.step.prepare|8e43397605e281e8|88bf523|承認|承認|採用|
|templates.title|083d5996580c3277|88bf523|承認|承認|採用|
|setting.pageStatus.unsaved|11279e9b7d08633e|88bf523|承認|承認|採用|
|setting.step.reuseSettingsJSON|33371f95e169cbcd|88bf523|承認|承認|採用|
|setting.fields.createdAutomaticallyFixedNamesMessage|854b5eda2e2edb82|88bf523|承認|承認|採用|
|setting.fields.fixed|84dc81f4f06019d1|88bf523|承認|承認|採用|
|setting.diagnostics.notSet|b82044bc0eb99f9b|88bf523|承認|承認|採用|
|setting.applyProfile.settingsAppliedSelectRefreshTo|ebde6ed108453a59|88bf523|承認|承認|採用|
|setting.individualOperations.closeForm|b6ea908078c3f394|88bf523|承認|承認|採用|
|setting.individualOperations.repostMaterial|e895d45f279d40e3|88bf523|承認|承認|採用|
|setting.individualOperations.openForm|24e6c2011ee7c70f|88bf523|承認|承認|採用|
|setting.individualOperations.cancelScheduledPost|24b929e7a7210feb|88bf523|承認|承認|採用|
|setting.individualOperations.cancelScheduledClosing|fcfb75602c1b7924|88bf523|承認|承認|採用|
|setting.individualOperations.deletePost|85f2f23070ccf71c|88bf523|承認|承認|採用|
|setting.managedActionLabel.scheduleMaterial|6b76298cb4ae14d8|88bf523|承認|承認|採用|
|setting.managedActionLabel.changeScheduledTime|ca544349af1c37e6|88bf523|承認|承認|採用|
|setting.managedActionLabel.setClosingTime|7fae3dd2d8256eb5|88bf523|承認|承認|採用|
|setting.formCommand.createWorkspace|5d4681fae9af54f7|88bf523|承認|承認|採用|
|setting.formCommand.createsANewSpreadsheet|fac49703ff316080|88bf523|承認|承認|採用|
|setting.formCommand.create|4015da2d5dbb8f24|88bf523|承認|承認|採用|
|setting.formCommand.spreadsheetCreated|3a5beb80b9456944|88bf523|承認|承認|採用|
|setting.loading|948a5c306c08e68a|88bf523|承認|承認|採用|
|setting.checking|1e9df9e68489c47b|88bf523|承認|承認|採用|
|setting.switchLanguage|f03c5bcd43c01a51|88bf523|承認|承認|採用|
|setting.about|a8bddf6225e71f78|88bf523|承認|承認|採用|
|setting.license|edf267c34103d0d1|88bf523|承認|承認|採用|
|setting.footer|dd2e91e00d473594|88bf523|承認|承認|採用|
|setting.prepared|e4c6d86e54759266|88bf523|承認|承認|採用|
|setting.repairSummary|351efbd96d6ef3b3|88bf523|承認|承認|採用|
|setting.formMissing|cfdd3d326162f0b6|88bf523|承認|承認|採用|
|setting.export.classHeading|9d5510bc65755860|88bf523|承認|承認|採用|
|common.duplicateTemplate|6c8adf73f4d78d5f|88bf523|承認|承認|採用|
|common.recovery.ACCESS_PUBLISH|b618bbd16f724347|88bf523|承認|承認|採用|
|common.recovery.ACCESS_REVIEW|e6205d36d886561f|88bf523|承認|承認|採用|
|common.recovery.APP_FILES|c58bd19b236de591|88bf523|承認|承認|採用|
|common.recovery.AUTOMATION_READ|dee3f6f60670b2e8|88bf523|承認|承認|採用|
|common.recovery.AUTOMATION_SAVE|d45bf984b6c9ef55|88bf523|承認|承認|採用|
|common.recovery.COPY_SAVE|96570b564fe6039e|88bf523|承認|承認|採用|
|common.recovery.BOOK_NAME|016262fd568bf909|88bf523|承認|承認|採用|
|common.recovery.CLEAR_CHECK|40818b5c8b98e8cd|88bf523|承認|承認|採用|
|common.recovery.CLASS_FETCH|e104a692966bef7f|88bf523|承認|承認|採用|
|common.recovery.CLASS_KEYS|928b86fdc0c59878|88bf523|承認|承認|採用|
|common.recovery.COLUMN_MANUAL|c9a73210b0d399a6|88bf523|承認|承認|採用|
|common.recovery.CONFIG_READ|36e01abba6d25977|88bf523|承認|承認|採用|
|common.recovery.CONFIG_SIZE|12018c339891befd|88bf523|承認|承認|採用|
|common.recovery.CONNECT|426dd62b830ab6a0|88bf523|承認|承認|採用|
|common.recovery.FIELD_SCORE|5a323534eec2c1f9|88bf523|承認|承認|採用|
|common.recovery.FORM_EXTERNAL|6e1f4bce504e6e52|88bf523|承認|承認|採用|
|common.recovery.FORM_FIND|4f0c3326c962b86e|88bf523|承認|承認|採用|
|common.recovery.FORM_PLAN|4c5f94eb18ad3f74|88bf523|承認|承認|採用|
|common.recovery.GRADE_ADJUST|309d67c2d8c46fa7|88bf523|承認|承認|採用|
|common.recovery.GRADE_CLASS|507cfa1f0e978641|88bf523|承認|承認|採用|
|common.recovery.GRADE_DATES|0a1a89a0806091ef|88bf523|承認|承認|採用|
|common.recovery.GRADE_ROSTER|88ec66e7a5a5aded|88bf523|承認|承認|採用|
|common.recovery.IMPORT_FILE|d87ae19b0b8b4576|88bf523|承認|承認|採用|
|common.recovery.IMPORT_SIZE|79ab71b35baa3a97|88bf523|承認|承認|採用|
|common.recovery.LEGACY_EVAL|fe59fb36a0a606f9|88bf523|承認|承認|採用|
|common.recovery.LEGACY_SOURCE|cb28d0b6c1884a70|88bf523|承認|承認|採用|
|common.recovery.MAP_HEADERS|bc88bc605f20ce4a|88bf523|承認|承認|採用|
|common.recovery.MAP_RESTORE|cea783a0d958ff7f|88bf523|承認|承認|採用|
|common.recovery.META_COLUMNS|b504f354b01ab0e7|88bf523|承認|承認|採用|
|common.recovery.META_SAVE|9f71816bd6a8fc49|88bf523|承認|承認|採用|
|common.recovery.SETTINGS_CHECK|28a56c5cffddab04|88bf523|承認|承認|採用|
|common.recovery.META_DATA|f03387470b18126f|88bf523|承認|承認|採用|
|common.recovery.META_NOTE|05b6b02c3ee49056|88bf523|承認|承認|採用|
|common.recovery.NAME_MANAGED|7f2c74fb1bac52d7|88bf523|承認|承認|採用|
|common.recovery.OLD_CHOICES|ef19946950881b3c|88bf523|承認|承認|採用|
|common.recovery.OLD_SCORES|30d3fde3e467547d|88bf523|承認|承認|採用|
|common.recovery.OWNER_SCOPE|c44bbd62f16ae3c7|88bf523|承認|承認|採用|
|common.recovery.POST_CHECK|3059f652a3df9263|88bf523|承認|承認|採用|
|common.recovery.POST_TITLE|23a2814d5b54f9b7|88bf523|承認|承認|採用|
|common.recovery.PREP_WAIT|ceff116de5988b1c|88bf523|承認|承認|採用|
|common.recovery.QUESTION_LINK|d1cac6bff7b48e09|88bf523|承認|承認|採用|
|common.recovery.QUIZ_MODE|e3af41d178064214|88bf523|承認|承認|採用|
|common.recovery.RECORD_SIZE|b30625eddd123739|88bf523|承認|承認|採用|
|common.recovery.REPLY_BODY|d712c7c60786665e|88bf523|承認|承認|採用|
|common.recovery.RETURN_HEADER|513ebf01f8ccfd32|88bf523|承認|承認|採用|
|common.recovery.RETURN_HISTORY|32167f91f14a9077|88bf523|承認|承認|採用|
|common.recovery.RETURN_REPAIR|92baa6190c3d5214|88bf523|承認|承認|採用|
|common.recovery.RETURN_RESELECT|fb6318247cc0df91|88bf523|承認|承認|採用|
|common.recovery.ROSTER_DUP|08a7e151b8cebbaa|88bf523|承認|承認|採用|
|common.recovery.ROSTER_FETCH|04bcca211375c3b0|88bf523|承認|承認|採用|
|common.recovery.ROSTER_RESPONSE|06737950d2e521f4|88bf523|承認|承認|採用|
|common.recovery.ROSTER_RESTORE|d5e315074ba23706|88bf523|承認|承認|採用|
|common.recovery.SCORE_BACKUP|0f422d01cb16f8d2|88bf523|承認|承認|採用|
|common.recovery.SCORE_FILE|f632ac628e49ef8e|88bf523|承認|承認|採用|
|common.recovery.SCORE_HEADER|d6c71530389a0abb|88bf523|承認|承認|採用|
|common.recovery.SCORE_PROTECTED|71950a301f9fece7|88bf523|承認|承認|採用|
|common.recovery.SCORE_RESTORE|20debeba274605ea|88bf523|承認|承認|採用|
|setting.postMaterial|6e53c8cf23f2e8ce|88bf523|承認|承認|採用|
|common.recovery.SCORE_SAVE|381c635928ff4975|88bf523|承認|承認|採用|
|common.recovery.SCORE_START|3ab9001f2ff4a404|88bf523|承認|承認|採用|
|common.recovery.CONFIG_INPUT|0fd3430d96ef9796|88bf523|承認|承認|採用|
|common.recovery.TRIGGER_REMOVED|10525bf2d4103f96|88bf523|承認|承認|採用|
|common.recovery.SCORE_ROW|a5e0096533e9ee95|88bf523|承認|承認|採用|
|common.recovery.SCORE_SIZE|db8831b4f917b14e|88bf523|承認|承認|採用|
|common.recovery.SCORE_TARGET|9086762701e902e6|88bf523|承認|承認|採用|
|common.recovery.SCORE_TEMPLATE|1232c944c7aad761|88bf523|承認|承認|採用|
|common.recovery.SETTINGS_RESUME|8d31b63f7b30aa21|88bf523|承認|承認|採用|
|common.recovery.SORT_CLEAN|26673014ae8a460c|88bf523|承認|承認|採用|
|common.recovery.SUBMIT_SCOPE|3ba7b734590dc714|88bf523|承認|承認|採用|
|common.recovery.TEMPLATE_DATE|e79f11996ff14d6e|88bf523|承認|承認|採用|
|common.recovery.TEMPLATE_FIND|0258549a72ad6bcb|88bf523|承認|承認|採用|
|common.recovery.TEMPLATE_URL|8da4b99362619afa|88bf523|承認|承認|採用|
|common.recovery.TIMER_SCOPE|ddda33692368efc7|88bf523|承認|承認|採用|
|common.recovery.TOPIC_FIND|c79e4ee09a7f019f|88bf523|承認|承認|採用|
|common.recovery.TRIGGER_PARTIAL|4315568110728835|88bf523|承認|承認|採用|
|setting.runChanged|ff32172499086d0b|88bf523|承認|承認|採用|
|setting.savedReload|8b0c2684d27d4ee7|88bf523|承認|承認|採用|
|common.recovery.MAP_CHECK|dbf7ac49f64823a0|88bf523|承認|承認|採用|
|common.recovery.DAILY_CHECK|c4e54bffe165b43e|88bf523|承認|承認|採用|
|notification.MISMATCH|b5a6f92aa92ef13e|fb3df19|承認|承認|採用|
|notification.record|84b5ae0461234d21|fb3df19|承認|承認|採用|
|notification.action.record|099625888217e534|fb3df19|承認|承認|採用|
|setting.grades.no|95333f9410f8f81f|fb3df19|承認|承認|採用|
|sheet.gradeArchive|105273e9db9f6099|fb3df19|承認|承認|採用|
|templates.copy.templateNameSlots15Outputs|abcf7479ad7da0a3|fb3df19|承認|承認|採用|
|sheet.ready|ae5fe29a2366d09e|fb3df19|承認|承認|採用|
|sheet.classesNote|349f597ef60c43c4|fb3df19|承認|承認|採用|
|sheet.courseNote|10761fa8fad1f946|fb3df19|承認|承認|採用|
|sheet.syncNote|49394b7d0cd59552|fb3df19|承認|承認|採用|
|sheet.studentsNote|d79b926ae4cc2b27|fb3df19|承認|承認|採用|
|sheet.numberNote|13cbb2378ff3b31f|fb3df19|承認|承認|採用|
|sheet.excludeNote|14ce5197eecde05d|fb3df19|承認|承認|採用|
|sheet.mappingNote|b4bb821b415ece2d|fb3df19|承認|承認|採用|
|sheet.assignmentNote|549ce02230f11c8b|fb3df19|承認|承認|採用|
|sheet.mappedCourseNote|4ee578aa0052ffdc|fb3df19|承認|承認|採用|
|sheet.memoNote|d93dc8cf945abcde|fb3df19|承認|承認|採用|
|sheet.postsNote|91f55504db5c99e2|fb3df19|承認|承認|採用|
|sheet.statusNote|b6673a264ffa0ba0|fb3df19|承認|承認|採用|
|sheet.errorsNote|fd3ca52d0d860403|fb3df19|承認|承認|採用|
|sheet.systemNote|38f1fa660b8fe089|fb3df19|承認|承認|採用|
|sheet.gradesNote|e927327da177ed30|fb3df19|承認|承認|採用|
|sheet.processingNote|2dc8b4668459c46c|fb3df19|承認|承認|採用|
|setting.migration.title|c64e9f3539092845|fb3df19|承認|承認|採用|
|setting.migration.preview|b98182530c0b7ed8|fb3df19|承認|承認|採用|
|setting.migration.apply|baea94505d2e8217|fb3df19|承認|承認|採用|
|setting.migration.resume|22a9cb06168e906b|fb3df19|承認|承認|採用|
|setting.migration.restore|f1167b96ba1ed958|fb3df19|承認|承認|採用|
|setting.migration.check|00ef805e7a345300|fb3df19|承認|承認|採用|
|setting.migration.backup|f68737e244858926|fb3df19|承認|承認|採用|
|setting.migration.changes|bc9f7fc2bc877603|fb3df19|承認|承認|採用|
|setting.migration.confirm|644287d555de7aac|fb3df19|承認|承認|採用|
|setting.migration.current|2d68279ab191ce6a|fb3df19|承認|承認|採用|
|setting.migration.complete|49938cebb745e6fa|fb3df19|承認|承認|採用|
|setting.migration.unavailable|1efe9be822c6a68d|fb3df19|承認|承認|採用|
|setting.migration.restoreCheck|4a185094a488880f|fb3df19|承認|承認|採用|
|setting.migration.restored|9dc17d5dd3b6d0a7|fb3df19|承認|承認|採用|
|setting.migration.files|e58ae19c8dd9d588|fb3df19|承認|承認|採用|
|setting.contentLanguage|cdcc56636f39d792|fb3df19|承認|承認|採用|
|setting.currentLanguage|d62a83b99cdc5077|fb3df19|承認|承認|採用|
|setting.changeLanguageTo|68f9fb7c8a327a4c|fb3df19|承認|承認|採用|
|setting.updateNotes|febd9c7ac8c16259|fb3df19|承認|承認|採用|
|setting.contentImpact|fd6623e33ef13c5d|fb3df19|承認|承認|採用|
|setting.contentPackMissing|374e2cfcd74b600a|fb3df19|承認|承認|採用|
|common.recovery.CONTENT_PACK|0df52d253142271b|fb3df19|承認|承認|採用|
|setting.notesResult|ffa3a9250c82bf4f|fb3df19|承認|承認|採用|
|setting.separateProject|d07c4ab13eefcdd9|fb3df19|承認|承認|採用|
|setting.unknownBook|0d7db87a98dee7a1|fb3df19|承認|承認|採用|
|sheet.formDescription|9ed98d823e77498b|fb3df19|承認|承認|採用|
|sheet.replyExample|294d4da743eca356|fb3df19|承認|承認|採用|
|setting.step.enterInTheSyncColumn|13de77a622758d1d|fb3df19|承認|承認|採用|
|setting.step.studentsAreSortedByClass|10d60dfbd658401e|fb3df19|承認|承認|採用|
|setting.formCommand.nameTrackingAnd|f88ae093a3c07afa|fb3df19|承認|承認|採用|
|setting.reuseIntro|9d8824f36a3b8e2a|fb3df19|承認|承認|採用|
|setting.classesUpdated|65a0857e0856e1f0|fb3df19|承認|承認|採用|
|setting.studentsSorted|c3a154ebd3af8935|fb3df19|承認|承認|採用|
|setting.noSync|b81e9bf4f279db45|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_ACTIVE|767a0a69a0eb6b42|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_RELOAD|bf3ed42488d34a4e|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_CHANGED|5bb28ad6b287a561|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_STOP|8904f95834d8bccc|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_PROTECTED|708d4f594803df82|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_LAYOUT|5062ac8aebe0d8f0|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_SOURCE|1b681384284dddf9|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_PENDING|4dc86ac69d274e98|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_STATUS|3923da9736a7b987|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_FORMULA|ac0381d7c336fc1b|fb3df19|承認|承認|採用|
|common.recovery.MIGRATION_BACKUP|61c2bd1b6fab07ee|fb3df19|承認|承認|採用|
|common.recovery.BOOK_SEPARATE|fab711ab9910059e|fb3df19|承認|承認|採用|
|common.recovery.CLASS_SELECT|5160264e3d1e5bf2|fb3df19|承認|承認|採用|
|common.recovery.FIELD_FIXED|1db7469a3f64a3ea|fb3df19|承認|承認|採用|
|common.recovery.GRADE_RESTORE|74bfd93a1b093e4a|fb3df19|承認|承認|採用|
|common.recovery.RECORD_READ|24b33d6193d1d5d0|fb3df19|承認|承認|採用|
|common.recovery.ROSTER_EXCLUDE|bbba0f3298a4440d|fb3df19|承認|承認|採用|
|setting.fields.prepareFirst|71843d3d320d7a08|fb3df19|承認|承認|採用|
|common.recovery.INIT_CHECK|6566463d25dae1d5|fb3df19|承認|承認|採用|
