# json-file-operations-store

A V3 class wrapper that combines the four JSON file operation packages into one configured store.

[![npm version](https://img.shields.io/npm/v/json-file-operations-store)](https://www.npmjs.com/package/json-file-operations-store) [![GitHub](https://img.shields.io/badge/GitHub-KeshavSoft-181717?logo=github)](https://github.com/keshavsoft/json-file-operations-store)

## Install

```bash
npm install json-file-operations-store
```

Requires Node.js 20 or newer. The four operation packages are installed as package dependencies.

## Quick start

```js
import JsonFileStore from "json-file-operations-store";

const dataStore = new JsonFileStore();
dataStore.configure({ dataRoot: new URL("./data/", import.meta.url) });

const receipts = dataStore.resource("receipts");
const created = await receipts.append({ description: "Consultation" });
console.log("Created:", created);

const rows = await receipts.readAll();
console.log("All receipts:", rows);
```

## Capabilities

The store exposes the complete Read, Create, Update, and Delete API through one instance. `resource(name)` binds a resource name so individual calls do not need to repeat it. Writes to the same resolved file are queued within the same store instance and Node.js process. This is not a cross-process file lock.

## Versioned import

The package root exports V3. You can also import explicitly from `json-file-operations-store/v3`.

## Test

```bash
npm test
```

The manual V3 runner prints readable results with `console.log` and uses temporary JSON files without assertions.

## Documentation and links

- [Store documentation](https://keshavsoft.github.io/json-file-operations-docs/store.html)
- [GitHub repository](https://github.com/keshavsoft/json-file-operations-store)
- [npm package](https://www.npmjs.com/package/json-file-operations-store)
- [JSON File Operations documentation home](https://keshavsoft.github.io/json-file-operations-docs/)

## License

MIT — KeshavSoft.
