const { pool } = require('../db/pool');

const buildInsertSql = (count) => {
  const placeholders = Array.from({ length: count }, () => '(?, ?, ?, ?, ?, ?, ?)').join(', ');
  return `
    INSERT INTO regions (
      id,
      name,
      name_en,
      level,
      parent_id,
      url,
      metadata
    ) VALUES ${placeholders}
    ON DUPLICATE KEY UPDATE
      name = VALUES(name),
      name_en = VALUES(name_en),
      level = VALUES(level),
      parent_id = VALUES(parent_id),
      url = VALUES(url),
      metadata = VALUES(metadata),
      updated_at = CURRENT_TIMESTAMP
  `;
};

const upsertRegions = async (regions) => {
  if (!Array.isArray(regions) || regions.length === 0) {
    return;
  }

  const sql = buildInsertSql(regions.length);
  const values = [];

  for (const region of regions) {
    values.push(
      region.id,
      region.name,
      region.nameEn || null,
      region.level || 'region',
      region.parentId || null,
      region.url || null,
      region.metadata ? JSON.stringify(region.metadata) : null,
    );
  }

  await pool.query(sql, values);
};

module.exports = {
  upsertRegions,
};


