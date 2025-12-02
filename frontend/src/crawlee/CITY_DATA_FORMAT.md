# 城市数据整合格式说明

## 概述
爬虫完成后，会生成包含完整洲-国家-城市对应关系的城市数据。

## 输出文件

### 1. `cities-aggregated.json` - 主要输出文件

包含两种视图：

#### 平铺城市列表（`cities` 字段）
每个城市都包含完整的洲-国家信息：
```json
{
  "id": "6",
  "continentId": "14",
  "continentName": "大洋洲",
  "countryId": "57",
  "countryName": "帕劳",
  "cityCn": "贝里琉岛",
  "cityEN": "Peleliu",
  "url": "/dive/detail/6.html",
  "img": "/uploads/image/2016/0823/20160823015918_2513.JPG",
  "aliasNames": [
    "貝裡琉島",
    "佩莱利乌岛"
  ],
  "recommandReason": "帕劳著名放流潜点",
  "cityNameExtra": "帕劳"
}
```

#### 层级结构（`hierarchy` 字段）
以大洲 → 国家 → 城市的树形结构组织数据，便于按地域筛选。

## 数据字段说明

### City 接口

| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 城市在系统中的唯一ID |
| `continent` | object | 大洲信息 |
| `continent.id` | string | 大洲ID（对应网站 region ID） |
| `continent.name` | string | 大洲名称（如：亚洲、欧洲） |
| `country` | object | 国家/地区信息 |
| `country.id` | string | 国家ID（对应网站 region ID） |
| `country.name` | string | 国家/地区名称 |
| `city` | object | 城市详情 |
| `city.id` | string | 城市ID |
| `city.cityCn` | string | 城市中文名 |
| `city.cityEN` | string | 城市英文名 |
| `city.url` | string | 城市页面相对URL |
| `city.img` | string | 城市缩略图URL |

## 使用示例

### 方式1：查询所有亚洲城市

```typescript
const cities = JSON.parse(fs.readFileSync('cities-aggregated.json', 'utf-8'));
const asiaCities = cities.cities.filter(c => c.continent.name === '亚洲');
```

### 方式2：按大洲查询

```typescript
const hierarchy = cities.hierarchy;
const asia = hierarchy.find(c => c.continent.name === '亚洲');

// 遍历亚洲的所有国家和城市
asia.countries.forEach(country => {
  console.log(`国家: ${country.country.name}`);
  country.cities.forEach(city => {
    console.log(`  城市: ${city.city.cityCn}`);
  });
});
```

### 方式3：查询特定国家的城市

```typescript
const indonesiaCities = cities.cities.filter(c => 
  c.continent.name === '亚洲' && c.country.name === '印尼'
);
```

## 数据来源

- 大洲和国家信息来自初始爬虫页面（`divePointers` 处理器）中的导航菜单
- 每个城市的大洲、国家、城市对应关系来自国家详情页面（`countryDivePoints` 处理器）
- 城市数据自动按名称排序（大洲 → 国家 → 城市）

## 相关函数

在 `utils.ts` 中提供的工具函数：

| 函数 | 说明 |
|------|------|
| `aggregateCityData()` | 从爬虫输出整合所有城市数据，返回平铺数组 |
| `groupCitiesByHierarchy()` | 按大洲-国家分组，返回完整层级结构 |
| `exportCityDataToJSON()` | 导出为 JSON 文件（包含平铺列表和层级结构） |
| `generateCitySummary()` | 生成数据统计报告 |

## 注意事项

1. 所有城市数据都包含完整的洲-国家信息，即使在平铺列表中也可以直接使用
2. 同一个城市不会重复出现，ID 是唯一的
3. 国家和大洲的 ID 对应网站的 region ID，可用于数据验证
4. 如果需要进一步的潜水点详情，可以通过 `city.url` 继续爬虫或调用其他 API

亚洲
https://www.hellodive.com/dive/region/34.html   19  中国
https://www.hellodive.com/dive/region/1.html    30  菲律宾
https://www.hellodive.com/dive/region/4.html    19  印尼
https://www.hellodive.com/dive/region/2.html    16  马来西亚
https://www.hellodive.com/dive/region/3.html    8   泰国
https://www.hellodive.com/dive/region/32.html   4   日本
https://www.hellodive.com/dive/region/31.html   2   韩国
https://www.hellodive.com/dive/region/41.html   4   越南
https://www.hellodive.com/dive/region/37.html   2   马尔代夫
https://www.hellodive.com/dive/region/69.html   1   阿联酋
https://www.hellodive.com/dive/region/56.html   1   文莱
https://www.hellodive.com/dive/region/59.html   1   缅甸
https://www.hellodive.com/dive/region/44.html   4   斯里兰卡
https://www.hellodive.com/dive/region/54.html   1   以色列
https://www.hellodive.com/dive/region/79.html   1   卡塔尔
https://www.hellodive.com/dive/region/80.html   1   科威特
https://www.hellodive.com/dive/region/96.html   1   东帝汶


大洋洲
https://www.hellodive.com/dive/region/20.html   10  澳大利亚
https://www.hellodive.com/dive/region/27.html   9   斐济
https://www.hellodive.com/dive/region/67.html   6   新西兰
https://www.hellodive.com/dive/region/57.html   2   帕劳
https://www.hellodive.com/dive/region/22.html   2   塞班/马里亚纳群岛
https://www.hellodive.com/dive/region/40.html   1   关岛
https://www.hellodive.com/dive/region/26.html   2   汤加
https://www.hellodive.com/dive/region/58.html   1   新喀里多尼亚
https://www.hellodive.com/dive/region/30.html   2   大溪地
https://www.hellodive.com/dive/region/60.html   2   密克罗尼西亚
https://www.hellodive.com/dive/region/50.html   2   瓦努阿图
https://www.hellodive.com/dive/region/94.html   2   库克群岛
https://www.hellodive.com/dive/region/68.html   2   所罗门
https://www.hellodive.com/dive/region/63.html   2   巴布亚新几内亚
https://www.hellodive.com/dive/region/29.html   1   萨摩亚




欧洲
https://www.hellodive.com/dive/region/61.html   3   马耳他
https://www.hellodive.com/dive/region/42.html   3   意大利
https://www.hellodive.com/dive/region/52.html   1   俄罗斯
https://www.hellodive.com/dive/region/23.html   2   希腊
https://www.hellodive.com/dive/region/48.html   1   冰岛
https://www.hellodive.com/dive/region/46.html   1   英国
https://www.hellodive.com/dive/region/73.html   1   挪威
https://www.hellodive.com/dive/region/66.html   1   波兰


北美
https://www.hellodive.com/dive/region/39.html   8   巴哈马
https://www.hellodive.com/dive/region/19.html   1   伯利兹
https://www.hellodive.com/dive/region/25.html   4   墨西哥
https://www.hellodive.com/dive/region/53.html   3   哥斯达黎加
https://www.hellodive.com/dive/region/43.html   1   洪都拉斯
https://www.hellodive.com/dive/region/21.html   1   美国
https://www.hellodive.com/dive/region/65.html   1   加拿大

南美
https://www.hellodive.com/dive/region/24.html   2   厄瓜多尔

非洲
https://www.hellodive.com/dive/region/5.html    1   埃及
https://www.hellodive.com/dive/region/55.html   1   马拉维
https://www.hellodive.com/dive/region/45.html   1   迪拜
https://www.hellodive.com/dive/region/75.html   1   留尼汪
https://www.hellodive.com/dive/region/36.html   1   塞舌尔
https://www.hellodive.com/dive/region/74.html   1   马约特
https://www.hellodive.com/dive/region/62.html   1   毛里求斯
https://www.hellodive.com/dive/region/64.html   1   南非


https://www.hellodive.com/dive/region/71.html   1   南极
https://www.hellodive.com/dive/region/72.html   1   北极

所有潜水地

https://www.hellodive.com/dive/detail/1.html
https://www.hellodive.com/dive/detail/10.html
https://www.hellodive.com/dive/detail/100.html
https://www.hellodive.com/dive/detail/101.html
https://www.hellodive.com/dive/detail/102.html
https://www.hellodive.com/dive/detail/103.html
https://www.hellodive.com/dive/detail/104.html
https://www.hellodive.com/dive/detail/105.html
https://www.hellodive.com/dive/detail/106.html
https://www.hellodive.com/dive/detail/107.html
https://www.hellodive.com/dive/detail/108.html
https://www.hellodive.com/dive/detail/11.html
https://www.hellodive.com/dive/detail/111.html
https://www.hellodive.com/dive/detail/112.html
https://www.hellodive.com/dive/detail/113.html
https://www.hellodive.com/dive/detail/114.html
https://www.hellodive.com/dive/detail/115.html
https://www.hellodive.com/dive/detail/116.html
https://www.hellodive.com/dive/detail/117.html
https://www.hellodive.com/dive/detail/118.html
https://www.hellodive.com/dive/detail/119.html
https://www.hellodive.com/dive/detail/12.html
https://www.hellodive.com/dive/detail/120.html
https://www.hellodive.com/dive/detail/121.html
https://www.hellodive.com/dive/detail/122.html
https://www.hellodive.com/dive/detail/123.html
https://www.hellodive.com/dive/detail/124.html
https://www.hellodive.com/dive/detail/125.html
https://www.hellodive.com/dive/detail/126.html
https://www.hellodive.com/dive/detail/127.html
https://www.hellodive.com/dive/detail/128.html
https://www.hellodive.com/dive/detail/129.html
https://www.hellodive.com/dive/detail/13.html
https://www.hellodive.com/dive/detail/130.html
https://www.hellodive.com/dive/detail/131.html
https://www.hellodive.com/dive/detail/132.html
https://www.hellodive.com/dive/detail/133.html
https://www.hellodive.com/dive/detail/134.html
https://www.hellodive.com/dive/detail/135.html
https://www.hellodive.com/dive/detail/136.html
https://www.hellodive.com/dive/detail/137.html
https://www.hellodive.com/dive/detail/138.html
https://www.hellodive.com/dive/detail/139.html
https://www.hellodive.com/dive/detail/14.html
https://www.hellodive.com/dive/detail/140.html
https://www.hellodive.com/dive/detail/141.html
https://www.hellodive.com/dive/detail/142.html
https://www.hellodive.com/dive/detail/143.html
https://www.hellodive.com/dive/detail/144.html
https://www.hellodive.com/dive/detail/145.html
https://www.hellodive.com/dive/detail/146.html
https://www.hellodive.com/dive/detail/147.html
https://www.hellodive.com/dive/detail/148.html
https://www.hellodive.com/dive/detail/149.html
https://www.hellodive.com/dive/detail/15.html
https://www.hellodive.com/dive/detail/150.html
https://www.hellodive.com/dive/detail/151.html
https://www.hellodive.com/dive/detail/152.html
https://www.hellodive.com/dive/detail/153.html
https://www.hellodive.com/dive/detail/154.html
https://www.hellodive.com/dive/detail/155.html
https://www.hellodive.com/dive/detail/158.html
https://www.hellodive.com/dive/detail/159.html
https://www.hellodive.com/dive/detail/16.html
https://www.hellodive.com/dive/detail/160.html
https://www.hellodive.com/dive/detail/161.html
https://www.hellodive.com/dive/detail/162.html
https://www.hellodive.com/dive/detail/163.html
https://www.hellodive.com/dive/detail/164.html
https://www.hellodive.com/dive/detail/165.html
https://www.hellodive.com/dive/detail/166.html
https://www.hellodive.com/dive/detail/167.html
https://www.hellodive.com/dive/detail/168.html
https://www.hellodive.com/dive/detail/169.html
https://www.hellodive.com/dive/detail/17.html
https://www.hellodive.com/dive/detail/170.html
https://www.hellodive.com/dive/detail/171.html
https://www.hellodive.com/dive/detail/172.html
https://www.hellodive.com/dive/detail/173.html
https://www.hellodive.com/dive/detail/175.html
https://www.hellodive.com/dive/detail/176.html
https://www.hellodive.com/dive/detail/177.html
https://www.hellodive.com/dive/detail/178.html
https://www.hellodive.com/dive/detail/179.html
https://www.hellodive.com/dive/detail/18.html
https://www.hellodive.com/dive/detail/180.html
https://www.hellodive.com/dive/detail/181.html
https://www.hellodive.com/dive/detail/182.html
https://www.hellodive.com/dive/detail/183.html
https://www.hellodive.com/dive/detail/184.html
https://www.hellodive.com/dive/detail/185.html
https://www.hellodive.com/dive/detail/186.html
https://www.hellodive.com/dive/detail/187.html
https://www.hellodive.com/dive/detail/188.html
https://www.hellodive.com/dive/detail/189.html
https://www.hellodive.com/dive/detail/19.html
https://www.hellodive.com/dive/detail/190.html
https://www.hellodive.com/dive/detail/191.html
https://www.hellodive.com/dive/detail/192.html
https://www.hellodive.com/dive/detail/193.html
https://www.hellodive.com/dive/detail/194.html
https://www.hellodive.com/dive/detail/195.html
https://www.hellodive.com/dive/detail/196.html
https://www.hellodive.com/dive/detail/197.html
https://www.hellodive.com/dive/detail/198.html
https://www.hellodive.com/dive/detail/199.html
https://www.hellodive.com/dive/detail/2.html
https://www.hellodive.com/dive/detail/20.html
https://www.hellodive.com/dive/detail/200.html
https://www.hellodive.com/dive/detail/201.html
https://www.hellodive.com/dive/detail/202.html
https://www.hellodive.com/dive/detail/203.html
https://www.hellodive.com/dive/detail/204.html
https://www.hellodive.com/dive/detail/206.html
https://www.hellodive.com/dive/detail/207.html
https://www.hellodive.com/dive/detail/208.html
https://www.hellodive.com/dive/detail/209.html
https://www.hellodive.com/dive/detail/21.html
https://www.hellodive.com/dive/detail/210.html
https://www.hellodive.com/dive/detail/211.html
https://www.hellodive.com/dive/detail/212.html
https://www.hellodive.com/dive/detail/213.html
https://www.hellodive.com/dive/detail/216.html
https://www.hellodive.com/dive/detail/22.html
https://www.hellodive.com/dive/detail/23.html
https://www.hellodive.com/dive/detail/24.html
https://www.hellodive.com/dive/detail/241.html
https://www.hellodive.com/dive/detail/242.html
https://www.hellodive.com/dive/detail/244.html
https://www.hellodive.com/dive/detail/245.html
https://www.hellodive.com/dive/detail/247.html
https://www.hellodive.com/dive/detail/248.html
https://www.hellodive.com/dive/detail/25.html
https://www.hellodive.com/dive/detail/26.html
https://www.hellodive.com/dive/detail/27.html
https://www.hellodive.com/dive/detail/28.html
https://www.hellodive.com/dive/detail/29.html
https://www.hellodive.com/dive/detail/30.html
https://www.hellodive.com/dive/detail/31.html
https://www.hellodive.com/dive/detail/32.html
https://www.hellodive.com/dive/detail/33.html
https://www.hellodive.com/dive/detail/34.html
https://www.hellodive.com/dive/detail/35.html
https://www.hellodive.com/dive/detail/36.html
https://www.hellodive.com/dive/detail/37.html
https://www.hellodive.com/dive/detail/38.html
https://www.hellodive.com/dive/detail/39.html
https://www.hellodive.com/dive/detail/41.html
https://www.hellodive.com/dive/detail/42.html
https://www.hellodive.com/dive/detail/43.html
https://www.hellodive.com/dive/detail/44.html
https://www.hellodive.com/dive/detail/45.html
https://www.hellodive.com/dive/detail/46.html
https://www.hellodive.com/dive/detail/47.html
https://www.hellodive.com/dive/detail/48.html
https://www.hellodive.com/dive/detail/49.html
https://www.hellodive.com/dive/detail/50.html
https://www.hellodive.com/dive/detail/51.html
https://www.hellodive.com/dive/detail/52.html
https://www.hellodive.com/dive/detail/53.html
https://www.hellodive.com/dive/detail/54.html
https://www.hellodive.com/dive/detail/55.html
https://www.hellodive.com/dive/detail/56.html
https://www.hellodive.com/dive/detail/57.html
https://www.hellodive.com/dive/detail/58.html
https://www.hellodive.com/dive/detail/59.html
https://www.hellodive.com/dive/detail/6.html
https://www.hellodive.com/dive/detail/60.html
https://www.hellodive.com/dive/detail/61.html
https://www.hellodive.com/dive/detail/62.html
https://www.hellodive.com/dive/detail/64.html
https://www.hellodive.com/dive/detail/65.html
https://www.hellodive.com/dive/detail/66.html
https://www.hellodive.com/dive/detail/67.html
https://www.hellodive.com/dive/detail/69.html
https://www.hellodive.com/dive/detail/7.html
https://www.hellodive.com/dive/detail/71.html
https://www.hellodive.com/dive/detail/72.html
https://www.hellodive.com/dive/detail/73.html
https://www.hellodive.com/dive/detail/74.html
https://www.hellodive.com/dive/detail/75.html
https://www.hellodive.com/dive/detail/76.html
https://www.hellodive.com/dive/detail/77.html
https://www.hellodive.com/dive/detail/78.html
https://www.hellodive.com/dive/detail/79.html
https://www.hellodive.com/dive/detail/8.html
https://www.hellodive.com/dive/detail/80.html
https://www.hellodive.com/dive/detail/81.html
https://www.hellodive.com/dive/detail/82.html
https://www.hellodive.com/dive/detail/83.html
https://www.hellodive.com/dive/detail/84.html
https://www.hellodive.com/dive/detail/85.html
https://www.hellodive.com/dive/detail/86.html
https://www.hellodive.com/dive/detail/87.html
https://www.hellodive.com/dive/detail/88.html
https://www.hellodive.com/dive/detail/89.html
https://www.hellodive.com/dive/detail/9.html
https://www.hellodive.com/dive/detail/91.html
https://www.hellodive.com/dive/detail/92.html
https://www.hellodive.com/dive/detail/93.html
https://www.hellodive.com/dive/detail/95.html
https://www.hellodive.com/dive/detail/97.html
https://www.hellodive.com/dive/detail/98.html
https://www.hellodive.com/dive/detail/99.html