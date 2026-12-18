# json-file-operations-store

Clean class wrapper uniting:
- `json-file-operations-read`
- `json-file-operations-create`
- `json-file-operations-update`
- `json-file-operations-delete`

## Usage with `app.js` + `dataStore.js`

1. **`dataStore.js`** (shared singleton instance):
```js
import JsonFileStore from "json-file-operations-store";

export default new JsonFileStore();
```

2. **`app.js`** (configure `dataRoot` once at startup):
```js
import dataStore from "./dataStore.js";

dataStore.configure({ dataRoot: new URL("./data", import.meta.url) });
```

3. **Endpoint handlers** (import `dataStore.js` directly — no `input` prop-drilling):
```js
import dataStore from "../../../../dataStore.js";

export async function list(c) {
  return c.json(await dataStore.readAll("receipts"));
}

export async function create(c) {
  const row = await c.req.json();
  return c.json(await dataStore.appendWithTimeStamp("receipts", row), 201);
}
```
# json-file-operations-store
