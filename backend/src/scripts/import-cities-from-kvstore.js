#!/usr/bin/env node
const fs = require('fs');
const path = require('path');
const { saveCitys } = require('../services/citysService');

function usage() {
  console.log('Usage: node src/scripts/import-cities-from-kvstore.js [--path <kv_store_dir>] [--dry-run]');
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

  const cities = [];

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

    // Validate required fields
    if (obj.id && obj.continentId && obj.countryId && obj.cityCn && obj.url) {
      cities.push(obj);
    } else {
      console.warn('Skipping incomplete city entry:', file, 'missing required fields');
    }
  }

  if (cities.length === 0) {
    console.error('No valid city records found');
    process.exit(4);
  }

  if (dryRun) {
    console.log('Dry run: found', cities.length, 'city records');
    console.log('Sample city records (first 3):');
    console.log(JSON.stringify(cities.slice(0, 3), null, 2));
    return;
  }

  // call saveCitys
  try {
    console.log('Persisting', cities.length, 'city records...');
    const res = await saveCitys(cities);
    console.log('saveCitys result:', res);
  } catch (err) {
    console.error('Failed to persist cities:', err && err.stack ? err.stack : err);
    process.exit(5);
  }
}

main();
