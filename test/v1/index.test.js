import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { pathToFileURL } from "node:url";

import JsonFileStore from "../../src/index.js";

test("JsonFileStore supports lazy configure, full CRUD, resource binding, and serialized writes", async () => {
  const tempRoot = await fs.mkdtemp(path.join(os.tmpdir(), "json-file-store-"));

  try {
    // 1. Simulate dataStore.js instantiated before app.js calls configure()
    const store = new JsonFileStore();
    await assert.rejects(() => store.readAll("receipts"), /dataRoot is not configured/);

    // 2. Simulate app.js configuring dataRoot via URL
    store.configure({ dataRoot: pathToFileURL(tempRoot) });
    assert.equal(store.dataRoot, path.resolve(tempRoot));

    // Empty read returns []
    assert.deepEqual(await store.readAll("receipts"), []);

    // 3. Create (append + appendWithTSToken)
    const created = await store.append("receipts", { id: 1, name: "Alpha" });
    assert.equal(created.id, 1);
    assert.equal(created.name, "Alpha");

    const tokenized = await store.appendWithTSToken("receipts", { id: 2, name: "Beta" });
    assert.equal(tokenized.tokenNumber, 1);
    assert.ok(tokenized.createdAt);

    // 4. Read
    assert.equal((await store.readAll("receipts")).length, 2);
    assert.equal((await store.readById("receipts", 2))?.name, "Beta");
    assert.equal((await store.readByPath("receipts", "name", "Alpha")).length, 1);

    // 5. Update
    const updated = await store.updateWithTimeStamp("receipts", 1, { name: "Alpha Updated" });
    assert.equal(updated?.name, "Alpha Updated");
    assert.ok(updated?.updatedAt);

    // 6. Resource binding handle
    const displays = store.resource("displays");
    await Promise.all([
      displays.append({ id: 10, name: "D1" }),
      displays.append({ id: 11, name: "D2" }),
      displays.append({ id: 12, name: "D3" })
    ]);
    assert.equal((await displays.readAll()).length, 3);

    // 7. Delete
    const removed = await store.deleteById("receipts", 1);
    assert.equal(removed?.id, 1);
    assert.equal((await store.readAll("receipts")).length, 1);

    await displays.deleteAll();
    assert.deepEqual(await displays.readAll(), []);
  } finally {
    await fs.rm(tempRoot, { recursive: true, force: true });
  }
});
