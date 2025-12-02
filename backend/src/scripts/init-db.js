const path = require('node:path');
const dotenv = require('dotenv');
const fs = require('fs');
const mysql = require('mysql2/promise');

const envPath = path.resolve(__dirname, '../../.env');
dotenv.config({ path: envPath });

const config = {
  host: process.env.MYSQL_HOST || '127.0.0.1',
  port: Number(process.env.MYSQL_PORT) || 3306,
  user: process.env.MYSQL_USER || 'root',
  password: process.env.MYSQL_PASSWORD || '',
  database: process.env.MYSQL_DATABASE || 'hellodive',
};

const createDiveSitesTableSQL = `
CREATE TABLE IF NOT EXISTS dive_sites (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  name_en VARCHAR(255) NULL,
  continent_id VARCHAR(64) NULL,
  continent_name VARCHAR(255) NULL,
  country_id VARCHAR(64) NULL,
  country_name VARCHAR(255) NULL,
  latitude DECIMAL(10,7) NULL,
  longitude DECIMAL(10,7) NULL,
  labels JSON NULL,
  points INT DEFAULT 0,
  alias_names JSON NULL,
  business_label VARCHAR(255) NULL,
  cover_image_url VARCHAR(512) NULL,
  thumbnail_image_urls JSON NULL,
  description TEXT NULL,
  detail TEXT NULL,
  best_seasons JSON NULL,
  rain_seasons JSON NULL,
  jet_lag VARCHAR(255) NULL,
  languages JSON NULL,
  difficulty VARCHAR(255) NULL,
  features TEXT NULL,
  visibility_meters VARCHAR(255) NULL,
  water_flow VARCHAR(255) NULL,
  costs TEXT NULL,
  traffic TEXT NULL,
  raw_payload JSON NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

// const createRegionsTableSQL = `
// CREATE TABLE IF NOT EXISTS regions (
//   id VARCHAR(64) PRIMARY KEY,
//   name VARCHAR(255) NOT NULL,
//   name_en VARCHAR(255) NULL,
//   level VARCHAR(32) NOT NULL,
//   parent_id VARCHAR(64) NULL,
//   url VARCHAR(512) NULL,
//   metadata JSON NULL,
//   created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
//   updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
//   INDEX idx_regions_parent_id (parent_id),
//   CONSTRAINT fk_regions_parent FOREIGN KEY (parent_id) REFERENCES regions(id) ON DELETE SET NULL
// ) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
// `;

const createDivePointsTableSQL = `
CREATE TABLE IF NOT EXISTS dive_points (
  id VARCHAR(64) PRIMARY KEY,
  dive_site_id VARCHAR(64) NOT NULL,
  name VARCHAR(255) NOT NULL,
  avatar_url VARCHAR(512) NULL,
  type VARCHAR(255) NULL,
  depth_meters VARCHAR(255) NULL,
  method_inwater VARCHAR(255) NULL,
  description TEXT NULL,
  detail_url VARCHAR(512) NULL,
  area VARCHAR(255) NULL,
  section VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_dive_site_id (dive_site_id),
  FOREIGN KEY (dive_site_id) REFERENCES dive_sites(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const createDiveSitePicturesTableSQL = `
CREATE TABLE IF NOT EXISTS dive_site_pictures (
  id INT AUTO_INCREMENT PRIMARY KEY,
  dive_site_id VARCHAR(64) NOT NULL,
  image_url VARCHAR(512) NOT NULL,
  thumb_url VARCHAR(512) NULL,
  title VARCHAR(255) NULL,
  description TEXT NULL,
  display_order INT DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_dive_site_id (dive_site_id),
  FOREIGN KEY (dive_site_id) REFERENCES dive_sites(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const createLabelsTableSQL = `
CREATE TABLE IF NOT EXISTS labels (
  id VARCHAR(64) PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  icon VARCHAR(512) NULL,
  description TEXT NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY uk_name (name)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const createCitysTableSQL = `
CREATE TABLE IF NOT EXISTS citys (
  id VARCHAR(64) PRIMARY KEY,
  continent_id VARCHAR(64) NOT NULL,
  continent_name VARCHAR(255) NOT NULL,
  country_id VARCHAR(64) NOT NULL,
  country_name VARCHAR(255) NOT NULL,
  city_cn VARCHAR(255) NOT NULL,
  city_en VARCHAR(255) NULL,
  city_name_extra VARCHAR(255) NULL,
  url VARCHAR(512) NOT NULL,
  img VARCHAR(512) NULL,
  alias_names JSON NULL,
  recommand_reason VARCHAR(255) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  INDEX idx_continent_id (continent_id),
  INDEX idx_country_id (country_id),
  INDEX idx_city_cn (city_cn)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`;

const createFishesTableSQL = `
  CREATE TABLE IF NOT EXISTS fishes (
    id VARCHAR(64) PRIMARY KEY,
    type_id VARCHAR(64) NOT NULL,
    type_name VARCHAR(255) NOT NULL,
    name_cn VARCHAR(255) NOT NULL,
    name_en VARCHAR(255) NULL,
    image_url VARCHAR(512) NULL,
    detail_link VARCHAR(512) NULL,
    dive_sites JSON NULL,
    alias_names JSON NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
`

// 检查列是否存在
async function columnExists(connection, tableName, columnName) {
  try {
    const [rows] = await connection.query(
      `SELECT COUNT(*) as count 
       FROM INFORMATION_SCHEMA.COLUMNS 
       WHERE TABLE_SCHEMA = ? 
       AND TABLE_NAME = ? 
       AND COLUMN_NAME = ?`,
      [config.database, tableName, columnName]
    );
    return rows[0].count > 0;
  } catch (error) {
    return false;
  }
}

// 检查表是否存在
async function tableExists(connection, tableName) {
  try {
    const [rows] = await connection.query(
      `SELECT COUNT(*) as count 
       FROM INFORMATION_SCHEMA.TABLES 
       WHERE TABLE_SCHEMA = ? 
       AND TABLE_NAME = ?`,
      [config.database, tableName]
    );
    return rows[0].count > 0;
  } catch (error) {
    return false;
  }
}

async function initDatabase() {
  let connection;
  try {
    // 先连接但不指定数据库，用于创建数据库
    connection = await mysql.createConnection({
      host: config.host,
      port: config.port,
      user: config.user,
      password: config.password,
    });

    // 创建数据库（如果不存在）
    await connection.query(
      `CREATE DATABASE IF NOT EXISTS \`${config.database}\` DEFAULT CHARACTER SET utf8mb4 DEFAULT COLLATE utf8mb4_unicode_ci`
    );
    console.log(`✓ 数据库 ${config.database} 已准备就绪`);

    // 切换到目标数据库
    await connection.query(`USE \`${config.database}\``);

    // 创建或更新 dive_sites 表
    await connection.query(createDiveSitesTableSQL);
    console.log(`✓ 表 dive_sites 已创建或已存在`);
    
    // 创建 regions 表
    //await connection.query(createRegionsTableSQL);
    //console.log(`✓ 表 regions 已创建或已存在`);

    // 更新 dive_sites 表结构
    const diveSitesExists = await tableExists(connection, 'dive_sites');
    if (diveSitesExists) {
      // 检查并添加新字段（如果不存在）
      const newFields = [
        { name: 'name_en', sql: 'ADD COLUMN name_en VARCHAR(255) NULL AFTER name' },
        { name: 'labels', sql: 'ADD COLUMN labels JSON NULL AFTER longitude' },
        { name: 'points', sql: 'ADD COLUMN points INT DEFAULT 0 AFTER labels' },
        { name: 'alias_names', sql: 'ADD COLUMN alias_names JSON NULL AFTER points' },
        { name: 'business_label', sql: 'ADD COLUMN business_label VARCHAR(255) NULL AFTER alias_names' },
        { name: 'cover_image_url', sql: 'ADD COLUMN cover_image_url VARCHAR(512) NULL AFTER business_label' },
        { name: 'thumbnail_image_urls', sql: 'ADD COLUMN thumbnail_image_urls JSON NULL AFTER cover_image_url' },
        { name: 'detail', sql: 'ADD COLUMN detail TEXT NULL AFTER description' },
        { name: 'rain_seasons', sql: 'ADD COLUMN rain_seasons JSON NULL AFTER best_seasons' },
      ];

      for (const field of newFields) {
        if (!(await columnExists(connection, 'dive_sites', field.name))) {
          await connection.query(`ALTER TABLE dive_sites ${field.sql}`);
          console.log(`  → 已添加字段: dive_sites.${field.name}`);
        }
      }
    }

    // 删除 dive_site_labels 表（如果存在）
    if (await tableExists(connection, 'dive_site_labels')) {
      await connection.query(`DROP TABLE IF EXISTS dive_site_labels`);
      console.log(`  → 已删除表: dive_site_labels`);
    }

    // 创建 dive_points 表
    await connection.query(createDivePointsTableSQL);
    console.log(`✓ 表 dive_points 已创建或已存在`);

    // 创建 dive_site_pictures 表
    await connection.query(createDiveSitePicturesTableSQL);
    console.log(`✓ 表 dive_site_pictures 已创建或已存在`);

    // 创建 labels 表
    await connection.query(createLabelsTableSQL);
    console.log(`✓ 表 labels 已创建或已存在`);

    // 创建 citys 表
    await connection.query(createCitysTableSQL);
    console.log(`✓ 表 citys 已创建或已存在`);

    // 如果表已存在，确保 city_name_extra 字段存在（向后兼容）
    if (await tableExists(connection, 'citys')) {
      if (!(await columnExists(connection, 'citys', 'city_name_extra'))) {
        await connection.query(`ALTER TABLE citys ADD COLUMN city_name_extra VARCHAR(255) NULL AFTER city_en`);
        console.log(`  → 已添加字段: citys.city_name_extra`);
      }
    }

    // 创建 fishes 表
    await connection.query(createFishesTableSQL);
    console.log(`✓ 表 fishes 已创建或已存在`);

    console.log('\n数据库初始化完成！');
  } catch (error) {
    console.error('数据库初始化失败:', error.message);
    process.exit(1);
  } finally {
    if (connection) {
      await connection.end();
    }
  }
}

initDatabase();

