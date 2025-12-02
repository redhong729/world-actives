const express = require('express');
const { saveDiveSites } = require('../services/diveSiteService');
const { getDiveSiteById, getDiveSites } = require('../repositories/diveSiteRepository');
const { getCitys, getContinents } = require('../repositories/citysRepository')
const { getLabels } = require('../repositories/labelRepository')

const router = express.Router();

// 潜水点详情
router.get('/detail', async (req, res, next) => {
  try {
    const { id } = req.query;
    const diveSite = await getDiveSiteById(id);
    
    if (!diveSite) {
      return res.status(404).json({
        message: '潜点不存在',
        id,
      });
    }
    
    res.json({
      message: '潜点查询成功',
      data: diveSite,
    });
  } catch (error) {
    next(error);
  }
});

// 潜水点详情列表
router.get('/getDiveSites', async(req, res, next) => {
  try {
    const { continent_id, country_id, label_ids } = req.query
    const data = await getDiveSites({ continent_id, country_id, label_ids })

    if (!data) {
      return res.status(404).json({
        message: '查询无数据',
        id,
      });
    }

    res.json({
      resStatus:{
        time: new Date().toISOString(),
        message: 'success',
        code: res.statusCode,
      },     
      data
    })

  } catch (error) {
    next(error)
  }
})

// 潜水点简单列表
router.get('/getPoints', async(req, res, next) => {
  try {
    const { continent_id, country_id } = req.query
    const data = await getCitys({ continent_id, country_id })

    if (!data) {
      return res.status(404).json({
        message: '查询无数据',
        id,
      });
    }

    res.json({
      resStatus:{
        time: new Date().toISOString(),
        message: 'success',
        code: res.statusCode,
      },     
      data
    })

  } catch (error) {
    next(error)
  }
})

// 按洲筛选国家列表
router.get('/getCountrys', async(req, res, next) => {
  try {
    const { continent_id } = req.query
    const data = await getCitys({ continent_id })

    if (!continent_id || !data) {
      return res.status(404).json({
        message: '查询无数据',
        continent_id,
      });
    }

    res.json({
      resStatus:{
        time: new Date().toISOString(),
        message: 'success',
        code: res.statusCode,
      },     
      data
    })

  } catch (error) {
    next(error)
  }
})

// 洲列表
router.get('/getContinents', async(req, res, next) =>{
  try {
    const data = await getContinents()

    if (!data) {
      return res.status(404).json({
        message: '查询无数据',
      });
    }

    res.json({
      resStatus:{
        time: new Date().toISOString(),
        message: 'success',
        code: res.statusCode,
      },     
      data
    })

  } catch (error) {
    next(error)
  }
})

// 标签列表
router.get('/getLabels', async(req, res, next) => {
  try{
    const data = await getLabels()

    if (!data) {
      return res.status(404).json({
        message: '查询无数据',
      });
    }

    res.json({
      resStatus:{
        time: new Date().toISOString(),
        message: 'success',
        code: res.statusCode,
      },     
      data
    })
  }catch(error){
    next(error)
  }
})

router.post('/', async (req, res, next) => {
  try {
    const result = await saveDiveSites(req.body);
    res.status(201).json({
      message: '爬虫数据写入成功',
      result,
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;

