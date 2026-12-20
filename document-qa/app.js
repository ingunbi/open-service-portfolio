import {samples} from './sample-docs.js';
import {search,extractAnswer} from './search.js';
const $ = id => document.getElementById(id);
let docs = structuredClone(samples);
let selected = new Set(docs.map(doc=>doc.id));
let capabilities={pdf:false,model:false};
let busy=false;
const status = message => { $('feedback').textContent=message; };
function renderDocuments(){
  $('documents').replaceChildren();
  let total=0;
  for(const doc of docs){
    total+=doc.pages.length;
    const label=document.createElement('label'); label.className='doc';
    const box=document.createElement('input'); box.type='checkbox'; box.checked=selected.has(doc.id);
    box.addEventListener('change',()=>{if(box.checked)selected.add(doc.id); else selected.delete(doc.id);});
    const group=document.createElement('span'), name=document.createElement('strong'), pages=document.createElement('small');
    name.textContent=doc.name; pages.textContent=`${doc.pages.length}쪽 · ${doc.id.startsWith('upload-')?'가져온 문서':'예시 자료'}`;
    group.append(name,pages);label.append(box,group);$('documents').append(label);
  }
  $('page-count').textContent=`${docs.length}개 · ${total}쪽`;
}
function renderSources(matches){
  $('sources').replaceChildren();$('source-count').textContent=`${matches.length}건`;
  if(!matches.length){const p=document.createElement('p');p.className='muted';p.textContent='검색 근거가 없습니다.';$('sources').append(p);return;}
  for(const item of matches){const card=document.createElement('article'),name=document.createElement('strong'),page=document.createElement('small'),quote=document.createElement('p');card.className='source';name.textContent=item.name;page.textContent=`${item.page}쪽`;quote.textContent=item.excerpt;card.append(name,page,quote);$('sources').append(card);}
}
function bubble(type,label,message){
  $('history').querySelector('.empty')?.remove();const node=document.createElement('div'),caption=document.createElement('span');node.className=`bubble ${type}`;caption.className='bubble-label';caption.textContent=label;node.append(caption,document.createTextNode(message));$('history').append(node);$('history').scrollTop=$('history').scrollHeight;
}
async function post(path,body){const response=await fetch(`./api/${path}`,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)});let value;try{value=await response.json();}catch{throw Error('서버 응답을 읽을 수 없습니다.');}if(!response.ok)throw Error(value.error||'요청 처리에 실패했습니다.');return value;}
async function ask(question){
  if(busy)return;question=question.trim(); if(!question)return;
  busy=true;$('ask').disabled=true;$('question').value='';status('문서를 검색하고 있습니다.');bubble('user','질문',question);
  const evidence=search(question,docs.filter(doc=>selected.has(doc.id)));let answer=extractAnswer(evidence),label='근거 발췌';
  try{if(capabilities.model && $('use-model').checked && evidence.length){const result=await post('answer',{question,sources:evidence.map(({name,page,excerpt})=>({name,page,excerpt}))});answer=result.answer;label='AI 요약 · 근거 문서 확인';}}catch(error){status(`AI 요약 실패 · ${error.message} · 로컬 근거를 표시합니다.`);}
  bubble('answer',label,answer);renderSources(evidence);busy=false;$('ask').disabled=false;if($('feedback').textContent==='문서를 검색하고 있습니다.')status('검색 완료');
}
$('question-form').addEventListener('submit',event=>{event.preventDefault();ask($('question').value);});
document.querySelectorAll('.suggestions button').forEach(button=>button.addEventListener('click',()=>ask(button.textContent)));
$('reset').addEventListener('click',()=>{if(busy)return;docs=structuredClone(samples);selected=new Set(docs.map(doc=>doc.id));renderDocuments();renderSources([]);$('history').replaceChildren();status('예시 자료로 초기화했습니다.');});
$('pdfs').addEventListener('change',async event=>{
  const files=[...event.target.files];event.target.value='';if(!files.length||busy)return;
  if(docs.length+files.length>20){status('문서 전체를 20개 이내로 선택해 주세요.');return;}
  if(files.some(file=>file.size>5*1024*1024)){status('PDF 한 개의 최대 크기는 5MB입니다.');return;}
  busy=true;$('ask').disabled=true;$('pdfs').disabled=true;status('PDF 텍스트를 추출하고 있습니다.');
  try{const pending=[];for(const file of files){const encoded=await new Promise((resolve,reject)=>{const reader=new FileReader();reader.onload=()=>resolve(String(reader.result).split(',')[1]);reader.onerror=reject;reader.readAsDataURL(file);});const result=await post('extract',{name:file.name,data:encoded});pending.push({id:`upload-${crypto.randomUUID()}`,name:result.name,pages:result.pages});}
  const count=[...docs,...pending].reduce((sum,doc)=>sum+doc.pages.length,0);if(count>100)throw Error('전체 문서 페이지가 100쪽을 초과합니다.');docs.push(...pending);pending.forEach(doc=>selected.add(doc.id));renderDocuments();status(`${pending.length}개 문서를 가져왔습니다.`);}catch(error){status(error.message||'PDF 가져오기에 실패했습니다.');}finally{busy=false;$('ask').disabled=false;$('pdfs').disabled=!capabilities.pdf;}
});
renderDocuments();
try{const response=await fetch('./api/config');if(response.ok){capabilities=await response.json();$('pdfs').disabled=!capabilities.pdf;$('model-label').hidden=!capabilities.model;$('mode-status').textContent='로컬 서버 · 문서 검색';$('upload-help').textContent='텍스트 PDF 최대 20개, 총 100쪽 (기본 문서 포함).'}}catch{/* Static demo supports bundled documents without server. */}
