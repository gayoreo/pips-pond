import test from 'node:test';
import assert from 'node:assert/strict';
import {scoreNeeded, gpaScoreNeeded, courseGrade, pendingGradeItems} from '../js/core/grades.js';
const course = (id, credits = 3) => ({
  id, name: id, grading: {mode: 'points', credits, categories: [{id:'a', name:'Assignments'}]},
  grades: [{id:'done', catId:'a', status:'graded', earned:80, possible:100},
    {id:'one', catId:'a', status:'pending', possible:50},
    {id:'two', catId:'a', status:'pending', possible:100},
    {id:'ignored', catId:'a', status:'excused', possible:100}],
});
test('multiple pending scores use the same percent, not the same points', () => {
  const c=course('a');
  assert.equal(scoreNeeded(c,['one','two'],90).need,96.7);
  assert.equal(scoreNeeded(c,'two',90).need,100);
  assert.equal(scoreNeeded(c,['one'],95).impossible,true);
  assert.equal(scoreNeeded(c,['ignored'],90),null);
  assert.equal(courseGrade(c).pct,80);
  assert.equal(pendingGradeItems(c).length,2);
});
test('GPA target respects credits and excludes unselected pending scores', () => {
  const a=course('a',4), b=course('b',2);
  const r=gpaScoreNeeded([a,b],{a:['one','two']},3.3);
  assert.equal(r.impossible,undefined);
  assert.ok(r.projected>=3.3);
  assert.equal(r.courses.find(c=>c.id==='b').pct,80);
  assert.equal(gpaScoreNeeded([a,b],{a:['one','two']},4).impossible,true);
  assert.equal(gpaScoreNeeded([a,b],{},3),null);
});
test('overall GPA uses historical credits and points', () => {
  const a=course('a');
  const r=gpaScoreNeeded([a],{a:['one','two']},3.9,undefined,{credits:30,points:90});
  assert.equal(r.impossible,true);
});
