import test from 'node:test';
import assert from 'node:assert/strict';
import {installAiV2Proposals} from '../ui/ai_proposals.v2.js';
import {AI_OWNER_UID} from './contract.v1.js';

function fixture(){
 let row={id:'b'.repeat(64),grantId:'proposal-draft-grant',grantVersion:1,version:1,kind:'mission.create',status:'pending',applyEligible:true,fields:{title:'Título original',weekStart:'2026-10-19',day:'monday',category:'life',durationMinutes:30,startTime:'09:00',endTime:'09:30',subtasks:['Passo original']}},modal=null,canSave=true,failAck=false;
 const calls={list:0,reserve:0,apply:0,ack:0,reject:0},tasks=new Map();
 const window={escapeHtml:value=>String(value).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('"','&quot;'),showConfirmModal:(message,callback)=>{modal={message,callback};}};
 installAiV2Proposals(window,{config:{enabled:true,proposalsEnabled:true,applyEnabled:true},getUser:()=>({uid:AI_OWNER_UID}),document:{getElementById:()=>null},render(){},getCategories:()=>[{id:'life',label:'Pessoal'}],saveConfirmed:async()=>canSave,
  store:{list:async()=>{calls.list++;return {items:[row],nextCursor:null};},reserve:async(_,fields)=>{calls.reserve++;row={...row,status:'applying',applicationId:row.id,fields:structuredClone(fields)};return row;},acknowledge:async()=>{calls.ack++;if(failAck){failAck=false;throw Error('Lost acknowledgment');}row={...row,status:'accepted'};return row;},reject:async()=>{calls.reject++;row={...row,status:'rejected'};return row;}},
  applyMission:async part=>{calls.apply++;const replayed=tasks.has(part.id);tasks.set(part.id,part.fields);return {receipt:{taskId:1},replayed};}});
 return {window,calls,tasks,review:async()=>{await window.openAiV2Proposals();window.reviewAiV2Proposal(row.id);},modal:()=>modal,saveFails:()=>canSave=false,loseAck:()=>failAck=true,row:()=>row};
}

test('unchanged proposal reviews close or return without a discard prompt',async()=>{
 for(const action of ['closeAiV2Proposals','cancelAiV2Review']){const a=fixture();await a.review();a.window[action]();assert.equal(a.modal(),null);assert.doesNotMatch(a.window.renderAiV2Proposals(),/id="ai-v2-review-title"/);}
});
test('edited proposal reviews preserve fields until discard is explicitly confirmed',async()=>{
 for(const action of ['closeAiV2Proposals','cancelAiV2Review']){
  const a=fixture();await a.review();a.window.editAiV2Proposal('title','Ajustes que precisam continuar');a.window[action]();
  assert.ok(a.modal());assert.match(a.modal().message,/Descartar.*ajustes/);assert.match(a.window.renderAiV2Proposals(),/Ajustes que precisam continuar/);assert.equal(a.calls.reserve,0);
  a.modal().callback();assert.doesNotMatch(a.window.renderAiV2Proposals(),/id="ai-v2-review-title"/);
 }
});
test('invalid fields or an unconfirmed cloud save still preserve the edited draft on return',async()=>{
 for(const failure of ['validation','cloud']){
  const a=fixture();await a.review();a.window.editAiV2Proposal('title','Rascunho preservado');if(failure==='validation')a.window.editAiV2Proposal('durationMinutes','0');else a.saveFails();
  await a.window.confirmAiV2Proposal();a.window.cancelAiV2Review();assert.ok(a.modal());assert.match(a.window.renderAiV2Proposals(),/Rascunho preservado/);assert.equal(a.calls.reserve,0);assert.equal(a.tasks.size,0);
 }
});
test('filters and list actions cannot replace or reject the proposal being edited',async()=>{
 const a=fixture();await a.review();a.window.editAiV2Proposal('title','Rascunho local');const lists=a.calls.list;
 await a.window.setAiV2ProposalStatus('accepted');a.window.reviewAiV2Proposal(a.row().id);await a.window.rejectAiV2Proposal(a.row().id);
 assert.match(a.window.renderAiV2Proposals(),/value="Rascunho local"/);assert.equal(a.calls.list,lists);assert.equal(a.calls.reject,0);
});
test('reserved fields never prompt for discard after an edited mission was saved with a lost acknowledgment',async()=>{
 for(const action of ['closeAiV2Proposals','cancelAiV2Review']){
  const a=fixture();await a.review();a.window.editAiV2Proposal('title','Final reservado');a.loseAck();await a.window.confirmAiV2Proposal();assert.equal(a.tasks.size,1);assert.match(a.window.renderAiV2Proposals(),/Retomar cadastro/);
  a.window[action]();assert.equal(a.modal(),null);await a.review();await a.window.confirmAiV2Proposal();assert.equal(a.tasks.size,1);assert.equal(a.tasks.values().next().value.title,'Final reservado');assert.equal(a.calls.ack,2);
 }
});
test('an old discard confirmation cannot close a review from the next account session',async()=>{
 const a=fixture();await a.review();a.window.editAiV2Proposal('title','Sessão antiga');a.window.closeAiV2Proposals();assert.ok(a.modal());const stale=a.modal().callback;
 a.window.resetAiV2Proposals();await a.review();stale();assert.match(a.window.renderAiV2Proposals(),/id="ai-v2-review-title"/);
});
