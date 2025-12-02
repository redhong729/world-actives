import { request } from '@/utils/request'

// 获取潜水点列表
function fetchDivePoints(params: any) {
    return request({ 
        url: `/api/dive-sites/getPoints`, 
        method: 'get', 
        params 
    })
}

// 获取潜水详情列表
function fetchDiveSites(params: any) {
    return request({ 
        url: `/api/dive-sites/getDiveSites`, 
        method: 'get', 
        params 
    })
}

// 获取洲列表
function fetchContinents(){
    return request({
        url: `/api/dive-sites/getContinents`,
        method: 'get'
    })
}

// 获取标签列表
function fetchLabels (){
    return request({
        url: `/api/dive-sites/getLabels`,
        method: 'get'
    })
}

export{
    fetchDivePoints,
    fetchDiveSites,
    fetchContinents,
    fetchLabels
}