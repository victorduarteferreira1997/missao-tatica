import test from 'node:test';
import assert from 'node:assert/strict';
import {boot,plain} from './test-support/app_boot.mjs';
function fixture(){
 const b=boot();let focus=null,saves=0;b.window.showAlertModal=m=>{throw Error('Unexpected alert: '+m);};b.window.showToast=()=>{};
 b.window.saveState=()=>saves++;b.window.saveStudyPlanningState=()=>saves++;
 const field=(id,value='')=>{const attrs=new Map();const input={id,value:String(value),getAttribute:k=>attrs.get(k)??null,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),focus:()=>focus=id,scrollIntoView(){}};b.elements[id]=input;b.elements[id+'-error']={id:id+'-error',hidden:true,textContent:''};return input;};
 b.state.studyData.subjects=[{id:101,name:'Disciplina existente',trackId:'carreira'}];
 const blockForm=()=>{for(const [id,v] of Object.entries({'study-block-title':'Tema preservado','study-block-track':'carreira','study-block-subject':'101','study-block-minutes':'45','study-block-type':'leitura','study-block-notes':'Anotação preservada','study-block-start-time':'','study-block-end-time':''}))field(id,v);field('study-block-days');b.window.getSelectedStudyPlanDays=()=>['tuesday'];};
 return {...b,field,blockForm,get focus(){return focus;},get saves(){return saves;}};
}
test('disciplina exige nome, trilha disponível e nome único sem perder rascunho ou alterar registros',()=>{
 for(const [name,track,expected] of [['','carreira','new-subject-name'],['Nova','inexistente','new-subject-track'],[' disciplina existente ','carreira','new-subject-name']]){
  const f=fixture();f.field('new-subject-name',name);f.field('new-subject-track',track);f.field('new-subject-color','bg-rose-500');const before=plain(f.state);
  f.window.addSubject();assert.equal(f.focus,expected);assert.equal(f.elements['new-subject-name'].value,name);assert.deepEqual(plain(f.state),before);assert.equal(f.saves,0);
 }
});
test('ciclo inválido não desativa o anterior, inclusive com seleção removida ou meta negativa',()=>{
 for(const [name,subs,hours,expected] of [['',[],1,'cycle-name'],['Ciclo',[],1,'cycle-subs'],['Ciclo',['removida'],1,'cycle-subs'],['Ciclo',['101'],-1,'cycle-hours'],['Ciclo',['101'],'Infinity','cycle-hours']]){
  const f=fixture();f.state.studyData.cycles=[{id:'anterior',active:true,subjectIds:[101]}];f.field('cycle-name',name);f.field('cycle-subs').selectedOptions=subs.map(value=>({value}));f.field('cycle-hours',hours);const before=plain(f.state);
  f.window.createStudyCycle();assert.equal(f.focus,expected);assert.equal(f.saves,0);assert.deepEqual(plain(f.state),before);
 }
});
test('ciclo mantém meta decimal e cadastro único após limpar o nome enviado',()=>{
 const f=fixture();f.state.studyData.cycles=[{id:'anterior',active:true,subjectIds:[101]}];f.field('cycle-name','Novo ciclo');f.field('cycle-subs').selectedOptions=[{value:'101'},{value:'101'}];f.field('cycle-hours','1.5');
 const xp=f.state.xp;f.window.createStudyCycle();assert.equal(f.state.studyData.cycles.length,2);const last=f.state.studyData.cycles.at(-1);
 assert.equal(last.weeklyHoursGoal,1.5);assert.deepEqual(plain(last.subjectIds),[101]);assert.equal(f.state.studyData.cycles[0].active,false);
 assert.equal(f.elements['cycle-name'].value,'');f.window.createStudyCycle();assert.equal(f.state.studyData.cycles.length,2);assert.equal(f.saves,1);assert.equal(f.state.xp,xp);
});
test('cadastro e edição de bloco rejeitam campos inválidos sem mudar série, status ou saldos',()=>{
 for(const edit of [false,true])for(const [id,value,expected=id] of [['study-block-title',''],['study-block-track','removida'],['study-block-subject','removida'],['study-block-minutes','4'],['study-block-minutes','481'],['study-block-minutes','45.5'],['study-block-minutes',''],['days','none','study-block-days']]){
  const f=fixture();f.blockForm();f.state.studyData.studyPlan.weeklyBlocks=[{id:'block-a',seriesId:'series',title:'Original',day:'tuesday',trackId:'carreira',subjectId:101,plannedMinutes:30,status:'completed',rewardedXp:50}];
  f.ui.editingStudyBlockId='block-a';if(id==='days')f.window.getSelectedStudyPlanDays=()=>[];else f.elements[id].value=value;const before=plain(f.state);
  f.window[edit?'saveStudyPlanBlockChanges':'addStudyPlanBlock']();assert.equal(f.focus,expected,`${edit}:${id}:${value}`);assert.equal(f.saves,0);assert.deepEqual(plain(f.state),before);assert.equal(f.elements['study-block-notes'].value,'Anotação preservada');
 }
});
test('horário inválido do bloco indica início ou fim e preserva o planejamento',()=>{
 for(const [start,end,expected]of [['','10:00','study-block-start-time'],['10:00','09:00','study-block-end-time']]){
  const f=fixture();f.blockForm();f.elements['study-block-start-time'].value=start;f.elements['study-block-end-time'].value=end;const before=plain(f.state);
  f.window.addStudyPlanBlock();assert.equal(f.focus,expected);assert.deepEqual(plain(f.state),before);assert.equal(f.saves,0);
 }
});
