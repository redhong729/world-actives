import { createCheerioRouter, KeyValueStore } from 'crawlee';
import type { Region, City } from './type';

const router = createCheerioRouter();

// 潜水点简易列表
router.addHandler('divePointers', async (ctx) => {
    const { log, request, $, pushData, enqueueLinks } = ctx
    log.info(`启动爬虫: ${request.url}`);

    const regions: Region[] = [];
    let currentContinent: Region | null = null;

    let divePointsSimpleList: any[] = [];

    // 导航的大洲和国家列表
    $('li[class="nav-list nav-list-layer active"] ul li')
        .toArray()
        .map((el) => {
            const $li = $(el);
            const $link = $li.find('a');

            if ($link.length === 0) return; // 跳过没有链接的项

            const name = $link.text().trim();
            const url = $link.attr('href') || '';
            const id = $link.attr('href')?.replace(/[/dive/region/.html]/g, '') || ''
            const hasFBClass = $link.hasClass('fb');
            const isSubItem = name.startsWith('·');

            const cleanName = isSubItem ? name.replace('·', '').trim() : name;

            if (hasFBClass && !isSubItem) {
                // 这是一级分类（大洲）
                currentContinent = {
                    name: cleanName,
                    url,
                    id,
                    level: 'continent',
                    children: [],
                    metadata: {
                        has_children: false,
                        item_count: 0
                    }
                };
                regions.push(currentContinent);
            } else if (isSubItem && currentContinent) {
                // 这是二级分类（国家/地区）
                const subRegion: Region = {
                    name: cleanName,
                    url,
                    id,
                    level: 'country',
                    children: [],
                    metadata: {
                        has_children: false,
                        item_count: 0
                    }
                };

                currentContinent.children.push(subRegion);
                currentContinent.metadata.has_children = true;
                currentContinent.metadata.item_count++;
            } else if (!hasFBClass && !isSubItem) {
                // 这是平级的一级分类（没有子项的大洲）
                const region: Region = {
                    name: cleanName,
                    url,
                    id,
                    level: 'continent',
                    children: [],
                    metadata: {
                        has_children: false,
                        item_count: 0
                    }
                };
                regions.push(region);
                currentContinent = region;
            }
        });

    // 所有地点列表
     $('div[class="sqWrap morelink_w"] h4').toArray().map((el) => {
        const name = $(el).text().trim();
        const pid = regions.find(r => name.startsWith(r.name))?.id || '0';

        // 取h4下一个兄弟节点div里的a标签
        const $links = $(el).next('div').find('a');

         $links.toArray().map((linkEl) => {
            const $link = $(linkEl);
            // 取删除标签dom后的文本
            const recommandReason = $link.find('span').text().trim();            
            const locationUrl = $link.attr('href') || '';
            const aliasNames: string[] = $link.attr('title')?.replace('别名：', '').split('、').map(name => name.trim()) || [];
            const locationName = $link.find('span').remove().end().text().trim();
            const id= locationUrl.replace(/[/dive/detail/.html]/g, '')

            divePointsSimpleList.push({
                pid,
                id,
                url: locationUrl,
                name: locationName,
                aliasNames,
                recommandReason,
            })
        })
    })

    
    // 爬取各国家潜点详情列表
    // const regionsUrls = regions.flatMap(region => 
    //     region.children.map(child => "https://www.hellodive.com" + child.url)
    // );

    const regionsUrls = [
    "https://www.hellodive.com/dive/region/34.html",
    "https://www.hellodive.com/dive/region/1.html",
    "https://www.hellodive.com/dive/region/4.html",
    "https://www.hellodive.com/dive/region/2.html",
    "https://www.hellodive.com/dive/region/3.html",
    "https://www.hellodive.com/dive/region/32.html",
    "https://www.hellodive.com/dive/region/31.html",
    "https://www.hellodive.com/dive/region/41.html",
    "https://www.hellodive.com/dive/region/37.html",
    "https://www.hellodive.com/dive/region/69.html",
    "https://www.hellodive.com/dive/region/56.html",
    "https://www.hellodive.com/dive/region/59.html",
    "https://www.hellodive.com/dive/region/44.html",
    "https://www.hellodive.com/dive/region/54.html",
    "https://www.hellodive.com/dive/region/79.html",
    "https://www.hellodive.com/dive/region/80.html",
    "https://www.hellodive.com/dive/region/96.html",
    "https://www.hellodive.com/dive/region/20.html",
    "https://www.hellodive.com/dive/region/27.html",
    "https://www.hellodive.com/dive/region/67.html",
    "https://www.hellodive.com/dive/region/57.html",
    "https://www.hellodive.com/dive/region/22.html",
    "https://www.hellodive.com/dive/region/40.html",
    "https://www.hellodive.com/dive/region/26.html",
    "https://www.hellodive.com/dive/region/58.html",
    "https://www.hellodive.com/dive/region/30.html",
    "https://www.hellodive.com/dive/region/60.html",
    "https://www.hellodive.com/dive/region/50.html",
    "https://www.hellodive.com/dive/region/94.html",
    "https://www.hellodive.com/dive/region/68.html",
    "https://www.hellodive.com/dive/region/63.html",
    "https://www.hellodive.com/dive/region/29.html",
    "https://www.hellodive.com/dive/region/61.html",
    "https://www.hellodive.com/dive/region/42.html",
    "https://www.hellodive.com/dive/region/52.html",
    "https://www.hellodive.com/dive/region/23.html",
    "https://www.hellodive.com/dive/region/48.html",
    "https://www.hellodive.com/dive/region/46.html",
    "https://www.hellodive.com/dive/region/73.html",
    "https://www.hellodive.com/dive/region/66.html",
    "https://www.hellodive.com/dive/region/39.html",
    "https://www.hellodive.com/dive/region/19.html",
    "https://www.hellodive.com/dive/region/25.html",
    "https://www.hellodive.com/dive/region/53.html",
    "https://www.hellodive.com/dive/region/43.html",
    "https://www.hellodive.com/dive/region/21.html",
    "https://www.hellodive.com/dive/region/65.html",
    "https://www.hellodive.com/dive/region/24.html",
    "https://www.hellodive.com/dive/region/5.html",
    "https://www.hellodive.com/dive/region/55.html",
    "https://www.hellodive.com/dive/region/45.html",
    "https://www.hellodive.com/dive/region/75.html",
    "https://www.hellodive.com/dive/region/36.html",
    "https://www.hellodive.com/dive/region/74.html",
    "https://www.hellodive.com/dive/region/62.html",
    "https://www.hellodive.com/dive/region/64.html",
    "https://www.hellodive.com/dive/region/71.html",
    "https://www.hellodive.com/dive/region/72.html"
];
    log.info(`准备入列国家潜点详情页数量: ${regionsUrls.length}`);
    if (regionsUrls.length > 0) {
        await enqueueLinks({
            label: 'countryDivePoints',
            urls: regionsUrls,
            userData: {
                detailBatchSize: regionsUrls.length,
            },
        });
    }

    // 保存洲-国家的对应关系到 KeyValueStore（供后续使用）
    const kvStore = await KeyValueStore.open();
    await kvStore.setValue('continent-country-mapping', {
        divePointsSimpleList,
        timestamp: new Date().toISOString(),
    });

    await pushData({
        url: request.url,
        regions,
        divePointsSimpleList,        
    });
});

// 潜水点分类到城市列表
router.addHandler('countryDivePoints', async (ctx) => {
    const { request, $, log, pushData } = ctx
    const nameCn = $('div[class="tit"] .name_ch').text().trim();
    const $list = $('ul[class="fast_entry"] li').toArray();
    
    const countryId = request.url.replace(/https:\/\/www\.hellodive\.com\/dive\/region\/|\.html/g, '');
    
    // 从面包屑导航获取大洲信息（假设第一个 a 标签是大洲）
    const continentElement = $('div[class="breadcrumbs"] a').eq(1);
    const continentName = continentElement.text().trim();
    const continentId = continentElement.attr('href')?.replace(/[/dive/region/.html]/g, '') || '';

    const cityList = $list.map((el) => {
        const $el = $(el);
        const url = $el.find('a[class="img"]').attr('href') || '';
        const id = url.replace(/[/dive/detail/.html]/g, '');
        const img = $el.find('a[class="img"] img').attr('src') || '';
        const info = $el.find('a[class="a_txt"]');
        const cityEN = info.find('span').first().text().trim();  
        const cityfullName = info.find('span').eq(1).text().trim();
        const cityCn = info.find('span').remove().end().text().trim();        
        const cityNameExtra = cityfullName?.match(/[\u4e00-\u9fff]+$/)?.[0] || undefined
        
        
        return {            
            id,
            url,
            img,
            cityCn,
            cityEN,
            cityNameExtra
        }
    })    

    // 为每个城市输出数据：并行执行并等待所有任务完成，然后把已解析的城市数组 push 到 dataset
    const cityPromises = cityList.map((city) => outputCityData(continentId, continentName, countryId, nameCn, city, log));
    const cityResults = await Promise.all(cityPromises);
    const cities = cityResults.filter((c) => !!c);

    log.info(`已解析城市数量: ${cities.length}`);

    if (cities.length > 0) {
        await pushData(cities);
    }
})

// 辅助函数：存储并输出聚合的城市数据
const outputCityData = async (
    continentId: string,
    continentName: string,
    countryId: string,
    countryName: string,
    cityData: any,
    log?: any
) => {
    try {
        const kvStore = await KeyValueStore.open();
        const mapping: any = (await kvStore.getValue('continent-country-mapping')) || {};
        const $divePointsSimpleList: any[] = mapping?.divePointsSimpleList || [];
        const extraInfo = $divePointsSimpleList.find((item: any) => item.id === cityData.id || item.url === cityData.url) || {};

        const city: City = {
            id: cityData.id,
            continentId,
            continentName,
            countryId,
            countryName,
            cityCn: cityData.cityCn,
            cityEN: cityData.cityEN,
            url: cityData.url,
            img: cityData.img,
            aliasNames: extraInfo.aliasNames || [],
            recommandReason: extraInfo.recommandReason || '',
            cityNameExtra: cityData?.cityNameExtra,
        };

        // 保存到 KV 以便后续合并使用
        await kvStore.setValue(`city-${city.id}`, city);

        //if (log) log.info && log.info(`✓ 城市解析: ${city.cityCn} (${city.countryName} / ${city.continentName})`);
        return city;
    } catch (error) {
        if (log) log.error && log.error('输出城市数据失败:', error);
        return null;
    }
};

// 辅助函数：合并并输出完整数据
const mergeAndOutputData = async (regionId: string, newData: any, pushData: any, log?: any, msg?: any) => {
    if (!regionId) {
        if (log) {
            log.warn('regionId 为空，跳过数据合并');
        }
        return;
    }

    const kvStore = await KeyValueStore.open();
    const key = `region-${regionId}`;
    const existing: any = await kvStore.getValue(key);
    
    // 合并 intro 字段（对象级合并，防止丢失）
    let mergedIntro = existing?.intro;
    if (typeof newData?.intro === 'object' && newData?.intro !== null && Object.keys(newData.intro).length > 0) {
        // 只有当 newData.intro 是非空对象时才合并，否则保留现有的 intro
        mergedIntro = { ...(existing?.intro || {}), ...newData.intro };        
    }else{
        mergedIntro = { ...(existing?.intro || {}) };
    }

    const merged: any = {
        ...existing,
        ...newData,
        // 特殊处理数组和对象，避免覆盖
        divePoints: newData?.divePoints || existing?.divePoints,
        pictures: newData?.pictures || existing?.pictures,
        intro: mergedIntro,            
    };    
    
    // 更新 KeyValueStore
    await kvStore.setValue(key, merged);
    
    // 检查是否所有必要数据都已收集（至少要有 region 和基本信息）
    if (merged.region && merged.region.id) {
        // 输出完整数据
        await pushData(merged);
    }
};

router.addHandler('detailList', async(ctx) => {
    const { enqueueLinks } = ctx
    const regionsUrls: string[] = [
        "https://www.hellodive.com/dive/detail/241.html",
        "https://www.hellodive.com/dive/detail/242.html",        
        "https://www.hellodive.com/dive/detail/245.html",
        "https://www.hellodive.com/dive/detail/247.html",
        "https://www.hellodive.com/dive/detail/248.html"
    ]

    await enqueueLinks({
        label: 'diveDetail',
        urls: regionsUrls,
        userData: {
            detailBatchSize: regionsUrls.length,
        },
    });
})

// 潜水点详情
router.addHandler('diveDetail', async (ctx) => {
    const { request, $, log, pushData, enqueueLinks } = ctx
    log.info(`爬取潜水地详情: ${request.url}`);
    const idMatch = request.url.match(/\/detail\/(\d+)/);
    const id = idMatch ? idMatch[1] : '';

    // 面包屑导航
    const breadcrumbTrail = $('div.breadcrumbs a')
        .toArray()
        .map((el) => $(el).text().trim())
        .filter(Boolean);

    // 大洲 国家 地区
    const continent = {
        id: $('div[class="breadcrumbs"] a').eq(1).attr('href')?.replace(/[/dive/region/.html]/g, '') || '',
        name: $('div[class="breadcrumbs"] a').eq(1).text().trim()
    }
    const country = {
        id: $('div[class="breadcrumbs"] a').eq(2).attr('href')?.replace(/[/dive/region/.html]/g, '') || '',
        name: $('div[class="breadcrumbs"] a').eq(2).text().trim()
    }
    const region = {
        id: id,
        name: $('div[class="breadcrumbs"] span').text().trim(),
        nameEn: $('div.tit .name_en').text().replace(/[()]/g, '').trim(),
        breadcrumbs: breadcrumbTrail || undefined
    }

    const toAbsoluteUrl = (input?: string | null) => {
        if (!input) return '';
        try {
            return new URL(input, 'https://www.hellodive.com').href;
        } catch {
            return input;
        }
    };

    // 取商业宣传标签
    const businessLabel = $('div[class="divedetail_title"] span').text().trim()    

    // 取tab页面导航
    const navs = $('div[class="shallow_point_nav"] > ul li')
        .toArray()
        .map((el) => {
        const $el = $(el);
        const name = $el.find('a').text().trim();
            const url = toAbsoluteUrl($el.find('a').attr('href'));
            if(name !== '概况' && name !== '预定' && url) {            
            return {
                url
                };
            }
            return null;
        })
        .filter((item): item is { url: string } => item !== null);

    // 查找包含地图坐标的 script 标签
    const scriptContents = $('script[type="text/javascript"]')
      .map((_, el) => $(el).html())
      .get()
      .join('\n');
    // 方法1: 正则表达式提取 Location
    const locationMatch = scriptContents.match(/new Microsoft\.Maps\.Location\(([^)]+)\)/) || [];

    const coords = locationMatch?.[1]?.split(',').map(coord => parseFloat(coord.trim())) || [];
    const latitude = coords[0] || 0;
    const longitude = coords[1] || 0;

    // 特色标签
    const labels = $('div[class="cum icons"] ul li').toArray().map(label => {
        const $label = $(label)
        const labelDesc = $label.attr('title')
        const labelIcon = $label.find('img').attr('src')
        const labelName = $label.find('i').remove().end().text().trim()

        return{
            labelName,
            labelIcon,
            labelDesc
        }
    })
    // 简介描述
    const description = $('div[class="cum comp"] p').eq(1).text().trim() || ''

    //别名
    const aliasNames = $('div[class="cum comp"] p').eq(0).text().replace('别名：', '')

    // 潜水概况
    let bestSeasons = null
    let rainSeasons = null
    let jetLag = null
    let languages = null
    let difficulty = null
    let features = null
    let visibilityMeters = null
    let waterFlow = null
    let costs = null
    let traffic = null

    $('div[class="cum tips"] p').toArray().map(el => {
        const $el = $(el)

        // 最佳季节
        if($el.find('span').text().trim() === '最佳季节：'){
            bestSeasons = $el.find('i[class="l1"]').toArray().map(el => {
                return $(el).text().trim()
            })
        }

        // 多雨季节
        if($el.find('span').text().trim() === '多雨季节：'){
            rainSeasons = $el.find('i[class="l2"]').toArray().map(el => {
                return $(el).text().trim()
            })
        }

        // 时差
        if($el.find('span').text().trim() === '时差：'){            
            jetLag = $el.find('span').remove().end().text().trim()
        }

         // 时差
         if($el.find('span').text().trim() === '时差：'){            
            jetLag = $el.find('span').remove().end().text().trim()
        }

        // 语言 languages
        if($el.find('span').text().trim() === '语言：'){
            languages = $el.find('span').remove().end().text().trim().split('、')
        }

        // 难度
        if($el.find('span').text().trim() === '难度：'){
            difficulty = $el.find('span').remove().end().text().trim()
        }

        // 特色
        if($el.find('span').text().trim() === '特色：'){
            features = $el.find('span').remove().end().text().trim()
        }

        // 能见
         if($el.find('span').text().trim() === '能见：'){
            visibilityMeters = $el.find('span').remove().end().text().trim()
        }

        // 水流
        if($el.find('span').text().trim() === '水流：'){
            waterFlow = $el.find('span').remove().end().text().trim()
        }

        // 消费
        if($el.find('span').text().trim() === '消费：'){
            costs = $el.find('span').remove().end().text().trim()
        }

        // 交通
        if($el.find('span').text().trim() === '交通：'){
            traffic = $el.find('span').remove().end().text().trim()
        }

    })

    const pointlistNav = navs.find(nav => nav.url.includes('/dive/pointlist/'));
    if (pointlistNav) {
        await enqueueLinks({
            label: 'divePointsList',
            urls: [pointlistNav.url],
        });
    }

    const detailPicsNav = navs.find(nav => nav.url.includes('/dive/detail/pic/'));
    if (detailPicsNav) {
        await enqueueLinks({
            label: 'diveDetailPics',
            urls: [detailPicsNav.url],
        });
    }

    const detailIntroNav = navs.find(nav => nav.url.includes('/dive/detail/info/'));
    if (detailIntroNav) {
        await enqueueLinks({
            label: 'diveDetailIntro',
            urls: [detailIntroNav.url],
        });
    }

    // 使用 KeyValueStore 合并数据
    if (!id) {
        log.info('无法获取 region id，跳过数据合并');
        return;
    }
    // await mergeAndOutputData(id, {
    //     continent,
    //     country,
    //     region,
    //     businessLabel,
    //     location: {
    //         latitude,
    //         longitude
    //     },
    //     labels,
    //     description,
    //     aliasNames,
    //     bestSeasons: bestSeasons ? bestSeasons: undefined,
    //     rainSeasons: rainSeasons ? rainSeasons : undefined,
    //     jetLag: jetLag ? jetLag : undefined,
    //     languages: languages ? languages :undefined,
    //     difficulty: difficulty ? difficulty :undefined,
    //     features: features ? features : undefined,
    //     visibilityMeters: visibilityMeters ? visibilityMeters : undefined,
    //     waterFlow: waterFlow ? waterFlow : undefined,
    //     costs: costs ? costs : undefined,
    //     traffic: traffic ? traffic : undefined
    // }, pushData, log, 'diveDetail');
    
    await pushData({
        id: region.id,
        continent,
        country,
        region,
        businessLabel,
        location: !!latitude && !!longitude ? {
            latitude,
            longitude
        } : undefined,
        labels,
        description,
        aliasNames,
        bestSeasons: bestSeasons ? bestSeasons: undefined,
        rainSeasons: rainSeasons ? rainSeasons : undefined,
        jetLag: jetLag ? jetLag : undefined,
        languages: languages ? languages :undefined,
        difficulty: difficulty ? difficulty :undefined,
        features: features ? features : undefined,
        visibilityMeters: visibilityMeters ? visibilityMeters : undefined,
        waterFlow: waterFlow ? waterFlow : undefined,
        costs: costs ? costs : undefined,
        traffic: traffic ? traffic : undefined
    })
})

// 潜点介绍富文本
router.addHandler('diveDetailIntro', async (ctx) => {
    const { request, $, log, pushData } = ctx;
    log.info(`爬取潜点介绍: ${request.url}`);

    const normalizeUrl = (url?: string | null) => {
        if (!url) return '';
        const trimmed = url.trim();
        if (!trimmed) return '';
        if (/^https?:/i.test(trimmed)) return trimmed;
        try {
            return new URL(trimmed, 'https://www.hellodive.com').href;
        } catch {
            return trimmed;
        }
    };

    const extractStyleUrl = (style?: string | null) => {
        if (!style) return '';
        const match = style.match(/url\(['"]?(.*?)['"]?\)/i);
        if (!match) return '';
        return normalizeUrl(match[1]);
    };

    // 面包屑导航
    const breadcrumbTrail = $('div.breadcrumbs a')
        .toArray()
        .map((el) => $(el).text().trim())
        .filter(Boolean);

    const regionId = request.url.match(/detail\/info\/(\d+)\.html/)?.[1] || '';
    const regionName = $('div.tit .name_ch').text().trim();
    const regionNameEn = $('div.tit .name_en').text().replace(/[()]/g, '').trim();

    const $content = $('div.an_group .coment');
    const $hero = $content.find('.kv').first();
    const heroBackground = extractStyleUrl($hero.attr('style'));
    const $heroSpan = $hero.find('span').first();
    const heroName = $heroSpan
        .clone()
        .children('div')
        .remove()
        .end()
        .text()
        .trim();

    type HeroStat = {
        label?: string;
        value?: string;
        raw: string;
    };

    const heroStats: HeroStat[] = $heroSpan
        .find('div')
        .toArray()
        .map((div) => {
            const text = $(div).text().trim();
            if (!text) return null;
            const [label, value] = text.split('：').map(part => part.trim());
            return {
                label: label || undefined,
                value: value || undefined,
                raw: text,
            } as HeroStat;
        })
        .filter((stat): stat is HeroStat => stat !== null);

    const richHtml = $content.clone().html()?.trim() || '';

    // 使用 KeyValueStore 合并数据
    // await mergeAndOutputData(regionId, {
    //     region: {
    //         id: regionId || undefined,
    //         name: regionName || undefined,
    //         nameEn: regionNameEn || undefined,
    //         breadcrumbs: breadcrumbTrail || undefined
    //     },
    //     intro: {
    //         hero: {
    //             name: heroName || undefined,
    //             backgroundImage: heroBackground || undefined,
    //             stats: heroStats,
    //         },
    //         contentHtml: richHtml || undefined,
    //     },
    // }, pushData, log, 'diveDetailIntro');

    await pushData({ 
        id: regionId,       
        region: {
            id: regionId || undefined,
            name: regionName || undefined,
            nameEn: regionNameEn || undefined,
            breadcrumbs: breadcrumbTrail || undefined
        },
        intro: {
            hero: {
                name: heroName || undefined,
                backgroundImage: heroBackground || undefined,
                stats: heroStats,
            },
            contentHtml: richHtml || undefined,
        }
    })
})

// 潜点详情图片列表
router.addHandler('diveDetailPics', async (ctx) => {
    const { request, $, log, pushData } = ctx;
    log.info(`爬取潜点图片: ${request.url}`);

    const normalizeUrl = (url?: string | null) => {
        if (!url) return '';
        const trimmed = url.trim();
        if (!trimmed) return '';
        if (/^https?:/i.test(trimmed)) return trimmed;
        try {
            return new URL(trimmed, 'https://www.hellodive.com').href;
        } catch {
            return trimmed;
        }
    };

    const extractStyleUrl = (style?: string | null) => {
        if (!style) return '';
        const match = style.match(/url\(['"]?(.*?)['"]?\)/i);
        if (!match) return '';
        return normalizeUrl(match[1]);
    };
    // 面包屑导航
    const breadcrumbTrail = $('div.breadcrumbs a')
        .toArray()
        .map((el) => $(el).text().trim())
        .filter(Boolean);
    const regionId = request.url.match(/detail\/pic\/(\d+)\.html/)?.[1] || '';
    const regionName = $('div.tit .name_ch').text().trim();
    const regionNameEn = $('div.tit .name_en').text().replace(/[()]/g, '').trim();
    const description = $('div.atlas2 .f16').first().text().trim();

    type DivePicture = {
        title?: string;
        description?: string;
        imageUrl: string;
        thumbUrl?: string;
    };

    const pictures = $('ul.showimgul li.simgli')
        .toArray()
        .map<DivePicture | null>((el) => {
            const $el = $(el);
            const bigSrc = normalizeUrl($el.attr('bigsrc'));
            const thumbUrl = extractStyleUrl($el.attr('style'));
            const anchorText = $el.find('a').text().trim();
            const title = $el.attr('title')?.trim();

            if (!bigSrc) {
                return null;
            }

            return {
                imageUrl: bigSrc,
                thumbUrl: thumbUrl || undefined,
                title: title || undefined,
                description: anchorText || undefined,
            };
        })
        .filter((pic): pic is DivePicture => pic !== null);

    // 使用 KeyValueStore 合并数据
    // await mergeAndOutputData(regionId, {
    //     region: {
    //         id: regionId || undefined,
    //         name: regionName || undefined,
    //         nameEn: regionNameEn || undefined,
    //         breadcrumbs: breadcrumbTrail || undefined
    //     },
    //     picturesDescription: description || undefined,
    //     pictures,
    // }, pushData, log, 'diveDetailPics');

    await pushData({
        id: regionId, 
        region: {
            id: regionId || undefined,
            name: regionName || undefined,
            nameEn: regionNameEn || undefined,
            breadcrumbs: breadcrumbTrail || undefined
        },
        picturesDescription: description || undefined,
        pictures
    })
})


// 水下潜水列表
router.addHandler('divePointsList', async (ctx) => {
    const { request, $, log, pushData } = ctx;
    log.info(`爬取潜点列表: ${request.url}`);

    const normalizeUrl = (url?: string | null) => {
        if (!url) return '';
        const trimmed = url.trim();
        if (!trimmed) return '';
        if (/^https?:/i.test(trimmed)) return trimmed;
        try {
            return new URL(trimmed, 'https://www.hellodive.com').href;
        } catch {
            return trimmed;
        }
    };

    const regionId = request.url.match(/pointlist\/(\d+)\.html/)?.[1] || '';
    const regionName = $('div.tit .name_ch').text().trim();
    const regionNameEn = $('div.tit .name_en').text().replace(/[()]/g, '').trim();
    const breadcrumbTrail = $('div.breadcrumbs a')
        .toArray()
        .map((el) => $(el).text().trim())
        .filter(Boolean);

    type DivePointItem = {
        id: string;
        name: string;
        avatarUrl: string;
        type: string;
        depthMeters: string;
        methodInwater: string;
        desc: string;
        detailUrl?: string;
        area?: string;
        section?: string;
    };

    const divePoints = $('div.point_lcon div.roll')
        .toArray()
        .map<DivePointItem | null>((el) => {
            const $el = $(el);
            const detailPath = $el.find('a[title]').attr('href') || '';
            const idMatch = detailPath.match(/pointdetail\/\d+\/([\d]+)\.html/);
            const id = idMatch ? idMatch[1] : '';
            const name = $el.find('.name').text().trim();
            const avatarUrl = normalizeUrl($el.find('.image img').attr('src'));
            const type = $el.find('.type').text().replace('类型：', '').trim();
            const depthMeters = $el.find('.depth').text().replace('深度：', '').trim();
            const methodInwater = $el.find('.how').text().replace('入水：', '').trim();
            const desc = $el.find('.content').text().trim();
            const area = $el.find('.city').text().replace('所属地区：', '').trim();
            const section = $el.prevAll('h1').first().text().trim();

            if (!name) {
                return null;
            }

            return {
                id: id || name,
                name,
                avatarUrl,
                type,
                depthMeters,
                methodInwater,
                desc,
                detailUrl: detailPath ? normalizeUrl(detailPath) : undefined,
                area: area || undefined,
                section: section || undefined,
            };
        })
        .filter((point): point is DivePointItem => point !== null);

    // 使用 KeyValueStore 合并数据
    // await mergeAndOutputData(regionId, {
    //     region: {
    //         id: regionId,
    //         name: regionName || undefined,
    //         nameEn: regionNameEn || undefined,
    //         breadcrumbs: breadcrumbTrail,
    //     },
    //     divePoints,
    // }, pushData, log, 'divePointsList');

    await pushData({
        id: regionId,
        region: {
            id: regionId,
            name: regionName || undefined,
            nameEn: regionNameEn || undefined,
            breadcrumbs: breadcrumbTrail,
        },
        divePoints
    })
})

// 海洋生物
router.addHandler('marineLifeList', async (ctx) => {
    const { enqueueLinks } = ctx
    const regionsUrls: string[] = [
    "https://www.hellodive.com/fish/news/1.html",
    "https://www.hellodive.com/fish/news/2.html",
    "https://www.hellodive.com/fish/news/3.html",
    "https://www.hellodive.com/fish/news/4.html",
    "https://www.hellodive.com/fish/news/5.html",
    "https://www.hellodive.com/fish/news/6.html",
    "https://www.hellodive.com/fish/news/7.html",
    "https://www.hellodive.com/fish/news/8.html",
    "https://www.hellodive.com/fish/news/9.html",
    "https://www.hellodive.com/fish/news/10.html",
    "https://www.hellodive.com/fish/news/11.html",
    "https://www.hellodive.com/fish/news/12.html",
    "https://www.hellodive.com/fish/news/13.html",
    "https://www.hellodive.com/fish/news/14.html",
    "https://www.hellodive.com/fish/news/16.html",
    "https://www.hellodive.com/fish/news/17.html",
    "https://www.hellodive.com/fish/news/18.html",
    "https://www.hellodive.com/fish/news/19.html",
    "https://www.hellodive.com/fish/news/20.html",
    "https://www.hellodive.com/fish/news/21.html",
    "https://www.hellodive.com/fish/news/22.html",
    "https://www.hellodive.com/fish/news/23.html",
    "https://www.hellodive.com/fish/news/24.html",
    "https://www.hellodive.com/fish/news/25.html",
    "https://www.hellodive.com/fish/news/26.html",
    "https://www.hellodive.com/fish/news/27.html",
    "https://www.hellodive.com/fish/news/28.html",
    "https://www.hellodive.com/fish/news/30.html",
    "https://www.hellodive.com/fish/news/31.html",
    "https://www.hellodive.com/fish/news/32.html",
    "https://www.hellodive.com/fish/news/33.html",
    "https://www.hellodive.com/fish/news/34.html",
    "https://www.hellodive.com/fish/news/35.html",
    "https://www.hellodive.com/fish/news/36.html",
    "https://www.hellodive.com/fish/news/37.html",
    "https://www.hellodive.com/fish/news/38.html",
    "https://www.hellodive.com/fish/news/39.html",
    "https://www.hellodive.com/fish/news/40.html",
    "https://www.hellodive.com/fish/news/41.html",
    "https://www.hellodive.com/fish/news/42.html",
    "https://www.hellodive.com/fish/news/43.html",
    "https://www.hellodive.com/fish/news/44.html",
    "https://www.hellodive.com/fish/news/45.html",
    "https://www.hellodive.com/fish/news/46.html",
    "https://www.hellodive.com/fish/news/47.html",
    "https://www.hellodive.com/fish/news/48.html",
    "https://www.hellodive.com/fish/news/49.html",
    "https://www.hellodive.com/fish/news/50.html",
    "https://www.hellodive.com/fish/news/51.html",
    "https://www.hellodive.com/fish/news/52.html",
    "https://www.hellodive.com/fish/news/53.html",
    "https://www.hellodive.com/fish/news/54.html",
    "https://www.hellodive.com/fish/news/55.html",
    "https://www.hellodive.com/fish/news/56.html",
    "https://www.hellodive.com/fish/news/57.html",
    "https://www.hellodive.com/fish/news/58.html",
    "https://www.hellodive.com/fish/news/59.html",
    "https://www.hellodive.com/fish/news/60.html",
    "https://www.hellodive.com/fish/news/61.html",
    "https://www.hellodive.com/fish/news/62.html",
    "https://www.hellodive.com/fish/news/63.html",
    "https://www.hellodive.com/fish/news/64.html",
    "https://www.hellodive.com/fish/news/65.html",
    "https://www.hellodive.com/fish/news/66.html",
    "https://www.hellodive.com/fish/news/67.html",
    "https://www.hellodive.com/fish/news/68.html",
    "https://www.hellodive.com/fish/news/69.html",
    "https://www.hellodive.com/fish/news/70.html",
    "https://www.hellodive.com/fish/news/71.html",
    "https://www.hellodive.com/fish/news/72.html",
    "https://www.hellodive.com/fish/news/73.html"
];

    await enqueueLinks({
        label: 'marineLifeDetail',
        urls: regionsUrls,
        userData: {
            detailBatchSize: regionsUrls.length,
        },
    });
})

router.addHandler('marineLife', async (ctx) => {
    const { request, $, log, pushData } = ctx;
    log.info(`爬取潜点列表: ${request.url}`);

    const fishDom = $('div[class="atlas clearfix"] li').toArray().map((el) => {
        const $el = $(el);
        const regex = /(\d+)\.html$/;
        const typeId = request.url.match(regex)?.[1];
        const image = $el.find('div[class="img"] > a > img').attr('src') || '';
        const detailLink = $el.find('div[class="img"]').siblings('a').attr('href') || '';
        const id = detailLink.match(regex)?.[1];
        const nameEn = $el.find('div[class="img"]').siblings('a').find('span').text().trim().replace(/[()]/g, '');
        const nameCn = $el.find('div[class="img"]').siblings('a').text().split('(')?.[0]?.trim();
        const aliasNames = $el.find('div[class="img"] > a > img').attr('title')?.replace('又名：', '').split('、').map(name => name.trim()) || [];
        const typeName = $el.find('p').eq(1).text().trim().replace('品种：','');
        
        const diveSites: {id?:string, name: string}[] = [];
        $el.find('p:contains("位置：") a[href^="/dive/detail/"]').toArray().map((element: any) => {
            const $el = $(element);
            const $href = $el.attr('href') || '';
            const name = $el.text().trim();
            
            // 使用正则提取ID
            const idMatch = $href.match(/\/dive\/detail\/(\d+)\.html/);
            if (idMatch) {
                diveSites.push({
                    id: idMatch[1],
                    name: name
                });
            }
        });

        return {
            id,
            typeId,
            typeName,
            nameCn,
            nameEn,
            image,
            detailLink,
            diveSites,
            aliasNames
        }
    })
    
    await pushData(fishDom)
})

router.addHandler('marineLifeDetail', async (ctx) => {
    const { request, $, log, pushData } = ctx;
    log.info(`爬取海洋生物详情: ${request.url}`);

    const regex = /(\d+)\.html$/;
    const id = request.url.match(regex)?.[1];

    
    const scientificName = $('div[class="an_group"] dd li').eq(1).find('span').text().trim();
    const depth = $('div[class="an_group"] dd li').eq(4).find('span').text().trim();
    const desc = $('div[class="an_group"] dd li').eq(5).find('span').text().trim();

    const imageList = $('ul[class="showimgul"] li').toArray().map((el) => {
        const $el = $(el);
        return 'https://www.hellodive.com'+$el.attr('bigsrc') || '';
    })

    await pushData({
        id,
        imageList,
        scientificName,
        depth,
        desc  
    })
})

export default router;
