#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

// regionService expects CommonJS exports
const { saveRegions } = require('../services/regionService');

function usage() {
  console.log('Usage: node src/scripts/rebuild-regions-from-cities.js [--path <kv_store_dir>] [--dry-run]');
  console.log('  --path   optional path to key_value_stores/default (defaults to frontend/storage/key_value_stores/default)');
  console.log('  --dry-run  print payload and exit without persisting');
}

async function main() {
  const argv = process.argv.slice(2);
  let storagePath = null;
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--path' && argv[i + 1]) {
      storagePath = argv[i + 1];
      i++;
    } else if (a === '--dry-run') {
      dryRun = true;
    } else if (a === '--help' || a === '-h') {
      usage();
      return;
    } else {
      console.warn('Unknown arg', a);
      usage();
      return;
    }
  }

  if (!storagePath) {
    // compute default: repo root / frontend / storage / key_value_stores / default
    // this script lives in backend/src/scripts -> go up three to repo root
    storagePath = path.resolve(__dirname, '..', '..', '..', 'frontend', 'storage', 'key_value_stores', 'default');
  } else {
    storagePath = path.resolve(process.cwd(), storagePath);
  }

  if (!fs.existsSync(storagePath)) {
    console.error('Storage path not found:', storagePath);
    process.exit(2);
  }

  const files = fs.readdirSync(storagePath).filter(f => f.startsWith('city-') && f.endsWith('.json'));
  if (files.length === 0) {
    console.error('No city-*.json files found in', storagePath);
    process.exit(3);
  }

  const continents = new Map();

  for (const file of files) {
    const full = path.join(storagePath, file);
    let raw;
    try {
      raw = fs.readFileSync(full, 'utf8');
    } catch (err) {
      console.warn('Failed to read', full, err && err.message);
      continue;
    }

    let obj;
    try {
      obj = JSON.parse(raw);
    } catch (err) {
      console.warn('Invalid JSON in', full, err && err.message);
      continue;
    }

    const { continentId, continentName, countryId, countryName } = obj;
    if (!continentId || !countryId) {
      // skip incomplete entries
      continue;
    }

    const contKey = String(continentId);
    const countryKey = String(countryId);

    if (!continents.has(contKey)) {
      continents.set(contKey, {
        id: contKey,
        name: continentName || null,
        childrenMap: new Map(),
      });
    }
    const cont = continents.get(contKey);
    if (!cont.childrenMap.has(countryKey)) {
      cont.childrenMap.set(countryKey, {
        id: countryKey,
        name: countryName || null,
        pid: contKey,
      });
    }
  }

  // build regions array: continents with children array
  const regions = [];
  for (const [contId, contObj] of continents.entries()) {
    const children = Array.from(contObj.childrenMap.values()).map(c => ({
      id: String(c.id),
      name: c.name || '',
      pid: String(c.pid),
    }));

    regions.push({
      id: String(contObj.id),
      name: contObj.name || '',
      children,
    });
  }

  if (dryRun) {
    console.log('Dry run: generated regions payload (pretty):\n');
    console.log(JSON.stringify({ regions }, null, 2));
    return;
  }

  // call regionService.saveRegions
  try {
    console.log('Persisting regions, count:', regions.length);
    const res = await saveRegions(regions);
    console.log('saveRegions result:', res);
  } catch (err) {
    console.error('Failed to persist regions:', err && err.stack ? err.stack : err);
    process.exit(4);
  }
}

main();
