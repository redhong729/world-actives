const { pool } = require('../db/pool');

const UPSERT_LABEL_SQL = `
  INSERT INTO labels (
    id,
    name,
    icon,
    description
  ) VALUES (?, ?, ?, ?)
  ON DUPLICATE KEY UPDATE
    name = VALUES(name),
    icon = VALUES(icon),
    description = VALUES(description),
    updated_at = CURRENT_TIMESTAMP
`;

const DELETE_DIVE_SITE_LABELS_SQL = `DELETE FROM dive_site_labels WHERE dive_site_id = ?`;

const INSERT_DIVE_SITE_LABEL_SQL = `
  INSERT INTO dive_site_labels (
    dive_site_id,
    label_id
  ) VALUES (?, ?)
  ON DUPLICATE KEY UPDATE dive_site_id = dive_site_id
`;

// 从 icon 路径提取 label id，例如 "/weixin/xcxImg/ts_1.png" -> "1"
const extractLabelId = (icon) => {
  if (!icon) return null;
  const match = icon.match(/ts[_\s]*(\d+)/i);
  return match ? match[1] : null;
};

// 生成 label id（优先使用 icon 中的 id，否则使用 name 的 hash）
const generateLabelId = (label) => {
  const iconId = extractLabelId(label.labelIcon || label.icon);
  if (iconId) {
    return iconId;
  }
  // 如果没有 icon id，使用 name 的简单 hash
  const name = label.labelName || label.name || '';
  return name ? `label_${name}` : null;
};

const upsertLabel = async (label) => {
  const labelId = generateLabelId(label);
  if (!labelId) {
    throw new Error('无法生成 label id');
  }

  const values = [
    labelId,
    label.labelName || label.name || '',
    label.labelIcon || label.icon || null,
    label.labelDesc || label.description || null,
  ];

  await pool.execute(UPSERT_LABEL_SQL, values);
  return labelId;
};

const upsertDiveSiteLabels = async (labels, diveSiteId) => {
  if (!Array.isArray(labels) || labels.length === 0) {
    return;
  }

  // 先删除该 dive_site 的所有旧标签关联
  await pool.execute(DELETE_DIVE_SITE_LABELS_SQL, [diveSiteId]);

  // 插入标签和关联
  for (const label of labels) {
    try {
      const labelId = await upsertLabel(label);
      // 创建关联
      await pool.execute(INSERT_DIVE_SITE_LABEL_SQL, [diveSiteId, labelId]);
    } catch (error) {
      console.error(`处理 label 失败:`, label, error.message);
    }
  }
};

const getLabels = async() => {
  let GET_SQL = `
      SELECT 
        *
      FROM labels      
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
  upsertLabel,
  upsertDiveSiteLabels,
  extractLabelId,
  generateLabelId,
  getLabels
};

