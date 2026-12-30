import { strict as assert } from 'node:assert'
import test from 'node:test'
import { audit, browserOffset, localLabel, makeReport, offsetLabel, parseOffset, PROBES, summarize } from '../src/audit.ts'
for(const [label,expected] of [['GMT',0],['UTC',0],['GMT+03:30',210],['GMT+4:30',270],['UTC-05:30',-330],['GMT+03:77',null],['GMT+24:00',null],['GMT+03',null],['Iran Standard Time',null],['',null]] as const)
 test('parse '+label,()=>assert.equal(parseOffset(label),expected))
for(const probe of PROBES)test('runtime fixture '+probe.id,()=>assert.equal(browserOffset(probe.instant),probe.expected))
test('unknown on invalid date',()=>assert.equal(browserOffset('invalid'),null))
test('stale mode fails three post-2022 probes',()=>assert.deepEqual(summarize(audit('legacy')),{pass:5,fail:3,unknown:0}))
test('fixed mode fails two historical probes',()=>assert.deepEqual(summarize(audit('fixed')),{pass:6,fail:2,unknown:0}))
test('unknown is never pass',()=>assert.deepEqual(summarize(audit('runtime',()=>null)),{pass:0,fail:0,unknown:8}))
test('malformed read does not match',()=>assert.equal(audit('runtime',()=>Number.NaN).every(r=>r.status==='unknown'),true))
test('fractional offsets report unknown',()=>assert.equal(audit('runtime',()=>210.5).every(r=>r.status==='unknown'),true))
test('reference is not selected runtime',()=>assert.equal(audit('runtime',()=>210).filter(r=>r.status==='fail').length,2))
test('historical fallback local time wraps correctly',()=>assert.equal(localLabel('2022-09-21T19:30:00Z',210),'2022-09-21 23:00:00'))
test('render offset labels',()=>{assert.equal(offsetLabel(210),'UTC+03:30');assert.equal(offsetLabel(-330),'UTC−05:30');assert.equal(offsetLabel(null),'—')})
test('report identifies simulation and exact delta',()=>{let p=makeReport('legacy',audit('legacy'));assert.equal(p.simulation,true);assert.equal(p.rows.find(r=>r.id==='summer23')?.deltaMinutes,60);assert.equal(makeReport('runtime',audit('runtime')).simulation,false)})
