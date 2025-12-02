export interface PopDetailData {
    show: boolean,
    lngLat: [number, number],
    popupContent: PopupContent
}

export interface PopupContent {
      title: string,
      title_en: string,
      features: string,
      description: string,
      coverImageSrc: string,
      difficulty: string,
      country_name: string,
      region: string,
      visibility_meters: string,
      thumbnail_image_urls: string[],
      business_label: string,
      traffic: string,
      water_flow: string,
      continent_name: string,
      labels: number[],
      jet_lag: string,
      languages: string[],
      costs: string,
      best_seasons: string[],
      rain_seasons: string[]
}