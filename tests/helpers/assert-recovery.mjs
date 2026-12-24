import assert from 'node:assert/strict';

// 障害を注入した箇所と、利用者に返す情報の両方を検証する。
export function assertRecovery(c, work, original, code) {
  const handler=c.operationFailure_;
  let cause;
  c.operationFailure_=(error,fallback)=>{
    cause=error.message;
    return handler(error,fallback);
  };
  try {
    assert.throws(work,error=>{
      assert.match(cause,original);
      assert.equal(error.code,code);
      assert.doesNotMatch(error.message,original);
      assert.equal(error.message,'[TURRET:'+code+'] '+c.text_('ja','common.recovery.'+code));
      return true;
    });
  } finally {
    c.operationFailure_=handler;
  }
}
