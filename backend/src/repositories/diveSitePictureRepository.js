const { pool } = require('../db/pool');

const DELETE_PICTURES_SQL = `DELETE FROM dive_site_pictures WHERE dive_site_id = ?`;

const INSERT_PICTURE_SQL = `
  INSERT INTO dive_site_pictures (
    dive_site_id,
    image_url,
    thumb_url,
    title,
    description,
    display_order
  ) VALUES (?, ?, ?, ?, ?, ?)
`;

const upsertDiveSitePictures = async (pictures, diveSiteId) => {
  if (!Array.isArray(pictures) || pictures.length === 0) {
    return;
  }

  // 先删除该 dive_site 的所有旧图片
  await pool.execute(DELETE_PICTURES_SQL, [diveSiteId]);

  // 批量插入新图片
  for (let i = 0; i < pictures.length; i++) {
    const pic = pictures[i];
    const values = [
      diveSiteId,
      pic.imageUrl || pic.image_url || '',
      pic.thumbUrl || pic.thumb_url || null,
      pic.title || null,
      pic.description || null,
      i, // 使用索引作为 display_order
    ];

    await pool.execute(INSERT_PICTURE_SQL, values);
  }
};

module.exports = {
  upsertDiveSitePictures,
};

