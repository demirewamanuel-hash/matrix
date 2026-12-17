import catalog from "./data/catalog.json" with { type: "json" };
import fs from "fs";
import path from "path";

const unit = catalog.units.find(u => u.id === "chemistry-g12-u1");
console.log("Unit:", unit.id);
console.log("Title:", unit.title);
console.log("Topic count:", unit.topicIds.length);

// Build a map of topic id -> filename from actual files
const chemDir = path.join("data/topics/chemistry");
const files = fs.readdirSync(chemDir).filter(f => f.endsWith(".json"));
const idToFile = new Map();
for (const f of files) {
  const topic = JSON.parse(fs.readFileSync(path.join(chemDir, f), "utf8"));
  idToFile.set(topic.id, f);
}

console.log("Actual topic files found:", files.length);
for (const [id, f] of idToFile) {
  console.log("  ", id, "->", f);
}

let allOk = true;
for (const topicId of unit.topicIds) {
  const f = idToFile.get(topicId);
  if (!f) {
    console.log("MISSING TOPIC FILE for id:", topicId);
    allOk = false;
    continue;
  }
  const topic = JSON.parse(fs.readFileSync(path.join(chemDir, f), "utf8"));
  if (topic.unitId !== unit.id) {
    console.log("UNIT MISMATCH:", topicId, "unitId:", topic.unitId, "expected:", unit.id);
    allOk = false;
  }
}
console.log(allOk ? "All 15 topic IDs resolve to existing files with correct unitId!" : "ERRORS FOUND");