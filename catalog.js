const projects = [
  ['rebalance-dashboard','리밸런싱 대시보드','투자·관리','가상 계좌 잔고와 목표 비중을 비교하고 주문 계획을 확인합니다.','https://ingunbi.github.io/rebalancing-tool/demo.html#home','브라우저 데모'],
  ['document-qa','사내 문서 검색 AI','웹·AI','문서 페이지 검색, 근거 표시, PDF 등록 및 선택적 AI 요약을 구현했습니다.','document-qa/index.html','브라우저 데모'],
  ['clinic-queue','예약·접수·대기 관리','웹·AI','가상 병원의 예약, 접수, 대기열 상태를 한 화면에서 관리합니다.','clinic-queue/index.html','브라우저 데모'],
  ['education-feedback','교육 평가·피드백','업무 자동화','평가 기준별 기록과 피드백 작성, 결과 출력 흐름을 시연합니다.','education-feedback/index.html','브라우저 데모'],
  ['web-repair-lab','웹 오류 수정 실습','개발·검증','재현 가능한 CSS와 JavaScript 오류의 수정 전후 사례를 비교합니다.','web-repair-lab/index.html','브라우저 데모'],
  ['quote-desk','견적서 PDF 작업대','업무 자동화','품목 입력과 금액 계산, 견적서 저장 및 인쇄·PDF 출력이 가능합니다.','quote-desk/index.html','브라우저 데모'],
  ['shop-settlement','쇼핑몰 정산 자동화','데이터·엑셀','주문 CSV/XLSX를 검토하고 순매출과 정산 차이를 계산합니다.','previews/shop-settlement.html','결과 예시'],
  ['inquiry-router','고객 문의 접수·분류','업무 자동화','가상의 문의를 분류하고 처리 목록과 알림 발송 준비 상태를 관리합니다.','inquiry-router/index.html','브라우저 데모'],
  ['browser-qa','브라우저 테스트 자동화','개발·검증','지원 업무 앱에서 입력 검증, 상태 필터, 저장·삭제 흐름을 실제 테스트합니다.','browser-qa/index.html','브라우저 데모'],
  ['inventory-workbook','입출고 재고관리 엑셀','데이터·엑셀','품목, 입출고 내역과 자동 계산 수식이 포함된 재고관리 워크북입니다.','previews/inventory-workbook.html','워크북 예시'],
  ['public-data-crawler','공개 데이터 수집','데이터·엑셀','허용된 데모 사이트를 페이지 단위로 읽고 CSV 결과를 만듭니다.','public-data-crawler/examples/report.html','수집 결과'],
  ['sheet-fix','엑셀 함수 오류 수정','데이터·엑셀','조회 함수 수정 전후와 데이터 정리의 실제 Excel 파일을 제공합니다.','sheet-fix/preview.html','수정 전후 예시'],
  ['landing-page','반응형 랜딩페이지','웹·AI','PC와 모바일에 맞춰 재배치되는 가상의 소규모 사업 소개 페이지입니다.','landing-page/index.html','브라우저 데모'],
  ['make-workflow','Make 업무 앱 자동화','업무 자동화','가상의 시작 조건과 실행 동작을 연결하고 결과를 확인합니다.','make-workflow/index.html','브라우저 데모'],
  ['python-small-tool','파이썬 소형 프로그램','개발·검증','원본 파일을 보존하는 작은 복사·이름 변환 도구의 실제 실행 예시입니다.','previews/python-small-tool.html','실행 결과'],
].map(([slug,title,category,description,href,cta])=>({slug,title,category,description,href,cta}));
const filters = document.getElementById('filters');
const cards = document.getElementById('cards');
const count = document.getElementById('count');
const input = document.getElementById('search');
const publicRepo = 'https://github.com/ingunbi/open-service-portfolio';
const onPages = location.hostname === 'ingunbi.github.io';
if (onPages) document.getElementById('source-link').href = publicRepo;
let chosen='전체';
const categories=['전체',...new Set(projects.map(p=>p.category))];
function makeLink(label,href){const node=document.createElement('a');node.textContent=label;node.href=href;return node;}
function render(){const keyword=input.value.trim().toLowerCase();const visible=projects.filter(p=>(chosen==='전체'||p.category===chosen)&&`${p.title} ${p.category} ${p.description} ${p.slug}`.toLowerCase().includes(keyword));
  for(const btn of filters.querySelectorAll('button')){const active=btn.textContent===chosen;btn.classList.toggle('active',active);btn.setAttribute('aria-pressed',String(active));}
  count.textContent=`${visible.length}개 프로젝트`;cards.replaceChildren();
  if(!visible.length){const empty=document.createElement('p');empty.className='empty-grid';empty.textContent='해당 검색 조건의 프로젝트가 없습니다.';cards.append(empty);return;}
  for(const p of visible){const card=document.createElement('article');card.className='card';const thumb=makeLink('',p.href);thumb.className='thumb';thumb.setAttribute('aria-label',`${p.title} ${p.cta}`);const img=document.createElement('img');img.src=`previews/${p.slug}.png`;img.alt=`${p.title} 실행 화면 예시`;img.loading='lazy';thumb.append(img);const body=document.createElement('div');body.className='card-body';const meta=document.createElement('span'),heading=document.createElement('h3'),desc=document.createElement('p'),links=document.createElement('div');meta.className='card-meta';meta.textContent=p.category;heading.textContent=p.title;desc.textContent=p.description;links.className='links';links.append(makeLink(p.cta,p.href),makeLink('소스·실행 안내',onPages ? `${publicRepo}/tree/main/${p.slug}` : `${p.slug}/README.md`));body.append(meta,heading,desc,links);card.append(thumb,body);cards.append(card);}
}
for(const category of categories){const button=document.createElement('button');button.type='button';button.textContent=category;button.addEventListener('click',()=>{chosen=category;render();});filters.append(button);}input.addEventListener('input',render);document.getElementById('total-count').textContent=String(projects.length);render();
