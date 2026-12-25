/** 管理画面の入口、進捗、明示操作、設定プロファイル。外部送信は操作allowlist経由のみ。 */
const ADMIN_SHEETS = [
  { key: 'classes', label: 'クラス一覧' }, { key: 'students', label: '生徒一覧' },
  { key: 'mapping', label: '対応表' },
  { key: 'evaluation', label: '評価データ' }, { key: 'send', label: '送信シート' }, { key: 'errors', label: 'エラー' }
];
const PROFILE_CONFIG_KEYS = ['emailHeader', 'studentNameHeader', 'formStatusHeader', 'scoreSourceHeader',
  'replyBodyHeader', 'formSheetNamePrefix', 'fields', 'messageTemplate', 'gradeScale'];

const MANAGED_FORM_SHEET_ = 'システム管理';
const TEMPLATE_FORM_URL_KEY_ = 'TURRET_TEMPLATE_FORM_URL';

/** 成績出力。元回答・返却判断から独立した出力用の設定を扱う。 */
function gradeDefault_(language='ja') {
  return {base:{classIds:[],start:'',end:'',dateHeader:text_(language,'sheet.dateQuestion'),valueHeader:'',leading:['roster:number','roster:name'],sort:'name',mapping:{}},calendar:[],rules:{dates:[],answers:[],duplicates:[],fields:[],lessons:[]}};
}
function gradeDate_(value) { return scoringLessonDate_(value, 'Asia/Tokyo'); }
function gradeKey_(parts) { return JSON.stringify(parts); }
/** RPCがオブジェクトのキー順を変えても同じ内容として照合する。 */
function gradeDigest_(value) {
  function canonical(x){if(Object.prototype.toString.call(x)==='[object Date]')return isFinite(x.getTime())?x.toISOString():'Invalid Date';if(Array.isArray(x))return x.map(canonical);if(x && typeof x==='object'){const out=Object.create(null);Object.keys(x).sort().forEach(function(k){out[k]=canonical(x[k]);});return out;}return x;}
  return scoringDigest_(canonical(value));
}
function gradeText_(value) { return value == null ? '' : String(value); }
function gradeInPeriod_(date, base) { return !date || ((!base.start || date>=base.start) && (!base.end || date<=base.end)); }

/** 学校出力の個別予定を読む。解釈できない繰り返しは黙って欠落させない。 */
function gradeParseIcs_(text) {
  if(typeof text!=='string' || text.length>2000000)throw new Error('ICSは2MB以内で指定してください。');
  const lines=text.replace(/^\uFEFF/,'').replace(/\r\n/g,'\n').replace(/\r/g,'\n').replace(/\n[ \t]/g,'').split('\n'),events=[];
  if(!lines.includes('BEGIN:VCALENDAR') || !lines.includes('END:VCALENDAR'))throw new Error('iCalendar形式ではありません。');
  let event=null,nested=0;
  lines.forEach(function(line){
    if(line==='BEGIN:VEVENT'){if(event)throw new Error('ICSの予定が不正です。');event={};return;}
    if(line==='END:VEVENT'){
      if(!event)throw new Error('ICSの予定が不正です。');
      if(event.STATUS!=='CANCELLED'){
        if(!event.SUMMARY || !event.DTSTART)throw recoveryError_('ICS_EVENT', '授業名または開始日時のない予定です。');
        const m=event.DTSTART.match(/^(\d{4})(\d{2})(\d{2})(?:T(\d{2})(\d{2})(\d{2})(Z)?)?$/);
        if(!m || !gradeDate_(m[1]+'-'+m[2]+'-'+m[3]) || (m[4] && (+m[4]>23 || +m[5]>59 || +m[6]>59)))throw recoveryError_('ICS_EVENT', 'ICSの日時が不正です。');
        let date=m[1]+'-'+m[2]+'-'+m[3],time=m[4]?m[4]+':'+m[5]:'';
        if(m[7]){const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3],+m[4]+9,+m[5],+m[6]));date=d.toISOString().slice(0,10);time=d.toISOString().slice(11,16);}
        events.push({id:event.UID || gradeKey_([event.SUMMARY,date,time]),title:event.SUMMARY.replace(/\\[nN]/g,'\n').replace(/\\([,;\\])/g,'$1'),date:date,time:time});
      }
      event=null;return;
    }
    if(!event)return;
    if(line.startsWith('BEGIN:')){nested++;return;}
    if(line.startsWith('END:')&&nested){nested--;return;}
    if(nested)return;
    const at=line.indexOf(':');if(at<0)return;
    const left=line.slice(0,at),key=left.split(';')[0],value=line.slice(at+1);
    if(['RRULE','RDATE','EXDATE','RECURRENCE-ID'].includes(key))throw new Error('繰り返し予定には未対応です。各授業を個別予定として書き出してください。');
    if(key==='DTSTART' && /TZID=/.test(left) && !/TZID="?(Asia\/Tokyo|Japan)"?(;|$)/.test(left))throw recoveryError_('ICS_ZONE', 'ICSのタイムゾーンに対応していません。日本時間またはUTCで書き出してください。');
    event[key]=value;
  });
  if(event)throw new Error('ICSの予定が閉じられていません。');
  const ids=new Map();events.forEach(function(e){if(ids.has(e.id) && JSON.stringify(ids.get(e.id))!==JSON.stringify(e))throw recoveryError_('ICS_ID', 'ICSに同じIDの異なる予定があります。');ids.set(e.id,e);});
  return Array.from(ids.values()).sort(function(a,b){return (a.date+a.time).localeCompare(b.date+b.time);});
}
function gradeParseIcs(text) { assertWebOperator_(); return gradeParseIcs_(text); }

/** 集計は純粋関数にして、全員出力と未解決データの非欠落を検証する。 */
function gradeIssueCopy_(language,key,args={},prefix=''){
  return {message:prefix+text_(language,key,args),messageKey:key,messageArgs:args,messagePrefix:prefix};
}
function gradeBuild_(data, profile, splitGroups) {
  const language=data.language||'ja',unknownDate='日付不明';
  const base=profile.base,rules=profile.rules,issues=(data.issues || []).slice(),output=[];
  const excluded=new Set((data.excludedStudents||[]).map(function(s){return makeStudentLookupKey_(s.courseId,s.email);}));
  const scoringAdoptions=new Map((data.scoringAdoptions||[]).map(function(a){return [gradeKey_([a.courseId,a.email,a.date]),a];}));
  const responsesByCourse=new Map(),answerRules=new Map(),dateRules=new Map(),duplicateRules=new Map(),fieldRules=new Map();
  data.responses.forEach(function(r){const list=responsesByCourse.get(r.courseId)||[];list.push(r);responsesByCourse.set(r.courseId,list);});
  rules.answers.forEach(function(r){answerRules.set(r.id,r);});
  rules.dates.forEach(function(r){
    // 旧設定で日付不明を特定の日に一括補正していても、回答ごとに再確認する。
    if(r.from || !r.to)dateRules.set(gradeKey_([r.courseId,r.from]),r);
  });
  rules.duplicates.forEach(function(r){duplicateRules.set(r.key,r);});
  rules.fields.forEach(function(r){fieldRules.set(r.key,r);});
  const selected=data.classes.filter(function(c){return !base.classIds.length || base.classIds.includes(c.id);});
  base.classIds.forEach(function(id){if(!data.classes.some(function(c){return c.id===id;}))issues.push({type:'class',...gradeIssueCopy_(language,'setting.grades.classMissing',{id})});});
  selected.forEach(function(course){
    const calendar=course.students.length ? profile.calendar.filter(function(e){return base.mapping[course.id] && e.title===base.mapping[course.id];}) : [];
    if(course.students.length && base.mapping[course.id] && !calendar.length)issues.push({type:'calendar',courseId:course.id,...gradeIssueCopy_(language,'setting.grades.calendar')});
    const days=new Map(),groups=new Map(),byEmail=new Map(),dateIssues=new Map(),calendarByDate=new Map(),lessonsByDate=new Map();
    course.students.forEach(function(s){if(byEmail.has(s.email))issues.push({type:'roster',courseId:course.id,...gradeIssueCopy_(language,'setting.grades.duplicateEmail',{email:s.email})});byEmail.set(s.email,s);});
    calendar.forEach(function(e){if(!gradeInPeriod_(e.date,base))return;const list=calendarByDate.get(e.date)||[];list.push([e.title,e.date,e.time]);calendarByDate.set(e.date,list);});
    calendarByDate.forEach(function(events,date){events.sort();days.set(date,{date:date,extra:false,slots:events.length});});
    (rules.lessons||[]).filter(function(x){return x.courseId===course.id && gradeInPeriod_(x.date,base);}).forEach(function(x){lessonsByDate.set(x.date,x);days.set(x.date,{date:x.date,extra:false,slots:x.count});});
    const responses=responsesByCourse.get(course.id)||[],responsesByEmail=new Map(),responsesById=new Map();
    responses.forEach(function(original){
      responsesById.set(original.id,original);
      if(excluded.has(makeStudentLookupKey_(course.id,original.email)))return;
      const r=Object.assign({},original),saved=answerRules.get(r.id);
      const own=saved && saved.fingerprint===r.fingerprint ? saved : null,stale=saved && !own ? saved : null;
      if(stale && r.date && stale.to && !gradeInPeriod_(r.date,base) && !gradeInPeriod_(stale.to,base))return;
      if(stale){issues.push({type:'date',stale:true,key:r.id,courseId:course.id,date:stale.to,...gradeIssueCopy_(language,'setting.grades.stale'),responses:[original]});return;}
      const rule=own || dateRules.get(gradeKey_([course.id,r.date]));
      r.date=rule ? rule.to : r.date;r.extra=!!(rule && rule.mode==='extra');
      if(!gradeInPeriod_(r.date,base))return;
      if(!byEmail.has(r.email)){issues.push({type:'roster',courseId:course.id,...gradeIssueCopy_(language,'setting.grades.absent',{email:r.email}),response:r});return;}
      const future=r.submittedDate && r.date>r.submittedDate;
      // クラス共通の補正で、別の生徒の提出日より後の日付まで承認しない。
      if((future && !own) || (!rule && (!r.date || (base.mapping[course.id] && !calendarByDate.has(r.date) && !lessonsByDate.has(r.date))))){
        const reason=!r.date?'blank':future?'future':'off';
        const key=reason==='off'?gradeKey_([course.id,original.date]):gradeKey_([course.id,reason,original.id]);let issue=dateIssues.get(key);
        if(!issue){
          const message={blank:'setting.grades.unknown',future:'setting.grades.future',off:'setting.grades.extra'};
          issue={type:'date',reason,key,courseId:course.id,date:r.date,...gradeIssueCopy_(language,message[reason]),responses:[]};dateIssues.set(key,issue);
        }
        issue.responses.push(original);
        return;
      }
      const date=r.date || unknownDate,bucket=date+(r.extra?'|extra':''),day=days.get(bucket)||{date:date,extra:r.extra,slots:1};
      days.set(bucket,day);r.date=date;r.bucket=bucket;
      const key=gradeKey_([course.id,r.email,date,r.extra]),group=groups.get(key)||[];group.push(r);groups.set(key,group);
    });
    Array.from(dateIssues.values()).sort(function(a,b){return a.date.localeCompare(b.date);}).forEach(function(issue){issues.push(issue);});
    const cells=new Map(),checked=new Map(),splitDays=new Set();
    function groupFingerprint(rows,date){
      const lesson=lessonsByDate.get(date);
      return gradeDigest_([rows.map(function(r){return [r.id,r.fingerprint];}).sort(),calendarByDate.get(date)||[],lesson?[lesson]:[]]);
    }
    function wasAdoptedUnchanged(previous,first){
      if(previous.assignments[first.id]!==1)return false;
      // 日付補正で別の組へ移った回答も含め、元の採用判断の内容が変わっていないことを確認する。
      const former=Object.keys(previous.assignments).map(function(id){return responsesById.get(id);});
      return former.every(Boolean) && previous.fingerprint===groupFingerprint(former,first.date);
    }
    // 有効な割り当てで共通の授業回数を先に確定する。手動で指定した回数は上限にする。
    groups.forEach(function(rows,key){
      const previous=duplicateRules.get(key);
      if(!previous)return;
      const first=rows[0],day=days.get(first.bucket),lesson=!first.extra && lessonsByDate.get(first.date);
      const fingerprint=groupFingerprint(rows,first.date),used=new Set();
      const valid=previous.fingerprint===fingerprint && rows.every(function(r){
        const slot=previous.assignments[r.id];
        if(!Number.isInteger(slot) || slot<0 || slot>(lesson ? lesson.count : 20) || (slot && used.has(slot)))return false;
        if(slot)used.add(slot);
        return true;
      }) && used.size>0;
      checked.set(key,{fingerprint:fingerprint,assignments:valid ? previous.assignments : null});
      if(valid)day.slots=Math.max(day.slots,Math.max.apply(null,Array.from(used)));
    });
    groups.forEach(function(rows,key){
      const first=rows[0],day=days.get(first.bucket),previous=duplicateRules.get(key),decision=checked.get(key);
      const canUseFirst=rows.length===1 && day.slots===1 && (!previous || wasAdoptedUnchanged(previous,first));
      // 採点時と同じ回答組で、授業回を選ぶ必要がない場合だけ採否を引き継ぐ。
      const inherited=!previous && rows.length>1 && day.slots===1 && !first.extra && scoringAdoptions.get(gradeKey_([course.id,first.email,first.date]));
      const canInherit=inherited && inherited.ids.length===rows.length && rows.every(function(r){return inherited.ids.includes(r.id);});
      const assignments=decision && decision.assignments || (canUseFirst ? {[first.id]:1} : canInherit ? {[inherited.adoptedId]:1} : null);
      if(!assignments){
        const lesson=!first.extra && lessonsByDate.get(first.date);
        const type=rows.length>1 ? 'duplicate' : day.slots>1 ? 'assignment' : 'adoption';
        if(splitGroups && !first.extra && (rows.length>1 || day.slots>1))splitDays.add(first.date);
        const message=type==='duplicate'?'setting.grades.duplicate':type==='assignment'?'setting.grades.multiple':'setting.grades.adoption';
        issues.push({type:type,key:key,fingerprint:decision ? decision.fingerprint : groupFingerprint(rows,first.date),courseId:course.id,date:first.date,email:first.email,...gradeIssueCopy_(language,message),responses:rows,slots:day.slots,maxSlot:lesson ? lesson.count : Math.min(20,Math.max(day.slots,rows.length))});
        return;
      }
      rows.forEach(function(r){
        const slot=assignments[r.id];
        if(!(slot>0))return;
        const list=responsesByEmail.get(r.email)||[];
        list.push(r);responsesByEmail.set(r.email,list);
        if(r.savePending){
          issues.push({type:'savePending',courseId:course.id,response:r,message:r.source+' • '+text_(language,'setting.grades.saveTitle')+' — '+text_(language,'setting.partialSave')});
          return;
        }
        cells.set(gradeKey_([r.email,r.bucket,slot]),gradeText_(r.fields[base.valueHeader]));
      });
    });
    // 同じ授業日に回答が1件だけの生徒も、クラス全員の授業回を決めるときに必要になる。
    if(splitDays.size)groups.forEach(function(rows,key){
      const first=rows[0];
      if(first.extra||!splitDays.has(first.date))return;
      const saved=checked.get(key);
      splitGroups.push({courseId:course.id,date:first.date,key,fingerprint:saved?saved.fingerprint:groupFingerprint(rows,first.date),
        assignments:saved&&saved.assignments||{},ids:rows.map(r=>r.id)});
    });
    const columns=Array.from(days.values()).sort((a,b)=>Number(a.extra)-Number(b.extra)||a.date.localeCompare(b.date))
      .flatMap(d=>Array.from({length:d.slots},(_,i)=>{
        const slot=i+1,label=(d.date===unknownDate?text_(language,'setting.grades.noDate'):d.date.replace(/-/g,'/'))+
          (d.slots>1?text_(language,'sheet.gradeSlot',{slot}):'')+(d.extra?text_(language,'sheet.gradeExtra'):'');
        return {date:d.date,bucket:d.date+(d.extra?'|extra':''),slot,label};
      }));
    let students=course.students.slice();
    if(base.sort==='name')students.sort(function(a,b){return a.name.localeCompare(b.name,'ja',{numeric:true})||a.email.localeCompare(b.email);});
    if(base.sort==='number')students.sort(function(a,b){return Number(!a.number)-Number(!b.number)||a.number.localeCompare(b.number,'ja',{numeric:true})||a.name.localeCompare(b.name,'ja');});
    const labels={'roster:name':text_(language,'sheet.name'),'roster:number':text_(language,'sheet.gradeNumber'),
      'roster:email':text_(language,'sheet.email'),'roster:no':text_(language,'setting.grades.no')};
    const rows=[base.leading.map(function(h){return labels[h] || h.slice(6);}).concat(columns.map(function(c){return c.label;}))];
    students.forEach(function(s){
      const leading=base.leading.map(function(h){if(h.startsWith('roster:'))return gradeText_(s[h.slice(7)]);
        const header=h.slice(6),values=Array.from(new Set((responsesByEmail.get(s.email)||[]).map(function(r){return gradeText_(r.fields[header]);}).filter(Boolean)));
        if(values.length<=1)return values[0] || '';
        const key=gradeKey_([course.id,s.email,header]),fingerprint=gradeDigest_(values.slice().sort()),decision=fieldRules.get(key);
        if(decision && decision.fingerprint===fingerprint && values.includes(decision.value))return decision.value;
        issues.push({type:'field',key:key,fingerprint:fingerprint,courseId:course.id,email:s.email,values:values,...gradeIssueCopy_(language,'setting.grades.field',{header})});return '';
      });
      rows.push(leading.concat(columns.map(function(col){return cells.get(gradeKey_([s.email,col.bucket,col.slot])) || '';})));
    });
    if(students.length)output.push({id:course.id,name:course.name,rows:rows});
  });
  if(!output.length)issues.push({type:'class',...gradeIssueCopy_(language,'setting.grades.empty')});
  return {classes:output,issues:issues};
}
function gradeCsv_(rows) {
  return '\uFEFF'+rows.map(function(row){return row.map(function(value){
    let s=gradeText_(value);
    // 回答由来の文字列を表計算の式として実行させない。数値の負数は保持する。
    if(/^[\s]*[=+@]/.test(s) || (/^[\s]*-/.test(s) && !/^\s*-\d+(\.\d+)?\s*$/.test(s)))s="'"+s;
    return /[",\r\n]/.test(s)?'"'+s.replace(/"/g,'""')+'"':s;
  }).join(',');}).join('\r\n')+'\r\n';
}

function gradeValidate_(input) {
  profileKeys_(input,['base','calendar','rules'],'成績出力の形式');
  const p=JSON.parse(JSON.stringify(input)),b=p.base,r=p.rules;
  profileKeys_(b,['classIds','start','end','dateHeader','valueHeader','leading','sort','mapping'],'成績出力設定');
  if(!Array.isArray(b.classIds)||b.classIds.some(function(x){return typeof x!=='string';}) || !['name','number','roster'].includes(b.sort))throw recoveryError_('GRADE_CLASS', '対象クラス・並び順が不正です。');
  ['start','end','dateHeader','valueHeader'].forEach(function(k){if(typeof b[k]!=='string')throw recoveryError_('GRADE_DATES', '列または日付の形式が不正です。');});
  if((b.start && gradeDate_(b.start)!==b.start)||(b.end && gradeDate_(b.end)!==b.end)||(b.start && b.end && b.start>b.end))throw recoveryError_('GRADE_DATES', '期間の日付が不正です。');
  if(!Array.isArray(b.leading)||!b.leading.length || b.leading.length>30 || b.leading.some(function(x){return typeof x!=='string'||(!['roster:name','roster:number','roster:email','roster:no'].includes(x)&&!/^field:.+/.test(x));}))throw recoveryError_('GRADE_CLASS', '先頭列が不正です。');
  requireProfileObject_(b.mapping,'クラスの対応');
  Object.keys(b.mapping).forEach(function(k){if(['__proto__','constructor','prototype'].includes(k)||typeof b.mapping[k]!=='string')throw recoveryError_('GRADE_ADJUST', '対応関係の形式が不正です。');});
  if(!Array.isArray(p.calendar)||p.calendar.length>20000)throw recoveryError_('GRADE_DATES', '授業日一覧が不正です。');
  p.calendar.forEach(function(e){profileKeys_(e,['id','title','date','time'],'授業日');if(typeof e.id!=='string'||!e.id||typeof e.title!=='string'||!e.title||gradeDate_(e.date)!==e.date||typeof e.time!=='string'||(e.time&&!/^(?:[01]\d|2[0-3]):[0-5]\d$/.test(e.time)))throw recoveryError_('GRADE_DATES', '授業日の形式が不正です。');});
  profileKeys_(r,['dates','answers','duplicates','fields','lessons'],'補正ルール');
  if(r.lessons===undefined)r.lessons=[];
  if(!Array.isArray(r.lessons))throw recoveryError_('GRADE_DATES', '授業回数が不正です。');
  r.lessons.forEach(function(x){profileKeys_(x,['courseId','date','count'],'授業回数');if(typeof x.courseId!=='string'||!x.courseId||gradeDate_(x.date)!==x.date||!Number.isInteger(x.count)||x.count<1||x.count>20)throw recoveryError_('GRADE_DATES', '授業回数・日付が不正です。');});
  ['dates','answers','duplicates','fields'].forEach(function(k){if(!Array.isArray(r[k])||r[k].length>20000)throw recoveryError_('GRADE_ADJUST', '補正ルールが不正です。');});
  r.answers.forEach(function(x){if(typeof x.id!=='string'||!x.id||typeof x.fingerprint!=='string'||!x.fingerprint)throw recoveryError_('GRADE_ADJUST', '個別回答の識別情報が不正です。');});
  r.dates.forEach(function(x){if(typeof x.courseId!=='string'||!x.courseId||typeof x.from!=='string'||x.id!==undefined)throw recoveryError_('GRADE_ADJUST', 'クラス日付補正の形式が不正です。');});
  r.dates.concat(r.answers).forEach(function(x){
    profileKeys_(x,['courseId','from','to','mode','id','fingerprint'],'日付補正');
    if(!['planned','extra'].includes(x.mode)||typeof x.to!=='string'||(x.to && gradeDate_(x.to)!==x.to)||(!x.to&&x.mode!=='extra'))throw recoveryError_('GRADE_ADJUST', '補正先の日付が不正です。');
    if(x.id!==undefined){if(typeof x.id!=='string'||typeof x.fingerprint!=='string')throw recoveryError_('GRADE_ADJUST', '回答の形式が不正です。');}
    else if(typeof x.courseId!=='string'||typeof x.from!=='string')throw recoveryError_('GRADE_ADJUST', '補正元が不正です。');
  });
  r.duplicates.forEach(function(x){profileKeys_(x,['key','fingerprint','assignments'],'重複判断');if(typeof x.key!=='string'||typeof x.fingerprint!=='string')throw recoveryError_('GRADE_DUP', '重複判断が不正です。');requireProfileObject_(x.assignments,'授業割り当て');Object.keys(x.assignments).forEach(function(k){const n=x.assignments[k];if(['__proto__','constructor','prototype'].includes(k)||!Number.isInteger(n)||n<0||n>20)throw recoveryError_('GRADE_ADJUST', '授業割り当てが不正です。');});});
  r.fields.forEach(function(x){profileKeys_(x,['key','fingerprint','value'],'先頭列の判断');if(['key','fingerprint','value'].some(function(k){return typeof x[k]!=='string';}))throw recoveryError_('GRADE_CLASS', '先頭列の判断が不正です。');});
  ['dates','answers','duplicates','fields','lessons'].forEach(function(k){const ids=new Set();r[k].forEach(function(x){const id=k==='lessons'?gradeKey_([x.courseId,x.date]):k==='dates'?gradeKey_([x.courseId,x.from]):k==='answers'?x.id:x.key;if(ids.has(id))throw recoveryError_('GRADE_CONFLICT', '補正ルールの対象が重複しています。');ids.add(id);});});
  if(JSON.stringify(p).length>1500000)throw recoveryError_('GRADE_SPLIT', '成績出力設定が大きすぎます。期間別のプリセットに分けてください。');
  return p;
}

/** 二つの保存領域を交互に使い、読戻し後に参照を切り替える。途中失敗は旧版を保持する。 */
function gradeReadStore_(records=getManagedRecords_(),operationId) {
  const gradeRecords=new Map();
  records.forEach(function(r){if(String(r.id).startsWith('grade:'))gradeRecords.set(r.id,r);});
  const head=gradeRecords.get('grade:head');
  if(!head)return {revision:'',value:{draft:gradeDefault_(sheetMenuLanguage_()),presets:[]}};
  if(head.kind!=='grade-head')throw recoveryError_('GRADE_RESTORE');
  assertManagedOwner_(head,operationId);
  let text='';for(let i=0;i<head.count;i++){
    const part=gradeRecords.get('grade:part:'+head.bank+':'+i);
    if(!part || part.kind!=='grade-part' || part.generation!==head.generation)throw recoveryError_('GRADE_RESTORE');text+=part.text;
  }
  if(gradeDigest_(text)!==head.digest)throw recoveryError_('GRADE_RESTORE');
  try { return {revision:head.generation,bank:head.bank,value:JSON.parse(text)}; }
  catch (error) { throw recoveryError_('GRADE_RESTORE'); }
}
function gradeWriteStore_(value, expected, operation=getAppSpreadsheet_(), records=getManagedRecords_(operation)) {
  // 同じロック内で読み取った管理記録を保存に使い、書き込み後はシートから照合する。
  const operationId=operation.getId(),scriptId=ScriptApp.getScriptId(),previous=gradeReadStore_(records,operationId);
  if(previous.revision!==expected)throw recoveryError_('GRADE_STALE', '成績出力設定が別の画面で変更されました。再読み込みしてください。');
  const text=JSON.stringify(value);if(text.length>4000000)throw recoveryError_('GRADE_SPACE', '保存量が上限を超えました。不要なプリセットをJSONに退避して削除してください。');
  const bank=previous.bank==='a'?'b':'a',generation=Utilities.getUuid(),parts=[];
  for(let i=0;i<text.length;i+=24000)parts.push(text.slice(i,i+24000));
  const sheet=managedSheet_(true,operation),positions=new Map();
  records.forEach(function(r,i){if(String(r.id).startsWith('grade:'))positions.set(r.id,i);});
  let length=records.length;
  const rowFor=function(data) {
    const record=Object.assign({schema:1,ownerSpreadsheetId:operationId,ownerScriptId:scriptId,
      revision:generation,updatedAt:new Date().toISOString()},data);
    const index=positions.has(record.id)?positions.get(record.id):length++;
    if(records[index])assertManagedOwner_(records[index],operationId,scriptId);
    return {index:index,values:[record.kind,record.id,JSON.stringify(record)]};
  };
  // 手動の行移動はスクリプトロックでは防げない。触れる範囲だけを直前・直後に照合する。
  const write=function(rows) {
    const blocks=managedRowBlocks_(rows);
    blocks.forEach(function(block){
      const existing=Math.max(0,Math.min(block.values.length,records.length-block.index));
      if(existing>0){
        const current=sheet.getRange(block.index+2,1,existing,3).getDisplayValues();
        current.forEach(function(row,i){
          const old=records[block.index+i];
          if(row[0]!==old.kind || row[1]!==old.id || row[2]!==JSON.stringify(old))
            throw recoveryError_('GRADE_STALE', '管理記録が移動または変更されました。再読み込みしてください。');
        });
      }
      if(existing<block.values.length && sheet.getLastRow()!==block.index+existing+1)
        throw recoveryError_('GRADE_STALE', '管理記録の行数が変更されました。再読み込みしてください。');
      block.expected=JSON.stringify(block.values);
      sheet.getRange(block.index+2,1,block.values.length,3).setValues(block.values);
    });
    SpreadsheetApp.flush();
    blocks.forEach(function(block){
      const saved=sheet.getRange(block.index+2,1,block.values.length,3).getDisplayValues();
      if(JSON.stringify(saved)!==block.expected)throw recoveryError_('GRADE_VERIFY', '成績出力設定の保存を確認できません。再読み込みしてください。');
    });
  };
  const rows=parts.map(function(part,i){
    return rowFor({kind:'grade-part',id:'grade:part:'+bank+':'+i,generation:generation,text:part});
  });
  write(rows);
  const head=rowFor({kind:'grade-head',id:'grade:head',bank:bank,generation:generation,count:parts.length,digest:gradeDigest_(text)});
  write([head]);
  return {revision:generation,bank:bank,value:value};
}

function managedRowBlocks_(rows) {
  const blocks=[];
  rows.sort(function(a,b){return a.index-b.index;}).forEach(function(row){
    const last=blocks[blocks.length-1];
    if(last && last.index+last.values.length===row.index)last.values.push(row.values);
    else blocks.push({index:row.index,values:[row.values]});
  });
  return blocks;
}

function gradeResponseFingerprint_(id,row,names,statusHeader) {
  return gradeDigest_([id,row.filter(function(_,i){return !isManagementHeader_(names[i]) && names[i]!==statusHeader;})]);
}

function gradeResponseFields_(names,display) {
  const fields={};
  names.forEach(function(name,col){if(!isManagementHeader_(name) && !['__proto__','constructor','prototype'].includes(name))fields[name]=display[col];});
  return fields;
}

function gradeReadData_(base, strict, focusCourse, sheets, read=scoringReadContext_(), displayLanguage) {
  const language=displayLanguage?effectiveLanguage_(displayLanguage):sheetMenuLanguage_();
  const classes=new Map(),issues=[],headers=new Set(),responses=[],excludedStudents=[],roster=read.operation.getSheetByName(read.schema.names.students);
  const bookDates=new Map();
  let legacySaves;
  if(strict){
    try{legacySaves=scoringReadRecords_('_scoring_saves',read.operation).records;}
    catch(error){legacySaves=new Map();} // 対応を確定できない旧記録からは判定しない。
  }
  const studentValues=roster && roster.getLastRow()>1 ? roster.getDataRange().getDisplayValues() : [];
  if(studentValues.length){const h=sheetHeaderMap_('students',studentValues[0]);
    ['Email address','Name','Course ID'].forEach(function(k){if(h[k]==null)throw recoveryError_('ROSTER_HEADERS', '生徒一覧に必要な列がありません: '+k);});
    readStudentRosterRecords_(roster,studentValues).forEach(function(s){const c=classes.get(s.courseId)||{id:s.courseId,name:s.className||s.courseId,students:[]};if(s.excluded)excludedStudents.push({courseId:s.courseId,email:s.email});else c.students.push({email:s.email,name:s.name,number:s.number,no:s.no});classes.set(s.courseId,c);});
  }
  const mappings=read.mappings||(read.mappings=readMappingEntries_(true,read.operation,null,read.schema));
  getScoringTargets_(null,read).forEach(function(target){
    const mapping=mappings.get(makeMappingLookupKey_(target.spreadsheetId,target.sheetName)),courseId=gradeText_(mapping && mapping.courseId || target.courseId);
    if(focusCourse && courseId!==focusCourse)return;
    if(!strict){
      const sheet=scoringBook_(read,target.spreadsheetId).getSheetByName(target.sheetName),width=sheet && sheet.getLastColumn();
      if(width){
        const names=sheet.getRange(1,1,1,width).getValues()[0].map(String).filter(name=>name && !isManagementHeader_(name));
        names.forEach(name=>headers.add(name));
        // クラスを切り替えたときも、回答本体を読まずに列候補を更新できるようにする。
        const course=classes.get(courseId);
        if(course){
          course.headers=Array.from(new Set((course.headers||[]).concat(names)));
          if(!course.sheets)course.sheets=[];
          course.sheets.push({name:target.sheetName,count:Math.max(0,sheet.getLastRow()-1)});
        }
      }
      return;
    }
    if(base.classIds.length && courseId && !base.classIds.includes(courseId))return;
    const snapshot=scoringSnapshot_(read,target),values=snapshot.values;
    const entry={sheet:snapshot.sheet,target,courseId,column:0};
    if(sheets)sheets.push(entry);
    if(!values.length)return;
    const names=values[0].map(String),h=createHeaderMap_(names),managementColumn=managementIndex_(names);
    names.forEach(function(n){if(!isManagementHeader_(n))headers.add(n);});
    if(!courseId){issues.push({type:'mapping',...gradeIssueCopy_(language,'setting.grades.mapping',{},target.label)});return;}
    if(!classes.has(courseId)){issues.push({type:'roster',...gradeIssueCopy_(language,'setting.grades.roster',{},target.label)});return;}
    // 全員除外の回答タブはメールだけで判定し、不要な過去の評価列・日付列で出力を止めない。
    if(!classes.get(courseId).students.length && names.filter(function(n){return n===read.app.emailHeader;}).length===1 &&
      values.slice(1).filter(function(row){return row.some(function(v){return v!=='' && v!=null;});}).every(function(row){return excludedStudents.some(function(s){return s.courseId===courseId && s.email===gradeText_(row[h[read.app.emailHeader]]).trim().toLowerCase();});}))return;
    const required=[read.app.emailHeader,base.dateHeader,base.valueHeader].concat(base.leading.filter(function(k){return k.startsWith('field:');}).map(function(k){return k.slice(6);}));
    if(required.some(function(k){return !k || names.filter(function(n){return n===k;}).length!==1;})){issues.push({type:'columns',courseId:courseId,...gradeIssueCopy_(language,'setting.grades.columns',{},target.label)});return;}
    entry.column=h[base.dateHeader]+1;
    const submittedColumn=h['タイムスタンプ']??h.Timestamp;
    // 実行中だけ、同じブックのタイムゾーンと日付セルの変換結果を共有する。
    if(!bookDates.has(target.spreadsheetId))bookDates.set(target.spreadsheetId,{timezone:scoringBook_(read,target.spreadsheetId).getSpreadsheetTimeZone(),dates:new Map()});
    const {timezone,dates}=bookDates.get(target.spreadsheetId);
    snapshot.timezone=timezone;
    const display=snapshot.sheet.getRange(1,1,snapshot.lastRow,snapshot.lastCol).getDisplayValues();
    values.slice(1).forEach(function(row,index){if(row.every(function(v){return v==='' || v==null;}))return;
      const fields=gradeResponseFields_(names,display[index+1]);
      const dateValue=row[h[base.dateHeader]],timestamp=Object.prototype.toString.call(dateValue)==='[object Date]'?dateValue.getTime():null;
      if(timestamp!==null && !dates.has(timestamp))dates.set(timestamp,scoringLessonDate_(dateValue,timezone));
      const date=timestamp===null?scoringLessonDate_(dateValue,timezone):dates.get(timestamp);
      const email=gradeText_(row[h[read.app.emailHeader]]).trim().toLowerCase(),id=scoringResponseKey_(target,index+2);
      const submitted=display[index+1][submittedColumn]||'';
      const submittedDate=submitted?scoringSubmissionTiming_(date,row[submittedColumn],timezone).submittedAt.slice(0,10):'';
      const management=scoringReadGradeManagement_(row[managementColumn]);
      const save=management&&(management.save||legacySaves.get(id)?.data);
      const savePending=save?.state==='pending';
      responses.push({id,courseId,email,date,savePending,rawDate:display[index+1][h[base.dateHeader]],submitted,submittedDate,sheetLabel:target.sheetName,sourceRow:index+2,source:target.sheetName+' '+text_(language,'setting.grades.source',{row:index+2}),fields,fingerprint:gradeResponseFingerprint_(id,row,names,read.app.formStatusHeader)});
    });
  });
  const data={language,classes:Array.from(classes.values()),headers:Array.from(headers).sort(),responses:responses,issues:issues,excludedStudents:excludedStudents};
  if(strict && responses.length){
    const adoptions=scoringGradeAdoptions_(read,{mappings:mappings,studentValues:studentValues,responses:responses});
    if(adoptions.length)data.scoringAdoptions=adoptions;
  }
  return data;
}
function gradeGetConsole() {
  assertWebOperator_();
  return withAppLock_(function(){
    const store=gradeReadStore_(),base=store.value.draft.base,data=gradeReadData_(base,false);
    // 保存済みの列は変更しない。初回だけ読取済みの設問から授業日を選ぶ。
    if(!store.revision){
      const date=scoringDateHeader_({},data.headers);
      if(date)base.dateHeader=date;
    }
    return {store,data};
  });
}
function gradeSave(payload) {
  assertWebOperator_();
  const proposed=payload.action==='draft' && payload.preview===true ? gradeValidate_(payload.profile) : null;
  const courseId=payload.previewCourseId;
  if(courseId!==undefined && (!proposed || typeof courseId!=='string' || !courseId ||
    (proposed.base.classIds.length && !proposed.base.classIds.includes(courseId))))throw recoveryError_('GRADE_CLASS', '補正する対象クラスを確認してください。');
  const sheets=payload.mark===true?[]:null;
  const preview=proposed ? gradePreparePreview_(proposed,true,courseId,sheets,payload.language) : null;
  function finish(saved){
    if(preview&&sheets)gradeMarkSheets_(sheets,preview,saved.revision);
    return preview ? Object.assign(saved,{preview}) : saved;
  }
  return withAppLock_(function(){
    const operation=getAppSpreadsheet_(),records=getManagedRecords_(operation),current=gradeReadStore_(records,operation.getId()),value=current.value;
    if(payload.revision!==current.revision){
      if(proposed && gradeDigest_(proposed)===gradeDigest_(value.draft))return finish(current);
      throw new Error('設定が変更されました。読み込み直してください。');
    }
    if(payload.action==='delete'){value.presets=value.presets.filter(function(p){return p.id!==payload.id;});}
    else {const profile=proposed || gradeValidate_(payload.profile);value.draft=profile;
      if(payload.action==='preset'){
        const name=gradeText_(payload.name).trim();if(!name||name.length>100)throw recoveryError_('GRADE_PRESET', 'プリセット名は1〜100文字で入力してください。');
        let preset=value.presets.find(function(p){return p.id===payload.id;});
        if(!preset){preset={id:Utilities.getUuid()};value.presets.push(preset);}
        preset.name=name;
        preset.profile=payload.includeScope===false ? {...profile,base:{...profile.base,classIds:[],start:'',end:''}} : profile;
      }
      else if(payload.action!=='draft')throw recoveryError_('GRADE_STALE', '保存操作が不正です。');
    }
    const saved=gradeWriteStore_(value,current.revision,operation,records);
    return finish(saved);
  });
}
function gradeReadPreview_(profile,sheets,language) {
  // 表示言語はプレビューの版に含める。設定や採否IDには含めない。
  const source=gradeReadData_(profile.base,true,null,sheets,undefined,language);
  const data=language?{...source,language:effectiveLanguage_(language)}:source;
  // 不採用・期間外の保存状態は版に含めず、採用分を出力直前にも gradeBuild_ で調べる。
  const responses=data.responses.map(({savePending,...response})=>response);
  return {data:data,revision:gradeDigest_([profile,{...data,responses}])};
}
function gradePreparePreview_(profile,compact,courseId,sheets,language) {
  const scoped=courseId ? {...profile,base:{...profile.base,classIds:[courseId]}} : profile;
  const {data,revision}=courseId ? {data:gradeReadData_(scoped.base,true,courseId,sheets,undefined,language)} : gradeReadPreview_(profile,sheets,language);
  if(courseId && !data.classes.some(function(c){return c.id===courseId;}))throw recoveryError_('GRADE_ROSTER', '補正するクラスが生徒一覧にありません。');
  const splitGroups=[],result=gradeBuild_(data,scoped,splitGroups);
  result.language=data.language||'ja';
  result.splitGroups=splitGroups;
  if(!courseId)result.filenames=result.classes.map((c,i)=>gradeCsvName_(c,i,result.language));
  if(courseId){
    result.partialCourseId=courseId;
    result.issues=result.issues.filter(function(issue){return issue.courseId===courseId;});
  }else result.revision=revision;
  if(!compact){result.responses=data.responses;return result;}
  const detailIds=new Set(splitGroups.flatMap(g=>g.ids));
  result.issues.forEach(i=>(i.responses||[]).forEach(r=>detailIds.add(r.id)));
  function summarize(response){
    const {fields,...summary}=response;
    summary.value=gradeText_(fields[profile.base.valueHeader]);
    if(detailIds.has(response.id)){
      const keys=Object.keys(fields).filter(k=>k!==profile.base.valueHeader&&k!==profile.base.dateHeader&&/振り返|回答|感想|考察|記述|学ん|わかった|分かった|理由|気づ|内容|質問/.test(k));
      summary.excerpt=keys.map(k=>fields[k]).filter(Boolean).join(result.language==='ja'?' ／ ':' / ').slice(0,140);
    }
    return summary;
  }
  result.responses=data.responses.map(summarize);
  result.issues.forEach(function(issue){
    if(issue.responses)issue.responses=issue.responses.map(summarize);
    if(issue.response)issue.response=summarize(issue.response);
  });
  return result;
}
function gradePreview(profile,compact,storeRevision,language) {
  assertWebOperator_();
  const p=gradeValidate_(profile);
  if(storeRevision===undefined)return gradePreparePreview_(p,compact===true,null,null,language);
  // シート側で確定した採否も、同じ出力条件の下書きから読み直す。
  const current=gradeReadStore_(),saved=current.value.draft;
  if(gradeDigest_([p.base,p.calendar])!==gradeDigest_([saved.base,saved.calendar]))throw new Error('出力条件が変更されました。保存済みの設定を再読み込みしてください。');
  const sheets=[],result=gradePreparePreview_(saved,true,null,sheets,language);
  withAppLock_(function(){
    if(gradeReadStore_().revision!==current.revision)throw new Error('確認中に設定が変更されました。情報更新してください。');
    gradeMarkSheets_(sheets,result,current.revision);
  });
  if(storeRevision!==current.revision)result.updatedStore=current;
  return result;
}
// チェック専用の条件付き書式だけを差し替える。既存の背景色やメモには書き込まない。
function gradeMarkSheets_(entries,result,revision){
  // メニュー実行時は Web 画面と同じ本人が確認した下書きだけを使う。
  if(revision)PropertiesService.getUserProperties().setProperty('TURRET_GRADE_CHECK',revision);
  if(!entries.length)return;
  const colors={blank:'#ffe3e4',future:'#efe5ff',off:'#fff2b9',dup:'#ffdfc2'};
  const formula='=N("turret:grade-check:v1")=0';
  const bySheet=new Map(entries.map(e=>[e.target.key,e]));
  const marks=new Map();
  result.issues.forEach(issue=>{
    const kind=issue.type==='date'?issue.reason||'blank':['duplicate','assignment','adoption'].includes(issue.type)?'dup':'';
    if(!kind)return;
    for(const response of issue.responses){
      const [book,id,row]=JSON.parse(response.id),entry=bySheet.get(gradeKey_([book,id]));
      if(!entry||!entry.column)continue;
      if(!marks.has(entry))marks.set(entry,new Map());
      const rows=marks.get(entry);
      if(!rows.has(kind))rows.set(kind,[]);
      rows.get(kind).push(row);
    }
  });
  result.markWarnings=[];
  for(const entry of entries){
    const {sheet,column,target}=entry;
    try{
      const before=sheet.getConditionalFormatRules();
      const other=before.filter(rule=>rule.getBooleanCondition()?.getCriteriaValues()[0]!==formula);
      const next=[];
      for(const [kind,numbers] of marks.get(entry)||[]){
        const ranges=[];
        numbers.sort((a,b)=>a-b);
        for(let start=0;start<numbers.length;){
          let end=start+1;
          while(end<numbers.length&&numbers[end]===numbers[end-1]+1)end++;
          ranges.push(sheet.getRange(numbers[start],column,end-start,1));
          start=end;
        }
        next.push(SpreadsheetApp.newConditionalFormatRule().whenFormulaSatisfied(formula).setBackground(colors[kind]).setRanges(ranges).build());
      }
      if(next.length||other.length!==before.length)sheet.setConditionalFormatRules(next.concat(other));
    }catch(error){
      result.markWarnings.push(target.label+' '+text_(result.language||'ja','setting.grades.markFailed'));
    }
  }
}

// メニュー実行時に選択中の回答タブを検証し、同じクラスの最新回答から再判定する。
function gradeMenuError_(language,key){
  const message=text_(language,key);
  return Object.assign(new Error(message),{menuMessage:message});
}

function gradeCheckSheet_(active,action,language=sheetMenuLanguage_()){
  assertWebOperator_();
  return withAppLock_(function(){
    const operation=getAppSpreadsheet_(),records=getManagedRecords_(operation),store=gradeReadStore_(records,operation.getId());
    if(!store.revision||PropertiesService.getUserProperties().getProperty('TURRET_GRADE_CHECK')!==store.revision)throw gradeMenuError_(language,'sheet.menu.refresh');
    const profile=store.value.draft,read=scoringReadContext_(null,records);
    read.mappings=readMappingEntries_(true,operation);
    let revision=store.revision;
    if(!profile.base.valueHeader)throw gradeMenuError_(language,'sheet.menu.selectColumns');
    const target=getScoringTargets_(null,read).find(t=>t.spreadsheetId===active.spreadsheetId&&t.sheetId===active.sheetId);
    if(!target)throw gradeMenuError_(language,'sheet.menu.responses');
    const mapping=read.mappings.get(makeMappingLookupKey_(active.spreadsheetId,target.sheetName));
    const courseId=gradeText_(mapping&&mapping.courseId||target.courseId);
    if(!courseId||(profile.base.classIds.length&&!profile.base.classIds.includes(courseId)))throw gradeMenuError_(language,'sheet.menu.excluded');
    const base={...profile.base,classIds:[courseId]},entries=[];
    const data=gradeReadData_(base,true,courseId,entries,read,language);
    const entry=entries.find(e=>e.target.key===target.key);
    if(!entry||!entry.column)throw gradeMenuError_(language,'sheet.menu.mappings');
    const build=()=>({...gradeBuild_(data,{...profile,base}),language});
    let result=build(),affected=[entry];
    if(action!=='check'){
      const id=scoringResponseKey_(target,active.row);
      const issue=result.issues.find(i=>i.responses&&i.responses.some(r=>r.id===id));
      let kind,rule;
      if(action==='adopt'){
        if(!issue||!['duplicate','adoption'].includes(issue.type)||issue.slots>1)throw gradeMenuError_(language,'sheet.menu.repeat');
        const related=new Set(issue.responses.map(r=>gradeKey_(JSON.parse(r.id).slice(0,2))));
        affected=entries.filter(e=>related.has(e.target.key));
        kind='duplicates';
        rule={key:issue.key,fingerprint:issue.fingerprint,assignments:Object.fromEntries(issue.responses.map(r=>[r.id,r.id===id?1:0]))};
      }else if(action==='extra'){
        if(issue?.reason!=='off')throw gradeMenuError_(language,'sheet.menu.extraRow');
        const r=issue.responses.find(x=>x.id===id);
        kind='answers';rule={id,fingerprint:r.fingerprint,to:r.date,mode:'extra'};
      }else throw gradeMenuError_(language,'sheet.menu.action');
      const key=kind==='answers'?'id':'key';
      profile.rules[kind]=profile.rules[kind].filter(x=>x[key]!==rule[key]).concat(rule);
      gradeValidate_(profile);
      result=build();
      revision=gradeWriteStore_(store.value,store.revision,operation,records).revision;
    }
    gradeMarkSheets_(affected,result,revision);
    const ids=new Set();
    for(const issue of result.issues){
      for(const r of issue.responses||[]){
        const [book,sheet]=JSON.parse(r.id);
        if(book===active.spreadsheetId&&sheet===active.sheetId)ids.add(r.id);
      }
    }
    return {count:ids.size,warnings:result.markWarnings.concat(result.issues.filter(i=>!i.responses&&(i.type!=='savePending'||gradeKey_(JSON.parse(i.response.id).slice(0,2))===target.key)).map(i=>i.message))};
  });
}
function gradeSheetMenu_(action){
  const language=sheetMenuLanguage_(),book=SpreadsheetApp.getActiveSpreadsheet();
  try{
    const sheet=book.getActiveSheet(),range=sheet.getActiveRange();
    if(action!=='check'&&(!range||range.getRow()<2||range.getNumRows()!==1))throw gradeMenuError_(language,'sheet.menu.selectRow');
    const result=gradeCheckSheet_({spreadsheetId:book.getId(),sheetId:sheet.getSheetId(),row:range?.getRow()},action,language);
    const message=text_(language,result.count?'sheet.menu.count':'sheet.menu.none',{count:result.count});
    book.toast([message,...result.warnings].join('\n'),sheet.getName()+' | '+text_(language,'common.gradeExport'),10);
  }catch(error){const key=recoveryCode_(error)?'common.recovery.'+error.code:'sheet.menu.gradeUnknown';book.toast(error.menuMessage||text_(language,key),text_(language,'sheet.menu.gradeFailed'),12);}
}
function gradeRecheckSheet(){gradeSheetMenu_('check');}
function gradeAdoptRow(){gradeSheetMenu_('adopt');}
function gradeKeepExtraRow(){gradeSheetMenu_('extra');}
function gradeResponseDetails(id,fingerprint) {
  assertWebOperator_();
  let key;
  try{key=JSON.parse(id);}catch(error){key=null;}
  if(!Array.isArray(key) || key.length!==3 || typeof key[0]!=='string' || !Number.isInteger(key[1]) || !Number.isInteger(key[2]) || key[2]<2)throw new Error('回答を指定してください。');
  const read=scoringReadContext_(),context=resolveScoringTarget_({spreadsheetId:key[0],sheetId:key[1]},read),sheet=context.sheet;
  if(key[2]>sheet.getLastRow() || !sheet.getLastColumn())throw new Error('回答が変更されました。最新データで再確認してください。');
  const width=sheet.getLastColumn(),names=sheet.getRange(1,1,1,width).getValues()[0].map(String),range=sheet.getRange(key[2],1,1,width);
  if(gradeResponseFingerprint_(id,range.getValues()[0],names,read.app.formStatusHeader)!==fingerprint)throw new Error('回答が変更されました。最新データで再確認してください。');
  return gradeResponseFields_(names,range.getDisplayValues()[0]);
}
function gradeCsvName_(c,i,language='ja'){
  const name=String(c.name).replace(/[<>:"/\\|?*\u0000-\u001f]/g,'_').slice(0,80)||text_(language,'sheet.classFallback');
  return (i+1)+'-'+name+'.csv';
}
function gradeDownload(profile, expected, storeRevision, language) {
  assertWebOperator_();
  const validated=gradeValidate_(profile),snapshot=gradeReadPreview_(validated,undefined,language);
  if(storeRevision!==undefined&&gradeReadStore_().revision!==storeRevision)throw new Error('出力設定や採否が変更されました。出力前チェックで情報更新してください。');
  if(snapshot.revision!==expected)throw new Error('プレビュー後に回答・名簿・成績が変更されました。もう一度確認してください。');
  const result=gradeBuild_(snapshot.data,validated);
  const pending=result.issues.find(issue=>issue.type==='savePending');
  if(pending)throw new Error(pending.message);
  if(result.issues.length)throw new Error('未解決の確認事項があります。先に確認してください。');
  const files=result.classes.map((c,i)=>Utilities.newBlob(gradeCsv_(c.rows),'text/csv',gradeCsvName_(c,i,snapshot.data.language)));
  const file=files.length===1?files[0]:Utilities.zip(files,text_(snapshot.data.language,'sheet.gradeArchive')+'.zip');
  return {filename:file.getName(),mime:files.length===1?'text/csv':'application/zip',base64:Utilities.base64Encode(file.getBytes())};
}
function gradeConfigurationKind_(kind) { return ['grade-all','grade-layout','grade-rules'].includes(kind); }
function gradeExportConfiguration_(kind) {
  const p=gradeReadStore_().value.draft,payload={application:'turret',type:kind,schemaVersion:1,exportedAt:new Date().toISOString()};
  if(kind!=='grade-rules')payload.base=p.base;
  if(kind!=='grade-layout'){payload.calendar=p.calendar;payload.rules=p.rules;}
  const json=JSON.stringify(payload,null,2);if(utf8ByteLength_(json)>1048576)throw recoveryError_('GRADE_SPLIT', 'JSONが1MiBを超えました。プリセットを分けてください。');
  return {filename:configurationFilename_(kind),json:json};
}
function gradeParseConfiguration_(kind,json) {
  if(typeof json!=='string'||utf8ByteLength_(json)>1048576)throw new Error('成績出力JSONは1MiB以内で指定してください。');
  const p=JSON.parse(json);profileKeys_(p,['application','type','schemaVersion','exportedAt'].concat(kind!=='grade-rules'?['base']:[],kind!=='grade-layout'?['calendar','rules']:[]),'成績出力JSON');
  if(p.application!=='turret'||p.type!==kind||p.schemaVersion!==1)throw new Error('成績出力JSONの種類または版が不正です。');
  const profile=gradeDefault_();if(kind!=='grade-rules')profile.base=p.base;if(kind!=='grade-layout'){profile.calendar=p.calendar;profile.rules=p.rules;}
  return gradeValidate_(profile);
}
function gradeMergeRules_(current,incoming,choices) {
  const rules=JSON.parse(JSON.stringify(current.rules)),calendar=current.calendar.slice(),conflicts=[];
  function merge(list,extra,idOf,category){extra.forEach(function(row){const key=idOf(row),index=list.findIndex(function(x){return idOf(x)===key;});if(index<0){list.push(row);return;}if(gradeDigest_(list[index])===gradeDigest_(row))return;const id=category+':'+key;conflicts.push({id:id,label:category+' '+key,current:JSON.stringify(list[index]),incoming:JSON.stringify(row)});if(choices && choices[id]==='incoming')list[index]=row;});}
  incoming.calendar.forEach(function(e){const old=calendar.find(function(x){return x.id===e.id;})||calendar.find(function(x){return x.title===e.title && x.date===e.date && x.time===e.time;});if(!old){calendar.push(e);return;}if(old.title===e.title && old.date===e.date && old.time===e.time)return;const id='授業日:'+old.id;conflicts.push({id:id,calendarTitle:old.title,label:'授業日 '+old.title,current:JSON.stringify(old),incoming:JSON.stringify(e)});if(choices&&choices[id]==='incoming')calendar[calendar.indexOf(old)]=e;});
  ['dates','answers','duplicates','fields','lessons'].forEach(function(k){rules[k]=rules[k]||[];merge(rules[k],incoming.rules[k]||[],function(x){return k==='lessons'?gradeKey_([x.courseId,x.date]):k==='dates'?gradeKey_([x.courseId,x.from]):k==='answers'?x.id:x.key;},k);});
  return {rules:rules,calendar:calendar,conflicts:conflicts};
}
function gradeInspectConfiguration_(kind,json,language='ja') {
  const incoming=gradeParseConfiguration_(kind,json),store=gradeReadStore_(),merged=kind==='grade-rules'?gradeMergeRules_(store.value.draft,incoming):{conflicts:[]};
  return {kind:kind,revision:gradeDigest_([kind,json,store.revision]),summary:kind==='grade-all'?text_(language,'setting.grades.importAll'):kind==='grade-layout'?text_(language,'setting.grades.importLayout'):text_(language,'setting.grades.importRules'),warnings:[text_(language,'setting.grades.importWarning')],conflicts:merged.conflicts.map(x=>x.calendarTitle===undefined?x:{...x,label:text_(language,'sheet.classDate')+' '+x.calendarTitle})};
}
function gradeApplyConfiguration_(kind,json,revision,choices,language='ja') {
  return withAppLock_(function(){const incoming=gradeParseConfiguration_(kind,json),inspection=gradeInspectConfiguration_(kind,json),store=gradeReadStore_();
    if(inspection.revision!==revision)throw recoveryError_('GRADE_STALE', '確認後に成績出力設定が変更されました。再読み込みしてください。');
    if(kind==='grade-all'){store.value.presets.push({id:Utilities.getUuid(),name:text_(language,'setting.grades.importName')+new Date().toISOString().slice(0,10),profile:incoming});store.value.draft=incoming;}
    else if(kind==='grade-layout')store.value.draft.base=incoming.base;
    else {const merged=gradeMergeRules_(store.value.draft,incoming,choices);if(merged.conflicts.some(function(x){return !choices||!['current','incoming'].includes(choices[x.id]);}))throw recoveryError_('GRADE_CONFLICT', '競合する補正ルールの扱いを選んでください。');store.value.draft.rules=merged.rules;store.value.draft.calendar=merged.calendar;}
    gradeValidate_(store.value.draft);gradeWriteStore_(store.value,store.revision);return {...gradeIssueCopy_(language,'setting.grades.importDone')};
  });
}

/** 最後に準備したひな形を優先し、JSONから読み込んだURLはその後の既定値として使う。 */
function currentTemplateFormUrl_(records) {
  records = records || getManagedRecords_();
  const spreadsheetId = getAppSpreadsheet_().getId(), scriptId = ScriptApp.getScriptId();
  let recordUrl = '', recordTime = 0;
  for (let i = records.length - 1; i >= 0; i--) {
    const record = records[i];
    if (record.ownerSpreadsheetId !== spreadsheetId || record.ownerScriptId !== scriptId) continue;
    const id = record.kind === 'batch' && record.input && record.input.templateId || record.kind === 'template' && record.stage === 'created' && record.formId;
    const time = Date.parse(record.updatedAt || '') || 0;
    if (id && time >= recordTime) { recordUrl = 'https://docs.google.com/forms/d/' + id + '/edit'; recordTime = time; }
  }
  const saved = PropertiesService.getScriptProperties().getProperty(TEMPLATE_FORM_URL_KEY_);
  if (!saved) return recordUrl;
  let preferred;
  try { preferred = JSON.parse(saved); } catch (error) { preferred = { url: saved, savedAt: '' }; }
  return preferred && typeof preferred.url === 'string' && (Date.parse(preferred.savedAt || '') || 0) >= recordTime ? preferred.url : recordUrl;
}

function savedTemplateFormUrl_(url) { return JSON.stringify({ url: url, savedAt: new Date().toISOString() }); }

function normalizeTemplateFormUrl_(value) {
  if (typeof value !== 'string') throw recoveryError_('TEMPLATE_URL', 'ひな形フォームのURLが不正です。');
  const match = value.trim().match(/^https:\/\/docs\.google\.com\/forms\/(?:u\/\d+\/)?d\/([\w-]{15,})\/edit\/?(?:[?#].*)?$/);
  if (!match) throw recoveryError_('TEMPLATE_URL', 'ひな形フォームの編集URLを指定してください。');
  return 'https://docs.google.com/forms/d/' + match[1] + '/edit';
}

/** Apps Script エディタから実行し、フォーム連携に必要な同意を求める。データは変更しない。 */
function authorizeFormIntegration() {
  ScriptApp.requireScopes(ScriptApp.AuthMode.FULL, [
    'https://www.googleapis.com/auth/forms',
    'https://www.googleapis.com/auth/drive',
    'https://www.googleapis.com/auth/classroom.courseworkmaterials'
  ]);
  return { authorized: true };
}

function managedSheet_(create, ss = getAppSpreadsheet_(),schema) {
  const initializing=!!schema;
  schema=schema||operationSchema_(ss);
  const name=schema.names.system,headers=schema.headers.system;
  let sheet = ss.getSheetByName(name);
  if (create && (!sheet || initializing&&!sheet.getLastRow())) {
    if(!sheet)sheet = ss.insertSheet(name);
    sheet.getRange(1, 1, 1, 3).setValues([headers]);
    sheet.setFrozenRows(1);
    if(ss.getSheets().some(s=>s.getName()!==name&&!s.isSheetHidden()))sheet.hideSheet();
  }
  if (sheet && (sheet.getLastColumn() !== 3 || JSON.stringify(sheet.getRange(1, 1, 1, 3).getDisplayValues()[0]) !== JSON.stringify(headers))) {
    throw recoveryError_('RECORD_READ', 'システム管理シートの構成が異なります。既存データは変更していません。');
  }
  return sheet;
}

function getManagedRecords_(operation=getAppSpreadsheet_(), cache, schema=operationSchema_(operation)) {
  const sheet = managedSheet_(false, operation,schema);
  if (cache && sheet && sheet.getName() === schema.names.system) cache.sheet = sheet;
  if (!sheet || sheet.getLastRow() < 2) return [];
  const ids = new Set();
  const partial=cache&&(cache.kinds||cache.ids);
  const rows=sheet.getRange(2,1,sheet.getLastRow()-1,partial?2:3).getDisplayValues();
  const selected=[];
  rows.forEach(([kind,id],i)=>{
    if(!kind||!id||ids.has(id))throw recoveryError_('RECORD_READ', 'システム管理の記録形式・IDが不正です。');
    ids.add(id);
    if(!partial||(!cache.kinds||cache.kinds.includes(kind))&&(!cache.ids||cache.ids.includes(id)))selected.push({index:i+2});
  });
  if(partial){
    cache.positions=new Map();
    for(const block of managedRowBlocks_(selected)){
      const part=sheet.getRange(block.index,3,block.values.length,1).getDisplayValues();
      part.forEach(([json],i)=>{rows[block.index+i-2][2]=json;});
    }
  }
  return selected.map(function({index}) {
    const row=rows[index-2];
    let record;
    try { record = JSON.parse(row[2]); } catch (error) { throw recoveryError_('RECORD_READ', 'システム管理の記録を読み取れません。'); }
    if (!record || record.schema !== 1 || !record.id || record.id !== row[1] || record.kind !== row[0]) {
      throw recoveryError_('RECORD_READ', 'システム管理の記録形式・IDが不正です。');
    }
    // 旧版が確定した削除・予約解除に付けた警告だけを除く。読取時は書き込まず、時計で保存する。
    if(record.kind==='form'&&!record.materialWarningCode&&(
      record.stage==='deleted'&&record.materialWarning==='資料が削除されたため予約確認を停止しました。'||
      record.stage==='draft'&&record.materialWarning==='資料の予約が解除されたため予約確認を停止しました。')){
      delete record.materialWarning;
      cache?.resolvedWarnings?.add(record.id);
    }
    if(partial)cache.positions.set(record.id,index);
    return record;
  });
}

function assertManagedOwner_(record, operationId=getAppSpreadsheet_().getId(), scriptId=ScriptApp.getScriptId()) {
  if (record.ownerSpreadsheetId !== operationId || record.ownerScriptId !== scriptId) {
    throw recoveryError_('OWNER_SCOPE', '別の運用の記録です。複製元のフォーム・投稿は操作できません。');
  }
}

function loadManagedRecord_(id, revision, records = getManagedRecords_()) {
  const record = records.find(function(item) { return item.id === id; });
  if (!record) throw recoveryError_('RECORD_READ', '管理対象の記録がありません。');
  assertManagedOwner_(record);
  if (revision != null && record.revision !== revision) throw recoveryError_('PREVIEW_STALE', '記録が更新されました。状態を更新してください。');
  return record;
}

function managedRecordRow_(record,operationId,scriptId=ScriptApp.getScriptId()){
  Object.assign(record, { schema: 1, ownerSpreadsheetId: operationId, ownerScriptId: scriptId,
    revision: Utilities.getUuid(), updatedAt: new Date().toISOString() });
  const json = JSON.stringify(record);
  if (json.length > 40000) throw recoveryError_('RECORD_SIZE', '管理情報が大きすぎます。説明文・対象を短くしてください。');
  return [record.kind,record.id,json];
}

/** 呼び出し元はアプリ共通ロックを保持する。削除を含む外部変更より先に保存する。 */
function saveManagedRecord_(record, cache) {
  const operation=cache?.operation||getAppSpreadsheet_(),operationId=operation.getId();
  if (record.ownerSpreadsheetId) assertManagedOwner_(record,operationId);
  const records = cache && !cache.failed && !cache.positions ? cache.records : cache?.positions?[record]:getManagedRecords_(operation);
  const at = records.findIndex(function(item) { return item.id === record.id; });
  if (at >= 0) assertManagedOwner_(records[at],operationId);
  const cells=managedRecordRow_(record,operationId);
  try {
    const sheet = cache && cache.sheet || managedSheet_(true,operation);
    if(cache)cache.sheet=sheet;
    let row=at<0?records.length+2:at+2;
    if(cache?.positions){
      row=cache.positions.get(record.id);
      if(!row||sheet.getRange(row,2).getDisplayValues()[0][0]!==record.id)throw recoveryError_('PREVIEW_STALE', 'システム管理の記録位置が変更されました。');
    }
    sheet.getRange(row, 1, 1, 3).setValues([cells]);
    if(!cache || !cache.flushWithSendStatus)SpreadsheetApp.flush();
    if(cache&&!cache.positions){if(at<0)records.push(record);else records[at]=record;cache.records=records;cache.failed=false;}
  } catch(error){if(cache)cache.failed=true;throw error;}
  return record;
}

// 管理記録をシート順に受け取る。重複や所有者の不一致は未作成と区別して保留する。
function greetingIndex_(managed){
  const greetings=new Map();
  let operationId,scriptId;
  managed.forEach((record,i)=>{
    if(record.kind!=='greeting'&&!record.id.startsWith('greeting:'))return;
    if(!operationId){operationId=getAppSpreadsheet_().getId();scriptId=ScriptApp.getScriptId();}
    const key=record.sourceKey;
    if(record.kind!=='greeting'||record.id!=='greeting:'+key){
      greetings.set(record.id.slice('greeting:'.length),null);
      if(key)greetings.set(key,null);
      return;
    }
    const valid=record.ownerSpreadsheetId===operationId&&record.ownerScriptId===scriptId&&
      typeof record.greeting==='string'&&record.greeting.trim()&&record.fingerprint;
    greetings.set(key,valid&&!greetings.has(key)?{record,index:i+2}:null);
  });
  return greetings;
}

// 宛名を先に確定する。途中で停止しても、送信行がない未試行の記録は次の準備で照合し直せる。
function savePreparedGreetings_(sheet,rows,h,config,language,managed,preparations=new Map()){
  const ss=getAppSpreadsheet_(),operationId=ss.getId(),scriptId=ScriptApp.getScriptId();
  const entries=[],updates=[];
  rows.forEach(row=>{
    const sourceKey=makeResponseKey_(row[h['Source spreadsheet ID']],row[h['Source sheet']],row[h['Source row']]);
    const id='greeting:'+sourceKey,greeting=individualGreeting_(language,row[h.Name]);
    const fingerprint=returnContent_(row.map(String),h,config,greeting);
    const {index,legacyRow}=preparations.get(sourceKey)||{};
    const rejectedAttempt=index?managed[index-2].rejectedAttempt:undefined;
    const values=managedRecordRow_({kind:'greeting',id,sourceKey,greeting,fingerprint,legacyRow,firstAttempt:'',rejectedAttempt},operationId,scriptId);
    if(index)updates.push({index,values});
    else entries.push(values);
  });
  const registry=managedSheet_(true,ss);
  if(registry.getLastRow()!==managed.length+1)throw recoveryError_('RECORD_READ');
  for(const block of managedRowBlocks_(updates)){
    const range=registry.getRange(block.index,1,block.values.length,3);
    const current=range.getDisplayValues();
    if(current.some(([kind,id,json],i)=>kind!=='greeting'||id!==block.values[i][1]||
      json!==JSON.stringify(managed[block.index+i-2])))throw recoveryError_('PREVIEW_STALE');
    range.setValues(block.values);
  }
  appendRows_(registry,entries);
  SpreadsheetApp.flush();
  appendRows_(sheet,rows,h['Posting status']+1);
}

// 管理記録はシート順の全件、送信行は見出し込みの表示値を渡す。キーは送信シートの行番号。
// 移行時も宛名記録を再生成しない。未投稿行で対応が取れないものは保留する。
function preparedPosts_(managed,values,h,config){
  const posts=new Map(),greetings=greetingIndex_(managed);
  if(!greetings.size)return posts;
  for(let i=1;i<values.length;i++){
    const row=values[i];
    if(readStatus_(h.schema,row[h['Posting status']],'send')==='posted')continue;
    const key=makeResponseKey_(row[h['Source spreadsheet ID']],row[h['Source sheet']],row[h['Source row']]);
    const entry=greetings.get(key);
    if(!entry)continue;
    const {greeting,fingerprint}=entry.record;
    if(fingerprint!==returnContent_(row,h,config,greeting))continue;
    posts.set(i+1,{...entry,text:individualPostText_(greeting,row[h.fields[config.replyBodyHeader]])});
  }
  return posts;
}

/** 一定のクライアント要求キーを使い、再試行でひな形が重複作成されるのを防ぐ。 */
function createTemplateForm(requestKey) {
  if (typeof requestKey !== 'string' || !/^[A-Za-z0-9_-]{16,100}$/.test(requestKey)) {
    throw recoveryError_('TEMPLATE_SESSION', 'ひな形作成の識別情報が不正です。画面を開き直してください。');
  }
  return withAppLock_(function() {
    const id = 'template:' + requestKey;
    const existing = getManagedRecords_().find(function(record) { return record.id === id; });
    if (existing) {
      assertManagedOwner_(existing);
      if (existing.kind === 'template' && existing.stage === 'created' && existing.formId) {
        return { editUrl: 'https://docs.google.com/forms/d/' + existing.formId + '/edit' };
      }
      if (existing.kind === 'template' && existing.stage === 'placing' && existing.formId && existing.folderId) {
        return placeTemplateForm_(existing);
      }
      if (existing.kind === 'template' && existing.stage === 'initializing' && existing.formId && existing.folderId) {
        return initializeTemplateForm_(existing);
      }
      throw recoveryError_('TEMPLATE_FIND', 'ひな形の作成結果を確認できません。二重作成を防ぐため停止しました。マイドライブの「turret ひな形」を確認し、作成済みなら編集URLを入力してください。');
    }
    const ss=getAppSpreadsheet_(),language=distributionLanguage_(ss);
    const parents = DriveApp.getFileById(ss.getId()).getParents();
    if (!parents.hasNext()) throw recoveryError_('FOLDER_ACCESS', 'turretスプレッドシートの保存先フォルダを取得できません。Driveの配置とアクセス権を確認してください。');
    // 再開時に共有言語やパックが変わっても、作成を始めた時の文面を使う。
    const record = { id: id, kind: 'template', stage: 'creating', folderId: parents.next().getId(),
      dateTitle:text_(language,'sheet.dateQuestion'),dateHelp:text_(language,'sheet.dateHelp'),description:text_(language,'sheet.formDescription') };
    saveManagedRecord_(record);
    // 公開しない。確認済みメールアドレスの収集はフォームエディタで設定する必要がある。
    const form = FormApp.create(text_(language,'sheet.formTemplate'), false);
    record.formId = form.getId();
    const editUrl = 'https://docs.google.com/forms/d/' + record.formId + '/edit';
    record.stage = 'initializing';
    try { saveManagedRecord_(record); }
    catch (error) { throw recoveryError_('TEMPLATE_LINK', 'ひな形は作成済みですが履歴を保存できませんでした。次の編集URLを入力してください。', editUrl); }
    return initializeTemplateForm_(record, form);
  });
}

/** 呼び出し元はロックを保持する。最初の日付項目の作成が中断された場合、重複させずに復旧する。 */
function initializeTemplateForm_(record, form) {
  const title=record.dateTitle||text_('en','sheet.dateQuestion');
  try {
    form = form || FormApp.openById(record.formId);
    if(record.description&&!form.getDescription())form.setDescription(record.description);
    const items = form.getItems();
    let item;
    if (record.lessonDateItemId != null) {
      item = items.find(function(candidate) { return String(candidate.getId()) === String(record.lessonDateItemId); });
    } else if (!items.length) {
      item = form.addDateItem();
    } else if (items.length === 1 && (!items[0].getTitle() || items[0].getTitle() === title)) {
      item = items[0];
    }
    if (!item || String(item.getType()) !== 'DATE' || (item.getTitle() && item.getTitle() !== title)) {
      throw recoveryError_('TEMPLATE_DATE');
    }
    record.lessonDateItemId = item.getId();
    saveManagedRecord_(record);
    const dateItem = typeof item.asDateItem === 'function' ? item.asDateItem() : item;
    dateItem.setTitle(title).setHelpText(record.dateHelp||text_('en','sheet.dateHelp'))
      .setIncludesYear(true).setRequired(true);
    record.stage = 'placing';
    saveManagedRecord_(record);
  } catch (error) {
    if(error.code==='TEMPLATE_DATE')throw error;
    throw recoveryError_('TEMPLATE_INIT', 'ひな形は作成済みですが初期設定が完了していません。同じ画面から再試行してください。', 'https://docs.google.com/forms/d/'+record.formId+'/edit');
  }
  return placeTemplateForm_(record);
}

/** 呼び出し元はロックを保持する。移動を試みる前にフォーム ID を保存する。 */
function placeTemplateForm_(record) {
  const editUrl = 'https://docs.google.com/forms/d/' + record.formId + '/edit';
  try {
    const file = DriveApp.getFileById(record.formId), parents = file.getParents();
    let placed = false;
    while (parents.hasNext()) {
      if (parents.next().getId() === record.folderId) { placed = true; break; }
    }
    if (!placed) file.moveTo(DriveApp.getFolderById(record.folderId));
    record.stage = 'created';
    saveManagedRecord_(record);
  } catch (error) {
    throw recoveryError_('TEMPLATE_MOVE', 'ひな形は作成済みですが、同じフォルダへの配置完了を確認できません。フォルダのアクセス権を確認し、同じ画面で再試行してください。', editUrl);
  }
  return { editUrl: editUrl };
}

function getReturnCourseLink(courseId){
  assertWebOperator_();
  if(!getSelectedClassRecords_().some(c=>c.courseId===courseId))throw recoveryError_('CLASS_SELECT', '対象クラスを確認してください。');
  return Classroom.Courses.get(courseId).alternateLink||'';
}
function getFormConsoleData(options) {
  if(options&&options.overview)assertWebOperator_();
  return withAppLock_(()=>formConsoleDataUnlocked_(options));
}
function formConsoleDataUnlocked_(options,shared={}) {
    const ss = getAppSpreadsheet_(),schema=operationSchema_(ss),config=getConfig_(ss);
    if(options?.overview&&options.overviewOnly){
      validateAppConfig_(config);
      return returnDashboard_(config,getManagedRecords_(),getAppSpreadsheet_());
    }
    let classes = [], classWarning = '';
    try { classes = getSelectedClassRecords_(shared.values?.classes); } catch (error) { classWarning = String(error.message || error); }
    const records = shared.records||getManagedRecords_(ss);
    // 開いたままの旧管理画面からの呼び出しには、従来の応答形式を維持する。
    let visibleRecords=records.filter(function(r){return r.kind!=='greeting' && r.kind!=='column-plan' && !r.kind.startsWith('grade-');}), returnHistory;
    if(options && options.returnPage != null) {
      if(!Number.isSafeInteger(options.returnPage) || options.returnPage<0)throw recoveryError_('ACTION_SELECT', '履歴のページ番号が不正です。');
      const history=records.filter(function(r){return r.kind==='announcement';}).reverse(), pageSize=50;
      const page=Math.min(options.returnPage,Math.max(0,Math.ceil(history.length/pageSize)-1));
      returnHistory={page:page,pageSize:pageSize,total:history.length};
      visibleRecords=visibleRecords.filter(r=>r.kind!=='announcement').concat(history.slice(page*pageSize,(page+1)*pageSize).reverse());
    }
    let scheduleTimer=getManagedFormScheduleSummary_();
    if(options&&options.watchPublications===true&&!scheduleTimer.registered){
      const scriptId=ScriptApp.getScriptId();
      if(records.some(function(r){return (isManagedMaterialScheduled_(r)||r.openState==='waiting'||r.openError||r.closeState==='scheduled')&&r.ownerSpreadsheetId===ss.getId()&&r.ownerScriptId===scriptId;})){
        scheduleTimer=ensureManagedPublicationTimer_();
      }
    }
    const language=bookContentLanguage_(ss,schema.language);
    const defaultColumns={emailHeader:'Email Address',nameHeader:schema.headers.students[3],titlePattern:text_(language,'setting.newReflection',{class_label:'{class_label}'})};
    const result = { records: visibleRecords, scheduleTimer: scheduleTimer, setupProgress: getFormSetupProgress_(config.formSources.length > 0 && config.formSheetNamePrefix.length > 0, records), classes: classes, classWarning: classWarning, configRevision: getConfigRevision_(config),
      spreadsheetId: ss.getId(), spreadsheetUrl: 'https://docs.google.com/spreadsheets/d/' + ss.getId() + '/edit',
      defaults: { titlePattern:defaultColumns.titlePattern||null, emailHeader: config.emailHeader||defaultColumns.emailHeader, nameHeader: config.studentNameHeader||defaultColumns.nameHeader, gradeHeader: config.scoreSourceHeader, scoreSourceHeader: config.scoreSourceHeader, statusHeader: config.formStatusHeader||schema.headers.send[9], templateUrl: currentTemplateFormUrl_(records) } };
    if(returnHistory)result.returnHistory=returnHistory;
    if (options && options.overview) {
      try {
        validateAppConfig_(config);
        Object.assign(result,returnDashboard_(config,records,ss,shared.values));
      } catch(error) { result.overviewError=String(error.message || error); }
    }
    return result;
}

/** 開いた投稿画面には、タイマーが保存した状態だけを返す。 */
function getManagedPublicationStatus(ids) {
  return withAppLock_(function(){
    if(!Array.isArray(ids)||ids.some(function(id){return typeof id!=='string'||!id;}))throw new Error('確認する資料の指定が不正です。');
    const requested=new Set(ids),records=getManagedRecords_(),spreadsheetId=getAppSpreadsheet_().getId(),scriptId=ScriptApp.getScriptId();
    return {records:records.filter(function(r){return r.kind==='form'&&requested.has(r.id)&&r.ownerSpreadsheetId===spreadsheetId&&r.ownerScriptId===scriptId;}),
      publishProgress:getFormSetupProgress_(true,records).publish};
  });
}

/** 設定の進捗表示では内部記録だけを読み、Forms や Classroom には接続しない。 */
function getFormSetupProgress_(sourceReady, records) {
  const forms = (records || getManagedRecords_()).filter(function(r) {return r.kind === 'form';});
  const spreadsheetId=forms.length&&getAppSpreadsheet_().getId(),scriptId=forms.length&&ScriptApp.getScriptId();
  const managed = forms.filter(function(r) {
    return r.ownerSpreadsheetId === spreadsheetId && r.ownerScriptId === scriptId;
  });
  const result = function(formsState, formsDetail, publishState, publishDetail) {
    return { forms: { id:'forms', title:'フォームを準備', state:formsState, detail:formsDetail },
      publish: { id:'publish', title:'資料を投稿', state:publishState, detail:publishDetail } };
  };
  if (!managed.length) return result(sourceReady?'complete':'pending',sourceReady?'既存の回答先を登録済み':text_(adminLanguage_(),'setting.newForms'),
    sourceReady?'complete':'pending',sourceReady?'既存フォームの共有はClassroom側で確認してください':'フォームの準備後に投稿します');
  const updating = managed.filter(function(r) {return r.formUpdate||r.settingsUpdate;}).length;
  if (updating) return result('attention',updating+'件のフォームが更新途中です','attention','一覧の更新再開ボタンでフォーム・設定の更新を完了してください');
  const unfinished = managed.filter(function(r) { return ['registered','published','scheduled','draft','schedule_review','deleted','publish_review','delete_review'].indexOf(r.stage) < 0; }).length;
  const published = managed.filter(function(r) { return r.stage === 'published'; }).length;
  const scheduled = managed.filter(function(r) { return r.stage === 'scheduled'; }).length;
  const uncertain = managed.some(function(r) { return r.openError||r.closeError||['publish_review','schedule_review','delete_review'].indexOf(r.stage) >= 0; });
  return result(unfinished?'attention':sourceReady?'complete':'pending',unfinished?unfinished+'件のフォームが準備途中です':sourceReady?'フォームと回答先を準備済み':'回答先の登録を確認してください',
    uncertain?'attention':published+scheduled===managed.length?'complete':'pending',published+' / '+managed.length+'件の資料を投稿済み'+(scheduled?'・'+scheduled+'件を予約済み':'')+(uncertain?'・結果の照合が必要です':''));
}

function managedId_(value) {
  const text = String(value || '').trim();
  const match = text.match(/\/(?:d|folders)\/([\w-]+)/);
  const id = match ? match[1] : text;
  if (!/^[\w-]{15,}$/.test(id)) throw recoveryError_('FORM_DEST', 'フォーム・フォルダのURLまたはIDを確認してください。');
  return id;
}

function normalizeFormSetup_(raw) {
  if (!raw || typeof raw !== 'object') throw recoveryError_('FORM_FIELDS', '作成設定がありません。');
  const input = { templateId: managedId_(raw.templateId), folderId: managedId_(raw.folderId) };
  if (raw.verifiedEmailConfirmed !== true) throw recoveryError_('VERIFY_EMAIL', 'ひな形の設定画面でメールアドレスの収集が「確認済み」であることを確認し、確認欄にチェックしてください。');
  input.verifiedEmailConfirmed = true;
  // 新しい画面では投稿設定を準備から分離する。旧画面の入力形式も引き続き受け付ける。
  if (raw.deferMaterialSettings === true) {
    input.deferMaterialSettings = true;
    raw = Object.assign({}, raw, {materialTitlePattern:raw.titlePattern,description:''});
  }
  const legacy = !Object.prototype.hasOwnProperty.call(raw, 'additionalColumns') && raw.gradeHeader !== undefined;
  ['titlePattern','materialTitlePattern','description','prefix','emailHeader','nameHeader','statusHeader'].concat(legacy ? ['gradeHeader','commentHeader'] : []).forEach(function(key) {
    input[key] = String(raw[key] || '').trim();
    if ((!input[key] && key !== 'description') || input[key].length > (key === 'description' ? 5000 : 150)) throw recoveryError_('FORM_FIELDS', '入力を確認してください: '+key);
  });
  if (!/\{class(?:_label)?\}/.test(input.titlePattern)) throw recoveryError_('FORM_PATTERN', 'フォーム名に {class_label} を含めてください。');
  if (legacy) input.gradeChoices = normalizeManagedChoices_(String(raw.gradeChoices || '').split(/[\s,、]+/));
  else input.additionalColumns = normalizeManagedColumns_(raw.additionalColumns === undefined ? [] : raw.additionalColumns);
  const headers = [input.emailHeader,input.nameHeader,input.statusHeader,SCORING_MANAGEMENT_HEADER,sheetSchema_('en').management,sheetSchema_('ja').headers.errors[0],'Timestamp'].concat(managedCustomColumns_(input).map(function(c) { return c.header; }));
  if (new Set(headers).size !== headers.length) throw recoveryError_('COLUMN_NAME', '列名が重複しています。');
  function list(value) { return Array.from(new Set(String(value || '').split(/[\s,、]+/).map(function(v) { return v.trim().toLowerCase(); }).filter(Boolean))); }
  input.policy = { domains: list(raw.domains), emails: list(raw.emails) };
  if (!input.policy.domains.length && !input.policy.emails.length) throw recoveryError_('RESPONDERS', '学校ドメインまたは回答を許可するメールを入力してください。');
  if (input.policy.domains.some(function(d) { return !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d) || ['gmail.com','googlemail.com'].includes(d); }) ||
      input.policy.emails.some(function(e) { return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e); })) throw recoveryError_('RESPONDERS', '回答者の指定が不正です。個人アカウントはメールで指定してください。');
  input.labels = {};
  // 確認と開始のRPCでキー順が変わっても、同じクラス表記は同じ変更判定値にする。
  Object.keys(raw.labels || {}).sort().forEach(function(k) { input.labels[k] = String(raw.labels[k] || '').trim(); });
  return input;
}

function normalizeManagedChoices_(value) {
  if (typeof value !== 'string' && !Array.isArray(value)) throw recoveryError_('COLUMN_CHOICES', '入力用プルダウンの選択肢は文字列または配列で指定してください。');
  const values = typeof value === 'string' ? value.split(/[,、\n]+/) : value;
  if (values.some(function(v) { return typeof v !== 'string'; })) throw recoveryError_('COLUMN_CHOICES', '選択肢は文字列で入力してください。');
  const result = Array.from(new Set(values.map(function(v) { return v.trim(); }).filter(Boolean)));
  if (result.length > 30 || result.some(function(v) { return v.length > 150; })) throw recoveryError_('COLUMN_CHOICES', '選択肢は30個以内・各150文字以内にしてください。');
  return result;
}


// 一覧で確認した対象だけを処理する。新規投稿と既存資料の更新を混同しない。
function publicationJob_(job,records) {
  if(!job.revision)throw recoveryError_('PREVIEW_STALE', '記録の版を確認できません。');
  const r=loadManagedRecord_(job.id,job.revision,records);
  assertManagedSettingsEditable_(r);
  const active=['published','scheduled'].includes(r.stage),post=job.post===true;
  if(post&&!['registered','draft'].includes(r.stage))throw recoveryError_('POST_CHECK', '新規投稿できません。投稿状態を確認してください。');
  const dates={};
  for(const key of Object.keys(job.dates||{})){
    if(!['scheduledTime','opensAt','closesAt'].includes(key))throw recoveryError_('TIME_FORMAT', '日時の項目が不正です。');
    dates[key]=job.dates[key]===''?'':managedFutureTime_(job.dates[key]);
  }
  if('scheduledTime'in dates&&active&&(r.stage==='published'||!dates.scheduledTime))throw recoveryError_('POST_CANCEL', '公開済みの日時変更はできません。予約取消は個別操作で実行してください。');
  // 稼働中の予約は旧画面に未反映の希望値があっても実際の日時を優先する。
  const settings=Object.assign({},active?r:managedPublishingSettings_(r),dates);
  validateIntakeWindow_(settings);
  let action='',options=dates;
  if(post){
    options={opensAt:settings.opensAt||'',closesAt:settings.closesAt||'',scheduledTime:settings.scheduledTime||''};
    Object.values(options).filter(Boolean).forEach(managedFutureTime_);
    action=options.scheduledTime?'schedule':'publish';
  }else if(active&&Object.keys(dates).length){
    action=dates.scheduledTime?'reschedule':'window';
    options=Object.assign({applyWindow:true},dates);
  }else if(r.stage==='draft'&&('opensAt' in dates||'closesAt' in dates)){
    // 予約を取り消した下書きでも、独立した受付予約は動いている。
    action='window';options=Object.assign({},dates);delete options.scheduledTime;
  }
  const verify=post||action==='reschedule'||action==='window'&&'opensAt'in dates;
  if(job.changes)assertManagedMaterialSettingsPatch_(job.changes);
  return {r:r,action:action,options:options,dates:dates,verify:verify};
}

function publicationBatch_(jobs,limit,work) {
  if(!Array.isArray(jobs)||!jobs.length||jobs.length>limit||new Set(jobs.map(j=>j.id)).size!==jobs.length)throw recoveryError_('POST_TARGETS', '対象クラスの件数・重複を確認してください。');
  return {results:jobs.map(function(job){
    try{return Object.assign({id:job.id},work(job));}
    catch(error){return {id:job.id,error:recoveryMessage_(error,"UNKNOWN_RESULT")};}
  })};
}

function publicationKey_(job,plan){
  return adminDigest_(managedCanonicalSnapshot_([job.id,job.revision,job.post===true,job.changes||{},job.dates||{},plan.material||null]));
}

function previewPublicationEdits(jobs) {
  return withAppLock_(function(){
    const records=getManagedRecords_(),context={};
    return publicationBatch_(jobs,10,function(job){
      const {r,verify}=publicationJob_(job,records);
      const result={verify:verify};
      if(job.changes){
        const plan=managedSettingsPlan_(r,job.changes),snapshot=managedSettingsSnapshot_(r,plan,context);
        result.changeFields=plan.changeFields;
        result.changeValues=plan.changeValues;
        result.material={fingerprint:managedSettingsFingerprint_(r,job.changes,snapshot,true,false),
          createTopic:!!(plan.topic&&plan.topic.missing),changes:plan.changes,title:plan.materialTitle};
      }
      result.key=publicationKey_(job,result);
      return result;
    });
  });
}

// 各操作で改めてロックを取り、直前に保存した版だけを引き継ぐ。通信断時には別のクラスの成功を巻き戻さない。
function runPublicationEdits(jobs,verifiedEmailConfirmed) {
  return publicationBatch_(jobs,3,function(job){
    const {r,action,options,dates,verify}=publicationJob_(job);
    if(!job.plan||job.plan.key!==publicationKey_(job,job.plan))throw recoveryError_('PREVIEW_STALE', '確認内容が変わりました。再確認してください。');
    if(verify&&verifiedEmailConfirmed!==true)throw recoveryError_('VERIFY_EMAIL', 'フォームのメール収集が「確認済み」であることを確認してください。');
    let record=r;
    if(job.changes){
      const plan=job.plan.material;
      record=runManagedFormSettings(r.id,job.changes,plan.fingerprint,true,false,plan.createTopic);
    }
    if(!['published','scheduled'].includes(r.stage)&&Object.keys(dates).length){
      record=saveManagedPublishingSettings([{id:r.id,revision:record.revision}],dates).records[0];
    }
    if(action){
      options.revision=record.revision;
      const preview=previewManagedFormAction(r.id,action,options);
      record=runManagedFormAction(r.id,action,preview.fingerprint,verifiedEmailConfirmed,options);
    }
    return {record:record};
  });
}
function normalizeManagedColumns_(columns) {
  if (!Array.isArray(columns) || columns.length > 50) throw recoveryError_('COLUMN_EXTRA', '追加列は50列以内の配列で指定してください。');
  return columns.map(function(column) {
    if (!column || typeof column.header !== 'string' || !column.header.trim() || column.header.trim().length > 150) throw recoveryError_('COLUMN_EXTRA', '追加列の名前を1〜150文字で入力してください。');
    return { header: column.header.trim(), choices: normalizeManagedChoices_(column.choices === undefined ? [] : column.choices) };
  });
}

/** 未完了の処理を再開しても、既存の記録行の順序を変えない。 */
function managedCustomColumns_(input) {
  return Array.isArray(input.additionalColumns) ? input.additionalColumns : [
    {header:input.gradeHeader,choices:input.gradeChoices || []}, {header:input.commentHeader,choices:[]}
  ];
}

function managedSourceConfig_(input, config) {
  const pairs = [['emailHeader','emailHeader'],['studentNameHeader','nameHeader'],['formStatusHeader','statusHeader']];
  const legacy = !Array.isArray(input.additionalColumns);
  if (legacy) pairs.push(['scoreSourceHeader','gradeHeader']);
  pairs.forEach(function(pair) {
    if (config[pair[0]] && config[pair[0]] !== input[pair[1]]) throw recoveryError_('COLUMN_REQUIRED', "既存の列設定と一致しません。列と項目で確認してください。");
    config[pair[0]] = input[pair[1]];
  });
  if (!config.replyBodyHeader) config.replyBodyHeader = operationSchema_().replyBody;
  if (legacy && !config.fields.length) config.fields = [
    {key:'score',sourceHeader:input.gradeHeader,evalHeader:input.gradeHeader,type:'text'},
    {key:'comment',sourceHeader:input.commentHeader,evalHeader:input.commentHeader,type:'text'}
  ];
  // 共通設定には、取り込み対象から外した列や採点専用の列もある。
  if (!legacy && !input.inheritColumns) managedCustomColumns_(input).forEach(function(column) {
    if (config.fields.some(function(field) { return field.sourceHeader === column.header; })) return;
    let n = 1;
    while (config.fields.some(function(field) { return field.key === 'field_' + n; })) n++;
    config.fields.push({key:'field_' + n,sourceHeader:column.header,evalHeader:column.header,type:'text'});
  });
  validateConfigDraft_(config);
  validateConfigSheetLayouts_(config);
  return config;
}

function formMetadata_(id) {
  const form = FormApp.openById(id);
  const metadata = {engine:'formapp-v1',info:{title:form.getTitle(),description:form.getDescription() || ''},
    settings:{collectsEmail:form.collectsEmail(),quizSettings:{isQuiz:form.isQuiz()}},items:form.getItems().map(nativeFormItem_)};
  metadata.revisionId = adminDigest_(metadata);
  return metadata;
}

/** 複製時の対応付けに使う項目だけを取得する。 */
function managedFormSyncItems_(form) {
  return form.getItems().map(function(item) {
    const type=String(item.getType()), native={type:type};
    if(type==='GRID')native.rows=item.asGridItem().getRows();
    if(type==='CHECKBOX_GRID')native.rows=item.asCheckboxGridItem().getRows();
    return {itemId:String(item.getId()),title:item.getTitle()||'',native:native};
  });
}

const NATIVE_FORM_TYPES_ = {TEXT:'Text',PARAGRAPH_TEXT:'ParagraphText',MULTIPLE_CHOICE:'MultipleChoice',CHECKBOX:'Checkbox',LIST:'List',
  SCALE:'Scale',GRID:'Grid',CHECKBOX_GRID:'CheckboxGrid',DATE:'Date',DATETIME:'DateTime',TIME:'Time',DURATION:'Duration',
  SECTION_HEADER:'SectionHeader',PAGE_BREAK:'PageBreak',IMAGE:'Image',VIDEO:'Video'};

function nativeTypedItem_(item) {
  const suffix = NATIVE_FORM_TYPES_[String(item.getType())];
  return suffix ? item['as' + suffix + 'Item']() : item;
}

/** FormApp が公開する項目だけを読む。collectsEmail だけで「確認済み」と判定しない。 */
function nativeFormItem_(generic) {
  const type = String(generic.getType()), item = nativeTypedItem_(generic);
  const result = {itemId:String(item.getId()),title:item.getTitle() || '',description:item.getHelpText() || '',native:{type:type}};
  const n = result.native;
  if (['TEXT','PARAGRAPH_TEXT','MULTIPLE_CHOICE','CHECKBOX','LIST','SCALE','GRID','CHECKBOX_GRID','DATE','DATETIME','TIME','DURATION'].includes(type)) n.required = item.isRequired();
  if (['MULTIPLE_CHOICE','CHECKBOX','LIST'].includes(type)) {
    n.choices = item.getChoices().map(function(c) {
      const option = {value:c.getValue()};
      if (type === 'MULTIPLE_CHOICE') {
        const page = c.getGotoPage(), action = c.getPageNavigationType();
        if (page) option.goToSectionId = String(page.getId());
        else if (action) option.goToAction = String(action);
      }
      return option;
    });
    if (type !== 'LIST') n.other = item.hasOtherOption();
  }
  if (['GRID','CHECKBOX_GRID'].includes(type)) {n.rows = item.getRows();n.columns = item.getColumns();}
  if (type === 'SCALE') {n.bounds=[item.getLowerBound(),item.getUpperBound()];n.labels=[item.getLeftLabel() || '',item.getRightLabel() || ''];}
  if (['DATE','DATETIME'].includes(type)) n.includesYear = item.includesYear();
  if (type === 'PAGE_BREAK') {
    const page = item.getGoToPage();n.navigation = page ? {goToSectionId:String(page.getId())} : {goToAction:String(item.getPageNavigationType() || 'CONTINUE')};
  }
  if (type === 'IMAGE') {const blob=item.getImage();n.imageHash=blob ? adminDigest_(blob.getBytes()) : '';}
  if (['IMAGE','VIDEO'].includes(type)) {n.width=item.getWidth();n.alignment=String(item.getAlignment());}
  return result;
}

function publishedPermissions_(id) {
  const permissions = []; let token;
  do {
    const options = { includePermissionsForView: 'published', fields: 'nextPageToken,permissions(id,type,role,view,emailAddress,domain,deleted)', pageSize: 100 };
    if (token) options.pageToken = token;
    const page = Drive.Permissions.list(id, options);
    (page.permissions || []).forEach(function(p) { if (!p.deleted && p.view === 'published') permissions.push(p); });
    token = page.nextPageToken;
  } while (token);
  return permissions;
}

function validateResponderAccess_(permissions, policy, students, collectsEmail) {
  if (collectsEmail !== true) throw recoveryError_('EMAIL_COLLECTION', 'フォームのメール収集を有効にしてください。');
  const allowed = permissions.filter(function(p) { return p.view === 'published'; });
  const norm = function(v) { return String(v || '').toLowerCase(); };
  if (!allowed.length || allowed.some(function(p) {
    return p.role !== 'reader' || (p.type === 'domain' ? !policy.domains.includes(norm(p.domain)) : p.type === 'user' ? !policy.emails.includes(norm(p.emailAddress)) && !policy.domains.includes(norm(p.emailAddress).split('@')[1]) : true);
  })) throw recoveryError_('ACCESS_REVIEW', '指定外または確認できない回答者権限があります。回答範囲を確認してください。');
  if (!students.length || students.some(function(email) {
    return !allowed.some(function(p) { return p.type === 'domain' ? norm(p.domain) === norm(email).split('@')[1] : norm(p.emailAddress) === norm(email); });
  })) throw recoveryError_('ACCESS_ROSTER', '対象クラスの生徒全員に回答権限がありません。生徒一覧と回答範囲を確認してください。');
  return true;
}

function managedRoster_(courseId, context) {
  const values = context && context.rosterValues || adminSheetValues_(getStudentSheet_());
  if(context)context.rosterValues=values;
  const map = sheetHeaderMap_('students',values[0] || []);
  if (['Email address','Name','Course ID'].some(function(k) { return !(k in map); })) throw recoveryError_('ROSTER_FETCH', '生徒一覧を取得してください。');
  // 除外者は権限確認・氏名補完の対象にしない。氏名競合は既存の補完処理で空欄のまま残す。
  return values.slice(1).filter(function(row) { return String(row[map['Course ID']]) === courseId && String(row[map['Exclude (1)']]||'').trim()!=='1'; }).map(function(row) {
    return { email: String(row[map['Email address']] || '').trim().toLowerCase(), name: String(row[map['Name']] || '').trim() };
  }).filter(function(student) { return !!student.email; });
}

function previewFormSetup(raw, expectedConfigRevision) {
  return withAppLock_(function() { return previewFormSetupUnlocked_(raw, expectedConfigRevision); });
}

function previewFormSetupUnlocked_(raw, expectedConfigRevision) {
  const config = getConfig_();
  if (expectedConfigRevision !== getConfigRevision_(config)) throw recoveryError_('PREVIEW_STALE', '設定が更新されました。状態を更新してください。');
  const input = normalizeFormSetup_(raw), ss = getAppSpreadsheet_();
  const records=getManagedRecords_(),common=records.find(r=>r.id==='columns:common');
  if(common){
    assertManagedOwner_(common);
    if(common.pending)throw recoveryError_('COLUMN_RESUME', '列の設定が途中です。列の設定を再開してください。');
    if(input.additionalColumns && !input.additionalColumns.length){
      input.additionalColumns=common.headers.map(header=>({header,choices:[]}));
      input.inheritColumns=true;
    }
  }
  managedSourceConfig_(input, config);
  const template = FormApp.openById(input.templateId);
  if (!template.supportsAdvancedResponderPermissions()) throw recoveryError_('ACCESS_PUBLISH', 'ひな形を新しい公開方式のフォームへ更新してください。');
  if (!template.collectsEmail()) throw recoveryError_('EMAIL_COLLECTION', 'ひな形のメール収集を有効にしてください。');
  DriveApp.getFolderById(input.folderId).getName();
  const labels = new Set(), rosterContext={};
  const targets = getSelectedClassRecords_().map(function(c) {
    const label = input.labels[c.courseId] || c.className;
    const sheetName = input.prefix + ' ' + label;
    if (!label || sheetName.length > 100 || /[\[\]:*?\/\\]/.test(sheetName) || labels.has(sheetName)) throw recoveryError_('TAB_NAME', "回答タブ名が重複または不正です。");
    labels.add(sheetName);
    const title=input.titlePattern.replace(/\{class(?:_label)?\}/g,function(){return label;});
    const named=records.filter(function(r){return r.kind==='form' && r.sheetName===sheetName;});
    const matches=named.filter(function(r){return r.courseId===c.courseId;});
    if(matches.length>1 || named.length && !matches.length)throw recoveryError_('TAB_NAME', "回答タブ名が別の作成記録と重複しています。");
    const existing=matches[0],collision=ss.getSheetByName(sheetName);
    if(existing)assertManagedOwner_(existing);
    if(collision && (!existing || (existing.responseSheetId!=null
      ? String(existing.responseSheetId)!==String(collision.getSheetId())
      : !existing.formId || !collision.getFormUrl() || FormApp.openByUrl(collision.getFormUrl()).getId()!==existing.formId)))throw recoveryError_('TAB_NAME', "回答タブ名が重複または作成記録と一致しません。");
    const target={courseId:c.courseId,className:c.className,label:label,sheetName:sheetName,
      title:title,materialTitle:input.materialTitlePattern.replace(/\{class(?:_label)?\}/g,function(){return label;}),action:'create'};
    if(existing) {
      target.recordId=existing.id;target.recordRevision=existing.revision;target.title=existing.title;target.materialTitle=existing.materialTitle;
      if(['registered','published','scheduled','draft','deleted'].includes(existing.stage))target.action='skip';
      else if(existing.stage==='creating')target.action=managedFormCopyMatches_(existing).length?'reconcile':'recreate';
      else if(['pending','created','linking','linked'].includes(existing.stage))target.action='resume';
      else throw recoveryError_('FORM_GATE', "作成・投稿結果を一覧から照合してください。");
    }
    if(target.action==='skip')target.students=existing.students||[];
    else {
      const students=managedRoster_(c.courseId,rosterContext);
      if (!students.length) throw recoveryError_('ROSTER_FETCH', "生徒一覧を取得してください。");
      const policy=existing?existing.input.policy:input.policy;
      const outside=students.some(function(s) {return !policy.emails.includes(s.email) && !policy.domains.includes(s.email.split('@')[1]);});
      if(outside)throw recoveryError_('ACCESS_ROSTER', "生徒を回答許可の範囲に含めてください。");
      target.students=students.map(function(s){return s.email;}).sort();
    }
    return target;
  });
  if(targets.some(t=>t.action==='create'))distributionLanguage_(ss);
  const preview = { input: input, targets: targets, configRevision: expectedConfigRevision,
    templateRevision: DriveApp.getFileById(input.templateId).getLastUpdated().toISOString(), ownerSpreadsheetId:ss.getId() };
  preview.fingerprint = adminDigest_(preview);
  return preview;
}

function beginFormSetup(raw, expectedRevision, fingerprint) {
  return withAppLock_(function() {
    const records=getManagedRecords_();
    let batch=records.find(function(r){return r.kind==='batch'&&r.requestFingerprint===fingerprint;});
    if(batch)assertManagedOwner_(batch);
    else {
      const p = previewFormSetupUnlocked_(raw, expectedRevision);
      if (p.fingerprint !== fingerprint) throw recoveryError_('PREVIEW_STALE', 'プレビュー後に設定が更新されました。再確認してください。');
      // 全件が既存の履歴なら、設定や履歴行を増やさず同じフォームを返す。
      if(p.targets.every(function(t){return !!t.recordId;}))return p.targets.map(function(t){return records.find(function(r){return r.id===t.recordId;});});
      batch=saveManagedRecord_({id:Utilities.getUuid(),kind:'batch',input:p.input,targets:p.targets,stage:'prepared',requestFingerprint:fingerprint});
    }
    return batch.targets.map(function(t) {
      if(t.recordId){
        const linked=records.find(function(r){return r.id===t.recordId;});
        if(!linked)throw recoveryError_('FORM_RECORD', '管理対象の記録がありません。作成内容を再確認してください。');
        assertManagedOwner_(linked);return linked;
      }
      const id=batch.id+':'+t.courseId,existing=records.find(function(r){return r.id===id;});
      if(existing){assertManagedOwner_(existing);return existing;}
      const target=Object.assign({},t);delete target.action;
      return saveManagedRecord_(Object.assign(target,{id:id,kind:'form',jobId:batch.id,input:batch.input,stage:'pending',requestFingerprint:fingerprint},batch.input.deferMaterialSettings?{materialSettingsSaved:false}:{}));
    });
  });
}

function ensureCopiedResponderPolicy_(record) {
  const allowed = record.input.policy;
  const current = publishedPermissions_(record.formId);
  current.forEach(function(p) {
    const keep = p.role === 'reader' && (p.type === 'domain' ? allowed.domains.includes(String(p.domain).toLowerCase()) : p.type === 'user' && allowed.emails.includes(String(p.emailAddress).toLowerCase()));
    if (!keep) Drive.Permissions.remove(record.formId, p.id);
  });
  const desired = allowed.domains.map(function(domain) {return {type:'domain',domain:domain};}).concat(allowed.emails.map(function(email) {return {type:'user',emailAddress:email};}));
  desired.forEach(function(p) {
    if (!current.some(function(old) {return old.role==='reader' && old.type===p.type && (p.type==='domain' ? old.domain===p.domain : old.emailAddress===p.emailAddress);})) {
      Drive.Permissions.create(Object.assign({role:'reader',view:'published'},p),record.formId,{sendNotificationEmail:false});
    }
  });
}

function managedAnswerSheet_(record, context) {
  const ss = getAppSpreadsheet_();
  const sheets = context && context.sheets || ss.getSheets();
  if(context)context.sheets=sheets;
  if (record.responseSheetId != null) {
    const found = sheets.find(function(s) { return String(s.getSheetId()) === String(record.responseSheetId); });
    if (found) return found;
    throw recoveryError_('TAB_ID', '登録済み回答タブが見つかりません。');
  }
  const matches = function(sheet) {
    const url = sheet.getFormUrl();
    return url && FormApp.openByUrl(url).getId() === record.formId;
  };
  if(!context||!context.priorSheetIds)return sheets.find(matches);
  const existing=[];
  for(const sheet of sheets) {
    if(context.priorSheetIds.has(sheet.getSheetId()))existing.push(sheet);
    else if(matches(sheet))return sheet;
  }
  return existing.find(matches);
}

function managedDestinationId_(form) {
  try {return form.getDestinationId();}
  catch (error) {
    // 複製直後の未接続は正常。GASの英語・日本語環境どちらでも回答先の接続へ進む。
    if (/^(?:Exception: )?(?:The form currently has no response destination\.?|フォームに応答先がありません。?)$/.test(String(error.message || error))) return '';
    throw error;
  }
}

function prepareFormTarget(id, expectedRevision) {
  return withAppLock_(function() {
    const r = loadManagedRecord_(id,expectedRevision);
    if (['registered','published','scheduled','draft','deleted'].includes(r.stage)) return r;
    if (r.stage === 'creating') throw recoveryError_('FORM_FIND', 'フォーム作成結果が未確認です。Driveを確認し、作成済みフォームIDを照合してください。');
    if (r.stage === 'pending') {
      distributionLanguage_();
      r.templateItems = managedFormSyncItems_(FormApp.openById(r.input.templateId));
      r.stage='creating';saveManagedRecord_(r);
      const copy = Drive.Files.copy({name:r.title,parents:[r.input.folderId],appProperties:{turretRecord:r.id,turretScript:ScriptApp.getScriptId()}},r.input.templateId,{fields:'id'});
      if(!copy||!copy.id)throw recoveryError_('FORM_FIND', '作成したフォームIDを確認できません。作成結果の照合が必要です。');
      r.formId=copy.id;r.stage='created';saveManagedRecord_(r);
    }
    const form=FormApp.openById(r.formId);
    if (!form.supportsAdvancedResponderPermissions()) throw recoveryError_('ACCESS_PUBLISH', 'フォームの公開方式を確認してください。');
    form.setPublished(false);
    if (r.stage==='created') {
      form.setTitle(r.title);ensureCopiedResponderPolicy_(r);
      r.stage='linking';saveManagedRecord_(r);
    }
    const answerContext={};
    if (r.stage==='linking') {
      const destination=managedDestinationId_(form);
      const ss=getAppSpreadsheet_();
      if (destination && destination!==ss.getId()) throw recoveryError_('TAB_ID', '回答先が別のスプシです。フォームの設定を確認してください。');
      if (!destination) {
        answerContext.priorSheetIds=new Set(ss.getSheets().map(function(sheet){return sheet.getSheetId();}));
        form.setDestination(FormApp.DestinationType.SPREADSHEET,ss.getId());
      }
      r.stage='linked';saveManagedRecord_(r);
    }
    const sheet=managedAnswerSheet_(r,answerContext);
    if (!sheet) {r.lastError='WAIT_RESPONSE_TAB';return saveManagedRecord_(r);}
    r.responseSheetId=sheet.getSheetId();
    const collision=getAppSpreadsheet_().getSheetByName(r.sheetName);
    if (collision && collision.getSheetId()!==sheet.getSheetId()) throw recoveryError_('TAB_NAME', '同名の回答タブがあります。');
    if (sheet.getName()!==r.sheetName) sheet.setName(r.sheetName);
    const headers=sheet.getRange(1,1,1,Math.max(1,sheet.getLastColumn())).getDisplayValues()[0];
    if (!headers.includes(r.input.emailHeader)) throw recoveryError_('COLUMN_REQUIRED', "回答タブにメール列がありません。列名を確認してください。");
    if (new Set(headers.filter(Boolean)).size!==headers.filter(Boolean).length) throw recoveryError_('COLUMN_NAME', 'フォームの質問見出しが重複しています。');
    resolveColumns_(operationSchema_(),headers,{emailHeader:r.input.emailHeader});
    const custom = managedCustomColumns_(r.input);
    const legacyAdditional=[r.input.nameHeader].concat(custom.map(function(c) { return c.header; }), [r.input.statusHeader]);
    const legacyTail=r.baseColumnCount && JSON.stringify(headers.slice(r.baseColumnCount,r.baseColumnCount+legacyAdditional.length))===JSON.stringify(legacyAdditional);
    const additional=legacyTail?legacyAdditional:[r.input.nameHeader].concat(custom.map(function(c) { return c.header; }), [headers[managementIndex_(headers)]||operationSchema_().management,r.input.statusHeader]);
    if (!r.baseColumnCount) {
      if (additional.some(function(h){return headers.includes(h);})) throw recoveryError_('COLUMN_NAME', '追加列と質問名が重複しています。');
      r.baseColumnCount=headers.length;r.baseHeaders=headers;saveManagedRecord_(r);
    }
    if(r.baseHeaders && JSON.stringify(headers.slice(0,r.baseColumnCount))!==JSON.stringify(r.baseHeaders))throw recoveryError_('COLUMN_REQUIRED', '準備中にフォームの質問列が変更されました。回答タブを確認してください。');
    if(sheet.getMaxColumns()<r.baseColumnCount+additional.length)sheet.insertColumnsAfter(sheet.getMaxColumns(),r.baseColumnCount+additional.length-sheet.getMaxColumns());
    const tail=sheet.getRange(1,r.baseColumnCount+1,1,additional.length).getDisplayValues()[0];
    if (tail.some(function(h,i){return h && h!==additional[i];})) throw recoveryError_('COLUMN_REQUIRED', '追加列の配置が変わっています。');
    sheet.getRange(1,r.baseColumnCount+1,1,additional.length).setValues([additional.map(managedLiteral_)]);
    if(legacyTail)scoringManagementColumn_(sheet,true,r.input.statusHeader);
    custom.forEach(function(column,i) {
      if (!column.choices.length) return;
      const rule=SpreadsheetApp.newDataValidation().requireValueInList(column.choices,true).setAllowInvalid(false).build();
      sheet.getRange(2,r.baseColumnCount+2+i,Math.max(1,sheet.getMaxRows()-1),1).setDataValidation(rule);
    });
    if (r.templateItems && !r.formSync) {
      r.formSync = captureManagedFormSync_(r,managedFormSyncItems_(form),managedSheetHeaders_(sheet));
      delete r.templateItems;saveManagedRecord_(r);
    }
    registerManagedSource_(r);
    installManagedNameFormula_(r,sheet);
    r.nameFormulaVersion=1;
    ensureManagedResponseTrigger_();
    r.stage='registered';r.lastError='';r.formUrl=form.getPublishedUrl();r.formEditUrl=form.getEditUrl();
    return saveManagedRecord_(r);
  });
}

/** 照合と作成確認で同じ検索条件を使い、検索未完了を未作成と取り違えない。 */
function managedFormCopyMatches_(record) {
  const marker=record.id.replace(/'/g,"\\'");
  const files=Drive.Files.list({q:"trashed = false and appProperties has { key='turretRecord' and value='"+marker+"' }",fields:'files(id,appProperties),nextPageToken,incompleteSearch',pageSize:100,includeItemsFromAllDrives:true,supportsAllDrives:true});
  const matches=(files.files||[]).filter(function(f){return f.appProperties && f.appProperties.turretScript===ScriptApp.getScriptId();});
  if(files.nextPageToken || files.incompleteSearch || matches.length>1)throw recoveryError_('FORM_FIND', '作成結果の検索が未完了、または複数のフォームが見つかりました。一意に確認できないため再作成しません。Driveを確認してから再度照合してください。');
  if(!matches.length && record.formId)throw recoveryError_('FORM_FIND', '保存済みのフォームIDがあります。再作成せず、Driveのフォームを確認してください。');
  return matches;
}

function reconcileManagedForm(id, expectedRevision, recreateMissing) {
  return withAppLock_(function() {
    const r=loadManagedRecord_(id,expectedRevision);
    if (r.kind!=='form') throw recoveryError_('FORM_RECORD', 'フォームの作成記録ではありません。');
    if (r.stage!=='creating') return r;
    if (recreateMissing===true && (!expectedRevision || r.copyNotFound!==true)) throw recoveryError_('FORM_FIND', '先に作成結果を照合し、最新の状態で再作成を確認してください。');
    const matches=managedFormCopyMatches_(r);
    if(!matches.length) {
      // 検索結果が遅れて反映される場合があるため、0件でも自動では作り直さない。
      if(recreateMissing===true) {
        r.stage='pending';delete r.copyNotFound;r.lastError='';
      } else {
        r.copyNotFound=true;
        r.lastError='FORM_NOT_FOUND';
      }
      return saveManagedRecord_(r);
    }
    FormApp.openById(matches[0].id).setPublished(false);
    r.formId=matches[0].id;r.stage='created';delete r.copyNotFound;r.lastError='';return saveManagedRecord_(r);
  });
}

function registerManagedSource_(r) {
  const config=managedSourceConfig_(r.input,getConfig_()), ss=getAppSpreadsheet_();
  if (!config.formSources.some(function(s){return s.id===ss.getId();})) config.formSources.push({id:ss.getId(),url:'https://docs.google.com/spreadsheets/d/'+ss.getId()+'/edit',courseId:''});
  if (!config.formSheetNamePrefix.includes(r.input.prefix)) config.formSheetNamePrefix.push(r.input.prefix);
  applyConfigDraft_(config,getConfigRevision_(getConfig_()));
  updateMappingSheet_([[ss.getId(),ss.getName(),r.sheetName,r.className,r.courseId,text_(operationSchema_(ss).language,'sheet.mappingCreated')]]);
}

function managedLiteral_(value) { return /^[=+\-@]/.test(String(value)) ? "'"+value : value; }

/** Classroom と同じ規則でトピック名を比較する。空欄はトピックなし。 */
function managedTopicName_(value) {
  if(typeof value!=='string')throw recoveryError_('TOPIC_NAME', 'トピックの入力を確認してください。');
  const name=value.trim().replace(/\s+/g,' ');
  if(name.length>100)throw recoveryError_('TOPIC_NAME', 'トピック名は100文字以内で指定してください。');
  return name;
}

/** 全ページを取得し、不完全な一覧や同名の重複を作成判断に使わない。 */
function managedMaterialTopics_(courseId, context) {
  const key=String(courseId);
  if(context&&context.topics&&Object.prototype.hasOwnProperty.call(context.topics,key))return context.topics[key];
  ScriptApp.requireScopes(ScriptApp.AuthMode.FULL,['https://www.googleapis.com/auth/classroom.topics']);
  const topics=[],ids=new Set(),names=new Set(),tokens=new Set();let token;
  do {
    const options={pageSize:100};if(token)options.pageToken=token;
    const page=Classroom.Courses.Topics.list(key,options);
    if(!page||typeof page!=='object'||page.topic!=null&&!Array.isArray(page.topic))throw recoveryError_('TOPIC_NAME', 'トピック一覧を確認できません。再読み込みしてください。');
    (page.topic||[]).forEach(function(topic){
      if(!topic||typeof topic.topicId!=='string'||!topic.topicId||typeof topic.name!=='string'||topic.courseId!=null&&String(topic.courseId)!==key)throw recoveryError_('TOPIC_NAME', 'トピック一覧の形式を確認できません。');
      const name=managedTopicName_(topic.name);
      if(!name||ids.has(topic.topicId)||names.has(name))throw recoveryError_('TOPIC_DUP', 'トピック名またはIDが重複しています。Classroomで一意にしてから再確認してください。');
      ids.add(topic.topicId);names.add(name);topics.push({topicId:topic.topicId,name:name});
    });
    token=page.nextPageToken;
    if(token&&(typeof token!=='string'||tokens.has(token)))throw recoveryError_('TOPIC_NAME', 'トピック一覧の続きが不正です。再読み込みしてください。');
    if(token)tokens.add(token);
  }while(token);
  if(context){if(!context.topics)context.topics=Object.create(null);context.topics[key]=topics;}
  return topics;
}

function getManagedMaterialTopics() {
  return withAppLock_(function(){
    const ss=getAppSpreadsheet_(),sheet=ss.getSheetByName(operationSchema_(ss).names.classes);
    if(!sheet||sheet.getLastRow()<2)throw recoveryError_('CLASS_SELECT', '先に対象クラスを選択してください。');
    // 一覧の読み込みではシートやフィルターを作成しない。
    const first=sheet.getRange(2,1,sheet.getLastRow()-1,3).getDisplayValues().find(function(row){return String(row[1]||'').trim()&&String(row[2]||'').trim()==='1';});
    if(!first)throw recoveryError_('CLASS_SELECT', '先に対象クラスを選択してください。');
    const courseId=String(first[1]).trim();
    return {courseId:courseId,courseName:String(first[0]||'').trim(),topics:managedMaterialTopics_(courseId,{})};
  });
}

function managedTopicJournalKey_(courseId,name) {
  return 'TURRET_MATERIAL_TOPIC_'+adminDigest_([ScriptApp.getScriptId(),String(courseId),name]);
}

function managedSettingsFingerprint_(r,changes,snapshot,savingMaterial,registerCommon) {
  return adminDigest_(managedCanonicalSnapshot_([r,changes,snapshot].concat(savingMaterial?[true]:[]).concat(registerCommon?[true]:[])));
}

/** 作成前に共有の記録を残し、通信結果が不明なときは再作成せず一覧で照合する。 */
function resolveManagedSettingsTopic_(r) {
  const plan=r.settingsUpdate.plan,topic=plan.topic;
  if(!topic)return;
  if(!topic.name){plan.materialPatch.topicId='';return;}
  const props=PropertiesService.getScriptProperties(),key=managedTopicJournalKey_(r.courseId,topic.name);
  const saved=props.getProperty(key),journal=saved?JSON.parse(saved):null;
  const current=managedMaterialTopics_(r.courseId,{}).find(function(t){return t.name===topic.name;});
  if(current) {
    // 既に選んだIDの置換・削除は別のトピックへの変更なので自動追従しない。
    if(topic.topicId&&topic.topicId!==current.topicId)throw recoveryError_('TOPIC_NAME', 'トピックが更新されています。Classroomのトピックを確認してください。');
    topic.topicId=current.topicId;plan.materialPatch.topicId=current.topicId;
    if(journal&&journal.state==='creating')props.setProperty(key,JSON.stringify({state:'created',courseId:String(r.courseId),name:topic.name,topicId:current.topicId}));
    saveManagedRecord_(r);return;
  }
  if(topic.topicId)throw recoveryError_('TOPIC_NAME', '選択したトピックが見つかりません。Classroomのトピックを確認してください。');
  if(!topic.missing||topic.createMissingApproved!==true)throw recoveryError_('TOPIC_CONFIRM', 'トピック作成の確認が必要です。');
  if(journal)throw recoveryError_('TOPIC_FIND', 'トピックの作成結果が未確認です。Classroomで同名トピックを確認し、設定の更新を再開してください。自動では再作成しません。');
  props.setProperty(key,JSON.stringify({state:'creating',courseId:String(r.courseId),name:topic.name}));
  const created=Classroom.Courses.Topics.create({name:topic.name},String(r.courseId));
  if(!created||typeof created.topicId!=='string'||!created.topicId||managedTopicName_(created.name)!==topic.name||created.courseId!=null&&String(created.courseId)!==String(r.courseId))throw recoveryError_('TOPIC_FIND', '作成したトピックを確認できません。設定の更新を再開して結果を照合してください。');
  props.setProperty(key,JSON.stringify({state:'created',courseId:String(r.courseId),name:topic.name,topicId:created.topicId}));
  topic.topicId=created.topicId;plan.materialPatch.topicId=created.topicId;saveManagedRecord_(r);
}

/** 既存回答の識別に使うタブ名・列名は固定し、指定された設定だけを変更する。 */
function managedSettingsPlan_(r, changes) {
  if (!changes || typeof changes !== 'object' || Array.isArray(changes)) throw recoveryError_('POST_EDIT', '変更する設定がありません。');
  const keys=Object.keys(changes), allowed=['titlePattern','materialTitlePattern','description','topicName','topicChange','domains','emails','labels'];
  if (!keys.length || keys.some(function(k){return !allowed.includes(k);})) throw recoveryError_('POST_EDIT', '変更できない設定が含まれています。');
  if(keys.includes('topicChange')&&typeof changes.topicChange!=='boolean')throw recoveryError_('TOPIC_NAME', 'トピックの変更指定を確認してください。');
  const topicChanged=changes.topicChange===true;
  if(topicChanged&&!keys.includes('topicName'))throw recoveryError_('TOPIC_NAME', 'トピックの入力を確認してください。');
  const input=JSON.parse(JSON.stringify(r.input)), result={input:input,label:r.label||r.className,title:r.title,materialTitle:r.materialTitle,changes:[],changeFields:[],changeValues:[]};
  function change(field,label,before,after){if(before===after||Array.isArray(before)&&JSON.stringify(before)===JSON.stringify(after))return;result.changeFields.push(field);result.changeValues.push([before||'',after||'']);const display=v=>(Array.isArray(v)?v.join('、'):v)||'（空欄）';result.changes.push(label+'：'+display(before)+' → '+display(after));}
  keys.filter(function(k){return k!=='labels'&&k!=='topicChange';}).forEach(function(k){
    if(typeof changes[k]!=='string' || changes[k].length>(k==='description'?5000:k==='domains'||k==='emails'?5000:150))throw recoveryError_('FORM_FIELDS', "入力を確認してください。");
    if(k==='titlePattern' && !/\{class(?:_label)?\}/.test(changes[k]))throw recoveryError_('FORM_PATTERN', 'フォーム名に {class_label} を含めてください。');
    if(!['domains','emails'].includes(k)){
      const value=k==='topicName'?managedTopicName_(changes[k]):changes[k].trim();
      // 旧画面が送る空欄・古い値では、Classroom 側の手動設定を変更しない。
      if(k==='topicName'&&!topicChanged)return;
      change(k,{titlePattern:'フォーム名',materialTitlePattern:'資料タイトル',description:'資料の本文',topicName:'トピック'}[k],k==='topicName'?(input[k]||''):input[k],value);input[k]=value;
    }
  });
  if(Object.prototype.hasOwnProperty.call(changes,'labels')){
    if(!changes.labels || typeof changes.labels!=='object' || Array.isArray(changes.labels) || Object.values(changes.labels).some(function(v){return typeof v!=='string'||!v.trim()||v.length>100;}))throw recoveryError_('POST_TITLE', 'クラスの表記を確認してください。');
    if(Object.prototype.hasOwnProperty.call(changes.labels,r.courseId)){
      result.label=changes.labels[r.courseId].trim();change('labels','クラスの表記',r.label||r.className,result.label);input.labels=Object.assign({},input.labels);input.labels[r.courseId]=result.label;
    }
  }
  function title(pattern){return String(pattern||'').replace(/\{class(?:_label)?\}/g,function(){return result.label;});}
  if(keys.includes('titlePattern') || result.label!==(r.label||r.className))result.title=title(input.titlePattern);
  if(keys.includes('materialTitlePattern') || result.label!==(r.label||r.className))result.materialTitle=title(input.materialTitlePattern);
  if(!result.title || result.title.length>300 || !result.materialTitle || result.materialTitle.length>300)throw recoveryError_('POST_TITLE', '展開後のタイトルを確認してください。');
  if(keys.includes('domains')||keys.includes('emails')){
    function list(k){return Object.prototype.hasOwnProperty.call(changes,k)?Array.from(new Set(changes[k].split(/[\s,、]+/).map(function(v){return v.toLowerCase();}).filter(Boolean))):input.policy[k].slice();}
    const policy={domains:list('domains'),emails:list('emails')};
    if(!policy.domains.length&&!policy.emails.length || policy.domains.some(function(d){return !/^[a-z0-9.-]+\.[a-z]{2,}$/.test(d)||['gmail.com','googlemail.com'].includes(d);}) || policy.emails.some(function(e){return !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(e);}))throw recoveryError_('RESPONDERS', '回答者の指定が不正です。学校ドメインまたは個別メールを指定してください。');
    ['domains','emails'].forEach(function(k){change(k,k==='domains'?'回答許可ドメイン':'回答許可メール',input.policy[k],policy[k]);});input.policy=policy;
  }
  result.formTitleChanged=result.title!==r.title;
  result.policyChanged=JSON.stringify(input.policy)!==JSON.stringify(r.input.policy);
  result.materialPatch={};
  // 保存記録と同じ入力も、Classroom 側の現在値と照合する。
  result.materialFields=keys.filter(function(k){return k==='materialTitlePattern'||k==='description';}).map(function(k){return k==='materialTitlePattern'?'title':'description';});
  if(topicChanged){result.topicChange=true;result.topic={courseId:String(r.courseId),name:input.topicName,topicId:'',missing:false};}
  if(result.materialTitle!==r.materialTitle)result.materialPatch.title=result.materialTitle;
  if(input.description!==r.input.description)result.materialPatch.description=input.description;
  return result;
}

function assertManagedSettingsEditable_(r) {
  assertManagedOwner_(r);
  if(r.kind!=='form'||!['registered','published','scheduled','draft','deleted'].includes(r.stage))throw recoveryError_('FORM_GATE', 'フォームの準備と投稿結果の照合を完了してください。');
  if(r.formUpdate||r.columnSetup||r.settingsUpdate)throw recoveryError_('UPDATE_GATE', '更新が途中です。フォーム・列・設定の更新を再開して完了してください。');
}

function managedSettingsAccess_(r, policy, context) {
  const students=managedRoster_(r.courseId,context).map(function(s){return s.email;});
  if(!students.length||students.some(function(email){return !policy.emails.includes(email)&&!policy.domains.includes(email.split('@')[1]);}))throw recoveryError_('ACCESS_ROSTER', '対象クラスの生徒全員を回答許可の範囲に含めてください。');
  return students.sort();
}

function managedSettingsSnapshot_(r, plan, context) {
  const snapshot={};
  if(plan.topic){
    const found=plan.topic.name?managedMaterialTopics_(r.courseId,context).find(function(t){return t.name===plan.topic.name;}):null;
    plan.topic.topicId=found?found.topicId:'';plan.topic.missing=!!plan.topic.name&&!found;
    plan.materialPatch.topicId=plan.topic.topicId;snapshot.topic=Object.assign({},plan.topic);
  }
  if(plan.formTitleChanged){snapshot.formTitle=FormApp.openById(r.formId).getTitle();snapshot.fileName=DriveApp.getFileById(r.formId).getName();}
  if(plan.policyChanged){
    const form=FormApp.openById(r.formId);
    if(!form.collectsEmail())throw recoveryError_('EMAIL_COLLECTION', 'フォームのメール収集を有効にしてください。');
    snapshot.students=managedSettingsAccess_(r,plan.input.policy,context);snapshot.accepting=form.isAcceptingResponses();
    snapshot.permissions=publishedPermissions_(r.formId).map(managedCanonicalSnapshot_).sort(function(a,b){return JSON.stringify(a).localeCompare(JSON.stringify(b));});
    if(snapshot.permissions.some(function(p){return p.role!=='reader';}))throw recoveryError_('ACCESS_REVIEW', '回答者権限を安全に変更できません。フォーム画面で権限を確認してください。');
  }
  const materialFields=Array.from(new Set(Object.keys(plan.materialPatch).concat(plan.materialFields||[])));
  if(r.materialId&&r.stage!=='deleted'&&materialFields.length){
    const post=Classroom.Courses.CourseWorkMaterials.get(r.courseId,r.materialId);
    if(!post||String(post.id)!==String(r.materialId)||!['DRAFT','PUBLISHED'].includes(post.state))throw recoveryError_('POST_CHECK', '資料の投稿状態を確認してください。');
    snapshot.material={};materialFields.forEach(function(k){snapshot.material[k]=post[k]||'';});
    (plan.materialFields||[]).forEach(function(k){
      const desired=k==='title'?plan.materialTitle:plan.input.description;
      if(snapshot.material[k]!==desired){
        if(!Object.prototype.hasOwnProperty.call(plan.materialPatch,k)){
          plan.changeFields.push(k==='title'?'remoteTitle':'remoteBody');
          plan.changeValues.push([snapshot.material[k]||'',desired||'']);
          plan.changes.push((k==='title'?'Classroom の資料タイトル':'Classroom の資料本文')+'：'+(snapshot.material[k]||'（空欄）')+' → '+(desired||'（空欄）'));
        }
        plan.materialPatch[k]=desired;
      }
    });
    // ローカルに名前がなくても、実際に解除する手動トピックを確認画面に示す。
    if(plan.topic&&!plan.topic.name&&!r.input.topicName&&snapshot.material.topicId){
      plan.changeFields.push('topicName');
      plan.changeValues.push([snapshot.material.topicId,'']);
      plan.changes.push('トピック：Classroom トピックID '+snapshot.material.topicId+' → （空欄）');
    }
  }
  return snapshot;
}

function previewManagedFormSettings(raw) {
  return withAppLock_(function(){
    if(!raw||!Array.isArray(raw.targets)||!raw.targets.length||raw.targets.length>100||new Set(raw.targets.map(function(t){return t&&t.id;})).size!==raw.targets.length)throw recoveryError_('FORM_BATCH', '対象フォームを1〜100件選択してください。');
    const records=getManagedRecords_(),context={};
    return {targets:raw.targets.map(function(t){
      const r=records.find(function(r){return r.id===t.id;});if(!r)throw recoveryError_('RECORD_READ', '管理対象の記録がありません。');assertManagedSettingsEditable_(r);
      if(typeof t.revision!=='string'||r.revision!==t.revision)throw recoveryError_('PREVIEW_STALE', '記録が更新されました。編集を開き直してください。');
      const plan=managedSettingsPlan_(r,raw.changes),snapshot=managedSettingsSnapshot_(r,plan,context);
      const savingMaterial=raw.saveMaterialSettings===true;
      const registerCommon=raw.registerCommonMaterial===true;
      if(registerCommon&&!savingMaterial)throw new Error('共通文面は投稿設定の保存と同時に登録してください。');
      if(savingMaterial)assertManagedMaterialSettingsPatch_(raw.changes);
      return {id:r.id,label:r.label||r.className,changes:plan.changes,changeFields:plan.changeFields,changeValues:plan.changeValues,changed:savingMaterial||plan.changes.length>0||!!plan.topic,
        missingTopic:plan.topic&&plan.topic.missing?{courseId:String(r.courseId),className:r.className||r.label||'',name:plan.topic.name}:null,
        fingerprint:managedSettingsFingerprint_(r,raw.changes,snapshot,savingMaterial,registerCommon)};
    })};
  });
}

function assertManagedMaterialSettingsPatch_(changes) {
  if(!changes||typeof changes!=='object'||Array.isArray(changes)||!Object.keys(changes).length||
    Object.keys(changes).some(function(k){return !['materialTitlePattern','description','topicName','topicChange'].includes(k);}))throw recoveryError_('POST_EDIT', '投稿設定では投稿タイトル・投稿文・トピックだけを保存してください。');
}

function runManagedMaterialSettingsBatch(targets, changes) {
  if(!Array.isArray(targets)||!targets.length||targets.length>10)throw new Error('一括登録の対象を1〜10件指定してください。');
  const ids=new Set();
  targets.forEach(function(target){
    if(!target||typeof target.id!=='string'||!target.id||typeof target.fingerprint!=='string'||!target.fingerprint||typeof target.createMissingTopic!=='boolean'||ids.has(target.id))throw new Error('一括登録の対象または確認内容が不正です。');
    ids.add(target.id);
  });
  assertManagedMaterialSettingsPatch_(changes);
  return {results:targets.map(function(target){
    try{return {id:target.id,record:runManagedFormSettings(target.id,changes,target.fingerprint,true,true,target.createMissingTopic)};}
    catch(error){return {id:target.id,error:recoveryMessage_(error,'SETTINGS_CHECK')};}
  })};
}

function runManagedFormSettings(id, changes, fingerprint, saveMaterialSettings, registerCommonMaterial, createMissingTopics) {
  return withAppLock_(function(){
    const r=loadManagedRecord_(id);assertManagedSettingsEditable_(r);
    const plan=managedSettingsPlan_(r,changes),snapshot=managedSettingsSnapshot_(r,plan,{});
    const savingMaterial=saveMaterialSettings===true;
    const registerCommon=registerCommonMaterial===true;
    if(registerCommon&&!savingMaterial)throw new Error('共通文面は投稿設定の保存と同時に登録してください。');
    if(savingMaterial)assertManagedMaterialSettingsPatch_(changes);
    let matching=managedSettingsFingerprint_(r,changes,snapshot,savingMaterial,registerCommon)===fingerprint;
    // 同じ一括確認に含まれる別フォームが先に作った場合は、元の未作成計画だけを再照合する。
    if(!matching&&createMissingTopics===true&&plan.topic&&plan.topic.topicId){
      const saved=PropertiesService.getScriptProperties().getProperty(managedTopicJournalKey_(r.courseId,plan.topic.name)),journal=saved?JSON.parse(saved):null;
      if(journal&&journal.state==='created'&&journal.topicId===plan.topic.topicId){
        const original=Object.assign({},snapshot,{topic:Object.assign({},snapshot.topic,{topicId:'',missing:true})});
        matching=managedSettingsFingerprint_(r,changes,original,savingMaterial,registerCommon)===fingerprint;
      }
    }
    if(!matching)throw recoveryError_('PREVIEW_STALE', '確認後に設定・フォーム・資料・トピックが更新されました。再確認してください。');
    if(plan.topic&&plan.topic.missing&&createMissingTopics!==true)throw recoveryError_('TOPIC_CONFIRM', '不足するトピックを作成する確認が必要です。');
    if(plan.topic)plan.topic.createMissingApproved=plan.topic.missing&&createMissingTopics===true;
    if(!plan.changes.length&&!savingMaterial&&!plan.topic)return r;
    if(savingMaterial)plan.materialSettingsSaved=true;
    // 共通文面も更新計画に保持し、途中からの再開と画面の再表示で基準を失わない。
    if(registerCommon)plan.materialSettingsBaseline={materialTitlePattern:plan.input.materialTitlePattern,description:plan.input.description||'',topicName:plan.input.topicName||''};
    // 管理記録の更新だけなら、外部操作の再開用記録を作らずに1回で保存する。
    if(savingMaterial&&!plan.topic&&(!snapshot.material||!Object.keys(plan.materialPatch).length)){
      const before=JSON.stringify(r);
      applyManagedFormSettingsRecord_(r,plan);
      r.lastError='';
      return JSON.stringify(r)===before?r:saveManagedRecord_(r);
    }
    if(snapshot.material)ScriptApp.requireScopes(ScriptApp.AuthMode.FULL,['https://www.googleapis.com/auth/classroom.courseworkmaterials']);
    // 表示用の差分は再開に使わない。旧形式の保存済み計画はそのまま読める。
    delete plan.changes;delete plan.changeFields;delete plan.changeValues;
    r.settingsUpdate={plan:plan,snapshot:snapshot,accepting:snapshot.accepting};saveManagedRecord_(r);
    return resumeManagedFormSettingsUnlocked_(r);
  });
}

function resumeManagedFormSettings(id, revision) {
  return withAppLock_(function(){return resumeManagedFormSettingsUnlocked_(loadManagedRecord_(id,revision));});
}

function applyManagedFormSettingsRecord_(r,plan) {
  r.input=plan.input;r.label=plan.label;r.title=plan.title;r.materialTitle=plan.materialTitle;
  if(plan.topic)r.topicId=plan.materialPatch.topicId;
  if(plan.materialSettingsSaved===true)r.materialSettingsSaved=true;
  if(plan.materialSettingsBaseline)r.materialSettingsBaseline=plan.materialSettingsBaseline;
}

/** 書き込み結果が不明でも同じ値の再適用だけで復旧し、手動変更は上書きしない。 */
function resumeManagedFormSettingsUnlocked_(r) {
  if(!r.settingsUpdate)return r;
  const update=r.settingsUpdate,plan=update.plan,before=update.snapshot;
  // 旧版の途中更新はトピックの変更意図を判別できないため、現在の設定を保ったまま再開する。
  if(plan.topic&&plan.topicChange!==true){
    delete plan.topic;delete plan.materialPatch.topicId;
    if(Object.prototype.hasOwnProperty.call(r.input,'topicName'))plan.input.topicName=r.input.topicName;
    else delete plan.input.topicName;
    if(plan.materialSettingsBaseline)plan.materialSettingsBaseline.topicName=plan.input.topicName||'';
    if(before.material){delete before.material.topicId;if(!Object.keys(plan.materialPatch).length)delete before.material;}
    // 再開用の記録を先に更新し、失敗時に旧トピック操作へ戻らないようにする。
    saveManagedRecord_(r);
  }
  resolveManagedSettingsTopic_(r);
  function unchanged(current,old,desired){if(current!==old&&current!==desired)throw recoveryError_('SETTINGS_EXTERNAL', '更新途中に手動変更されています。元の値または確認した値へ戻してから設定の更新を再開してください。');}
  const form=(plan.formTitleChanged||plan.policyChanged)?FormApp.openById(r.formId):null;
  if(plan.formTitleChanged){
    const file=DriveApp.getFileById(r.formId);unchanged(form.getTitle(),before.formTitle,plan.title);unchanged(file.getName(),before.fileName,plan.title);
    form.setTitle(plan.title);file.setName(plan.title);
  }
  if(plan.policyChanged){
    managedSettingsAccess_(r,plan.input.policy,{});
    if(!form.collectsEmail())throw recoveryError_('EMAIL_COLLECTION', 'フォームのメール収集を有効にしてください。');
    const permissions=publishedPermissions_(r.formId),policy=plan.input.policy;
    function identity(p){return [p.type,p.role,p.domain||p.emailAddress||'',p.view].join('|');}
    const original=before.permissions.map(identity),desired=policy.domains.map(function(d){return 'domain|reader|'+d+'|published';}).concat(policy.emails.map(function(e){return 'user|reader|'+e+'|published';}));
    if(permissions.some(function(p){return !original.includes(identity(p))&&!desired.includes(identity(p));}))throw recoveryError_('ACCESS_REVIEW', '更新途中に回答者権限が変更されています。フォーム画面で確認してください。');
    form.setAcceptingResponses(false);
    ensureCopiedResponderPolicy_(Object.assign({},r,{input:plan.input}));
    validateResponderAccess_(publishedPermissions_(r.formId),policy,managedSettingsAccess_(r,policy,{}),true);
  }
  if(before.material&&Object.keys(plan.materialPatch).length){
    const service=Classroom.Courses.CourseWorkMaterials,post=service.get(r.courseId,r.materialId);
    if(!post||String(post.id)!==String(r.materialId)||!['DRAFT','PUBLISHED'].includes(post.state))throw recoveryError_('POST_CHECK', '資料の投稿状態を確認してください。');
    Object.keys(plan.materialPatch).forEach(function(k){unchanged(post[k]||'',before.material[k],plan.materialPatch[k]);});
    const body=Object.assign({},plan.materialPatch);
    // 空のトピックはフィールドを本文から除き、更新マスクだけで解除する。
    if(body.topicId==='')delete body.topicId;
    service.patch(body,r.courseId,r.materialId,{updateMask:Object.keys(plan.materialPatch).join(',')});
  }
  applyManagedFormSettingsRecord_(r,plan);
  saveManagedRecord_(r);
  if(plan.policyChanged){form.setAcceptingResponses(update.accepting===true&&!managedCloseIsDue_(r));r.accepting=form.isAcceptingResponses();}
  delete r.settingsUpdate;r.lastError='';return saveManagedRecord_(r);
}

/** 共通の列設定。回答・採点データは読まず、管理記録と実際の見出しを照合する。 */
function commonColumnState_() {
  const cache={},records=getManagedRecords_(getAppSpreadsheet_(),cache);
  cache.records=records;
  const plan=records.find(r=>r.id==='columns:common');
  if(plan)assertManagedOwner_(plan);
  const targets=records.filter(r=>r.kind==='form' && r.responseSheetId!=null &&
    ['registered','published','scheduled','draft','deleted'].includes(r.stage)).map(r=>{
      assertManagedOwner_(r);
      const sheet=managedAnswerSheet_(r,cache);
      return {r,sheet,headers:managedSheetHeaders_(sheet)};
    });
  const known=new Set(plan ? plan.headers : []);
  targets.forEach(t=>managedCustomColumns_(t.r.input).forEach(c=>{if(c.header)known.add(c.header);}));
  const outputs=scoringOutputHeaders_();
  const revision=adminDigest_([plan && plan.revision,outputs,targets.map(t=>[t.r.id,t.r.revision,t.headers])]);
  return {cache,plan,targets,known,outputs,revision};
}

function scoringOutputHeaders_() {
  const cfg=scoringLegacyApiGetConfig_();
  return Array.from(new Set((cfg.scoreHeaders||[]).concat(cfg.commentHeader,(cfg.ruleOutputSlots||[]).map(s=>s.header)).filter(Boolean)));
}

function assertNoPendingColumns_(records=getManagedRecords_()) {
  if(records.some(r=>r.kind==='column-plan' && r.pending))throw recoveryError_('COLUMN_RESUME', '列の設定が途中です。「列の設定」で再開してください。');
}

function commonColumnHeaders_() {
  const {targets,known,outputs,revision,plan}=commonColumnState_();
  const legacy=targets.filter(t=>t.r.columnSetup).map(t=>({id:t.r.id,revision:t.r.revision,label:t.r.label||t.r.sheetName}));
  const result=targets.length?{headers:[],warnings:[]}:fetchHeadersFromSourcesUnlocked_();
  const headers=new Set(result.headers);
  targets.forEach(t=>t.headers.forEach(h=>headers.add(h)));
  const missing={};
  const possible=targets.length ? outputs.filter(h=>!headers.has(h)&&!targets.some(t=>(t.r.baseHeaders||[]).includes(h))) : [];
  const expected=new Set([...headers,...known,...possible,...getConfig_().fields.map(f=>f.sourceHeader)]);
  expected.forEach(h=>{
    const count=targets.filter(t=>!t.headers.includes(h)).length;
    if(count)missing[h]=count;
  });
  result.headers=Array.from(new Set([...headers,...known,...possible]));
  result.columns={revision,count:targets.length,known:Array.from(known),outputs:possible,missing,legacy,
    pending:plan && plan.pending ? plan.revision : ''};
  return result;
}

function saveCommonColumns_(raw,expected,request) {
  const previous=getConfig_();
  if(expected!==getConfigRevision_(previous))throw recoveryError_('PREVIEW_STALE', '設定が変更されました。再読み込みしてください。');
  validateConfigDraft_(raw);
  const config=normalizeAppConfig_(raw),state=commonColumnState_();
  assertNoPendingColumns_(state.cache.records);
  if(!state.targets.length && previous.formSources.length && request.create?.length)throw recoveryError_('COLUMN_MANUAL', 'turretで作成した回答タブがありません。手動接続の回答シートにはスプレッドシートで列を追加してください。');
  if(request.revision!==state.revision)throw recoveryError_('COLUMN_REFRESH', '回答列が変更されました。列名候補を再取得してください。');
  if(!Array.isArray(request.create)||request.create.some(h=>typeof h!=='string'||!h.trim()||h!==h.trim()||/^[=']/.test(h)))
    throw recoveryError_('COLUMN_NAME', '新しい列名が不正です。');
  const names=config.fields.map(f=>f.sourceHeader);
  if(new Set(names).size!==names.length || new Set(request.create).size!==request.create.length)throw recoveryError_('COLUMN_NAME', '回答シートの列名が重複しています。');
  if(config.scoreSourceHeader && !names.includes(config.scoreSourceHeader))throw recoveryError_('FIELD_SCORE');
  if(config.fields.some(f=>f.type==='score_grade'&&!getFieldGradeScale_(f,config).length))throw recoveryError_('SCALE', '評価変換表を設定してください。');
  request.create.forEach(h=>{
    if(!names.includes(h)&&!state.outputs.includes(h))throw recoveryError_('COLUMN_REQUIRED', "作成候補の列を登録してください。");
    if([config.emailHeader,config.studentNameHeader,config.formStatusHeader,SCORING_MANAGEMENT_HEADER,sheetSchema_('en').management,'タイムスタンプ','Timestamp'].includes(h) ||
      state.targets.some(t=>t.headers.includes(h) || (t.r.baseHeaders||[]).includes(h)))throw recoveryError_('COLUMN_RESERVED', "既存列・質問列・システム列と重複しています。");
    state.known.add(h);
  });
  const order=names.filter(h=>state.known.has(h));
  // 項目から外した列もデータを残し、元の管理順で末尾に保持する。
  const headers=order.concat(Array.from(state.known).filter(h=>!order.includes(h)));
  normalizeManagedColumns_(headers.map(header=>({header})));
  const plan={kind:'column-plan',id:'columns:common',headers,
    pending:{config,previous:adminDigest_(expected)}};
  return finishCommonColumns_(state,plan,false);
}

function resumeCommonColumns(revision) {
  return withAppLock_(function(){
    const state=commonColumnState_(),plan=state.plan;
    if(!plan || !plan.pending || plan.revision!==revision)throw recoveryError_('PREVIEW_STALE', '列設定の記録が更新されました。状態を更新してください。');
    return finishCommonColumns_(state,plan,true);
  });
}

/** すべての対象を検証してから、追加・移動のみを行う。途中停止後も同じ見出しに収束させる。 */
function finishCommonColumns_(state,plan,resuming) {
  const {cache,targets}=state,{headers,pending}=plan,config=pending.config;
  const before=getConfig_(),revision=getConfigRevision_(before);
  if(pending.previous!==adminDigest_(revision) && revision!==getConfigRevision_(config))
    throw recoveryError_('COLUMN_REQUIRED', '列設定の途中で管理設定が変更されました。以前の設定を確認してください。');
  validateConfigDraft_(config);
  if(utf8ByteLength_(JSON.stringify(config))>8000)throw recoveryError_('CONFIG_SIZE', '設定データが大きすぎます。取り込み項目を減らしてください。');
  validateConfigSheetLayouts_(config,true);
  const ss=getAppSpreadsheet_(),schema=operationSchema_(ss);
  const send=ss.getSheetByName(schema.names.send),desired=getConfiguredSendHeaders_(config,schema);
  const hasHistory=send && send.getLastRow()>1;
  if(hasHistory){
    const actual=managedSheetHeaders_(send);
    managedUniqueHeaders_(actual);
    if((!resuming && JSON.stringify(actual)!==JSON.stringify(getConfiguredSendHeaders_(before,schema))) ||
       actual.some(h=>!desired.includes(h)) || getConfiguredSendHeaders_(before,schema).some(h=>!actual.includes(h)))
      throw recoveryError_('RETURN_HISTORY', '送信履歴がある列は削除・改名できません。既存の送信シートの列名を確認してください。');
  }
  const columns=headers.map(header=>({header,choices:[]}));
  const required=[config.emailHeader,config.studentNameHeader].concat(config.fields.map(f=>f.sourceHeader));
  if(cache.records.filter(r=>r.kind==='form'&&r.responseSheetId!=null).length!==targets.length)
    throw recoveryError_('FORM_GATE', '準備または投稿確認が途中の回答タブがあります。「フォームを準備」「資料を投稿」で状態を確認してください。');
  const ids=new Set();
  const identity=targets.map(t=>{
    const {r,sheet}=t;
    if(r.columnSetup || r.formUpdate || r.settingsUpdate)throw recoveryError_('UPDATE_GATE', "更新を再開してください。");
    if(ids.has(sheet.getSheetId()))throw recoveryError_('TAB_NAME', '回答タブが重複しています。');
    ids.add(sheet.getSheetId());
    if(r.input.statusHeader!==config.formStatusHeader)throw recoveryError_('RETURN_HEADER', '送信状態列が設定と一致しません。');
    validateResponseColumns_(r,columns,t.headers);
    const fixed=t.headers.filter(h=>!headers.includes(h)&&!isManagementHeader_(h)&&h!==config.formStatusHeader);
    const missing=required.filter(h=>h&&!fixed.includes(h)&&!headers.includes(h));
    if(missing.length)throw recoveryError_('COLUMN_REQUIRED', "見つからない質問列があります。既存の質問を選ぶか「新規作成」で追加してください。");
    if((r.baseHeaders||[]).some(h=>!fixed.includes(h)))throw recoveryError_('COLUMN_REFRESH', "質問列が変更されました。");
    t.order=fixed.concat(headers,t.headers[managementIndex_(t.headers)]||schema.management,config.formStatusHeader);
    const existing=managedCustomColumns_(r.input);
    t.columns=columns.map(c=>existing.find(old=>old.header===c.header)||c);
    if(JSON.stringify({...r,input:{...r.input,additionalColumns:t.columns}}).length>40000)
      throw recoveryError_('RECORD_SIZE', "管理情報が大きすぎます。追加列を減らしてください。");
    t.move=JSON.stringify(t.headers)!==JSON.stringify(t.order);
    if(t.move){
      responseColumnsContext_(r);
      scoringManagementLayout_(sheet,t.headers);
    }
    return [r.id,r.formId,sheet.getSheetId(),fixed];
  });
  const signature=adminDigest_(identity);
  if(resuming && pending.signature!==signature)throw recoveryError_('COLUMN_REQUIRED', '対象フォームまたは質問列が変更されました。元の構成を確認してください。');
  pending.signature=signature;
  const sendChange=hasHistory&&!hasMatchingHeaders_(send,desired);
  if(!resuming && !sendChange && !targets.some(t=>t.move) &&
     (!headers.length || state.plan && JSON.stringify(headers)===JSON.stringify(state.plan.headers)))return applyConfigDraft_(config,revision);
  if(!resuming)saveManagedRecord_(plan,cache);
  try {
    targets.forEach(t=>{
      if(t.move){
        if(JSON.stringify(managedSheetHeaders_(t.sheet))!==JSON.stringify(t.headers))throw recoveryError_('COLUMN_REQUIRED', '保存中に回答列が変更されました。');
        const management=scoringManagementColumn_(t.sheet,true,config.formStatusHeader,[]);
        scoringRememberLayout_(t.sheet,management.column,managedSheetHeaders_(t.sheet));
        alignColumnOrder_(t.sheet,t.order);
      }
      if(JSON.stringify(t.r.input.additionalColumns)!==JSON.stringify(t.columns)){
        t.r.input.additionalColumns=t.columns;
        saveManagedRecord_(t.r,cache);
      }
    });
    if(sendChange)alignColumnOrder_(send,desired);
    const result=applyConfigDraft_(config,revision);
    delete plan.pending;
    saveManagedRecord_(plan,cache);
    return result;
  } catch(error){
    throw recoveryError_('COLUMN_RESUME', "列の設定が途中で中断しました。失敗した箇所を確認し、「列の設定を再開」で続けてください。");
  }
}

function alignColumnOrder_(sheet,order) {
  const actual=managedSheetHeaders_(sheet);
  const added=order.filter(h=>!actual.includes(h));
  if(added.length){
    const width=actual.length+added.length,max=sheet.getMaxColumns();
    if(width>max)sheet.insertColumnsAfter(max,width-max);
    sheet.getRange(1,actual.length+1,1,added.length).setValues([added.map(managedLiteral_)]);
    SpreadsheetApp.flush();
  }
  arrangeManagedFormColumns_(sheet,{order,restoreHeaders:[],archivedHeaders:[],statusHeader:order[order.length-1]});
}

/** フォーム作成とは別に、準備済みの回答タブへ評価・コメント列を追加する。 */
function previewResponseColumns(raw, expectedRevision) {
  return withAppLock_(function() {return previewResponseColumnsUnlocked_(raw,expectedRevision);});
}

function responseColumnsContext_(record) {
  if (record.settingsUpdate) throw recoveryError_('SETTINGS_RESUME', '設定の更新を再開して完了してください。');
  if (record.formUpdate) throw recoveryError_('FORM_RESUME', 'フォーム更新を完了してから列を設定してください。');
  return managedUpdateContext_(record);
}

function validateResponseColumns_(record, columns, headers) {
  managedUniqueHeaders_(headers);
  managementIndex_(headers);
  const reserved=[record.input.emailHeader,record.input.nameHeader,record.input.statusHeader,SCORING_MANAGEMENT_HEADER,sheetSchema_('en').management,'タイムスタンプ','Timestamp'];
  if (reserved.slice(0,3).some(function(h){return !headers.includes(h);})) throw recoveryError_('COLUMN_REQUIRED', '名前・送信状態などの必要な列を確認してください。');
  resolveColumns_(operationSchema_(),headers,{emailHeader:reserved[0],studentNameHeader:reserved[1],formStatusHeader:reserved[2]});
  const names=columns.map(function(c){return c.header;});
  if (new Set(names).size!==names.length) throw recoveryError_('COLUMN_NAME', '追加する列名が重複しています。');
  if (names.some(function(h){return reserved.includes(h) || (record.baseHeaders || []).includes(h);})) throw recoveryError_('COLUMN_RESERVED', 'システム列やフォームの質問列は追加列に指定できません。');
}

function previewResponseColumnsUnlocked_(raw, expectedRevision) {
  assertNoPendingColumns_();
  const config=getConfig_();
  if (expectedRevision!==getConfigRevision_(config)) throw recoveryError_('PREVIEW_STALE', '設定が更新されました。状態を更新してください。');
  if (!raw || !Array.isArray(raw.recordIds) || !raw.recordIds.length || raw.recordIds.length>100 || raw.recordIds.some(function(id){return typeof id!=='string' || !id;}) || new Set(raw.recordIds).size!==raw.recordIds.length) throw new Error('対象の回答タブを1〜100件選択してください。');
  const columns=normalizeManagedColumns_(raw.additionalColumns);
  if (raw.columnNamesOnly !== undefined && typeof raw.columnNamesOnly !== 'boolean') throw new Error('列名のみの設定は真偽値で指定してください。');
  if (raw.columnNamesOnly && columns.some(function(c){return c.choices.length;})) throw new Error('列名のみの設定では入力用の選択肢は指定できません。');
  if (!columns.length) throw new Error('追加する列を入力してください。');
  const targets=raw.recordIds.map(function(id) {
    const r=loadManagedRecord_(id);
    if (r.columnSetup) throw recoveryError_('COLUMN_RESUME', '列の設定が途中です。「列の設定を再開」を実行してください。');
    const sheet=responseColumnsContext_(r).sheet,headers=managedSheetHeaders_(sheet);
    validateResponseColumns_(r,columns,headers);
    managedSourceConfig_(Object.assign({},r.input,{additionalColumns:columns,inheritColumns:false}),config);
    return {id:r.id,revision:r.revision,label:r.label,sheetName:sheet.getName(),sheetId:sheet.getSheetId(),headers:headers,added:columns.filter(function(c){return !headers.includes(c.header);}).map(function(c){return c.header;})};
  });
  const preview={additionalColumns:columns,targets:targets,configRevision:expectedRevision};
  if (raw.columnNamesOnly) preview.columnNamesOnly=true;
  preview.fingerprint=adminDigest_(preview);
  return preview;
}

function applyResponseColumns(raw, expectedRevision, fingerprint) {
  return withAppLock_(function() {
    const p=previewResponseColumnsUnlocked_(raw,expectedRevision);
    if (p.fingerprint!==fingerprint) throw recoveryError_('PREVIEW_STALE', '確認後に回答列や設定が変更されました。再確認してください。');
    let completed=0;const errors=[];
    p.targets.forEach(function(target) {
      try {
        const r=loadManagedRecord_(target.id,target.revision);
        // 書込み前に入力と元の見出しを保存し、部分成功でも同じ列設定を再開する。
        r.columnSetup={columns:p.additionalColumns,headers:target.headers};
        if (p.columnNamesOnly) r.columnSetup.columnNamesOnly=true;
        saveManagedRecord_(r);
        finishResponseColumns_(r);completed++;
      } catch(error) {errors.push({id:target.id,label:target.label,message:String(error.message || error)});}
    });
    return {completed:completed,errors:errors};
  });
}

function resumeResponseColumns(id, expectedRevision) {
  return withAppLock_(function() {
    const r=loadManagedRecord_(id,expectedRevision);
    if (!r.columnSetup) return r;
    return finishResponseColumns_(r);
  });
}

function finishResponseColumns_(r) {
  const sheet=responseColumnsContext_(r).sheet,columns=normalizeManagedColumns_(r.columnSetup.columns);
  const namesOnly=r.columnSetup.columnNamesOnly === true;
  let headers=managedSheetHeaders_(sheet);
  validateResponseColumns_(r,columns,headers);
  const original=r.columnSetup.headers;
  if (original.some(function(h){return !headers.includes(h);}) || headers.some(function(h){return !isManagementHeader_(h) && !original.includes(h) && !columns.some(function(c){return c.header===h;});})) throw recoveryError_('COLUMN_REQUIRED', '列の設定中に回答列が変更されました。見出しを確認してください。');
  const existing=managedCustomColumns_(r.input).filter(function(c){return !!c.header;});
  const merged=existing.map(function(c){return namesOnly ? c : columns.find(function(n){return n.header===c.header;}) || c;});
  columns.forEach(function(c){if(!merged.some(function(old){return old.header===c.header;}))merged.push(c);});
  const input=Object.assign({},r.input,{additionalColumns:merged});
  delete input.inheritColumns;
  const config=managedSourceConfig_(input,getConfig_());
  const added=columns.filter(function(c){return !headers.includes(c.header);});
  if (added.length) {
    const width=headers.length;
    if (sheet.getMaxColumns()<width+added.length) sheet.insertColumnsAfter(sheet.getMaxColumns(),width+added.length-sheet.getMaxColumns());
    sheet.getRange(1,width+1,1,added.length).setValues([added.map(function(c){return managedLiteral_(c.header);})]);
    // 書込みを確定し、追加列も含めた列数で移動先を計算する。
    SpreadsheetApp.flush();
  }
  // 全列移動でセルの値・数式・メモを保持し、管理・送信状態を右端へ戻す。
  scoringManagementColumn_(sheet,true,r.input.statusHeader);
  headers=managedSheetHeaders_(sheet);
  columns.forEach(function(column) {
    // 列名だけの設定では既存の入力規則を保持する。新規列は自由入力にする。
    if (namesOnly && original.includes(column.header)) return;
    const range=sheet.getRange(2,headers.indexOf(column.header)+1,Math.max(1,sheet.getMaxRows()-1),1);
    if (!column.choices.length) {range.clearDataValidations();return;}
    const rule=SpreadsheetApp.newDataValidation().requireValueInList(column.choices,true).setAllowInvalid(false).build();
    range.setDataValidation(rule);
  });
  SpreadsheetApp.flush();
  const savedHeaders=managedSheetHeaders_(sheet);
  if (columns.some(function(c){return !savedHeaders.includes(c.header);})) throw recoveryError_('COLUMN_RESUME', '追加列の保存結果を確認できません。列の設定を再開してください。');
  applyConfigDraft_(config,getConfigRevision_(getConfig_()));
  r.input=input;delete r.columnSetup;return saveManagedRecord_(r);
}

/** 式が行挿入で動いても、ROWとINDEXで同じ行のメールだけを参照する。 */
function managedNameFormula_(record, emailColumn, rosterHeaders,schema=operationSchema_()) {
  const labels=schema.headers.students;
  const literal=function(value){return '"'+String(value).replace(/"/g,'""')+'"';};
  const col=function(index){return scoringLegacyIndexToColA1_(index+1);};
  const source=function(header){const letter=col(rosterHeaders[header]);return "'"+schema.names.students.replace(/'/g,"''")+"'!"+letter+'2:'+letter;};
  const email=col(emailColumn)+':'+col(emailColumn),rosterEmail=source(labels[1]);
  const trim=function(range){return 'REGEXREPLACE(TO_TEXT('+range+'),"^[\\s　]+|[\\s　]+$","")';};
  const exclusion=rosterHeaders[labels[7]]==null?'':','+trim(source(labels[7]))+'<>"1"';
  return '=ARRAYFORMULA(LET(turret_names_version,1,emails,LOWER('+trim('INDEX('+email+',ROW()):INDEX('+email+',MAX(ROW(),IFERROR(LOOKUP(2,1/('+email+'<>""),ROW('+email+')),2)))')+'),'+
    'roster,IFNA(UNIQUE(FILTER({LOWER('+trim(rosterEmail)+'),'+trim(source(labels[3]))+'},TO_TEXT('+source(labels[5])+')='+literal(record.courseId)+exclusion+',LEN('+trim(rosterEmail)+')>0)),{"",""}),'+
    'firstnames,XLOOKUP(emails,INDEX(roster,0,1),INDEX(roster,0,2),"",0,1),lastnames,XLOOKUP(emails,INDEX(roster,0,1),INDEX(roster,0,2),"",0,-1),'+
    'IF(emails="","",IF(EXACT(firstnames,lastnames),firstnames,""))))';
}

function isManagedNameFormula_(formula) {
  return /^=ARRAYFORMULA\(LET\(turret_names_version,1,/i.test(String(formula||''));
}

function managedNameColumns_(record,sheet) {
  const headers=sheet.getRange(1,1,1,sheet.getLastColumn()).getDisplayValues()[0];
  [record.input.emailHeader,record.input.nameHeader].forEach(function(header){
    if(!header || headers.filter(function(h){return h===header;}).length!==1)throw recoveryError_('NAME_COLUMNS', "名前の自動表示に必要な列が不足または重複しています。");
  });
  if(record.input.emailHeader===record.input.nameHeader)throw recoveryError_('NAME_COLUMNS', 'メール列と名前列は別の列を指定してください。');
  return {email:headers.indexOf(record.input.emailHeader)+1,name:headers.indexOf(record.input.nameHeader)+1,headers:headers};
}

function managedNameFormulaReady_(record,sheet) {
  const columns=managedNameColumns_(record,sheet),anchor=sheet.getRange(2,columns.name,1,1);
  return isManagedNameFormula_(anchor.getFormulas()[0][0]) && !managedNameFormulaError_(anchor.getDisplayValues()[0][0]);
}

function managedNameFormulaError_(value) {
  return /^#(?:REF!|ERROR!|N\/A|VALUE!|NAME\?|NUM!|DIV\/0!)$/.test(value);
}

/** 既存の手入力・独自数式は移行せず、名簿から再現できる名前だけを一括で式へ置き換える。 */
function installManagedNameFormula_(record,sheet,context) {
  context=context||{};
  const columns=managedNameColumns_(record,sheet),rosterValues=context.rosterValues || adminSheetValues_(getStudentSheet_());
  context.rosterValues=rosterValues;
  const schema=operationSchema_(),labels=schema.headers.students;
  const rosterLabels=rosterValues[0]||[],rosterHeaders=createHeaderMap_(rosterLabels);
  sheetHeaderMap_('students',rosterLabels);
  [labels[1],labels[3],labels[5]].concat(rosterLabels.includes(labels[7])?[labels[7]]:[]).forEach(function(header){
    if(rosterLabels.filter(function(h){return h===header;}).length!==1)throw recoveryError_('ROSTER_HEADERS', "生徒一覧の列が不足または重複しています。");
  });
  const length=Math.max(1,sheet.getLastRow()-1),range=sheet.getRange(2,columns.name,length,1);
  const formulas=range.getFormulas(),values=range.getDisplayValues(),emails=sheet.getRange(2,columns.email,length,1).getDisplayValues();
  const map=new Map();
  managedRoster_(record.courseId,context).forEach(function(s){if(map.has(s.email)&&map.get(s.email)!==s.name)map.set(s.email,'');else if(!map.has(s.email))map.set(s.email,s.name);});
  const result={formulaEnabled:true,updated:0,unmatched:0,skipped:0};
  emails.forEach(function(row,i){const email=String(row[0]||'').trim().toLowerCase();if(email&&!map.get(email))result.unmatched++;else if(email&&!String(values[i][0]||'').trim())result.updated++;else result.skipped++;});
  const formula=managedNameFormula_(record,columns.email-1,rosterHeaders,schema);
  if(formulas[0][0]===formula && managedNameFormulaReady_(record,sheet))return result;
  // 正常な配列式の展開先は保存値ではない。修復・復旧時に手入力として書き戻さない。
  const spillRows=new Set();let lastEmailIndex=0;
  emails.forEach(function(row,i){if(String(row[0]||''))lastEmailIndex=i;});
  formulas.forEach(function(row,i){
    if(!isManagedNameFormula_(row[0]) || managedNameFormulaError_(values[i][0]))return;
    for(let j=i+1;j<=lastEmailIndex;j++){if(formulas[j][0])break;spillRows.add(j);}
  });
  const conflicts=[];
  for(let i=0;i<length;i++) {
    const formula=formulas[i][0],name=String(values[i][0]||'').trim(),expected=map.get(String(emails[i][0]||'').trim().toLowerCase())||'';
    if(isManagedNameFormula_(formula) || spillRows.has(i))continue;
    if(formula || name && name!==expected)conflicts.push(i+2);
  }
  if(conflicts.length)throw recoveryError_('NAME_CONTENT', '名前列の'+conflicts.slice(0,10).join('・')+'行に、独自の数式または名簿と異なる名前があります。既存の内容は変更していません。必要な名前を生徒一覧へ反映し、独自数式は別の場所へ保管してから再実行してください。');
  const before=values.map(function(row,i){return [formulas[i][0]||(spillRows.has(i)?'':managedLiteral_(row[0]))];});
  const next=Array.from({length:length},function(_,i){return [i===0?formula:''];});
  let writeError;
  try{range.setValues(next);SpreadsheetApp.flush();}catch(error){writeError=error;}
  // 応答だけが失敗した場合も、実際に保存された式を確認して結果を判定する。
  const saved=range.getFormulas()[0][0];
  if(saved===formula && managedNameFormulaReady_(record,sheet))return result;
  if(saved===formula) {
    try{range.setValues(before);SpreadsheetApp.flush();}catch(error){throw recoveryError_('NAME_RESTORE', '名前の自動表示の設定と復旧を確認できません。回答タブの名前列を確認してください。');}
  }
  throw writeError || recoveryError_('NAME_FORMULA', '名前の自動表示を設定できませんでした。名前列の数式・テーブル設定を確認してください。');
}

/** 既存の呼び出し口も、名前の直接入力ではなく数式の設定・修復を行う。 */
function refreshManagedNames(id, revision) {
  return withAppLock_(function(){
    const r=loadManagedRecord_(id,revision);
    if(r.formUpdate || r.settingsUpdate || r.columnSetup)throw recoveryError_('UPDATE_GATE', 'フォーム・列・設定の更新を完了してから名前の自動表示を設定してください。');
    const result=installManagedNameFormula_(r,managedAnswerSheet_(r));
    if(r.nameFormulaVersion!==1){r.nameFormulaVersion=1;saveManagedRecord_(r);}
    return result;
  });
}

function managedPostService_(r) { return r.kind==='announcement' ? Classroom.Courses.Announcements : Classroom.Courses.CourseWorkMaterials; }
function managedPostId_(r) { return r.kind==='announcement' ? r.postId : r.materialId; }

/** フォーム更新では項目と質問の ID を維持し、回答行は書き換えない。 */
function managedItemQuestions_(item) {
  if (item.native) {
    if (['SECTION_HEADER','PAGE_BREAK','IMAGE','VIDEO'].includes(item.native.type)) return [];
    if (['GRID','CHECKBOX_GRID'].includes(item.native.type)) return item.native.rows.map(function(row) {return {questionId:item.itemId + ':' + adminDigest_(row).slice(0,16),rowQuestion:{title:row}};});
    return [{questionId:item.itemId}];
  }
  return item.questionItem ? [item.questionItem.question] : item.questionGroupItem ? item.questionGroupItem.questions || [] : [];
}

function captureManagedFormSync_(record, items, headers) {
  const source = record.templateItems, itemMap = {}, questionMap = {}, columns = {};
  if (source.length !== items.length) throw recoveryError_('QUESTION_LINK', '複製中にひな形が変更されました。質問の対応を確認してください。');
  source.forEach(function(item,index) {
    const target = items[index];
    if (item.title !== target.title || managedItemKind_(item) !== managedItemKind_(target)) throw recoveryError_('QUESTION_LINK', '複製した質問の対応を確認できません。');
    itemMap[item.itemId] = target.itemId;
    const questions = managedItemQuestions_(item), copies = managedItemQuestions_(target);
    if (questions.length !== copies.length) throw recoveryError_('QUESTION_LINK', '複製した質問の対応を確認できません。');
    questions.forEach(function(q,i) {questionMap[q.questionId] = copies[i].questionId;});
  });
  managedQuestionColumns_(items).forEach(function(q) {
    if (!headers.includes(q.header)) throw recoveryError_('PREP_WAIT', "回答列の反映待ちです。「準備を続ける」で再確認してください。");
    columns[q.id] = q.header;
  });
  const first = Math.min.apply(null,Object.values(columns).map(function(h) {return headers.indexOf(h);}).concat([record.baseColumnCount || headers.length]));
  return {engine:items.some(function(i) {return i.native;})?'formapp-v1':undefined,itemMap:itemMap,questionMap:questionMap,columns:columns,archivedHeaders:[],fixedHeaders:headers.slice(0,first)};
}

function managedQuestionColumns_(items) {
  const columns = [];
  (items || []).forEach(function(item) {
    managedItemQuestions_(item).forEach(function(q) {
      columns.push({ id: q.questionId, header: q.rowQuestion ? item.title + ' [' + q.rowQuestion.title + ']' : item.title });
    });
  });
  return columns;
}

function managedItemKind_(item) {
  if (item.native) return item.native.type;
  const kind = ['questionItem','questionGroupItem','pageBreakItem','textItem','imageItem','videoItem'].find(function(k) {return item[k] != null;});
  if (!kind) throw recoveryError_('QUESTION_MANUAL', '未対応のフォーム項目です。');
  const q = item.questionItem && item.questionItem.question;
  return kind + (q ? ':' + Object.keys(q).filter(function(k) {return /Question$/.test(k);}).sort().join(',') : '');
}

/** 比較用の表現では、オブジェクトのキー順と出力専用のメディア URL を無視する。 */
function managedFormShape_(value) {
  if (Array.isArray(value)) return value.map(managedFormShape_);
  if (!value || typeof value !== 'object') return value;
  const result = {};
  Object.keys(value).sort().forEach(function(key) {
    if (['contentUri','sourceUri'].includes(key) || value[key] === '' || value[key] === false || value[key] == null) return;
    result[key] = managedFormShape_(value[key]);
  });
  return result;
}

function managedFormContentDigest_(metadata) {
  return adminDigest_(managedFormShape_({items:metadata.items || [],description:(metadata.info || {}).description || ''}));
}

function managedWritableItem_(value) {
  if (Array.isArray(value)) return value.map(managedWritableItem_);
  if (!value || typeof value !== 'object') return value;
  const result = {};
  Object.keys(value).forEach(function(key) {
    if (key !== 'contentUri' && key !== '_turretImageHash') result[key] = managedWritableItem_(value[key]);
  });
  if (value.contentUri && !result.sourceUri) result.sourceUri = value.contentUri;
  return result;
}

/** 画像のダウンロード URL は期限切れや読み取り時の変化があるため、URL ではなく内容を比較する。 */
function managedUpdateMetadata_(id) {
  return formMetadata_(id);
}

function managedItemChanged_(before, after) {
  if (JSON.stringify(managedFormShape_(before)) !== JSON.stringify(managedFormShape_(after))) return true;
  // 移行処理など、元のメタデータを渡す呼び出し元は、まだメディアをダウンロードしていない。
  return JSON.stringify(before).includes('contentUri') && !JSON.stringify(before).includes('_turretImageHash') && JSON.stringify(before) !== JSON.stringify(after);
}

function managedUniqueHeaders_(headers) {
  if (headers.some(function(h) {return !String(h || '').trim();}) || new Set(headers).size !== headers.length) {
    throw recoveryError_('COLUMN_NAME', '回答列の見出しが空欄または重複しています。列名を確認してください。');
  }
}

function buildManagedFormUpdate_(record, template, target, headers, language='ja') {
  managedUniqueHeaders_(headers);
  const oldItems = target.items || [], sourceItems = template.items || [], previous = record.formSync || {};
  const itemMap = {}, questionMap = {}, used = new Set(), requests = [], changes = [];
  const oldColumns = managedQuestionColumns_(oldItems);
  const oldColumnMap = {};
  oldColumns.forEach(function(q) {
    const header = previous.columns && previous.columns[q.id] || q.header;
    if (!headers.includes(header)) throw recoveryError_('COLUMN_REQUIRED', "既存の回答列を確認できません。");
    oldColumnMap[q.id] = header;
  });
  const management = [record.input.nameHeader].concat(managedCustomColumns_(record.input).map(function(c) {return c.header;}), managementIndex_(headers)>=0?[headers[managementIndex_(headers)],record.input.statusHeader]:[record.input.statusHeader]);
  management.concat(record.input.emailHeader).forEach(function(h) {
    if (!headers.includes(h)) throw recoveryError_('COLUMN_REQUIRED', "管理用の回答列がありません。");
  });
  const items = sourceItems.map(function(source) {
    if (!source.itemId) throw recoveryError_('QUESTION_LINK', 'ひな形の質問IDを取得できません。');
    if (source.native && (!NATIVE_FORM_TYPES_[source.native.type] || source.native.type === 'VIDEO') || managedItemQuestions_(source).some(function(q) {return q.fileUploadQuestion;})) throw recoveryError_('QUESTION_MANUAL', '未対応の質問種類があります。動画・ファイルアップロードなどを含むフォームはフォーム画面で編集してください。');
    const mappedId = record.formSync ? previous.itemMap && previous.itemMap[source.itemId] : source.itemId;
    let old = oldItems.find(function(i) {return i.itemId === mappedId;});
    // 旧コピーには ID の記録がない。タイトルと種類から一意に特定できる場合だけ引き継ぐ。
    if (!old && !record.formSync) {
      const matches = oldItems.filter(function(i) {return !used.has(i.itemId) && i.title === source.title && managedItemKind_(i) === managedItemKind_(source);});
      if (matches.length > 1) throw recoveryError_('QUESTION_LINK', 'ひな形と配付先の質問の対応が重複しています。');
      old = matches[0];
    }
    if (old && used.has(old.itemId)) throw recoveryError_('QUESTION_LINK', '質問の対応が重複しています。');
    if (old && managedItemKind_(old) !== managedItemKind_(source)) throw recoveryError_('QUESTION_TYPE', "質問の種類を変更する場合は、ひな形で別の質問として追加してください。");
    if (source.native && source.native.type === 'IMAGE' && (!old || old.native.imageHash !== source.native.imageHash)) throw recoveryError_('QUESTION_MANUAL', '画像の追加・差し替えは自動更新の対象外です。各フォームの画面で設定してください。初回複製では画像も引き継ぎます。');
    const item = JSON.parse(JSON.stringify(source));
    // 作成時に指定した ID により、一括処理の応答を失っても安全に照合できる。
    item.itemId = old ? old.itemId : source.native ? 'new:' + source.itemId : source.itemId;
    if (!old && oldItems.some(function(i) {return i.itemId === item.itemId;})) throw recoveryError_('QUESTION_LINK', '追加する質問のIDが配付先と衝突しています。');
    itemMap[source.itemId] = item.itemId;
    if (old) used.add(old.itemId);
    const oldQuestions = old ? managedItemQuestions_(old) : [];
    managedItemQuestions_(source.native ? source : item).forEach(function(q, index) {
      const sourceId = q.questionId;
      if (source.native) {questionMap[sourceId] = managedItemQuestions_(item)[index].questionId;return;}
      const mappedQuestionId = record.formSync ? previous.questionMap && previous.questionMap[sourceId] : sourceId;
      let prior = oldQuestions.find(function(p) {return p.questionId === mappedQuestionId;});
      if (!prior && !record.formSync && oldQuestions.length === 1) prior = oldQuestions[0];
      if (!prior && !record.formSync && q.rowQuestion) prior = oldQuestions.find(function(p) {return p.rowQuestion && p.rowQuestion.title === q.rowQuestion.title;});
      q.questionId = prior ? prior.questionId : sourceId;
      if (!prior && oldColumns.some(function(c) {return c.id === q.questionId;})) throw recoveryError_('QUESTION_LINK', '追加する質問のIDが配付先と衝突しています。');
      questionMap[sourceId] = q.questionId;
    });
    if (!old) changes.push(text_(language,'setting.formUpdate.added') + (item.title || text_(language,'setting.formUpdate.intro')));
    else if (managedItemChanged_(old,item)) changes.push(text_(language,'setting.formUpdate.changed') + (item.title || text_(language,'setting.formUpdate.intro')));
    return item;
  });
  // 分岐先にはコピー先ではなく、元フォームの項目 ID が入っている。
  items.forEach(function(item) {
    if (item.native) {
      (item.native.choices || []).concat(item.native.navigation ? [item.native.navigation] : []).forEach(function(option) {
        if (option.goToSectionId) {if (!itemMap[option.goToSectionId]) throw recoveryError_('QUESTION_BRANCH', '分岐先のセクションがありません。');option.goToSectionId = itemMap[option.goToSectionId];}
      });
    }
    managedItemQuestions_(item).forEach(function(q) {
      ((q.choiceQuestion || {}).options || []).forEach(function(option) {
        if (option.goToSectionId) {
          if (!itemMap[option.goToSectionId]) throw recoveryError_('QUESTION_BRANCH', '分岐先のセクションがありません。');
          option.goToSectionId = itemMap[option.goToSectionId];
        }
      });
    });
  });
  const desiredColumns = managedQuestionColumns_(items), columns = {}, restoreHeaders = [];
  if (new Set(items.map(function(i) {return i.itemId;})).size !== items.length || new Set(desiredColumns.map(function(q) {return q.id;})).size !== desiredColumns.length) throw recoveryError_('QUESTION_LINK', '質問IDが重複しています。');
  managedUniqueHeaders_(desiredColumns.map(function(q) {return q.header;}));
  desiredColumns.forEach(function(q) {
    const stable = oldColumnMap[q.id] || q.header;
    if (isManagementHeader_(q.header) || management.includes(q.header) || q.header === record.input.emailHeader || (headers.includes(q.header) && q.header !== oldColumnMap[q.id])) {
      throw recoveryError_('COLUMN_NAME', "質問名が既存の回答列・管理列と衝突しています。");
    }
    columns[q.id] = stable;
    if (q.header !== stable) restoreHeaders.push({from:q.header,to:stable});
  });
  const archivedHeaders = Array.from(new Set((previous.archivedHeaders || []).concat(oldColumns.filter(function(q) {return !columns[q.id];}).map(function(q) {return oldColumnMap[q.id];}))));
  const fixedHeaders = previous.fixedHeaders || headers.filter(function(h) {return !Object.values(oldColumnMap).includes(h) && !management.includes(h) && !archivedHeaders.includes(h);});
  // 既知のシステム列を先頭に置き、無関係な手動追加列は管理列の後に残す。
  const systemHeaders = fixedHeaders.filter(function(h) {return headers.indexOf(h) < Math.min.apply(null, oldColumns.map(function(q) {return headers.indexOf(oldColumnMap[q.id]);}).concat([headers.length]));});
  const otherHeaders = headers.filter(function(h) {return !systemHeaders.includes(h) && !Object.values(oldColumnMap).includes(h) && !management.includes(h) && !archivedHeaders.includes(h);});
  const order = systemHeaders.concat(desiredColumns.map(function(q) {return columns[q.id];}),management,otherHeaders);
  managedUniqueHeaders_(order);
  const working = oldItems.map(function(i) {return i.itemId;});
  for (let i = working.length - 1; i >= 0; i--) {
    if (!items.some(function(item) {return item.itemId === working[i];})) {
      requests.push({deleteItem:{location:{index:i}}});changes.push(text_(language,'setting.formUpdate.removed') + (oldItems[i].title || text_(language,'setting.formUpdate.intro')));working.splice(i,1);
    }
  }
  items.forEach(function(item,index) {
    const at = working.indexOf(item.itemId);
    if (at < 0) {requests.push({createItem:{item:managedWritableItem_(item),location:{index:index}}});working.splice(index,0,item.itemId);}
    else {
      if (at !== index) {requests.push({moveItem:{originalLocation:{index:at},newLocation:{index:index}}});working.splice(at,1);working.splice(index,0,item.itemId);}
      const old = oldItems.find(function(i) {return i.itemId === item.itemId;});
      if (managedItemChanged_(old,item)) requests.push({updateItem:{item:managedWritableItem_(item),location:{index:index},updateMask:'*'}});
    }
  });
  const description = (template.info || {}).description || '';
  if (description !== ((target.info || {}).description || '')) {requests.push({updateFormInfo:{info:{description:description},updateMask:'description'}});changes.push(text_(language,'setting.formUpdate.description'));}
  return {items:items,description:description,requests:requests,changes:changes,order:order,restoreHeaders:restoreHeaders,statusHeader:record.input.statusHeader,
    sync:{engine:template.engine,itemMap:itemMap,questionMap:questionMap,columns:columns,archivedHeaders:archivedHeaders,fixedHeaders:systemHeaders},
    archivedHeaders:archivedHeaders};
}

function managedSheetHeaders_(sheet) {
  return sheet.getRange(1,1,1,Math.max(1,sheet.getLastColumn())).getDisplayValues()[0];
}

function managedColumnHasData_(sheet, column) {
  const count = sheet.getLastRow() - 1;
  if (count > 0) {
    const range = sheet.getRange(2,column,count,1);
    if (range.getValues().some(function(row) {return row[0] !== '' && row[0] != null;}) || range.getFormulas().some(function(row) {return !!row[0];})) return true;
  }
  return sheet.getMaxRows() > 1 && sheet.getRange(2,column,sheet.getMaxRows()-1,1).getNotes().some(function(row) {return !!row[0];});
}

function arrangeManagedFormColumns_(sheet, plan) {
  let headers = managedSheetHeaders_(sheet);
  managedUniqueHeaders_(headers);
  // 最初の変更前に列配置全体を検証する。Sheets 側の作成は Forms 側より遅れる場合がある。
  const projected = headers.map(function(h) {const rename = plan.restoreHeaders.find(function(r) {return r.from === h;});return rename ? rename.to : h;});
  managedUniqueHeaders_(projected);
  if (plan.order.some(function(h) {return !projected.includes(h);})) throw recoveryError_('FORM_RESUME', '回答列の反映待ちです。「更新を再開」で再確認してください。');
  if (projected.some(function(h) {return !plan.order.includes(h) && !plan.archivedHeaders.includes(h);})) throw recoveryError_('FORM_EXTERNAL', '更新中に回答列が変更されました。列名を確認してください。');
  plan.restoreHeaders.forEach(function(r) {
    const index = headers.indexOf(r.from);
    if (index >= 0) {sheet.getRange(1,index+1).setValue(managedLiteral_(r.to));headers[index]=r.to;}
  });
  const deleted = [], retained = [];
  plan.archivedHeaders.forEach(function(header) {
    headers = managedSheetHeaders_(sheet);
    const index = headers.indexOf(header);
    if (index < 0) return;
    // 0、false、空白文字、結果が空の数式もデータとして扱う。
    if (managedColumnHasData_(sheet,index+1)) retained.push(header);
    else {sheet.deleteColumns(index+1,1);deleted.push(header);}
  });
  let order = plan.order.concat(retained);
  const management=order[managementIndex_(order)];
  if(management)order=order.filter(function(h){return h!==management && h!==plan.statusHeader;}).concat([management,plan.statusHeader]);
  // 変更しない列ごとの読み直しを避け、最後にシート上の全見出しを照合する。
  headers = managedSheetHeaders_(sheet);
  order.forEach(function(header,index) {
    const current = headers.indexOf(header);
    if (current < 0) throw recoveryError_('FORM_EXTERNAL', "並べ替え対象の回答列がありません。");
    if (current !== index) {
      sheet.moveColumns(sheet.getRange(1,current+1, sheet.getMaxRows(),1),index+1);
      headers.splice(index,0,headers.splice(current,1)[0]);
    }
  });
  SpreadsheetApp.flush();
  if (JSON.stringify(managedSheetHeaders_(sheet)) !== JSON.stringify(order)) throw recoveryError_('FORM_RESUME', '回答列の並べ替え結果を確認できません。「更新を再開」で再確認してください。');
  return {deleted:deleted,retained:retained};
}

function assertNoManagedFormUpdate_(selection,schema) {
  const records=getManagedRecords_(undefined,selection,schema);
  assertNoPendingColumns_(records);
  if (records.some(function(r) {return r.kind==='form' && r.columnSetup;})) throw recoveryError_('COLUMN_RESUME', '回答列の設定が途中です。「列の設定」の「列の設定を再開」を完了してから処理してください。');
  if (records.some(function(r) {return r.kind === 'form' && r.formUpdate;})) throw recoveryError_('FORM_RESUME', 'フォームの更新が途中です。「資料を投稿」の「更新を再開」を完了してから処理してください。');
  return records;
}

function managedUpdateContext_(record) {
  if (record.kind !== 'form' || !['registered','published','scheduled','draft','deleted'].includes(record.stage)) throw recoveryError_('FORM_GATE', 'フォームの準備・投稿結果の確認を完了してください。');
  const form = FormApp.openById(record.formId), sheet = managedAnswerSheet_(record);
  if (!sheet || form.getDestinationId() !== getAppSpreadsheet_().getId() || !sheet.getFormUrl() || FormApp.openByUrl(sheet.getFormUrl()).getId() !== record.formId) throw recoveryError_('TAB_ID', 'フォームと回答先の対応が変更されています。');
  return {form:form,sheet:sheet};
}

function previewManagedFormUpdate(id,displayLanguage) {
  return withAppLock_(function() {return previewManagedFormUpdateUnlocked_(id,adminLanguage_(displayLanguage)).preview;});
}

function previewManagedFormUpdateUnlocked_(id,language='ja') {
  const r = loadManagedRecord_(id);
  if (r.settingsUpdate) throw recoveryError_('SETTINGS_RESUME', '設定の更新を再開して完了してください。');
  assertNoPendingColumns_();
  if (r.columnSetup) throw recoveryError_('COLUMN_RESUME', '回答列の設定を再開し、完了してからフォームを更新してください。');
  if (r.formUpdate) throw recoveryError_('FORM_RESUME', 'フォームの更新が途中です。「更新を再開」を実行してください。');
  const context = managedUpdateContext_(r), target = managedUpdateMetadata_(r.formId), template = managedUpdateMetadata_(r.input.templateId);
  if (!target.revisionId || !template.revisionId) throw recoveryError_('FORM_PLAN');
  if (!target.settings || !target.settings.collectsEmail) throw recoveryError_('EMAIL_COLLECTION', '配付済みフォームのメール収集を有効にしてください。');
  if (!!(target.settings.quizSettings || {}).isQuiz !== !!((template.settings || {}).quizSettings || {}).isQuiz) throw recoveryError_('QUIZ_MODE', 'ひな形と配付先のテスト設定が異なります。採点履歴を保護するため更新を停止しました。');
  if ((target.settings.quizSettings || {}).isQuiz) throw recoveryError_('QUIZ_MODE', 'テスト形式のフォームは正解・採点設定を完全に取得できないため、自動更新の対象外です。複製・配付は利用できます。');
  if (target.items.some(function(i) {return i.native && (!NATIVE_FORM_TYPES_[i.native.type] || i.native.type === 'VIDEO');})) throw recoveryError_('QUESTION_MANUAL', '配付先に未対応の質問種類があります。動画・ファイルアップロードなどを含むフォームはフォーム画面で編集してください。');
  const headers = managedSheetHeaders_(context.sheet), plan = buildManagedFormUpdate_(r,template,target,headers,language);
  const archived = plan.archivedHeaders.filter(function(h) {return headers.includes(h);}).map(function(h) {return {header:h,hasData:managedColumnHasData_(context.sheet,headers.indexOf(h)+1)};});
  const accepting = context.form.isAcceptingResponses();
  const fingerprint = adminDigest_([r,managedFormShape_(target),managedFormShape_(template),headers,archived,accepting]);
  const preview = {id:id,label:r.label || r.className,title:r.title,changes:plan.changes,
    order:plan.order,retained:archived.filter(function(c) {return c.hasData;}).map(function(c) {return c.header;}),
    removed:archived.filter(function(c) {return !c.hasData;}).map(function(c) {return c.header;}),
    preservedNames:plan.restoreHeaders, warnings:[text_(language,'setting.formUpdate.skip'),text_(language,'setting.formUpdate.doNotEdit')],fingerprint:fingerprint};
  return {record:r,context:context,plan:plan,target:target,template:template,accepting:accepting,preview:preview};
}

function nativeFormDigest_(metadata) {
  return adminDigest_(managedFormShape_({items:metadata.items,info:metadata.info,settings:metadata.settings}));
}

function nativeExpectedChange_(metadata, operation) {
  const next = JSON.parse(JSON.stringify(metadata)), index = next.items.findIndex(function(i) {return i.itemId === operation.id;});
  if (operation.kind === 'delete') next.items.splice(index,1);
  if (operation.kind === 'move') next.items.splice(operation.index,0,next.items.splice(index,1)[0]);
  if (operation.kind === 'description') next.info.description = operation.value;
  if (operation.kind === 'field') {
    if (['title','description'].includes(operation.key)) next.items[index][operation.key] = operation.value;
    else next.items[index].native[operation.key] = operation.value;
  }
  return next;
}

function nativeNextChange_(plan, current) {
  const equal = function(a,b) {return JSON.stringify(managedFormShape_(a)) === JSON.stringify(managedFormShape_(b));};
  const added = plan.items.find(function(i) {return i.itemId.indexOf('new:') === 0;});
  if (added) return {kind:'create',id:added.itemId,type:added.native.type};
  for (const desired of plan.items) {
    const item = current.items.find(function(i) {return i.itemId === desired.itemId;});
    if (!item) throw recoveryError_('FORM_EXTERNAL', '更新対象の質問がなくなりました。フォームの外部変更を確認してください。');
    for (const key of ['title','description']) if (!equal(item[key],desired[key])) return {kind:'field',id:item.itemId,key:key,value:desired[key]};
    for (const key of Object.keys(desired.native).filter(function(k) {return k !== 'type';})) {
      if (!equal(item.native[key],desired.native[key])) return {kind:'field',id:item.itemId,key:key,value:desired.native[key]};
    }
  }
  const removed = current.items.slice().reverse().find(function(i) {return !plan.items.some(function(d) {return d.itemId === i.itemId;});});
  if (removed) return {kind:'delete',id:removed.itemId};
  for (let index=0;index<plan.items.length;index++) if (current.items[index].itemId !== plan.items[index].itemId) return {kind:'move',id:plan.items[index].itemId,index:index};
  if ((current.info.description || '') !== plan.description) return {kind:'description',value:plan.description};
  return null;
}

function nativeApplyChange_(record, form, operation) {
  if (operation.kind === 'create') {form['add' + NATIVE_FORM_TYPES_[operation.type] + 'Item']();return;}
  if (operation.kind === 'description') {form.setDescription(operation.value);return;}
  const item = nativeTypedItem_(form.getItemById(Number(operation.id)));
  if (operation.kind === 'delete') {form.deleteItem(item.getIndex());return;}
  if (operation.kind === 'move') {form.moveItem(item.getIndex(),operation.index);return;}
  const key = operation.key, value = operation.value;
  const setters = {title:'setTitle',description:'setHelpText',required:'setRequired',other:'showOtherOption',rows:'setRows',columns:'setColumns',includesYear:'setIncludesYear',width:'setWidth',videoUrl:'setVideoUrl'};
  if (setters[key]) {item[setters[key]](value);return;}
  if (key === 'bounds') {item.setBounds(value[0],value[1]);return;}
  if (key === 'labels') {item.setLabels(value[0],value[1]);return;}
  if (key === 'alignment') {item.setAlignment(FormApp.Alignment[value]);return;}
  function navigation(option) {return option.goToSectionId ? form.getItemById(Number(option.goToSectionId)).asPageBreakItem() : FormApp.PageNavigationType[option.goToAction];}
  if (key === 'navigation') {item.setGoToPage(navigation(value));return;}
  if (key === 'choices') {
    item.setChoices(value.map(function(c) {return c.goToSectionId || c.goToAction ? item.createChoice(c.value,navigation(c)) : item.createChoice(c.value);}));return;
  }
  if (key === 'imageHash') {
    const sourceId = Object.keys(record.formUpdate.plan.sync.itemMap).find(function(id) {return record.formUpdate.plan.sync.itemMap[id] === operation.id;});
    const source = FormApp.openById(record.input.templateId).getItemById(Number(sourceId)).asImageItem(), blob = source.getImage();
    if (adminDigest_(blob.getBytes()) !== value) throw recoveryError_('QUESTION_IMAGE', 'ひな形の画像が変更されました。元の画像に戻してから再開してください。');
    item.setImage(blob);return;
  }
  throw recoveryError_('QUESTION_MANUAL', "未対応の更新項目です。");
}

function nativeAssignCreatedId_(plan, temporaryId, actualId) {
  const item = plan.items.find(function(i) {return i.itemId === temporaryId;}), before = managedItemQuestions_(item);
  item.itemId = actualId;
  const after = managedItemQuestions_(item), replacements = {};
  before.forEach(function(q,i) {replacements[q.questionId] = after[i].questionId;});
  Object.keys(plan.sync.itemMap).forEach(function(k) {if (plan.sync.itemMap[k] === temporaryId) plan.sync.itemMap[k] = actualId;});
  Object.keys(plan.sync.questionMap).forEach(function(k) {if (replacements[plan.sync.questionMap[k]]) plan.sync.questionMap[k] = replacements[plan.sync.questionMap[k]];});
  Object.keys(replacements).forEach(function(k) {plan.sync.columns[replacements[k]] = plan.sync.columns[k];delete plan.sync.columns[k];});
  plan.items.forEach(function(i) {(i.native.choices || []).concat(i.native.navigation ? [i.native.navigation] : []).forEach(function(c) {if (c.goToSectionId === temporaryId) c.goToSectionId = actualId;});});
}

/** FormApp の更新操作は記録を残して1件ずつ行い、応答を失った場合は再試行前に結果を照合する。 */
function applyNativeFormUpdate_(record, form) {
  const update = record.formUpdate, plan = update.plan, started = Date.now();
  if (!update.checkpoint) throw recoveryError_('FORM_PLAN');
  for (let count=0;count<150;count++) {
    if (Date.now() - started > 200000) break;
    let current = formMetadata_(record.formId), operation = update.pending;
    const before = update.checkpoint, unchanged = nativeFormDigest_(current) === nativeFormDigest_(before);
    if (!operation) {
      if (!unchanged) throw recoveryError_('FORM_EXTERNAL', 'フォームが更新計画と一致しません。外部での変更を確認してください。');
      operation = nativeNextChange_(plan,current);
      if (!operation) {update.after = managedFormContentDigest_(current);return;}
      update.pending = operation;saveManagedRecord_(record);
    }
    if (unchanged) {nativeApplyChange_(record,form,operation);current = formMetadata_(record.formId);}
    if (operation.kind === 'create') {
      const extra = current.items.filter(function(i) {return !before.items.some(function(b) {return b.itemId === i.itemId;});});
      const without = JSON.parse(JSON.stringify(current));without.items = without.items.filter(function(i) {return !extra.some(function(e) {return e.itemId === i.itemId;});});
      if (extra.length !== 1 || extra[0].native.type !== operation.type || extra[0].title || extra[0].description || current.items[current.items.length-1].itemId !== extra[0].itemId || nativeFormDigest_(without) !== nativeFormDigest_(before)) {
        throw recoveryError_('FORM_EXTERNAL', '追加した質問の結果を一意に確認できません。フォームの外部変更を確認してください。');
      }
      nativeAssignCreatedId_(plan,operation.id,extra[0].itemId);
    } else if (nativeFormDigest_(current) !== nativeFormDigest_(nativeExpectedChange_(before,operation))) {
      throw recoveryError_('FORM_EXTERNAL', 'フォームの更新結果が計画と一致しません。外部での変更を確認してください。');
    }
    update.checkpoint = current;delete update.pending;saveManagedRecord_(record);
  }
  throw recoveryError_('FORM_CHUNK', '更新を分割して保存しました。「更新を再開」で続きを反映してください。');
}

function runManagedFormUpdate(id, fingerprint) {
  return withAppLock_(function() {
    const p = previewManagedFormUpdateUnlocked_(id);
    if (p.preview.fingerprint !== fingerprint) throw recoveryError_('PREVIEW_STALE', '確認後にフォーム・回答列が更新されました。変更内容を再確認してください。');
    const r = p.record;
    delete p.plan.requests;
    r.formUpdate = {phase:'apply',plan:p.plan,accepting:p.accepting,
      checkpoint:p.target,before:managedFormContentDigest_(p.target),after:managedFormContentDigest_({items:p.plan.items,info:{description:p.plan.description}})};
    // 保存容量やサイズによる失敗は、フォームを閉じたり変更したりする前に検出する。
    saveManagedRecord_(r);
    return resumeManagedFormUpdateUnlocked_(r);
  });
}

function resumeManagedFormUpdate(id, revision) {
  return withAppLock_(function() {return resumeManagedFormUpdateUnlocked_(loadManagedRecord_(id,revision));});
}

function resumeManagedFormUpdateUnlocked_(r) {
  if (!r.formUpdate) return r;
  const context = managedUpdateContext_(r), update = r.formUpdate;
  try {
    // Forms と Sheets の両方を読み戻して確認するまで、回答受付を停止したままにする。
    if (context.form.isAcceptingResponses()) context.form.setAcceptingResponses(false);
    let current = managedUpdateMetadata_(r.formId), digest = managedFormContentDigest_(current);
    if (update.phase === 'apply') {
      applyNativeFormUpdate_(r,context.form);
      current = managedUpdateMetadata_(r.formId);digest = managedFormContentDigest_(current);
      if (digest !== update.after) throw recoveryError_('FORM_RESUME', 'フォームの更新結果を確認できません。「更新を再開」で照合してください。');
      update.phase = 'columns';saveManagedRecord_(r);
    }
    if (digest !== update.after || !update.checkpoint || nativeFormDigest_(current) !== nativeFormDigest_(update.checkpoint)) throw recoveryError_('FORM_EXTERNAL', 'フォームが更新計画と一致しません。外部での変更を確認してください。');
    if (update.phase === 'columns') {
      const result = arrangeManagedFormColumns_(context.sheet,update.plan);
      r.formSync = update.plan.sync;
      r.formSync.archivedHeaders = result.retained;
      r.baseHeaders = update.plan.order.filter(function(h) {return ![r.input.nameHeader,r.input.statusHeader,SCORING_MANAGEMENT_HEADER,sheetSchema_('en').management].concat(managedCustomColumns_(r.input).map(function(c) {return c.header;})).includes(h);});
      r.baseColumnCount = r.baseHeaders.length;
      update.phase = 'restore';update.result = result;saveManagedRecord_(r);
    }
    if (update.accepting && !managedCloseIsDue_(r)) context.form.setAcceptingResponses(true);
    r.accepting = context.form.isAcceptingResponses();r.lastError = '';r.formUpdatedAt = new Date().toISOString();
    r.lastFormUpdate = update.result;delete r.formUpdate;
    return saveManagedRecord_(r);
  } catch (error) {
    // エラーや状態の書き込みに失敗しても、保存済みの処理は再開できる。
    const saved = loadManagedRecord_(r.id);
    saved.lastError = recoveryCode_(error)||'FORM_VERIFY';
    try {saveManagedRecord_(saved);} catch (ignored) { /* 元の処理記録を正とする。 */ }
    throw error;
  }
}

function managedCanonicalSnapshot_(value) {
  if (Array.isArray(value)) return value.map(managedCanonicalSnapshot_);
  if (!value || typeof value !== 'object') return value;
  const result = {};
  Object.keys(value).sort().forEach(function(key) {result[key] = managedCanonicalSnapshot_(value[key]);});
  return result;
}

/** RFC3339 の入力を厳密に確認し、正規化前に実在しない日付を拒否する。 */
function managedFutureTime_(value) {
  const text=typeof value==='string'?value:'';
  const parts=text.match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2}):(\d{2})(?:\.\d{1,3})?(Z|[+-]\d{2}:\d{2})$/);
  if(!parts)throw recoveryError_('TIME_FORMAT', '日時はタイムゾーンを含む正しい形式で指定してください。');
  const year=Number(parts[1]),month=Number(parts[2]),day=Number(parts[3]),zone=parts[7];
  if(year<2000||month<1||month>12||day<1||day>new Date(Date.UTC(year,month,0)).getUTCDate()||Number(parts[4])>23||Number(parts[5])>59||Number(parts[6])>59||
    (zone!=='Z'&&(Number(zone.slice(1,3))>23||Number(zone.slice(4))>59)))throw recoveryError_('TIME_FORMAT', '日時が不正です。');
  const time=Date.parse(text);
  if(!isFinite(time))throw recoveryError_('TIME_FORMAT', '日時が不正です。');
  if(time<=Date.now())throw recoveryError_('TIME_FUTURE', '未来の日時を指定してください。');
  return new Date(time).toISOString();
}

function managedCloseIsDue_(record) { return !!record.closesAt && Date.parse(record.closesAt)<=Date.now(); }

// 受付開始は公開確認に連動するか、独立した日時を持つ。終了期限と手動停止を優先する。
function validateIntakeWindow_(settings) {
  if(!settings.closesAt)return;
  const end=Date.parse(settings.closesAt);
  if(settings.scheduledTime&&end<=Date.parse(settings.scheduledTime))throw recoveryError_('TIME_ORDER', '受付終了日時は資料の公開予定より後にしてください。');
  if(settings.opensAt&&end<=Date.parse(settings.opensAt))throw recoveryError_('TIME_ORDER', '受付終了日時は受付開始より後にしてください。');
}

function intakeDue_(r) {
  if(!['waiting','error'].includes(r.openState)||managedCloseIsDue_(r))return false;
  return r.opensAt?Date.parse(r.opensAt)<=Date.now():r.stage==='published';
}

function openManagedIntake_(r,form) {
  if(!form.isPublished())form.setPublished(true);
  if(!form.isAcceptingResponses())form.setAcceptingResponses(true);
  r.accepting=form.isAcceptingResponses();
  if(!r.accepting)throw recoveryError_('OPEN_VERIFY', 'フォームの受付を開始できませんでした。');
  r.openState='open';r.openError='';
}

function setIntakeWindow_(r,form,plan) {
  const settings=Object.assign({},managedPublishingSettings_(r));
  if('closesAt' in plan){
    settings.closesAt=plan.closesAt;
    r.closesAt=plan.closesAt;r.closeState=r.closesAt?'scheduled':'cancelled';r.closeError='';delete r.closedAt;
  }
  if('opensAt' in plan){
    settings.opensAt=r.opensAt=plan.opensAt;r.openError='';r.openState='waiting';
    if(intakeDue_(r))openManagedIntake_(r,form);
    else{
      if(form.isAcceptingResponses())form.setAcceptingResponses(false);
      r.accepting=form.isAcceptingResponses();
      if(r.accepting)throw recoveryError_('CLOSE_VERIFY', 'フォームの受付を停止できませんでした。');
    }
  }
  r.publishingSettings=settings;
}

/** 保存済みの希望日時と、Classroom・終了タイマーで稼働中の日時を分ける。旧記録は従来の日時を引き継ぐ。 */
function managedPublishingSettings_(record) {
  return record.publishingSettings || {scheduledTime:record.scheduledTime||'',closesAt:record.closesAt||''};
}

/** 日時の登録では、投稿・フォーム受付・終了タイマーを操作しない。共通ロック中に一括保存する。 */
function saveManagedPublishingSettings(targets, changes) {
  return manualOperation_('SETTINGS_CHECK',function(){
    if(!Array.isArray(targets)||!targets.length||targets.length>100||new Set(targets.map(function(t){return t&&t.id;})).size!==targets.length)throw recoveryError_('FORM_BATCH', '対象を1〜100件指定してください。');
    if(!changes||typeof changes!=='object'||Array.isArray(changes)||!Object.keys(changes).length||Object.keys(changes).some(function(k){return !['scheduledTime','opensAt','closesAt'].includes(k);}))throw recoveryError_('TIME_FORMAT', '登録する日時の形式が不正です。');
    const normalized={};Object.keys(changes).forEach(function(k){normalized[k]=changes[k]===''?'':managedFutureTime_(changes[k]);});
    const records=getManagedRecords_(),updated=targets.map(function(t){
      if(!t||!t.id||!t.revision)throw recoveryError_('PREVIEW_STALE', '対象の更新情報がありません。状態を更新してください。');
      const r=records.find(function(item){return item.id===t.id;});
      if(!r)throw recoveryError_('RECORD_READ', '管理対象の記録がありません。');assertManagedOwner_(r);
      if(r.revision!==t.revision)throw recoveryError_('PREVIEW_STALE', '記録が更新されました。状態を更新してください。');
      if(r.kind!=='form'||r.formUpdate||r.settingsUpdate||r.columnSetup||!['registered','published','scheduled','draft','deleted'].includes(r.stage))throw recoveryError_('FORM_GATE', 'フォームの準備・更新・投稿結果の確認を完了してください。');
      const settings=Object.assign({},managedPublishingSettings_(r),normalized);
      validateIntakeWindow_(settings);
      return Object.assign({},r,{publishingSettings:settings,revision:Utilities.getUuid(),updatedAt:new Date().toISOString()});
    });
    const byId=new Map(updated.map(function(r){return [r.id,r];})),rows=[];
    records.forEach(function(r,i){const next=byId.get(r.id);if(!next)return;const json=JSON.stringify(next);if(json.length>40000)throw recoveryError_('RECORD_SIZE', '管理情報が大きすぎます。');rows.push({index:i,values:[next.kind,next.id,json]});});
    const blocks=managedRowBlocks_(rows);
    const sheet=managedSheet_(true);
    blocks.forEach(function(block){sheet.getRange(block.index+2,1,block.values.length,3).setValues(block.values);});
    SpreadsheetApp.flush();
    const saved=sheet.getRange(2,1,records.length,3).getDisplayValues();
    if(rows.some(function(row){return row.values.some(function(value,j){return value!==saved[row.index][j];});}))throw recoveryError_('SETTINGS_CHECK');
    return {records:updated};
  });
}

function applyManagedMaterialState_(record, post) {
  if(!post||!post.id||!['DRAFT','PUBLISHED','DELETED'].includes(post.state))throw recoveryError_('POST_CHECK', '資料の状態を確認できません。投稿結果を照合してください。');
  if(record.materialId&&String(record.materialId)!==String(post.id))throw recoveryError_('POST_CHECK', '資料IDが一致しません。');
  // 予約資料の creationTime は下書きの作成日時なので、公開日時と区別する。
  if(post.state==='PUBLISHED'){
    if(record.stage==='scheduled')record.publishedAt=Date.parse(record.scheduledTime)<=Date.now()?record.scheduledTime:new Date().toISOString();
    else if(record.stage==='draft'||record.stage==='schedule_review')record.publishedAt=new Date().toISOString();
    else if(!record.publishedAt)record.publishedAt=post.creationTime||new Date().toISOString();
  }else delete record.publishedAt;
  record.materialId=String(post.id);record.scheduledTime=post.state==='DRAFT'?post.scheduledTime||'':'';
  record.stage=post.state==='PUBLISHED'?'published':post.state==='DELETED'?'deleted':post.scheduledTime?'scheduled':'draft';
  record.postUrl=post.alternateLink||'';record.postedAt=post.creationTime||record.postedAt||'';
  record.materialCheckedAt=new Date().toISOString();delete record.materialChange;
  delete record.materialFailures;delete record.materialRetryAt;delete record.materialWarning;
  delete record.materialWarningCode;delete record.materialRetryMinutes;
  return record;
}

function isManagedMaterialScheduled_(r) {
  return r.kind==='form'&&r.stage==='scheduled'&&!!r.materialId&&Number.isFinite(Date.parse(r.scheduledTime));
}

function previewManagedFormAction(id, action, options) {
  return withAppLock_(function(){return previewManagedFormActionUnlocked_(id,action,options,{}).preview;});
}
function previewManagedFormActionUnlocked_(id, action, options, context) {
  if(!context.records)context.records=getManagedRecords_(undefined,context);
  const r=loadManagedRecord_(id,undefined,context.records),desired={};let snapshot,form;options=options||{};
  if(options.revision&&options.revision!==r.revision)throw recoveryError_('PREVIEW_STALE', '記録が更新されました。最新の状態を確認してください。');
  if(context.batchPosting&&(r.kind!=='form'||!['registered','draft'].includes(r.stage)||r.columnSetup))throw recoveryError_('FORM_GATE', '一括投稿できる状態ではありません。フォームの準備と投稿状態を確認してください。');
  if(r.settingsUpdate&&action!=='close')throw recoveryError_('SETTINGS_RESUME', '設定の更新が途中です。「設定の更新を再開」を完了してください。');
  if(r.formUpdate&&action!=='close')throw recoveryError_('FORM_RESUME', 'フォームの更新が途中です。「更新を再開」を完了してください。');
  const posting=action==='publish'||action==='schedule',windowEdit=action==='window';
  if(windowEdit&&(!r.materialId||!['scheduled','published','draft'].includes(r.stage)))throw recoveryError_('POST_CHECK', '投稿状態を確認してください。');
  if(action==='schedule'||action==='reschedule')desired.scheduledTime=managedFutureTime_(options.scheduledTime);
  if(posting||windowEdit||action==='reschedule'&&options.applyWindow===true){
    for(const key of ['opensAt','closesAt']){
      if(Object.prototype.hasOwnProperty.call(options,key))desired[key]=options[key]===''?'':managedFutureTime_(options[key]);
    }
    if(posting&&!('opensAt' in desired))desired.opensAt='';
  }
  if(posting||windowEdit||action==='reschedule'){
    validateIntakeWindow_(Object.assign({scheduledTime:r.scheduledTime,opensAt:r.opensAt,closesAt:r.closesAt},desired));
    if('opensAt' in desired&&managedCloseIsDue_(Object.assign({},r,desired)))throw recoveryError_('PAST_CLOSE', '受付終了日時を過ぎています。終了予約を変更・取消してください。');
  }
  if(['set-close','cancel-close'].includes(action)) {
    if(r.kind!=='form'||!['registered','published','scheduled','draft','deleted','publish_review','schedule_review'].includes(r.stage))throw recoveryError_('FORM_GATE', 'フォームの準備を完了してください。');
    if(action==='set-close') {
      desired.closesAt=managedFutureTime_(options.closesAt);
      let scheduled=r.scheduledTime;
      if(r.materialId){snapshot=managedPostService_(r).get(r.courseId,r.materialId);scheduled=snapshot.state==='DRAFT'?snapshot.scheduledTime:'';}
      else if(r.materialChange&&r.materialChange.scheduledTime)scheduled=r.materialChange.scheduledTime;
      validateIntakeWindow_({scheduledTime:scheduled,opensAt:r.opensAt,closesAt:desired.closesAt});
    }else if(!r.closesAt)throw recoveryError_('ACTION_SELECT', '受付終了の予約がありません。');
    snapshot={material:snapshot||null,accepting:FormApp.openById(r.formId).isAcceptingResponses()};
  }else if(action==='delete') {
    if(!managedPostId_(r)||r.stage==='deleted')throw recoveryError_('POST_GONE', '削除対象の投稿がありません。');
    snapshot=managedPostService_(r).get(r.courseId,managedPostId_(r));
  }else if(['publish','schedule','reschedule','cancel-schedule','open','close','window'].includes(action)) {
    if(['publish','schedule','reschedule'].includes(action)&&r.materialSettingsSaved===false)throw recoveryError_('POST_SAVE', '投稿タイトルと投稿文の「設定を保存」を押してから投稿・予約してください。');
    if(r.kind!=='form'||!(['registered','published','scheduled','draft','deleted','publish_review','schedule_review'].includes(r.stage)||(action==='close'&&r.stage==='delete_review')))throw recoveryError_('FORM_GATE', 'フォームの準備が完了していません。');
    if(['publish','schedule'].includes(action)&&!['registered','deleted','draft'].includes(r.stage))throw recoveryError_('POST_CHECK', '投稿済み・予約済み、または投稿結果の確認待ちです。投稿結果を照合してください。');
    if(['reschedule','cancel-schedule'].includes(action)&&!['scheduled','draft'].includes(r.stage))throw recoveryError_('POST_CHECK', '予約を変更できません。公開状態・投稿結果を照合してください。');
    if(action==='cancel-schedule'&&r.stage!=='scheduled')throw recoveryError_('POST_GONE', '資料の予約がありません。');
    if(['publish','schedule','open'].includes(action)&&managedCloseIsDue_(Object.assign({},r,Object.prototype.hasOwnProperty.call(desired,'closesAt')?{closesAt:desired.closesAt}:{})))throw recoveryError_('PAST_CLOSE', '受付終了日時を過ぎています。終了予約を変更・取消してから受付を開始してください。');
    form=FormApp.openById(r.formId);
    snapshot={published:form.isPublished(),accepting:form.isAcceptingResponses()};
    if(['publish','schedule','reschedule','cancel-schedule'].includes(action)&&r.materialId&&r.stage!=='deleted') {
      snapshot.material=managedPostService_(r).get(r.courseId,r.materialId);
      if(snapshot.material.state!=='DRAFT')throw recoveryError_('POST_CHECK', '資料はすでに公開または削除されています。投稿結果を照合してください。');
    }
    if(windowEdit&&r.stage==='scheduled'){
      snapshot.material=managedPostService_(r).get(r.courseId,r.materialId);
      if(snapshot.material.state!=='DRAFT'||Date.parse(snapshot.material.scheduledTime)!==Date.parse(r.scheduledTime))throw recoveryError_('POST_CHECK', '公開予約が変わりました。投稿状態を確認してください。');
    }
    if(!['close','cancel-schedule'].includes(action)&&(!windowEdit||'opensAt' in desired)) {
      const permissions=publishedPermissions_(r.formId), settings={collectsEmail:form.collectsEmail(),quizSettings:{isQuiz:form.isQuiz()}};
      validateResponderAccess_(permissions,r.input.policy,managedRoster_(r.courseId,context).map(function(s){return s.email;}),settings.collectsEmail);
      snapshot.permissions=permissions.map(managedCanonicalSnapshot_).sort(function(a,b){return JSON.stringify(a).localeCompare(JSON.stringify(b));});snapshot.settings=settings;
    }
  }else throw recoveryError_('ACTION_SELECT', '操作が不正です。');
  const preview={id:id,action:action,title:r.materialTitle||r.title||'',courseId:r.courseId,className:r.className||'',postId:managedPostId_(r)||'',
    description:action==='delete'?(snapshot.text||snapshot.description||''):(r.input&&r.input.description||''),
    postedAt:snapshot.creationTime||r.postedAt||'',url:r.formUrl||'',scheduledTime:desired.scheduledTime||'',closesAt:Object.prototype.hasOwnProperty.call(desired,'closesAt')?desired.closesAt:r.closesAt||'',opensAt:desired.opensAt||'',accepting:snapshot.accepting,
    emailNotice:['publish','schedule','reschedule','open'].includes(action)||windowEdit&&'opensAt' in desired?text_('ja','setting.formNotice'):'',
    fingerprint:adminDigest_(managedCanonicalSnapshot_([r,action,snapshot,desired]))};
  return {preview:preview,record:r,form:form,desired:desired};
}

function runManagedFormAction(id, action, fingerprint, verifiedEmailConfirmed, options, includeDisplayState) {
  return runManagedFormAction_(id,action,fingerprint,verifiedEmailConfirmed,options,includeDisplayState,false);
}

function runManagedFormAction_(id, action, fingerprint, verifiedEmailConfirmed, options, includeDisplayState, batchPosting) {
  return withAppLock_(function(){
    const cache={batchPosting:batchPosting}, checked=previewManagedFormActionUnlocked_(id,action,options,cache);
    const p=checked.preview,r=checked.record,form=checked.form;
    if(p.fingerprint!==fingerprint)throw recoveryError_('PREVIEW_STALE', '確認後に内容が更新されました。再確認してください。');
    if(p.emailNotice&&verifiedEmailConfirmed!==true)throw recoveryError_('VERIFY_EMAIL', 'フォームのメール収集が「確認済み」であることを確認してから実行してください。');
    let savedJson=JSON.stringify(r);
    function save(){
      // GASのロック中でも、スプシの直接操作で行が移動することがある。
      const index=cache.records.findIndex(function(item){return item.id===r.id;});
      const row=cache.sheet&&cache.sheet.getRange(index+2,1,1,3).getDisplayValues()[0];
      if(!row||row[0]!==r.kind||row[1]!==r.id||row[2]!==savedJson){
        delete cache.sheet;
        cache.records=getManagedRecords_(undefined,cache);
        const current=loadManagedRecord_(r.id,r.revision,cache.records);
        if(JSON.stringify(current)!==savedJson)throw recoveryError_('POST_CHECK', '記録が更新されました。状態を更新して投稿結果を照合してください。');
      }
      const saved=saveManagedRecord_(r,cache);
      savedJson=JSON.stringify(saved);
      return saved;
    }
    if(['publish','schedule','reschedule','cancel-schedule','delete'].includes(action))ScriptApp.requireScopes(ScriptApp.AuthMode.FULL,
      ['https://www.googleapis.com/auth/'+(r.kind==='announcement'?'classroom.announcements':'classroom.courseworkmaterials')]);
    if(action==='set-close') {
      ensureManagedFormScheduleTrigger_();r.closesAt=p.closesAt;r.closeState='scheduled';r.closeError='';delete r.closedAt;
      if(r.publishingSettings)r.publishingSettings.closesAt=p.closesAt;
      return save();
    }
    if(action==='cancel-close') {
      assertManagedFormScheduleOwner_();delete r.closesAt;r.closeState='cancelled';r.closeError='';if(r.publishingSettings)r.publishingSettings.closesAt='';return save();
    }
    if(action==='delete') {
      r.stage='delete_review';save();
      managedPostService_(r).remove(r.courseId,managedPostId_(r));
      r.stage='deleted';r.deletedAt=new Date().toISOString();return save();
    }
    const plan=checked.desired;
    const needsTimer=!!(plan.opensAt||plan.closesAt||plan.scheduledTime||('opensAt' in plan&&r.stage==='scheduled'));
    if(needsTimer)ensureManagedFormScheduleTrigger_();
    if('closesAt' in plan&&!plan.closesAt&&r.closesAt)assertManagedFormScheduleOwner_();
    if(action==='close'){
      form.setAcceptingResponses(false);r.accepting=form.isAcceptingResponses();r.openState='paused';r.openError='';
      if(r.formUpdate)r.formUpdate.accepting=false;
      if(r.settingsUpdate)r.settingsUpdate.accepting=false;
      return save();
    }
    if(action==='open'){openManagedIntake_(r,form);return save();}
    if('opensAt' in plan||'closesAt' in plan)setIntakeWindow_(r,form,plan);
    if(action==='window')return save();
    if(r.stage==='deleted'&&r.materialId){r.deletedPosts=(r.deletedPosts||[]).concat([{id:r.materialId,deletedAt:r.deletedAt}]);delete r.materialId;delete r.postUrl;}
    const changing=!!r.materialId;
    r.stage=changing?'schedule_review':'publish_review';r.publishingStartedAt=new Date().toISOString();
    r.materialChange={action:action,scheduledTime:p.scheduledTime};save();
    if(action==='publish'&&!r.opensAt)openManagedIntake_(r,form);
    const service=Classroom.Courses.CourseWorkMaterials;let post;
    if(changing) {
      const body=action==='publish'?{state:'PUBLISHED'}:p.scheduledTime?{scheduledTime:p.scheduledTime}:{};
      post=service.patch(body,r.courseId,r.materialId,{updateMask:action==='publish'?'state,scheduledTime':'scheduledTime'});
    }else {
      const body={title:r.materialTitle,description:r.input.description,state:action==='schedule'?'DRAFT':'PUBLISHED',materials:[{link:{url:r.formUrl||form.getPublishedUrl()}}]};
      if(r.topicId)body.topicId=r.topicId;
      if(p.scheduledTime)body.scheduledTime=p.scheduledTime;
      post=service.create(body,r.courseId);
    }
    if(!post||!post.id)throw recoveryError_('POST_CHECK');
    // 即時作成の従来の応答形式を維持する（ID とリンクだけで十分）。
    if(!changing&&action==='publish'&&!post.state)post.state='PUBLISHED';
    applyManagedMaterialState_(r,post);
    if(r.publishingSettings)r.publishingSettings.scheduledTime=r.scheduledTime||'';
    r.accepting=form.isAcceptingResponses();
    const record=save();
    if(includeDisplayState!==true||!['publish','schedule'].includes(action))return record;
    const result={record:record,publishProgress:getFormSetupProgress_(true,cache.records).publish};
    if(needsTimer)result.scheduleTimer=getManagedFormScheduleSummary_();
    return result;
  });
}

function validateManagedPostingBatch_(targets, limit, executing) {
  if(!Array.isArray(targets)||!targets.length||targets.length>limit)throw new Error('対象を1〜'+limit+'件指定してください。');
  const ids=new Set();
  targets.forEach(function(target){
    if(!target||typeof target.id!=='string'||!target.id||!['publish','schedule'].includes(target.action)||
      (executing&&(typeof target.fingerprint!=='string'||!target.fingerprint)))throw new Error('一括投稿の対象または操作が不正です。');
    if(ids.has(target.id))throw new Error('一括投稿の対象が重複しています。');
    ids.add(target.id);
  });
}

function previewManagedFormPostingBatch(targets) {
  validateManagedPostingBatch_(targets,10,false);
  return withAppLock_(function(){
    const context={batchPosting:true,records:getManagedRecords_()};
    return {results:targets.map(function(target){
      try{return {id:target.id,preview:previewManagedFormActionUnlocked_(target.id,target.action,target.options,context).preview};}
      catch(error){return {id:target.id,error:recoveryMessage_(error,"UNKNOWN_RESULT")};}
    })};
  });
}

function runManagedFormPostingBatch(targets, verifiedEmailConfirmed) {
  validateManagedPostingBatch_(targets,3,true);
  if(verifiedEmailConfirmed!==true)throw recoveryError_('VERIFY_EMAIL', 'フォームのメール収集が「確認済み」であることを確認してから実行してください。');
  let publishProgress,scheduleTimer;
  const results=targets.map(function(target){
    try{
      const result=runManagedFormAction_(target.id,target.action,target.fingerprint,verifiedEmailConfirmed,target.options,true,true);
      publishProgress=result.publishProgress;
      if(result.scheduleTimer)scheduleTimer=result.scheduleTimer;
      return {id:target.id,record:result.record};
    }catch(error){
      // 結果が不明なクラスの保存状態は、画面の再取得で照合する。
      publishProgress=undefined;
      return {id:target.id,error:recoveryMessage_(error,'POST_CHECK')};
    }
  });
  const result={results:results};
  if(publishProgress)result.publishProgress=publishProgress;
  if(scheduleTimer)result.scheduleTimer=scheduleTimer;
  return result;
}

/** 結果が不明な場合は投稿を再作成せずに照合する。時刻だけでは公開済みと判断しない。 */
function reconcileManagedPost(id, expectedRevision) {
  return withAppLock_(function(){
    const r=loadManagedRecord_(id,expectedRevision),service=managedPostService_(r);
    if(r.stage==='publish_review'&&!r.materialId){
      const matches=[];let token;
      do{
        const options={pageSize:100,courseWorkMaterialStates:['DRAFT','PUBLISHED']};if(token)options.pageToken=token;
        const page=service.list(r.courseId,options);
        (page.courseWorkMaterial||[]).forEach(function(p){
          const sameLink=(p.materials||[]).some(function(m){return m.link&&m.link.url===r.formUrl||m.form&&m.form.formUrl===r.formUrl;});
          const intended=r.materialChange&&r.materialChange.scheduledTime;
          const stateMatches=intended?(p.state==='PUBLISHED'||p.state==='DRAFT'&&Date.parse(p.scheduledTime)===Date.parse(intended)):p.state==='PUBLISHED';
          if(sameLink&&p.title===r.materialTitle&&(p.description||'')===r.input.description&&(p.topicId||'')===(r.topicId||'')&&stateMatches&&Date.parse(p.creationTime)>=Date.parse(r.publishingStartedAt)-5000)matches.push(p);
        });token=page.nextPageToken;
      }while(token);
      if(matches.length!==1)throw recoveryError_('POST_CHECK', '投稿結果を一意に照合できません。Classroomで確認してください。自動では再投稿しません。');
      applyManagedMaterialState_(r,matches[0]);return saveManagedRecord_(r);
    }
    if(r.stage==='delete_review'){
      const post=service.get(r.courseId,managedPostId_(r));
      // アクセス権を失った場合も 404 になるため、明示的な状態でのみ削除を確認する。
      if(post.state!=='DELETED')throw recoveryError_('POST_DELETE', '投稿が残っています。対象を確認して削除を再実行できます。');
      r.stage='deleted';r.deletedAt=new Date().toISOString();return saveManagedRecord_(r);
    }
    if(r.kind==='form'&&r.materialId&&['scheduled','draft','published','schedule_review'].includes(r.stage)) {
      applyManagedMaterialState_(r,service.get(r.courseId,r.materialId));return saveManagedRecord_(r);
    }
    return r;
  });
}


function recordManagedAnnouncement_(announcement, info, cache) {
  if (!announcement || !announcement.id) throw recoveryError_('POST_CHECK');
  return saveManagedRecord_({id:'announcement:'+info.courseId+':'+announcement.id,kind:'announcement',postId:String(announcement.id),courseId:info.courseId,
    title:text_(info.language||'ja','sheet.feedbackTitle',{name:info.name}),sourceKey:info.sourceKey,identity:info.identity,attempt:info.attempt,stage:'published',postedAt:announcement.creationTime||new Date().toISOString(),postUrl:announcement.alternateLink||''},cache);
}

function assertWebOperator_() {
  const active = Session.getActiveUser().getEmail();
  const effective = Session.getEffectiveUser().getEmail();
  if (!active || !effective || active.toLowerCase() !== effective.toLowerCase()) {
    throw new Error(text_(sheetMenuLanguage_(),'sheet.menu.owner'));
  }
}

// 表示設定はブック、業務設定の版、引き継ぎ用JSONから独立させる。
const DISPLAY_PROPERTY_ = 'TURRET_DISPLAY_V1';

function displayPreferences_(value) {
  // 保管するのは希望言語。外したパックを戻せるように、現在の利用可否はここでは判定しない。
  if (!value || !validLanguageCode_(value.language) || !['system','light','dark'].includes(value.theme)) return null;
  return {language:value.language, theme:value.theme};
}

function getDisplayPreferences() {
  assertWebOperator_();
  const raw = PropertiesService.getUserProperties().getProperty(DISPLAY_PROPERTY_);
  try { return displayPreferences_(JSON.parse(raw)); }
  catch (error) { return null; }
}

function saveDisplayPreferences(value) {
  assertWebOperator_();
  // 表示設定はブックを開かず、プロジェクト内の移行ロックだけを確認する。
  for(const key of Object.keys(PropertiesService.getScriptProperties().getProperties())){
    if(key.startsWith('TURRET_MIGRATION_'))migrationRevision_(key.slice('TURRET_MIGRATION_'.length));
  }
  const prefs = displayPreferences_(value);
  // パックがない間は、前回の希望言語を維持したテーマ変更だけを受け付ける。
  if (!prefs || (effectiveLanguage_(prefs.language)!==prefs.language && getDisplayPreferences()?.language!==prefs.language))
    throw new Error('INVALID_DISPLAY_PREFERENCES');
  PropertiesService.getUserProperties().setProperty(DISPLAY_PROPERTY_, JSON.stringify(prefs));
  return prefs;
}

/** スクリプトの終了タグやHTMLとして解釈される文字をJSONのまま退避する。 */
function appDataScript_(id,value) {
  const json = JSON.stringify(value);
  const safe = json.replace(/[<>&\u2028\u2029]/g, ch => '\\u' + ch.charCodeAt(0).toString(16).padStart(4,'0'));
  return '<script type="application/json" id="' + id + '">' + safe + '</script>';
}

function appMessagesJson_(section, includeCommon=true) {
  const messages=Object.create(null);
  for(const language of availableLanguages_())messages[language]=messages_(language,section,includeCommon);
  return appDataScript_('turret-messages',messages);
}

/** 管理・採点・採点テンプレで同じ部品スタイルを配信する。 */
function createAppHtmlOutput_(name, preferences) {
  const prefs=displayPreferences_(preferences);
  const languages=availableLanguages_(),languageLabels={en:'English'},pack=languagePack_();
  if(pack)languageLabels[pack.language]=pack.label;
  const language=prefs||!pack?effectiveLanguage_(prefs?.language):undefined;
  const html = HtmlService.createHtmlOutputFromFile(name === 'Templates' ? 'Scoring' : name);
  const setting = name === 'Setting' ? html.getContent() : HtmlService.createHtmlOutputFromFile('Setting').getContent();
  const displayScript = setting.match(/<script id="turret-display">[\s\S]*?<\/script>/)?.[0] || '';
  if(name === 'Setting')html.setContent(setting.replace(displayScript,''));
  if (name === 'Templates') {
    const editor=html.getContent().match(/<template id="ruleBuilderTemplate">([\s\S]*?)<\/template>/);
    if(!editor)throw recoveryError_('APP_FILES', '採点テンプレ作成画面が見つかりません。Scoring.html を更新してください。');
    const url=getVerifiedWebConsoleUrl_();
    const navigation=url?' <a class="navigation-link" data-copy="common.adminLink" href="'+escapeWebLink_(url)+'" target="_blank" rel="noopener">管理画面</a> <a class="navigation-link" data-copy="common.gradingLink" href="'+escapeWebLink_(url+'?page=scoring')+'" target="_blank" rel="noopener">採点画面</a>':'';
    html.setContent(editor[1].replace('<!-- template-links -->',()=>navigation));
  }
  if (name === 'Scoring' || name === 'Templates') {
    const theme = setting.match(/<style id="app-theme">[\s\S]*?<\/style>/);
    if (!theme) throw recoveryError_('APP_FILES', '共通スタイルが見つかりません。Setting.html を更新してください。');
    html.setContent(html.getContent().replace(/<head>/g, () => '<head>\n' + theme[0]));
  }
  // 採点画面の2番目の文書は埋め込み編集画面。共通文言は親から取得する。
  let section = name.toLowerCase();
  // 本文の解析前に表示設定を適用する。保存値がなければブラウザの言語を画面側で選ぶ。
  const content = html.getContent().replace(/<title>[^<]*<\/title>/,'');
  html.setContent(content.replace(/<\/head>/g, () => {
    const initial = appDataScript_('turret-initial',{
      languages,languageLabels,requestedLanguage:prefs?.language,language,
      theme:prefs?.theme||'system', title:section+'.title',
      version:name==='Setting'?TURRET_VERSION_:undefined
    });
    const messages = appMessagesJson_(section,section===name.toLowerCase());
    section = 'templates';
    return initial + messages + displayScript + '</head>';
  }));
  return html;
}

function doGet(e) {
  assertWebOperator_();
  rememberWebConsoleUrl_();
  const page=e && e.parameter && e.parameter.page;
  const name=page==='scoring'?'Scoring':page==='templates'?'Templates':'Setting';
  // プロパティの一時障害時も画面を開き、読込失敗と再試行は画面側で扱う。
  let prefs;
  try { prefs=getDisplayPreferences(); } catch (error) {}
  const html=createAppHtmlOutput_(name,prefs);
  return html.setTitle(text_(prefs?.language||'en',name.toLowerCase()+'.title')).addMetaTag('viewport', 'width=device-width, initial-scale=1');
}

function connectWebConsole() {
  return connectWebScreen_('settings');
}

function connectScoringConsole() {
  return connectWebScreen_('scoring');
}

function openScoringRuleEditor() {
  return connectWebScreen_('templates');
}

function connectWebScreen_(page) {
  const language=sheetMenuLanguage_(),prefix='sheet.menu.',t=(key,args)=>text_(language,prefix+key,args);
  const label=t(page==='scoring'?'grading':page==='templates'?'templatesLink':'admin');
  const screen={screen:label};
  const result = withBookLock_(function() {
    const active = SpreadsheetApp.getActiveSpreadsheet();
    if (!active) throw new Error(t('active'));
    // 中断後も同じブックの管理画面を開けるようにする。接続先を変更しない。
    const props=PropertiesService.getScriptProperties(),target=props.getProperty('TURRET_WEB_TARGET');
    if(target===active.getId()&&page==='settings'&&props.getProperty('TURRET_MIGRATION_'+target))return getVerifiedWebConsoleUrl_();
    migrationRevision_(active.getId());
    if(target&&target!==active.getId())migrationRevision_(target);
    PropertiesService.getScriptProperties().setProperty('TURRET_WEB_TARGET', active.getId());
    PropertiesService.getScriptProperties().setProperty('TURRET_BOUND_TEMPLATE', active.getId());
    const url = getVerifiedWebConsoleUrl_();
    return url && (page === 'scoring' || page === 'templates') ? url + '?page=' + page : url;
  });
  const body = result ?
    '<p id="openStatus" role="status">' + t('opening',screen) + '</p>' +
    '<p><a href="' + escapeWebLink_(result) + '" target="_blank" rel="noopener">' + t('open',screen) + '</a></p>' +
    '<label for="webUrl">' + t('url') + '</label><input id="webUrl" readonly value="' + escapeWebLink_(result) + '" onclick="this.select()">' +
    '<button onclick="copyUrl()">' + t('copy') + '</button><span id="copyStatus" role="status"></span>' +
    '<script>async function copyUrl(){const input=document.getElementById("webUrl");input.focus();input.select();let copied=false;' +
    'try{await navigator.clipboard.writeText(input.value);copied=true;}catch(e){try{copied=document.execCommand("copy");}catch(ignored){}}' +
    'document.getElementById("copyStatus").textContent=copied?'+JSON.stringify(t('copied'))+':'+JSON.stringify(t('manual'))+';}' +
    'try{const tab=window.open("about:blank","_blank");if(tab){tab.opener=null;tab.location.href=document.getElementById("webUrl").value;google.script.host.close();}' +
    'else{document.getElementById("openStatus").textContent='+JSON.stringify(t('blocked',screen))+';}}' +
    'catch(e){document.getElementById("openStatus").textContent='+JSON.stringify(t('blocked',screen))+';}</script>' :
    ['connected','deploy','access'].map(key=>'<p>'+t(key)+'</p>').join('');
  let theme;
  try { theme=getDisplayPreferences()?.theme; } catch (error) {}
  const scheme=theme==='light'||theme==='dark'?theme:'light dark';
  const html = HtmlService.createHtmlOutput('<!doctype html><html lang="' + language + '"><head><meta charset="utf-8"><style>' +
    'html{color-scheme:'+scheme+'}body{font:14px sans-serif;padding:12px;background:Canvas;color:CanvasText}input{display:block;box-sizing:border-box;width:100%;padding:10px;margin:8px 0 12px}' +
    'a{color:LinkText}button{padding:8px 14px;cursor:pointer}#copyStatus{display:block;margin-top:10px}</style></head><body>' + body + '</body></html>').setWidth(620).setHeight(280);
  SpreadsheetApp.getUi().showModelessDialog(html, label);
}

/** doGet からだけ呼ぶ。コンテナに紐付く getUrl() は、コピー元の古い URL を返す場合がある。 */
function rememberWebConsoleUrl_() {
  const url = ScriptApp.getService().getUrl();
  if (!isPublishedWebConsoleUrl_(url)) return;
  const props = PropertiesService.getScriptProperties();
  const entry = JSON.stringify({ scriptId: ScriptApp.getScriptId(), url: url });
  if (props.getProperty('TURRET_WEB_ENTRY') === entry) return;
  try { migrationRevision_(); }
  catch (error) { if (recoveryCode_(error)==='MIGRATION_ACTIVE') return; throw error; }
  props.setProperty('TURRET_WEB_ENTRY', entry);
}

function isPublishedWebConsoleUrl_(url) {
  // 学校ドメイン付きURLは、デプロイ画面とgetUrl()でドメインの位置が異なる場合がある。
  return typeof url === 'string' && /^https:\/\/script\.google\.com\/(?:macros|a\/macros\/[A-Za-z0-9.-]+|a\/[A-Za-z0-9.-]+\/macros)\/s\/[A-Za-z0-9_-]+\/exec$/.test(url);
}

function getVerifiedWebConsoleUrl_() {
  let entry;
  try { entry = JSON.parse(PropertiesService.getScriptProperties().getProperty('TURRET_WEB_ENTRY') || 'null'); }
  catch (error) { return null; }
  return entry && entry.scriptId === ScriptApp.getScriptId() && isPublishedWebConsoleUrl_(entry.url) ? entry.url : null;
}

function escapeWebLink_(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
}

function getWebConsoleBootstrap() {
  const active = SpreadsheetApp.getActiveSpreadsheet();
  if (!active) assertWebOperator_();
  return buildWebConsoleBootstrap_(active);
}

function scoringGetBootstrap() {
  assertWebOperator_();
  const bootstrap = buildWebConsoleBootstrap_(SpreadsheetApp.getActiveSpreadsheet());
  if (!bootstrap.connected) return {bootstrap: bootstrap, config: null};
  try {
    return {bootstrap: bootstrap, config: scoringLegacyApiGetConfig_()};
  } catch (error) {
    return {bootstrap: bootstrap, config: null, configError: recoveryMessage_(error,'SCORE_RESTORE')};
  }
}

function buildWebConsoleBootstrap_(active) {
  const id = active ? active.getId() : PropertiesService.getScriptProperties().getProperty('TURRET_WEB_TARGET');
  return { web: !active, connected: !!id, spreadsheetId: id || '', canCopyOperation:!!active || PropertiesService.getScriptProperties().getProperty('TURRET_BOUND_TEMPLATE')===id,
    url: id ? 'https://docs.google.com/spreadsheets/d/' + id + '/edit' : '',
    settingsUrl: getVerifiedWebConsoleUrl_() || '',
    scoringUrl: getVerifiedWebConsoleUrl_() ? getVerifiedWebConsoleUrl_() + '?page=scoring' : '' };
}

function createWebOperation(name,displayLanguage) {
  return withAppLock_(function() {
    if (SpreadsheetApp.getActiveSpreadsheet() || PropertiesService.getScriptProperties().getProperty('TURRET_WEB_TARGET')) {
      throw recoveryError_('BOOK_SEPARATE', '既存の運用に接続済みです。別の運用は別のGASプロジェクトで作成してください。');
    }
    assertWebOperator_();
    name = String(name || '').trim();
    if (!name || name.length > 100) throw recoveryError_('BOOK_NAME', '運用名を1〜100文字で入力してください。');
    const props = PropertiesService.getScriptProperties();
    if (props.getProperty('TURRET_WEB_CREATING')) throw recoveryError_('BOOK_CREATE', '前回の作成結果を確認してください。Driveに作成されたスプシを確認し、重複作成を避けてください。');
    props.setProperty('TURRET_WEB_CREATING', name);
    const ss = SpreadsheetApp.create(name);
    props.setProperty('TURRET_WEB_TARGET', ss.getId());
    ss.setSpreadsheetTimeZone('Asia/Tokyo');
    props.deleteProperty('TURRET_WEB_CREATING');
    initializeSheetsUnlocked_(displayLanguage,ss.getId());
    return getWebConsoleBootstrap();
  });
}

function previewNextOperation(name, folder) {
  return withAppLock_(function(){return previewNextOperationUnlocked_(name,folder);});
}
function previewNextOperationUnlocked_(name, folder) {
  if(!getWebConsoleBootstrap().canCopyOperation)throw recoveryError_('BOOK_SEPARATE');
  name=String(name||'').trim();if(!name||name.length>100)throw recoveryError_('BOOK_NAME', '新しい運用名を1〜100文字で入力してください。');
  const folderId=managedId_(folder);DriveApp.getFolderById(folderId).getName();
  const ss=getAppSpreadsheet_(),config=getConfig_(),schema=operationSchema_(ss);
  const classes=adminSheetValues_(ss.getSheetByName(schema.names.classes)),students=adminSheetValues_(ss.getSheetByName(schema.names.students));
  return {name:name,folderId:folderId,sourceId:ss.getId(),
    rosterRevision:classes.length||students.length?adminDigest_([classes,students]):null,
    fingerprint:adminDigest_([name,folderId,ss.getId(),config,classes,students,getAutomationSchedule_()])};
}
function createNextOperation(name, folder, fingerprint) {
  return withAppLock_(function(){
    const p=previewNextOperationUnlocked_(name,folder);if(p.fingerprint!==fingerprint)throw recoveryError_('PREVIEW_STALE', '確認後に設定が更新されました。');
    let record=getManagedRecords_().find(function(r){return r.kind==='copy'&&r.requestFingerprint===fingerprint;});
    if(record){assertManagedOwner_(record);if(record.stage==='ready')return nextOperationResult_(record);
      if(record.stage==='sanitizing')throw recoveryError_('BOOK_COPY', '複製先の初期化結果を確認してください。新しい回答を消さないよう、初期化を自動で繰り返しません。', 'https://docs.google.com/spreadsheets/d/'+record.copyId+'/edit');
      if(!record.copyId)throw recoveryError_('BOOK_COPY', '複製結果をDriveで確認してください。自動では再複製しません。');}
    else{
      record=saveManagedRecord_({id:Utilities.getUuid(),kind:'copy',stage:'creating',requestFingerprint:fingerprint,title:p.name});
      const file=Drive.Files.copy({name:p.name,parents:[p.folderId]},p.sourceId,{fields:'id'});
      if(!file||!file.id)throw recoveryError_('BOOK_COPY', '複製したスプシIDを確認できません。Driveで作成結果を確認してください。');
      record.copyId=file.id;record.stage='copied';saveManagedRecord_(record);
    }
    if(!record.copyId||record.copyId===p.sourceId)throw recoveryError_('BOOK_COPY', '複製元は変更できません。複製先IDを確認してください。');
    const copy=SpreadsheetApp.openById(record.copyId);
    if(copy.getId()!==record.copyId)throw recoveryError_('BOOK_COPY', '複製先のIDが一致しません。Driveで確認してください。');
    record.stage='sanitizing';saveManagedRecord_(record);
    let stage='roster';
    const url='https://docs.google.com/spreadsheets/d/'+record.copyId+'/edit';
    try{
    // 新規作成したコピーだけを初期化し、コピー元の運用データは消さない。
    const schema=sheetSchema_('en'),keep=[schema.names.classes,schema.names.students];
    // 複製完了後に接続先を開き直した場合も、確認した名簿と同じものだけを残す。
    if(p.rosterRevision&&adminDigest_(keep.map(name=>adminSheetValues_(copy.getSheetByName(name))))!==p.rosterRevision)
      sheetLanguageConflict_(keep);
    // 設定前に作成したコピーでも、表示可能な名簿タブを必ず残す。
    const classes=copy.getSheetByName(schema.names.classes)||copy.insertSheet(schema.names.classes);
    if(!classes.getLastRow())classes.getRange(1,1,1,3).setValues([schema.headers.classes]);
    classes.showSheet();
    for(const sheet of copy.getSheets()){
      const name=sheet.getName();
      if(keep.includes(name))continue;
      stage='remove';
      if(copy.getId()!==record.copyId||sheet.getParent().getId()!==record.copyId||
         copy.getSheetByName(name)?.getSheetId()!==sheet.getSheetId())throw new Error('複製先の対象タブが変更されました。');
      copy.deleteSheet(sheet);
    }
    stage='verify';
    SpreadsheetApp.flush();
    stage='save';
    record.stage='ready';record.url=url;
    return nextOperationResult_(saveManagedRecord_(record));
    }catch(error){
      // 最終保存の応答が消失した場合も、初期化済みの記録を巻き戻さない。
      if(stage==='save')throw recoveryError_('COPY_SAVE', null, url);
      throw recoveryError_('BOOK_COPY', '次期コピーの初期化を停止しました。複製先の名簿・残ったタブ・新回答を確認してください。', url);
    }
  });
}

function nextOperationResult_(record) {
  const config=normalizeAppConfig_(getConfig_());config.formSources=[];
  config.reminderTo=[];
  const settingsProfile=buildSettingsProfile_(config,true),profile=JSON.parse(settingsProfile.json);
  profile.schedule.reminderEnabled=false;
  settingsProfile.json=JSON.stringify(profile,null,2);
  return Object.assign({},record,{settingsProfile});
}

// 既存のスプレッドシート内ボタンとの互換性を保つ。管理画面はすべて Web で開く。
function openMaintenanceDialog() { return connectWebConsole(); }
function openManualActionsDialog() { return connectWebConsole(); }
function openClassesSheet() { return openAdminSheet('classes'); }
function openStudentsSheet() { return openAdminSheet('students'); }
function openMappingSheet() { return openAdminSheet('mapping'); }

function adminSheetValues_(sheet) {
  if (!sheet || !sheet.getLastRow() || !sheet.getLastColumn()) return [];
  return sheet.getRange(1, 1, sheet.getLastRow(), sheet.getLastColumn()).getDisplayValues();
}

function adminNonemptyRows_(values) {
  return values.slice(1).filter(function(row) {
    return row.some(function(value) { return String(value == null ? '' : value).trim() !== ''; });
  });
}

function adminDigest_(value) {
  return Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, JSON.stringify(value), Utilities.Charset.UTF_8)
    .map(function(byte) { return ('0' + ((byte + 256) % 256).toString(16)).slice(-2); }).join('');
}

function adminActionRevision_(action, config, snapshots) {
  const {send,evaluation,errors}=(snapshots?sheetSchema_('en'):operationSchema_()).names;
  const names={send,clearEval:evaluation,clearSend:send,clearErrors:errors};
  const name = names[action];
  const values = !name ? [] : snapshots && Object.prototype.hasOwnProperty.call(snapshots,name)
    ? snapshots[name] : adminSheetValues_(getAppSpreadsheet_().getSheetByName(name));
  return adminDigest_([action, getConfigRevision_(config), values]);
}

// 旧ブックは、新規作成・初期化から独立した明示操作で移行する。
// プロパティには短い進捗だけを置く。逆変換に必要な差分は本人のDriveに保存し、照合してから使う。
function migrationCheck_(condition,code='MIGRATION_CHANGED',sheet,row) {
  if(condition)return;
  const error=recoveryError_(code);
  if(sheet)error.migrationLocation={sheet,row};
  throw error;
}

function migrationProperties_(){
  const all=PropertiesService.getScriptProperties().getProperties(),values={};
  for(const key of Object.keys(all).sort()){
    if(/^(APP_|TURRET_)/.test(key)&&!key.startsWith('TURRET_MIGRATION_')&&key!=='TURRET_WEB_ENTRY')values[key]=all[key];
  }
  return values;
}

function migrationStopped_(id,props){
  const owner=PropertiesService.getUserProperties().getProperty(AUTOMATION_OWNER_KEY_);
  const automation=readAutomationRecord_();
  migrationCheck_(!automation.enabled&&!automation.active.length&&!ScriptApp.getProjectTriggers().length&&
    !Object.keys(props).some(key=>key.startsWith('TURRET_DAILY_')),'MIGRATION_STOP');
  // 他の管理者のトリガーは一覧に出ないため、登録情報とも突き合わせる。
  for(const r of [automation,readManagedFormSchedule_(),JSON.parse(props.TURRET_RESPONSE_TRIGGER||'null')]){
    if(r)migrationCheck_((!r.owner||r.owner===owner)&&(!r.spreadsheetId||r.spreadsheetId===id)&&
      (!r.scriptId||r.scriptId===ScriptApp.getScriptId()),'MIGRATION_STOP');
  }
  migrationCheck_(!props['TURRET_INITIALIZING_'+id]&&!props.APP_CONFIG_SAVE_ERROR&&!props.APP_CONFIG_PARSE_ERROR,'CONFIG_RESTORE');
}

function migrationGrid_(sheet){
  const range=sheet.getDataRange(),cells=range.getValues(),formulas=range.getFormulas();
  // 再計算される結果は比較に使わない。数式に見える文字列とは区別する。
  formulas.forEach((row,r)=>row.forEach((formula,c)=>{if(formula)cells[r][c]={formula};}));
  return {cells,notes:range.getNotes(),formats:range.getNumberFormats()};
}

function migrationRead_(ss){
  const id=ss.getId(),props=migrationProperties_();
  migrationStopped_(id,props);
  const tabs=ss.getSheets().map(sheet=>{
    const type=SpreadsheetApp.ProtectionType;
    migrationCheck_(!sheet.getProtections(type.SHEET).length&&!sheet.getProtections(type.RANGE).length,'MIGRATION_PROTECTED');
    const url=sheet.getFormUrl();
    let formId='';
    if(url){
      const form=FormApp.openByUrl(url);
      migrationCheck_(form.getDestinationId()===id,'TAB_ID');
      formId=form.getId();
    }
    const grid=migrationGrid_(sheet);
    return {sheet,grid,meta:{id:sheet.getSheetId(),name:sheet.getName(),hidden:sheet.isSheetHidden(),url,formId,
      rows:grid.cells.length,width:grid.cells[0].length,digest:adminDigest_(grid)}};
  });
  return {id,script:ScriptApp.getScriptId(),name:ss.getName(),props,tabs};
}

function migrationVersion_(book,state){
  return adminDigest_([book.id,book.script,book.name,book.props,book.tabs.map(t=>t.meta),state]);
}

// シート名変更時にSheetsが参照名の引用符を付け外しする。式中の定数は変更しない。
function migrationFormula_(formula){
  return formula.replace(/"(?:""|[^"])*"|'(Students|生徒一覧)'!/g,(match,name)=>name?name+'!':match);
}

function migrationPlan_(ss,book){
  const {id,props,tabs}=book,ja=sheetSchema_('ja'),en=sheetSchema_('en');
  function checkHeader(sheet,read,reason='MIGRATION_LAYOUT'){
    try{return read();}
    catch(error){
      const code=error instanceof SyntaxError?'CONFIG_READ':recoveryCode_(error)||reason;
      migrationCheck_(false,code,code==='CONFIG_READ'?null:sheet,1);
    }
  }
  const internal=props.APP_CONFIG_STORAGE==='properties-v1';
  const saved=props.APP_CONFIG?checkHeader(ja.names.send,()=>parseStoredConfig_(props.APP_CONFIG),'RETURN_HEADER'):!internal&&readConfigSheet_(ss);
  migrationCheck_(saved,'CONFIG_READ');
  const config=normalizeSavedConfig_(saved,internal?{}:readSettingsInputSheet_(ss));
  // v7.1.0 は送信別名を保存していた。fields 自体がない旧設定だけは評価列と同じ既定の別名を使う。
  const legacySend=config.fields.map((field,i)=>{
    if(saved.fields)return saved.fields[i].sendHeader?.trim()||field.sourceHeader;
    const alias=getFieldEvalHeader_(field);
    if(alias!==field.sourceHeader)field.messageLabel=alias;
    return alias;
  });
  migrationCheck_(config.formSources.every(source=>source.id===id),'MIGRATION_SOURCE');
  const next={...config,replyBodyHeader:config.replyBodyHeader===ja.replyBody?en.replyBody:config.replyBodyHeader};
  checkHeader(ja.names.send,()=>validateConfigDraft_(next,en),'RETURN_HEADER');
  // 採点設定の見出しはフォームごとに異なる。対象の選択・保存時にそのタブで照合する。
  const scoring=scoringLegacyApiGetConfig_();
  scoringValidateConfigInput_(scoring);
  scoringLegacyAssertUniqueScoreCols_(scoring.scoreCols);
  scoringReadTemplateTable_(false,ja,ss);
  const updates={};
  if(!internal||config.replyBodyHeader!==next.replyBodyHeader||!saved.fields||saved.fields.some(field=>field.sendHeader!==undefined)){
    const json=JSON.stringify(next);
    migrationCheck_(utf8ByteLength_(json)<=8000,'CONFIG_SIZE');
    Object.assign(updates,{APP_CONFIG_BACKUP:json,APP_CONFIG:json,APP_CONFIG_STORAGE:'properties-v1'});
  }
  const language='TURRET_CONTENT_LANG_'+id;
  updates[language]=props[language]||'ja';
  updates['TURRET_SHEET_LANG_'+id]='en';
  const plan={id,script:book.script,name:book.name,props,updates,tabs:[]},byKey={},answers=new Map();
  const names=new Set(tabs.map(t=>t.meta.name.toLowerCase()));
  for(const tab of tabs){
    const {name,url}=tab.meta,definition=SHEET_DEFINITIONS_.get(name);
    const item=tab.item={...tab.meta,to:name,edits:[]};
    plan.tabs.push(item);
    migrationCheck_(!['_scoring_saves','_scoring_decisions'].includes(name),'OLD_SCORES');
    if(!definition)continue;
    migrationCheck_(!url&&definition.schema===ja,'MIGRATION_LAYOUT');
    const key=definition.key==='legacySystem'?'system':definition.key;
    migrationCheck_(!byKey[key],'MIGRATION_LAYOUT');
    byKey[key]=tab;
    item.to=en.names[key]||'Turret archive ('+key+')';
    migrationCheck_(!names.has(item.to.toLowerCase()),'MIGRATION_LAYOUT');
    if(!en.headers[key])continue;
    const headers=tab.grid.cells[0];
    migrationCheck_(ja.headers[key].every((h,i)=>headers[i]===h),'MIGRATION_LAYOUT',name,1);
    let target=en.headers[key];
    if(key==='send'||key==='evaluation'){
      const send=key==='send',reason=send?'RETURN_HEADER':'LEGACY_EVAL';
      const expected=ja.headers[key].concat(send?legacySend:config.fields.map(getFieldEvalHeader_));
      if(send)expected.push(config.replyBodyHeader);
      const configured=send?getConfiguredSendHeaders_(next,en):getConfiguredEvalHeaders_(next,en);
      const matches=headers.length===expected.length&&expected.every((h,i)=>headers[i]===h);
      // 旧版で重複排除された列の位置は推測しない。再準備で書き込む見出しも確認する。
      migrationCheck_(configured.length===expected.length&&new Set(expected).size===expected.length&&
        expected.every((h,i)=>h&&!(h in Object.prototype)&&
          (h===configured[i]&&matches||!/^['=]/.test(h)&&!/^['=]/.test(configured[i]))),reason,name,1);
      if(matches)target=configured;
      else{
        // 完了済みの評価履歴と空の送信シートは固定列だけを変える。送信列は次の準備時に更新する。
        migrationCheck_(send?tab.meta.rows===1:!hasPendingLegacyRows_(tab.grid.cells,ja),reason,name,1);
        const used=new Set([...ja.headers[key],...target]);
        for(const value of headers.slice(target.length)){
          const label=typeof value==='string'&&value.trim();
          migrationCheck_(label&&!used.has(label),reason,name,1);
          used.add(label);
        }
      }
    }
    target.forEach((h,c)=>edit(tab,0,c,h));
  }
  migrationCheck_(Object.keys(byKey).length&&(!internal||!byKey.input&&!byKey.config),'MIGRATION_LAYOUT');
  // 旧「フォーム管理」も同一形式の記録を読み、ID・所有者・途中状態を確認する。
  const schema=byKey.system?{...ja,names:{...ja.names,system:byKey.system.meta.name}}:ja;
  const records=getManagedRecords_(ss,null,schema),forms=new Map(),posts=new Map(),postIds=new Set();
  assertNoPendingColumns_(records);
  for(const [i,r] of records.entries()){
    const check=(ok,code)=>migrationCheck_(ok,code,schema.names.system,i+2);
    assertManagedOwner_(r,id,book.script);
    if(r.kind==='form'){
      check(['registered','published','draft','deleted'].includes(r.stage)&&!r.columnSetup&&!r.formUpdate&&!r.settingsUpdate&&
        r.openState!=='waiting'&&r.closeState!=='scheduled'&&!r.openError&&!r.closeError,'MIGRATION_PENDING');
      check(!forms.has(String(r.responseSheetId)),'TAB_ID');
      forms.set(String(r.responseSheetId),{form:r,row:i+2});
    }else if(r.kind==='announcement'){
      check(r.postId&&r.sourceKey&&['published','deleted'].includes(r.stage),'MIGRATION_PENDING');
      const post=JSON.stringify([r.courseId,r.postId]);
      // 同じ回答を再返却した履歴は同一コースの別投稿だけ許可し、後で回答の投稿済み状態も照合する。
      const previous=posts.get(r.sourceKey);
      check((!previous||r.courseId&&previous.courseId===r.courseId)&&!postIds.has(post),'MIGRATION_PENDING');
      posts.set(r.sourceKey,r);
      postIds.add(post);
    }else check(['greeting','column-plan','grade-part','grade-head'].includes(r.kind)||
      r.kind==='template'&&r.stage==='created'||r.kind==='batch'&&r.stage==='prepared'||r.kind==='copy'&&r.stage==='ready','MIGRATION_PENDING');
  }
  function edit(tab,r,c,to,formula=false){
    const cell=tab.grid.cells[r][c],from=formula?cell?.formula:cell;
    migrationCheck_(typeof from==='string','MIGRATION_LAYOUT');
    if(from!==to)tab.item.edits.push({r,c,from,to,formula});
  }
  function status(tab,r,c,kind){
    const value=tab.grid.cells[r][c],code=readStatus_(ja,value,kind);
    // v7.1.0 の回答は投稿後に「済」になる。評価データ側の「準備〇」は処理済み。
    if(kind==='response')migrationCheck_(code!=='prepared'&&!['送信エラー','反映〇'].includes(String(value).trim()),'MIGRATION_PENDING',tab.meta.name,r+1);
    migrationCheck_(code!=='unknown','MIGRATION_STATUS',tab.meta.name,r+1);
    edit(tab,r,c,writeStatus_(en,code,kind));
    return code;
  }
  for(const tab of tabs){
    const {meta,grid,item,sheet}=tab,registration=forms.get(String(meta.id)),form=registration?.form,headers=grid.cells[0];
    if(form){
      migrationCheck_(meta.formId&&meta.formId===form.formId&&meta.name===form.sheetName,'TAB_ID',schema.names.system,registration.row);
      forms.delete(String(meta.id));
    }
    if(item.to!==item.name||!form&&!sheetMatchesPrefixes_(meta.name,config.formSheetNamePrefix))continue;
    migrationCheck_(config.formSources.some(source=>source.id===id)&&headers.every(h=>typeof h==='string'),'MIGRATION_SOURCE',meta.name,1);
    const columns=checkHeader(meta.name,()=>scoringResponseColumns_(ja,headers,config));
    const management=checkHeader(meta.name,()=>managementIndex_(headers));
    const {formStatusHeader:state,emailHeader:email,studentNameHeader:name}=columns;
    if(form)migrationCheck_(form.input.statusHeader===headers[state]&&form.input.emailHeader===headers[email]&&
      form.input.nameHeader===headers[name]&&!form.baseHeaders?.some(isManagementHeader_),'MIGRATION_LAYOUT',meta.name,1);
    if(management>=0){
      const layout=checkHeader(meta.name,()=>scoringManagementLayout_(sheet,headers));
      migrationCheck_(layout||form&&management>=form.baseColumnCount,'META_NOTE',meta.name,1);
      edit(tab,0,management,en.management);
    }
    if(form?.nameFormulaVersion){
      const old=grid.cells[1]?.[name]?.formula;
      const expected=s=>managedNameFormula_(form,email,createHeaderMap_(s.headers.students),s);
      migrationCheck_(old&&migrationFormula_(old)===migrationFormula_(expected(ja))&&byKey.students,'NAME_FORMULA');
      edit(tab,1,name,expected(en),true);
    }
    item.answer={state,management,email,course:form?.courseId};
    for(let r=1;r<grid.cells.length;r++){
      const row=grid.cells[r];
      if(management>=0)migrationCheck_(scoringParseManagement_(row[management]).save?.state!=='pending','MIGRATION_PENDING',meta.name,r+1);
      const code=status(tab,r,state,'response');
      const key=makeResponseKey_(id,meta.name,r+1);
      answers.set(key,{email:String(row[email]).trim().toLowerCase(),course:form?.courseId,code,sheet:meta.name,row:r+1,
        scoreKey:scoringResponseKey_({spreadsheetId:id,sheetId:meta.id},r+1)});
    }
  }
  // 削除済みの記録も元の回答を確認できること。行番号は残っている管理タブの行を示す。
  for(const [i,r] of records.entries()){
    if(r.kind==='form')migrationCheck_(!forms.has(String(r.responseSheetId)),'TAB_ID',schema.names.system,i+2);
    if(r.kind==='announcement'||r.kind==='greeting')migrationCheck_(answers.has(r.sourceKey),'MIGRATION_SOURCE',schema.names.system,i+2);
  }
  // 独自の参照式は手作業で照合する。自動で書き直すのは登録済みの名前補完式だけ。
  const renames=plan.tabs.filter(t=>t.to!==t.name);
  for(const tab of tabs)tab.grid.cells.forEach((row,r)=>row.forEach(({formula},c)=>{
    if(!formula||tab.item.edits.some(e=>e.formula&&e.r===r&&e.c===c))return;
    migrationCheck_(!/(\bINDIRECT\s*\(|\bIMPORTRANGE\s*\(|#REF!)/i.test(formula)&&
      !renames.some(t=>formula.includes(t.name+'!')||formula.includes("'"+t.name+"'!")),'MIGRATION_FORMULA');
  }));
  const mapping=byKey.mapping?.sheet.getDataRange().getDisplayValues()||[];
  if(mapping.length)byKey.mapping.item.mapping=adminDigest_(mapping.slice(1));
  if(mapping.length)mapping[0]=en.headers.mapping;
  const assigned=readMappingEntries_(true,ss,mapping,en);
  for(let r=1;r<mapping.length;r++){
    const row=mapping[r];
    if(row.every(v=>!v))continue;
    const target=tabs.find(t=>t.meta.name===row[2]&&t.item.answer);
    const course=target?.item.answer.course;
    const unassigned=!row[3]&&!row[4];
    migrationCheck_(row[0]===id&&target&&(unassigned||row[4]&&(!course||course===row[4])),'MIGRATION_SOURCE',byKey.mapping.meta.name,r+1);
  }
  for(const kind of ['send','evaluation']){
    const tab=byKey[kind];
    if(!tab)continue;
    const values=tab.sheet.getDataRange().getDisplayValues(),h=deliveryHeaderMap_(kind,values[0],ja);
    const prepared=kind==='send'&&preparedPosts_(records,values,h,config),seen=new Set();
    if(prepared){
      tab.item.reply=next.replyBodyHeader;
      tab.item.delivery=migrationDeliveryDigest_(values,h,config,prepared);
    }
    for(let r=1;r<values.length;r++){
      const row=values[r];
      if(row.every(v=>!v))continue;
      const check=(ok,code)=>migrationCheck_(ok,code,tab.meta.name,r+1);
      const key=makeResponseKey_(...row.slice(0,3)),answer=answers.get(key);
      check(answer&&!seen.has(answer.scoreKey)&&answer.email&&answer.email===row[h['Email address']].trim().toLowerCase(),'MIGRATION_SOURCE');
      seen.add(answer.scoreKey);
      if(kind==='evaluation'){status(tab,r,5,kind);continue;}
      const code=status(tab,r,9,kind),course=assigned.get(makeMappingLookupKey_(id,row[1]))?.courseId;
      check(row[7]&&(!answer.course||answer.course===row[7])&&(!course||course===row[7]),'MIGRATION_SOURCE');
      if(code==='posted')check(answer.code==='posted'&&(!posts.has(key)||posts.get(key).courseId===row[7]),'MIGRATION_PENDING');
      else check(['empty','notPosted'].includes(code)&&prepared.has(r+1)&&!posts.has(key)&&answer.code==='waiting'&&
        !returnEvidence_(tab.grid.notes[r][9]),'MIGRATION_PENDING');
      answer.queued=true;
    }
  }
  for(const [key,answer] of answers){
    migrationCheck_(answer.code!=='waiting'||answer.queued,'MIGRATION_PENDING',answer.sheet,answer.row);
    if(posts.has(key))migrationCheck_(answer.code==='posted'&&(!answer.course||posts.get(key).courseId===answer.course),'MIGRATION_PENDING',answer.sheet,answer.row);
  }
  return plan;
}

// 宛先・本文・宛名を旧列と新列で照合する。列名は異なるため記録の照合と同じ値を使う。
function migrationDeliveryDigest_(values,h,config,prepared){
  return adminDigest_(values.slice(1).map((row,i)=>[returnContent_(row,h,config),prepared.get(i+2)?.text]));
}

function migrationMatches_(value,edit,side){
  if(edit.formula)return !!value?.formula&&migrationFormula_(value.formula)===migrationFormula_(edit[side]);
  return value===edit[side];
}

// 計画にある変更だけを一時的に元に戻して全体を照合する。新着回答は検査のみで書き戻さない。
function migrationVerify_(book,plan,side,propertySide=side){
  migrationCheck_(book.id===plan.id&&book.script===plan.script&&book.name===plan.name&&book.tabs.length===plan.tabs.length);
  const expected=(before,after,current,mode)=>mode==='from'?before:mode==='to'?after:current===after?after:before;
  for(const key of new Set([...Object.keys(book.props),...Object.keys(plan.props),...Object.keys(plan.updates)])){
    const a=plan.props[key],b=plan.updates[key]??a,value=book.props[key];
    // メニューから元のブックを初めて開くと、同じIDが接続先として保存される。
    if(a===undefined&&value===book.id&&['TURRET_WEB_TARGET','TURRET_BOUND_TEMPLATE'].includes(key))continue;
    migrationCheck_(value===expected(a,b,value,propertySide));
  }
  plan.tabs.forEach((item,i)=>{
    const {meta,grid,sheet}=book.tabs[i];
    migrationCheck_(meta.id===item.id&&meta.name===expected(item.name,item.to,meta.name,side)&&meta.hidden===item.hidden&&
      meta.url===item.url&&meta.formId===item.formId&&meta.width===item.width&&meta.rows>=item.rows,'MIGRATION_CHANGED',meta.name);
    const {cells,notes,formats}=grid;
    for(let r=item.rows;r<meta.rows;r++){
      const a=item.answer;
      // 未登録のフォームやメール空欄の回答も、同じ接続先への末尾追加ならそのまま残す。
      migrationCheck_(meta.url&&meta.formId&&(!a||cells[r][a.state]===''&&(a.management<0||cells[r][a.management]==='')),
        'MIGRATION_CHANGED',meta.name,r+1);
    }
    const original=cells.slice(0,item.rows).map(row=>row.slice());
    for(const edit of item.edits){
      const value=cells[edit.r][edit.c];
      migrationCheck_(side?migrationMatches_(value,edit,side):migrationMatches_(value,edit,'from')||migrationMatches_(value,edit,'to'),
        'MIGRATION_CHANGED',meta.name,edit.r+1);
      if(side&&edit.formula)migrationCheck_(!managedNameFormulaError_(sheet.getRange(edit.r+1,edit.c+1).getDisplayValues()[0][0]),'NAME_FORMULA',meta.name,edit.r+1);
      original[edit.r][edit.c]=edit.formula?{formula:edit.from}:edit.from;
    }
    migrationCheck_(adminDigest_({cells:original,notes:notes.slice(0,item.rows),formats:formats.slice(0,item.rows)})===item.digest,'MIGRATION_CHANGED',meta.name);
    if(side&&item.mapping)migrationCheck_(adminDigest_(sheet.getDataRange().getDisplayValues().slice(1))===item.mapping,'MIGRATION_SOURCE',meta.name);
    if(side==='to'&&item.delivery){
      const schema=sheetSchema_('en'),config={replyBodyHeader:item.reply};
      const values=sheet.getDataRange().getDisplayValues(),h=deliveryHeaderMap_('send',values[0],schema);
      const prepared=preparedPosts_(getManagedRecords_(sheet.getParent(),null,schema),values,h,config);
      migrationCheck_(migrationDeliveryDigest_(values,h,config,prepared)===item.delivery,'MIGRATION_PENDING',meta.name);
    }
  });
}

function migrationArchive_(state){
  const raw=DriveApp.getFileById(state.archiveId).getBlob().getDataAsString();
  migrationCheck_(adminDigest_(raw)===state.digest,'MIGRATION_BACKUP');
  const plan=JSON.parse(raw);
  const copy=SpreadsheetApp.openById(state.backupId),sheets=copy.getSheets();
  migrationCheck_(copy.getId()!==plan.id&&sheets.length===plan.tabs.length&&sheets.every((sheet,i)=>{
    const item=plan.tabs[i];
    return sheet.getName()===item.name&&sheet.isSheetHidden()===item.hidden&&adminDigest_(migrationGrid_(sheet))===item.digest;
  }),'MIGRATION_BACKUP');
  return plan;
}

function migrationBackup_(plan,owner){
  const raw=JSON.stringify(plan),name='Turret '+plan.id+' '+new Date().toISOString();
  migrationCheck_(utf8ByteLength_(raw)<10000000,'MIGRATION_BACKUP');
  const backupId=DriveApp.getFileById(plan.id).makeCopy(name,DriveApp.getRootFolder()).getId();
  const archiveId=DriveApp.createFile(name+'.json',raw,'application/json').getId();
  const state={phase:'applying',owner,backupId,archiveId,digest:adminDigest_(raw)};
  migrationArchive_(state);
  return state;
}

function migrationProperty_(key,value){
  const props=PropertiesService.getScriptProperties();
  if(value==null)props.deleteProperty(key);
  else props.setProperty(key,value);
  migrationCheck_(props.getProperty(key)===(value??null));
}

// ヘッダーの連続部分と、状態列の連続行をまとめる。対象外のセルや既に変換した範囲には書かない。
function migrationWrite_(book,plan,side,deadline){
  const guard=()=>migrationCheck_(Date.now()<deadline,'MIGRATION_ACTIVE');
  for(const [i,item] of plan.tabs.entries()){
    const {sheet}=book.tabs[i],name=side==='from'?item.name:item.to;
    if(sheet.getName()===name)continue;
    guard();
    migrationCheck_(sheet.getName()===(side==='from'?item.to:item.name));
    sheet.setName(name);
  }
  SpreadsheetApp.flush();
  for(const [i,item] of plan.tabs.entries()){
    const {sheet,grid}=book.tabs[i],blocks=[];
    for(const edit of item.edits){
      const {r,c,formula}=edit;
      if(!formula&&migrationMatches_(grid.cells[r][c],edit,side))continue;
      const last=blocks[blocks.length-1];
      if(!formula&&last&&!last.formula&&(r===0&&last.r===0&&last.c+last.edits.length===c||
        r>0&&last.r>0&&last.c===c&&last.r+last.edits.length===r))last.edits.push(edit);
      else blocks.push({r,c,formula,edits:[edit]});
    }
    for(const {r,c,formula,edits} of blocks){
      guard();
      const range=sheet.getRange(r+1,c+1,r?edits.length:1,r?1:edits.length);
      const formulas=range.getFormulas();
      if(formula){
        const current={formula:formulas[0][0]},edit=edits[0];
        if(migrationMatches_(current,edit,side))continue;
        migrationCheck_(migrationMatches_(current,edit,side==='to'?'from':'to'));
        range.setFormulas([[edit[side]]]);
      }else{
        const current=range.getValues().flat();
        migrationCheck_(!formulas.flat().some(Boolean)&&edits.every((edit,j)=>current[j]===edit[side==='to'?'from':'to']));
        const values=edits.map(e=>e[side]);
        range.setValues(r?values.map(v=>[v]):[values]);
      }
    }
  }
  SpreadsheetApp.flush();
}

function migrationRequest_(action,spreadsheetId,revision,confirmed){
  const deadline=Date.now()+240000;
  return withBookLock_(()=>{
    assertWebOperator_();
    const ss=getAppSpreadsheet_(),id=ss.getId(),owner=adminDigest_(Session.getEffectiveUser().getEmail().toLowerCase());
    migrationCheck_(ss.getOwner()?.getEmail().toLowerCase()===Session.getEffectiveUser().getEmail().toLowerCase(),'OWNER');
    const key='TURRET_MIGRATION_'+id,props=PropertiesService.getScriptProperties();
    let state=JSON.parse(props.getProperty(key)||'null');
    migrationCheck_(!state||state.owner===owner,'OWNER');
    const info={spreadsheetId:id,spreadsheetName:ss.getName(),changes:[],revision:'',phase:state?.phase||'ready'};
    function result(){
      return state?{...info,phase:state.phase,backupId:state.backupId,archiveId:state.archiveId}:info;
    }
    function save(phase){
      state.phase=phase;
      migrationProperty_(key,JSON.stringify(state));
    }
    try{
      if(!state&&inspectSheetLanguage_(ss).language!=='ja'){
        migrationCheck_(action==='preview','PREVIEW_STALE');
        return {...info,phase:'current'};
      }
      let book=migrationRead_(ss);
      const plan=state?migrationArchive_(state):migrationPlan_(ss,book);
      if(state)migrationVerify_(book,plan,state.phase==='complete'?'to':null);
      info.changes=plan.tabs.filter(t=>t.to!==t.name||t.edits.length).map(t=>({from:t.name,to:t.to,cells:t.edits.length}));
      info.revision=migrationVersion_(book,state);
      if(action==='preview')return result();
      const restore=action==='restore',side=restore?'from':'to';
      migrationCheck_(id===spreadsheetId&&revision===info.revision&&
        (restore?!!state:confirmed===true&&(!state||state.phase==='applying')),'PREVIEW_STALE');
      if(!state){
        state=migrationBackup_(plan,owner);
        book=migrationRead_(ss);
        migrationVerify_(book,plan,'from');
        save('applying');
      }else if(restore&&state.phase!=='restoring')save('restoring');
      migrationWrite_(book,plan,side,deadline);
      // 先に全タブのID、接続、式、記録と送信行を照合し、その後に設定・物理言語を確定する。
      migrationVerify_(migrationRead_(ss),plan,side,null);
      for(const key of Object.keys(plan.updates)){
        const current=props.getProperty(key),before=plan.props[key]??null,after=plan.updates[key];
        migrationCheck_(current===before||current===after);
        const value=restore?before:after;
        if(current!==value)migrationProperty_(key,value);
      }
      const final=migrationRead_(ss);
      migrationVerify_(final,plan,side);
      migrationCheck_(inspectSheetLanguage_(ss).language===(restore?'ja':'en'));
      if(restore){
        migrationProperty_(key,null);
        return {...result(),phase:'restored',revision:''};
      }
      save('complete');
      info.revision=migrationVersion_(final,state);
      return result();
    }catch(error){
      const reason=recoveryCode_(error)||(error.sheetConflict?'MIGRATION_LAYOUT':'MIGRATION_CHANGED');
      if(info.phase==='complete'&&state.phase==='complete'){
        if(action==='preview')return {...result(),canRestore:false};
        throw recoveryError_('PREVIEW_STALE');
      }
      if(action==='preview')return {...result(),phase:'blocked',reason,location:error.migrationLocation};
      throw recoveryError_(reason);
    }
  });
}

function previewBookMigration(){return migrationRequest_('preview');}
function applyBookMigration(spreadsheetId,revision,codeSaved){return migrationRequest_('apply',spreadsheetId,revision,codeSaved);}
function restoreBookMigration(spreadsheetId,revision){return migrationRequest_('restore',spreadsheetId,revision);}


function getAdminConsoleData() { return withAppLock_(getAdminConsoleDataUnlocked_); }

/** 管理データを取得できないときも、自動実行の状態を返して停止操作を可能にする。 */
function getAdminConsoleSnapshot(options) {
  if(options?.overview)assertWebOperator_();
  return withBookLock_(function() {
    try{operationBook_.migrationRevision=migrationRevision_();}
    catch(error){
      if(recoveryCode_(error)==='MIGRATION_ACTIVE')return {migrationOnly:true};
      throw error;
    }
    const read = function(get) {
      try { return { status: 'fulfilled', value: get() }; }
      catch (error) { return { status: 'rejected', reason: recoveryMessage_(error) }; }
    };
    const shared={readOnly:true};
    const result={admin:read(()=>getAdminConsoleDataUnlocked_(shared)),automation:read(getAutomationStateUnlocked_)};
    if(options?.overview)result.forms=read(()=>formConsoleDataUnlocked_(options,shared));
    return result;
  });
}

function getAdminConsoleDataUnlocked_(shared={}) {
  const ss=getAppSpreadsheet_(),schema=sheetSchema_('en');
  let config, recoveryRequired = false, placeholderConfig = false, conflict=false;
  const warnings = [];
  try {
    if(shared.readOnly){
      if(PropertiesService.getScriptProperties().getProperty('APP_CONFIG_STORAGE')!=='properties-v1')inspectSheetLanguage_(ss);
      operationSchema_(ss);
    }else migrateConfigStorageUnlocked_();
    config=getConfig_(ss);
  } catch (error) {
    recoveryRequired = true;
    conflict=!!error.sheetConflict;
    warnings.push(conflict?error.message:text_(adminLanguage_(),'setting.restoreAlert'));
    // 表示専用の代替処理。書き込みと送信では必ず、不正な設定を拒否する getConfig_ を呼ぶ。
    if(!conflict){
      try { config=loadConfig_(); } catch (readError) {
        warnings.push('現在の設定を表示できないため、入力欄は空です。空欄を保存済み設定とみなさないでください。');
      }
    }
    if(!config){
      placeholderConfig=true;
      config=buildDefaultConfig_(schema);
    }
  }
  const values = {}, snapshots = {};
  shared.values=values;
  const sheets = ADMIN_SHEETS.map(function(item) {
    const label=schema.names[item.key],sheet=!conflict&&ss.getSheetByName(label);
    values[item.key] = adminSheetValues_(sheet);
    snapshots[label] = values[item.key];
    return { key: item.key, label: label, exists: !!sheet, rows: adminNonemptyRows_(values[item.key]).length,
      url: sheet ? adminSheetUrl_(ss, sheet) : '' };
  });
  const classes = adminNonemptyRows_(values.classes);
  const selected = classes.filter(function(row) { return String(row[2] || '').trim() === '1' && String(row[1] || '').trim(); });
  const selectedIds = selected.map(function(row) { return String(row[1]).trim(); }).sort();
  const allStudents=adminNonemptyRows_(values.students),studentMap = sheetHeaderMap_('students',values.students[0] || []);
  const students = allStudents.filter(function(row){return String(row[studentMap['Exclude (1)']]||'').trim()!=='1';});
  const studentCourses = new Set(students.map(function(row) { return String(row[studentMap['Course ID']] || '').trim(); }));
  const lastSelection = PropertiesService.getScriptProperties().getProperty('TURRET_ROSTER_SELECTION');
  const rosterCurrent = selectedIds.length > 0 && lastSelection === JSON.stringify(selectedIds);
  const validStudents = students.length > 0 && students.every(function(row) {
    return ['Email address', 'Name', 'Course ID', 'studentId'].every(function(header) { return String(row[studentMap[header]] || '').trim(); });
  });
  const studentsReady = rosterCurrent && validStudents && selectedIds.every(function(id) { return studentCourses.has(id); });
  const emailCourses = new Map();
  allStudents.forEach(function(row) {
    const email = String(row[studentMap['Email address']] || '').trim().toLowerCase();
    const course = String(row[studentMap['Course ID']] || '').trim();
    if (!email || !course) return;
    if (!emailCourses.has(email)) emailCourses.set(email, new Set());
    emailCourses.get(email).add(course);
  });
  const mappingNeeded = Array.from(emailCourses.values()).some(function(courses) { return courses.size > 1; });
  const mappings = adminNonemptyRows_(values.mapping);
  const uniqueMappings = new Set(mappings.map(function(row){return makeMappingLookupKey_(row[0],row[2]);}));
  const mappingReady = uniqueMappings.size===mappings.length && mappings.length > 0 && mappings.every(function(row) {
    return row[0] && row[2] && row[3] && selectedIds.indexOf(String(row[4] || '').trim()) >= 0;
  });
  const mappingOptional = studentsReady && !mappingNeeded && !mappings.length;
  const sourceReady = config.formSources.length > 0 && config.formSheetNamePrefix.length > 0;
  let configError = '';
  try { validateAppConfig_(config); } catch (error) { configError = String(error.message || error); }
  let fieldsReady = false;
  try {
    const check = Object.assign({}, config, { messageTemplate: '確認用' });
    validateAppConfig_(check);
    fieldsReady = true;
  } catch (error) { /* 未完了項目は手順内で案内する。 */ }
  const templateWarnings = adminUnknownTokens_(config);
  const templateReady = !!config.messageTemplate.trim() && templateWarnings.length === 0;
  let automation;
  try { automation = getAutomationSummary_(); } catch (error) {
    automation = { enabled: false };
    recoveryRequired = true;
    warnings.push('自動実行の情報を読み取れません。Apps Scriptのトリガー画面で状態を確認してください。');
  }
  const sendHeaderMap = deliveryHeaderMap_('send',values.send[0] || [],schema);
  const sendRows = adminNonemptyRows_(values.send);
  const legacyHeader = deliveryHeaderMap_('evaluation',values.evaluation[0] || [],schema);
  const counts = { classes: classes.length, selectedClasses: selected.length, students: students.length, mappings: mappings.length,
    evalRows: adminNonemptyRows_(values.evaluation).length, sendRows: sendRows.length,
    legacyPending: adminNonemptyRows_(values.evaluation).filter(row=>readStatus_(schema,row[legacyHeader['Processing status']],'evaluation')!=='prepared').length,
    pendingSend: sendRows.filter(row=>['empty','notPosted'].includes(readStatus_(schema,row[sendHeaderMap['Posting status']],'send'))).length,
    reviewSend: sendRows.filter(row=>['unconfirmed','unknown'].includes(readStatus_(schema,row[sendHeaderMap['Posting status']],'send'))).length,
    errorRows: adminNonemptyRows_(values.errors).length };
  const prepared = !conflict && !!managedSheet_(false) && ['classes', 'students', 'send'].every(function(key) { return sheets.some(function(sheet) { return sheet.key === key && sheet.exists; }); });
  const progress = [
    { id: 'prepare', title: 'シートの準備', state: prepared ? 'complete' : 'pending', detail: prepared ? '必要なシートを作成済み' : '最初に管理用シートを準備します' },
    { id: 'classes', title: 'クラスの選択', state: selected.length ? 'complete' : 'pending', detail: selected.length ? selected.length + 'クラスを選択中' : '一覧を取得し、Classes の「Sync (1)」に 1 を入力します' },
    { id: 'students', title: '生徒の取得', state: studentsReady ? 'complete' : (students.length ? 'attention' : 'pending'), detail: studentsReady ? students.length + '名の名簿を取得済み' : '対象クラスの生徒一覧を取得・確認してください' },
    { id: 'sources', title: '回答先', state: sourceReady ? 'complete' : 'pending', detail: sourceReady ? '回答先を登録済みです。' : '「フォームを準備」で回答先を自動接続します' },
    { id: 'mapping', title: 'クラスとの対応', state: !studentsReady ? 'pending' : (mappingOptional || mappingReady ? 'complete' : 'attention'), detail: !studentsReady ? '生徒一覧を取得すると、対応表（Response mapping）が必要か確認できます' : (mappingOptional ? '任意。同じ生徒が複数クラスにいなければ省略できます' : (mappingReady ? mappings.length + '件を割り当て済み' : '対応表（Response mapping）で各フォームの送信先クラスを選んでください')) },
    { id: 'fields', title: '列と取り込み項目', state: fieldsReady ? 'complete' : 'pending', detail: fieldsReady ? config.fields.length + '項目を登録済み' : 'フォームの列と、その用途を指定します' },
    { id: 'template', title: '返信本文', state: templateReady ? 'complete' : (config.messageTemplate.trim() ? 'attention' : 'pending'), detail: templateReady ? '本文を登録済み。プレビューで内容を確認できます' : (templateWarnings[0] || '送る文面を作成します') },
    { id: 'automation', title: '自動実行', state: automation.enabled ? 'complete' : 'pending', detail: automation.enabled ? '管理トリガーを設定済み。自動実行画面で稼働状態を確認してください' : '希望の時間帯を選び、確認して開始します' }
  ];
  try {
    const records=shared.records=conflict?[]:getManagedRecords_(ss);
    if(records.some(r=>r.kind==='column-plan' && r.pending || r.kind==='form' && r.columnSetup)){
      Object.assign(progress.find(s=>s.id==='fields'),{state:'attention',detail:'列の設定が途中です。列の設定を再開してください。'});
    }
    const formProgress = getFormSetupProgress_(sourceReady,records);
    progress.push(formProgress.forms, formProgress.publish);
  } catch (error) {
    ['forms','publish'].forEach(function(id) { progress.push({id:id,title:id==='forms'?'フォームを準備':'資料を投稿',state:'attention',detail:'フォームの履歴を確認できません。該当手順で再取得してください。'}); });
  }
  const actionRevisions = {};
  ['send', 'clearEval', 'clearSend', 'clearErrors'].forEach(function(action) { actionRevisions[action] = adminActionRevision_(action, config, snapshots); });
  const configParseError = PropertiesService.getScriptProperties().getProperty('APP_CONFIG_PARSE_ERROR') === '1';
  if (configParseError) warnings.push('保存済み設定の読み込みに失敗しました。内部バックアップから表示した設定と設定JSONを確認してから保存してください。');
  const contentLanguage=prepared?bookContentLanguage_(ss,schema.language):null,score=resolveScoreField_(config);
  return { placeholderConfig,replyBodyHeader:schema.replyBody,sheetLanguage:schema.language,spreadsheetId:ss.getId(),spreadsheetName:ss.getName(),
    contentLanguage,replyExample:score&&!config.messageTemplate&&availableLanguages_().includes(contentLanguage)?
      text_(contentLanguage,'sheet.replyExample',{score:'{'+score.key+'}'}):'',
    managementHeader:schema.management,managementHeaders:Object.values(SHEET_SCHEMAS_).map(s=>s.management),
    statusHeader:schema.headers.send[9],sendName:schema.names.send,notPosted:schema.status.notPosted,config: config, revision: getConfigRevision_(config), progress: progress, counts: counts, sheets: sheets,
    health: buildAdminHealth_(values, recoveryRequired || configParseError),
    ready: !recoveryRequired && !configParseError && prepared && !configError && sourceReady && studentsReady && (mappingOptional || mappingReady) && templateReady,
    mappingNeeded: mappingNeeded, configParseError: configParseError, recoveryRequired: recoveryRequired, warnings: warnings,
    initialPanel: PropertiesService.getUserProperties().getProperty('TURRET_ADMIN_PANEL') || 'setup', actionRevisions: actionRevisions };
}

/** 読み取り専用の復旧案内。ログは履歴であり、問題が未解決である証拠とは限らない。 */
function buildAdminHealth_(values, recoveryRequired) {
  const items = [];
  const add = function(code, title, count, detail, action, sheetKey) {
    if (count) items.push({ code: code, title: title, count: count, detail: detail, action: action, sheetKey: sheetKey });
  };
  const schema=sheetSchema_('en'),send=values.send||[],map=deliveryHeaderMap_('send',send[0]||[],schema);
  const countStatus=(...codes)=>adminNonemptyRows_(send).filter(row=>codes.includes(readStatus_(schema,row[map['Posting status']],'send'))).length;
  add('CONFIG_RECOVERY', '設定の復旧が必要', recoveryRequired ? 1 : 0, '保存または読み取りに問題があります。', text_('ja','setting.restoreGuide'), '');
  add('SEND_REVIEW', '投稿結果を確認する', countStatus('unconfirmed','unknown'), '自動再送を止めている行です。', '「管理」の送信記録から投稿を確認します。投稿済みなら記録だけ修正し、未投稿と確認できた場合だけ再送してください。', 'send');
  add('SEND_ERROR', '送信できなかった行', countStatus('error'), '宛先や権限などの確認が必要です。', 'エラーシートの原因を解消し、宛先・本文と未投稿を確認してから対象の送信状態を「未」に戻します。', 'send');
  const evaluation = values.evaluation || [], evalMap = deliveryHeaderMap_('evaluation',evaluation[0] || [],schema);
  add('PREPARE_ERROR', '旧評価データの移行で準備できなかった行', adminNonemptyRows_(evaluation).filter(function(row) { return ['failed','unknown'].includes(readStatus_(schema,row[evalMap['Processing status']],'evaluation')); }).length,
    '生徒・対応表（Response mapping）・本文を確認してください。', '設定診断で原因を確認し、修正してください。既存の送信行がある場合は先に照合し、旧評価データ（Grade data）の該当行の処理状態（Processing status）を空欄にして本文を再生成します。', 'evaluation');
  const errors = adminNonemptyRows_(values.errors || []);
  const liveCount=items.length;
  add('FORM_UPDATE_ERROR', '元フォームへの書き戻しの記録', errors.filter(function(row) { return row[5] === 'FORM_UPDATE_ERROR'; }).length,
    '過去の失敗ログです。すでに復旧済みの場合も残ります。', '元フォームのシート名・状態列・アクセス権を確認し、「送信データを準備」を実行すると、照合できた送信行の状態を回答タブに反映します。', 'errors');
  add('ERROR_LOG', 'エラー履歴', errors.length, '過去のログ件数です。現在の未解決件数とは異なります。', '日時と対象行を照合してください。ログのクリアだけでは原因や送信状態は修復されません。', 'errors');
  const history=items.splice(liveCount);
  let lastRuns = [];
  try {
    const runs = automationRuns_();
    if (!Array.isArray(runs)) throw new Error('履歴の形式');
    const seen = new Set();
    lastRuns = runs.filter(function(run) {
      if (!run || ['import', 'delivery', 'reminder'].indexOf(run.kind) < 0 || seen.has(run.kind)) return false;
      seen.add(run.kind); return true;
    });
    const record=readAutomationRecord_();
    if(record.enabled&&record.activeSchedule?.reminderEnabled){
      const warning=reminderWarning_(record,listAutomationTriggers_(),lastRuns);
      add('REMINDER','定期メールは要確認',warning?1:0,warning,'自動実行で宛先・時間帯と直近の結果を確認してください。','');
    }
    add('AUTOMATION_RESULT', '直近の自動実行を確認', lastRuns.filter(function(run) { return run.kind!=='reminder'&&run.status !== 'success'; }).length,
      '処理ごとの直近の実行に失敗・要確認の記録があります。', '自動実行画面の実行結果とApps Scriptの実行履歴を確認し、対象行とエラーを照合してください。', 'errors');
  } catch (error) {
    add('AUTOMATION_HISTORY', '実行履歴を読み取れません', 1, '履歴の保存内容を確認できません。', 'Apps Scriptの実行履歴から直近の処理結果を確認してください。', 'errors');
  }
  return { status: items.length ? 'attention' : 'ok', items: items, history:history, lastRuns: lastRuns };
}

/** この診断では作成・書き込み関数も Classroom 呼び出しも使わない。 */
function diagnoseSetup(expectedRevision, displayLanguage) {
  return withAppLock_(function() {
    const config = getConfig_(), revision = getConfigRevision_(config);
    if (revision !== expectedRevision) throw new Error('設定が変更されました。再読込してから診断してください。');
    const language=adminLanguage_(displayLanguage);
    const result = { checkedAt: new Date().toISOString(), revision: revision, status: 'ok',
      counts: { sources: 0, sheets: 0, eligible: 0, previewed: 0, blocked: 0, skipped: 0 }, checks: [], samples: [], truncated: false };
    let rowBudget = 5000, number = 1;
    const grids=new Map();
    const check = function(severity, title, detail, action) {
      if (severity === 'error') result.status = 'error';
      else if (severity === 'warning' && result.status === 'ok') result.status = 'attention';
      if (result.checks.length < 100) result.checks.push({ severity: severity, title: title, detail: String(detail), action: action || '' });
    };
    const read = function(sheet) {
      if (!sheet || !sheet.getLastRow() || !sheet.getLastColumn()) return { raw: [], display: [] };
      if (grids.has(sheet)) return grids.get(sheet);
      const n = Math.min(Math.max(0, sheet.getLastRow() - 1), rowBudget);
      if (n < sheet.getLastRow() - 1) result.truncated = true;
      rowBudget -= n;
      const range = sheet.getRange(1, 1, n + 1, sheet.getLastColumn());
      const data={ raw: range.getValues(), display: range.getDisplayValues() };
      grids.set(sheet,data);
      return data;
    };
    const requireHeaders = function(values, required, name, ordered) {
      const headers = new Set(values[0] || []), missing = required.filter(function(h) { return !headers.has(h); });
      if (missing.length) { check('error', name + text_(language,'setting.diagnose.columns'), text_(language,'setting.diagnose.missingColumns') + missing.join(language==='ja'?'、':', '), text_(language,'setting.diagnose.checkYourColumnSettingsOr')); return false; }
      const duplicates = (values[0] || []).filter(function(h, i, all) { return h && all.indexOf(h) !== i; });
      if (duplicates.length) { check('error', name + text_(language,'setting.diagnose.columns'), text_(language,'setting.diagnose.duplicateColumns') + duplicates.join(language==='ja'?'、':', '), text_(language,'setting.diagnose.resolveDuplicateColumnNames')); return false; }
      if (ordered && ((values[0] || []).length !== required.length || required.some(function(h, i) { return values[0][i] !== h; }))) {
        check('error', name + text_(language,'setting.diagnose.columnOrder'), text_(language,'setting.diagnose.theColumnOrderOrCount'), text_(language,'setting.diagnose.backUpDataFirstThen')); return false;
      }
      return true;
    };
    if (PropertiesService.getScriptProperties().getProperty('APP_CONFIG_PARSE_ERROR') === '1') {
      check('error', text_(language,'setting.diagnose.savedSettings'), text_(language,'setting.diagnose.aSettingsReadFailed'), text_(language,'setting.diagnose.compareSettingsAndBackupBefore')); return result;
    }
    try { validateAppConfig_(config); } catch (error) {
      check('error', text_(language,'setting.diagnose.setup'), text_(language,'setting.configInvalid'), text_(language,'setting.diagnose.saveEachSetupStep')); return result;
    }
    const tokenWarnings = adminUnknownTokens_(config,language);
    if (tokenWarnings.length) { check('error', text_(language,'setting.diagnose.messagePlaceholders'), tokenWarnings.join(' '), text_(language,'setting.diagnose.choosePlaceholdersFromTheSuggestions')); return result; }
    const ss = getAppSpreadsheet_(),schema=operationSchema_(ss);
    const studentValues = read(ss.getSheetByName(schema.names.students)).display;
    if (!requireHeaders(studentValues, [1,3,4,5,6].map(i=>schema.headers.students[i]), text_(language,'setting.diagnose.students'))) return result;
    const sh = sheetHeaderMap_('students',studentValues[0]), students = new Map();
    studentValues.slice(1).forEach(function(row) {
      const email = String(row[sh['Email address']] || '').trim().toLowerCase();
      if (!email) return;
      const list = students.get(email) || [];
      list.push({ name: String(row[sh['Name']] || '').trim(), className: String(row[sh['Class name']] || '').trim(),
        courseId: String(row[sh['Course ID']] || '').trim(), studentId: String(row[sh.studentId] || '').trim(),excluded:String(row[sh['Exclude (1)']]||'').trim()==='1' });
      students.set(email, list);
    });
    if (!students.size) check('error', text_(language,'setting.diagnose.students'), text_(language,'setting.diagnose.noMatchingStudents'), text_(language,'setting.diagnose.selectClassesAndImportStudents'));
    const mappings = new Map(), mappingValues = read(ss.getSheetByName(schema.names.mapping)).display;
    if (mappingValues.length > 1) {
      if (!requireHeaders(mappingValues, [0,2,3,4,5].map(i=>schema.headers.mapping[i]), text_(language,'setting.diagnose.classMappings'))) return result;
      const mh = sheetHeaderMap_('mapping',mappingValues[0]);
      mappingValues.slice(1).forEach(function(row) {
        if (!row.some(function(v) { return String(v).trim(); })) return;
        const key = makeMappingLookupKey_(row[mh['Source spreadsheet ID']], row[mh['Source sheet']]);
        if (mappings.has(key)) check('error', text_(language,'setting.diagnose.classMappings'), text_(language,'setting.diagnose.aSourceSheetHasMultiple'), text_(language,'setting.diagnose.keepOneMappingPerSheet'));
        mappings.set(key, {courseId:String(row[mh.courseId] || '').trim()});
      });
      if (result.status === 'error') return result;
    }
    const evalValues = read(ss.getSheetByName(schema.names.evaluation)).display;
    const sendSheet = ss.getSheetByName(schema.names.send);
    const sendValues = read(sendSheet).display;
    const legacyPending = hasPendingLegacyRows_(evalValues,schema);
    let evalValid = !legacyPending || requireHeaders(evalValues, getConfiguredEvalHeaders_(config,schema), text_(language,'setting.diagnose.legacyGrades'), false);
    if (legacyPending) {
      try { validateLegacyEvaluationFields_(config,schema); } catch (error) {
        evalValid = false;
        check('error', text_(language,'setting.diagnose.legacyGradeColumns'), text_(language,'setting.legacyInvalid'), text_(language,'setting.diagnose.checkMappedFieldsAndFinish'));
      }
    }
    const sendHeaders = getConfiguredSendHeaders_(config,schema);
    // 初期準備の空シートは、送信データ準備時に現在の設定で見出しを整える。
    const emptySend = !sendSheet || sendSheet.getLastRow() <= 1;
    const sendValid = emptySend || requireHeaders(sendValues, sendHeaders, text_(language,'setting.diagnose.feedbackPosts'), true);
    if (emptySend && sendValues.length && JSON.stringify(sendValues[0]) !== JSON.stringify(sendHeaders)) {
      check('info', text_(language,'setting.diagnose.feedbackColumns'), text_(language,'setting.diagnose.noDataRowsPreparingFeedback'));
    }
    const eh=deliveryHeaderMap_('evaluation',evalValues[0]||[],schema),qh=deliveryHeaderMap_('send',sendValues[0]||[],schema);
    const evalKeys = evalValid ? collectResponseKeys_(evalValues, eh) : new Set();
    const sendRecords = indexSendRowsByResponse_(sendValid ? sendValues : [],qh);
    const cache = createFormStatusCache_(),context = scoringReadContext_(cache.spreadsheets);
    cache.read = context;
    context.mappings = mappings;
    context.sendRecords = sendRecords;
    context.boundedRead = read;
    const posted = postedResponses_(context.managed);
    const prepared=preparedPosts_(context.managed,sendValues,qh,config);
    const contentLanguage=bookContentLanguage_(ss,schema.language);
    let guard;
    try { guard=scoringBuildReturnGuard_(cache,studentValues); }
    catch(error) {
      check('error',text_(language,'setting.diagnose.formConnectionAndFeedbackRequirements'),text_(language,'setting.unavailable'),text_(language,'setting.diagnose.checkResponseTabsTrackingColumns'));
      return result;
    }
    if (sendValid && sendValues.length > 1) {
      const lastNo = Number(sendValues[sendValues.length - 1][qh.No] || 0);
      if (!isNaN(lastNo) && lastNo > 0) number = lastNo + 1;
    }
    const candidate = function(item) {
      if (result.counts.eligible >= 500) { result.truncated = true; return; }
      result.counts.eligible++;
      const fail = function(detail, action) {
        result.counts.blocked++; check('error', item.stage + ' / ' + item.sourceSheet + ' ' + text_(language,'setting.diagnose.row',{row:item.sourceRow}), detail, action || text_(language,'setting.diagnose.checkStudentsMappingsAndThe'));
      };
      const key=makeResponseKey_(item.sourceId,item.sourceSheet,item.sourceRow);
      if (!key) { fail(text_(language,'setting.diagnose.invalidSourceResponse')); return; }
      const list = students.get(item.email.trim().toLowerCase()) || [];
      const review=guard && guard.bySource.get(key);
      if (review && review.state==='excluded') { result.counts.skipped++;return; }
      if (!scoringMayReturn_(guard,key)) { fail((language==='ja'?reviewReason_(review):'') || text_(language,'setting.diagnose.couldnTVerifyTheSource'),text_(language,'setting.diagnose.checkTheResponseAndSaved'));return; }
      const mapping=mappings.get(makeMappingLookupKey_(item.sourceId,item.sourceSheet));
      const expected=mapping && mapping.courseId || review && review.courseId;
      if ((!guard && item.saved && legacyReturnConflict_(cache,config,item.sourceId,item.sourceSheet,item.sourceRow,item.email)) ||
          posted.has(key) || (review && (review.returned || review.email!==item.email.toLowerCase())) ||
          (expected && item.courseId && expected!==item.courseId)) {
        fail(text_(language,'setting.diagnose.alreadyReturnedOrTheSaved'),text_(language,'setting.diagnose.compareTheFeedbackSheetAnd'));return;
      }
      const courseId = item.courseId || expected;
      const matches = courseId ? list.filter(function(s) { return s.courseId === courseId; }) : list;
      if (matches.length !== 1) { fail(matches.length ? text_(language,'setting.diagnose.theStudentOrClassCannot') : text_(language,'setting.diagnose.theRecipientDoesnTMatch')); return; }
      const student = matches[0];
      if(student.excluded){fail(text_(language,'setting.diagnose.thisStudentIsExcludedFrom'));return;}
      if (!student.studentId || !student.courseId || (item.studentId && item.studentId !== student.studentId)) { fail(text_(language,'setting.diagnose.checkTheStudentIDAnd')); return; }
      let name = item.saved ? item.name : (student.name || item.name);
      let body = item.postText;
      if(item.saved&&!body){fail(text_(language,'setting.blocked'));return;}
      if (!item.saved) {
        if(!availableLanguages_().includes(contentLanguage)){fail(text_(language,'common.recovery.CONTENT_PACK'));return;}
        const context = { student_name: name, class_name: student.className, course_id: student.courseId, row_no: String(number++) };
        config.fields.forEach(function(field) { context[field.key] = item.fields[field.key]; });
        const reply=renderTemplateWithSections_(config.messageTemplate, context, config, contentLanguage);
        body=reply&&individualPostText_(individualGreeting_(contentLanguage,name),reply);
      }
      if (!name || !String(body || '').trim()) { fail(text_(language,'setting.diagnose.theNameOrGeneratedMessage'),text_(language,'setting.diagnose.checkTheMessagePlaceholdersAnd')); return; }
      result.counts.previewed++;
      if (result.samples.length < 10) result.samples.push({ saved: !!item.saved, stage: item.stage, sourceSheet: item.sourceSheet, sourceRow: item.sourceRow,
        email: item.email, name: name, className: item.saved ? item.className : student.className, courseId: student.courseId,
        body: body.slice(0,8000) + (body.length>8000 ? '\n'+text_(language,'setting.truncated') : '') });
      return true;
    };
    const rowItem = function(row, headers, stage) {
      return { stage: stage, sourceId: row[headers['Source spreadsheet ID']], sourceSheet: row[headers['Source sheet']], sourceRow: Number(row[headers['Source row']]),
        email: String(row[headers['Email address']] || '').trim(), name: String(row[headers['Name']] || '').trim(), fields: {} };
    };
    if (sendValid) sendValues.slice(1).forEach(function(row,i) {
      if (!row.some(function(v) { return String(v).trim(); })) return;
      const status = readStatus_(schema,row[qh['Posting status']],'send');
      if (status==='posted' || posted.has(makeResponseKey_(row[qh['Source spreadsheet ID']],row[qh['Source sheet']],row[qh['Source row']]))) { result.counts.skipped++;return; }
      if (status!=='empty' && status!=='notPosted') { result.counts.blocked++;check('error',text_(language,'setting.diagnose.feedbackPosts'),text_(language,'setting.diagnose.checkThePostingResult'),text_(language,'setting.diagnose.compareClassroomPostsWithThe'));return; }
      const item = rowItem(row, qh, text_(language,'setting.diagnose.readyToPost'));
      const key = makeResponseKey_(item.sourceId, item.sourceSheet, item.sourceRow);
      if (sendRecords.get(key)===null) { result.counts.blocked++; check('error', text_(language,'setting.diagnose.feedbackPosts'), text_(language,'setting.diagnose.multipleFeedbackRowsReferTo'), text_(language,'setting.diagnose.checkWhetherFeedbackWasPosted')); return; }
      item.saved = true; item.postText = prepared.get(i+2)?.text; item.courseId = String(row[qh['Course ID']] || '').trim();
      item.studentId = String(row[qh.studentId] || '').trim(); item.className = row[qh['Class name']];
      if (!item.courseId || !item.studentId) { result.counts.blocked++; check('error', text_(language,'setting.diagnose.feedbackPosts'), text_(language,'setting.diagnose.theSavedRecipientIsIncomplete'), text_(language,'setting.diagnose.checkCourseAndStudentIDs')); return; }
      candidate(item);
    });
    const preparedKeys = new Set(sendRecords.keys());
    if (legacyPending && evalValid) evalValues.slice(1).forEach(function(row) {
      const item = rowItem(row, eh, text_(language,'setting.diagnose.awaitingLegacyMigration'));
      const key = makeResponseKey_(item.sourceId, item.sourceSheet, item.sourceRow);
      if (!row.some(function(v) { return String(v).trim(); }) || row[eh['Processing status']] || preparedKeys.has(key)) { result.counts.skipped++; return; }
      config.fields.forEach(function(field) { item.fields[field.key] = String(row[eh.fields[getFieldEvalHeader_(field)]] || '').trim(); });
      if (candidate(item)) preparedKeys.add(key);
    });
    const gradeKeys = new Map(), unmapped = new Map();
    config.fields.filter(function(field) { return field.type === 'score_grade'; }).forEach(function(field) {
      gradeKeys.set(field.key, new Set(getFieldGradeScale_(field, config).map(function(entry) { return normalizeGradeScaleKey_(entry.from); })));
    });
    const seenSources = new Set();
    config.formSources.forEach(function(source) {
      if (seenSources.has(source.id)) return;
      seenSources.add(source.id); result.counts.sources++;
      try {
        const sheets = scoringSheets_(context,source.id).filter(function(sheet) { return isReturnSheet_(context,source.id,sheet,config.formSheetNamePrefix); });
        if (!sheets.length) check('error', text_(language,'setting.diagnose.formResponseSheets'), text_(language,'setting.diagnose.noSheetsMatchTheConfigured'), text_(language,'setting.diagnose.checkTheSheetNamePrefix'));
        sheets.forEach(function(sheet) {
          result.counts.sheets++;
          const snapshot=sheet.getSheetId && context.snapshots.get(JSON.stringify([source.id,sheet.getSheetId()]));
          const values = snapshot ? {raw:snapshot.values,display:snapshot.display} : read(sheet);
          const headers = values.display[0] || [], h = createHeaderMap_(headers);
          const required = [config.emailHeader, config.studentNameHeader, config.formStatusHeader].concat(config.fields.map(function(f) { return f.sourceHeader; }));
          if (!requireHeaders(values.display, required, sheet.getName())) return;
          if (source.id!==ss.getId()) check('ok', sheet.getName() + text_(language,'setting.diagnose.connectionAndColumns'), text_(language,'setting.diagnose.accessibleWithAllRequiredColumns'));
          values.raw.slice(1).forEach(function(row, index) {
            const rowNo = index + 2, key = makeResponseKey_(source.id, sheet.getName(), rowNo);
            const email = String(row[h[config.emailHeader]] || '').trim();
            const sourceState = readStatus_(schema,row[h[config.formStatusHeader]],'response');
            if (!email || sourceState==='posted' || posted.has(key) || evalKeys.has(key) || sendRecords.has(key)) { result.counts.skipped++;return; }
            if (!canPrepareResponse_(sourceState,sheet,rowNo,h[config.formStatusHeader]+1,key,email)) {
              result.counts.blocked++;
              check('error',sheet.getName()+' '+text_(language,'setting.diagnose.row',{row:rowNo}),text_(language,'setting.diagnose.couldnTVerifyThePosting'),text_(language,'setting.diagnose.compareWithClassroomPostingHistory'));
              return;
            }
            if (!reviewReason_(guard && guard.bySource.get(key)) && String(row[h[config.scoreSourceHeader]] == null ? '' : row[h[config.scoreSourceHeader]]).trim()==='') { result.counts.skipped++;return; }
            const item = { stage: text_(language,'setting.diagnose.awaitingPreparation'), sourceId: source.id, sourceSheet: sheet.getName(), sourceRow: rowNo, email: email, name: String(row[h[config.studentNameHeader]] || '').trim(), fields: {} };
            config.fields.forEach(function(field) {
              const raw = row[h[field.sourceHeader]];
              item.fields[field.key] = processConfiguredFieldValue_(field, raw, values.display[index + 1][h[field.sourceHeader]], config);
              if (field.type === 'score_grade' && String(raw == null ? '' : raw).trim() && !gradeKeys.get(field.key).has(normalizeGradeScaleKey_(raw))) unmapped.set(field.sourceHeader, (unmapped.get(field.sourceHeader) || 0) + 1);
            });
            candidate(item);
          });
        });
      } catch (error) { check('error', text_(language,'setting.diagnose.formAccess'), text_(language,'setting.sourceUnavailable'), text_(language,'setting.diagnose.checkSourceURLAccessAnd')); }
    });
    unmapped.forEach(function(count, header) { check('warning', text_(language,'setting.diagnose.gradeConversion') + header, count + text_(language,'setting.diagnose.unmatchedOriginalValuesWillAppear'), text_(language,'setting.diagnose.keepTheOriginalValuesOr')); });
    if (result.truncated) check('warning', text_(language,'setting.diagnose.preflightLimit'), text_(language,'setting.diagnose.checkedUpToCandidatesAnd'), text_(language,'setting.diagnose.organizeOlderDataAndCheck'));
    if (!result.counts.eligible && !result.counts.blocked) check('info', text_(language,'setting.diagnose.currentCandidates'), text_(language,'setting.diagnose.noOutstandingGradedResponsesOr'), text_(language,'setting.diagnose.checkResponsesTheGradedIndicator'));
    return result;
  });
}

/** 自動処理が共通ロック中、トリガーを操作する前に呼ぶ。 */
function assertAdminReadyForAutomation_() {
  const shared={},data=getAdminConsoleDataUnlocked_(shared);
  if(data.ready&&!shared.records)throw recoveryError_('RECORD_READ');
  for(const record of shared.records||[])assertManagedOwner_(record,data.spreadsheetId);
  if (!data.ready) {
    const incomplete = data.progress.filter(function(step) { return step.id !== 'automation' && step.state !== 'complete'; });
    throw recoveryError_('AUTOMATION_READY', '自動実行を開始する準備ができていません。' +
      (data.recoveryRequired || data.configParseError ? '設定の復旧と確認が必要です。' : incomplete.map(function(step) { return step.title; }).join('・') + 'を確認してください。'));

  }
}

function openAdminSheet(key,displayLanguage) {
  const definition = ADMIN_SHEETS.find(function(item) { return item.key === key; });
  if (!definition) throw new Error('対象のシート操作が不正です。');
  const ss = getAppSpreadsheet_(),label=operationSchema_(ss).names[key],sheet=ss.getSheetByName(label);
  if (!sheet) throw recoveryError_('SHEET_MISSING', "シートがありません。先に該当手順で作成してください。");
  if (SpreadsheetApp.getActiveSpreadsheet()) ss.setActiveSheet(sheet);
  return { url:adminSheetUrl_(ss,sheet),
    message: text_(adminLanguage_(displayLanguage),'setting.opened',{label}) };
}

function adminSheetUrl_(ss, sheet) {
  return 'https://docs.google.com/spreadsheets/d/' + ss.getId() + '/edit#gid=' + sheet.getSheetId();
}

function runAdminAction(action, confirmed, expectedRevision, displayLanguage) {
  const allowed = ['initialize', 'sheetNotes', 'classes', 'students', 'sortClasses', 'sortStudents', 'mapping', 'import', 'prepare', 'send', 'clearEval', 'clearSend', 'clearErrors'];
  if (allowed.indexOf(action) < 0) throw recoveryError_('ACTION_SELECT', '未対応の操作です。');
  return withAppLock_(function() {
    if(action==='sheetNotes')assertWebOperator_();
    const config = getConfig_();
    if (expectedRevision !== getConfigRevision_(config)) throw new Error('[TURRET:STALE] '+text_('ja','setting.staleConfig'));
    if (['send', 'clearEval', 'clearSend', 'clearErrors'].indexOf(action) >= 0) {
      if (!confirmed || confirmed.confirmed !== true) throw recoveryError_('ACTION_CONFIRM', '操作内容の確認が必要です。');
      if (confirmed.revision !== adminActionRevision_(action, config)) throw new Error('[TURRET:STALE] '+text_('ja','setting.staleRows'));
    }
    const language=adminLanguage_(displayLanguage);
    let message = '';
    switch (action) {
      case 'initialize': {
        const notes={};
        initializeSheetsUnlocked_(language,confirmed?.spreadsheetId,notes);
        message=sheetReadyMessage_(language,notes);
        break;
      }
      case 'sheetNotes': {
        const ss=getAppSpreadsheet_();
        if(confirmed?.confirmed!==true)throw recoveryError_('ACTION_CONFIRM');
        if(confirmed.spreadsheetId!==ss.getId()||confirmed.previousLanguage!==bookContentLanguage_(ss,'en'))
          throw new Error('[TURRET:STALE] '+text_(language,'setting.staleConfig'));
        const requested=confirmed.language;
        if(!validLanguageCode_(requested))throw recoveryError_('ACTION_SELECT');
        if(inspectSheetLanguage_(ss).language!=='en')throw recoveryError_('INIT_CHECK');
        const notes=applySheetNotes_(ss,requested);
        saveBookContentLanguage_(ss,requested);
        message=text_(language,'setting.notesResult',notes);
        break;
      }
      case 'classes': classroomdataUnlocked_(); message = text_(language,'setting.classesUpdated'); break;
      case 'students': message = studentdataMultiUnlocked_(language); break;
      case 'sortClasses': sortRosterSheet_(sheetSchema_('en').names.classes); message=text_(language,'setting.classesSorted'); break;
      case 'sortStudents': sortRosterSheet_(sheetSchema_('en').names.students); message=text_(language,'setting.studentsSorted'); break;
      case 'mapping': message = createMappingSheetUnlocked_(language); break;
      case 'import':
      case 'prepare': prepareSendDataUnlocked_(); message = text_(language,'setting.prepared'); break;
      case 'send': {
        const budget={deadline:Date.now()+270000};
        message=sendMessagesUnlocked_(null,false,budget);
        if(budget.rateLimited&&budget.remaining>0)message=text_(language,'setting.rateLimit',{remaining:budget.remaining,limited:1,pending:budget.remaining-1});
        else if(language!=='ja')message=deliverySummary_(budget,language);
        break;
      }
      default:
        const {send,evaluation,errors}=operationSchema_().names;
        const names={clearEval:evaluation,clearSend:send,clearErrors:errors};
        const ss=getAppSpreadsheet_(),sheet=ss.getSheetByName(names[action]);
        assertDeliverySheet_(sheet);
        try {
          if(action==='clearErrors'){
            assertErrorLogClearable_(ss,config);
            PropertiesService.getScriptProperties().deleteProperty(sendBoundaryKey_(ss));
          }
          if(action==='clearSend') clearResolvedSendRows_(sheet,config,getManagedRecords_());
          else if (sheet && sheet.getLastRow() > 1) sheet.getRange(2, 1, sheet.getLastRow() - 1, sheet.getLastColumn()).clearContent();
        } catch (error) {
          // 管理画面へ渡すときだけ、例外の追加プロパティが消えても判別できる形にする。
          if (error?.turretClearBlocked) throw new Error('[TURRET:UNRESOLVED] '+error.message);
          throw error;
        }
        message=text_(language,'setting.dataCleared',{name:names[action]});
    }
    SpreadsheetApp.flush();
    return { message: message, data: getAdminConsoleDataUnlocked_() };
  });
}

function adminUnknownTokens_(config,language='ja') {
  const known = new Set(['student_name', 'class_name', 'course_id', 'row_no'].concat(config.fields.map(function(field) { return field.key; })));
  const missing = new Set();
  const template = String(config.messageTemplate || '');
  const record = function(_, key) { if (!known.has(key)) missing.add(key); return _; };
  template.replace(friendlyPlaceholderPattern_(), function(match, legacyKey, key) { return record(match, legacyKey || key); })
    .replace(/{{[#/]?([A-Za-z_][A-Za-z0-9_]*)}}/g, record);
  return Array.from(missing).map(function(key) { return text_(language,'setting.unmappedField',{field:key}); });
}

function previewReplyTemplate(payload,displayLanguage) {
  const language=adminLanguage_(displayLanguage);
  validateConfigDraft_(payload);
  const config = normalizeAppConfig_(payload);
  const tokens = [
    { key: 'student_name', label: text_(language,'setting.example.studentName'), source: text_(language,'setting.example.studentLookup'), example: text_(language,'setting.example.exampleName') },
    { key: 'class_name', label: text_(language,'setting.example.className'), source: text_(language,'setting.example.destination'), example: text_(language,'setting.example.sampleClass') },
    { key: 'course_id', label: text_(language,'setting.example.course'), source: text_(language,'setting.example.id'), example: 'sample-course' },
    { key: 'row_no', label: text_(language,'setting.example.number'), source: text_(language,'setting.example.sourceNumber'), example: '1' }
  ];
  config.fields.forEach(function(field) {
    const scale = field.type === 'score_grade' ? getFieldGradeScale_(field, config) : [];
    tokens.push({ key: field.key, label: field.sourceHeader,
      source: text_(language,'setting.example.column',{column:field.sourceHeader}),
      example: field.type === 'score_grade' ? (scale.length ? scale[0].to : text_(language,'setting.example.missingConversion')) : (field.type === 'date' ? '2026/04/01' : text_(language,'setting.example.value',{column:field.sourceHeader})) });
  });
  const context = {};
  tokens.forEach(function(token) { context[token.key] = token.example; });
  const contentLanguage=distributionLanguage_();
  const body = renderTemplateWithSections_(config.messageTemplate, context, config, contentLanguage);
  return { text: body ? individualPostText_(individualGreeting_(contentLanguage,context.student_name),body) : '', tokens: tokens, warnings: adminUnknownTokens_(config,language) };
}

function exportSettingsProfile(includeConnections) {
  return withAppLock_(function() { return buildSettingsProfile_(getConfig_(), includeConnections); });
}

function buildSettingsProfile_(source, includeConnections) {
  const config = {};
  PROFILE_CONFIG_KEYS.forEach(function(key) { config[key] = source[key]; });
  const separate = includeConnections && typeof includeConnections === 'object';
  if (includeConnections === true) { config.formSources = source.formSources; config.reminderTo = source.reminderTo; }
  if (separate && includeConnections.reminderTo === true) config.reminderTo = source.reminderTo;
  const profile = { application: 'turret', schemaVersion: separate ? 4 : 3, exportedAt: new Date().toISOString(),
    sheetLanguage:operationSchema_().language,includesConnections: includeConnections === true, config: config, schedule: getAutomationSchedule_() };
  if (separate && includeConnections.templateFormUrl === true) {
    const url = currentTemplateFormUrl_();
    if (!url) throw recoveryError_('TEMPLATE_URL', '保存済みのひな形フォームURLがありません。「フォームを準備」でひな形からフォームを作成してください。');
    profile.templateFormUrl = normalizeTemplateFormUrl_(url);
  }
  return { filename: configurationFilename_('settings'), json: JSON.stringify(profile, null, 2) };
}

/** 各画面で同じ種類・運用名・日本時間のファイル名を使う。 */
function configurationFilename_(kind, date) {
  const ss = getAppSpreadsheet_();
  const rawName = typeof ss.getName === 'function' ? ss.getName() : 'workbook';
  const name = Array.from(String(rawName || 'workbook').replace(/[<>:"/\\|?*\u0000-\u001f]/g, '_').replace(/_+/g, '_').replace(/^[.\s]+|[.\s]+$/g, '')).slice(0, 80).join('') || 'workbook';
  const japan = new Date((date || new Date()).getTime() + 9 * 60 * 60 * 1000).toISOString();
  const timestamp = japan.slice(0, 10).replace(/-/g, '') + '-' + japan.slice(11, 19).replace(/:/g, '');
  return 'turret-' + kind + '-' + name + '-' + timestamp + '.json';
}

function requireConfigurationKind_(kind) {
  if (!gradeConfigurationKind_(kind) && ['settings', 'scoring', 'templates', 'bundle'].indexOf(kind) < 0) throw new Error('設定ファイルの種類を選んでください。');
}

/** ファイル名ではなく既存JSONの識別情報を使い、不明な形式を推測で適用しない。 */
function detectConfigurationKind_(json) {
  if (typeof json !== 'string' || utf8ByteLength_(json) > configurationFileLimit_('bundle')) throw new Error('設定JSONは1MiB以内にしてください。');
  let payload;
  try { payload = JSON.parse(json); } catch (error) { throw recoveryError_('IMPORT_FILE', 'JSONを読み取れません。書き出したファイルを選んでください。'); }
  requireProfileObject_(payload, '設定JSON');
  const unknown = '設定JSONの種類を判定できません。turretから書き出したファイルを選んでください。';
  if (payload.type !== undefined) {
    if(payload.application==='turret' && gradeConfigurationKind_(payload.type))return payload.type;
    if (payload.type === 'configuration-bundle' && payload.application === 'turret' && payload.meta === undefined) return 'bundle';
    throw new Error(unknown);
  }
  if (payload.application !== undefined) {
    if (payload.application === 'turret' && payload.meta === undefined) return 'settings';
    throw new Error(unknown);
  }
  if (payload.meta && payload.meta.type !== undefined) {
    if (payload.meta.type === 'turret-grading-template-pack') return 'templates';
    if (payload.meta.type === 'screen-config') return 'scoring';
    throw new Error(unknown);
  }
  // 識別情報がない旧採点設定だけは、採点固有の必須キーで判定する。
  const config = payload.config || payload;
  if (config && typeof config === 'object' && ['scoreCols', 'displayCols', 'colChecks'].every(function(key) { return Object.prototype.hasOwnProperty.call(config, key); })) return 'scoring';
  throw new Error(unknown);
}

/** 既存の個別JSONの形式を保ち、一括出力だけ3種類を包む。 */
function exportConfigurationFile(kind, includeConnections) {
  assertWebOperator_();
  requireConfigurationKind_(kind);
  if(gradeConfigurationKind_(kind))return withAppLock_(function(){return gradeExportConfiguration_(kind);});
  return withAppLock_(function() {
    let payload;
    if (kind === 'settings') payload = JSON.parse(buildSettingsProfile_(getConfig_(), includeConnections).json);
    else if (kind === 'scoring') payload = scoringLegacyApiExportConfig_();
    else if (kind === 'templates') payload = scoringBuildTemplatePack_();
    else payload = { application: 'turret', type: 'configuration-bundle', schemaVersion: 1, exportedAt: new Date().toISOString(),
      management: JSON.parse(buildSettingsProfile_(getConfig_(), includeConnections).json),
      scoring: scoringLegacyApiExportConfig_(), templates: scoringBuildTemplatePack_() };
    const json = JSON.stringify(payload, null, 2);
    if (utf8ByteLength_(json) > configurationFileLimit_(kind)) throw recoveryError_('EXPORT_SIZE', '設定ファイルが大きすぎます。個別の出力、または内容の整理を行ってください。');
    return { filename: configurationFilename_(kind), json: json };
  });
}

function configurationFileLimit_(kind) { return kind === 'settings' ? 131072 : 1048576; }

function parseConfigurationScoring_(payload) {
  requireProfileObject_(payload, '採点設定');
  const copy = JSON.parse(JSON.stringify(payload));
  const config = copy.config || copy;
  requireProfileObject_(config, '採点設定');
  // 回答タブの指定は運用先で選ぶ。旧採点JSONも同じ検証を使う。
  config.sheetName = '';
  scoringValidateConfigInput_(config);
  return scoringParseImportedConfig_(copy);
}

function configurationTemplateIssue_(issue,language){
  if(language==='ja')return issue.message;
  const labels={syntax:'syntax',impossible:'impossible','no-output':'noOutput',overlap:'overlap',
    unreachable:'unreachable','issue-limit':'limit','non-exhaustive':'unrestricted','analysis-limit':'large',gap:'gap'};
  const key=labels[issue.code];
  return [issue.template,issue.otherRule&&text_(language,'templates.copy.rule')+issue.otherRule,
    issue.rule&&text_(language,'templates.copy.rule')+issue.rule,
    issue.output&&text_(language,'templates.copy.output')+issue.output,
    text_(language,key?'templates.'+key:'common.error')].filter(Boolean).join(' • ');
}

function parseConfigurationTemplates_(payload,language) {
  requireProfileObject_(payload, '採点テンプレパック');
  profileKeys_(payload, ['meta', 'templates'], '採点テンプレパック');
  scoringAssertTemplatePackV2_(payload);
  const templates = scoringNormalizeTemplates_(payload.templates);
  const validation = scoringValidateTemplateTable_({ templates: templates });
  if (!validation.ok) throw new Error(validation.issues.filter(function(i) { return i.severity === 'error'; }).map(function(i) { return configurationTemplateIssue_(i,language); }).slice(0, 5).join('\n'));
  return { templates: templates, warnings: validation.issues.filter(function(i) { return i.severity === 'warning'; }).slice(0, 10).map(function(i) { return configurationTemplateIssue_(i,language); }) };
}

function parseConfigurationFile_(kind, json,language='ja') {
  requireConfigurationKind_(kind);
  if (typeof json !== 'string' || utf8ByteLength_(json) > configurationFileLimit_(kind)) throw new Error(kind === 'settings' ? '管理設定JSONは128KiB以内にしてください。' : '設定JSONは1MiB以内にしてください。');
  let payload;
  try { payload = JSON.parse(json); } catch (error) { throw recoveryError_('IMPORT_FILE', 'JSONを読み取れません。書き出したファイルを選んでください。'); }
  requireProfileObject_(payload, '設定JSON');
  const parsed = { kind: kind, warnings: [] };
  if (kind === 'bundle') {
    profileKeys_(payload, ['application', 'type', 'schemaVersion', 'exportedAt', 'management', 'scoring', 'templates'], '一括設定JSON');
    if (payload.application !== 'turret' || payload.type !== 'configuration-bundle' || payload.schemaVersion !== 1) throw recoveryError_('IMPORT_VERSION', '未対応の一括設定JSONの形式またはバージョンです。');
    parsed.management = parseSettingsProfile_(JSON.stringify(payload.management));
    parsed.scoring = parseConfigurationScoring_(payload.scoring);
    const pack = parseConfigurationTemplates_(payload.templates,language);
    parsed.templates = pack.templates; parsed.warnings = pack.warnings;
    if (parsed.scoring.ruleTemplateId && !parsed.templates.some(function(t) { return t.name === parsed.scoring.ruleTemplateId; })) throw recoveryError_('IMPORT_TEMPLATE', "採点設定で選択したテンプレートがパッケージにありません。");
  } else if (kind === 'settings') parsed.management = parseSettingsProfile_(json);
  else if (kind === 'scoring') parsed.scoring = parseConfigurationScoring_(payload);
  else { const pack = parseConfigurationTemplates_(payload,language); parsed.templates = pack.templates; parsed.warnings = pack.warnings; }
  return parsed;
}

/** 確認したファイルと、読み込み先の関連設定をまとめて照合する。 */
function configurationFileRevision_(kind, json) {
  const value = { kind: kind, json: json, spreadsheetId: getAppSpreadsheet_().getId() };
  if (kind === 'settings' || kind === 'bundle') {
    value.management = getConfigRevision_(getConfig_()); value.schedule = getAutomationSchedule_();
    const payload = JSON.parse(json), profile = kind === 'bundle' ? payload.management : payload;
    if (profile.templateFormUrl) value.templateFormUrl = currentTemplateFormUrl_();
  }
  if (kind === 'scoring' || kind === 'bundle') value.scoring = PropertiesService.getScriptProperties().getProperty('TURRET_SCORING_CONFIG');
  if (kind !== 'settings') value.templates = scoringReadTemplateTable_().revision;
  return scoringDigest_(value);
}

function configurationIncomingTemplates_(parsed, current) {
  if (parsed.kind === 'bundle') return parsed.templates;
  checkTemplateNamesForImport_(parsed.templates,current.templates);
  const combined = scoringNormalizeTemplates_(current.templates.concat(parsed.templates));
  return combined;
}

function inspectConfigurationFile(kind, json, displayLanguage) {
  assertWebOperator_();
  if (kind === 'auto') kind = detectConfigurationKind_(json);
  if(gradeConfigurationKind_(kind))return withAppLock_(function(){return gradeInspectConfiguration_(kind,json,adminLanguage_(displayLanguage));});
  const parsed = parseConfigurationFile_(kind, json,adminLanguage_(displayLanguage));
  return withAppLock_(function() {
    const language=adminLanguage_(displayLanguage);
    const lines = [], warnings = parsed.warnings.slice();
    if (parsed.management) {
      const p = parsed.management;
      const columns=profileColumnWarning_(p,language);
      if(columns)warnings.push(columns);
      const changed=[];
      if (p.includesConnections) changed.push(text_(language,'setting.import.responseSpreadsheetURL'));
      if (p.templateFormUrl) changed.push(text_(language,'setting.import.formTemplateURL'));
      if (p.includesConnections || Object.prototype.hasOwnProperty.call(p.config, 'reminderTo')) changed.push(text_(language,'setting.import.reminderRecipients'));
      lines.push(text_(language,'setting.import.replaceManagementSettingsFields') + p.config.fields.length + text_(language,'setting.import.messageLength') + p.config.messageTemplate.length + text_(language,'setting.import.characters') + (changed.length ? changed.join(language==='ja'?'・':', ') + text_(language,'setting.import.willAlsoBeReplaced') : text_(language,'setting.import.formURLsAndReminderRecipients')));
      warnings.push(text_(language,'setting.import.stopAutomationBeforeApplyingImporting'));
    }
    if (parsed.scoring) {
      lines.push(text_(language,'setting.import.replaceGradingSettingsTemplate') + (parsed.scoring.ruleTemplateId || text_(language,'setting.import.none')));
      warnings.push(text_(language,'setting.import.saveGradingEditsFirstReopen'));
      if (kind === 'scoring' && parsed.scoring.ruleTemplateId && !scoringReadTemplateTable_().templates.some(function(t) { return t.name === parsed.scoring.ruleTemplateId; })) warnings.push(text_(language,'setting.import.thisTemplateIsnTAvailable'));
    }
    if (parsed.templates) {
      configurationIncomingTemplates_(parsed, scoringReadTemplateTable_());
      lines.push(text_(language,'setting.import.gradingTemplates') + parsed.templates.length + text_(language,'setting.import.break') + (kind === 'bundle' ? text_(language,'setting.import.replaceAllExistingTemplates') : text_(language,'setting.import.addTemplatesDuplicateNamesAre')));
      warnings.push(text_(language,'setting.import.saveTemplateEditsBeforeImporting'));
    }
    return { kind: kind, summary: lines.join('\n'), warnings: warnings, revision: configurationFileRevision_(kind, json) };
  });
}

/** 復元も一括書込みし、先に既存テンプレートを消去しない。 */
function restoreConfigurationTemplates_(ss, snapshot, revision) {
  scoringRestoreTemplateSnapshot_(ss,snapshot,revision);
}

function applyConfigurationFile(kind, json, expectedRevision, choices, displayLanguage) {
  assertWebOperator_();
  if(gradeConfigurationKind_(kind))return gradeApplyConfiguration_(kind,json,expectedRevision,choices,adminLanguage_(displayLanguage));
  const parsed = parseConfigurationFile_(kind, json,adminLanguage_(displayLanguage));
  return withAppLock_(function() {
    if (typeof expectedRevision !== 'string' || expectedRevision !== configurationFileRevision_(kind, json)) throw recoveryError_('IMPORT_STALE', '確認後にファイルまたは設定が変更されました。再読み込みしてから適用してください。');
    assertNoPendingColumns_();
    const ss = getAppSpreadsheet_(), props = PropertiesService.getScriptProperties();
    let management, oldSchedule, currentTemplates, templates, snapshot;
    if (parsed.management) {
      const automation = getAutomationStateUnlocked_(), ownership = getAutomationSummary_();
      if (ownership.hasManagedOwner && !ownership.managedByCurrentUser) throw recoveryError_('OWNER', '別の管理者が自動実行を管理しています。同じ管理者アカウントで設定を適用してください。');
      if (automation.enabled || automation.legacyCount > 0) throw recoveryError_('IMPORT_STOP', '設定JSONを適用する前に、自動実行を停止してください。');
      management = normalizeAppConfig_(Object.assign({}, getConfig_(), parsed.management.config));
      validateConfigDraft_(management); validateConfigSheetLayouts_(management);
      if (utf8ByteLength_(JSON.stringify(management)) > 8000) throw recoveryError_('CONFIG_SIZE', '管理設定はUTF-8で8,000バイト以内にしてください。');
      oldSchedule = getAutomationSchedule_();
    }
    if (parsed.templates) {
      currentTemplates = scoringReadTemplateTable_(); templates = configurationIncomingTemplates_(parsed, currentTemplates);
      const validation = scoringValidateTemplateTable_({ templates: templates });
      if (!validation.ok) throw recoveryError_('RULE_SYNTAX', '採点テンプレートに不正な条件があります。');
      snapshot = scoringTemplateSnapshot_(ss);
    }
    const keys = [];
    if (management) keys.push('APP_CONFIG', 'APP_CONFIG_BACKUP', 'APP_CONFIG_STORAGE', 'APP_CONFIG_PARSE_ERROR', 'APP_CONFIG_SAVE_ERROR', AUTOMATION_STATE_KEY_);
    if (parsed.management && parsed.management.templateFormUrl) keys.push(TEMPLATE_FORM_URL_KEY_);
    if (parsed.scoring) keys.push('TURRET_SCORING_CONFIG', SCORING_CONFIG_BACKUP_KEY);
    const previous = keys.map(function(key) { return [key, props.getProperty(key)]; });
    let templatesAttempted = false, scheduleAttempted = false;
    try {
      if (management) {
        const before=getConfig_();
        scheduleAttempted = true; saveAutomationScheduleDraft_(parsed.management.schedule); saveConfig_(management);
        invalidateReminderRecipients_(before,management);
        if (parsed.management.templateFormUrl) {
          const savedUrl = savedTemplateFormUrl_(parsed.management.templateFormUrl);
          props.setProperty(TEMPLATE_FORM_URL_KEY_, savedUrl);
          if (props.getProperty(TEMPLATE_FORM_URL_KEY_) !== savedUrl) throw recoveryError_('CONFIG_CHECK', 'ひな形フォームURLの保存を確認できません。');
        }
      }
      if (parsed.scoring) {
        scoringLegacyBackupCurrentConfig_();
        const serialized = JSON.stringify(parsed.scoring); props.setProperty('TURRET_SCORING_CONFIG', serialized);
        if (props.getProperty('TURRET_SCORING_CONFIG') !== serialized) throw recoveryError_('CONFIG_CHECK', '採点設定の保存を確認できません。');
      }
      if (templates) scoringWriteTemplateTable_(templates, currentTemplates.revision, function() { templatesAttempted = true; });
    } catch (error) {
      const failures = [];
      if (templatesAttempted) { try { restoreConfigurationTemplates_(ss, snapshot, currentTemplates.revision); } catch (restoreError) { failures.push(String(restoreError)); } }
      if (scheduleAttempted) { try { saveAutomationScheduleDraft_(oldSchedule); } catch (restoreError) { failures.push(String(restoreError)); } }
      previous.forEach(function(entry) {
        try { if (entry[1] === null) props.deleteProperty(entry[0]); else props.setProperty(entry[0], entry[1]); if (props.getProperty(entry[0]) !== entry[1]) throw recoveryError_('CONFIG_RESTORE', '復元値が一致しません'); }
        catch (restoreError) { failures.push(entry[0] + ': ' + restoreError); }
      });
      if (failures.length) {
        try { props.setProperty('APP_CONFIG_SAVE_ERROR', failures.join('\n')); } catch (markerError) { Logger.log(markerError); }
        throw recoveryError_('CONFIG_RESTORE', "設定JSONの適用に失敗し、復旧も完了していません。自動実行を停止し、設定JSONと内部設定を確認してください。");
      }
      throw error;
    }
    return { message: text_(adminLanguage_(displayLanguage),management?'setting.configApplied':'setting.templateApplied') };
  });
}

function requireProfileObject_(value, label) {
  if (!value || typeof value !== 'object' || Array.isArray(value)) throw recoveryError_('IMPORT_FILE', "オブジェクトで指定してください。");
}

function profileKeys_(object, keys, label) {
  Object.keys(object).forEach(function(key) {
    if (keys.indexOf(key) < 0) throw recoveryError_('IMPORT_FILE', '設定に未対応の項目があります。'+(PROFILE_CONFIG_KEYS.includes(key)?key:''));
  });
}

function parseSettingsProfile_(json) {
  if (typeof json !== 'string' || utf8ByteLength_(json) > 131072) throw recoveryError_('IMPORT_SIZE', '設定JSONは128KB以内のテキストで指定してください。');
  let profile;
  try { profile = JSON.parse(json); } catch (error) { throw recoveryError_('IMPORT_FILE', 'JSONを読み取れません。設定書き出しで作成したファイルを選んでください。'); }
  requireProfileObject_(profile, '設定JSON');
  profileKeys_(profile, ['application', 'schemaVersion', 'exportedAt', 'sheetLanguage', 'includesConnections', 'config', 'schedule'].concat(profile.schemaVersion === 4 ? ['templateFormUrl'] : []), '設定JSON');
  if(profile.sheetLanguage!==undefined&&!['ja','en'].includes(profile.sheetLanguage))throw new Error(text_('ja','sheet.conflict',{names:'sheetLanguage'}));
  if (profile.application !== 'turret' || [1, 2, 3, 4].indexOf(profile.schemaVersion) < 0) throw recoveryError_('IMPORT_FILE', '未対応の設定ファイル、またはバージョンです。');
  if (typeof profile.includesConnections !== 'boolean') throw recoveryError_('IMPORT_FILE', '接続先を含む設定か指定されていません。');
  if (profile.schemaVersion === 4 && profile.includesConnections) throw recoveryError_('IMPORT_FILE', '新しい設定JSONでは接続先を個別に選んでください。');
  if (profile.templateFormUrl !== undefined) profile.templateFormUrl = normalizeTemplateFormUrl_(profile.templateFormUrl);
  requireProfileObject_(profile.config, '設定');
  if (profile.schemaVersion === 1 && !Object.prototype.hasOwnProperty.call(profile.config, 'gradeScale')) {
    profile.config.gradeScale = Array.isArray(profile.config.fields) && profile.config.fields.some(function(field) { return field && field.type === 'score_grade'; }) ? buildLegacyDefaultConfig_().gradeScale : [];
  }
  profileKeys_(profile.config, PROFILE_CONFIG_KEYS.concat(profile.includesConnections ? ['formSources', 'reminderTo'] : profile.schemaVersion === 4 ? ['reminderTo'] : []), '設定');
  PROFILE_CONFIG_KEYS.forEach(function(key) {
    if (!Object.prototype.hasOwnProperty.call(profile.config, key)) throw recoveryError_('IMPORT_FILE', '設定の項目がありません: '+key);
  });
  if (!Array.isArray(profile.config.fields)) throw recoveryError_('FIELD_REQUIRED', '取り込み項目fieldsは配列で指定してください。');
  profile.config.fields.forEach(function(field) {
    requireProfileObject_(field, '取り込み項目');
    profileKeys_(field, ['key', 'sourceHeader', 'evalHeader', 'sendHeader', 'messageLabel', 'type'].concat(profile.schemaVersion >= 3 ? ['gradeScale'] : []), '取り込み項目');
  });
  if (profile.includesConnections && (!Array.isArray(profile.config.formSources) || !Array.isArray(profile.config.reminderTo))) {
    throw recoveryError_('IMPORT_FILE', 'フォームURLと通知先は配列で指定してください。');
  }
  if (profile.schemaVersion === 4 && Object.prototype.hasOwnProperty.call(profile.config, 'reminderTo') && !Array.isArray(profile.config.reminderTo)) {
    throw recoveryError_('IMPORT_FILE', '通知先メールは配列で指定してください。');
  }
  requireProfileObject_(profile.schedule, '自動実行時間');
  profileKeys_(profile.schedule, ['importHour', 'deliveryHour', 'reminderHour', 'reminderEnabled', 'reminderDetails'], '自動実行時間');
  profile.schedule=validateAutomationSchedule_(profile.schedule);
  validateConfigDraft_(profile.config);
  profile.config.fields=profile.config.fields.map(normalizeFieldConfig_);
  return profile;
}

function profileColumnWarning_(profile,language='ja') {
  if((profile.sheetLanguage||'ja')===operationSchema_().language)return '';
  const c=profile.config;
  const names=[c.emailHeader,c.studentNameHeader,c.formStatusHeader,...c.fields.map(f=>f.sourceHeader)].filter(Boolean);
  return names.length?text_(language,'sheet.importColumns',{names:[...new Set(names)].join(' / ')}):'';
}

function inspectSettingsProfile(json) {
  const profile = parseSettingsProfile_(json);
  const changed = [];
  if (profile.includesConnections) changed.push('フォーム回答スプレッドシートのURL');
  if (profile.templateFormUrl) changed.push('ひな形フォームのURL');
  if (profile.includesConnections || Object.prototype.hasOwnProperty.call(profile.config, 'reminderTo')) changed.push('通知先メール');
  return { summary: profileColumnWarning_(profile)+'取り込み項目 ' + profile.config.fields.length + '件／本文 ' + profile.config.messageTemplate.length + '文字／' +
    (changed.length ? changed.join('・') + 'も置き換えます' : 'フォームのURL・通知先メールは保持します'),
    config: profile.config, schedule: profile.schedule,
    warnings: ['適用しても自動実行は開始しません。実行中の自動処理がある場合は、先に停止してください。'] };
}

function applySettingsProfile(json, expectedRevision) {
  const profile = parseSettingsProfile_(json);
  return withAppLock_(function() {
    const current = getConfig_();
    if (expectedRevision !== getConfigRevision_(current)) throw recoveryError_('PREVIEW_STALE', '設定が変更されました。再読込してから適用してください。');
    const automation = getAutomationStateUnlocked_();
    const ownership = getAutomationSummary_();
    if (ownership.hasManagedOwner && !ownership.managedByCurrentUser) throw recoveryError_('OWNER', '別の管理者が自動実行を管理しています。同じ管理者アカウントで設定を適用してください。');
    if (automation.enabled || automation.legacyCount > 0) {
      throw recoveryError_('IMPORT_STOP', '設定JSONを適用する前に、自動実行を停止してください。');
    }
    const config = Object.assign({}, current, profile.config);
    // JSONの通知先を取り込む場合、通知しない選択はこの運用で改めて確認する。
    if (Object.prototype.hasOwnProperty.call(profile.config, 'reminderTo')) config.reminderOptOutConfirmed = false;
    const oldSchedule = getAutomationSchedule_();
    const props = PropertiesService.getScriptProperties();
    const oldTemplateUrl = profile.templateFormUrl ? props.getProperty(TEMPLATE_FORM_URL_KEY_) : null;
    saveAutomationScheduleDraft_(profile.schedule);
    try {
      if (profile.templateFormUrl) {
        const savedUrl = savedTemplateFormUrl_(profile.templateFormUrl);
        props.setProperty(TEMPLATE_FORM_URL_KEY_, savedUrl);
        if (props.getProperty(TEMPLATE_FORM_URL_KEY_) !== savedUrl) throw recoveryError_('CONFIG_CHECK', 'ひな形フォームURLの保存を確認できません。');
      }
      applyConfigDraft_(config, expectedRevision);
    } catch (error) {
      if (profile.templateFormUrl) {
        try { if (oldTemplateUrl === null) props.deleteProperty(TEMPLATE_FORM_URL_KEY_); else props.setProperty(TEMPLATE_FORM_URL_KEY_, oldTemplateUrl); }
        catch (restoreError) { throw recoveryError_('CONFIG_RESTORE', "ひな形フォームURLの復元にも失敗しました。設定を確認してください。"); }
      }
      try { saveAutomationScheduleDraft_(oldSchedule); } catch (restoreError) {
        throw recoveryError_('CONFIG_RESTORE', "希望時刻の復元にも失敗しました。再読込して自動実行設定を確認してください。");
      }
      throw error;
    }
    return { message: '設定JSONを適用しました。自動実行は開始していません。各手順の設定を確認してください。', data: getAdminConsoleDataUnlocked_() };
  });
}

// === 予約処理（旧 Automation.gs） ===
/** 日次自動処理。古いトリガーや孤立したトリガーが動かないよう、トリガー ID をまとめて確定する。 */
const AUTOMATION_STATE_KEY_ = 'APP_AUTOMATION_STATE';
const AUTOMATION_OWNER_KEY_ = 'APP_AUTOMATION_OWNER';
const AUTOMATION_RUNS_KEY_ = 'APP_AUTOMATION_RUNS';
const AUTOMATION_TIMEZONE_ = 'Asia/Tokyo';
const AUTOMATION_HANDLERS_ = {
  import: 'managedAutomationImport_',
  delivery: 'managedAutomationDelivery_',
  reminder: 'managedAutomationReminder_'
};
const AUTOMATION_LEGACY_HANDLERS_ = ['prepareSendData', 'importFromFormsToEval', 'evalToSendSheet', 'sendMessages', 'remindUngradedAndErrors'];

/** 受付終了と予約投稿の確認には、日次返却と独立した共通タイマーを使う。 */
const FORM_SCHEDULE_KEY_ = 'TURRET_FORM_SCHEDULE_TRIGGER';
const FORM_SCHEDULE_HANDLER_ = 'managedFormScheduleTick_';

function readManagedFormSchedule_() {
  const raw=PropertiesService.getScriptProperties().getProperty(FORM_SCHEDULE_KEY_);
  if(!raw)return null;
  let record;try{record=JSON.parse(raw);}catch(error){throw recoveryError_('TIMER_RECORD', '受付終了タイマーの登録情報を読めません。');}
  if(!record||!record.id||!record.owner||!record.spreadsheetId||!record.scriptId)throw recoveryError_('TIMER_RECORD', '受付終了タイマーの登録情報が不正です。');
  return record;
}

function assertManagedFormScheduleOwner_() {
  const record=readManagedFormSchedule_();
  if(record&&(record.spreadsheetId!==getAppSpreadsheet_().getId()||record.scriptId!==ScriptApp.getScriptId()))throw recoveryError_('TIMER_SCOPE', '別の運用の受付終了タイマーです。');
  return assertAutomationOwner_(record||{owner:''});
}

/** 呼び出し元はアプリ共通ロックを保持する。確定済みの ID だけ実行を許可する。 */
function ensureManagedFormScheduleTrigger_() {
  operationSchema_();
  const owner=assertManagedFormScheduleOwner_(),old=readManagedFormSchedule_();
  const triggers=ScriptApp.getProjectTriggers().filter(function(t){return t.getHandlerFunction()===FORM_SCHEDULE_HANDLER_&&t.getEventType()===ScriptApp.EventType.CLOCK;});
  if(old&&triggers.some(function(t){return String(t.getUniqueId())===old.id;}))return old;
  if(triggers.length)throw recoveryError_('TIMER_CREATE', '受付終了タイマーの作成結果が未確認です。Apps Scriptの未登録トリガーを確認してから修復してください。');
  const trigger=ScriptApp.newTrigger(FORM_SCHEDULE_HANDLER_).timeBased().everyMinutes(5).create();
  const record={id:String(trigger.getUniqueId()),owner:owner,spreadsheetId:getAppSpreadsheet_().getId(),scriptId:ScriptApp.getScriptId()};
  const props=PropertiesService.getScriptProperties(),json=JSON.stringify(record);
  try{props.setProperty(FORM_SCHEDULE_KEY_,json);}catch(error){
    // 応答が失敗しても登録は完了している可能性がある。結果を推測で決めない。
    let saved;try{saved=props.getProperty(FORM_SCHEDULE_KEY_);}catch(readError){throw recoveryError_('TIMER_CREATE', '受付終了タイマーの保存結果が未確認です。状態を更新してください。');}
    if(saved!==json){try{ScriptApp.deleteTrigger(trigger);}catch(ignored){}throw error;}
  }
  return record;
}

function repairFormScheduleTimer(displayLanguage) { return withAppLock_(function(){ensureManagedFormScheduleTrigger_();return getManagedFormScheduleSummary_(displayLanguage);}); }

function ensureManagedPublicationTimer_() {
  try{ensureManagedFormScheduleTrigger_();return getManagedFormScheduleSummary_();}
  catch(error){return {registered:true,healthy:false,message:text_(savedDisplayLanguage_()||'ja','setting.timer.couldnTStartThePublication')};}
}

function getManagedFormScheduleSummary_(displayLanguage) {
  const language=adminLanguage_(displayLanguage);
  try{
    const record=readManagedFormSchedule_();
    if(!record)return {registered:false,healthy:false,message:text_(language,'setting.timer.theTimerStartsWhenYou')};
    const owner=PropertiesService.getUserProperties().getProperty(AUTOMATION_OWNER_KEY_);
    if(record.owner!==owner||record.spreadsheetId!==getAppSpreadsheet_().getId()||record.scriptId!==ScriptApp.getScriptId())return {registered:true,healthy:false,message:text_(language,'setting.timer.useTheAccountAndSpreadsheet')};
    const healthy=ScriptApp.getProjectTriggers().some(function(t){return String(t.getUniqueId())===record.id&&t.getHandlerFunction()===FORM_SCHEDULE_HANDLER_;});
    return {registered:true,healthy:healthy,message:healthy?text_(language,'setting.timer.checkingPublicationAndFormTimes'):text_(language,'setting.timer.timerMissingChooseRepairTimer')};
  }catch(error){return {registered:true,healthy:false,message:text_(language,'setting.timerFailed')};}
}

function managedFormScheduleTick_(event) {
  try{return managedFormScheduleTickWork_(event);}
  catch(error){throw operationFailure_(error,'TIMER_RECORD');}
}
function managedFormScheduleTickWork_(event) {
  return withAppLock_(function(){
    const registration=readManagedFormSchedule_();
    if(!registration||!event||String(event.triggerUid)!==registration.id||registration.owner!==PropertiesService.getUserProperties().getProperty(AUTOMATION_OWNER_KEY_)||
      registration.spreadsheetId!==getAppSpreadsheet_().getId()||registration.scriptId!==ScriptApp.getScriptId())return;
    const operation=getAppSpreadsheet_(),schema=operationSchema_(operation);
    const started=Date.now(),cache={operation,kinds:['form'],resolvedWarnings:new Set()},records=getManagedRecords_(operation,cache,schema);
    const owned=records.filter(function(r){return r.kind==='form'&&r.ownerSpreadsheetId===registration.spreadsheetId&&r.ownerScriptId===registration.scriptId;});
    const due=owned.filter(function(r){return managedCloseIsDue_(r)&&r.closeState!=='closed';});
    due.sort(function(a,b){return String(a.closeCheckedAt||'').localeCompare(String(b.closeCheckedAt||''));});
    due.forEach(function(r){
      if(Date.now()-started>200000)return;
      try{
        const form=FormApp.openById(r.formId);
        if(form.isAcceptingResponses())form.setAcceptingResponses(false);
        r.accepting=form.isAcceptingResponses();
        if(r.accepting)throw recoveryError_('CLOSE_VERIFY', 'フォームが受付中のままです。');
        r.closeState='closed';r.closedAt=new Date().toISOString();r.closeError='';
        r.openState='closed';r.openError='';
        if(r.formUpdate)r.formUpdate.accepting=false;
        if(r.settingsUpdate)r.settingsUpdate.accepting=false;
      }catch(error){r.closeState='error';r.closeError='CLOSE_VERIFY';}
      r.closeCheckedAt=new Date().toISOString();
      try{saveManagedRecord_(r,cache);}catch(error){Logger.log('受付終了の結果記録に失敗しました。次回に再確認します。');}
    });
    for(const r of owned){
      if(Date.now()-started>200000)break;
      if(r.formUpdate||r.settingsUpdate||r.columnSetup)continue;
      let updated=cache.resolvedWarnings.has(r.id);
      if(isManagedMaterialScheduled_(r)&&Date.parse(r.scheduledTime)<=started&&!(Date.parse(r.materialRetryAt)>started)){
        try{
          const post=Classroom.Courses.CourseWorkMaterials.get(r.courseId,r.materialId);
          applyManagedMaterialState_(r,post);
        }catch(error){
          r.materialFailures=Math.min(3,(r.materialFailures||0)+1);
          const minutes=[5,15,60][r.materialFailures-1];
          r.materialRetryAt=new Date(started+minutes*60000).toISOString();
          r.materialWarningCode='MATERIAL_RETRY';r.materialRetryMinutes=minutes;
          r.materialWarning=text_(schema.language,'sheet.materialRetry',{minutes});
        }
        updated=true;
      }
      if(intakeDue_(r)&&['published','scheduled','draft'].includes(r.stage)){
        try{
          // 予約後にメール収集や回答権限が変更されている場合は、自動で受付を開始しない。
          const form=FormApp.openById(r.formId);
          validateResponderAccess_(publishedPermissions_(r.formId),r.input.policy,managedRoster_(r.courseId,cache).map(s=>s.email),form.collectsEmail());
          if(!managedCloseIsDue_(r))openManagedIntake_(r,form);
        }
        catch(error){r.openState='error';r.openError=recoveryCode_(error)||'OPEN_VERIFY';}
        updated=true;
      }
      if(updated)try{saveManagedRecord_(r,cache);}catch(error){Logger.log('資料・受付の状態を次回再確認します。');}
    }
  });
}

/** 日次返却とは別の処理で、メッセージは送信しない。呼び出し元はアプリ共通ロックを保持する。 */
function ensureManagedResponseTrigger_() {
  const props=PropertiesService.getScriptProperties(),raw=props.getProperty('TURRET_RESPONSE_TRIGGER');
  const record=raw?JSON.parse(raw):null,ss=getAppSpreadsheet_();
  const owner=assertAutomationOwner_(record||{owner:''});
  if(record && record.spreadsheetId!==ss.getId())throw recoveryError_('SUBMIT_SCOPE', '別の運用の回答トリガーが登録されています。');
  const triggers=ScriptApp.getProjectTriggers().filter(function(t){return t.getHandlerFunction()==='managedFormResponseReceived_';});
  if(record && triggers.some(function(t){return String(t.getUniqueId())===record.id;}))return record;
  if(triggers.length)throw recoveryError_('SUBMIT_CREATE', '回答トリガーの作成結果を確認してください。Apps Scriptで残った未登録トリガーを確認・削除してから再実行してください。');
  const trigger=ScriptApp.newTrigger('managedFormResponseReceived_').forSpreadsheet(ss).onFormSubmit().create();
  const next={id:String(trigger.getUniqueId()),owner:owner,spreadsheetId:ss.getId()};
  props.setProperty('TURRET_RESPONSE_TRIGGER',JSON.stringify(next));return next;
}

function managedFormResponseReceived_(event) {
  try{return managedFormResponseReceivedWork_(event);}
  catch(error){throw operationFailure_(error,'NAME_FORMULA');}
}
function managedFormResponseReceivedWork_(event) {
  // 通常の回答では数式が計算する。移行済みの式を修復するときだけロックする。
  const rawRegistration=PropertiesService.getScriptProperties().getProperty('TURRET_RESPONSE_TRIGGER');
  if(!rawRegistration||!event||!event.triggerUid||!event.range||!event.source)return;
  const initialRegistration=JSON.parse(rawRegistration),operation=getAppSpreadsheet_();
  if(initialRegistration.id!==String(event.triggerUid)||initialRegistration.owner!==PropertiesService.getUserProperties().getProperty(AUTOMATION_OWNER_KEY_)||initialRegistration.spreadsheetId!==operation.getId()||event.source.getId()!==operation.getId())return;
  const initialSheet=event.range.getSheet();
  if(event.range.getRow()<2||event.range.getNumRows()!==1||initialSheet.getParent().getId()!==operation.getId())return;
  const initialRecord=getManagedRecords_(operation,{kinds:['form']}).find(function(r){return r.kind==='form'&&String(r.responseSheetId)===String(initialSheet.getSheetId());});
  if(!initialRecord || !initialRecord.nameFormulaVersion)return;
  assertManagedOwner_(initialRecord);
  if(initialRecord.formUpdate||initialRecord.settingsUpdate||initialRecord.columnSetup)return;
  if(managedNameFormulaReady_(initialRecord,initialSheet))return;
  return withAppLock_(function(){
    const raw=PropertiesService.getScriptProperties().getProperty('TURRET_RESPONSE_TRIGGER');
    if(!raw||!event||!event.triggerUid||!event.range||!event.source)return;
    const registration=JSON.parse(raw), ss=getAppSpreadsheet_();
    if(registration.id!==String(event.triggerUid)||registration.owner!==PropertiesService.getUserProperties().getProperty(AUTOMATION_OWNER_KEY_)||registration.spreadsheetId!==ss.getId()||event.source.getId()!==ss.getId())return;
    const sheet=event.range.getSheet(),start=event.range.getRow();
    if(start<2 || event.range.getNumRows()!==1 || sheet.getParent().getId()!==ss.getId())return;
    const record=getManagedRecords_(ss,{kinds:['form']}).find(function(r){return r.kind==='form'&&String(r.responseSheetId)===String(sheet.getSheetId());});
    if(!record || !record.nameFormulaVersion)return;
    assertManagedOwner_(record);
    if(record.formUpdate||record.settingsUpdate||record.columnSetup)return;
    installManagedNameFormula_(record,sheet);
  },30000);
}

function validateAutomationSchedule_(schedule) {
  if (!schedule || typeof schedule !== 'object' || Array.isArray(schedule)) throw recoveryError_('TIME_HOURS', '自動実行の時刻設定が不正です。');
  ['importHour', 'deliveryHour', 'reminderHour'].forEach(function(key) {
    if (typeof schedule[key] !== 'number' || !Number.isInteger(schedule[key]) || schedule[key] < 0 || schedule[key] > 23) {
      throw recoveryError_('TIME_HOURS', '時刻は0〜23の整数で入力してください。');
    }
  });
  if (typeof schedule.reminderEnabled !== 'boolean') throw recoveryError_('NOTIFY_OPT', 'リマインダーの有効・無効を選択してください。');
  if (schedule.importHour >= schedule.deliveryHour || (schedule.reminderEnabled && schedule.deliveryHour >= schedule.reminderHour)) {
    throw recoveryError_('TIME_OVERLAP', '時間帯は送信データ準備、送信、リマインダーの順に重ならないよう設定してください。');
  }
  if(schedule.reminderDetails!==undefined&&typeof schedule.reminderDetails!=='boolean')throw recoveryError_('NOTIFY_OPT', '通知詳細の設定が不正です。');
  return { reminderDetails:schedule.reminderDetails!==false, importHour: schedule.importHour, deliveryHour: schedule.deliveryHour, reminderHour: schedule.reminderHour, reminderEnabled: schedule.reminderEnabled };
}

function readAutomationRecord_() {
  const raw = PropertiesService.getScriptProperties().getProperty(AUTOMATION_STATE_KEY_);
  if (!raw) return {
    revision: '0', owner: '', enabled: false, active: [], activeSchedule: null,
    // アプリ設定を読めない場合でも、復旧と停止の操作を可能にする。
    schedule: { reminderDetails:true, importHour: 5, deliveryHour: 8, reminderHour: 16, reminderEnabled: false }
  };
  let record;
  try { record = JSON.parse(raw); } catch (error) { throw recoveryError_('AUTOMATION_READ'); }
  if (!record || typeof record.revision !== 'string' || typeof record.owner !== 'string' || typeof record.enabled !== 'boolean' || !Array.isArray(record.active)) {
    throw recoveryError_('AUTOMATION_READ');
  }
  record.schedule = validateAutomationSchedule_(record.schedule);
  return record;
}

function getAutomationSchedule_() {
  return readAutomationRecord_().schedule;
}

function getAutomationSummary_() {
  const record = readAutomationRecord_();
  const token = PropertiesService.getUserProperties().getProperty(AUTOMATION_OWNER_KEY_);
  return { schedule: record.schedule, enabled: record.enabled, hasManagedOwner: !!record.owner, managedByCurrentUser: !!record.owner && record.owner === token };
}

/** 呼び出し元はアプリ共通ロックを保持する。この関数は ScriptApp にアクセスしない。 */
function saveAutomationScheduleDraft_(schedule) {
  const desired = validateAutomationSchedule_(schedule);
  const record = readAutomationRecord_();
  record.schedule = desired;
  writeAutomationRecord_(record);
  return desired;
}

function writeAutomationRecord_(record) {
  record.revision = Utilities.getUuid();
  const serialized = JSON.stringify(record);
  const properties = PropertiesService.getScriptProperties();
  try { properties.setProperty(AUTOMATION_STATE_KEY_, serialized); }
  catch (error) {
    // サービスが保存後に失敗を返す場合がある。巻き戻すか判断する前に読み戻す。
    let current;
    try { current = properties.getProperty(AUTOMATION_STATE_KEY_); }
    catch (readError) {
      const uncertain = recoveryError_('AUTOMATION_SAVE', '自動実行の保存結果を確認できません。画面を再読込して状態を確認してください。');
      uncertain.commitUncertain = true;
      throw uncertain;
    }
    if (current !== serialized) throw recoveryError_('AUTOMATION_SAVE', '自動実行の設定を保存できませんでした。「状態を更新」で設定内容と稼働状況を確認してください。');
  }
}

function assertAutomationRevision_(record, expectedRevision) {
  if (expectedRevision !== record.revision) throw recoveryError_('PREVIEW_STALE', '自動実行の設定が別の操作で変更されました。画面を再読込してください。');
}

function assertAutomationOwner_(record) {
  let token = PropertiesService.getUserProperties().getProperty(AUTOMATION_OWNER_KEY_);
  if (record.owner && token !== record.owner) throw recoveryError_('OWNER', '別の管理者が自動実行を管理しています。同じ管理者アカウントで操作してください。');
  if (!token) {
    token = Utilities.getUuid();
    PropertiesService.getUserProperties().setProperty(AUTOMATION_OWNER_KEY_, token);
  }
  return token;
}

function listAutomationTriggers_() {
  return ScriptApp.getProjectTriggers().filter(function(trigger) {
    return trigger.getEventType() === ScriptApp.EventType.CLOCK;
  }).map(function(trigger) {
    const handler = trigger.getHandlerFunction();
    const kind = Object.keys(AUTOMATION_HANDLERS_).find(function(key) { return AUTOMATION_HANDLERS_[key] === handler; });
    return { trigger: trigger, id: String(trigger.getUniqueId()), handler: handler, kind: kind || 'legacy', managed: !!kind, legacy: AUTOMATION_LEGACY_HANDLERS_.indexOf(handler) >= 0 };
  }).filter(function(row) { return row.managed || row.legacy; });
}

function getAutomationState() {
  return withAppLock_(getAutomationStateUnlocked_);
}

function reminderRecipients_(config) {
  const recipients=Array.from(new Set((config.reminderTo||[]).map(value=>value.trim().toLowerCase()))).sort();
  if(!recipients.length||recipients.some(value=>!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(value)))throw recoveryError_('NOTIFY_ADDRESS', '通知先メールアドレスを確認してください。');
  return recipients.join(',');
}

function invalidateReminderRecipients_(before,after){
  const normalize=config=>Array.from(new Set((config.reminderTo||[]).map(value=>value.trim().toLowerCase()))).sort().join(',');
  if(normalize(before)===normalize(after))return;
  const record=readAutomationRecord_();
  if(!record.enabled||!record.confirmedReminderTo)return;
  delete record.confirmedReminderTo;
  writeAutomationRecord_(record);
}

function reminderConfirmed_(record,config){
  // 復旧中はバックアップの宛先を配信に使わない。
  if(PropertiesService.getScriptProperties().getProperty('APP_CONFIG_PARSE_ERROR')==='1')return false;
  return !!record.reminderSpreadsheetId&&record.reminderSpreadsheetId===getAppSpreadsheet_().getId()&&
    !!record.confirmedReminderTo&&record.confirmedReminderTo===reminderRecipients_(config);
}

function reminderAttempt_(key){
  const raw=PropertiesService.getScriptProperties().getProperty(key);
  if(raw==null)return null;
  try{
    const attempt=JSON.parse(raw);
    if(/^\d{4}-\d{2}-\d{2}$/.test(attempt?.date)&&['sent','uncertain'].includes(attempt.status)&&attempt.count===1)return attempt;
  }catch(error){Logger.log('通知の送信記録を読み取れません。');}
  return {invalid:true};
}

function reminderWarning_(record,rows,runs,notice={}){
  function warn(id){notice.id=id;return text_('ja',id);}
  if(!record.enabled||!record.activeSchedule?.reminderEnabled)return '';
  const confirm=()=>warn('setting.warning.confirmRecipientsAgainUnderSettings');
  try{if(!reminderConfirmed_(record,getConfig_()))return confirm();}catch(error){return confirm();}
  if(!record.active.some(t=>t.kind==='reminder'&&rows.some(row=>row.kind===t.kind&&row.id===t.id)))return warn('setting.warning.reminderTriggerMissingChooseUpdate');
  const last=runs.find(run=>run.kind==='reminder');
  const attempt=reminderAttempt_('TURRET_REMINDER_'+record.reminderSpreadsheetId);
  if(attempt?.invalid)return warn('setting.warning.reminderHistoryUnavailableRetriesAre');
  if(attempt?.status==='uncertain'&&attempt.date===Utilities.formatDate(new Date(),AUTOMATION_TIMEZONE_,'yyyy-MM-dd'))
    return warn('setting.warning.reminderDeliveryUncertainNoMore');
  if(last&&!['sent','empty','success','blocked'].includes(last.status))return last.status==='uncertain'?warn('setting.warning.reminderDeliveryUncertainNoMore'):warn('setting.warning.reminderFailed');
  // 日本時間で直近の完了した時間帯を、稼働開始前の分を除いて照合する。
  const now=Date.now(),day=86400000;
  let end=Math.floor((now+9*3600000)/day)*day+(record.activeSchedule.reminderHour+1-9)*3600000;
  if(end>now)end-=day;
  if(Date.parse(record.reminderStartedAt)<=end-3600000&&!(Date.parse(last?.startedAt)>=end-3600000))return warn('setting.warning.theLastReminderDidnT');
  return '';
}

function getAutomationStateUnlocked_() {
  const record = readAutomationRecord_();
  const token = PropertiesService.getUserProperties().getProperty(AUTOMATION_OWNER_KEY_);
  const owned = record.owner && record.owner === token;
  const rows = listAutomationTriggers_();
  const legacyCount=rows.filter(row=>row.legacy).length;
  const warningKeys=[],notice={};
  function warn(id){warningKeys.push(id);return text_('ja',id,{count:legacyCount});}
  const warnings = [
    warn('setting.warning.timesAreInJSTTasks'),
    warn('setting.warning.otherAccountsTriggersAreHidden')
  ];
  if (record.owner && !owned) warnings.push(warn('setting.warning.onlyTheOwnerCanStart'));
  const activeSchedule={reminderDetails:true,...record.activeSchedule};
  if (record.enabled && Object.keys(record.schedule).some(key=>record.schedule[key]!==activeSchedule[key])) warnings.push(warn('setting.warning.theSavedAndActiveSchedules'));
  const triggers = rows.map(function(row) {
    const active = !!owned && record.enabled && record.active.some(function(item) { return item.id === row.id && item.kind === row.kind; });
    return { id: row.id, handler: row.handler, kind: row.kind, managed: row.managed, legacy: row.legacy, active: active };
  });

  if (legacyCount) warnings.push(warn('setting.warning.legacy'));
  if (triggers.some(function(row) { return row.managed && !row.active; })) warnings.push(warn('setting.warning.inactiveTriggersRemainChooseUpdate'));
  if (owned && record.enabled && record.active.some(function(item) { return !triggers.some(function(row) { return row.active && row.id === item.id; }); })) {
    warnings.push(warn('setting.warning.triggerMissingChooseUpdateAutomation'));
  }
  let lastRuns = [];
  try { lastRuns = automationRuns_(); } catch (error) { warnings.push(warn('setting.warning.recentActivityUnavailable')); }
  const reminderWarning=reminderWarning_(record,rows,Array.isArray(lastRuns)?lastRuns:[],notice);
  if(reminderWarning){warnings.push(reminderWarning);warningKeys.push(notice.id);}
  return { warningKeys,reminderKey:notice.id||null,reminderWarning, schedule: record.schedule, activeSchedule:record.activeSchedule||null, timezone: AUTOMATION_TIMEZONE_, enabled: record.enabled, legacyCount: legacyCount,
    hasManagedOwner: !!record.owner, managedByCurrentUser: !!owned,
    triggers: triggers, warnings: warnings, revision: record.revision, lastRuns: Array.isArray(lastRuns) ? lastRuns : [] };
}

function cleanupAutomationTriggers_(rows) {
  const failed = [];
  rows.forEach(function(row) {
    try { ScriptApp.deleteTrigger(row.trigger || row); } catch (error) { failed.push(row); }
  });
  return failed;
}

function configureAutomation(schedule, expectedRevision, replaceLegacy, expectedConfigRevision) {
  return withAppLock_(function() {
    const desired = validateAutomationSchedule_(schedule);
    const record = readAutomationRecord_();
    assertAutomationRevision_(record, expectedRevision);
    if (expectedConfigRevision !== undefined && expectedConfigRevision !== getConfigRevision_(getConfig_())) {
      throw recoveryError_('PREVIEW_STALE', '画面を開いた後に送信設定が変更されました。再読込して内容を確認してください。');
    }
    assertAdminReadyForAutomation_();
    const owner = assertAutomationOwner_(record);
    const config = getConfig_();
    validateAppConfig_(config);
    record.confirmedReminderTo=desired.reminderEnabled?reminderRecipients_(config):'';
    record.reminderSpreadsheetId=desired.reminderEnabled?getAppSpreadsheet_().getId():'';
    record.reminderStartedAt=desired.reminderEnabled?new Date().toISOString():'';
    if(desired.reminderEnabled&&!record.reminderSpreadsheetId)throw recoveryError_('CONNECT', '通知の運用先を確認してください。');
    const existing = listAutomationTriggers_();
    const legacy = existing.filter(function(row) { return row.legacy; });
    if (legacy.length && replaceLegacy !== true) throw recoveryError_('TRIGGER_CONSENT', '旧トリガーの置換確認が必要です。対象を確認してから切り替えてください。');
    const created = [];
    try {
      (desired.reminderEnabled?['import','delivery','reminder']:['import','delivery']).forEach(function(kind) {
        const trigger = ScriptApp.newTrigger(AUTOMATION_HANDLERS_[kind]).timeBased().atHour(desired[kind + 'Hour']).everyDays(1).inTimezone(AUTOMATION_TIMEZONE_).create();
        created.push({ trigger: trigger, id: String(trigger.getUniqueId()), kind: kind });
      });
    } catch (error) {
      cleanupAutomationTriggers_(created);
      throw recoveryError_('TRIGGER_START', '自動実行トリガーの作成に失敗しました。新しいトリガーは有効化していません。画面を再読込してください。');
    }
    // 旧トリガーには実行制限がないため、新しい世代を有効にする前にすべて削除する。
    if (cleanupAutomationTriggers_(legacy).length) {
      cleanupAutomationTriggers_(created);
      throw recoveryError_('TRIGGER_PARTIAL', '旧トリガーを一部削除できませんでした。新しい自動実行は有効化していません。削除済みの旧時間帯は復元できないため、残った旧トリガーを確認して切り替えを再実行してください。');
    }
    record.schedule = desired;
    record.activeSchedule = desired;
    record.spreadsheetId=getAppSpreadsheet_().getId();
    record.owner = owner;
    record.enabled = true;
    record.active = created.map(function(row) { return { id: row.id, kind: row.kind }; });
    try { writeAutomationRecord_(record); }
    catch (error) {
      if (!error.commitUncertain) cleanupAutomationTriggers_(created);
      if (legacy.length) throw recoveryError_('TRIGGER_REMOVED');
      throw error;
    }
    cancelDailyTickets_();
    // ここで失敗しても、確定済みの世代しかイベントの許可リストを通れない。
    cleanupAutomationTriggers_(existing.filter(function(row) { return row.managed; }));
    return getAutomationStateUnlocked_();
  });
}

function stopAutomation(expectedRevision, includeLegacy) {
  return withAppLock_(function() {
    const record = readAutomationRecord_();
    assertAutomationRevision_(record, expectedRevision);
    assertAutomationOwner_(record);
    const existing = listAutomationTriggers_();
    record.enabled = false;
    record.active = [];
    record.activeSchedule = null;
    delete record.confirmedReminderTo;
    delete record.reminderSpreadsheetId;
    delete record.reminderStartedAt;
    writeAutomationRecord_(record);
    cancelDailyTickets_();
    const failed = cleanupAutomationTriggers_(existing.filter(function(row) { return row.managed || (includeLegacy === true && row.legacy); }));
    const state = getAutomationStateUnlocked_();
    if (failed.some(function(row) { return row.legacy; })) {
      state.warningKeys.push('setting.warning.legacyStop');
      state.warnings.push(text_('ja','setting.warning.legacyStop'));
    }
    return state;
  });
}

function automationErrorRowCount_() {
  try {
    const ss=getAppSpreadsheet_(),sheet=ss.getSheetByName(operationSchema_(ss).names.errors);
    return sheet ? Math.max(0, sheet.getLastRow() - 1) : 0;
  } catch (error) { return null; }
}

function recordAutomationRun_(kind, status, startedAt, deliveryResult, errorDelta, budget) {
  try {
    const properties = PropertiesService.getScriptProperties();
    let runs;
    try { runs = JSON.parse(properties.getProperty(AUTOMATION_RUNS_KEY_) || '[]'); } catch (error) { runs = []; }
    if (!Array.isArray(runs)) runs = [];
    let message = status === 'success' ? '処理が完了しました。処理対象の状態とエラーシートも確認してください。' : '処理に失敗しました。Apps Scriptの実行履歴とエラーシートを確認してください。';
    // 管理画面に渡すのは既知の数値項目だけ。ワーカーやエラーの任意の文章は保存しない。
    // 旧ワーカーの文字列結果にだけ互換処理を残す。現行の処理では件数を直接受け取る。
    if (status === 'success' && kind === 'delivery' && budget?.remaining===undefined && typeof deliveryResult === 'string') {
      const sent = deliveryResult.match(/送信成功\s*：\s*(\d+)件/);
      const errors = deliveryResult.match(/エラー\s*：\s*(\d+)件/);
      const reviews = deliveryResult.match(/要確認\s*：\s*(\d+)件/);
      if (sent && errors && reviews) {
        message = '送信成功：' + sent[1] + '件、エラー：' + errors[1] + '件、要確認：' + reviews[1] + '件。送信シートとエラーシートで確認してください。';
        if (Number(errors[1]) || Number(reviews[1])) status = 'attention';
      }
    }
    if(kind==='reminder'){
      const labels={sent:'定期メールを送信しました。',empty:'通知対象なし（0件）。',uncertain:'送信結果不明のため同日中の再送を止めています。',blocked:text_('ja','setting.warning.confirmRecipientsAgainUnderSettings')};
      if(labels[status])message=labels[status];
    }
    if(status==='missed')message='ロック競合のため未実行です。';
    if(budget?.remaining!==undefined){
      message='完了 '+budget.completed+'件、保留 '+budget.pending+'件、'+remainingDeliveryText_(budget)+
        (budget.noPreparation?'当日の準備が未実行です。':'')+(budget.reason||'');
      if(status==='success'&&budget.pending)status='attention';
    }
    if (kind!=='reminder' && status === 'success' && (errorDelta === null || errorDelta > 0)) {
      status = 'attention';
      message += errorDelta === null ? text_('ja','setting.historyMissing') : text_('ja','setting.runErrors',{count:errorDelta});
    }
    const finishedAt = new Date().toISOString();
    const elapsedMs = Math.max(0, Date.parse(finishedAt) - Date.parse(startedAt));
    runs.unshift({ kind: kind, status: status, completed:budget?.completed,pending:budget?.pending,remaining:budget?.remaining, rateLimited:budget?.rateLimited, noPreparation:budget?.noPreparation,reasonCode:budget?.reasonCode, startedAt: startedAt, finishedAt: finishedAt, elapsedMs: isFinite(elapsedMs) ? elapsedMs : 0, message: message });
    runs=runs.slice(0,20);
    while(runs.length>1&&encodeURIComponent(JSON.stringify(runs)).replace(/%../g,'x').length>8000)runs.pop();
    properties.setProperty(AUTOMATION_RUNS_KEY_,JSON.stringify(runs));
  } catch (error) { Logger.log('自動実行の結果概要を保存できませんでした。'); }
}

function automationDay_(date=new Date()){
  return Utilities.formatDate(date,AUTOMATION_TIMEZONE_,'yyyy-MM-dd');
}
function dailyTicket_(kind){
  return JSON.parse(PropertiesService.getScriptProperties().getProperty('TURRET_DAILY_'+kind)||'null');
}
function automationRuns_(){
  const runs=JSON.parse(PropertiesService.getScriptProperties().getProperty(AUTOMATION_RUNS_KEY_)||'[]');
  for(const kind of Object.keys(AUTOMATION_HANDLERS_)){
    const ticket=dailyTicket_(kind);
    if(ticket?.missed)runs.unshift(ticket.missed);
    if(ticket?.uid&&ticket.day!==automationDay_()){
      const previous=runs.find(r=>r.kind===kind);
      if(previous&&['continuing','missed'].includes(previous.status)){
        previous.status='stopped';
        previous.message='日付が変わったため当日の再開を停止しました。未着手 '+(ticket.remaining||0)+'件。';
      }
    }
  }
  return runs;
}
function cancelDailyTickets_(){
  const props=PropertiesService.getScriptProperties();
  for(const kind of Object.keys(AUTOMATION_HANDLERS_))if(props.getProperty('TURRET_DAILY_'+kind))props.deleteProperty('TURRET_DAILY_'+kind);
  cleanupAutomationTriggers_(ScriptApp.getProjectTriggers().filter(t=>t.getHandlerFunction()==='managedAutomationResume_'));
}
function scheduleDailyTicket_(ticket){
  const props=PropertiesService.getScriptProperties(),key='TURRET_DAILY_'+ticket.kind;
  ticket.uid='';
  try{
    if(automationDay_()!==ticket.day)throw new Error('日付変更');
    const trigger=ScriptApp.newTrigger('managedAutomationResume_').timeBased().after(60000).create();
    ticket.uid=String(trigger.getUniqueId());
    props.setProperty(key,JSON.stringify(ticket));
    return true;
  }catch(error){
    if(ticket.missed){
      ticket.uid='';
      ticket.missed.message+=' 再試行の予約に失敗しました。';
      props.setProperty(key,JSON.stringify(ticket));
    }
    return false;
  }
}
function managedAutomationResume_(event){
  if(!event?.triggerUid)return;
  for(const kind of Object.keys(AUTOMATION_HANDLERS_)){
    const ticket=dailyTicket_(kind);
    if(ticket?.uid===String(event.triggerUid))return runManagedAutomation_(kind,event,true);
  }
}

function runManagedAutomation_(kind, event, resume=false) {
  if(!event?.triggerUid)return;
  const started=new Date(),startedAt=started.toISOString(),day=automationDay_(started);
  const props=PropertiesService.getScriptProperties(),key='TURRET_DAILY_'+kind;
  const uid=String(event.triggerUid);
  function context(){
    const record=readAutomationRecord_(),ticket=dailyTicket_(kind);
    const owner=PropertiesService.getUserProperties().getProperty(AUTOMATION_OWNER_KEY_);
    const id=record.active.find(t=>t.kind===kind)?.id;
    if(!record.enabled||!id||!owner||record.owner!==owner||day!==automationDay_())return;
    const ss=getAppSpreadsheet_(),book=ss.getId();
    if(record.spreadsheetId&&record.spreadsheetId!==book)return;
    if(resume){
      if(!ticket||ticket.uid!==uid||ticket.kind!==kind||ticket.id!==id||ticket.day!==day||
        ticket.book!==book||ticket.owner!==owner||ticket.revision!==record.revision)return;
    }else if(id!==uid||ticket?.day===day&&ticket.id===id&&(ticket.uid||ticket.retried))return;
    // 未移行なら実行履歴や続行予約を書き込む前に、トリガーを明示的に失敗させる。
    operationSchema_(ss);
    return {record,ticket:resume?ticket:{kind,day,book,id,owner,revision:record.revision,count:0}};
  }
  // スクリプトロックの取得に失敗したときは、所有者の別ロックで予約だけを直列化する。
  function busy(){
    try{migrationRevision_();}catch(error){return;}
    const lock=LockService.getUserLock();
    if(!lock.tryLock(10000))return;
    try{
      const active=context();if(!active)return;
      const ticket=active.ticket;
      ticket.missed={kind,status:'missed',startedAt,message:'ロック競合のため未実行です。',remaining:ticket.remaining||0};
      if(!ticket.retried){
        ticket.retried=true;
        scheduleDailyTicket_(ticket);
      }else{
        ticket.uid='';
        ticket.missed.message+=' 再試行の上限です。';
        props.setProperty(key,JSON.stringify(ticket));
      }
    }finally{lock.releaseLock();}
  }
  let entered=false;
  try{return withAppLock_(function() {
    entered=true;
    const active=context();if(!active)return;
    const {record,ticket}=active;
    if(props.getProperty(key)){
      if(ticket.missed)recordAutomationRun_(kind,'missed',ticket.missed.startedAt);
      props.deleteProperty(key);
    }
    if(resume)cleanupAutomationTriggers_(ScriptApp.getProjectTriggers().filter(t=>String(t.getUniqueId())===uid));
    const errorsBefore = automationErrorRowCount_();
    try {
      let deliveryResult;
      const config = getConfig_();
      validateAppConfig_(config);
      if(kind==='reminder'){
        if(record.activeSchedule?.reminderEnabled!==true)return;
        if(!reminderConfirmed_(record,config)){
          recordAutomationRun_(kind,'blocked',startedAt);
          return;
        }
        const rows=listAutomationTriggers_();
        if(!rows.some(t=>t.kind===kind&&t.id===ticket.id))return;
        const result=remindUngradedAndErrorsUnlocked_(config,record,rows);
        if(result)recordAutomationRun_(kind,result.status,startedAt);
        return result;
      }
      let status='success',budget;
      if(kind==='import')prepareSendDataUnlocked_();
      if(kind==='delivery'){
        budget={deadline:started.getTime()+270000,expected:ticket.expected};
        deliveryResult=sendMessagesUnlocked_(null,true,budget);
        if(budget.remaining!==undefined){
          const prep=automationRuns_().find(r=>r.kind==='import');
          budget.noPreparation=!prep||automationDay_(new Date(prep.startedAt))!==day||['missed','error'].includes(prep.status);
          if(budget.remaining&&!budget.reason){
            if(!budget.completed){budget.reasonCode='runNoProgress';budget.reason=text_('ja','setting.runNoProgress');}
            else if(ticket.count>=3){budget.reasonCode='runLimit';budget.reason=text_('ja','setting.runLimit');}
            else if(scheduleDailyTicket_({...ticket,missed:null,count:ticket.count+1,expected:budget.next,remaining:budget.remaining}))status='continuing';
            else {budget.reasonCode='runTicket';budget.reason=text_('ja','setting.runTicket');}
          }
          if(budget.reason||budget.noPreparation&&status==='success')status='stopped';
        }
      }
      const errorsAfter=automationErrorRowCount_();
      recordAutomationRun_(kind,status,startedAt,deliveryResult,
        errorsBefore===null||errorsAfter===null?null:Math.max(0,errorsAfter-errorsBefore),budget);
    } catch (error) {
      try {
        if(automationRuns_().find(run=>run.kind===kind)?.status==='error')alertReturnOwner_('FAILED_'+kind);
      } catch(historyError) { Logger.log('自動実行の連続失敗を判定できませんでした。'); }
      recordAutomationRun_(kind,'error',startedAt);
      throw error;
    }
  },10000,()=>{entered=true;return busy();});}
  catch(error){if(entered)throw operationFailure_(error,'DAILY_CHECK');return busy();}
}

function managedAutomationImport_(event) { return runManagedAutomation_('import', event); }
function managedAutomationDelivery_(event) { return runManagedAutomation_('delivery', event); }
function managedAutomationReminder_(event) { return runManagedAutomation_('reminder',event); }
