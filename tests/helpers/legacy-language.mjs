// 基点 24c7b89 の準備直後の固定値。現行の辞書やシート定義から再生成しない。
const fixtures = {
  ja: {
    language: 'ja',
    names: {
      classes: 'クラス一覧',
      students: '生徒一覧',
      mapping: '対応表',
      templates: '採点テンプレ',
      send: '送信シート',
      errors: 'エラー',
      system: 'システム管理',
      evaluation: '評価データ'
    },
    headers: {
      classes: [ 'クラス名', 'コースID', '同期対象(1)' ],
      students: [ 'No', 'メールアドレス', '出席番号（任意）', '名前', 'クラス名', 'コースID', 'studentId', '除外(1)' ],
      mapping: [ '元SS_ID', '元スプシ名', '元シート名', 'クラス名', 'courseId', 'メモ' ],
      templates: [ 'テンプレート名', '枠1', '枠2', '枠3', '枠4', '枠5', '出力1', '出力2', '出力3', '出力1を表示', '出力2を表示', '出力3を表示', '使用する' ],
      send: [ '元SS_ID', '元シート名', '元行番号', 'No', 'メールアドレス', '名前', 'クラス名', 'コースID', 'studentId', '送信状態' ],
      errors: [ 'タイムスタンプ', 'シート名', '行番号', 'メールアドレス', '送信状態', 'エラー種別', 'エラーメッセージ' ],
      system: [ '種別', 'ID', '内容(JSON)' ],
      evaluation: [ '元SS_ID', '元シート名', '元行番号', 'メールアドレス', '名前', '処理状態' ]
    },
    status: {
      empty: '',
      notPosted: '未',
      posted: '済',
      unconfirmed: '送信確認待ち',
      error: 'エラー',
      waiting: '送信待ち',
      review: '要確認',
      prepared: '準備〇',
      failed: '準備×'
    },
    templateNotes: [
      '同じ名前の行が1つのテンプレートです。名前変更・複製は編集画面で行うと入力制限も引き継ぎます。',
      '枠1の条件。空欄は条件なし。数値の一致、>、>=、<、<= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。',
      '枠2の条件。空欄は条件なし。数値の一致、>、>=、<、<= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。',
      '枠3の条件。空欄は条件なし。数値の一致、>、>=、<、<= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。',
      '枠4の条件。空欄は条件なし。数値の一致、>、>=、<、<= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。',
      '枠5の条件。空欄は条件なし。数値の一致、>、>=、<、<= が使えます。各枠をすべて満たす行が一致します。点数未入力は0と区別し、数値条件には一致しません。入力制限は編集画面で設定します。',
      '出力1の文言。上から最初に一致する空欄でない文言を採用します。空欄ならその出力だけ次の行へ進み、0は文言として出力します。該当なしは空欄です。{枠1}〜{枠5}、{合計}が使えます。',
      '出力2の文言。上から最初に一致する空欄でない文言を採用します。空欄ならその出力だけ次の行へ進み、0は文言として出力します。該当なしは空欄です。{枠1}〜{枠5}、{合計}が使えます。',
      '出力3の文言。上から最初に一致する空欄でない文言を採用します。空欄ならその出力だけ次の行へ進み、0は文言として出力します。該当なしは空欄です。{枠1}〜{枠5}、{合計}が使えます。',
      '出力1を採点画面の条件一覧に表示するか。空欄・1・はいは表示、0・いいえは非表示。非表示でも出力の生成と保存は行います。',
      '出力2を採点画面の条件一覧に表示するか。空欄・1・はいは表示、0・いいえは非表示。非表示でも出力の生成と保存は行います。',
      '出力3を採点画面の条件一覧に表示するか。空欄・1・はいは表示、0・いいえは非表示。非表示でも出力の生成と保存は行います。',
      'この行を使うか。空欄・1・はいは使用、0・いいえは不使用。不使用の行は採点に使いません。'
    ],
    replyBody: '返信本文',
    management: '管理',
    tabs: [ 'クラス一覧', '生徒一覧', '採点テンプレ', '対応表', '送信シート', 'エラー', 'システム管理' ]
  },
  en: {
    language: 'en',
    names: {
      classes: 'Classes',
      students: 'Students',
      mapping: 'Response mapping',
      templates: 'Grading templates',
      send: 'Feedback posts',
      errors: 'Errors',
      system: 'System records',
      evaluation: 'Grade data'
    },
    headers: {
      classes: [ 'Class name', 'Course ID', 'Sync (1)' ],
      students: [
        'No', 'Email address', 'Student number (optional)', 'Name', 'Class name', 'Course ID', 'studentId',
        'Exclude (1)'
      ],
      mapping: [ 'Source spreadsheet ID', 'Source spreadsheet', 'Source sheet', 'Class name', 'courseId', 'Notes' ],
      templates: [
        'Template name', 'Slot 1', 'Slot 2', 'Slot 3', 'Slot 4', 'Slot 5', 'Output 1', 'Output 2',
        'Output 3', 'Show output 1', 'Show output 2', 'Show output 3', 'Enabled'
      ],
      send: [
        'Source spreadsheet ID', 'Source sheet', 'Source row', 'No', 'Email address', 'Name', 'Class name',
        'Course ID', 'studentId', 'Posting status'
      ],
      errors: [
        'Timestamp', 'Sheet name', 'Row number', 'Email address', 'Posting status', 'Error type',
        'Error message'
      ],
      system: [ 'Type', 'ID', 'Content (JSON)' ],
      evaluation: [ 'Source spreadsheet ID', 'Source sheet', 'Source row', 'Email address', 'Name', 'Processing status' ]
    },
    status: {
      empty: '',
      notPosted: 'Not posted',
      posted: 'Posted',
      unconfirmed: 'Posting unconfirmed',
      error: 'Error',
      waiting: 'Ready to post',
      review: 'Needs review',
      prepared: 'Prepared',
      failed: 'Preparation failed'
    },
    templateNotes: [
      'Rows with the same name form one template. Rename or duplicate it in the editor to keep score restrictions.',
      'Condition for slot 1. Leave blank for no condition. Use a number, >, >=, < or <=. All conditions in a row must match. A blank score is different from 0 and matches no numeric condition. Set score restrictions in the editor.',
      'Condition for slot 2. Leave blank for no condition. Use a number, >, >=, < or <=. All conditions in a row must match. A blank score is different from 0 and matches no numeric condition. Set score restrictions in the editor.',
      'Condition for slot 3. Leave blank for no condition. Use a number, >, >=, < or <=. All conditions in a row must match. A blank score is different from 0 and matches no numeric condition. Set score restrictions in the editor.',
      'Condition for slot 4. Leave blank for no condition. Use a number, >, >=, < or <=. All conditions in a row must match. A blank score is different from 0 and matches no numeric condition. Set score restrictions in the editor.',
      'Condition for slot 5. Leave blank for no condition. Use a number, >, >=, < or <=. All conditions in a row must match. A blank score is different from 0 and matches no numeric condition. Set score restrictions in the editor.',
      'Text for output 1. Use the first nonblank match from the top. Skip blanks for this output only and keep 0 as text. If nothing matches, leave blank. Use {slot1} through {slot5} and {sum} to insert scores.',
      'Text for output 2. Use the first nonblank match from the top. Skip blanks for this output only and keep 0 as text. If nothing matches, leave blank. Use {slot1} through {slot5} and {sum} to insert scores.',
      'Text for output 3. Use the first nonblank match from the top. Skip blanks for this output only and keep 0 as text. If nothing matches, leave blank. Use {slot1} through {slot5} and {sum} to insert scores.',
      'Show output 1 in the list of grading conditions. Leave blank or enter 1 to show it. Enter 0 to hide it. Hidden outputs are still generated and saved.',
      'Show output 2 in the list of grading conditions. Leave blank or enter 1 to show it. Enter 0 to hide it. Hidden outputs are still generated and saved.',
      'Show output 3 in the list of grading conditions. Leave blank or enter 1 to show it. Enter 0 to hide it. Hidden outputs are still generated and saved.',
      'Leave blank or enter 1 to use this row. Enter 0 to skip it.'
    ],
    replyBody: 'Feedback message',
    management: 'Turret records',
    tabs: [
      'Classes', 'Students', 'Grading templates', 'Response mapping', 'Feedback posts', 'Errors',
      'System records'
    ]
  }
};

export function legacyLanguageFixture(language) {
  return structuredClone(fixtures[language]);
}
