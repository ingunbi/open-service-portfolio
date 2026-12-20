import test from 'node:test';
import assert from 'node:assert/strict';
import {samples} from './sample-docs.js';
import {search,extractAnswer} from './search.js';

const scenarios = [
  ['출장 신청은 언제까지 하나요?', '출장 및 비용 정산.pdf', 1, '3영업일'],
  ['비용 정산 영수증은 언제 제출하나요?', '출장 및 비용 정산.pdf', 2, '5영업일'],
  ['휴가 신청 절차는?', '휴가 및 근태 안내.pdf', 1, '팀장 승인'],
  ['보안 사고는 어디에 신고하나요?', '정보 보안 가이드.pdf', 1, '보안 담당팀'],
  ['VPN 비밀번호 초기화 방법은?', '정보 보안 가이드.pdf', 2, '본인 인증'],
];

for(const [question,name,page,phrase] of scenarios){
  test(question,()=>{
    const matches=search(question,samples);
    assert.equal(matches[0].name,name);
    assert.equal(matches[0].page,page);
    assert.ok(extractAnswer(matches).includes(phrase));
  });
}
test('검색 범위에서 관련 문서를 선택하지 않으면 근거 없음',()=>{
  assert.deepEqual(search('출장 신청은 언제까지 하나요?',samples.filter(doc=>doc.id==='security')),[]);
});
test('등록되지 않은 질문은 근거 없음',()=>{
  assert.deepEqual(search('점심 메뉴는 무엇인가요?',samples),[]);
  assert.match(extractAnswer([]),/근거를 찾기 어렵/);
});
