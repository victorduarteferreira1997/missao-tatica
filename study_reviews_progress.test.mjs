import test from 'node:test';
import assert from 'node:assert/strict';
import {boot,plain} from './test-support/app_boot.mjs';
function fixture(){
 const b=boot();let saves=0,confirmation=null;
 b.window.showToast=()=>{};b.window.checkLevelUp=()=>{};b.window.checkGameTriggers=()=>{};
 b.window.saveState=()=>saves++;b.window.showConfirmModal=(message,action)=>confirmation={message,action};
 b.state.studyData.subjects=[{id:101,name:'Disciplina fictícia',color:'bg-cyan-500',trackId:'carreira'}];
 b.state.studyData.sessions=[{id:201,subjectId:101,duration:30,date:'2026-10-06T10:00:00-03:00',xpAwarded:20,xpCampaign:1,energyDeltaApplied:-2,generatedReviewIds:['r1']}];
 b.state.studyData.reviews=[{id:'r1',subjectId:101,sourceSessionId:201,topic:'Tópico fictício',phase:'initial',cycleStep:30,intervalDays:30,status:'pending',dueDate:'2026-10-06T23:59:00-03:00'}];
 return {...b,get saves(){return saves;},get confirmation(){return confirmation;}};
}
test('revisão concede XP uma vez e preserva vínculos e intervalos de cada dificuldade',()=>{
 for(const phase of ['initial','maintenance'])for(const [diff,xp,initialDays,maintenanceDays]of [['easy',20,60,90],['medium',35,30,60],['hard',50,7,15],['forgot',60,1,3]]){
  const f=fixture(),review=f.state.studyData.reviews[0];review.phase=phase;const xpBefore=f.state.xp;f.window.showReviewPrompt('r1');f.window.processReviewDifficulty(diff);const next=f.state.studyData.reviews[1];
  assert.equal(review.status,'completed');assert.equal(f.state.xp,xpBefore+xp);assert.equal(next.intervalDays,phase==='initial'?initialDays:maintenanceDays);assert.equal(next.sourceSessionId,201);assert.equal(next.subjectId,101);assert.equal(next.topic,review.topic);assert.equal(next.status,'pending');assert.equal(review.nextReviewId,next.id);assert.ok(f.state.studyData.sessions[0].generatedReviewIds.includes(next.id));assert.notEqual(next.id,review.id);
  const after=plain(f.state);f.window.processReviewDifficulty(diff);f.window.showReviewPrompt('r1');f.window.processReviewDifficulty(diff);assert.deepEqual(plain(f.state),after);assert.equal(f.saves,1);
 }
});
test('etapas iniciais D+1 e D+7 não duplicam revisões já programadas',()=>{
 for(const step of [1,7]){const f=fixture();f.state.studyData.reviews[0].cycleStep=step;f.window.showReviewPrompt('r1');f.window.processReviewDifficulty('medium');assert.equal(f.state.studyData.reviews.length,1);assert.equal(f.state.studyData.reviews[0].xpAwarded,35);}
});
test('dificuldade desconhecida, cancelamento e tela obsoleta não concedem XP',()=>{
 for(const action of ['invalid','cancel','replace','complete']){
  const f=fixture();f.window.showReviewPrompt('r1');if(action==='cancel')f.window.closeCustomPrompt();if(action==='replace')f.state.studyData.reviews[0]={...f.state.studyData.reviews[0]};if(action==='complete')f.state.studyData.reviews[0].status='completed';const before=plain(f.state);
  f.window.processReviewDifficulty(action==='invalid'?'unknown':'hard');assert.deepEqual(plain(f.state),before);assert.equal(f.saves,0);
 }
});
test('arquivar revisão preserva histórico e saldos e ignora confirmação obsoleta',()=>{
 const f=fixture(),review=f.state.studyData.reviews[0];review.status='completed';review.xpAwarded=35;const before=plain(f.state);f.window.archiveReview('r1');assert.deepEqual(plain(f.state),before);f.confirmation.action();assert.equal(review.status,'archived');assert.equal(review.topic,before.studyData.reviews[0].topic);assert.equal(f.state.xp,before.xp);assert.equal(f.saves,1);f.confirmation.action();assert.equal(f.saves,1);
 const g=fixture();g.state.studyData.reviews[0].status='completed';g.window.archiveReview('r1');g.state.studyData.reviews[0]={...g.state.studyData.reviews[0]};const snapshot=plain(g.state);g.confirmation.action();assert.deepEqual(plain(g.state),snapshot);assert.equal(g.saves,0);
});
test('exclusão de sessão reencontra seu índice e recalcula somente seus vínculos uma vez',()=>{
 const f=fixture(),target=f.state.studyData.sessions[0];f.state.xp=200;f.state.energy=90;f.state.studyData.reviews[0].xpAwarded=35;f.window.deleteStudySession(201);f.state.studyData.sessions.unshift({id:999,topic:'Preservar'});f.confirmation.action();assert.deepEqual(plain(f.state.studyData.sessions),[{id:999,topic:'Preservar'}]);assert.equal(f.state.studyData.reviews.length,0);assert.equal(f.state.xp,145);assert.equal(f.state.energy,92);const after=plain(f.state);f.confirmation.action();assert.deepEqual(plain(f.state),after);assert.equal(f.saves,1);assert.ok(!f.state.studyData.sessions.includes(target));
});
test('exclusão obsoleta não remove uma sessão substituída nem seus saldos',()=>{
 const f=fixture();f.window.deleteStudySession(201);f.state.studyData.sessions[0]={...f.state.studyData.sessions[0]};const before=plain(f.state);f.confirmation.action();assert.deepEqual(plain(f.state),before);assert.equal(f.saves,0);
});
test('lista inclui revisão de hoje até o fim do dia e histórico sem disciplina, escapando os textos',()=>{
 const f=fixture();f.ui.studyTab='reviews';f.state.studyData.subjects[0].name='<img src=x onerror=alert(1)>';f.state.studyData.reviews[0].topic='<script>teste</script>';f.state.studyData.reviews.push({id:'orphan',subjectId:'removed',topic:'Histórico preservado',status:'archived',dueDate:'2026-10-01T10:00:00-03:00'});const before=plain(f.state);const html=f.window.renderWorkDialog('study');assert.match(html,/Ação Imediata \(1\)/);assert.match(html,/Disciplina removida/);assert.match(html,/Histórico preservado/);assert.match(html,/&lt;script&gt;teste&lt;\/script&gt;/);assert.ok(!html.includes('<img src=x'));assert.deepEqual(plain(f.state),before);
});
test('progresso ignora confiança ausente e preserva zero informado',()=>{
 const f=fixture();f.ui.studyTab='dashboard';f.state.studyData.sessions=[{id:1,duration:30,qTotal:10,qCorrect:8,confBefore:null,confAfter:''},{id:2,duration:30,qTotal:0,qCorrect:0,confBefore:0,confAfter:2}];const before=plain(f.state);const html=f.window.renderWorkDialog('study');assert.match(html,/80%/);assert.match(html,/0\.0 <span[^>]*>→<\/span> 2\.0/);assert.deepEqual(plain(f.state),before);
});
