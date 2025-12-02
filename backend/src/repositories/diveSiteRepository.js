const { pool } = require('../db/pool');

const UPSERT_SQL = `
  INSERT INTO dive_sites (
    id,
    name,
    name_en,
    continent_id,
    continent_name,
    country_id,
    country_name,
    latitude,
    longitude,
    labels,
    points,
    alias_names,
    business_label,
    cover_image_url,
    thumbnail_image_urls,
    description,
    detail,
    best_seasons,
    rain_seasons,
    jet_lag,
    languages,
    difficulty,
    features,
    visibility_meters,
    water_flow,
    costs,
    traffic,
    raw_payload
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
  )
  ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    name_en = VALUES(name_en),
    continent_id = VALUES(continent_id),
    continent_name = VALUES(continent_name),
    country_id = VALUES(country_id),
    country_name = VALUES(country_name),
    latitude = VALUES(latitude),
    longitude = VALUES(longitude),
    labels = VALUES(labels),
    points = VALUES(points),
    alias_names = VALUES(alias_names),
    business_label = VALUES(business_label),
    cover_image_url = VALUES(cover_image_url),
    thumbnail_image_urls = VALUES(thumbnail_image_urls),
    description = VALUES(description),
    detail = VALUES(detail),
    best_seasons = VALUES(best_seasons),
    rain_seasons = VALUES(rain_seasons),
    jet_lag = VALUES(jet_lag),
    languages = VALUES(languages),
    difficulty = VALUES(difficulty),
    features = VALUES(features),
    visibility_meters = VALUES(visibility_meters),
    water_flow = VALUES(water_flow),
    costs = VALUES(costs),
    traffic = VALUES(traffic),
    raw_payload = VALUES(raw_payload),
    updated_at = CURRENT_TIMESTAMP
`;

const upsertDiveSite = async (payload) => {
  const values = [
    payload.id,
    payload.name,
    payload.nameEn || null,
    payload.continentId,
    payload.continentName,
    payload.countryId,
    payload.countryName,
    payload.latitude,
    payload.longitude,
    payload.labelIds ? JSON.stringify(payload.labelIds) : null,
    payload.points || 0,
    payload.aliasNames ? JSON.stringify(payload.aliasNames) : null,
    payload.businessLabel || null,
    payload.coverImageUrl || null,
    payload.thumbnailImageUrls ? JSON.stringify(payload.thumbnailImageUrls) : null,
    payload.description,
    payload.detail || null,
    payload.bestSeasons ? JSON.stringify(payload.bestSeasons) : null,
    payload.rainSeasons ? JSON.stringify(payload.rainSeasons) : null,
    payload.jetLag,
    payload.languages ? JSON.stringify(payload.languages) : null,
    payload.difficulty,
    payload.features,
    payload.visibilityMeters,
    payload.waterFlow,
    payload.costs,
    payload.traffic,
    payload.rawPayload ? JSON.stringify(payload.rawPayload) : null,
  ];

  await pool.execute(UPSERT_SQL, values);
};

const getDiveSiteById = async (id) => {
  const GET_SQL = `
    SELECT * FROM dive_sites WHERE id = ?
  `;
  const [rows] = await pool.execute(GET_SQL, [id]);
  
  if (rows.length === 0) {
    return null;
  }

  const row = rows[0];
  
  // 安全的 JSON 解析辅助函数
  const safeJsonParse = (str) => {
    if (!str) return null;
    try {
      const parsed = typeof str === 'string' ? JSON.parse(str) : str;
      return parsed;
    } catch (e) {
      console.warn('Failed to parse JSON:', str, e.message);
      return null;
    }
  };
  
  // 规范化输出：只保留驼峰命名字段，去除重复的下划线字段
  return {
    id: row.id,
    name: row.name,
    nameEn: row.name_en,
    continentId: row.continent_id,
    continentName: row.continent_name,
    countryId: row.country_id,
    countryName: row.country_name,
    latitude: row.latitude,
    longitude: row.longitude,
    labels: safeJsonParse(row.labels),
    points: row.points,
    aliasNames: safeJsonParse(row.alias_names),
    businessLabel: row.business_label,
    coverImageUrl: row.cover_image_url,
    thumbnailImageUrls: safeJsonParse(row.thumbnail_image_urls),
    description: row.description,
    detail: row.detail,
    bestSeasons: safeJsonParse(row.best_seasons),
    rainSeasons: safeJsonParse(row.rain_seasons),
    jetLag: row.jet_lag,
    languages: safeJsonParse(row.languages),
    difficulty: row.difficulty,
    features: row.features,
    visibilityMeters: row.visibility_meters,
    waterFlow: row.water_flow,
    costs: row.costs,
    traffic: row.traffic,
    rawPayload: safeJsonParse(row.raw_payload),
    createdAt: row.created_at,
    updatedAt: row.updated_at,
  };
};

const getDiveSites = async (payload) => {
  const { continent_id, country_id, label_ids } = payload
  let GET_SQL = `
    SELECT * FROM dive_sites WHERE 1 = 1
  `;
  const params = [];

  if (country_id) {
    GET_SQL += ` AND country_id = ?`;
    params.push(country_id);
  }
  if (continent_id) {
    GET_SQL += ` AND continent_id = ?`;
    params.push(continent_id);
  }
  if(label_ids){
    const labels = label_ids.split(',').map(Number)
    GET_SQL += ` AND JSON_OVERLAPS(labels, ?)`
    params.push(JSON.stringify(labels))
  }

  GET_SQL += ` ORDER BY id DESC`;

  const [rows] = await pool.execute(GET_SQL, params);

  if (rows.length === 0) {
    return null;
  }
  
  // 规范化输出
  return {
    list: rows,
    count: rows.length,    
  }
}

module.exports = {
  upsertDiveSite,
  getDiveSiteById,
  getDiveSites
};

