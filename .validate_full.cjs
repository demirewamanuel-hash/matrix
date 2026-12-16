const { z } = require("zod");
const catalog = require("./data/catalog.json");

// Reuse schemas from validation
const { topicSchema, examSchema, catalogSchema } = require("./lib/validation/schemas");

// Parse catalog
const parsedCatalog = catalogSchema.parse(catalog);

// Collect all topic sources (simulate registry topicSources for biology u2 + existing)
const fs = require("fs");
const path = require("path");

function loadTopic(id) {
  return require(`./data/topics/${id}.json");
}

// Build topics map from catalog unit topicIds that exist as files
const topicsById = new Map();
const topicIssues = [];

// Load all topic files referenced in catalog units
for (const unit of parsedCatalog.units) {
  for (const topicId of unit.topicIds) {
    let topic;
    try {
      topic = loadTopic(topicId);
    } catch (e) {
      topicIssues.push({ source: `unit ${unit.id}`, message: `References missing topic file ${topicId}` });
      continue;
    }
    const result = topicSchema.safeParse(topic);
    if (!result.success) {
      topicIssues.push({ source: `topic ${topicId}`, message: result.error.issues[0]?.message ?? "Invalid topic" });
    } else {
      topicsById.set(topicId, result.data);
    }
  }
}

// Check unit -> topic relationship
for (const unit of parsedCatalog.units) {
  for (const topicId of unit.topicIds) {
    const topic = topicsById.get(topicId);
    if (!topic) {
      topicIssues.push({ source: `unit ${unit.id}`, message: `References missing topic ${topicId}` });
    } else if (topic.unitId !== unit.id) {
      topicIssues.push({ source: `topic ${topicId}`, message: `Belongs to ${topic.unitId}, not ${unit.id}` });
    }
  }
}

// Check grade -> unit
const unitsById = new Map(parsedCatalog.units.map(u => [u.id, u]));
const gradesById = new Map(parsedCatalog.grades.map(g => [g.id, g]));

const refIssues = [];
for (const grade of parsedCatalog.grades) {
  for (const unitId of grade.unitIds) {
    if (!unitsById.has(unitId)) {
      refIssues.push({ source: `grade ${grade.id}`, message: `References missing unit ${unitId}` });
    }
  }
}
for (const unit of parsedCatalog.units) {
  if (!gradesById.has(unit.gradeId)) {
    refIssues.push({ source: `unit ${unit.id}`, message: `References missing grade ${unit.gradeId}` });
  }
}

// Duplicate question IDs
const questionOwners = new Map();
const dupIssues = [];
const records = [];
for (const [id, topic] of topicsById) {
  records.push({ owner: id, questions: topic.questions });
}
// Exams
const examDir = "./data/exams";
for (const f of fs.readdirSync(examDir)) {
  if (f.endsWith(".json")) {
    const exam = require(path.join(examDir, f));
    const er = examSchema.safeParse(exam);
    if (er.success) records.push({ owner: exam.id, questions: er.data.questions });
  }
}
for (const { owner, questions } of records) {
  for (const q of questions) {
    const prev = questionOwners.get(q.id);
    if (prev) dupIssues.push({ source: owner, message: `Question ID ${q.id} is also used by ${prev}` });
    questionOwners.set(q.id, owner);
  }
}

console.log("=== TOPIC SCHEMA ISSUES ===");
console.log(topicIssues.length ? JSON.stringify(topicIssues, null, 2) : "none");
console.log("=== REFERENCE ISSUES ===");
console.log(refIssues.length ? JSON.stringify(refIssues, null, 2) : "none");
console.log("=== DUPLICATE QUESTION ID ISSUES ===");
console.log(dupIssues.length ? JSON.stringify(dupIssues, null, 2) : "none");

// Show biology-g12-u2 topics registered
const u2Topics = parsedCatalog.units.find(u => u.id === "biology-g12-u2").topicIds;
console.log("\n=== biology-g12-u2 TOPICS REGISTERED ===");
for (const id of u2Topics) {
  console.log(id, "->", topicsById.has(id) ? "REGISTERED" : "MISSING");
}
