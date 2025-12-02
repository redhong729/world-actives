export interface DiveSite {
    // 潜水点信息
    id: string;
    continent: string;  //大洲
    country: string;    //国家
    region: string;     //地区

    nameCn: string;       //潜水点中文名称
    nameEn: string;       //潜水点英文名称
    aliasNames: string[]; //别名
    businessLabel: string; //商业标签
    coverImageUrl: string; //封面图片地址
    thumbnailImageUrls: string[]; //缩略图地址
    description: string;  //描述介绍
    detail: string;       //详情 - 富文本
    
    labels: Labels[]; //标签
    bestSeasons?: string[]; //最佳季节
    rainSeasons?: string[]; //多雨季节
    jetLag?: string; //时差
    languages?: string[]; //语言
    difficulty?: string;  //难度
    features?: string;   //特色
    visibilityMeters?: string; //能见度    
    waterFlow?: string; //水流
    costs?: string; // 消费
    traffic?: string; //交通

    location: {
        latitude: number;  //纬度
        longitude: number; //经度
    };
    
    divePoints: divePoint[]; //水下潜点列表
}

export interface Labels {
    //标签
    id: string;    
    name: string;
    icon: string;
    desc:string;
}

export interface divePoint{
    //潜点
    avatarUrl: string; //头像
    name: string; //名称
    type: string; //类型
    depthMeters: string; //深度
    methodInwater: string; //入水方式
    desc: string; //描述
}

export interface City {
    // 城市记录（整合后的最终数据）
    id: string;                    // 城市唯一ID
    continentId: string,
    continentName: string,
    countryId: string,
    countryName: string,
    cityCn: string;            // 中文名
    cityEN: string;            // 英文名
    url: string;               // 城市页面URL
    img: string;               // 城市缩略图    
    aliasNames?: string[];      // 别名
    recommandReason?: string;   // 推荐理由
    cityNameExtra?: string      // 如 中国台湾
}

export interface Region {
  name: string;           // "亚洲"
  slug?: string;          // "asia"
  url: string;            // "/dive/region/11.html"
  id: string;          // url上提取的id
  level: 'continent' | 'subregion' | 'country';
  parent_id?: number;     // 父级区域ID
  children: Region[];     // 子区域
  metadata: {
    has_children: boolean; // 是否有子项
    item_count: number;   // 子项数量
  };
}