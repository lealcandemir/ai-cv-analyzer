import test from 'node:test';
import assert from 'node:assert/strict';
import {analyzeResume,SAMPLE_RESUME,SAMPLE_JOB} from '../lib/analyze.ts';
test('sample analysis has recognized matches and gaps',()=>{const r=analyzeResume(SAMPLE_RESUME,SAMPLE_JOB);assert(r.matched.includes('React'));assert(r.missing.includes('Tailwind CSS'));assert.equal(r.score,Math.round(r.coverage*.7+r.structure*.3));assert(r.score<=100&&r.score>=0);});
test('whole words avoid false hits and support punctuation',()=>{const r=analyzeResume('JavaScript and C#; next.js','Java, JavaScript, C#, Next.js');assert(r.matched.includes('JavaScript'));assert(r.matched.includes('C#'));assert(r.missing.includes('Java'));assert(r.matched.includes('Next.js'));});
test('empty recognized skill vocabulary is disclosed',()=>{const r=analyzeResume('A detailed resume with projects','Unrecognized speciality wording');assert.equal(r.coverage,0);assert(r.suggestions.some(s=>s.includes('not meaningful')));});
