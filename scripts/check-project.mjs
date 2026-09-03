import { readFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const root = resolve(import.meta.dirname, '..');
const htmlPath = resolve(root, 'index.html');
const entryPath = resolve(root, 'JS/main.js');
const configExamplePath = resolve(root, 'config.example.js');

const requiredMarkup = [
  '<main>',
  'id="gallery"',
  'id="catalog"',
  'id="events"',
  'id="contacts"',
  'id="form"',
  'id="map"',
  'class="modal"',
  '<script type="module" src="JS/main.js"></script>',
];

const [html, entry, configExample] = await Promise.all([
  readFile(htmlPath, 'utf8'),
  readFile(entryPath, 'utf8'),
  readFile(configExamplePath, 'utf8'),
]);

const errors = [];

for (const markup of requiredMarkup) {
  if (!html.includes(markup)) {
    errors.push(`Missing required markup: ${markup}`);
  }
}

if (!entry.includes("import('../config.js')")) {
  errors.push('JS/main.js must load the local map configuration.');
}

if (!configExample.includes('yandexMapsApiKey')) {
  errors.push('config.example.js must document yandexMapsApiKey.');
}

const modalTriggers = [...html.matchAll(/\bdata-btn="([^"]+)"/g)].map((match) => match[1]);
const modalWindows = new Set([...html.matchAll(/\bdata-window="([^"]+)"/g)].map((match) => match[1]));

for (const target of modalTriggers) {
  if (!modalWindows.has(target)) {
    errors.push(`Modal trigger has no matching window: ${target}`);
  }
}

const uniqueTriggers = new Set(modalTriggers);
if (uniqueTriggers.size !== modalWindows.size) {
  errors.push('Modal trigger and modal window counts do not match.');
}

if (errors.length) {
  console.error('Project structure check failed:');
  errors.forEach((error) => console.error(`- ${error}`));
  process.exitCode = 1;
} else {
  console.log(`Project structure check passed: ${modalTriggers.length} modal triggers validated.`);
}
