import test from 'node:test';
import assert from 'node:assert/strict';
import {boot,plain} from './test-support/app_boot.mjs';

function fixture(){
 const b=boot();let focus=null,saves=0,confirm=null;
 b.window.showAlertModal=m=>{throw Error('Unexpected alert: '+m);};
 b.window.showToast=()=>{};b.window.checkLevelUp=()=>{};
 b.window.saveState=()=>saves++;b.window.saveStudyPlanningState=()=>saves++;
 b.window.showConfirmModal=(message,action)=>{confirm={message,action};};
 const field=(id,value='')=>{const attrs=new Map();const input={id,value:String(value),getAttribute:k=>attrs.get(k)??null,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),focus:()=>focus=id,scrollIntoView(){}};b.elements[id]=input;b.elements[id+'-error']={id:id+'-error',hidden:true,textContent:''};return input;};
 const errorForm=()=>{for(const [id,value]of Object.entries({'error-subject':'101','error-topic':'Conceito a revisar','error-source':'Fonte fictícia','error-reason':'Confundi','error-notes':'Correção preservada'}))field(id,value);};
 b.state.studyData.subjects=[{id:101,name:'Disciplina fictícia',trackId:'carreira'}];
 return {...b,field,errorForm,get focus(){return focus;},get saves(){return saves;},get confirm(){return confirm;}};
}
test('trilha inválida mantém dados e registros, incluindo duplicata arquivada e meta fracionada',()=>{
 for(const [name,goal,expected]of [['','60','study-track-name'],['Carreira','60','study-track-name'],[' ARQUIVADA ','60','study-track-name'],['Nova','','study-track-goal'],['Nova','-1','study-track-goal'],['Nova','3001','study-track-goal'],['Nova','1.5','study-track-goal'],['Nova','Infinity','study-track-goal']]){
  const f=fixture();f.state.studyData.studyPlan.tracks.push({id:'old',name:'Arquivada',active:false});f.field('study-track-name',name);f.field('study-track-goal',goal);const before=plain(f.state);
  f.window.addStudyTrack();assert.equal(f.focus,expected);assert.deepEqual(plain(f.state),before);assert.equal(f.saves,0);assert.equal(f.elements['study-track-goal'].value,goal);
 }
});
test('meta zero é preservada e envio repetido não duplica trilha nem altera saldos',()=>{
 const f=fixture();f.field('study-track-name','Trilha sem meta');f.field('study-track-goal','0');const balances=plain([f.state.xp,f.state.coins,f.state.energy]);const count=f.state.studyData.studyPlan.tracks.length;
 f.window.addStudyTrack();assert.equal(f.state.studyData.studyPlan.tracks.at(-1).weeklyGoalMinutes,0);assert.equal(f.elements['study-track-name'].value,'');f.window.addStudyTrack();assert.equal(f.state.studyData.studyPlan.tracks.length,count+1);assert.equal(f.saves,1);assert.deepEqual(plain([f.state.xp,f.state.coins,f.state.energy]),balances);
});
test('erro exige disciplina existente e tópico sem gravar nem conceder XP nas falhas',()=>{
 for(const [subject,topic,expected]of [['','Tema','error-subject'],['removida','Tema','error-subject'],['101','  ','error-topic']]){
  const f=fixture();f.errorForm();f.elements['error-subject'].value=subject;f.elements['error-topic'].value=topic;const before=plain(f.state);
  f.window.logError();assert.equal(f.focus,expected);assert.deepEqual(plain(f.state),before);assert.equal(f.saves,0);assert.equal(f.elements['error-notes'].value,'Correção preservada');
 }
});
test('erro mantém identificador da disciplina e recompensa uma vez após limpar campos enviados',()=>{
 const f=fixture();f.errorForm();f.state.studyData.subjects[0].id='subject-qa';f.elements['error-subject'].value='subject-qa';const xp=f.state.xp;
 f.window.logError();const record=f.state.studyData.errorLog[0];assert.equal(record.subjectId,'subject-qa');assert.equal(record.topic,'Conceito a revisar');assert.equal(record.questionSource,'Fonte fictícia');assert.equal(record.notes,'Correção preservada');assert.equal(record.xpAwards.length,1);assert.equal(f.state.xp,xp+10);
 for(const id of ['error-topic','error-source','error-notes'])assert.equal(f.elements[id].value,'');assert.equal(f.elements['error-subject'].value,'subject-qa');assert.equal(f.elements['error-reason'].value,'Confundi');
 f.window.logError();assert.equal(f.state.studyData.errorLog.length,1);assert.equal(f.state.xp,xp+10);assert.equal(f.saves,1);
});
test('resolver erro preserva histórico e concede os 30 XP uma única vez',()=>{
 const f=fixture();f.state.studyData.errorLog=[{id:'error-qa',status:'open',subjectId:101,topic:'Original',xpAwarded:10,xpCampaign:1}];const xp=f.state.xp;
 f.window.resolveError('error-qa');f.window.resolveError('error-qa');const record=f.state.studyData.errorLog[0];assert.equal(record.status,'resolved');assert.equal(record.topic,'Original');assert.deepEqual(plain(record.xpAwards.map(a=>a.amount)),[10,30]);assert.equal(f.state.xp,xp+30);assert.equal(f.saves,1);
});
test('registros criados no mesmo instante recebem IDs distintos e a ação atinge somente o selecionado',()=>{
 const f=fixture();f.errorForm();f.window.logError();f.elements['error-topic'].value='Segundo';f.window.logError();const [first,second]=f.state.studyData.errorLog;assert.notEqual(first.id,second.id);f.window.resolveError(second.id);assert.equal(first.status,'open');assert.equal(second.status,'resolved');
 f.field('study-track-name','Primeira nova trilha');f.field('study-track-goal','0');f.window.addStudyTrack();f.elements['study-track-name'].value='Segunda nova trilha';f.window.addStudyTrack();const [a,b]=f.state.studyData.studyPlan.tracks.slice(-2);assert.notEqual(a.id,b.id);f.window.deleteStudyTrack(b.id);f.confirm.action();assert.equal(a.active,true);assert.equal(b.active,false);
});
test('excluir erro aguarda confirmação e não remove outro registro nem reverte XP',()=>{
 const f=fixture();f.state.studyData.errorLog=[{id:1,topic:'Preservar'},{id:2,topic:'Excluir'}];const before=plain(f.state);
 f.window.deleteError(2);assert.deepEqual(plain(f.state),before);assert.equal(f.saves,0);assert.match(f.confirm.message,/não pode ser desfeita/);f.confirm.action();assert.deepEqual(plain(f.state.studyData.errorLog),[{id:1,topic:'Preservar'}]);assert.equal(f.state.xp,before.xp);assert.equal(f.saves,1);
 f.confirm.action();assert.equal(f.saves,1);
});
test('confirmação obsoleta não apaga registro substituído com o mesmo identificador',()=>{
 const f=fixture();f.state.studyData.errorLog=[{id:1,topic:'Original'}];f.window.deleteError(1);f.state.studyData.errorLog=[{id:1,topic:'Atualizado'}];const before=plain(f.state);f.confirm.action();assert.deepEqual(plain(f.state),before);assert.equal(f.saves,0);
});
test('arquivar e restaurar trilha preserva disciplina, blocos, erros e saldos',()=>{
 const f=fixture();f.state.studyData.errorLog=[{id:1,subjectId:101,topic:'Original',status:'open'}];f.state.studyData.studyPlan.weeklyBlocks=[{id:2,trackId:'carreira',subjectId:101,status:'completed'}];const before=plain(f.state);
 f.window.deleteStudyTrack('carreira');assert.deepEqual(plain(f.state),before);f.confirm.action();assert.equal(f.state.studyData.studyPlan.tracks.find(t=>t.id==='carreira').active,false);assert.ok(!f.window.getStudyTracks().some(t=>t.id==='carreira'));
 f.window.restoreStudyTrack('carreira');assert.deepEqual(plain(f.state),before);assert.equal(f.saves,2);
});
