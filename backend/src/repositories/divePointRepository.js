const { pool } = require('../db/pool');

const UPSERT_SQL = `
  INSERT INTO dive_points (
    id,
    dive_site_id,
    name,
    avatar_url,
    type,
    depth_meters,
    method_inwater,
    description,
    detail_url,
    area,
    section
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
  )
  ON DUPLICATE KEY UPDATE
    dive_site_id = VALUES(dive_site_id),
    name = VALUES(name),
    avatar_url = VALUES(avatar_url),
    type = VALUES(type),
    depth_meters = VALUES(depth_meters),
    method_inwater = VALUES(method_inwater),
    description = VALUES(description),
    detail_url = VALUES(detail_url),
    area = VALUES(area),
    section = VALUES(section),
    updated_at = CURRENT_TIMESTAMP
`;

const upsertDivePoint = async (payload) => {
  const values = [
    payload.id,
    payload.diveSiteId,
    payload.name,
    payload.avatarUrl || null,
    payload.type || null,
    payload.depthMeters || null,
    payload.methodInwater || null,
    payload.description || null,
    payload.detailUrl || null,
    payload.area || null,
    payload.section || null,
  ];

  await pool.execute(UPSERT_SQL, values);
};

const upsertDivePoints = async (divePoints, diveSiteId) => {
  if (!Array.isArray(divePoints) || divePoints.length === 0) {
    return;
  }

  for (const point of divePoints) {
    const normalized = {
      id: point.id || String(Date.now() + Math.random()),
      diveSiteId,
      name: point.name || '',
      avatarUrl: point.avatarUrl || point.avatar_url,
      type: point.type,
      depthMeters: point.depthMeters || point.depth_meters,
      methodInwater: point.methodInwater || point.method_inwater,
      description: point.desc || point.description,
      detailUrl: point.detailUrl || point.detail_url,
      area: point.area,
      section: point.section,
    };

    await upsertDivePoint(normalized);
  }
};

module.exports = {
  upsertDivePoint,
  upsertDivePoints,
};

