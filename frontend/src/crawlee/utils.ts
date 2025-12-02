import { Dataset } from 'crawlee';
import type { City } from './type';

/**
 * 整合所有城市数据
 * 从 Dataset 中读取所有城市数据并组织成城市数组
 */
export const aggregateCityData = async (): Promise<City[]> => {
    try {
        const dataset = await Dataset.open();
        const items = await dataset.getData();
        
        const cityList: City[] = [];

        // 从 dataset 中过滤城市数据
        for (const item of items.items) {
            // 识别城市记录（有 continent、country、city 字段）
            if (item.continent && item.country && item.city) {
                cityList.push(item as City);
            }
        }

        // 按大洲、国家、城市排序
        cityList.sort((a, b) => {
            // 先按大洲排序
            if (a.continent.id !== b.continent.id) {
                return a.continent.name.localeCompare(b.continent.name, 'zh-CN');
            }
            // 再按国家排序
            if (a.country.id !== b.country.id) {
                return a.country.name.localeCompare(b.country.name, 'zh-CN');
            }
            // 最后按城市排序
            return a.city.cityCn.localeCompare(b.city.cityCn, 'zh-CN');
        });

        return cityList;
    } catch (error) {
        console.error('整合城市数据失败:', error);
        return [];
    }
};

/**
 * 将城市数据导出为 JSON 文件，包含完整的洲-国家-城市层级结构
 */
export const exportCityDataToJSON = async (filename: string = 'cities.json'): Promise<void> => {
    try {
        const cities = await aggregateCityData();
        
        // 组织成层级结构
        const hierarchyMap = new Map<string, {
            continentId: string;
            continentName: string;
            countries: Map<string, {
                countryId: string;
                countryName: string;
                cities: City[];
            }>;
        }>();

        // 构建层级结构
        for (const city of cities) {
            const continentKey = city.continent.id;
            const countryKey = city.country.id;

            if (!hierarchyMap.has(continentKey)) {
                hierarchyMap.set(continentKey, {
                    continentId: city.continent.id,
                    continentName: city.continent.name,
                    countries: new Map(),
                });
            }

            const continentData = hierarchyMap.get(continentKey)!;
            if (!continentData.countries.has(countryKey)) {
                continentData.countries.set(countryKey, {
                    countryId: city.country.id,
                    countryName: city.country.name,
                    cities: [],
                });
            }

            continentData.countries.get(countryKey)!.cities.push(city);
        }

        // 转换为可序列化的对象
        const hierarchyData = Array.from(hierarchyMap.values()).map(continent => ({
            continent: {
                id: continent.continentId,
                name: continent.continentName,
            },
            countries: Array.from(continent.countries.values()).map(country => ({
                country: {
                    id: country.countryId,
                    name: country.countryName,
                },
                cities: country.cities,
            })),
        }));

        const dataset = await Dataset.open();
        await dataset.pushData({
            type: 'city_collection',
            total: cities.length,
            citiesList: cities,  // 平铺的城市列表
            hierarchy: hierarchyData,  // 层级结构
            exportedAt: new Date().toISOString(),
        });

        console.log(`✓ 已导出 ${cities.length} 个城市数据到 ${filename}`);
        
        // 也可以直接保存为 JSON 文件
        const fs = await import('fs').then(m => m.promises);
        const path = await import('path').then(m => m.default);
        const outputPath = path.join(process.cwd(), 'storage', 'datasets', 'default', filename);
        
        // 保存完整结构
        const output = {
            metadata: {
                totalCities: cities.length,
                exportedAt: new Date().toISOString(),
            },
            cities: cities,  // 平铺城市数组
            hierarchy: hierarchyData,  // 层级结构（洲 -> 国家 -> 城市）
        };

        await fs.writeFile(outputPath, JSON.stringify(output, null, 2), 'utf-8');
        console.log(`✓ 城市数据已保存到: ${outputPath}`);
    } catch (error) {
        console.error('导出城市数据失败:', error);
    }
};

/**
 * 按大洲、国家分组城市数据，返回完整的层级结构
 */
export const groupCitiesByHierarchy = async (): Promise<{
    continents: Array<{
        id: string;
        name: string;
        countries: Array<{
            id: string;
            name: string;
            cities: City[];
        }>;
    }>;
}> => {
    try {
        const cities = await aggregateCityData();
        const grouped = new Map<string, {
            id: string;
            name: string;
            countries: Map<string, {
                id: string;
                name: string;
                cities: City[];
            }>;
        }>();

        for (const city of cities) {
            const continentId = city.continent.id;
            const countryId = city.country.id;

            if (!grouped.has(continentId)) {
                grouped.set(continentId, {
                    id: city.continent.id,
                    name: city.continent.name,
                    countries: new Map(),
                });
            }

            const continentData = grouped.get(continentId)!;
            if (!continentData.countries.has(countryId)) {
                continentData.countries.set(countryId, {
                    id: city.country.id,
                    name: city.country.name,
                    cities: [],
                });
            }

            continentData.countries.get(countryId)!.cities.push(city);
        }

        // 转换为可序列化的数组
        const result = Array.from(grouped.values()).map(continent => ({
            id: continent.id,
            name: continent.name,
            countries: Array.from(continent.countries.values()),
        }));

        return { continents: result };
    } catch (error) {
        console.error('分组城市数据失败:', error);
        return { continents: [] };
    }
};

/**
 * 生成城市数据统计报告
 */
export const generateCitySummary = async (): Promise<{
    totalCities: number;
    continents: number;
    countries: number;
    breakdown: any[];
}> => {
    try {
        const hierarchyResult = await groupCitiesByHierarchy();
        const continentsList = hierarchyResult.continents;

        let totalCities = 0;
        let continents = 0;
        let countries = 0;
        const breakdown: any[] = [];

        for (const continent of continentsList) {
            continents++;
            const continentData = {
                continentId: continent.id,
                continentName: continent.name,
                countries: continent.countries.length,
                cities: 0,
                countryBreakdown: [] as any[],
            };

            for (const country of continent.countries) {
                countries++;
                continentData.cities += country.cities.length;
                totalCities += country.cities.length;

                continentData.countryBreakdown.push({
                    countryId: country.id,
                    countryName: country.name,
                    cityCount: country.cities.length,
                    //cities: country.cities.map((c: City) => c?.city?.cityCn),
                });
            }

            breakdown.push(continentData);
        }

        return { totalCities, continents, countries, breakdown };
    } catch (error) {
        console.error('生成统计报告失败:', error);
        return { totalCities: 0, continents: 0, countries: 0, breakdown: [] };
    }
};
