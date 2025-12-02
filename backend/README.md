# Backend 服务

该 Node.js 服务用于接收 `frontend` 爬虫产出的 JSON 数据，并写入 MySQL。

## 快速开始

1. 复制环境变量模版
   ```bash
   cd /Users/redhong/works/vue3-crawlee-project/backend
   cp env.sample .env
   ```
   根据实际 MySQL 连接信息修改 `.env`。

2. 初始化数据库
   ```bash
   mysql -u root -p < sql/schema.sql
   ```

3. 启动服务
   ```bash
   npm install
   npm run dev
   ```
   默认监听 `http://localhost:4000`。

## API

### POST `/api/dive-sites`

请求体可为单条或多条记录：

```json
{
  "records": [
    {
      "continent": { "id": "17", "name": "欧洲" },
      "country": { "id": "52", "name": "俄罗斯" },
      "region": { "id": "74", "name": "贝加尔湖" },
      "location": { "latitude": 53.5587, "longitude": 108.16499 },
      "labels": [],
      "description": "……"
    }
  ]
}
```

返回示例：

```json
{
  "message": "爬虫数据写入成功",
  "result": { "total": 1, "success": 1, "failed": 0, "errors": [] }
}
```

## 批量导入本地 dataset

在 backend 目录下执行：

```bash
node src/scripts/import-local-dataset.js
```

脚本默认读取 `frontend/storage/datasets/default`，也可在 `.env` 中设置 `DATASET_DIR` 自定义路径。

