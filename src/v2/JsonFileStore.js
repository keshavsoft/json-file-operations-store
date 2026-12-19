import path from "node:path";
import { fileURLToPath } from "node:url";

import {
  readAll,
  readById,
  readByIds,
  readFirst,
  readLast,
  readByIndex,
  readByPath
} from "json-file-operations-read";

import {
  append,
  appendWithTimeStamp,
  appendWithTSToken,
  appendMany,
  prepend,
  insertAt
} from "json-file-operations-create";

import {
  updateById,
  replaceById,
  mergeById,
  updateMany,
  updateWithTimeStamp
} from "json-file-operations-update";

import {
  deleteById,
  deleteByIds,
  deleteByPath,
  deleteAt,
  deleteAll
} from "json-file-operations-delete";

function normalizeRoot(root) {
  if (root instanceof URL) return fileURLToPath(root);
  if (typeof root === "string" && root.startsWith("file://")) {
    return fileURLToPath(new URL(root));
  }
  return path.resolve(root);
}

/**
 * Class wrapper over the four V2 json-file-operations packages.
 * Designed to be instantiated once (e.g. dataStore.js), configured in app.js
 * via configure({ dataRoot }), and imported cleanly by any endpoint handler.
 */
export class JsonFileStore {
  #dataRoot = null;
  #queues = new Map();

  constructor({ dataRoot } = {}) {
    if (dataRoot != null) this.configure({ dataRoot });
  }

  /** Set or update the base data directory (accepts path string or file URL). */
  configure({ dataRoot } = {}) {
    if (dataRoot == null || dataRoot === "") {
      throw new TypeError("dataRoot must be a non-empty path string or URL");
    }
    this.#dataRoot = normalizeRoot(dataRoot);
    return this;
  }

  get dataRoot() {
    return this.#dataRoot;
  }

  /** Resolve a resource name ("receipts"), relative file ("receipts.json"), or absolute path/URL. */
  resolvePath(target) {
    if (target instanceof URL) return fileURLToPath(target);
    if (typeof target !== "string" || !target.trim()) {
      throw new TypeError("target must be a non-empty resource name, file path, or URL");
    }
    if (target.startsWith("file://")) return fileURLToPath(new URL(target));

    const withExt = target.endsWith(".json") ? target : `${target}.json`;
    if (path.isAbsolute(withExt)) return withExt;

    if (!this.#dataRoot) {
      throw new Error("JsonFileStore: dataRoot is not configured. Call store.configure({ dataRoot }) first.");
    }
    return path.resolve(this.#dataRoot, withExt);
  }

  /** Bind a specific resource name so handlers can omit repeating it on every call. */
  resource(target) {
    const store = this;
    return {
      readAll: () => store.readAll(target),
      readById: (id) => store.readById(target, id),
      readByIds: (ids) => store.readByIds(target, ids),
      readFirst: () => store.readFirst(target),
      readLast: () => store.readLast(target),
      readByIndex: (index) => store.readByIndex(target, index),
      readByPath: (propertyPath, value) => store.readByPath(target, propertyPath, value),
      append: (row) => store.append(target, row),
      appendWithTimeStamp: (row) => store.appendWithTimeStamp(target, row),
      appendWithTSToken: (row) => store.appendWithTSToken(target, row),
      appendMany: (items) => store.appendMany(target, items),
      prepend: (row) => store.prepend(target, row),
      insertAt: (index, row) => store.insertAt(target, index, row),
      updateById: (id, changes) => store.updateById(target, id, changes),
      replaceById: (id, replacement) => store.replaceById(target, id, replacement),
      mergeById: (id, changes) => store.mergeById(target, id, changes),
      updateMany: (updates) => store.updateMany(target, updates),
      updateWithTimeStamp: (id, changes) => store.updateWithTimeStamp(target, id, changes),
      deleteById: (id) => store.deleteById(target, id),
      deleteByIds: (ids) => store.deleteByIds(target, ids),
      deleteByPath: (propertyPath, value) => store.deleteByPath(target, propertyPath, value),
      deleteAt: (index) => store.deleteAt(target, index),
      deleteAll: () => store.deleteAll(target)
    };
  }

  async #runRead(fn, target, ...args) {
    return fn(this.resolvePath(target), ...args);
  }

  async #runWrite(fn, target, ...args) {
    const filePath = this.resolvePath(target);
    const prev = this.#queues.get(filePath) ?? Promise.resolve();
    const next = prev.catch(() => {}).then(() => fn(filePath, ...args));
    this.#queues.set(filePath, next);
    const cleanup = () => {
      if (this.#queues.get(filePath) === next) this.#queues.delete(filePath);
    };
    next.then(cleanup, cleanup);
    return next;
  }

  // Read
  readAll(target) { return this.#runRead(readAll, target); }
  readById(target, id) { return this.#runRead(readById, target, id); }
  readByIds(target, ids) { return this.#runRead(readByIds, target, ids); }
  readFirst(target) { return this.#runRead(readFirst, target); }
  readLast(target) { return this.#runRead(readLast, target); }
  readByIndex(target, index) { return this.#runRead(readByIndex, target, index); }
  readByPath(target, propertyPath, value) { return this.#runRead(readByPath, target, propertyPath, value); }

  // Create
  append(target, row) { return this.#runWrite(append, target, row); }
  appendWithTimeStamp(target, row) { return this.#runWrite(appendWithTimeStamp, target, row); }
  appendWithTSToken(target, row) { return this.#runWrite(appendWithTSToken, target, row); }
  appendMany(target, items) { return this.#runWrite(appendMany, target, items); }
  prepend(target, row) { return this.#runWrite(prepend, target, row); }
  insertAt(target, index, row) { return this.#runWrite(insertAt, target, index, row); }

  // Update
  updateById(target, id, changes) { return this.#runWrite(updateById, target, id, changes); }
  replaceById(target, id, replacement) { return this.#runWrite(replaceById, target, id, replacement); }
  mergeById(target, id, changes) { return this.#runWrite(mergeById, target, id, changes); }
  updateMany(target, updates) { return this.#runWrite(updateMany, target, updates); }
  updateWithTimeStamp(target, id, changes) { return this.#runWrite(updateWithTimeStamp, target, id, changes); }

  // Delete
  deleteById(target, id) { return this.#runWrite(deleteById, target, id); }
  deleteByIds(target, ids) { return this.#runWrite(deleteByIds, target, ids); }
  deleteByPath(target, propertyPath, value) { return this.#runWrite(deleteByPath, target, propertyPath, value); }
  deleteAt(target, index) { return this.#runWrite(deleteAt, target, index); }
  deleteAll(target) { return this.#runWrite(deleteAll, target); }
}

export default JsonFileStore;
