// Current mastery is evidence from spaced retrieval, never an exam pass estimate.
export const day = 86400000;
export function interval(streak, confidence) {
  if (!streak) return 0;
  const base = [0, 1, 3, 7, 14, 30][Math.min(5, streak)];
  return confidence === 'low' ? Math.max(.25, base / 2) : base;
}

export function graph(model, now = Date.now()) {
  const nodes = new Map();
  const byQuestion = new Map();
  for (const q of model.items) {
    const terms = model.days[q.day-1].terms;
    const [term, meaning] = terms.find(t => t.includes(q.answer));
    const id = q.day + '.' + terms.findIndex(t => t[0] === term);
    if (!nodes.has(id)) nodes.set(id, {
      id, term, meaning, day:q.day, domain:q.domain, keys:[], related:new Set(), history:[],
    });
    const node = nodes.get(id);
    node.keys.push(q.id);
    byQuestion.set(q.id,node);
  }
  for (const q of model.items) {
    const node = byQuestion.get(q.id);
    for (const term of Object.keys(q.choices)) {
      if (term!==q.answer) node.related.add(term);
    }
  }
  for (const event of model.answers) byQuestion.get(event.key).history.push(event);
  for (const node of nodes.values()) {
    const last = node.history.at(-1);
    const hit = e => model.bank[e.key].answer === e.value;
    const wins = node.history.filter(hit);
    const delayed = wins.length>1 && wins.at(-1).at-wins[0].at >= day;
    const bad = node.history.filter(e => !hit(e));
    node.misses = bad.length;
    node.confused = bad.filter(e => model.ratings[e.id]?.confidence==='high').length;
    node.last = last?.at;
    node.lapsed = !!last && now-last.at > (delayed ? 30 : 7)*day;
    node.rank = !last ? 'Unseen' : !hit(last) ? 'Revisit' : node.lapsed ? 'Refresh' :
      delayed && new Set(wins.map(e=>e.key)).size>1 && model.ratings[last.id]?.confidence!=='low'
        ? 'Mastered' : 'Building';
    node.priority = ({Revisit:8,Refresh:6,Building:3,Unseen:1,Mastered:0})[node.rank] +
      (node.rank==='Revisit' ? Math.min(5,node.confused*2 + bad.length) : 0);
    node.prerequisites = node.keys.filter(k=>model.bank[k].kind==='Recall');
  }
  return [...nodes.values()].sort((a,b)=>b.priority-a.priority);
}

export function recommend(nodes, count=5) {
  return nodes.slice(0,count).map(n => {
    const choices = n.history.length && n.rank!=='Revisit' ? n.keys : n.prerequisites;
    return choices.find(k=>!n.history.some(e=>e.key===k)) || choices[0];
  });
}
