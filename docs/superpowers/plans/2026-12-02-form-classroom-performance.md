# フォーム作成・Classroom投稿の高速化 実装計画書

[Current guide to sharing forms and scheduling posts](../../en/forms.md)

> 実装時は Superpowers の `executing-plans` と `test-driven-development`、Ponytail（full）を使用する。各タスクのチェック欄は実装・検証後に記録する。

**目的**　フォーム作成、Classroomへの個別投稿、一括投稿の待ち時間を、フォーム・スプレッドシート・画面間の重複した読み取りと通信を減らして短縮する。

**設計**　既存のフォーム作成・投稿処理を入口ごとに検証する。個別投稿を先に軽くし、フォーム作成の探索を改善した後、個別投稿の確認・実行を一括投稿からも呼び出せるようにする。

**対象技術**　Apps Script V8、`FormApp`、`SpreadsheetApp`、設定済みのDrive・Classroom高度なサービス、`google.script.run`、Nodeの代替環境。

**根拠**　v6.2.3とv6.3.0を比較した調査結果と、この会話で合意した3経路。既存の操作仕様は[README](../../../README.md)、学校環境と配置の条件は[AGENTS.md](../../../AGENTS.md)を参照。

## 現状と計測目標

| 対象 | v6.3.0の調査結果 | ローカルでの実装目標 |
| --- | --- | --- |
| 新規資料を1クラスへ即時投稿 | プレビュー3回・実行11回のセル読み取り。保存2回、Classroomの資料作成1回 | プレビュー3回・実行5回。保存2回、資料作成1回。実行時は保存直前の対象行照合を含む |
| 投稿の質問読み取り | 10クラスの確認・実行で全質問の詳細を20回取得 | 質問の詳細取得を0回にし、メール収集・クイズ設定と回答権限を毎回確認 |
| 投稿後の再表示 | 調査条件でセル読み取り11回、Classroomのトピック取得1回、画面からGASへ3回 | 正常完了時は応答済みの結果で更新し、全体再取得・トピック再取得を0回にする |
| 新規フォーム10件の回答タブ特定 | 過去の回答タブなしで `FormApp.openByUrl` 55回、過去のタブ10枚で155回 | タブがすぐ反映される代替環境では、過去のタブ10枚があっても新規タブの照合10回で完了 |
| 一括投稿10クラス | 確認10回・実行10回の画面からGASへの通信。完了後の再取得は別 | 確認1回・実行4回を目安にし、Classroomの作成は各クラス1回 |

投稿本体のスプシとClassroomの回数は、v6.2.3とv6.3.0で同じだった。v6.3.0では投稿後の管理情報と自動実行状態を1通信に統合済み。表の回数はコード上の呼び出し数であり、学校環境での通信時間は通常利用時に確認する。

## 実装条件

- 学校のCloud設定、OAuthスコープ、Apps Scriptに配置する5ファイルを現行の構成で維持する。フォームは「確認済み」に設定したひな形を複製し、投稿前の手動確認も残す。
- 確認画面と確定操作の間に、設定・フォーム状態・回答権限・名簿が変わり得る。確定時に再確認し、変更検出のための指紋と対象の所有者・版の検証を維持する。
- 成功判定にはClassroomの作成・更新応答を使う。投稿前の照合待ちと投稿後のID・状態を別々に永続化する。応答消失時は保存済みの照合待ちを使い、画面の「投稿結果を照合」からClassroomを直接確認する。
- `runManagedFormAction` 等の既存呼び出しと以前の管理記録を読めるようにする。即時投稿・予約投稿・受付終了タイマーと、日時の登録だけを行う既存操作の仕様を維持する。
- 本計画の検証範囲はローカルとする。学校環境での実作成・投稿・トリガー検証と実測は、利用者の通常運用で確認する。

## レビューで確認する境界条件

- 確認後に許可範囲や名簿が変わり、回答権限の条件を満たさなくなったクラスは、確定時の検証で投稿を止める（タスク1・3）。
- Classroomが資料を作成してから応答が消えた場合、既存資料を照合できる（タスク1・3）。
- 新規の回答タブがまだ見えない場合や別のタブが同時に追加された場合、対象フォームと一致するタブだけを登録する（タスク2）。
- 旧版で複製済みのフォームは、保存済みの質問対応情報を使い、同じフォームと回答先で準備を再開できる（タスク2）。
- 一括投稿が途中で途切れたときは、完了済みと照合が必要なクラスを画面で確認できる（タスク3）。
- 投稿中に管理シートの並べ替えで行が動いた場合は、保存前に対象IDで探し直して記録を保護する（タスク1）。

## タスク1　Classroomへの個別投稿を軽くする

変更先は [Administration.gs](../../../Administration.gs) の `previewManagedFormActionUnlocked_`、`runManagedFormAction` と管理記録の読み取り、[Setting.html](../../../Setting.html) の個別投稿処理。確認と実行で呼び出せる内部関数を後続の一括投稿でも使う。

- [x] `tests/form-console.test.mjs` と `tests/material-registration-integration.test.mjs` に、投稿時の `getItems()` 0回、同じGAS実行での管理記録の取得1回、成功時の全体再取得0回を確認するテストを追加する。既存の権限差し替え・応答消失・受付終了のテストを併用する。
- [x] `node --test tests/form-console.test.mjs tests/material-registration-integration.test.mjs` を実行し、追加した呼び出し回数の期待値との差を確認する。
- [x] `previewManagedFormActionUnlocked_` で、公開・受付状態を見るために開いたフォームから `collectsEmail()` と `isQuiz()` を取得する。設定のスナップショットは既存の `collectsEmail` と `quizSettings.isQuiz` の形を維持する。Driveの回答権限と生徒一覧の確認、既存の下書きのClassroom照合を共通の処理で継続する。
- [x] 個別操作のロック中に、検証済み管理シートと行順の記録を一度取得する。その記録から再確認と対象取得を行い、既存の `saveManagedRecord_` のキャッシュ引数で2回の保存に再利用する。確認結果の内部データに開いたフォームと検証済みのレコードを持たせ、実行中の二重取得を省く。各保存の直前は対象1行を照合し、相違時は再読込してID・版・内容を照合する。保存ごとの `flush()` と失敗時のキャッシュ破棄を維持する。
- [x] `runManagedFormAction` に表示更新用の任意の第6引数 `includeDisplayState` を加える。新しい画面の投稿・予約では `{record, publishProgress, scheduleTimer?}` を返し、既存呼び出しはレコードを直接返す。投稿の進捗は取得済み記録から計算し、タイマーの登録に関わる場合だけ概要を返す。画面は結果を該当レコード・進捗・タイマー表示へ反映し、他クラスの下書きや入力中の値を保持する。結果が不明な失敗時は、既存の再取得で保存済みの状態を表示する。
- [x] `node --test tests/form-console.test.mjs tests/material-registration-integration.test.mjs tests/material-scheduling.test.mjs tests/form-deadlines.test.mjs` を実行する。通常、確認後の権限変更、投稿応答消失、終了タイマー付きの予約で、保存された状態と表示が一致することを確認する。

## タスク2　フォーム作成時の質問取得と回答タブ探索を軽くする

変更先は [Administration.gs](../../../Administration.gs) の `previewFormSetupUnlocked_`、`prepareFormTarget`、`managedAnswerSheet_`。既存の作成・再開RPCと、後日フォームを更新する処理で使う質問メタデータを維持する。

- [x] `tests/form-console.test.mjs` に、新規10クラス・既存回答タブ10枚で `openByUrl` が10回となるケース、無関係なタブの同時追加、回答タブが反映されず `linked` で保留された後の再開を追加する。画像や選択肢の詳細を読まずに質問IDの対応とグリッドの行見出しを作れることを確認する。
- [x] `node --test tests/form-console.test.mjs tests/native-form-update.test.mjs` を実行し、追加した呼び出し回数または詳細取得の期待値との差を確認する。
- [x] `previewFormSetupUnlocked_` は開いたひな形から `collectsEmail()` を読み、公開方式とDriveの更新日時によるプレビューの確認を維持する。複製前後の質問対応付けには `managedFormSyncItems_(form)` を使い、`itemId`、`title`、`native.type` と、グリッド系の `native.rows` を既存と互換の形で取得する。複製ごとの照合と既存の `templateItems` からの再開を維持する。ローカルの代替環境でも、画像本体や選択肢の走査に入らないことを確認する。
- [x] `prepareFormTarget` の新規 `setDestination()` の直前にタブIDを控え、接続直後に増えたタブを `managedAnswerSheet_` で優先する。タブは紐付くフォームIDが一致した場合に確定する。候補が空または不一致のときは、その実行で未照合のタブを従来どおり探索する。接続済みの再開は現行の検索を使い、回答タブがまだ無ければ「準備を続ける」の状態を返す。
- [x] `node --test tests/form-console.test.mjs tests/native-form-update.test.mjs tests/name-formula.test.mjs` を実行する。既存の照合待ちからの再開、質問追加・更新に使う対応付け、クラス別の氏名数式、同名タブへの誤登録防止を確認する。

## タスク3　一括投稿の画面通信をまとめる

変更先は [Administration.gs](../../../Administration.gs) の投稿操作入口と [Setting.html](../../../Setting.html) の `publish-all`。タスク1の確認・実行と表示更新の処理を再利用する。最初の上限は、プレビュー1通信あたり10件、実行1通信あたり3件とする。実行側の上限を小さくして、ロック競合と通信断の影響を各クラスの短い単位に抑える。

- [x] `tests/material-registration-integration.test.mjs` を更新し、10クラスで確認1通信・実行4通信、確認ダイアログ1回、取消時の実行0回を確認する。一部のClassroomエラーで成功済みが保持されること、途中の通信断で処理結果が不明なグループを再送しないことも確認する。
- [x] `tests/material-scheduling.test.mjs` で、宛先の重複・件数超過を副作用の前に拒否し、確認後に権限・設定が変わったクラスを除外できることを確認する。応答消失から照合しても、同じクラスの作成は1回のままであることを確認する。
- [x] `node --test tests/material-registration-integration.test.mjs tests/material-scheduling.test.mjs` を実行し、追加した一括通信の期待値との差を確認する。
- [x] `previewManagedFormPostingBatch(targets)` を追加する。入力は `{id, action, options}` の配列とし、`action` は `publish` または `schedule` とする。各結果は対象IDと `preview` または `error` を含める。最大10件を1回の読み取り用ロック内で確認し、管理記録と名簿をそのプレビュー内だけで共有する。
- [x] `runManagedFormPostingBatch(targets, verifiedEmailConfirmed)` を追加する。入力にはプレビューで返した `fingerprint` を各対象に加える。最大3件を直列処理し、クラスごとにロックとタスク1の投稿前再確認を行う。結果は対象ごとの `{id, record}` または `{id, error}` と、確定できた場合の `publishProgress`、必要な場合の `scheduleTimer`。クラスの投稿前・投稿後の保存と失敗時の照合を維持し、次のクラスは管理記録を読み直す。
- [x] 画面では確認を10件ずつ集めてから1回だけ確定し、実行を3件ずつ送る。各応答を受け取った時点で、成功した項目と件数を反映する。サーバーが返した個別エラーは成功件数と区別し、必要な状態の再取得は一括操作の最後に1回行う。RPC自体が切れた場合は残りの送信を止め、保存済みの結果を再取得して照合へ誘導する。次回の実行は画面から改めて対象確認を行う。
- [x] `node --test tests/material-registration-integration.test.mjs tests/material-scheduling.test.mjs tests/form-deadlines.test.mjs` を実行する。即時と予約が混ざる場合、上限を超える件数を画面で分ける場合、先行グループ成功後の通信断も確認する。

## 完了条件

- [x] `node --test` と `git diff --check` を実行する。1件・10件の代替環境で表の指標を取り直し、セルアクセス・画面からGASへの通信・Classroom呼び出しをそれぞれ記録する。
- [x] 差分を自己レビューし、フォーム・回答タブ・名簿の対応、公開範囲、途中再開、二重投稿防止、既存の配置5ファイルとの互換を確認する。利用手順・導入条件・公開仕様が変わった場合はREADMEを更新する。
- [x] 学校での所要時間、回答タブ反映の遅れ、実投稿と終了タイマーの挙動を未検証として報告する。通常利用で止まった場合は、対象クラス・操作・表示された状態と時刻から該当工程を照合できるようにする。

## 実装結果

- `node --test` は1,210件成功。公開設定変更、通信断、途中再開、管理シートの行移動を代替環境で確認した。
- 個別即時投稿のセル読み取りは確認3回・実行11回から、確認3回・実行5回へ減った。実行5回には、管理記録と名簿の読み取り3回、保存前後にそれぞれ対象の1行を確認する2回が含まれる。保存2回とClassroomの資料作成1回を維持した。
- 10クラスの投稿確認・実行時の全質問取得は20回から0回。既存回答タブ10枚がある場合の新規10件の `openByUrl` は155回から10回。個別・一括の正常完了後はいずれも全体再取得0回。一括10クラスの画面通信は確認10回・実行10回から、確認1回・実行4回になった。
- 結果はv6.3.0と同じローカル代替条件での呼び出し回数。学校のGASへの配置、実作成・実投稿、タイマー動作、実際の所要時間は通常利用で確認する範囲として残る。
