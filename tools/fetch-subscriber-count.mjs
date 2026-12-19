#!/usr/bin/env node

import fs from 'node:fs';
import path from 'node:path';

const dataFile = path.resolve(process.cwd(), 'source/_data/subscriber_count.json');
const fallback = { count: 0, updatedAt: null };

function ensureDataFile() {
  if (!fs.existsSync(dataFile)) {
    fs.mkdirSync(path.dirname(dataFile), { recursive: true });
    fs.writeFileSync(dataFile, `${JSON.stringify(fallback, null, 2)}\n`);
  }
}

ensureDataFile();

const apiKey = process.env.BUTTONDOWN_API_KEY;
if (!apiKey) {
  console.log('BUTTONDOWN_API_KEY is not set; using the committed subscriber count.');
  process.exit(0);
}

try {
  const response = await fetch('https://api.buttondown.com/v1/subscribers?page=1', {
    headers: {
      Authorization: `Token ${apiKey}`,
      Accept: 'application/json'
    }
  });

  if (!response.ok) throw new Error(`Buttondown API returned HTTP ${response.status}`);

  const data = await response.json();
  if (typeof data.count !== 'number') throw new Error('Unexpected Buttondown response shape');

  const payload = {
    count: data.count,
    updatedAt: new Date().toISOString()
  };
  fs.writeFileSync(dataFile, `${JSON.stringify(payload, null, 2)}\n`);
  console.log(`Subscriber count updated: ${payload.count}`);
} catch (error) {
  console.warn(`Subscriber count was not updated: ${error.message}`);
  // Keep the last committed count so a transient API failure never blocks a deploy.
}
