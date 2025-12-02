const { pool } = require('../db/pool');

const UPSERT_SQL = `
    INSERT INTO fishes (
        id,
        type_id,
        type_name,
        name_cn,
        name_en,
        image_url,
        detail_link,
        dive_sites,
        alias_names 
    )VALUES (
        ?, ?, ?, ?, ?, ?, ?, ?, ?
    )ON DUPLICATE KEY UPDATE
        id = VALUES(id),
        type_id = VALUES(type_id),
        type_name = VALUES(type_name),
        name_cn = VALUES(name_cn),
        name_en = VALUES(name_en),
        image_url = VALUES(image_url),
        detail_link = VALUES(detail_link),
        dive_sites = VALUES(dive_sites),        
        alias_names = VALUES(alias_names),       
        updated_at = CURRENT_TIMESTAMP
`;

const UPDATE_SQL = `
    UPDATE fishes SET
      image_list = ?,
      scientific_name = ?,
      depth = ?,
      description = ?,
      updated_at = CURRENT_TIMESTAMP
    WHERE id = ?
`

const upsertFish = async (payload) => {  
  const values = [
    payload.id,
    payload.typeId,
    payload.typeName,
    payload.nameCn,
    payload.nameEn || null,
    payload.imageUrl || null,
    payload.detailLink || null,
    payload.diveSites ? JSON.stringify(payload.diveSites) : null,
    (payload.aliasNames && payload.aliasNames.length > 0) ? JSON.stringify(payload.aliasNames) : null,
  ];
  await pool.execute(UPSERT_SQL, values);
};

const updateFishDetails = async (id, details) => {  
  console.log(id, details)
  const values = [
    details.imageList ? JSON.stringify(details.imageList) : null,
    details.scientificName || null,
    details.depth || null,
    details.desc || null,
    String(id),
  ];


  await pool.execute(UPDATE_SQL, values);
}

module.exports = {
    upsertFish,
    updateFishDetails
}