import { mkdtemp, readFile, rm } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import JsonFileStore from "../../src/index.js";

const testRoot = await mkdtemp(path.join(os.tmpdir(), "store-v3-"));
const store = new JsonFileStore({ dataRoot: testRoot });
const receipts = store.resource("receipts");

async function show(label, value) {
  console.log(`\n--- ${label} ---`);
  console.log(value);
}

try {
  console.log("Store instance:", store.constructor.name);
  await show("append", await receipts.append({ description: "Consultation" }));
  await show("appendWithTimeStamp", await receipts.appendWithTimeStamp({ description: "Review" }));
  await show("appendWithTSToken", await receipts.appendWithTSToken({ description: "Token" }));
  await show("appendMany", await receipts.appendMany([{ description: "A" }, { description: "B" }]));
  await show("prepend", await receipts.prepend({ description: "First" }));
  await show("insertAt", await receipts.insertAt(1, { description: "Inserted" }));
  await show("readAll", await receipts.readAll());
  const first = await receipts.readFirst();
  await show("readById", await receipts.readById(first.id));
  await show("readByIds", await receipts.readByIds([first.id]));
  await show("readLast", await receipts.readLast());
  await show("readByIndex", await receipts.readByIndex(0));
  await show("readByPath", await receipts.readByPath("description", "A"));
  await show("updateById", await receipts.updateById(first.id, { status: "updated" }));
  await show("replaceById", await receipts.replaceById(first.id, { description: "Replaced" }));
  await show("mergeById", await receipts.mergeById(first.id, { extra: true }));
  await show("updateMany", await receipts.updateMany([{ id: first.id, changes: { batch: true } }]));
  await show("updateWithTimeStamp", await receipts.updateWithTimeStamp(first.id, { timestamped: true }));
  await show("deleteById", await receipts.deleteById(first.id));
  await show("deleteByIds", await receipts.deleteByIds([]));
  await show("deleteByPath", await receipts.deleteByPath("description", "A"));
  await show("deleteAt", await receipts.deleteAt(0));
  await show("deleteAll", await receipts.deleteAll());
  await show("Final JSON file", JSON.parse(await readFile(path.join(testRoot, "receipts.json"), "utf8")));
} finally {
  await rm(testRoot, { recursive: true, force: true });
}
