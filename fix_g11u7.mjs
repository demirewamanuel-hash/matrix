import fs from 'fs';
import path from 'path';

const dir = 'data/topics/mathematics';
const files = fs.readdirSync(dir)
  .filter(f => f.startsWith('mathematics-g11-u7-t') && f.endsWith('.json'))
  .sort();

let totalFixed = 0;

for (const file of files) {
  const p = path.join(dir, file);
  const d = JSON.parse(fs.readFileSync(p, 'utf8'));
  const topicId = d.id;
  let fixed = 0;

  // --- Fix questions: ensure "text" field ---
  for (const q of d.questions) {
    if ('question' in q && !('text' in q)) {
      q.text = q.question;
      delete q.question;
      fixed++;
    }
  }

  // --- Fix note blocks ---
  for (let i = 0; i < d.notes.sections.length; i++) {
    const s = d.notes.sections[i];
    if (!s.id) {
      s.id = `${topicId}-s${i + 1}`;
      fixed++;
    }
    switch (s.type) {
      case 'heading':
        if (!s.level) { s.level = 2; fixed++; }
        break;
      case 'definition':
        if (!s.title) { s.title = s.content.slice(0, 60); fixed++; }
        break;
      case 'example':
        if (!s.title) { s.title = s.content.slice(0, 60); fixed++; }
        break;
      case 'callout':
        if (!s.title) { s.title = 'Note'; fixed++; }
        if (!s.variant) { s.variant = 'info'; fixed++; }
        break;
      case 'list':
        if (!s.ordered) { s.ordered = false; fixed++; }
        if (!s.items) {
          s.items = s.content ? [String(s.content)] : ['Item'];
          delete s.content;
          fixed++;
        }
        break;
    }
  }

  if (fixed > 0) {
    fs.writeFileSync(p, JSON.stringify(d, null, 2) + '\n');
    console.log(`FIXED ${file}: ${fixed} changes`);
    totalFixed += fixed;
  } else {
    console.log(`OK ${file}`);
  }
}
console.log('\nTotal fixes:', totalFixed);
