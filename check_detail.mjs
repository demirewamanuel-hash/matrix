import { topicSchema } from './lib/validation/schemas.ts';
import t1 from './data/topics/mathematics/mathematics-g11-u7-t1.json';
const result = topicSchema.safeParse(t1);
if (!result.success) {
  console.log(JSON.stringify(result.error.issues, null, 2));
} else {
  console.log('VALID');
}
