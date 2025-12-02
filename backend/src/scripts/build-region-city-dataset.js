const fs = require('node:fs/promises');
const path = require('node:path');

const SOURCE_FILE = path.resolve(
  __dirname,
  '../../frontend/storage/key_value_stores/default/data.json',
);
const OUTPUT_FILE = path.resolve(
  __dirname,
  '../../frontend/storage/datasets/region-country-city.json',
);

const loadSource = async () => {
  const raw = await fs.readFile(SOURCE_FILE, 'utf-8');
  const parsed = JSON.parse(raw);
  if (!Array.isArray(parsed) || parsed.length === 0) {
    throw new Error('data.json is empty or malformed');
  }
  return parsed;
};

const buildRegionMap = (regions = []) => {
  const map = new Map();

  const traverse = (nodes, parentId = null) => {
    if (!Array.isArray(nodes)) return;

    for (const node of nodes) {
      if (!node?.id) continue;
      const id = String(node.id);
      const record = {
        id,
        name: node.name || '',
        nameEn: node.nameEn || node.name_en || null,
        url: node.url || null,
        level: node.level || (parentId ? 'country' : 'continent'),
        parentId,
        metadata: node.metadata || {},
      };
      map.set(id, record);

      if (Array.isArray(node.children) && node.children.length > 0) {
        traverse(node.children, id);
      }
    }
  };

  traverse(regions);
  return map;
};

const extractCityRecords = (entries, regionMap) => {
  const records = [];
  const cityIds = new Set();

  for (const entry of entries) {
    if (!entry || typeof entry !== 'object') continue;
    const countryId = entry.pid ? String(entry.pid) : null;
    if (!countryId) continue;

    const countryMeta = regionMap.get(countryId);
    const continentMeta = countryMeta?.parentId
      ? regionMap.get(countryMeta.parentId)
      : null;

    for (const value of Object.values(entry)) {
      if (!value || typeof value !== 'object') continue;
      if (!value.id || !value.cityCn) continue;

      const cityId = String(value.id);
      if (cityIds.has(cityId)) {
        continue;
      }
      cityIds.add(cityId);

      records.push({
        cityId,
        cityName: value.cityCn || null,
        cityNameEn: value.cityEN || null,
        cityUrl: value.url || null,
        cityImage: value.img || null,
        countryId,
        countryName: countryMeta?.name ?? entry.nameCn ?? null,
        countryNameEn: countryMeta?.nameEn || null,
        continentId: continentMeta?.id || null,
        continentName: continentMeta?.name || null,
        continentNameEn: continentMeta?.nameEn || null,
        metadata: {
          countryLabel: value.country || null,
          requestedUrl: entry.requestedUrl || null,
        },
      });
    }
  }

  return records;
};

const buildDataset = async () => {
  const data = await loadSource();
  const root = data[0] || {};
  const regions = Array.isArray(root.regions) ? root.regions : [];
  const regionMap = buildRegionMap(regions);
  const cityEntries = data.slice(1);
  const cities = extractCityRecords(cityEntries, regionMap);

  await fs.mkdir(path.dirname(OUTPUT_FILE), { recursive: true });
  await fs.writeFile(OUTPUT_FILE, JSON.stringify(cities, null, 2), 'utf-8');

  console.log(`已生成 ${cities.length} 条 城市-国家-洲 数据 -> ${OUTPUT_FILE}`);
};

buildDataset().catch((error) => {
  console.error('处理 data.json 失败:', error);
  process.exitCode = 1;
});


