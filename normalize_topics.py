import json
import os
import glob

files = sorted(glob.glob("data/topics/chemistry/chemistry-g12-u3-t*.json"))

for filepath in files:
    basename = os.path.basename(filepath)
    if basename == "chemistry-g12-u3-t1.json":
        continue
    
    with open(filepath, 'r', encoding='utf-8') as f:
        data = json.load(f)
    
    print(f"Processing {basename}...")
    print(f"  Has top-level questions: {'questions' in data}")
    if 'content' in data:
        print(f"  content has questions: {'questions' in data.get('content', {})}")
    print(f"  notes sections count: {len(data.get('notes', {}).get('sections', []))}")
    
    if 'content' in data and 'questions' in data['content']:
        data['questions'] = data['content'].pop('questions')
        if not data['content']:
            del data['content']
    
    with open(filepath, 'w', encoding='utf-8') as f:
        json.dump(data, f, indent=2, ensure_ascii=False)
        f.write('\n')
    
    print(f"  -> Normalized")

print("Done normalizing all unit 3 topics (t2-t18)")