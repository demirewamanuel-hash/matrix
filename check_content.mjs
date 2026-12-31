import { getContentIssues, getGradesForSubject, getUnitsForGrade, getTopicsForUnit, getTopic } from './lib/content/registry.ts';
console.log('=== CONTENT ISSUES ===');
const issues = getContentIssues();
console.log('Total issues:', issues.length);
issues.forEach(i => console.log(' -', i.source, '=>', i.message));
console.log('');
console.log('=== GRADE 11 MATH ===');
const grades = getGradesForSubject('mathematics');
grades.forEach(g => console.log('Grade:', g.id, g.title, 'units:', g.unitIds.join(',')));
const g11 = grades.find(g => g.gradeNumber === 11);
if (g11) {
  const units = getUnitsForGrade(g11.id);
  console.log('Units for g11:', units.map(u => u.id + ':' + u.title).join(' | '));
  const u7 = units.find(u => u.id === 'mathematics-g11-u7');
  if (u7) {
    const topics = getTopicsForUnit(u7.id);
    console.log('Topics in g11-u7:', topics.length);
    topics.forEach(t => console.log(' -', t.id, t.title));
  } else {
    console.log('UNIT g11-u7 NOT FOUND in units list');
  }
}
const t = getTopic('mathematics-g11-u7-t1');
console.log('getTopic g11-u7-t1:', t ? t.title : 'NOT FOUND');
