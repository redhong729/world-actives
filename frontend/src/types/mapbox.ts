import type { Map, Marker, Popup, MapboxOptions, LngLatLike, MarkerOptions, PopupOptions } from 'mapbox-gl'
import type { Ref } from 'vue'

export interface UseMapboxOptions extends Omit<MapboxOptions, 'container'> {
  // 可以添加自定义选项
}

export interface PopupContent {
  title?: string
  title_en?: string
  description?: string
  coverImageSrc?: string
  difficulty?: string
  country_name?: string
  continent_name?: string
  region?: string
  visibility_meters?: number
  thumbnail_image_urls?: any
  business_label?: any
  traffic?: any
  water_flow?: any
  labels?: any
  jet_lag?: any
  languages?: any
  costs?: any
  best_seasons?: any
  rain_seasons?: any
  // 允许额外字段
  [key: string]: any
}

export interface MapboxMarker {
  marker: Marker
  id: string
  lngLat: [number, number]
}

export type OptionsWithStyle = MarkerOptions & { style?: { color: string; icon?: string } };

export interface UseMapboxReturn {
  map: Ref<Map | null>
  isLoaded: Ref<boolean>
  markers: Ref<MapboxMarker[]>
  initMap: () => Map | null
  addMarker: (lngLat: LngLatLike, options?: MarkerOptions & OptionsWithStyle, id?: string) => MapboxMarker | null
  addPopup: (lngLat: LngLatLike, content: string, options?: PopupOptions) => Popup | null
  removeMarker: (id: string) => void
  clearMarkers: () => void
  flyTo: (lngLat: LngLatLike, zoom?: number) => void
  setStyle: (style: string) => void
  cleanup: () => void
  getMap: () => Map | null
  getMarkers: () => MapboxMarker[]
  getMarkerById: (id: string) => MapboxMarker | undefined,
  addMarkerWithPopup: (lngLat: LngLatLike, popupContent: any, markerOptions?: MarkerOptions, popupOptions?: PopupOptions, show?: boolean) => { marker: MapboxMarker | null; popup: Popup | null }
  closeAllPopups: () => void
  addMultipleMarkersWithPopups: (items: Array<{ lngLat: LngLatLike; popupContent: PopupContent; show?: boolean }>, markerOptions?: MarkerOptions, popupOptions?: PopupOptions) => Array<{ marker: MapboxMarker | null; popup: Popup | null }>
  // 可选的开发工具方法
  addLine?: () => void
}

export interface MapboxEventHandlers {
  onLoad?: (map: Map) => void
  onClick?: (e: mapboxgl.MapMouseEvent) => void
  onMove?: (e: mapboxgl.MapboxEvent) => void
  onPopupDetail?: (content: any) => void
}

declare global {
  interface Window {
    handleDetailClick: (data: any) => void
  }
}