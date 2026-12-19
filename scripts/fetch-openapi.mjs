// Downloads the running API's OpenAPI document to openapi/signalbox-api.json (then run `npm run generate:api`).
import { writeFile } from 'node:fs/promises';

const apiUrl = (process.env.VITE_SIGNALBOX_API_URL ?? 'http://localhost:5080').replace(/\/+$/, '');
const response = await fetch(`${apiUrl}/openapi/v1.json`);
if (!response.ok) {
  throw new Error(`GET ${apiUrl}/openapi/v1.json answered ${response.status}. Is the API running in Development?`);
}

const document = await response.json();
await writeFile(new URL('../openapi/signalbox-api.json', import.meta.url), `${JSON.stringify(document, null, 2)}\n`);
process.stdout.write(`Saved the OpenAPI document from ${apiUrl}.\n`);
