const { z } = require('zod');
const { upsertDiveSite } = require('../repositories/diveSiteRepository');
const { upsertDivePoints } = require('../repositories/divePointRepository');
const { upsertDiveSitePictures } = require('../repositories/diveSitePictureRepository');
const { upsertDiveSiteLabels } = require('../repositories/labelRepository')

const numericString = z
  .union([z.string(), z.number()])
  .transform((value) => String(value))
  .pipe(z.string().min(1));

const continentSchema = z
  .object({
    id: numericString,
    name: z.string().min(1),
  })
  .partial()
  .optional();

const locationSchema = z
  .object({
    latitude: z.number().or(z.string()).optional().nullable(),
    longitude: z.number().or(z.string()).optional().nullable(),
  })
  .optional();

const labelSchema = z
  .object({
    labelName: z.string().optional(),
    labelIcon: z.string().optional(),
    labelDesc: z.string().optional(),
  })
  .optional();

const divePointSchema = z
  .object({
    id: z.union([z.string(), z.number()]).transform((v) => String(v)),
    name: z.string().min(1),
    avatarUrl: z.string().optional(),
    type: z.string().optional(),
    depthMeters: z.string().optional(),
    methodInwater: z.string().optional(),
    desc: z.string().optional(),
    description: z.string().optional(),
    detailUrl: z.string().optional(),
    area: z.string().optional(),
    section: z.string().optional(),
  })
  .passthrough();

const pictureSchema = z
  .object({
    imageUrl: z.string().optional(),
    image_url: z.string().optional(),
    thumbUrl: z.string().optional(),
    thumb_url: z.string().optional(),
    title: z.string().optional(),
    description: z.string().optional(),
  })
  .passthrough();

const diveSiteInputSchema = z
  .object({
    continent: continentSchema,
    country: continentSchema,
    region: z.object({
      id: numericString,
      name: z.string().min(1),
      nameEn: z.string().optional(),
      breadcrumbs: z.array(z.string()).optional(),
    }),
    location: locationSchema,
    labels: z.array(labelSchema).optional(),
    description: z.string().optional(),
    aliasNames: z.string().optional(),
    bestSeasons: z.array(z.any()).optional(),
    jetLag: z.string().optional(),
    languages: z.array(z.string()).optional(),
    difficulty: z.string().optional(),
    features: z.string().optional(),
    visibilityMeters: z.string().optional(),
    waterFlow: z.string().optional(),
    costs: z.string().optional(),
    traffic: z.string().optional(),
    divePoints: z.array(divePointSchema).optional(),
    pictures: z.array(pictureSchema).optional(),
    intro: z.object({
      contentHtml: z.string().optional(),
      hero: z.object({}).optional(),
    }).optional(),
  })
  .passthrough();

const payloadSchema = z.union([
  diveSiteInputSchema.array(),
  z.object({ records: diveSiteInputSchema.array() }),
  z.object({ data: diveSiteInputSchema.array() }),
  diveSiteInputSchema,
]);

const toNullableNumber = (value) => {
  if (value === null || value === undefined) return null;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
};

const normalizeDiveSite = (item) => {
  const latitude = toNullableNumber(item.location?.latitude ?? item.location?.lat);
  const longitude = toNullableNumber(
    item.location?.longitude ?? item.location?.lng ?? item.location?.lon,
  );

  return {
    id: item.region.id,
    name: item.region.name,
    nameEn: item.region?.nameEn ?? item.region?.name_en ?? null,
    continentId: item.continent?.id ?? null,
    continentName: item.continent?.name ?? null,
    countryId: item.country?.id ?? null,
    countryName: item.country?.name ?? null,
    latitude,
    longitude,
    aliasNames: item.aliasNames ?? item.alias_names ?? null,
    businessLabel: item.businessLabel ?? item.business_label ?? null,
    coverImageUrl: item.coverImageUrl ?? item.cover_image_url ?? (item.pictures && item.pictures.length > 0 ? item.pictures[0].imageUrl : null),
    thumbnailImageUrls: item.thumbnailImageUrls ?? item.thumbnail_image_urls ?? (item.pictures ? item.pictures.map(p => p.thumbUrl || p.thumb_url).filter(Boolean) : null),
    description: item.description ?? null,
    detail: item.intro?.contentHtml ?? null,
    bestSeasons: item.bestSeasons ?? item.best_seasons ?? null,
    rainSeasons: item.rainSeasons ?? item.rain_seasons ?? null,
    jetLag: item.jetLag ?? item.jet_lag ?? null,
    languages: item.languages ?? null,
    difficulty: item.difficulty ?? null,
    features: item.features ?? null,
    visibilityMeters: item.visibilityMeters ?? item.visibility_meters ?? null,
    waterFlow: item.waterFlow ?? item.water_flow ?? null,
    costs: item.costs ?? null,
    traffic: item.traffic ?? null,
    rawPayload: item.region?.breadcrumbs ?? null
  };
};

const extractRecords = (payload) => {
  if (Array.isArray(payload)) {
    return payload;
  }
  if (Array.isArray(payload?.records)) {
    return payload.records;
  }
  if (Array.isArray(payload?.data)) {
    return payload.data;
  }
  return [payload];
};

const saveDiveSites = async (payload) => {
  const parsed = payloadSchema.parse(payload);
  const records = extractRecords(parsed);

  const stats = {
    total: records.length,
    success: 0,
    failed: 0,
    errors: [],
    divePointsSaved: 0,
    picturesSaved: 0,
    labelsSaved: 0,
  };

  for (const record of records) {
    try {
      const normalized = normalizeDiveSite(record);
      
      // 处理 labels 数组，获取 label_ids（转换为数字数组）并增量更新 labels 表
      let labelIds = [];
      if (record.labels && Array.isArray(record.labels) && record.labels.length > 0) {
        const { generateLabelId, upsertLabel } = require('../repositories/labelRepository');
        labelIds = [];
        
        for (const label of record.labels) {
          try {
            const labelId = generateLabelId(label);
            if (!labelId) continue;
            
            // 增量新增：将 label 插入 labels 表（ON DUPLICATE KEY UPDATE 会自动处理重复）
            await upsertLabel(label);
            
            // 尝试转换为数字，如果失败则跳过（只存储数字类型的 id）
            const numId = Number(labelId);
            if (Number.isFinite(numId) && !isNaN(numId)) {
              labelIds.push(numId);
            }
          } catch (error) {
            console.error(`处理 label 失败:`, label, error.message);
          }
        }
        
        stats.labelsSaved += record.labels.length;
      }
      normalized.labelIds = labelIds;

      // 先保存 dive_site（这样外键才能引用）
      await upsertDiveSite(normalized);

      // 处理 divePoints 数组，计算数量（必须在 dive_site 保存后）
      let pointsCount = 0;
      if (record.divePoints && Array.isArray(record.divePoints) && record.divePoints.length > 0) {
        await upsertDivePoints(record.divePoints, normalized.id);
        pointsCount = record.divePoints.length;
        stats.divePointsSaved += pointsCount;
      }
      normalized.points = pointsCount;

      // 更新 dive_site 的 points 数量
      if (pointsCount > 0) {
        await upsertDiveSite(normalized);
      }

      // 处理 pictures 数组
      if (record.pictures && Array.isArray(record.pictures) && record.pictures.length > 0) {
        await upsertDiveSitePictures(record.pictures, normalized.id);
        stats.picturesSaved += record.pictures.length;
      }

      stats.success += 1;
    } catch (error) {
      stats.failed += 1;
      stats.errors.push({
        record: record?.region?.id ?? 'unknown',
        message: error.message,
      });
    }
  }

  return stats;
};

module.exports = {
  saveDiveSites,
};

