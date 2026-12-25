# Turret 英語固定シート・言語パック実装計画

> **実行担当者へ**　`superpowers:executing-plans` で工程ごとに進める。Orcaの分担は下表を使う。検証が済んだ項目だけ、この原本の `- [ ]` を `- [x]` にする。

**目標**　英語の本体だけで既存の日本語フォームを扱い、`Ja.gs` を加えると画面・シート説明・配付文・通知を日本語で利用できるようにする。

**構成**　シートの物理構造を英語に固定する。表示辞書、共有する説明や配付文、旧データの読取規則を分ける。旧ブックは事前診断後に明示移行する。

**技術**　Apps Script V8、HtmlService、SpreadsheetApp、FormApp、PropertiesService、既存のClassroom・Drive高度なサービス、Node.js 22以上、`node:test`、PC版Orca。

**仕様**　[2026-12-25 言語パック仕様案](../specs/2026-12-25-turret-language-packs.md)と[プロジェクト規約](../../../AGENTS.md)。基点 `557479e`。本書の担当指定は予定。計画作成時にワーカー起動・移行・実装・独立監査は行わない。

## 全工程の制約

- 英語5ファイル、追加言語込み6ファイルの構成案は[配置規約](../../../AGENTS.md)に従い、ファイルを増やす前に確認する。追加は `Ja.gs` または同じ形式の任意の1パック。手動で貼り付け可能にし、追加API、Cloud設定の変更、翻訳通信、依存パッケージを増やさない。
- 日本語で注釈を記述。画面確認・画像はPCのみ。メール収集の「確認済み」はひな形で手動設定して複製。FormAppのオン・オフだけで認定しない。
- 実装・監査はローカルの架空データを使用。実機は個人用の専用検証ブックだけ。生徒情報、認証情報、実ブックの内容をワーカーに渡さない。実投稿、メール送信、フォーム公開、学校・本番への配備は行わない。
- 既存テストのうち廃止する物理言語選択の期待値は移行・英語固定の試験に置き換える。旧データのフィクスチャを現行辞書から生成しない。失敗した検査の無効化や承認済み訳の判定の一括付け直しは禁止。
- 各担当は着手前に `git status -sb` と基点SHAを記録。担当差分だけをコミットし、親だけが統合・原本更新・作業ブランチへの通常プッシュを行う。無関係な `debug.log` は対象外。

## 重点レビュー

| 起こり得ること | 期待結果 | 対応 |
|---|---|---|
| 日本語保存中にパックを外し、英語でテーマを変えてから戻す | 言語の希望と未保存入力を維持し、英語のみでも起動 | B・D |
| 日本語の設問が `Name` と併存する、同じ見出しが2本ある | 明示した列を優先し、曖昧なら書込前に停止 | C |
| メモに独自説明、採点列の配置情報、再送防止の証拠がある | 既知の標準説明だけ更新。2回目は書込ゼロ | E |
| 返却準備後に言語が変わる、夜間にパックがない | 宛名と本文が一致し、確認待ちを再投稿しない | F |
| 移行先と同名のフォーム回答タブがある、移行途中で停止する | 衝突時の変更ゼロ、途中状態の送信ゼロ、再開・復元可能 | G・H |

## モデルとオーケストレーション

Orcaのローカル実行を推奨する。計画時に `orca agent models --environment local --json` で下記のIDと強度が一覧にあることを確認した。実行前に再照合する。実行権限・利用枠と監査結果は未確認。モデルや分担が変わった場合、親が理由・実担当・強度・対象SHAを本表に追記する。

| 記号 | Orcaの担当種別・起動指定 | 役割 |
|---|---|---|
| 主 | Codex `codex / gpt-6.3-astra` | 親の統括、共通コードの主実装、統合判定。親でモデル指定ができない場合は実装を同モデルの専任ワーカーに委任 |
| 補 | 別のOrcaワーカー `codex / gpt-6.3-astra` | 独立したPC画面、移行試験、ガイド。担当ごとに別の子作業領域 |
| G監 | Orcaワーカー `antigravity / gemini-4-neon` | 教員・生徒目線の日英文言、説明、導入手順の独立監査 |
| C監 | Orcaワーカー `claude / claude-opus-5-6` | 移行・復旧、状態判定、宛先、二重投稿、言語切替の独立監査 |

| 工程 | 依存 | モデルと推論強度 | 任せる範囲と完了条件 |
|---|---|---|---|
| A | 開始 | 主 high | 基準版の再現、変更してよい値の確定 |
| B | A | 主 xhigh | 英語本体・任意辞書・監査ツールを両構成で検証 |
| G | A | 補 high | 旧版の固定データと障害試験を準備。Bと並列 |
| C | B | 主 xhigh | 英語固定シート、列識別と旧ブックの書込防止 |
| D | B | 補 high | PCの管理・採点・テンプレートと設定。Cと並列 |
| E | C・D | 主 high | 7タブの説明と明示更新。既存メモを保護 |
| F | E | 主 xhigh | 宛名・本文・通知・ひな形・CSVの一貫性 |
| H | F・G | 主 xhigh | 旧ブックの診断・移行・復旧を完了 |
| I | F | 補 medium | Hと並列で導入手順・翻訳ガイドを更新。H後に移行手順を照合 |
| J1 | H・I | G監 high | 日英と画面の独立監査、修正後の再判定 |
| J2 | H・I | C監 xhigh | データ保全と誤送信防止の独立監査、修正後の再判定 |
| K | J1・J2 | 主 xhigh | 指摘の裁定、全試験、実機比較 |
| L | K | 補 high、G監 high、C監 high、主 high | 確定版で他言語パックの作成ガイドを実証。独立検証後に親が最終反映 |

### 実行記録

英語本体5ファイルと任意の1ファイルは実装前に承認済み。親のモデルを指定できないため、計画どおり主実装も Orca の専任ワーカーに委任した。親が基点の固定、統合、進捗更新、実機操作と最終判定を担当した。

| 工程 | 実行モデルと強度 | 実装または監査対象 |
| --- | --- | --- |
| A、G | gpt-6.3-astra high | `33c3711`、`e0ee478` |
| B、C | gpt-6.3-astra xhigh | `a21a38b`、`086aadc` |
| D、E | gpt-6.3-astra high | `04d5747`、`55fdb2b`、`45057f4` |
| F、H | gpt-6.3-astra xhigh | `b6ada3a`、`269aad2`、`85ef999`、`fb3df19`、`bc1acbe` |
| I | gpt-6.3-astra medium | `ab05ce4`、H統合後に `7fe13aa` |
| J1、J2 | gemini-4-neon high、claude-opus-5-6 xhigh | `b5f6cad`、`fb3df19`、`bc1acbe` の[独立監査](../../reports/turret-language-packs-audit.md) |
| K | gpt-6.3-astra xhigh、実機は親 | `9e79798` からGASの構文互換性を修正。辞書とひな形は `bf1e481` で固定。[実機結果と全試行](../../reports/turret-language-packs-live.md) |
| L | gpt-6.3-astra high（補・主）、gemini-4-neon high、claude-opus-5-6 high | 補 `bdceced`、独立検証 `fcecaa7`、主 `3894911`。Geminiの非公式仏語3件で着脱と通知を実証。4件目で採点リンクを確認。Claudeの指摘に基づき固定名と空白の扱いを明記した。 |

最終統合時は全2,028件成功。2,366キーのうち翻訳対象は2,313件。未監査・未翻訳候補・生成差分は0件。英語本体と日本語パックは実機検証時と同じ。仏語パックの[作成手順](../../localization/ai-language-pack.md)はローカルの架空データで実証し、公式訳としては配布しない。

**並列化する場所**　A →（BとG）→（CとD）→ E → F →（HとI）→（J1とJ2）→ K → L。GはHまでに完了すればよい。実装は同時2担当で十分。共有する `Code.gs` と `Administration.gs` を触る工程は直列化し、データ移行と実機計測を同時に走らせない。

- 親は `orca skills get orchestration` と `references/parallel-start.md` を読み、同じRunに依存タスクを作る。各組の開始時に確定した同一SHAを指定し、編集者は `--worktree new-child` で分離。監査は同じ統合SHAを別々に読み取り、他方の判定を見る前に提出する。
- BでD向けに表示設定と辞書の返却形式を固定。Cの担当はサーバーとそのテスト、DはHTMLと画面テストだけを編集する。Iは説明資料のみ。行番号の変わる生成物は親が統合後に再生成する。
- 各担当から対象SHA、変更ファイル、失敗した試験と修正後の結果、未確認点、コミットを受領。親は差分・依存先の試験を再確認し、統合する。監査担当に実装と自分の修正の承認を兼務させない。
- B〜Jの途中版は検証用。共通ファイルが変わるたびに、親が `node tools/check-copy.mjs --write` と `node tools/export-localization.mjs` で出典を更新する。新規文言の監査が未完了ならJの対象に残す。生成物の競合は手で結合せず再生成する。

## A　基準と変更範囲を固定する

**対象**　`tests/helpers/admin-environment.mjs`、新規 `tests/helpers/legacy-language.mjs`、`docs/testing.md`。既存の `tests/helpers/delivery-environment.mjs` を利用する。

- [x] `node --test`、`node tools/check-copy.mjs --strict`、`node tools/export-localization.mjs --check` を実行し、基点の全1,739件と2,310キーを照合。件数が違えば差分を記録する。
- [x] 旧日英版の `names / headers / status / management / replyBody / templateNotes` と、準備後の固定タブ一覧を一度だけ抽出。架空データだけで `legacyLanguageFixture(language)` を作り、値は固定する。旧語彙を新コードから取得していないことを確認する。
- [x] `tests/sheet-language.test.mjs` に旧実行結果と固定値の照合を追加。`node --test tests/sheet-language.test.mjs` で旧版が通ることを確認し、基準データだけをコミット。BとGに同じSHAを渡す。

## B　英語本体と日本語パックを分離する

**対象**　`Code.gs`、`Administration.gs`、新規 `Ja.gs`、`.claspignore`、`tests/helpers/admin-environment.mjs`、`tests/i18n-catalog.test.mjs`、`tests/license-display.test.mjs`、`tests/localization-guide.test.mjs`、`tools/check-copy.mjs`、`tools/export-localization.mjs`。

- [x] パックなし・あり・順序逆転・一部欠落をテストする。本体だけの `availableLanguages_()` は `['en']`、追加時は `['en','ja']`。`text_('ja','common.grading')` は順に `Grading` と `採点`。欠落キーの英語代替、複数形、変数、危険なHTML文字のエスケープも固定する。

```js
// tests/i18n-catalog.test.mjs で両構成を別々の実行環境に読み込む。
for (const withJa of [false, true]) {
  const {c} = adminEnvironment({withJa});
  assert.deepEqual(Array.from(c.availableLanguages_()), withJa ? ['en','ja'] : ['en']);
  assert.equal(c.text_('ja','common.grading'), withJa ? '採点' : 'Grading');
  assert.equal(c.text_('en','common.grading'), 'Grading');
}
```

- [x] `node --test tests/i18n-catalog.test.mjs tests/license-display.test.mjs tests/localization-guide.test.mjs` で未実装の失敗を確認。
- [x] 英語辞書を安定IDで本体に残す。`typeof turretLanguagePack_ === 'function'` で任意パックを検出し、必要時に実行内で1回だけ読む。`Ja.gs` の戻り値は `{language:'ja',label:'日本語',messages:{…}}`。ファイル名や初期化順に依存させない。旧物理定義はAの基準に合わせて辞書から切り離す。
- [x] 別のテスト環境で同じ関数から `{language:'fr',label:'Français',messages:{'common.grading':'Évaluation'}}` を返す。言語一覧は `['en','fr']`、訳のないIDは英語。英語の上書き、不正な言語コード・辞書・変数・予約キーは拒否し、英語の本体を利用可能に保つ。ラベルはプレーンテキストで描画する。
- [x] `effectiveLanguage_(requested)` は利用可能な言語か `en` を返す。`messages_`、`text_`、`appMessagesJson_` と初期表示データを同じ判定に統一。初期データに `languages: string[]` を追加。既存の希望言語と有効な表示言語を区別する。共通辞書は親文書に1回だけ配信する。
- [x] `.claspignore` に `!Ja.gs` を追加。英語版は別の空の配置ディレクトリに5ファイルだけを用意する。別言語をclaspで扱う場合は配置用の許可リストも `!Fr.gs` などに差し替える。ライセンス全文・権限・手動貼付けを確認する。
- [x] `adminEnvironment({withJa})` の既定は従来どおり日英構成とし、`source` を渡した試験では指定外ファイルを読み込まない。検査・対訳生成はIDで両辞書を照合する。重複、欠落、変数と単複の破損を拒否。基点の対訳と差分を照合し、実行時の英語代替で欠訳を隠さない。生成物を更新して上の3テストを再実行し、Bをコミット。

## G　移行の試験データを先行作成する

**対象**　新規 `tests/helpers/migration-books.mjs`、`tests/migration-fixtures.test.mjs`。Aの固定データだけを参照する。

- [x] `migrationBook(kind)` の期待条件を先に書く。旧日本語、英語、言語情報なし、旧設定3タブ、旧評価、同名フォーム、未知状態、保留投稿、管理列メモ、名前数式、手入力メモを含める。
- [x] `node --test tests/migration-fixtures.test.mjs` で不足を確認後、架空ブックと比較用の `snapshotBook(e)` を実装。ID・値・数式・書式・メモ・プロパティ・投稿履歴を比較し、試験用の1セル変更を検出する。
- [x] 書込途中の例外と、再開前の外部変更を注入できるようにする。同コマンドの成功を確認して試験用ファイルだけをコミット。移行処理の合否はHで判定する。

## C　新規ブックを英語構造に固定する

**対象**　`Code.gs` の `buildSheetSchema_ / operationSchema_ / initializeSheetsUnlocked_ / resolveColumns_ / readStatus_ / writeStatus_`、`Administration.gs` の運用先作成・管理概要、`tests/sheet-language.test.mjs`、`tests/sheet-bindings.test.mjs`、`tests/response-columns.test.mjs`、`tests/name-formula.test.mjs`。

- [x] 両構成で2回準備し、Aの英語7タブ・固定ヘッダーと一致、2回目も同じIDになる試験を書く。日本語の設問、メール列、授業日、空欄、点数0、重複見出し、英語固定列と同名の取り込み項目を含める。
- [x] `node --test tests/sheet-language.test.mjs tests/sheet-bindings.test.mjs tests/response-columns.test.mjs tests/name-formula.test.mjs` で従来の日本語初期化が失敗することを確認。
- [x] 物理語彙を現行英語値に固定。`TURRET_SHEET_LANG_<ID>` は旧構造の検出・移行用に限定。`deliveryHeaderMap_` などの日本語内部キーを物理列の位置または安定キーに対応付ける。英語の表示文変更で列が動かないことを確認。
- [x] `inspectSheetLanguage_` は読み取り専用。旧版・混在時に通常の初期化や自動設定移行で書き込ませない。回答タブはフォーム紐付け・登録IDを優先し改名しない。明示した列を最優先、日英の標準列候補は未指定時だけ使う。見出し衝突時は対象列を表示して停止する。
- [x] 設定JSON、旧トークン、テンプレート規則と名前数式を両構成で復元し、未確認を未送信に変えない。上の4テストと `node --test tests/configuration-files.test.mjs tests/return-status.test.mjs` を通してコミット。

## D　表示言語とブック設定を分ける

**対象**　`Setting.html`、`Scoring.html`、`tests/helpers/display-client.mjs`、`tests/display-preferences.test.mjs`、`tests/scoring-toolbar.test.mjs`、`tests/ui-dialog-contract.test.mjs`。Bの `languages` を使う。

- [x] PC画面の試験に、パック着脱、言語選択肢、IME変換、未保存採点、遅延応答、編集画面の再表示を追加。英語のみでは日本語の選択肢を出さず、テーマ変更でも保存済み `ja` を消さない。
- [x] `node --test tests/display-preferences.test.mjs tests/scoring-toolbar.test.mjs tests/ui-dialog-contract.test.mjs` で旧2言語固定の失敗を確認。
- [x] `sheetLanguagePicker` と新規作成・再利用の物理言語指定を廃止。シート名・見出しの案内を実物と合わせる。既存の `turret-display` で単独版と埋め込み版を切り替え、埋め込みでは親の共通辞書を再利用する。
- [x] 選択肢、ブラウザ言語の照合、保存設定、共有言語、通知と各画面の文言取得を利用可能な言語コードで判定する。`ja` 以外をすべて英語と決める分岐を除き、`fr-FR` で `fr` が選ばれ、保存後や再起動後も維持されることをC・D統合後に親が検証する。
- [x] `ui` の日本語リテラル、動的エラー、ヘルプ、既定入力値、確認文の経路を追い、パックなしの通常・復旧画面から日本語の固定表示を除く。原文の設問・入力データは残す。上の試験を再実行しコミット。親がCと統合し `node --test tests/locale-journeys.test.mjs` で通し確認する。

## E　各シートの説明をパックの言語で表示する

**対象**　`Code.gs`、`Ja.gs`、`Administration.gs` の `runAdminAction`、`Setting.html`、新規 `tests/sheet-notes.test.mjs`、`tests/scoring-template-table.test.mjs`。

- [x] 7タブと既存の `Grade data` で説明の適用対象を固定する。`Classes` のB列に独自メモ、`Sync (1)` に標準説明を置き、更新後もB列を保持。採点テンプレート全13列と、採点配置情報・返却証拠の不変性を検査する。
- [x] `node --test tests/sheet-notes.test.mjs tests/scoring-template-table.test.mjs` で不足を確認。
- [x] `bookContentLanguage_(ss)` を追加し、共有言語を `TURRET_CONTENT_LANG_<ID>` に保存。新規は準備時の表示言語、既存は旧物理言語を初期値とする。管理に「説明・配付言語」と「シートの説明を更新」を設け、影響先・独自メモの保持・パック不足を案内する。権限、対象ID、設定の版をロック内で再検証する。
- [x] `applySheetNotes_(ss,language)` で固定ヘッダーの先頭セルにシートの用途、入力列に例・操作・注意を付ける。名簿の除外、対応表の識別、投稿状態の手編集禁止、エラーの確認先、内部記録の編集禁止も含める。既存13列の説明は `scoringEnsureTemplateTable_` と共通化する。
- [x] 見出し1行だけを読み、空欄または既知の標準文と一致する対象セルだけを更新。独自メモは保持し件数を返す。回答タブの管理メモ、データ行、非表示設定には触れない。パックなしで旧文の所有を判定できない場合も保護する。2回目の書込ゼロ、通常の採点読込で説明更新ゼロを確認してコミット。

## F　配付文・教員通知・フォームと成績出力

**対象**　`Code.gs` の `individualPostText_ / notificationLanguage_ / reminderMessage_ / returnIssues_`、`Administration.gs` の `initializeTemplateForm_ / buildManagedFormUpdate_ / gradeDownload` とプレビュー、`Setting.html`、`Ja.gs`。試験は下記5本。

- [x] `tests/delivery-language.test.mjs` に、準備後に共有言語を変更しても宛名・本文・投稿先が一致する例を追加。送信記録が不明なら投稿回数0。`tests/notification-language.test.mjs` にブラウザなしでの件名、件数、次の行動、パック欠落を追加する。
- [x] `tests/form-console.test.mjs`、`tests/native-form-update.test.mjs`、`tests/grade-export.test.mjs` に、新規ひな形だけ日本語、既存日本語設問を英語本体で採点、CSVの見出しと生徒の値の保持を追加。`node --test tests/delivery-language.test.mjs tests/notification-language.test.mjs tests/form-console.test.mjs tests/native-form-update.test.mjs tests/grade-export.test.mjs` で旧処理との差を確認。
- [x] 生徒向け固定文にEの共有言語を使用。新規の準備時に宛名の確定文を既存の管理記録へ回答識別子と紐付けて保持し、本文は送信行を参照。プレビュー、投稿直前の一致確認、照合で同じ文を用いる。既存の確定文を復元できなければ保留し、再送しない。希望言語のパックがない場合は新規配付の前に明示的な切替を求める。
- [x] 通知は実行者の保存設定から決める。日本語の未採点1件・複数件、英語の単複、確認待ちと再送不可の区別を検証。フォーム作成時のタイトル・説明・質問と初期返却文、CSVの固定ラベルを翻訳する。既存の設問ID・本文・トークン、CSVの並び・文字コード・先頭ゼロを維持する。
- [x] 上の5試験と `node --test tests/automation.test.mjs tests/recovery-review.test.mjs` を実行。外部送信は代替サービスで期待引数を照合し、言語変更だけで送信・トリガー作成が起きないことを確認してコミット。

## H　旧ブックの一度限りの移行と復旧

**対象**　`Code.gs`、`Administration.gs`、`Setting.html`、新規 `tests/book-migration.test.mjs`。Gの `migrationBook(kind)` と `snapshotBook(e)` を使う。

- [x] 日本語→英語、英語→変更なし、同名衝突、旧設定のみ、未知状態、途中停止、再開、復元を個別の試験にする。`node --test tests/book-migration.test.mjs` で移行処理の不足を確認。
- [x] 読取専用 `previewBookMigration()` は対象ID、確認用の版、変更予定、停止理由を返す。通常の管理画面を開くだけでは書き込まない。旧設定・旧評価・旧管理、フォーム接続、外部回答、保護範囲、参照式、予約・自動処理、未完了の投稿と列更新を調査。混在・衝突・未解決・判断不能の場合は理由を返して停止する。
- [x] 対象と変更内容を表示し、確認後に `applyBookMigration(spreadsheetId,revision)` で本人・ロック・版・自動処理停止を再確認。旧版コード、ブック複製、設定と対象プロパティの退避および読戻しを確認できるまで変更しない。バックアップのIDは当該ブックの管理者だけに示す。複製によるID変更やトリガー・接続の未復元を明記する。
- [x] 進捗をブックID単位で保存。移行中は通常の書込・投稿・予約・日次処理を止め、診断・再開・復元だけを許可する。既存のタブIDを保って固定タブ名、固定列、既知の状態、Turret所有の参照を順に変換。旧設定は既存の検証を通す。回答元の名前、任意列、先生の数式、過去の本文・投稿ID・管理記録を一括置換しない。
- [x] `makeResponseKey_` のタブ名と `scoringResponseKey_` のシートIDの違いを照合する。名前補完の式、対応表、処理済み判定、採点の版・下書き、送信待ちの確定文を再確認。古い画面の保存は再読込を案内する。全照合後に物理言語と移行完了を確定し、既存の自動処理は勝手に再開しない。
- [x] 各書込段階で中断を注入。再開時は元のIDと処理前後の値を照合して未実施分だけ行い、想定外の編集があれば停止する。復元は元ブックへの逆変換と設定の戻しを優先し、復元後も旧版で再読込。別IDの複製をそのまま運用先にしない。Gの比較で許可した差だけ、再実行時の追加投稿・タブ増加ゼロを確認する。
- [x] 移行中に届いたフォーム回答を既存の退避内容で上書きしないことを試す。移行前に開いた画面の古い版と、別ブックで採取した版はいずれも拒否する。複製し直しただけのブックで元プロジェクトの自動実行を有効にしない。
- [x] `node --test tests/book-migration.test.mjs tests/migration-fixtures.test.mjs tests/sheet-language.test.mjs tests/return-status.test.mjs tests/name-formula.test.mjs tests/settings-recovery.test.mjs` を通してコミット。

## I　配布・導入・翻訳資料

**対象**　`README.md`、`README.ja.md`、`docs/{setup,forms,scoring,returns,grade-export}.md` と `docs/en/` の同名5文書、`docs/localization/README.md`、`docs/images/{en,ja}/`、`tests/readme-locales.test.mjs`、`tests/localization-guide.test.mjs`。配置案の合意後、親が `AGENTS.md` のプロジェクト固有の配置対象だけを更新する。

- [x] 5ファイルと6ファイルの手動導入、パック着脱後の再デプロイ、既存ブックのバックアップと復旧、UI言語と共有言語の違いを日英の導入試験に追加。`node --test tests/readme-locales.test.mjs tests/localization-guide.test.mjs` で案内不足を確認。
- [x] 実際の英語タブと見出しを両ガイドで使う。シート説明の更新手順、既存フォームが日本語の例、確認済みメール収集の手動設定を示す。対訳の生成元と第三言語追加時の変更点を更新。H後に実画面と照合し、古い画像だけをPCで再撮影する。
- [x] 同じ試験を再実行。両構成で空のプロジェクトから手順だけで起動できることをKの実機項目に渡し、ガイドをコミット。

## J1・J2　同じ版を独立監査する

**対象**　親が `docs/reports/turret-language-packs-audit.md` に集約。監査者は実装ファイルを変更しない。

- [x] 親がHとIを統合し、`node tools/check-copy.mjs --write` と `node tools/export-localization.mjs` を実行。`docs/reports/i18n-copy.md`、`docs/localization/messages.jsonl`、`tools/copy-routes.tsv` を照合し、変更文と新規文を区別。対象SHAを固定する。
- [x] **J1**　Gemini 4 Neon が英語のみ・日本語追加・取り外しの順で導入手順を追い、メモと実ヘッダーの対応、UI・確認・復旧案内、説明と通知・宛名の自然さ、未翻訳、見切れを確認。文言ID・画面・操作・期待と実際・推奨文を返す。
- [x] **J2**　Claude Code Opus 5.6 が同じ新規・変更文の意味と数量も独立に確認。併せて旧ブックの衝突、二重実行、途中停止、パック欠落、確認待ちと再送、連動数式、配布漏れを追う。再現入力、該当ファイルと関数、失敗する試験、影響範囲を返す。
- [x] 親が両報告の指摘を再現し、採否と理由を記録。修正は担当工程に戻し、修正後のSHAで該当監査を再依頼。未監査を承認済み扱いにしない。誤送信・データ破損・起動不能の未解決がゼロであることを確認し、監査記録をコミットする。

## K　統合試験と実機判定

**対象**　`docs/testing.md`、本計画、統合差分。親が実行する。未実施項目はチェックを残す。

- [x] `node --test`、`node tools/check-copy.mjs --strict`、`node tools/export-localization.mjs --check`、`node benchmarks/scoring.mjs`、`git diff --check` を実行。想定外の失敗・未翻訳・未監査・生成差分ゼロ。検証後にソースを直したら対象試験と全体を再実行する。
- [x] 個人用Driveの架空データ専用ブックで、本体5ファイル → `Ja.gs` 追加 → 取り外し → 再追加を通す。各版で本人限定、配置内容、PCでの管理・採点・単独／埋め込み編集、旧下書き、シート説明、成績プレビュー・CSVを確認。新規作成と既存英語ブックでも同じ固定名を確認する。
- [x] 旧日本語の架空ブックで診断→退避→中断→再開→再実行→復元を行う。タブID、回答数、数式・参照先、メモ、名簿、設定、返却状態、投稿ID、フォーム接続を比較する。通知と返却は生成文まで。外部投稿とメールの実送信は行わない。
- [x] [前回の測定条件](../../testing.md)で架空300回答の一覧・読込、1件／100件保存を基点と交互に各3回以上測定。中央値・全試行・応答差分・HTML容量を構成別に記録。管理タブ見出し確認の再発と、採点・保存経路で不要なメモ書込がないことを確認。回線のばらつきと処理量の増加を区別する。
- [x] 計測用コード・一時トリガーを除き、検証環境のファイルとアクセス範囲を再確認。対象SHA・実行モデル・結果・未確認点を記録し、Lで使うひな形と辞書の版を固定する。

## L　利用者が自分の生成AIで言語パックを作る手順を仕上げる

**対象**　[ガイド案](../../localization/ai-language-pack.md)、`docs/localization/README.md`、`docs/localization/messages.jsonl`、`tools/export-localization.mjs`、`tests/localization-guide.test.mjs`、`README.md`、`README.ja.md`。完成後に両READMEから直接案内する。

- [x] **補**　例示した3件の原文とIDが配布版に存在し、翻訳例が変数を維持するテストを書く。対象IDの不足・重複・未知ID・変数欠落を各1件含む入力を用意し、`node --test tests/localization-guide.test.mjs` で不備を検知できることを確認する。
- [x] **補**　出力に翻訳対象を判別できる印を付ける。物理タブ名や内部コードを除外し、UI、シート説明、教員通知、フォームや返却の初期文面を含める。新旧版をIDで比較し、追加・変更分だけを再翻訳する例を載せる。
- [x] **補**　英語のガイドとコピー用依頼文を実際の形式に合わせる。公開資料だけの添付、チャットへの分割貼付け、用語の統一、JSONの結合・検品、手動配置、再デプロイ、取り外しを説明する。生成AIによるコードの追加や実データの提供を求めない。対応する複数形の範囲を明記する。
- [x] **G監・C監を並列実行**　G監は公開資料と依頼文だけから仏語の小規模な例を作り、迷った点と不足情報を報告。C監は同じ資料で変数・数量・未確認投稿の意味、JSONの安全な扱い、パック差し替えと復旧手順を独立確認する。実際の第三言語訳を公式承認扱いにしない。
- [x] **主**　作例を架空データのローカル環境で公式ひな形に入れ、本体5ファイルの差分ゼロ、選択・保存・英語代替・着脱と再表示を確認。掲載例と手順を修正後、`node tools/export-localization.mjs --check`、`node --test`、`git diff --check` を通す。本体に修正が必要なら該当工程とJ・Kの影響箇所を再検証してから草案表示を外す。
- [x] **主**　原本の検証済み項目を更新。今回分だけコミットし、保護対象外の作業ブランチに通常プッシュ。README更新の有無とリモートSHAを報告する。
