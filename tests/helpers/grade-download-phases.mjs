import assert from 'node:assert/strict';
import {pathToFileURL} from 'node:url';
import {createMeter, runTrial, sourceAt} from '../../benchmarks/turret-performance.mjs';
import {createPerformanceFixture} from './turret-performance-fixtures.mjs';

// 通常の計測器でCSV・展開したZIPを正解表と照合し、同じ入力で各工程の処理量を採る。
export function measureGradeDownload(ref = 'WORKTREE', reuse = false) {
  const fixture = createPerformanceFixture('normal', {source: sourceAt(ref)});
  const {env} = fixture, {c} = env, requests = [];
  const download = c.gradeDownload, preview = c.gradePreview, saved = new Map();
  if (reuse) {
    // RPCをまたぐ信頼済み保管場所があると仮定し、再利用で省ける処理の上限を測る。
    c.gradePreview = (...args) => {
      const result = preview(...args);
      if (!result.issues.length) saved.set(result.revision, {classes: result.classes, issues: []});
      return result;
    };
  }
  c.gradeDownload = (profile, revision) => {
    const file = download(profile, revision);
    requests.push({profile, revision, file});
    return file;
  };
  runTrial({createFixture: () => fixture, operation: 'grade-download', scenario: 'normal'});
  c.gradeDownload = download;
  c.gradePreview = preview;

  const meter = createMeter(env, new Set(env.source.sheets.values()));
  let work, ms, currentRevision, generationStart;
  const read = c.gradeReadData_, digest = c.gradeDigest_, build = c.gradeBuild_, csv = c.gradeCsv_;
  c.gradeReadData_ = (...args) => {
    const start = performance.now();
    const data = read(...args);
    ms.readAndFingerprint += performance.now() - start;
    work.responsesRead += data.responses.length;
    return data;
  };
  c.gradeDigest_ = value => {
    if (!Array.isArray(value) || !Array.isArray(value[1]?.responses)) return digest(value);
    const start = performance.now();
    currentRevision = digest(value);
    ms.revision += performance.now() - start;
    work.revisionChecks++;
    return currentRevision;
  };
  c.gradeBuild_ = (data, profile) => {
    if (reuse && saved.has(currentRevision)) {
      work.reused++;
      return saved.get(currentRevision);
    }
    const start = performance.now();
    const result = build(data, profile);
    ms.aggregation += performance.now() - start;
    work.aggregations++;
    work.responsesAggregated += data.responses.length;
    return result;
  };
  c.gradeCsv_ = rows => {
    generationStart ??= performance.now();
    const text = csv(rows);
    work.csvFiles++;
    work.csvBytes += Buffer.byteLength(text);
    return text;
  };
  const results = {};
  for (const stale of [false, true]) {
    if (stale) env.answer.rows[1][6] += '変更';
    for (const {profile, revision, file} of requests) {
      currentRevision = generationStart = undefined;
      work = {responsesRead: 0, revisionChecks: 0, aggregations: 0, responsesAggregated: 0, reused: 0, csvFiles: 0, csvBytes: 0};
      ms = {readAndFingerprint: 0, revision: 0, aggregation: 0, generation: 0};
      const {metrics} = meter.measure(() => {
        if (stale) assert.throws(() => download(profile, revision), /プレビュー後/);
        else {
          const actual = download(profile, revision);
          ms.generation = performance.now() - generationStart;
          assert.deepEqual(actual, file);
        }
      });
      results[(stale ? 'stale-' : 'fresh-') + file.filename.split('.').at(-1)] = {
        ...work, nodeMs: ms, fileBytes: stale ? 0 : Buffer.from(file.base64, 'base64').length,
        answer: metrics.sheets.answer, management: metrics.sheets.management, bookOpens: metrics.bookOpens
      };
    }
  }
  return results;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href && !process.env.NODE_TEST_CONTEXT) {
  console.log(JSON.stringify(measureGradeDownload(process.argv[2], process.argv.includes('--reuse')), null, 2));
}
