# JSON Content Data Guide

This document describes how to create and structure content in JSON data files for the Matrix study application. The app loads all educational content (subjects, topics, notes, questions, and exams) from JSON files located in the `data/` directory.

## 1. Overview

Content is split into three kinds of JSON files:

| File Type | Location | Purpose |
|-----------|----------|---------|
| **Catalog** | `data/catalog.json` | Defines subjects, grades, and units (the content hierarchy) |
| **Topic** | `data/topics/<subject>/<topic-id>.json` | Defines a single topic's notes, learning objectives, and practice questions |
| **Exam** | `data/exams/<exam-id>.json` | Defines a full examination paper with instructions, settings, and questions |

All JSON files are validated at build time using Zod schemas (`lib/validation/schemas.ts`). Invalid files will cause content registration errors.

## 2. ID Naming Convention

Every content item needs a unique `id` string. IDs must follow this rule:

- Lowercase letters (`a-z`), numbers (`0-9`), and hyphens (`-`) only
- Must start with a letter or number
- Regex: `^[a-z0-9][a-z0-9-]*$`

### Recommended ID patterns

| Content | ID Pattern | Example |
|---------|-----------|---------|
| Subject | `<subject-name>` | `mathematics`, `biology` |
| Grade | `<subject>-g<grade>` | `mathematics-g12`, `biology-g12` |
| Unit | `<subject>-g<grade>-u<unit>` | `mathematics-g12-u1` |
| Topic | `<subject>-g<grade>-u<unit>-t<topic>` | `mathematics-g12-u1-t1` |
| Question | `<topic-id>-q<question-number>` | `mathematics-g12-u1-t1-q1` |
| Option | `<question-id>-a` … `<question-id>-d` | `mathematics-g12-u1-t1-q1-a` |
| Exam | `<subject>-<descriptor>-exam` | `mathematics-sample-exam` |

**Important:** Question IDs must be globally unique across all topics and exams. The content registry checks for duplicates and will report an error if two files reuse the same question ID.

## 3. Catalog JSON (`data/catalog.json`)

The catalog defines the top-level content hierarchy. It has three arrays: `subjects`, `grades`, and `units`.

### Root structure

```json
{
  "subjects": [ ... ],
  "grades": [ ... ],
  "units": [ ... ]
}
```

### 3.1 Subject object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique subject ID (contentId pattern) |
| `name` | string | Yes | Display name of the subject |
| `slug` | string | Yes | URL-friendly slug (same pattern as `id`) |
| `description` | string | Yes | Short description of the subject |
| `grades` | array of numbers | Yes | Grade numbers offered (9, 10, 11, or 12) |

**Example:**
```json
{
  "id": "biology",
  "name": "Biology",
  "slug": "biology",
  "description": "Cells, human body systems, and heredity.",
  "grades": [9, 10, 11, 12]
}
```

### 3.2 Grade object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique grade ID (contentId pattern) |
| `subjectId` | string | Yes | References a subject `id` |
| `gradeNumber` | number | Yes | 9, 10, 11, or 12 |
| `title` | string | Yes | Display title (e.g., "Grade 12") |
| `unitIds` | array of strings | Yes | References unit `id`s belonging to this grade |

**Example:**
```json
{
  "id": "biology-g12",
  "subjectId": "biology",
  "gradeNumber": 12,
  "title": "Grade 12",
  "unitIds": ["biology-g12-u1", "biology-g12-u2"]
}
```

### 3.3 Unit object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique unit ID (contentId pattern) |
| `gradeId` | string | Yes | References a grade `id` |
| `title` | string | Yes | Unit title |
| `description` | string | Yes | Unit description |
| `topicIds` | array of strings | Yes | References topic `id`s in this unit |
| `order` | integer | Yes | Positive integer for display ordering |

**Example:**
```json
{
  "id": "biology-g12-u1",
  "gradeId": "biology-g12",
  "title": "Heredity and Genetics",
  "description": "Alleles and inheritance patterns.",
  "topicIds": ["biology-g12-u1-t1", "biology-g12-u1-t2"],
  "order": 1
}
```

### Referential integrity rules

- Every `subjectId` in a grade must match a subject `id`.
- Every `gradeId` in a unit must match a grade `id`.
- Every `topicId` in a unit must have a corresponding topic JSON file, and that topic's `unitId` must match the unit's `id`.
- Every `unitId` referenced by a grade must exist in the `units` array.

## 4. Topic JSON (`data/topics/<subject>/<topic-id>.json`)

A topic file contains the teachable content for one topic: learning objectives, rich-text notes, and practice questions.

### File naming

`data/topics/<subject-slug>/<topic-id>.json`

Example: `data/topics/biology/biology-g12-u1-t1.json`

### Root structure

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique topic ID |
| `unitId` | string | Yes | References the parent unit `id` |
| `title` | string | Yes | Topic title |
| `description` | string | Yes | Topic description |
| `learningObjectives` | array of strings | Yes | At least 1 objective |
| `notes` | object | Yes | Rich-text content (see Note Blocks below) |
| `figure` | object | No | Optional lead figure (see Figure below) |
| `questions` | array of objects | Yes | At least 3 questions |

### Note Blocks (`notes.sections`)

The `notes` object has one field: `sections`, an array of note blocks. Each block is a discriminated union by `type`.

#### Available block types

| Type | Fields | Description |
|------|--------|-------------|
| `heading` | `type`, `id`, `level` (2 or 3), `content` | Section heading |
| `paragraph` | `type`, `id`, `content`, `figure` (optional) | Body text |
| `definition` | `type`, `id`, `title`, `content` | Term definition |
| `example` | `type`, `id`, `title`, `content` | Worked example |
| `list` | `type`, `id`, `ordered` (boolean), `items` (array of strings) | Bulleted or numbered list |
| `table` | `type`, `id`, `headers` (array), `rows` (array of arrays) | Data table |
| `figure` | `type`, `id`, `figure` (Figure object) | Embedded figure |
| `image` | `type`, `id`, `src`, `alt`, `caption` (optional) | Image block |
| `callout` | `type`, `id`, `title`, `content`, `variant` ("info" \| "warning" \| "important") | Highlighted box |
| `formula` | `type`, `id`, `content` | Mathematical formula. Supports rich text: plain text segments render as text, and `$inline$` / `$$block$$` segments render with KaTeX. |

#### Figure object (used in paragraph, option, question, figure block)

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `src` | string | Yes | Local path starting with `/` (e.g., `/images/diagram.png`) |
| `alt` | string | Yes | Alt text for accessibility |
| `caption` | string | No | Optional caption |

**Example topic file:**
```json
{
  "id": "biology-g12-u1-t1",
  "unitId": "biology-g12-u1",
  "title": "Applications of Biology: An Overview",
  "description": "Introduces Biology and its real-world applications.",
  "learningObjectives": [
    "Describe Biology as the study of living organisms",
    "Identify everyday applications of biological knowledge"
  ],
  "notes": {
    "sections": [
      {
        "type": "heading",
        "id": "t1-h1",
        "level": 2,
        "content": "What Biology studies"
      },
      {
        "type": "paragraph",
        "id": "t1-p1",
        "content": "Biology is the science concerned with studying living beings."
      },
      {
        "type": "list",
        "id": "t1-l1",
        "ordered": false,
        "items": [
          "Hand washing with soap removes microbes.",
          "Domestication applies biological knowledge."
        ]
      },
      {
        "type": "callout",
        "id": "t1-c1",
        "title": "Unit scope",
        "content": "This unit covers conservation and biotechnology.",
        "variant": "info"
      }
    ]
  },
  "questions": [
    {
      "id": "biology-g12-u1-t1-q1",
      "type": "single_choice",
      "text": "What does Biology study?",
      "options": [
        { "id": "biology-g12-u1-t1-q1-a", "text": "Only human diseases" },
        { "id": "biology-g12-u1-t1-q1-b", "text": "Living organisms and their functions" },
        { "id": "biology-g12-u1-t1-q1-c", "text": "Only plants" },
        { "id": "biology-g12-u1-t1-q1-d", "text": "Non-living materials" }
      ],
      "correctOptionId": "biology-g12-u1-t1-q1-b",
      "explanation": "Biology studies living beings from bacteria to large animals.",
      "difficulty": "easy",
      "marks": 1
    }
  ]
}
```

### Question object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique question ID (globally unique) |
| `type` | string | Yes | Currently only `"single_choice"` |
| `text` | string | Yes | Question text |
| `figure` | object | No | Optional figure |
| `solutionFigure` | object | No | Optional figure shown in solution |
| `options` | array of 4 option objects | Yes | Exactly 4 options |
| `correctOptionId` | string | Yes | Must match one of the option `id`s |
| `explanation` | string | Yes | Explanation of the correct answer |
| `difficulty` | string | No | `"easy"`, `"medium"`, or `"hard"` |
| `marks` | number | No | Positive number |

**Option object:**
| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique option ID |
| `text` | string | Yes | Option display text |
| `figure` | object | No | Optional figure |

## Formula Rich Text Support

Formula blocks support **rich text** content. You can mix plain text with inline math notation:

- `$inline$` — renders as inline KaTeX math
- `$$block$$` — renders as block (display) KaTeX math
- Plain text segments render as regular text

**Example formula with mixed text and math:**
```json
{
  "type": "formula",
  "id": "topic-f1",
  "content": "The area of a circle is $A = \\pi r^2$ where $r$ is the radius."
}
```

**Example formula with display math:**
```json
{
  "type": "formula",
  "id": "topic-f2",
  "content": "$$E = mc^2$$"
}
```

**Example formula with plain text only:**
```json
{
  "type": "formula",
  "id": "topic-f3",
  "content": "Rate equals quantity divided by time."
}
```

## 5. Exam JSON (`data/exams/<exam-id>.json`)

An exam file defines a full examination paper.

### File naming

`data/exams/<exam-id>.json`

Example: `data/exams/mathematics-sample-exam.json`

### Root structure

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `id` | string | Yes | Unique exam ID |
| `subjectId` | string | Yes | References a subject `id` |
| `unitId` | string or null | No | References a unit `id` (null if not unit-specific) |
| `title` | string | Yes | Exam title |
| `description` | string | Yes | Exam description |
| `year` | number or null | No | Year of exam (1900-2100); null for demo exams |
| `sourceType` | string | Yes | `"demo"`, `"verified_previous_exam"`, `"textbook"`, or `"exam_paper"` |
| `sourceLabel` | string | Yes | Human-readable source label |
| `durationMinutes` | number | Yes | Positive integer exam duration |
| `instructions` | array of strings | Yes | At least 1 instruction |
| `settings` | object | Yes | Exam settings |
| `questions` | array of question objects | Yes | At least 1 question |

### Exam settings object

| Field | Type | Required | Description |
|-------|------|----------|-------------|
| `shuffleQuestions` | boolean | Yes | Shuffle question order |
| `shuffleOptions` | boolean | Yes | Shuffle option order |

### Validation rules for exams

- If `sourceType` is `"demo"`, then `year` must be `null`.
- If `sourceType` is `"verified_previous_exam"`, then `year` must not be `null`.

**Example exam file:**
```json
{
  "id": "mathematics-sample-exam",
  "subjectId": "mathematics",
  "unitId": null,
  "title": "Mathematics Sample Examination",
  "description": "A short demonstration paper.",
  "year": null,
  "sourceType": "demo",
  "sourceLabel": "Demonstration content. Not an official previous examination.",
  "durationMinutes": 20,
  "instructions": [
    "Read each question carefully before selecting an answer.",
    "Select one answer for each question."
  ],
  "settings": {
    "shuffleQuestions": true,
    "shuffleOptions": true
  },
  "questions": [
    {
      "id": "mathematics-sample-exam-q1",
      "type": "single_choice",
      "text": "Which of the following is an irrational number?",
      "options": [
        { "id": "mathematics-sample-exam-q1-a", "text": "$\\frac{1}{2}$" },
        { "id": "mathematics-sample-exam-q1-b", "text": "$\\sqrt{9}$" },
        { "id": "mathematics-sample-exam-q1-c", "text": "$\\sqrt{7}$" },
        { "id": "mathematics-sample-exam-q1-d", "text": "$0.25$" }
      ],
      "correctOptionId": "mathematics-sample-exam-q1-c",
      "explanation": "7 is not a perfect square, so $\\sqrt{7}$ is irrational.",
      "difficulty": "medium",
      "marks": 2
    }
  ]
}
```

## 6. Step-by-Step: Adding New Content

Follow these steps to add a new topic or exam:

### Step 1: Create the topic JSON file

Create `data/topics/<subject>/<topic-id>.json` with the required fields (see Section 4). Minimum 3 questions required.

### Step 2: Register the unit in the catalog (if new)

Open `data/catalog.json` and add entries:

1. Add a **subject** (if the subject is new) to the `subjects` array.
2. Add a **grade** to the `grades` array, referencing the subject and listing its `unitIds`.
3. Add a **unit** to the `units` array, referencing the grade and listing its `topicIds`.

### Step 3: Register the topic in the content registry

Open `lib/content/registry.ts` and add an import for your new topic JSON, then add it to the `topicSources` array.

### Step 4: Register the exam (if adding an exam)

1. Create `data/exams/<exam-id>.json`.
2. Add an import and entry in the `examSources` array in `lib/content/registry.ts`.

### Step 5: Validate

Run the development server or build:

```bash
npm run dev
# or
npm run build
```

Content validation runs automatically. Any schema violations or referential integrity issues will be reported.

## 7. Complete Minimal Examples

### Minimal topic JSON

```json
{
  "id": "subject-g12-u1-t1",
  "unitId": "subject-g12-u1",
  "title": "Introduction to Topic",
  "description": "Brief description of what this topic covers.",
  "learningObjectives": [
    "Understand the basic concepts",
    "Apply the concept to simple problems"
  ],
  "notes": {
    "sections": [
      {
        "type": "heading",
        "id": "t1-h1",
        "level": 2,
        "content": "Overview"
      },
      {
        "type": "paragraph",
        "id": "t1-p1",
        "content": "This topic introduces the fundamental ideas."
      }
    ]
  },
  "questions": [
    {
      "id": "subject-g12-u1-t1-q1",
      "type": "single_choice",
      "text": "Sample question text?",
      "options": [
        { "id": "subject-g12-u1-t1-q1-a", "text": "Option A" },
        { "id": "subject-g12-u1-t1-q1-b", "text": "Option B" },
        { "id": "subject-g12-u1-t1-q1-c", "text": "Option C" },
        { "id": "subject-g12-u1-t1-q1-d", "text": "Option D" }
      ],
      "correctOptionId": "subject-g12-u1-t1-q1-b",
      "explanation": "Option B is correct because...",
      "difficulty": "easy",
      "marks": 1
    },
    {
      "id": "subject-g12-u1-t1-q2",
      "type": "single_choice",
      "text": "Second sample question?",
      "options": [
        { "id": "subject-g12-u1-t1-q2-a", "text": "Option A" },
        { "id": "subject-g12-u1-t1-q2-b", "text": "Option B" },
        { "id": "subject-g12-u1-t1-q2-c", "text": "Option C" },
        { "id": "subject-g12-u1-t1-q2-d", "text": "Option D" }
      ],
      "correctOptionId": "subject-g12-u1-t1-q2-a",
      "explanation": "Option A is correct because...",
      "difficulty": "medium",
      "marks": 2
    },
    {
      "id": "subject-g12-u1-t1-q3",
      "type": "single_choice",
      "text": "Third sample question?",
      "options": [
        { "id": "subject-g12-u1-t1-q3-a", "text": "Option A" },
        { "id": "subject-g12-u1-t1-q3-b", "text": "Option B" },
        { "id": "subject-g12-u1-t1-q3-c", "text": "Option C" },
        { "id": "subject-g12-u1-t1-q3-d", "text": "Option D" }
      ],
      "correctOptionId": "subject-g12-u1-t1-q3-c",
      "explanation": "Option C is correct because...",
      "difficulty": "hard",
      "marks": 3
    }
  ]
}
```

### Minimal exam JSON

```json
{
  "id": "subject-sample-exam",
  "subjectId": "subject",
  "unitId": null,
  "title": "Subject Sample Exam",
  "description": "A short demonstration paper.",
  "year": null,
  "sourceType": "demo",
  "sourceLabel": "Demonstration content.",
  "durationMinutes": 30,
  "instructions": [
    "Answer all questions.",
    "There is no penalty for wrong answers."
  ],
  "settings": {
    "shuffleQuestions": true,
    "shuffleOptions": false
  },
  "questions": [
    {
      "id": "subject-sample-exam-q1",
      "type": "single_choice",
      "text": "Sample exam question?",
      "options": [
        { "id": "subject-sample-exam-q1-a", "text": "Choice A" },
        { "id": "subject-sample-exam-q1-b", "text": "Choice B" },
        { "id": "subject-sample-exam-q1-c", "text": "Choice C" },
        { "id": "subject-sample-exam-q1-d", "text": "Choice D" }
      ],
      "correctOptionId": "subject-sample-exam-q1-b",
      "explanation": "Choice B is the correct answer.",
      "difficulty": "easy",
      "marks": 2
    }
  ]
}
```

## 8. Common Pitfalls Checklist

- [ ] All IDs use only lowercase letters, numbers, and hyphens (`^[a-z0-9][a-z0-9-]*$`)
- [ ] Question IDs are unique across **all** topic and exam files
- [ ] Each question has exactly 4 options
- [ ] `correctOptionId` matches one of the option IDs in the same question
- [ ] Topics have at least 3 questions; exams have at least 1 question
- [ ] Topic `unitId` matches the unit that lists it in `topicIds`
- [ ] Grade `subjectId` matches an existing subject ID
- [ ] Unit `gradeId` matches an existing grade ID
- [ ] Demo exams have `year: null`; verified previous exams have a numeric year
- [ ] Figure `src` values start with `/` (local paths only)
- [ ] New topic files are imported and added to `topicSources` in `registry.ts`
- [ ] New exam files are imported and added to `examSources` in `registry.ts`

## 9. Related Files

| Path | Purpose |
|------|---------|
| `data/catalog.json` | Subject, grade, and unit definitions |
| `data/topics/<subject>/<id>.json` | Individual topic content |
| `data/exams/<id>.json` | Examination paper content |
| `lib/content/registry.ts` | Content registration, validation, and lookup |
| `lib/validation/schemas.ts` | Zod schemas for all content types |
| `lib/content/public.ts` | Transforms internal content to public API shapes |
| `types/topic.ts`, `types/exam.ts`, `types/subject.ts` | TypeScript type definitions |