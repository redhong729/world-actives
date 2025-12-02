const fs = require('node:fs/promises');
const path = require('node:path');
const config = require('../config');
const { saveDiveSites } = require('../services/diveSiteService');


const DEFAULT_DATASET_DIR = path.resolve(
  __dirname,
  '../../frontend/storage/datasets/default',
);

const main = async () => {
  const datasetDir = config.datasetDir || DEFAULT_DATASET_DIR;
  const entries = await fs.readdir(datasetDir);
  const payload = [];

  for (const entry of entries) {
    if (!entry.endsWith('.json')) continue;
    const filePath = path.join(datasetDir, entry);
    const raw = await fs.readFile(filePath, 'utf-8');
    try {
      const parsed = JSON.parse(raw);
      payload.push(parsed);
    } catch (error) {
      console.error(`解析失败: ${filePath}`, error.message);
    }
  }

  if (payload.length === 0) {
    console.warn('未找到任何 JSON 数据');
    return;
  }

  const diveSitePayload = payload.filter(
    (item) => {
     return item?.region?.id || Array.isArray(item?.records) || Array.isArray(item?.data)
    }); 

  // 按 region id 合并对象，防止重复和冲突
  const mergedByRegionId = new Map();
  
  for (const item of diveSitePayload) {
    const regionId = item?.region?.id;
    if (!regionId) continue;

    const existing = mergedByRegionId.get(String(regionId)) || {};
    
    // 深度合并：对于 intro, divePoints, pictures 等特殊字段做对象/数组合并
    const merged = { ...existing };
    
    for (const key of Object.keys(item)) {
      if (key === 'intro') {
        // intro 是对象，合并其属性（新值优先）
        if (item.intro && typeof item.intro === 'object') {
          merged.intro = { ...(existing.intro || {}), ...item.intro };
        }
      } else if (key === 'divePoints' || key === 'pictures') {
        // 数组字段：优先使用新值（如果存在）
        if (Array.isArray(item[key]) && item[key].length > 0) {
          merged[key] = item[key];
        }
      } else if (item[key] !== undefined && item[key] !== null) {
        // 其他字段：新值覆盖旧值
        merged[key] = item[key];
      }
    }
    
    mergedByRegionId.set(String(regionId), merged);
  }

  // 转换为数组
  const mergedDiveSitePayload = Array.from(mergedByRegionId.values());
  console.log(`合并后的潜点数据: ${diveSitePayload.length} -> ${mergedDiveSitePayload.length}`);

  const diveSiteResult = await saveDiveSites(mergedDiveSitePayload);
  
  console.log('潜点数据导入完成', diveSiteResult);
};

main().catch((error) => {
  console.error('导入过程发生错误', error);
  process.exitCode = 1;
});

