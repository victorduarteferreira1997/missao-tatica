import {installReadingActivities} from './reading_activity.v2.js?v=1.9.83';
import {LIBRARY_FORMATS,LIBRARY_INTENTS,libraryData,bookSummary,bookEditSignature,saveLibraryBook,selectLibraryBooks,archiveLibraryBook,removeLibraryHistory,deleteLibraryBook} from '../library.v2.js?v=1.9.118';
export function installLibrary(window,{document,getState,getUiState,render,setTimer=setTimeout,cancelTimer=clearTimeout}){
 const e=value=>window.escapeHtml(String(value??'')),arg=value=>e(JSON.stringify(String(value))),button='min-h-11 rounded-lg border border-slate-700 px-3 py-2 text-sm font-medium text-slate-200 hover:bg-slate-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-indigo-400',field='mt-1 w-full min-w-0 min-h-11 rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-indigo-400';
 const ui=()=>getUiState().library;
 const session=editor=>editor&&ui()===editor&&getState()===editor.state;
 const clearSearch=editor=>{if(editor?.searchTimer!=null){cancelTimer(editor.searchTimer);editor.searchTimer=null;}};
 const viewKey=dialog=>dialog.dataset.libraryView||dialog.dataset.workTab;
 const captureView=()=>{
  const editor=ui(),dialog=document.getElementById('library-module-dialog');if(!session(editor)||!dialog)return;
  editor.views||={};const scroll=dialog.querySelector('#library-scroll');
  editor.views[viewKey(dialog)]={top:scroll?.scrollTop||0,details:[...dialog.querySelectorAll('details[data-view-key]')].map(el=>({key:el.getAttribute('data-view-key'),open:el.open}))};
 };
 window.restoreLibraryView=()=>{
  const editor=ui(),dialog=document.getElementById('library-module-dialog');if(!session(editor)||!dialog)return;
  const saved=editor.views?.[viewKey(dialog)];if(!saved)return;
  for(const detail of dialog.querySelectorAll('details[data-view-key]')){const row=saved.details.find(r=>r.key===detail.getAttribute('data-view-key'));if(row)detail.open=row.open;}
  const scroll=dialog.querySelector('#library-scroll');if(scroll)scroll.scrollTop=saved.top;
 };
 const values=(items,selected)=>Object.entries(items).map(([id,label])=>`<option value="${id}" ${id===selected?'selected':''}>${e(label)}</option>`).join('');
 const edition=()=>({format:'physical',edition:'',isbn:'',location:'',pageCount:'',url:'',owned:true});
 const readDraft=()=>{
  const form=ui()?.form,root=document.getElementById('library-book-form');if(!form||!root||ui().busy)return;
  for(const key of ['title','authors','category','notes','intent','targetMonth','historyToAdd']){const input=root.querySelector('#lib-'+key);if(input)form.draft[key]=input.value;}
  form.draft.editions.forEach((row,index)=>{for(const key of ['format','edition','isbn','location','pageCount','url','owned']){const input=root.querySelector('#lib-edition-'+index+'-'+key);if(input)row[key]=key==='owned'?input.checked:input.value;}});
 };
 window.captureLibraryDraft=()=>{
  if(ui()&&!session(ui())){getUiState().library=null;return;}clearSearch(ui());readDraft();captureView();
  const dialog=document.getElementById('library-module-dialog'),active=document.activeElement;
  if(ui()&&dialog&&active?.id&&dialog.contains(active))ui().view={tab:dialog.dataset.workTab,focusId:active.id,start:active.selectionStart,end:active.selectionEnd};
 };
 window.openLibrary=function(){
  const remembered=getUiState().libraryContext,context=remembered?.state===getState()?remembered:null;
  getUiState().library={state:getState(),query:context?.query||'',status:context?.status||'active',intent:context?.intent||'all',tab:context?.tab||window.libraryDefaultTab?.()||'shelf',views:context?.views||{},form:null,busy:false,searchTimer:null,composing:false};render();
 };
 window.closeLibrary=function(){
  const editor=ui();if(!editor||editor.busy)return;
  readDraft();
  const close=()=>{if(session(editor)){captureView();clearSearch(editor);getUiState().libraryContext={state:editor.state,query:editor.query,status:editor.status,intent:editor.intent,tab:editor.tab,views:Object.fromEntries(Object.entries(editor.views||{}).filter(([key])=>!key.startsWith('book:')))};getUiState().library=null;render();}};
  if(editor.form&&JSON.stringify(editor.form.draft)!==editor.form.original)window.showConfirmModal('Descartar as alterações não salvas neste cadastro?',close);else close();
 };
 window.setLibraryFilter=function(key,value){
  const editor=ui();if(!session(editor)||editor.busy||editor.form||!['query','status','intent'].includes(key))return;
  clearSearch(editor);editor[key]=value;
  if(key!=='query'){render();return;}
  if(editor.composing)return;
  editor.searchTimer=setTimer(()=>{editor.searchTimer=null;if(session(editor)&&!editor.busy&&!editor.form&&(editor.tab||'shelf')==='shelf')render();},180);
 };
 window.setLibrarySearchComposing=(composing,value)=>{if(!session(ui())||ui().busy)return;clearSearch(ui());ui().composing=composing;if(!composing)window.setLibraryFilter('query',value);};
 window.editLibraryBook=function(id=null){
  const editor=ui();if(!session(editor)||editor.busy)return;
  try{
   const data=libraryData(getState()),book=id?data.books.find(b=>String(b.id)===String(id)):null;if(id&&!book)throw Error('Livro não encontrado.');
   const draft=book?{title:book.title,authors:book.authors,category:book.category,notes:book.notes,intent:book.intent,targetMonth:book.targetMonth,historyToAdd:0,editions:data.editions.filter(row=>String(row.bookId)===String(book.id)).map(row=>({...row}))}:{title:'',authors:'',category:'',notes:'',intent:'none',targetMonth:'',historyToAdd:0,editions:[edition()]};
   for(const key of ['title','authors','category','notes','targetMonth'])draft[key]=String(draft[key]??'');
   draft.intent=draft.intent||'none';draft.historyToAdd='0';
   draft.editions=draft.editions.map(row=>({...row,owned:row.owned!==false,...Object.fromEntries(['edition','isbn','location','pageCount','url'].map(key=>[key,String(row[key]??'')]))}));
   delete editor.views?.['book:'+String(book?.id||'new')];editor.form={id:book?.id||null,draft,original:JSON.stringify(draft),signature:book?bookEditSignature(getState(),id):null};render();
  }catch(error){window.showAlertModal(error.message);}
 };
 window.cancelLibraryBook=function(){
  const editor=ui();if(!session(editor)||editor.busy)return;readDraft();
  const close=()=>{if(session(editor)){editor.form=null;render();}};
  if(editor.form&&JSON.stringify(editor.form.draft)!==editor.form.original)window.showConfirmModal('Descartar as alterações não salvas neste cadastro?',close);else close();
 };
 window.addLibraryEdition=function(){if(!session(ui())||!ui().form||ui().busy)return;readDraft();if(ui().form.draft.editions.length>=20){window.showAlertModal('Limite de 20 formatos/edições por livro.');return;}ui().form.draft.editions.push(edition());render();document.getElementById('lib-edition-'+(ui().form.draft.editions.length-1)+'-format')?.focus();};
 window.removeLibraryDraftEdition=function(index){if(!session(ui())||!ui().form||ui().busy)return;readDraft();const rows=ui().form.draft.editions;if(rows[index]&&!rows[index].id&&rows.length>1){rows.splice(index,1);render();}};
 const persist=async(editor,message)=>{
  editor.busy=true;render();let saved=false;
  try{saved=await window.saveStateNow(true,'library-catalog');}catch{}
  if(!session(editor))return;editor.busy=false;render();
  const toasts=document.getElementById('toast-container');toasts?.querySelectorAll('[data-library-toast]').forEach(toast=>toast.remove());
  window.showToast(saved?message:'Biblioteca aguardando sincronização',saved?'Catálogo salvo.':'Alterações locais ainda não confirmadas na nuvem. Confira o status de salvamento.','book-open',saved?'text-cyan-300':'text-amber-300');
  toasts?.lastElementChild?.setAttribute('data-library-toast','');
 };
 window.saveLibraryBookForm=async function(){
  const editor=ui();if(!session(editor)||!editor.form||editor.busy)return;readDraft();
  try{saveLibraryBook(getState(),editor.form.draft,{bookId:editor.form.id,expectedSignature:editor.form.signature});editor.form=null;await persist(editor,'Livro salvo');}
  catch(error){
   if(error.field){
    const fieldId='lib-'+error.field.replace(/^editions\./,'edition.').replaceAll('.','-');
    window.showWorkFieldError(fieldId,error.message);
   }else window.showAlertModal(error.message);
  }
 };
 window.archiveLibraryBook=async function(id,archived){
  const editor=ui();if(!session(editor)||editor.busy)return;
  try{archiveLibraryBook(getState(),id,archived);await persist(editor,archived?'Livro arquivado':'Livro restaurado');}catch(error){window.showAlertModal(error.message);}
 };
 window.deleteLibraryBook=function(id){
  const editor=ui();if(!session(editor)||editor.busy)return;
  window.showConfirmModal('Excluir definitivamente este livro e seus formatos/edições? Livros com histórico ou planejamento precisam ser arquivados para preservar os registros.',async()=>{
   if(!session(editor)||editor.busy)return;try{deleteLibraryBook(getState(),id);await persist(editor,'Livro excluído');}catch(error){window.showAlertModal(error.message);}
  });
 };
 window.removeLibraryHistory=function(id){
  const editor=ui();if(!session(editor)||editor.busy)return;
  window.showConfirmModal('Remover este registro de leitura anterior? O livro e os demais registros serão preservados.',async()=>{
   if(!session(editor)||editor.busy)return;try{removeLibraryHistory(getState(),id);await persist(editor,'Registro corrigido');}catch(error){window.showAlertModal(error.message);}
  });
 };
 const bookInput=(id,label,value,attrs='')=>`<div class="min-w-0"><label for="${id}" class="block text-sm text-slate-300">${label}</label><input id="${id}" ${attrs} value="${e(value)}" aria-describedby="${id}-error" oninput="window.clearWorkFieldError(this)" class="${field}">${window.renderWorkFieldError(id)}</div>`;
 const renderEdition=(row,index)=>`<fieldset class="rounded-xl border border-slate-700 p-3 space-y-3"><legend class="px-1 text-sm font-medium text-slate-200">Formato/edição ${index+1}</legend><div class="grid gap-3 sm:grid-cols-2"><label class="text-sm text-slate-300">Formato<select id="lib-edition-${index}-format" class="${field}">${values(LIBRARY_FORMATS,row.format)}</select></label><label class="text-sm text-slate-300">Edição ou identificação<input id="lib-edition-${index}-edition" maxlength="200" value="${e(row.edition)}" placeholder="Ex.: edição de bolso, tradução…" class="${field}"></label>${bookInput('lib-edition-'+index+'-pageCount','Total de páginas (opcional)',row.pageCount,'type="number" min="1" max="100000"')}<label class="text-sm text-slate-300">ISBN (opcional)<input id="lib-edition-${index}-isbn" maxlength="40" value="${e(row.isbn)}" class="${field}"></label></div><label class="flex min-h-11 items-center gap-2 text-sm text-slate-300"><input id="lib-edition-${index}-owned" type="checkbox" ${row.owned!==false?'checked':''} class="h-4 w-4">Tenho este formato/edição</label><details data-view-key="library-edition-extra-${index}"><summary class="min-h-11 cursor-pointer py-2 text-sm text-slate-400">Localização e link</summary><div class="space-y-3 pt-1"><label class="block text-sm text-slate-300">Onde está?<input id="lib-edition-${index}-location" maxlength="200" value="${e(row.location)}" placeholder="Estante, Kindle, pasta…" class="${field}"></label>${bookInput('lib-edition-'+index+'-url','Link do arquivo ou página (opcional)',row.url,'type="url" maxlength="2000" placeholder="https://…"')}</div></details>${!row.id&&index>0?`<button type="button" onclick="window.removeLibraryDraftEdition(${index})" class="${button}">Remover este formato</button>`:''}</fieldset>`;
 const renderForm=(editor,data)=>{
  const form=editor.form,d=form.draft,count=form.id?bookSummary(data,{id:form.id}).count:0;
  return `<form id="library-book-form" novalidate onsubmit="event.preventDefault();window.saveLibraryBookForm()" class="space-y-4"><fieldset ${editor.busy?'disabled':''} class="space-y-4"><div class="flex items-center justify-between gap-3"><h3 class="font-semibold text-slate-100">${form.id?'Editar livro':'Cadastrar livro'}</h3></div>${bookInput('lib-title','Título *',d.title,'required maxlength="300" autocomplete="off"')}<div class="grid gap-3 sm:grid-cols-2"><label class="text-sm text-slate-300">Autor(es)<input id="lib-authors" maxlength="500" value="${e(d.authors)}" class="${field}"></label><label class="text-sm text-slate-300">Categoria<input id="lib-category" maxlength="120" value="${e(d.category)}" placeholder="Literatura, História, Filosofia…" class="${field}"></label></div><details data-view-key="library-intention"><summary class="min-h-11 cursor-pointer py-2 text-sm font-medium text-slate-300">Intenção e período (opcional)</summary><div class="grid gap-3 pt-2 sm:grid-cols-2"><label class="text-sm text-slate-300">Próximo passo<select id="lib-intent" class="${field}">${values(LIBRARY_INTENTS,d.intent)}</select></label><label class="text-sm text-slate-300">Período desejado<input id="lib-targetMonth" type="month" value="${e(d.targetMonth)}" class="${field}"></label></div><p class="mt-2 text-xs text-slate-400">Esta intenção não cria sessões nem missões na agenda.</p></details><div class="space-y-3">${d.editions.map(renderEdition).join('')}<button type="button" onclick="window.addLibraryEdition()" class="${button}">Adicionar formato/edição</button></div><details data-view-key="library-past-readings"><summary class="min-h-11 cursor-pointer py-2 text-sm font-medium text-slate-300">Já li este livro${count?` · ${count} registro(s)`:''}</summary><div class="mt-2">${bookInput('lib-historyToAdd',form.id?'Leituras anteriores a acrescentar':'Quantas vezes já leu?',d.historyToAdd,'type="number" min="0" max="100"')}</div><p class="mt-2 text-xs text-slate-400">Deixe 0 se não quiser informar. Nenhuma data de leitura será presumida. Na edição, este número acrescenta registros ao histórico existente.</p></details><details data-view-key="library-notes"><summary class="min-h-11 cursor-pointer py-2 text-sm text-slate-300">Observações</summary><textarea id="lib-notes" maxlength="4000" rows="3" class="${field}">${e(d.notes)}</textarea></details></fieldset></form>`;
 };
 const renderBook=(book,data)=>{
  const meta=bookSummary(data,book),history=data.readings.filter(r=>String(r.bookId)===String(book.id));
  return `<article data-library-book="${e(book.id)}" class="rounded-xl border border-slate-700 bg-slate-950/45 p-4"><div class="flex items-start gap-3"><div aria-hidden="true" class="flex h-12 w-10 shrink-0 items-center justify-center rounded-lg border border-indigo-900/60 bg-indigo-950/30 text-indigo-300"><i data-lucide="book-open" class="h-5 w-5"></i></div><div class="min-w-0 flex-1"><h3 class="break-words font-semibold text-slate-100">${e(book.title)}</h3><p class="mt-1 break-words text-sm text-slate-400">${e(book.authors||'Autor não informado')}</p><div class="mt-2 flex flex-wrap gap-2 text-xs"><span class="rounded bg-slate-800 px-2 py-1 text-slate-300">${e(meta.status)}</span>${book.category?`<span class="rounded bg-slate-800 px-2 py-1 text-slate-300">${e(book.category)}</span>`:''}${book.intent&&book.intent!=='none'?`<span class="rounded bg-indigo-950 px-2 py-1 text-indigo-200">${e(LIBRARY_INTENTS[book.intent])}</span>`:''}${book.targetMonth?`<span class="rounded bg-slate-800 px-2 py-1 text-slate-300">Período: ${e(book.targetMonth.split('-').reverse().join('/'))}</span>`:''}</div><p class="mt-2 text-xs text-slate-400">${e([...new Set(meta.editions.map(row=>LIBRARY_FORMATS[row.format]||row.format))].join(' · '))}</p></div></div><div class="mt-3 flex flex-wrap gap-2"><button type="button" onclick="window.editLibraryBook(${arg(book.id)})" class="${button}">Editar livro</button>${window.renderLibraryBookReadingActions?.(book,data)||''}</div><details data-view-key="library-book-${e(book.id)}" class="mt-2"><summary class="min-h-11 cursor-pointer py-2 text-sm text-slate-400">Detalhes, formatos e histórico</summary><div class="space-y-3 border-t border-slate-800 pt-3">${meta.editions.map(row=>`<div class="text-sm text-slate-300"><p>${e(LIBRARY_FORMATS[row.format]||row.format)}${row.edition?' · '+e(row.edition):''} · ${row.owned?'Tenho':'Não informado como próprio'}</p><p class="mt-1 text-xs text-slate-400">${e([row.pageCount?row.pageCount+' páginas':'',row.isbn?'ISBN '+row.isbn:'',row.location].filter(Boolean).join(' · '))}</p>${row.url?`<a href="${e(libraryUrlForDisplay(row.url))}" target="_blank" rel="noopener noreferrer" class="mt-1 inline-flex min-h-11 items-center text-sm text-indigo-300 underline">Abrir link deste formato</a>`:''}</div>`).join('')}${history.length?`<div class="border-t border-slate-800 pt-3"><p class="text-sm font-medium text-slate-200">Histórico informado</p>${history.slice(-20).reverse().map(row=>`<div class="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-400"><span>${row.kind==='revisit'?'Revisão de trechos':row.status==='completed'?'Leitura concluída':'Leitura registrada'} · ${e(row.completedOn||'Data não informada')}</span>${row.source==='manual-history'?`<button type="button" onclick="window.removeLibraryHistory(${arg(row.id)})" class="${button}">Remover registro</button>`:''}</div>`).join('')}${history.length>20?'<p class="mt-2 text-xs text-slate-400">Exibindo os 20 registros mais recentes; os anteriores continuam no backup.</p>':''}</div>`:'<p class="text-xs text-slate-400">Nenhuma leitura foi informada. Ter o livro não significa que ele já foi lido.</p>'}${window.renderLibraryReadingHistory?.(book.id)||''}${book.notes?`<p class="whitespace-pre-wrap break-words text-sm text-slate-400">${e(book.notes)}</p>`:''}<button type="button" onclick="window.archiveLibraryBook(${arg(book.id)},${!book.archived})" class="${button}">${book.archived?'Restaurar':'Arquivar'}</button><button type="button" onclick="window.deleteLibraryBook(${arg(book.id)})" class="${button} text-red-300">Excluir definitivamente</button></div></details></article>`;
 };
 // Imported URLs also pass a scheme check at display time; old backups are untrusted.
 const libraryUrlForDisplay=value=>{try{const url=new URL(value);return ['http:','https:'].includes(url.protocol)&&!url.username&&!url.password?url.href:'#';}catch{return '#';}};
 window.renderLibrary=function(){
  const editor=ui();if(!session(editor))return '';let body;
  try{
   const data=libraryData(getState()),rows=selectLibraryBooks(getState(),editor),archived=data.books.filter(b=>b.archived).length;
   body=editor.form?renderForm(editor,data):editor.tab&&editor.tab!=='shelf'?window.renderLibraryActivityTab(editor.tab):`<div class="space-y-4"><div class="flex flex-wrap items-center justify-between gap-3"><p ${data.books.length ? '' : 'hidden'} class="text-sm text-slate-400">${data.books.length-archived} ${data.books.length-archived===1?'livro':'livros'} na estante${archived?' · '+archived+' '+(archived===1?'arquivado':'arquivados'):''}</p><button id="library-new-book" type="button" onclick="window.editLibraryBook()" class="min-h-11 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">Cadastrar livro</button></div><div ${data.books.length ? '' : 'hidden'}><label class="block text-sm text-slate-300">Buscar na estante<input id="library-search" type="search" maxlength="500" oncompositionstart="window.setLibrarySearchComposing(true)" oncompositionend="window.setLibrarySearchComposing(false,this.value)" value="${e(editor.query)}" oninput="window.setLibraryFilter('query',this.value)" placeholder="Título, autor, categoria, edição ou ISBN" class="${field}"></label><div class="grid gap-3 sm:grid-cols-2"><label class="text-sm text-slate-300">Exibir<select id="library-status-filter" onchange="window.setLibraryFilter('status',this.value)" class="${field}">${values({active:'Na estante',read:'Com leitura concluída',unrecorded:'Sem leitura registrada',archived:'Arquivados'},editor.status)}</select></label><label class="text-sm text-slate-300">Próximo passo<select id="library-intent-filter" onchange="window.setLibraryFilter('intent',this.value)" class="${field}">${values({all:'Todas as intenções',...LIBRARY_INTENTS},editor.intent)}</select></label></div><p class="sr-only" role="status">${rows.length} ${rows.length===1?'livro encontrado':'livros encontrados'}</p></div>${rows.length?`<div class="grid gap-3">${rows.slice(0,100).map(book=>renderBook(book,data)).join('')}</div>${rows.length>100?'<p class="text-sm text-slate-400">Mostrando os primeiros 100 resultados. Refine a busca para localizar os demais.</p>':''}`:`<div class="rounded-xl border border-dashed border-slate-700 p-6 text-center"><h3 class="font-medium text-slate-200">${data.books.length?'Nenhum livro neste filtro':'Sua estante começa aqui'}</h3><p class="mt-2 text-sm text-slate-400">${data.books.length?'Ajuste a busca ou os filtros.':'Cadastre um livro. Você pode completar os detalhes depois.'}</p></div>`}</div>`;
  }catch(error){body=`<p role="alert" class="text-sm text-amber-200">${e(error.message)}</p>`;}
  return `<div class="library-workspace fixed inset-0 z-[70] flex items-center justify-center bg-black/80 p-3 sm:p-4 backdrop-blur-sm font-sans"><section id="library-module-dialog" data-work-tab="${editor.form?'book-form':editor.tab||'shelf'}" data-library-view="${editor.form?'book:'+e(editor.form.id||'new'):editor.tab||'shelf'}" aria-busy="${editor.busy}" role="dialog" aria-modal="true" aria-labelledby="library-heading" class="modal-enter flex max-h-[92dvh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl border border-slate-700 bg-slate-900 shadow-2xl"><header class="shrink-0 border-b border-slate-800 px-4 py-4 sm:px-5"><div class="flex items-start justify-between gap-3"><div><h2 id="library-heading" class="text-xl font-semibold text-slate-100">Biblioteca</h2><p class="mt-1 text-sm text-slate-400">Seu catálogo, formatos e histórico de leitura.</p></div><button id="library-close" type="button" ${editor.busy?'disabled':''} onclick="window.closeLibrary()" aria-label="Fechar Biblioteca" class="${button}"><i data-lucide="x" aria-hidden="true" class="h-4 w-4"></i></button></div>${editor.form?'':`<fieldset ${editor.busy?'disabled':''} class="library-header-controls">${window.renderLibraryReadingNav?.(editor.tab||'shelf')||''}${window.renderLibraryImportButton?.()||''}</fieldset>`}</header><div id="library-scroll" class="min-h-0 overflow-y-auto overscroll-contain px-4 py-4 sm:px-5"><fieldset ${editor.busy?'disabled':''} class="library-body-controls min-w-0">${body}</fieldset></div>${editor.form?`<footer class="flex shrink-0 flex-wrap justify-end gap-2 border-t border-slate-700 bg-slate-900 px-4 py-3 sm:px-5"><button type="button" onclick="window.cancelLibraryBook()" ${editor.busy?'disabled':''} class="${button}">Cancelar</button><button id="library-save-book" type="submit" form="library-book-form" ${editor.busy?'disabled':''} class="min-h-11 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500">${editor.busy?'Salvando…':'Salvar livro'}</button></footer>`:''}${editor.busy?'<p role="status" class="border-t border-slate-800 px-5 py-3 text-sm text-cyan-300">Salvando catálogo…</p>':''}</section></div>`;
 };
 window.bindLibrary=function(root){
  const editor=ui();if(!session(editor))return;
  const blocked=getUiState().confirm.show||getUiState().alert.show||Boolean(getUiState().readingAction)||Boolean(getUiState().libraryImportOpen);
  const dialog=root.querySelector('#library-module-dialog'),saved=editor.view,previous=saved&&saved.tab===dialog?.dataset.workTab?document.getElementById(saved.focusId):null;
  const restore=previous&&dialog.contains(previous)&&!previous.disabled&&previous.getClientRects().length;
  window.bindFormDialog(root,{id:'library-module-dialog',initialFocus:restore?saved.focusId:editor.form?'lib-title':'library-close',close:editor.form?window.cancelLibraryBook:window.closeLibrary,blocked});
  if(!blocked&&restore&&saved.start!=null)try{previous.setSelectionRange(saved.start,saved.end);}catch{}
 };
 installReadingActivities(window,{document,getState,getUiState,render});
}
