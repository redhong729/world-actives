const { z } = require('zod');
const { upsertCity } = require('../repositories/citysRepository');

const cityInputSchema = z.object({
  id: z.string().or(z.number()).transform(v => String(v)),
  continentId: z.string().or(z.number()),
  continentName: z.string(),
  countryId: z.string().or(z.number()),
  countryName: z.string(),
  cityCn: z.string(),
  cityNameExtra: z.string().optional().nullable(),
  city_name_extra: z.string().optional().nullable(),
  cityEN: z.string().optional().nullable(),
  city_en: z.string().optional().nullable(),
  url: z.string(),
  img: z.string().optional().nullable(),
  aliasNames: z.array(z.string()).optional().nullable(),
  alias_names: z.array(z.string()).optional().nullable(),
  recommandReason: z.string().optional().nullable(),
  recommand_reason: z.string().optional().nullable(),
}).passthrough();

const normalizeCity = (item) => {
  return {
    id: String(item.id),
    continentId: String(item.continentId),
    continentName: item.continentName,
    countryId: String(item.countryId),
    countryName: item.countryName,
    cityCn: item.cityCn,
    cityNameExtra: item.cityNameExtra || item.city_name_extra || null,
    cityEn: item.cityEN || item.city_en || null,
    url: item.url,
    img: item.img || null,
    aliasNames: item.aliasNames || item.alias_names || null,
    recommandReason: item.recommandReason || item.recommand_reason || null,
  };
};

const extractCityRecords = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload?.cities)) {
    return payload.cities;
  }
  if (Array.isArray(payload?.records)) {
    return payload.records;
  }
  if (Array.isArray(payload?.data)) {
    return payload.data;
  }
  return [payload];
};

const saveCitys = async (payload) => {
  const records = extractCityRecords(payload);

  const stats = {
    total: records.length,
    success: 0,
    failed: 0,
    errors: [],
  };

  for (const record of records) {
    try {
      const parsed = cityInputSchema.parse(record);
      const normalized = normalizeCity(parsed);
      await upsertCity(normalized);
      stats.success += 1;
    } catch (error) {
      stats.failed += 1;
      stats.errors.push({
        record: record?.id ?? 'unknown',
        message: error.message,
      });
    }
  }

  return stats;
};

module.exports = {
  saveCitys,
};
