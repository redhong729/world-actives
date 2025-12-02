const fs = require('node:fs/promises');
const path = require('node:path');
const config = require('../config');
const { updateFish } = require('../services/fishService');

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

    const fishPayload = payload.filter(item => item?.id)
    const mergedById = new Map()

    for (const item of fishPayload) {
        const fishId = item?.id;
        if (!fishId) continue;

        const existing = mergedById.get(String(fishId)) || {};                
        const merged = { ...existing };

        for (const key of Object.keys(item)) {
            if (key === 'aliasNames' || key === 'diveSites') {
                // 数组字段：优先使用新值（如果存在）
                if (Array.isArray(item[key]) && item[key].length > 0) {
                    merged[key] = item[key];
                }
            } else if (item[key] !== undefined && item[key] !== null) {
                // 其他字段：新值覆盖旧值
                merged[key] = item[key];
            }
        }

        mergedById.set(String(fishId), merged);
    }


    const mergedFishPayload = Array.from(mergedById.values());
    console.log(`合并后的潜点数据: ${fishPayload.length} -> ${mergedFishPayload.length}`);

   await updateFish(mergedFishPayload);
    
    console.log('潜点数据导入完成');

}

main().catch((error) => {
  console.error('导入过程发生错误', error);
  process.exitCode = 1;
});