import test from 'node:test';
import assert from 'node:assert/strict';
import {boot,plain} from './test-support/app_boot.mjs';

function fixture() {
 const b=boot();let focused=null,saves=0;
 b.window.showAlertModal=message=>{throw Error('Unexpected generic alert: '+message);};
 b.window.saveState=()=>saves++;
 b.window.showToast=()=>{};b.window.checkGameTriggers=()=>{};b.window.checkLevelUp=()=>{};
 b.state.studyData.subjects=[{id:101,name:'Disciplina fictícia'}];
 const field=(id,value='')=>{
  const attrs=new Map();const input={id,value:String(value),getAttribute:k=>attrs.get(k)??null,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),focus:()=>focused=id,scrollIntoView(){}};
  b.elements[id]=input;b.elements[id+'-error']={id:id+'-error',hidden:true,textContent:''};return input;
 };
 const session=()=>{for(const [id,value] of Object.entries({'session-subject':'101','session-type':'leitura','session-duration':'25','session-q-total':'10','session-q-correct':'8','session-topic':'Tópico preservado','session-conf-before':'2','session-conf-after':'4'}))field(id,value);};
 return {...b,field,session,get focused(){return focused;},get saves(){return saves;}};
}

test('sessão inválida aponta o primeiro campo e mantém registros, revisões, rascunho e recompensas',()=>{
 for(const [id,value,expected=id] of [['session-subject','999'],['session-subject','101x'],['session-duration','4'],['session-duration','5.5'],['session-duration',''],['session-q-total','-1'],['session-q-total','1.5'],['session-q-total','texto'],['session-q-correct','11'],['session-q-correct','2.5'],['session-conf-before','6'],['session-conf-after',''],['session-conf-after','3.5']]) {
  const f=fixture();f.session();f.elements[id].value=value;const before=plain(f.state);
  f.window.logStudySession();assert.equal(f.focused,expected,id+'='+value);
  assert.equal(f.elements[expected].getAttribute('aria-invalid'),'true');assert.equal(f.elements[expected+'-error'].hidden,false);
  assert.equal(f.elements['session-topic'].value,'Tópico preservado');assert.equal(f.saves,0);assert.deepEqual(plain(f.state),before);
 }
});

test('corrigir a sessão registra os valores exatos e liga revisões sem criar efeitos na tentativa inválida',()=>{
 const f=fixture();f.session();f.elements['session-q-correct'].value='11';f.window.logStudySession();
 assert.equal(f.state.studyData.sessions.length,0);assert.equal(f.state.studyData.reviews.length,0);
 f.elements['session-q-correct'].value='8';f.window.clearWorkFieldErrors('session-q-total','session-q-correct');
 const xp=f.state.xp,energy=f.state.energy;f.window.logStudySession();
 assert.equal(f.state.studyData.sessions.length,1);const [record]=f.state.studyData.sessions;
 assert.equal(record.duration,25);assert.equal(record.qTotal,10);assert.equal(record.qCorrect,8);assert.equal(record.topic,'Tópico preservado');
 assert.equal(f.state.studyData.reviews.length,3);assert.ok(f.state.studyData.reviews.every(r=>r.sourceSessionId===record.id));
 assert.equal(f.state.xp,xp+record.xpAwarded);assert.equal(f.state.energy,energy+record.energyDeltaApplied);assert.equal(f.saves,1);
});

test('treino inválido mantém anotações, modalidade e progresso e identifica duração ou seleção',()=>{
 for(const [id,value] of [['wo-duration','0'],['wo-duration','Infinity'],['wo-duration',''],['wo-type','desconhecido'],['wo-intensity','desconhecida']]) {
  const f=fixture();for(const [key,v] of Object.entries({'wo-type':'Musculação','wo-intensity':'Moderado','wo-duration':'30','wo-notes':'Anotação preservada'}))f.field(key,v);
  f.elements[id].value=value;const before=plain(f.state);f.window.logWorkout();assert.equal(f.focused,id);
  assert.equal(f.elements['wo-notes'].value,'Anotação preservada');assert.equal(f.saves,0);assert.deepEqual(plain(f.state),before);
 }
});

test('medidas opcionais distinguem vazio de zero e mantêm a primeira falha em foco',()=>{
 for(const [weight,waist,expected] of [['','','metric-weight'],['0','','metric-weight'],['80','0','metric-waist'],['-1','-2','metric-weight']]) {
  const f=fixture();f.field('metric-weight',weight);f.field('metric-waist',waist);const before=plain(f.state);
  f.window.logBodyMetric();assert.equal(f.focused,expected);assert.equal(f.saves,0);assert.deepEqual(plain(f.state),before);
 }
 const f=fixture();f.field('metric-weight','');f.field('metric-waist','90.5');const xp=f.state.xp;f.window.logBodyMetric();
 assert.equal(f.state.healthData.bodyMetrics.length,1);assert.equal(f.state.healthData.bodyMetrics[0].weight,null);
 assert.equal(f.state.healthData.bodyMetrics[0].waist,90.5);assert.equal(f.state.xp,xp);
});

test('check-in não concede XP com erro, respeita limite de sono e aceita zeros informados',()=>{
 for(const [sleep,water,expected] of [['','','habit-sleep'],['25','-1','habit-sleep'],['7','-1','habit-water']]) {
  const f=fixture();for(const [id,value] of Object.entries({'habit-sleep':sleep,'habit-water':water,'habit-mood':'','habit-fatigue':''}))f.field(id,value);
  const before=plain(f.state);f.window.logHabit();assert.equal(f.focused,expected);assert.equal(f.saves,0);assert.deepEqual(plain(f.state),before);
 }
 const f=fixture();for(const [id,value] of Object.entries({'habit-sleep':'0','habit-water':'0','habit-mood':'','habit-fatigue':''}))f.field(id,value);
 const xp=f.state.xp;f.window.logHabit();assert.equal(f.state.healthData.habits.length,1);assert.equal(f.state.healthData.habits[0].sleep,0);
 assert.equal(f.state.healthData.habits[0].water,0);assert.equal(f.state.xp,xp+20);
});

test('editar um grupo relacionado remove seu aviso sem apagar erros de outro formulário',()=>{
 const f=fixture();for(const id of ['metric-weight','metric-waist','var-amount'])f.field(id,'');
 f.window.showWorkFieldError('metric-weight','Informe uma medida.');f.window.showWorkFieldError('var-amount','Informe um valor.');
 f.elements['metric-waist'].value='90';f.window.clearWorkFieldErrors('metric-weight','metric-waist');
 assert.equal(f.elements['metric-weight-error'].hidden,true);assert.equal(f.elements['metric-weight'].getAttribute('aria-invalid'),null);
 assert.equal(f.elements['var-amount-error'].hidden,false);assert.equal(f.elements['var-amount'].getAttribute('aria-invalid'),'true');assert.equal(f.saves,0);
});

test('erro em campo recolhido abre a seção e mantém seus dados',()=>{
 const f=fixture(),field=f.field('session-conf-after','6'),section={open:false,parentElement:{closest:()=>null}};field.closest=()=>section;
 f.window.showWorkFieldError('session-conf-after','Informe confiança de 0 a 5.');assert.equal(section.open,true);
 assert.equal(f.focused,'session-conf-after');assert.equal(field.value,'6');assert.equal(f.saves,0);
});
