import { ref, onUnmounted, type Ref } from 'vue'
import mapboxgl, { type Map, type Popup, type MapboxOptions, type LngLatLike, type MarkerOptions, type PopupOptions } from 'mapbox-gl'

import 'mapbox-gl/dist/mapbox-gl.css'

// 从类型文件导入类型
import type { UseMapboxOptions, UseMapboxReturn, MapboxMarker, MapboxEventHandlers, PopupContent, OptionsWithStyle } from '../types/mapbox'

// Mapbox 访问令牌 - 应该在环境变量中配置
mapboxgl.accessToken = 'pk.eyJ1IjoiZGViaWFvbGFuIiwiYSI6ImNrZ2swZmJpMTAxN3kyeXBwenBqM3pmdjgifQ.13vwCkE33bitnIJZsfuctw'

/**
 * Vue 3 Mapbox GL JS 组合式函数
 * @param container - 地图容器引用
 * @param options - Mapbox 配置选项
 * @param eventHandlers - 事件处理器
 * @returns Mapbox 实例和方法
 */
export function useMapbox(
  container: Ref<HTMLElement | null>,
  options: UseMapboxOptions = {},
  eventHandlers: MapboxEventHandlers = {}
): UseMapboxReturn {
  const map: Ref<Map | null> = ref(null)
  const markers: Ref<MapboxMarker[]> = ref([])
  const isLoaded = ref(false)

  // 默认配置
  const defaultOptions: UseMapboxOptions = {
    style: 'mapbox://styles/mapbox/streets-v12',
    center: [-74.5, 40],
    zoom: 9,
    renderWorldCopies: false, //切换单地图模式
    ...options
  }

  /**
   * 初始化地图
   */
  const initMap = (): Map | null => {
    if (!container.value) {
      console.error('地图容器未找到')
      return null
    }

    try {
      map.value = new mapboxgl.Map({
        container: container.value,
        ...defaultOptions
      } as MapboxOptions)

      // 添加基本控件      
      //map.value.addControl(new mapboxgl.FullscreenControl(), 'top-right')
      map.value.addControl(new mapboxgl.ScaleControl(), 'bottom-left')
      map.value.addControl(new mapboxgl.NavigationControl(), 'bottom-right')

      // 绑定事件处理程序
      bindEventHandlers()

      // 地图加载完成事件
      map.value.on('load', () => {
        isLoaded.value = true
        console.log('Mapbox 地图加载完成')
        
        // 调用外部传入的 onLoad 回调
        if (eventHandlers.onLoad && map.value) {
          eventHandlers.onLoad(map.value)
        }
      })

      // 错误处理
      map.value.on('error', (e) => {
        console.error('Mapbox 错误:', e.error)
      })

      return map.value
    } catch (error) {
      console.error('初始化 Mapbox 地图失败:', error)
      return null
    }
  }

  /**
   * 绑定事件处理程序
   */
  const bindEventHandlers = (): void => {
    if (!map.value) return

    // 点击事件
    if (eventHandlers.onClick) {
      map.value.on('click', eventHandlers.onClick)
    }

    // 移动事件
    if (eventHandlers.onMove) {
      map.value.on('move', eventHandlers.onMove)
    }

    // 可以添加更多事件绑定...
  }

  /**
   * 添加标记点
   * @param lngLat - 经纬度坐标
   * @param options - 标记选项
   * @param id - 标记ID（可选，用于后续管理）
   * @returns 标记对象或 null
   */

  

  const addMarker = (
    lngLat: LngLatLike, 
    options: MarkerOptions&OptionsWithStyle  = {}, 
    id?: string
  ): MapboxMarker | null => {
    if (!map.value) {
      console.warn('地图未初始化，无法添加标记')
      return null
    }
    
    const createMarkerElement = (style: any) => {
        const el = document.createElement('div');
        el.className = 'custom-marker';
        el.style.cssText = `
            width: 32px;
            height: 32px;
            border-radius: 50%;
            background-color: ${style.color};
            display: flex;
            align-items: center;
            justify-content: center;
            color: white;
            box-shadow: 0 2px 5px rgba(0,0,0,0.3);
            border: 2px solid white;
            cursor: pointer;
        `;
        
        // 添加SVG图标        
        el.innerHTML = style.icon || '';
        
        return el;
    };

    try {
        const marker = new mapboxgl.Marker({
        ...options,
        element: createMarkerElement(options.style)
      })
        .setLngLat(lngLat)
        .addTo(map.value)

      const markerId = id || `marker-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`
      
      // 规范化 lngLat 到 [number, number]
      const normalizeLngLat = (val: any): [number, number] => {
        if (Array.isArray(val) && val.length >= 2) {
          return [Number(val[0]), Number(val[1])]
        }
        // mapboxgl.LngLat 可能有 lng/lat 字段或方法
        if (val && typeof val === 'object') {
          if ('lng' in val && 'lat' in val) {
            // @ts-ignore
            return [Number(val.lng), Number(val.lat)]
          }
          if ('lon' in val && 'lat' in val) {
            // 某些数据使用 lon/lat
            // @ts-ignore
            return [Number(val.lon), Number(val.lat)]
          }
          // 支持 mapboxgl.LngLat 的方法接口
          // @ts-ignore
          if (typeof val.lng === 'function' && typeof val.lat === 'function') {
            // @ts-ignore
            return [Number(val.lng()), Number(val.lat())]
          }
        }
        // 最后兜底
        return [0, 0]
      }

      const markerData: MapboxMarker = {
        marker,
        id: markerId,
        lngLat: normalizeLngLat(lngLat)
      }

      markers.value.push(markerData)
      return markerData
    } catch (error) {
      console.error('添加标记失败:', error)
      return null
    }
  }

  /**
   * 添加弹出窗口
   * @param lngLat - 经纬度坐标
   * @param content - 弹出内容（HTML字符串）
   * @param options - 弹出窗口选项
   * @returns 弹出窗口对象或 null
   */
  const addPopup = (
    lngLat: LngLatLike, 
    content: string, 
    options: PopupOptions = {}
  ): Popup | null => {
    if (!map.value) {
      console.warn('地图未初始化，无法添加弹出窗口')
      return null
    }

    try {
      const popup = new mapboxgl.Popup(options)
        .setLngLat(lngLat)
        .setHTML(content)
        .addTo(map.value)

      return popup
    } catch (error) {
      console.error('添加弹出窗口失败:', error)
      return null
    }
  }

  /**
 * 添加带弹出窗口的标记
 */
const addMarkerWithPopup = (
  lngLat: LngLatLike,
  popupContent: PopupContent,
  markerOptions: MarkerOptions = {},
  popupOptions: PopupOptions = {},
  show: boolean = false
): { marker: MapboxMarker | null; popup: Popup | null } => {
  if (!map.value) {
    console.warn('地图未初始化')
    return { marker: null, popup: null }
  }

  try {
    // 创建标记
    const marker = addMarker(lngLat, markerOptions)
    if (!marker) {
      return { marker: null, popup: null }
    }

    // 创建弹出窗口内容
    const htmlContent = createPopupHTML(popupContent)

    // 创建弹出窗口
    const popup = new mapboxgl.Popup({
      offset: 25,
      closeButton: false,
      closeOnClick: false,
      className: 'custom-popup',
      maxWidth: '18rem',
      ...popupOptions
    }).setHTML(htmlContent)

    // 绑定弹出窗口到标记
    marker.marker.setPopup(popup)        

    // 当 popup 打开时，为内部按钮绑定原生事件（因为 popup HTML 不是由 Vue 渲染）
    try {
      // mapbox-gl Popup 支持事件监听 open/close
      // 在 popup 元素插入 DOM 后查找带有特定 class 的按钮并绑定事件
      // 使用匿名函数以便后续可以通过 removeEventListener 清理（如需要）
      popup.on('open', () => {
        const el = popup.getElement()
        if (!el) return
        const fav = el.querySelector('.js-demo-fav') as HTMLElement | null
        if (fav) {
          fav.addEventListener('click', (ev) => {
            ev.stopPropagation()
            // 传入元素以便 democlick 可以直接修改 DOM（SVG）实现变色
            democlick(fav as HTMLElement)
          })
        }

        const share = el.querySelector('.js-demo-share') as HTMLElement | null
        if (share) {
          share.addEventListener('click', (ev) => {
            ev.stopPropagation()
            // 这里可以实现分享逻辑或调用 demo 方法
            console.log('share clicked')
          })
        }
        // 绑定详情按钮，调用外部回调将 popupContent 传回调用方
        const detailBtn = el.querySelector('.js-popup-detail') as HTMLElement | null
        if (detailBtn) {
          detailBtn.addEventListener('click', (ev) => {
            ev.stopPropagation()
            try {
              if (eventHandlers && typeof eventHandlers.onPopupDetail === 'function') {
                eventHandlers.onPopupDetail(popupContent)
              }
            } catch (e) {
              console.warn('onPopupDetail handler error', e)
            }
          })
        }
      })
    } catch (e) {
      // 捕获任何不支持的 popup 事件 API 错误
      console.warn('Unable to bind popup internal listeners', e)
    }

    // 添加点击事件
    marker.marker.getElement().addEventListener('click', (e) => {
      e.stopPropagation()
      // 关闭其他弹出窗口
      closeAllPopups()
      // 打开当前弹出窗口
      marker.marker.togglePopup()
    })

    // 打开传入的弹窗
    if(show){
      setTimeout(() =>{
        marker.marker.togglePopup()
      } , 1000)
      
    }

    return { marker, popup }
  } catch (error) {
    console.error('添加带弹出窗口的标记失败:', error)
    return { marker: null, popup: null }
  }
}

/**
 * 关闭所有弹出窗口
 */
const closeAllPopups = (): void => {
  markers.value.forEach(markerData => {
    const popup = markerData.marker.getPopup()
    if (popup && popup.isOpen()) {
      popup.remove()
    }
  })
}

/**
 * 批量添加带弹出窗口的标记
 */
const addMultipleMarkersWithPopups = (
  items: Array<{ lngLat: LngLatLike; popupContent: PopupContent; show?: boolean }>,
  markerOptions?: MarkerOptions,
  popupOptions?: PopupOptions,
): Array<{ marker: MapboxMarker | null; popup: Popup | null }> => {
  return items.map(item => 
    addMarkerWithPopup(item.lngLat, item.popupContent, markerOptions, popupOptions, item.show)
  )
}
const democlick = (el?: HTMLElement) => {
  try {
    if (!el) {
      console.log('demo click')
      return
    }
    // 在按钮内查找 svg 元素并切换颜色类
    const svg = el.querySelector('svg')
    if (svg) {
      svg.classList.toggle('fill-red-500')
      svg.classList.toggle('text-red-500')
      svg.classList.toggle('text-gray-800')
    }
  } catch (e) {
    console.warn('democlick error', e)
  }
}
/**
 * 创建弹出窗口HTML内容
 */
  const createPopupHTML = (content: any): string => {
    return `<div class="overflow-hidden rounded-xl">
        <div class="relative h-48 w-full overflow-hidden">
        <img 
          src='${content?.coverImageSrc}'
          class="w-full h-full rounded-t-xl object-cover transition-transform duration-500 hover:scale-110" />
           <div class="absolute top-4 right-2 flex gap-2">
            <button 
              class="js-demo-fav w-8 h-8 rounded-full flex items-center justify-center bg-white/80 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-110"
              aria-label="Add to favorites">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-heart text-gray-800"><path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"></path></svg></button>
            <button class="js-demo-share w-8 h-8 rounded-full flex items-center justify-center bg-white/80 text-gray-800 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-110" aria-label="Share"><svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="lucide lucide-share2"><circle cx="18" cy="5" r="3"></circle><circle cx="6" cy="12" r="3"></circle><circle cx="18" cy="19" r="3"></circle><line x1="8.59" x2="15.42" y1="13.51" y2="17.49"></line><line x1="15.41" x2="8.59" y1="6.51" y2="10.49"></line></svg></button></div>            
          </div>
        </div>


      <div class="p-3 relative">
        <h4 class="font-bold text-sm md:text-base">${content?.title}</h4>
        <div class="flex items-center text-xs mt-1 mb-2">                
          <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="text-slate-600 text-xs"><path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/><circle cx="12" cy="10" r="3"/></svg>          
          <span class='text-slate-600'>
            ${content?.region}
          </span>
        </div>
        <p class='text-xs text-slate-600 line-clamp-2'>
          ${content?.description}
        </p>

    
        <div class="flex justify-between items-center mt-2 text-xs">
          <div class="flex items-center space-x-2">
            <span class='text-blue-600'>
            深度：${content?.visibility_meters}，${content?.difficulty}
            </span>           
          </div>
        </div>

        <button class="text-center text-sm text-blue-600 absolute top-3 right-3 cursor-pointer js-popup-detail">详情</button>
      </div>


      <div class="w-full h-1 bg-linear-to-r from-blue-500 to-cyan-400"></div>
    </div>`
  }

  
  /**
   * 移除指定标记
   * @param id - 标记ID
   */
  const removeMarker = (id: string): void => {
    const index = markers.value.findIndex(marker => marker.id === id)
    if (index !== -1) {
      const md = markers.value[index]
      if (md && md.marker) {
        md.marker.remove()
      }
      markers.value.splice(index, 1)
    }
  }

  /**
   * 清除所有标记
   */
  const clearMarkers = (): void => {
    markers.value.forEach(marker => {
      marker.marker.remove()
    })
    markers.value = []
  }

  /**
   * 飞到指定位置
   * @param lngLat - 目标经纬度
   * @param zoom - 缩放级别（可选）
   */
  const flyTo = (lngLat: LngLatLike, zoom: number = 12): void => {
    if (!map.value) {
      console.warn('地图未初始化，无法执行飞行动画')
      return
    }

    try {
      map.value.flyTo({
        center: lngLat,
        zoom: zoom,
        essential: true,
        duration: 2000 // 动画持续时间（毫秒）
      })
    } catch (error) {
      console.error('执行飞行动画失败:', error)
    }
  }

  /**
   * 设置地图样式
   * @param style - 地图样式URL
   */
  const setStyle = (style: string): void => {
    if (!map.value) {
      console.warn('地图未初始化，无法设置样式')
      return
    }

    try {
      map.value.setStyle(style)
    } catch (error) {
      console.error('设置地图样式失败:', error)
    }
  }

  /**
   * 获取地图实例
   * @returns 地图实例或 null
   */
  const getMap = (): Map | null => {
    return map.value
  }

  /**
   * 获取所有标记
   * @returns 标记数组
   */
  const getMarkers = (): MapboxMarker[] => {
    return markers.value
  }

  /**
   * 根据ID查找标记
   * @param id - 标记ID
   * @returns 标记对象或 undefined
   */
  const getMarkerById = (id: string): MapboxMarker | undefined => {
    return markers.value.find(marker => marker.id === id)
  }

  /**
   * 创建线
   */
  const addLine = () => {
    map.value?.addSource('route' , {type: 'geojson',
        data: {
          type: 'Feature',
          properties: {},
          geometry: {
            type: 'LineString',
            coordinates: [
              // 上海起飞段
              [121.8058, 31.1434],  // 上海浦东机场
              [121.70, 31.00],     // 上海东南方向
              [121.50, 30.50],     // 杭州湾上空
              
              // 向南飞行
              [121.00, 29.50],     // 浙江南部
              [120.00, 28.00],     // 温州附近
              [119.00, 26.50],     // 福建北部
              
              // 台湾海峡
              [118.50, 25.50],     // 福州附近
              [118.00, 24.50],     // 厦门附近
              [117.00, 23.00],     // 台湾海峡中部
              
              // 进入南海
              [115.50, 21.50],     // 广东外海
              [114.00, 20.00],     // 香港以南
              [112.00, 18.50],     // 海南岛以东
              
              // 南海中部
              [110.00, 17.00],     // 南海中部
              [108.00, 16.00],     // 越南岘港附近
              
              // 进入东南亚
              [106.50, 15.50],     // 越南中部
              [105.00, 16.00],     // 老挝边境
              
              // 泰国湾上空
              [103.50, 15.50],     // 泰国东北部
              [102.00, 14.50],     // 呵叻附近
              
              // 曼谷进场
              [100.90, 14.00],     // 曼谷北郊
              [100.75, 13.75],     // 曼谷市区
              [100.7472, 13.6931]  // 素万那普机场
            ]
          }
        }
    })

    map.value?.addLayer({
        id: 'route',
        type: 'line',
        source: 'route',
        layout: {
          'line-join': 'round',
          'line-cap': 'round'
        },
        paint: {
          'line-color': 'red',
          'line-width': 8
        }
      });
  }

  /**
   * 清理资源
   */
  const cleanup = (): void => {
    // 清除所有标记
    clearMarkers()

    // 移除地图实例
    if (map.value) {
      // 移除所有事件监听器
      map.value.remove()
      map.value = null
    }

    isLoaded.value = false
  }

  // 组件卸载时自动清理
  onUnmounted(() => {
    cleanup()
  })

  return {
    map,
    isLoaded,
    markers,
    initMap,
    addMarker,
    addPopup,
    removeMarker,
    clearMarkers,
    flyTo,
    setStyle,
    cleanup,
    getMap,
    getMarkers,
    getMarkerById,
    addMarkerWithPopup,
    closeAllPopups,
    addMultipleMarkersWithPopups,
    addLine
  }
}

// 默认导出
export default useMapbox