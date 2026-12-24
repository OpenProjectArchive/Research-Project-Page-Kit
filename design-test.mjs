import assert from 'node:assert/strict';
import {blankProject,projectHasContent,blockHasContent,designClasses,validDesign} from './src/design-core.js';
const p=blankProject('journal');
assert.equal(p.title,'');assert.equal(p.authors,'');assert.equal(p.theme,'journal');assert(!projectHasContent(p));assert(p.blocks.every(b=>!blockHasContent(b)));
assert(projectHasContent({...p,title:'My paper'}));
assert.equal(designClasses({accent:'blue',alignment:'left',spacing:'theme'}),' design-accent-blue design-alignment-left');
assert(validDesign({background:'dark',width:'wide'}));assert(!validDesign({accent:'<script>'}));assert(!validDesign({unknown:'x'}));
console.log('Blank project, placeholder separation, design validation and serialization checks passed.')
