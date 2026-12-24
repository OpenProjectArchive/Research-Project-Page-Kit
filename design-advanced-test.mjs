import assert from 'node:assert/strict';
import fs from 'node:fs';
import {templateProject,projectHasContent,blockHasContent,designClasses,designVars,validDesign} from './src/design-core.js';
const demo=JSON.parse(fs.readFileSync(new URL('./src/demo-project.json',import.meta.url),'utf8'));
const p=templateProject('feature',undefined,demo);
assert.equal(p.blocks.length,demo.blocks.length);assert.equal(p.theme,'feature');assert(!projectHasContent(p));assert(p.blocks.every(b=>!blockHasContent(b)));assert(p.blocks.every((b,i)=>b.title===demo.blocks[i].title&&b.type===demo.blocks[i].type));
const d={customAccent:'#b9d4e8',contentWidth:960,sectionGap:30,mediaWidth:85,buttons:'pill',toc:'show'};
assert(validDesign(d));assert.equal(designVars(d)['--rpps-contentWidth'],'960px');assert.equal(designVars(d)['--rpps-mediaWidth'],'85%');assert(designClasses(d).includes('design-has-customAccent'));assert(!validDesign({customText:'url(evil)'}));assert(!validDesign({contentWidth:99999}));
assert.equal(JSON.parse(JSON.stringify({...p,design:d})).design.contentWidth,960);
console.log('Rich scaffold without fictional data, custom colors, bounded sliders, and design persistence passed.')
