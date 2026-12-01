import test from 'node:test';
import assert from 'node:assert/strict';
import {boot,plain} from './test-support/app_boot.mjs';

function fixture() {
 const b=boot();let focused=null,alerts=0,saves=0;
 b.window.showAlertModal=()=>alerts++;
 b.window.saveState=()=>saves++;
 b.window.showToast=()=>{};
 b.window.checkGameTriggers=()=>{};
 const field=(id,value='',described='')=>{
  const attrs=new Map(described?[['aria-describedby',described]]:[]);
  const input={id,value,getAttribute:k=>attrs.get(k)??null,setAttribute:(k,v)=>attrs.set(k,v),removeAttribute:k=>attrs.delete(k),focus:()=>focused=id,scrollIntoView(){}};
  b.elements[id]=input;b.elements[id+'-error']={id:id+'-error',hidden:true,textContent:''};
  return input;
 };
 return {...b,field,get focused(){return focused;},get alerts(){return alerts;},get saves(){return saves;}};
}

test('campos financeiros obrigatórios apontam o erro sem abrir alerta, gravar ou perder rascunhos',()=>{
 for(const [handler,id,message] of [['addIncome','inc-desc','Informe a origem da receita.'],['addFixedExpense','fix-desc','Informe o nome da conta.'],['tryAddVariableExpense','var-desc','Informe a descrição do gasto.'],['logMoneyJournal','mj-event','Descreva o que aconteceu.']]) {
  const f=fixture(),input=f.field(id,'   ');f.ui.workDrafts={'finance:diario':{fields:[{id:'mj-thought',value:'Preservar'}]}};
  const before=plain(f.state),drafts=plain(f.ui.workDrafts);f.window[handler]();
  assert.equal(f.focused,id);assert.equal(input.getAttribute('aria-invalid'),'true');
  assert.equal(f.elements[id+'-error'].textContent,message);assert.equal(f.elements[id+'-error'].hidden,false);
  assert.equal(input.value,'   ');assert.equal(f.alerts,0);assert.equal(f.saves,0);
  assert.deepEqual(plain(f.state),before);assert.deepEqual(plain(f.ui.workDrafts),drafts);
 }
});

test('valores financeiros inválidos mantêm descrição e seleções, com foco no valor e sem efeitos no jogo',()=>{
 for(const value of ['',0,-1,'NaN','Infinity','1e20']) {
  const f=fixture();f.field('var-desc','Compra de teste');const amount=f.field('var-amount',String(value));
  f.field('var-cat','Educação');f.field('var-trigger','Planejado');const before=plain(f.state);
  f.window.tryAddVariableExpense();assert.equal(f.focused,'var-amount');assert.equal(amount.getAttribute('aria-invalid'),'true');
  assert.equal(f.elements['var-desc'].value,'Compra de teste');assert.equal(f.elements['var-cat'].value,'Educação');
  assert.equal(f.saves,0);assert.equal(f.alerts,0);assert.deepEqual(plain(f.state),before);
 }
});

test('corrigir um campo limpa só seu aviso e preserva associações acessíveis sem duplicação',()=>{
 const f=fixture(),input=f.field('var-amount','0','amount-help'),other=f.field('var-desc','');
 f.window.showWorkFieldError('var-desc','Informe a descrição.');
 f.window.showWorkFieldError('var-amount','<b>Valor inválido</b>');f.window.showWorkFieldError('var-amount','Valor inválido');
 assert.equal(input.getAttribute('aria-describedby'),'amount-help var-amount-error');
 input.value='12.34';f.window.clearWorkFieldError(input);
 assert.equal(input.getAttribute('aria-invalid'),null);assert.equal(f.elements['var-amount-error'].hidden,true);
 assert.equal(f.elements['var-amount-error'].textContent,'');assert.equal(other.getAttribute('aria-invalid'),'true');
 assert.equal(f.elements['var-desc-error'].hidden,false);assert.equal(f.saves,0);
});

test('após corrigir o valor, cadastra somente um gasto com os dados mantidos e sem bônus',()=>{
 const f=fixture();f.field('var-desc','Compra de teste');const amount=f.field('var-amount','0');
 f.field('var-cat','Educação');f.field('var-trigger','Necessidade real');const xp=f.state.xp,coins=f.state.coins;
 f.window.tryAddVariableExpense();assert.equal(f.state.financeData.variableExpenses.length,0);
 amount.value='12.34';f.window.clearWorkFieldError(amount);f.window.tryAddVariableExpense();
 assert.equal(f.state.financeData.variableExpenses.length,1);const [row]=f.state.financeData.variableExpenses;
 assert.equal(row.description,'Compra de teste');assert.equal(row.amount,12.34);assert.equal(row.category,'Educação');
 assert.equal(f.elements['var-desc'].value,'');assert.equal(amount.value,'');assert.equal(f.elements['var-cat'].value,'Educação');
 assert.equal(f.state.xp,xp);assert.equal(f.state.coins,coins);assert.equal(f.saves,1);assert.equal(f.alerts,0);
});
