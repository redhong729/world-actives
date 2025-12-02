const { upsertRegions } = require('../repositories/regionRepository');

const normalizeRegion = (region, parentId = null) => {
  if (!region || region.id === undefined || region.id === null) {
    return null;
  }

  const metadata = {};
  if (region.metadata && typeof region.metadata === 'object') {
    Object.assign(metadata, region.metadata);
  }
  if (region.breadcrumbs) {
    metadata.breadcrumbs = region.breadcrumbs;
  }
  if (region.slug) {
    metadata.slug = region.slug;
  }
  if (region.pid) {
    metadata.pid = region.pid;
  }

  return {
    id: String(region.id),
    name: region.name || '',
    nameEn: region.nameEn || region.name_en || null,
    level: region.level || (parentId ? 'country' : 'continent'),
    parentId,
    url: region.url || null,
    metadata: Object.keys(metadata).length > 0 ? metadata : null,
  };
};

const flattenRegions = (regions = [], parentId = null) => {
  const result = [];

  for (const region of regions) {
    const normalized = normalizeRegion(region, parentId);
    if (!normalized) {
      continue;
    }

    result.push(normalized);

    if (Array.isArray(region.children) && region.children.length > 0) {
      result.push(...flattenRegions(region.children, normalized.id));
    }
  }

  return result;
};

const saveRegions = async (payload) => {
  const regionList = Array.isArray(payload)
    ? payload
    : Array.isArray(payload?.regions)
      ? payload.regions
      : [];

  if (regionList.length === 0) {
    return { total: 0, saved: 0 };
  }

  const flattened = flattenRegions(regionList);
  if (flattened.length === 0) {
    return { total: 0, saved: 0 };
  }

  await upsertRegions(flattened);
  return { total: flattened.length, saved: flattened.length };
};

module.exports = {
  saveRegions,
};


