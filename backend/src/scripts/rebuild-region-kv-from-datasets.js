#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

function usage() {
  console.log('Usage: node rebuild-region-kv-from-datasets.js [--datasets <path>] [--kv <path>] [--dry-run]');
  console.log('  --datasets   path to frontend storage datasets (defaults to ../frontend/storage/datasets/default)');
  console.log('  --kv         path to frontend key_value_stores default (defaults to ../frontend/storage/key_value_stores/default)');
  console.log('  --dry-run    only print summary, do not write files');
}

async function main() {
  const argv = process.argv.slice(2);
  let datasetsPath = null;
  let kvPath = null;
  let dryRun = false;

  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--datasets' && argv[i + 1]) {
      datasetsPath = argv[i + 1];
      i++;
    } else if (a === '--kv' && argv[i + 1]) {
      kvPath = argv[i + 1];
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

  const repoRoot = path.resolve(__dirname, '..', '..');
  datasetsPath = datasetsPath ? path.resolve(process.cwd(), datasetsPath) : path.join(repoRoot, 'frontend', 'storage', 'datasets', 'default');
  kvPath = kvPath ? path.resolve(process.cwd(), kvPath) : path.join(repoRoot, 'frontend', 'storage', 'key_value_stores', 'default');

  if (!fs.existsSync(datasetsPath)) {
    console.error('datasets path not found:', datasetsPath);
    process.exit(2);
  }
  if (!fs.existsSync(kvPath)) {
    console.error('kv path not found:', kvPath);
    process.exit(2);
  }

  const files = fs.readdirSync(datasetsPath).filter(f => f.endsWith('.json')).sort();
  if (files.length === 0) {
    console.error('no dataset files found in', datasetsPath);
    process.exit(3);
  }

  const regions = new Map(); // regionId -> merged object

  for (const file of files) {
    const full = path.join(datasetsPath, file);
    let raw;
    try {
      raw = fs.readFileSync(full, 'utf8');
    } catch (err) {
      console.warn('failed to read', full, err && err.message);
      continue;
    }

    let parsed;
    try {
      parsed = JSON.parse(raw);
    } catch (err) {
      console.warn('invalid json in', full, err && err.message);
      continue;
    }

    // If parsed is an array, iterate
    const entries = Array.isArray(parsed) ? parsed : [parsed];
    for (const entry of entries) {
      // Expect entry.region.id or entry.region
      const regionId = entry?.region?.id || (entry?.region ? String(entry.region) : null);
      if (!regionId) continue;

      const existing = regions.get(regionId) || {};

      // Merge logic: prefer to keep existing fields when new value is undefined
      const merged = { ...existing };

      // shallow merge for most fields
      for (const key of Object.keys(entry)) {
        if (key === 'intro') {
          // only merge intro if it's a non-empty object
          if (entry.intro && typeof entry.intro === 'object' && Object.keys(entry.intro).length > 0) {
            merged.intro = { ...(existing.intro || {}), ...entry.intro };
          }
          // otherwise skip (do not overwrite existing.intro)
        } else if (key === 'divePoints' || key === 'pictures') {
          // prefer new arrays if present
          if (Array.isArray(entry[key]) && entry[key].length > 0) merged[key] = entry[key];
        } else {
          if (entry[key] !== undefined && entry[key] !== null) merged[key] = entry[key];
        }
      }

      regions.set(String(regionId), merged);
    }
  }

  const regionIds = Array.from(regions.keys()).sort();
  console.log(`Found ${regionIds.length} regions to write to KV`);

  if (dryRun) {
    // print sample
    const sampleId = regionIds[0];
    console.log('Sample region id:', sampleId);
    console.log(JSON.stringify(regions.get(sampleId), null, 2));
    return;
  }

  let written = 0;
  for (const id of regionIds) {
    const outPath = path.join(kvPath, `region-${id}.json`);
    try {
      fs.writeFileSync(outPath, JSON.stringify(regions.get(id), null, 2), 'utf8');
      written++;
    } catch (err) {
      console.warn('failed to write', outPath, err && err.message);
    }
  }

  console.log(`Wrote ${written} region files to ${kvPath}`);
}

main();
