const { z } = require('zod');
const { upsertFish, updateFishDetails } = require('../repositories/fishRepository');

const diveSiteSchema = z.object({
  id: z.string(),
  name: z.string()
});

const fishSchema = z.object({
    id: z.string().or(z.number()).transform(v => String(v)),
    typeId: z.string().or(z.number()),
    typeName: z.string(),
    nameCn: z.string(),
    nameEn: z.string().optional().nullable(),
    imageUrl: z.string().optional().nullable(),
    detailLink: z.string(),
    diveSites: z.array(diveSiteSchema).optional().nullable(),
    aliasNames: z.array(z.string()).optional().nullable(),
}).passthrough();

const normalizeFish = (item) => {
    return {
        id: String(item.id),
        typeId: String(item.typeId),
        typeName: String(item.typeName),
        nameCn: String(item.nameCn),
        nameEn: item.nameEn || null,
        imageUrl: item.image || null,
        detailLink: item.detailLink || null,
        diveSites: item.diveSites || null,
        aliasNames: item.aliasNames || null,
    }
}

const saveFish = async (payload) => {
    const records = Array.isArray(payload) ? payload : [payload];

    const stats = {
        total: records.length,
        success: 0,
        failed: 0,
        errors: [],
    };

  for (const record of records) {              
     
    try {
      const parsed = fishSchema.parse(record);                
      const normalized = normalizeFish(parsed);      
      await upsertFish(normalized);
      stats.success += 1;
    } catch (error) {
      console.log('保存鱼类数据失败:', error);
      stats.failed += 1;
      stats.errors.push({
        record: record?.id ?? 'unknown',
        message: error.message,
      });
    }
  }
  
  return stats;
}

const updateFish = async (payload) => {
  const records = Array.isArray(payload) ? payload : [payload];
  const stats = {
      total: records.length,
      success: 0,
      failed: 0,
      errors: [],
  };

  for (const record of records) {                   
    try {   
      await updateFishDetails(record.id, record);
      stats.success += 1;
    } catch (error) {
      console.log('保存鱼类数据失败:', error);
      stats.failed += 1;
      stats.errors.push({
        record: record?.id ?? 'unknown',
        message: error.message,
      });
    }
  }
  
  return stats;
}

module.exports = {
  saveFish,
  updateFish
};