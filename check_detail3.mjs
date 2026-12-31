import { topicSchema } from './lib/validation/schemas.ts';
import t2 from './data/topics/mathematics/mathematics-g11-u7-t2.json';
const result = topicSchema.safeParse(t2);
if (!result.success) {
  for (const issue of result.error.issues) {
    console.log(issue.path.join(' > ') + ' => ' + issue.message);
  }
} else {
  console.log('VALID');
}
