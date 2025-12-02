const { pool } = require('../db/pool');

const UPSERT_SQL = `
  INSERT INTO citys (
    id,
    continent_id,
    continent_name,
    country_id,
    country_name,
    city_cn,
    city_en,
    city_name_extra,
    url,
    img,
    alias_names,
    recommand_reason
  ) VALUES (
    ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?
  )
  ON DUPLICATE KEY UPDATE
    continent_id = VALUES(continent_id),
    continent_name = VALUES(continent_name),
    country_id = VALUES(country_id),
    country_name = VALUES(country_name),
    city_cn = VALUES(city_cn),
    city_en = VALUES(city_en),
    city_name_extra = VALUES(city_name_extra),
    url = VALUES(url),
    img = VALUES(img),
    alias_names = VALUES(alias_names),
    recommand_reason = VALUES(recommand_reason),
    updated_at = CURRENT_TIMESTAMP
`;

const upsertCity = async (payload) => {
  const values = [
    payload.id,
    payload.continentId,
    payload.continentName,
    payload.countryId,
    payload.countryName,
    payload.cityCn,
    payload.cityEn || null,
    payload.cityNameExtra || null,
    payload.url,
    payload.img || null,
    payload.aliasNames ? JSON.stringify(payload.aliasNames) : null,
    payload.recommandReason || null,
  ];

  await pool.execute(UPSERT_SQL, values);
};

const getCitys = async(payload) => {
  const { continent_id, country_id } = payload

  let GET_SQL = `
    SELECT * FROM citys WHERE 1 = 1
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

  GET_SQL += ` ORDER BY id DESC`;

  const [rows] = await pool.execute(GET_SQL, params);

  if (rows.length === 0) {
    return null;
  }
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
  
  // 规范化输出
  return {
    list: rows,
    count: rows.length,    
  }
}

const getContinents = async() => {
  let GET_SQL = `
      SELECT 
        continent_name AS cname,
        continent_id AS cid,
        count(*) AS cnumber,
        group_concat(country_id) AS areas
      FROM citys
      GROUP BY continent_name,continent_id
    `;

    const [rows] = await pool.execute(GET_SQL);

    if (rows.length === 0) {
      return null;
    }

    return {
      list: rows,
      count: rows.length,    
    }

}

module.exports = {
  upsertCity,
  getCitys,
  getContinents
};
