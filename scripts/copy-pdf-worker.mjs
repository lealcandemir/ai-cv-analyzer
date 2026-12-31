import { mkdir, copyFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
const root = new URL('../', import.meta.url);
await mkdir(new URL('public/', root), { recursive: true });
await copyFile(fileURLToPath(new URL('node_modules/pdfjs-dist/build/pdf.worker.min.mjs', root)), fileURLToPath(new URL('public/pdf.worker.min.mjs', root)));
