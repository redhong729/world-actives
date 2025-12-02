import { CheerioCrawler, Dataset } from 'crawlee';
import router from './router';

const crawler = new CheerioCrawler({
    maxRequestsPerCrawl: 100, //总请求数 
    requestHandler: router,

    // 请求延迟 - 最重要的防崩设置
    // minConcurrency: 1,
    // maxConcurrency: 1,
    // requestHandlerTimeoutSecs: 30,
});

const baseUrl = "https://www.hellodive.com/"

const divePointers= {
    url: baseUrl + 'dive.html',    
    label: 'divePointers',
} as const 

const diveDetail= {
    url: baseUrl + 'dive/detail/1.html',    
    label: 'diveDetail',
} as const 

const detailList = {
    url: 'https://www.hellodive.com/dive/detail/*',
    label: 'detailList'
} as const 

const marineLife = {
    url: baseUrl + 'fish/news/*',    
    label: 'marineLifeList',
} as const

(async () => {
    try {
        await crawler.run([marineLife]);

        // 整合城市数据
        // console.log('\n🔄 开始整合城市数据...');
        // const cities = await aggregateCityData();
        // console.log(`✓ 已整合 ${cities.length} 个城市`);

        // 生成统计报告
        // const summary = await generateCitySummary();
        // console.log('\n📊 数据统计报告:');
        // console.log(`  总城市数: ${summary.totalCities}`);
        // console.log(`  大洲数: ${summary.continents}`);
        // console.log(`  国家/地区数: ${summary.countries}`);
        

        // 导出爬虫原始数据
       // await Dataset.exportToJSON('data.json');

        console.log('\n✅ 爬取完成！数据已保存到目录');
    } catch (error) {
        console.error('爬虫运行失败:', error);
    }
})();