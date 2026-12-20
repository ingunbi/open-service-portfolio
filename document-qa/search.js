const stop = new Set(['언제','까지','하나요','어떻게','무엇','있나요','인가요','방법','절차','해주세요','되나요','있어요','주세요','해야','어디','하는','할까요','하는지','좀','알려','줘','은','는','이','가','을','를']);

function tokenize(text) {
  const words = text.normalize('NFKC').toLowerCase().match(/[\p{L}\p{N}]+/gu) || [];
  return words.map(word => {
    if (stop.has(word) || word.length <= 2) return word;
    const stem = word.replace(/(으로부터|에서는|까지는|하나요|합니다|해주세요|해야|에게|부터|에서|으로|까지|이나|와는|이며|은|는|이|가|을|를|에|의|와|과)$/u, '');
    return stem.length >= 2 ? stem : word;
  }).filter(word => word.length > 1 && !stop.has(word));
}

export function search(question, documents) {
  const query = [...new Set(tokenize(question))];
  if (!query.length) return [];
  const candidates = [];
  for (const doc of documents) {
    doc.pages.forEach((text, index) => {
      const words = new Set(tokenize(text));
      const matches = query.filter(term => words.has(term) || words.has(term + '서'));
      if (!matches.length) return;
      // Require multiple matching terms when possible to avoid irrelevant answers.
      const required = Math.min(query.length, 2);
      if (matches.length < required) return;
      const sentences = text.split(/\n+|(?<=[.!?])\s+/u).filter(value => value.trim());
      const passages = sentences.filter(sentence => sentence.length >= 15);
      const ranked = (passages.length ? passages : sentences).map(sentence => {
        const terms = new Set(tokenize(sentence));
        return {sentence,score:matches.filter(term => terms.has(term) || terms.has(term+'서')).length};
      }).sort((a,b)=>b.score-a.score);
      const excerpt = ranked.filter(item=>item.score>0).slice(0,2).map(item=>item.sentence).join('\n').slice(0,1200);
      if(excerpt) candidates.push({name:doc.name,page:index+1,excerpt,score:matches.length/query.length,matchCount:matches.length});
    });
  }
  return candidates.sort((a,b)=>b.matchCount-a.matchCount || b.score-a.score).slice(0,3);
}

export function extractAnswer(sources) {
  if (!sources.length) return '선택한 문서에서 답변을 뒷받침할 근거를 찾기 어렵습니다. 질문을 구체적으로 바꾸거나 관련 문서를 추가해 주세요.';
  const first=sources[0];
  return `${first.excerpt}\n[${first.name} · ${first.page}쪽]`;
}
