import assert from 'node:assert/strict';
import {assembleDraft,identifySource,emptyMeta} from './src/paper-pipeline.ts';
import {publishProject,getUser,slug} from './src/github-publish.ts';
assert.equal(identifySource('https://arxiv.org/pdf/2402.12345v2.pdf').id,'2402.12345v2');
assert.equal(identifySource('https://doi.org/10.1234/test').kind,'doi');
assert.equal(identifySource('https://example.com/paper'),null);
const r=assembleDraft({...emptyMeta(),title:'A paper',authors:'Ada Author'},[{page:1,text:'Abstract\nThis is an exact abstract.\nIntroduction\nThis introduction is deliberately long enough to satisfy the section detection threshold and includes only source text.\nMethods\nThis methodology paragraph is deliberately long enough to be collected as an exact source excerpt by the pipeline.\nResults\nThe result is a purely fictional illustrative description of observed performance without a numerical claim.'}]);
assert(r.project.blocks.some(b=>b.id==='results'));assert(r.project.blocks.every(b=>b.id==='citation'||r.evidence.some(e=>e.id===b.id)));assert(!r.project.blocks.some(b=>b.type==='metrics'));assert.equal(r.evidence.find(e=>e.id==='results').page,1);
assert(assembleDraft(emptyMeta(),[]).warnings.some(x=>x.includes('Metadata-only')));
const calls=[];const repo={name:'test-paper',full_name:'ada/test-paper',default_branch:'main',html_url:'https://github.com/ada/test-paper',owner:{login:'ada'}};
globalThis.fetch=async (url,opts)=>{calls.push([url,opts.method,opts.body]);if(url.endsWith('/user'))return Response.json({login:'ada'});if(url.endsWith('/user/repos'))return Response.json(repo,{status:201});if(url.endsWith('/contents/index.html'))return Response.json({},{status:201});if(url.endsWith('/pages')&&opts.method==='GET')return Response.json({message:'Not Found'},{status:404});if(url.endsWith('/pages')&&opts.method==='POST')return Response.json({html_url:'https://ada.github.io/test-paper/',status:'building'},{status:201});throw Error('unexpected endpoint')};
assert.equal((await getUser('mock')).login,'ada');assert.equal(slug('A Paper: Study'),'a-paper-study');
const result=await publishProject('mock','test-paper','<html>test</html>',()=>{},()=>{});
assert.equal(result.url,'https://ada.github.io/test-paper/');assert.equal(result.status,'building');assert(calls.some(x=>x[0].endsWith('/user/repos')&&JSON.parse(x[2]).private===false));assert(calls.some(x=>x[0].endsWith('/contents/index.html')&&JSON.parse(x[2]).content===btoa('<html>test</html>')));
console.log('Paper source parsing, extraction evidence, no fabricated metrics, and mocked GitHub publishing passed.');

