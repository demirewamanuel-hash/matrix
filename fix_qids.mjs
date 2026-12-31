import fs from 'fs';
import path from 'path';

const dir = 'data/topics/mathematics';
const files = fs.readdirSync(dir)
  .filter(f => f.startsWith('mathematics-g11-u7-t') && f.endsWith('.json'))
  .sort();

for (const file of files) {
  const p = path.join(dir, file);
  const d = JSON.parse(fs.readFileSync(p, 'utf8'));
  const topicId = d.id;
  let fixed = 0;

  for (const q of d.questions) {
    const oldQid = q.id;
    const newQid = `${topicId}-${oldQid}`;
    if (oldQid !== newQid) {
      q.id = newQid;
      fixed++;
    }
    for (const o of q.options) {
      const oldOid = o.id;
      const newOid = `${newQid}-${oldOid.replace(oldQid, '')}`;
      // simpler: prefix option id with topicId
      const newOid2 = `${topicId}-${oldOid}`;
      if (oldOid !== newOid2) {
        o.id = newOid2;
        fixed++;
      }
    }
    if (q.correctOptionId) {
      // map old correctOptionId (e.g. q1-o2) to new (topicId-q1-o2)
      // We need to find the matching option by its old id
      const oldCorrect = q.correctOptionId;
      const matchingOpt = d.questions.find(x => x.id === newQid)?.options.find(o => o.id === `${topicId}-${oldCorrect}`);
      if (matchingOpt) {
        q.correctOptionId = matchingOpt.id;
      }
    }
  }

  if (fixed > 0) {
    fs.writeFileSync(p, JSON.stringify(d, null, 2) + '\n');
    console.log(`FIXED ${file}: ${fixed} id changes`);
  } else {
    console.log(`OK ${file}`);
  }
}
