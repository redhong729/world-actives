<template>
  <div class="relative w-screen h-screen">
    <!-- 地图容器 -->
    <div ref="mapContainer" class="w-full h-full" />

    <!-- 筛选类型,如 潜水、滑雪、岛屿等 -->
     <div class="absolute top-20 left-4 z-10">
      <FilterType        
        :theme="theme"     
        @filter-change="changeType"  
        :filiter="diveTypes"    
      />
    </div> 

    <!-- 筛选洲 -->
     <div class="absolute top-20 left-38 z-10">
      <FilterContinent
        :filters="continents"
        :theme="theme"           
        @filter-change="handleFilterContinent"
      />
    </div> 

    <!-- 筛选标签 -->
    <div class="absolute top-20 left-72 z-10 w-md">
      <FilterPanel
        :filters="filters"
        :theme="theme"        
        @filter-change="handleFilterChange"
        @confirm="handleFilterConfirm"
      />
    </div>    
    
    <!-- 弹出层详情 -->
    <PopDetail 
      :visible="popDetailVisible" 
      :data="popDetailData" 
      @close="popDetailVisible = false" 
      :data-labels="filters"
      />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, type Ref } from 'vue'
import { useMapbox } from '@/composable/useMapbox'
import { fetchDiveSites, fetchContinents, fetchLabels } from '@/api/index'
import FilterType from '@/components/FilterType.vue'
import FilterPanel from '@/components/FilterPanel.vue'
import FilterContinent from '@/components/FilterContinent.vue'
import PopDetail from '@/components/PopDetail.vue'

import type { PopupContent } from '@/types/types'
import type { MapboxMarker } from '@/types/mapbox'

// 玩法类型测试数据
const diveTypes = ref([
  {
    id: '1',
    name: '潜水',
    checked: true
  },
  {
    id: '2',
    name: '岛屿',
    checked: false
  },
  {
    id: '3',
    name: '滑雪',
    checked: false
  },
  {
    id: '4',
    name: '跳伞',
    checked: false
  }
])
const typeStyles = [
    {
      color: 'oklch(70.7% 0.165 254.624)', 
      icon: `<svg class="icon" style="width: 24px;height: 24px;vertical-align: middle;fill: currentColor;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="966"><path d="M455.3728 976.896a124.928 124.928 0 1 1 124.928-124.928 124.928 124.928 0 0 1-124.928 124.928z m0-167.936a43.008 43.008 0 1 0 43.008 43.008 43.008 43.008 0 0 0-43.008-43.008z" p-id="967"></path><path d="M887.88992 421.33504l-26.50112-172.25728c-7.168-53.47328-48.10752-97.71008-104.30464-112.64l-1.18784-0.32768h-1.18784c-63.05792-13.63968-166.13376-29.77792-300.6464-29.77792-141.49632 0-237.2608 17.53088-287.66208 30.08512v-0.90112L153.6 138.87488c-56.32 15.01184-97.25952 59.26912-104.448 112.80384l-1.536 11.59168h0.57344l-24.576 159.37536a14.52032 14.52032 0 0 0-0.16384 1.7408 127.16032 127.16032 0 0 0 28.672 102.7072 140.71808 140.71808 0 0 0 108.1344 49.80736H305.152a47.80032 47.80032 0 0 1 13.27104 8.3968c9.728 8.06912 22.1184 21.25824 32.95232 33.01376l3.03104 3.2768c11.53024 12.47232 23.42912 25.37472 37.888 36.70016 13.39392 10.52672 34.38592 24.576 61.76768 24.576 27.0336 0 47.75936-14.0288 61.00992-24.576 14.88896-11.8784 27.3408-25.12896 40.96-39.97696 9.99424-10.99776 22.77376-24.6784 32.768-32.91136 7.61856-6.144 12.288-8.192 13.63968-8.43776h145.408a142.37696 142.37696 0 0 0 107.04896-48.3328 135.92576 135.92576 0 0 0 32.99328-107.29472z m-503.05024 122.24512c12.00128-13.84448 21.27872-29.47072 30.26944-44.56448 1.29024-2.21184 2.58048-4.38272 3.87072-6.53312 11.38688-18.96448 20.25472-32.03072 27.07456-39.936a40.96 40.96 0 0 1 8.00768-7.51616 40.71424 40.71424 0 0 1 7.9872 7.53664c6.92224 7.9872 15.52384 20.66432 27.07456 39.91552 1.29024 2.1504 2.60096 4.32128 3.8912 6.53312 8.99072 15.09376 18.26816 30.72 30.24896 44.544 0.4096 0.49152 0.83968 0.96256 1.26976 1.4336-8.47872 8.192-15.93344 15.72864-22.528 23.06048l-5.59104 6.144c-9.50272 10.48576-18.432 20.3776-26.3168 26.624-8.74496 7.00416-14.47936 8.54016-15.95392 8.54016 0 0-5.2224-0.1024-16.01536-8.56064-10.40384-8.192-23.40864-21.85216-33.56672-32.768l-6.36928-6.94272c-4.77184-5.2224-9.64608-10.5472-14.72512-15.81056 0.4096-0.512 0.90112-1.14688 1.37216-1.69984z m69.2224-172.52352c-23.08096 0-43.74528 10.89536-63.1808 33.32096-11.9808 13.824-21.25824 29.42976-30.22848 44.50304l-3.91168 6.59456c-11.38688 18.944-20.25472 32.03072-27.07456 39.936-5.0176 5.77536-7.96672 7.5776-8.9088 8.04864H160.29696c-21.13536 0-40.22272-8.35584-52.38784-22.9376a54.3744 54.3744 0 0 1-12.00128-45.24032l0.14336-0.77824v-1.14688l26.35776-171.33568v-0.2048c3.13344-23.59296 23.51104-44.89216 49.62304-51.83488s123.0848-30.28992 281.96864-30.28992c129.024 0 226.22208 15.19616 284.9792 27.91424h0.38912a7.45472 7.45472 0 0 0 1.10592 0.14336c25.41568 7.4752 44.48256 28.0576 47.63648 51.712l26.46016 172.032a62.07488 62.07488 0 0 1-14.52032 49.78688c-12.61568 14.336-31.15008 22.26176-52.224 22.26176h-160.44032c-0.94208-0.47104-3.91168-2.29376-8.9088-8.06912-6.84032-7.8848-15.70816-20.95104-27.09504-39.91552l-3.8912-6.5536c-8.99072-15.09376-18.26816-30.72-30.24896-44.544-19.43552-22.50752-40.05888-33.40288-63.1808-33.40288z" p-id="968"></path><path d="M849.14176 892.928h-305.5616a40.96 40.96 0 0 1 0-81.92h305.5616a92.34432 92.34432 0 0 0 92.16-92.16V88.064a40.96 40.96 0 0 1 81.92 0v630.784a174.36672 174.36672 0 0 1-174.08 174.08z" p-id="969"></path></svg>`
    },
    {
      color: 'oklch(89.7% 0.196 126.665)', 
      icon: `
        <svg class="icon" style="width: 24px;height: 24px;vertical-align: middle; color: #333;fill: currentColor;overflow: hidden;" viewBox="0 0 1113 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="906"><path d="M492.009739 880.194783C366.725565 902.277565 178.710261 945.196522 0 1024h971.464348s-14.202435-177.41913-309.381565-165.932522c19.589565-150.928696 57.878261-276.346435 103.156869-378.790956a505.811478 505.811478 0 0 1 1.335652-83.968c-13.490087 7.568696-27.558957 15.137391-41.761391 22.661565-55.963826 116.557913-104.18087 264.013913-126.21913 445.885217-12.55513 1.602783-27.781565 3.695304-45.367653 6.322087-21.593043-163.08313-61.44-288.946087-100.530087-379.948521a470.995478 470.995478 0 0 1-69.89913-27.469913c-0.890435 5.164522-2.226087 10.373565-3.383652 15.582608 41.850435 87.752348 88.909913 220.204522 112.64 401.853218z m100.485565-386.982957c21.548522 13.712696 40.425739 31.610435 54.450087 57.433044a203.286261 203.286261 0 0 0-20.123826-79.115131c-12.55513 7.346087-24.264348 14.692174-34.326261 21.682087z m170.073044 238.369391c180.624696-80.005565 197.142261-315.970783 154.713043-444.326956 69.943652 163.038609 187.792696 248.208696 192.155826 353.636174 21.815652-177.597217-57.566609-333.378783-177.062956-397.668174 62.642087 18.69913 127.866435 52.535652 167.936 102.132869 0.534261-74.48487-85.659826-180.758261-180.134957-135.835826C969.906087 144.65113 927.165217 3.250087 827.837217 0c63.309913 35.528348 31.47687 135.791304 39.268174 201.238261-26.802087-103.379478-158.319304-208.183652-292.507826-183.785739 55.02887 96.478609 196.429913 105.73913 276.034783 186.278956-138.017391-93.495652-323.984696-83.122087-405.23687 2.671305 117.938087-49.41913 162.237217 71.635478 390.811826 27.425391-134.010435 29.829565-288.589913 73.99513-317.44 266.373565 36.329739-71.769043 275.099826-148.168348 334.447305-227.506087-104.626087 202.306783 38.822957 330.351304-90.690783 458.885565zM358.934261 289.346783c52.535652-62.330435 42.206609-125.328696 107.386435-144.829218-81.741913-20.836174-195.005217 67.227826-164.285218 154.312348C206.58087 216.286609 109.434435 283.425391 86.238609 369.085217c36.953043-50.398609 122.523826-37.398261 183.429565-39.624347-122.88 15.716174-235.074783 90.824348-233.472 226.393043 52.847304-65.625043 150.706087-66.782609 259.561739-202.128696-62.998261 100.040348-88.153043 300.966957-28.805565 430.792348-25.86713-118.962087 95.632696-301.768348 70.92313-415.654956 39.090087 46.08 91.180522 64.422957 142.692174 80.272695a327.323826 327.323826 0 0 1 35.261218-84.769391c-51.333565-27.38087-104.670609-40.514783-133.342609-47.460174 75.108174 7.568696 138.24-10.150957 188.193391-19.589565 10.952348-9.97287 22.483478-19.010783 34.370783-27.158261-12.154435-3.82887-23.596522-7.257043-34.059131-11.442087-51.333565-20.346435-90.601739-22.79513-116.780521-19.589565a285.339826 285.339826 0 0 0-95.276522 50.220522z" p-id="907"></path></svg>
      `
    },
    {
      color: 'oklch(98.5% 0 0)', 
      icon: `
        <svg class="icon" style="width: 24px;height: 24px;fill: currentColor; color: #333;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="936"><path d="M263.68 161.28A98.56 98.56 0 0 0 163.84 64 99.2 99.2 0 0 0 64 161.28 99.2 99.2 0 0 0 163.2 256a99.2 99.2 0 0 0 100.48-94.72z m-98.56 704a136.96 136.96 0 0 0 171.52 24.32l214.4-113.28C515.84 741.12 384 666.88 366.72 640 272 561.28 479.36 453.76 479.36 453.76l-13.44-26.88-103.04 64q-30.72 23.04-64 43.52c-56.96 33.92-95.36 32-116.48-12.8s128-101.76 128-101.76-24.32-14.08-35.2-85.76 16.64-128 92.16-136.32a330.88 330.88 0 0 1 236.8 108.16l5.12 6.4 208.64-128a18.56 18.56 0 0 1 24.32 5.12 17.28 17.28 0 0 1-5.12 23.68l-206.72 128a149.12 149.12 0 0 1 24.32 158.08c-33.28 58.88-166.4 101.76-128 139.52 49.92 48 92.8 56.32 121.6 88.32L928 576c8.32-4.48 26.24 5.76 31.36 14.08a25.6 25.6 0 0 1-7.04 30.08l-589.44 313.6c-128 64-204.8-6.4-229.12-51.2-5.76-35.2 26.24-23.04 31.36-14.72zM403.2 413.44l24.96 12.8L448 416h-45.44z" p-id="937"></path></svg>
      `
    },
    {
      color: '#276EF1', 
      icon: `
        <svg class="icon" style="width: 24px;height: 24px;vertical-align: middle;fill: currentColor;overflow: hidden;" viewBox="0 0 1024 1024" version="1.1" xmlns="http://www.w3.org/2000/svg" p-id="876"><path d="M488.32512 61.44a20.48 20.48 0 0 0-1.92512 0.63488C237.568 75.07968 40.96 277.54496 40.96 524.16512c0 19.33312 11.81696 35.90144 26.89024 46.08 6.77888 4.56704 14.82752 7.70048 23.01952 10.24l240.0256 372.46976a20.48 20.48 0 1 0 34.54976-21.74976L141.43488 583.68c13.57824-2.19136 26.03008-6.38976 36.49536-13.43488 0.98304-0.67584 1.59744-1.8432 2.53952-2.56 6.3488 8.43776 12.82048 16.93696 21.77024 23.04 19.16928 13.04576 43.6224 20.95104 70.41024 23.04l138.24 335.99488a20.6848 20.6848 0 0 0 38.4-15.36l-133.12-322.56c20.6848-3.50208 39.58784-10.60864 55.02976-21.11488 6.26688-4.25984 10.28096-10.5472 15.36-16.01536 7.3728 10.77248 15.36 21.44256 26.23488 29.45024 26.23488 19.29216 61.27616 30.72 99.20512 30.72 37.92896 0 72.97024-11.42784 99.20512-30.72 10.8544-7.9872 18.8416-18.67776 26.23488-29.45024 5.07904 5.46816 9.09312 11.75552 15.36 16.01536 15.44192 10.50624 34.32448 17.6128 55.05024 21.11488l-133.12 322.56a20.6848 20.6848 0 0 0 38.4 15.36l138.24-335.99488c26.74688-2.08896 51.22048-9.99424 70.38976-23.04 8.94976-6.10304 15.44192-14.60224 21.77024-23.04 0.94208 0.7168 1.55648 1.88416 2.53952 2.56 10.4448 7.04512 22.9376 11.24352 36.49536 13.43488L658.55488 931.20512a20.48 20.48 0 1 0 34.57024 21.74976l239.98464-372.46976c8.192-2.53952 16.26112-5.67296 23.06048-10.24 15.0528-10.17856 26.86976-26.74688 26.86976-46.08 0-246.784-197.0176-449.35168-446.07488-462.09024A20.48 20.48 0 0 0 529.28512 61.44a20.48 20.48 0 0 0-1.29024 0.63488h-0.63488c-4.46464-0.14336-8.94976-0.6144-13.43488-0.63488a20.48 20.48 0 0 0-1.29024 0A20.48 20.48 0 0 0 512 61.44a20.48 20.48 0 0 0-1.29024 0 20.48 20.48 0 0 0-2.56 0 20.48 20.48 0 0 0-0.6144 0c-3.62496 0.04096-7.31136-0.1024-10.89536 0a20.48 20.48 0 0 0-0.63488 0 20.48 20.48 0 0 0-7.68 0zM512 112.00512c10.60864 13.25056 26.2144 36.37248 42.88512 73.58464C584.33536 251.37152 614.4 358.74816 614.4 524.1856a20.48 20.48 0 0 0 0 1.90464c-0.65536 16.2816-9.87136 32.48128-27.52512 45.4656C568.56576 584.97024 541.65504 593.92 512 593.92s-56.56576-8.92928-74.87488-22.40512c-17.87904-13.12768-27.09504-29.5936-27.52512-46.08a20.48 20.48 0 0 0 0-1.26976 20.48 20.48 0 0 0 0-1.92512c0.24576-164.31104 30.18752-271.1552 59.51488-336.65024 17.2032-38.4 32.5632-60.86656 42.88512-73.58464z m-53.76 6.38976a436.51072 436.51072 0 0 0-26.23488 50.56512C400.1792 240.0256 368.96768 352.64512 368.64 521.60512a20.48 20.48 0 0 0 0 2.56 20.48 20.48 0 0 0 0 1.90464c-0.65536 10.87488-6.94272 21.504-20.48 30.72-13.45536 9.17504-33.85344 15.872-56.95488 16.65024a20.48 20.48 0 0 0-0.63488 0 20.48 20.48 0 0 0-7.04512 0 20.48 20.48 0 0 0-0.63488 0h-0.65536c-23.10144-0.77824-43.49952-7.4752-56.95488-16.65024-13.824-9.40032-20.02944-20.25472-20.48-31.3344a20.48 20.48 0 0 0 0-1.29024 20.48 20.48 0 0 0 0-1.92512c0.9216-249.05728 174.32576-364.2368 253.44-403.84512z m106.25024 0C643.1744 157.51168 819.2 272.44544 819.2 524.16512a20.48 20.48 0 0 0 0 1.90464c-0.65536 10.87488-6.94272 21.504-20.48 30.72-13.45536 9.17504-33.87392 15.21664-56.95488 16.01536a20.48 20.48 0 0 0-6.41024 0 20.48 20.48 0 0 0-1.26976 0.63488c-23.6544-0.57344-44.52352-7.31136-58.24512-16.65024-13.824-9.40032-20.02944-20.25472-20.48-31.3344a20.48 20.48 0 0 0 0-1.29024c0-170.43456-31.37536-283.7504-63.36512-355.20512-9.17504-20.50048-18.7392-36.49536-27.50464-50.56512z m87.6544 7.04512C821.4528 182.49728 942.08 339.57888 942.08 524.16512c0 3.19488-1.37216 7.4752-8.31488 12.14464a43.4176 43.4176 0 0 1-8.33536 3.85024 20.48 20.48 0 0 0-4.46464 0 20.48 20.48 0 0 0-1.92512 0 20.48 20.48 0 0 0-9.60512 3.85024c-2.62144 0.26624-5.5296 0.6144-8.31488 0.6144-13.80352 0-25.7024-3.62496-32.64512-8.2944-6.20544-4.1984-8.00768-7.84384-8.31488-10.89536a20.48 20.48 0 0 0 0-1.26976C860.16 315.1872 744.67328 191.46752 652.16512 125.44z m-280.94464 0.63488C279.18336 191.95904 164.80256 314.7776 163.84 521.6256a20.48 20.48 0 0 0 0 2.56c0 3.19488-1.37216 7.4752-8.31488 12.14464-6.9632 4.7104-18.8416 8.33536-32.64512 8.33536-3.01056 0-6.144-0.32768-8.97024-0.65536A20.48 20.48 0 0 0 102.4 540.16a20.48 20.48 0 0 0-1.92512 0 20.48 20.48 0 0 0-1.90464 0 43.4176 43.4176 0 0 1-8.33536-3.85024C83.29216 531.6608 81.92 527.36 81.92 524.1856c0-184.32 120.4224-340.84864 289.28-398.09024z" p-id="877"></path></svg>
      `
    }
]


// 响应式数据
const mapContainer: Ref<HTMLElement | null> = ref(null)
const selectedMarker = ref<MapboxMarker | null>(null)

const markerStyle = ref(typeStyles[0])

const divePoints = ref<any>(null)

const continents = ref({
  continent: [],
  currentLabel: "0",
  currentLabelName: ""
})


interface LabelItem { id: string; name: string; icon?: string; description?: string; updated_at?: string; created_at?: string }
const filters = ref<{ labels: LabelItem[]; tags: string[] }>({
  labels: [],
  tags: []
})

const theme = ref<'light' | 'dark'>('light')
const popDetailVisible = ref(false)
const popDetailData = ref<PopupContent | null>(null)


// 初始化 Mapbox
const {
  initMap,
  addMultipleMarkersWithPopups,
  clearMarkers,
  flyTo,
  closeAllPopups
} = useMapbox(
  mapContainer,
  {
    zoom: 1,
    style: 'mapbox://styles/mapbox/outdoors-v12'
  },
  {
    onLoad: (mapInstance) => {
      console.log('地图加载完成:', mapInstance)
      loadDiveSites(continents.value.currentLabel)
      //addLine()
    },
    onClick: (e) => {
      console.log('地图点击位置:', e.lngLat)
      closeAllPopups()
      selectedMarker.value = null
    }
    ,
    onPopupDetail: (content: any) => {
      popDetailData.value = content
      popDetailVisible.value = true
    }
  }
)

// 加载潜点数据
const loadDiveSites = async (continentId: string, label_ids?:string) => {
  try {
    let params = {}
    if(label_ids){
      params = {
        ...params,
        label_ids: label_ids
      }
    }

    if(continentId){
      params = {
        ...params,
        continent_id: continentId
      }
    }

    const res = await fetchDiveSites(params)
    if (res.resStatus.message === 'success') {
      divePoints.value = res.data
      updateMapMarkers()
    }
  } catch (error) {
    console.error('加载潜点数据失败:', error)
  }
}

// 加载大洲列表
const loadContinents = async () => {
  try{
    const res = await fetchContinents()
    if (res.resStatus.message === 'success') {
      continents.value.currentLabel = res.data?.list?.[0].cid
      continents.value.currentLabelName = res.data?.list?.[0].cname
      continents.value.continent = res.data?.list
    }

  }catch (error) {
    console.error('加载大洲数据失败:', error)
  }
}

// 加载标签数据
const loadLabels = async () => {
  try{
    const res = await fetchLabels()
    if (res.resStatus.message === 'success') {
      filters.value.labels = res.data?.list || []
    }
  }catch (error) {
    console.error('加载标签数据失败:', error)
  }
}

// 筛选条件变化处理
const handleFilterChange = (newFilters: any) => {
  filters.value = newFilters
  // // 这里可以根据筛选条件过滤数据
  // applyFilters()
}

const handleFilterContinent =  async (newContinents: any) => {
  try {
    // `newContinents` 可能是一个 Ref 或普通对象，兼容两种情况
    const payload = (newContinents && typeof newContinents === 'object' && 'value' in newContinents)
      ? newContinents.value
      : newContinents

    // 更新本地状态
    continents.value = payload
    filters.value = {
      ...filters.value,
      tags: []
    }
    // 根据新的 currentLabel 重新请求潜点数据并刷新地图标记
    const continentId = payload?.currentLabel || ''
    if (continentId) {
      await loadDiveSites(continentId)
      // `loadDiveSites` 会在成功时调用 `updateMapMarkers`，但为保险起见再调用一次
      updateMapMarkers()
    }
  } catch (error) {
    console.error('处理洲筛选失败:', error)
  }
}

// 确认筛选
const handleFilterConfirm = () => {
  applyFilters()
  closeAllPopups()
}

// 应用筛选条件
const applyFilters = async () => {
  // 这里实现筛选逻辑
  const label_ids: string[] = []
  const labels = Array.isArray(filters.value.labels) ? filters.value.labels : []
  const selectedTags = Array.isArray(filters.value.tags) ? filters.value.tags : []
  for (const label of labels) {
    if (label && typeof label.name === 'string' && selectedTags.includes(label.name)) {
      if (label.id) label_ids.push(String(label.id))
    }
  }

  await loadDiveSites(continents.value.currentLabel, label_ids.join(','))

  updateMapMarkers()
}

// 更新地图标记
const updateMapMarkers = () => {
  if (!divePoints.value?.list) return

  clearMarkers()

  const filteredData = filterDiveSites(divePoints.value.list)
  const markersData = filteredData.map((item: any, index: number) => ({
    show: index === 0,
    lngLat: [Number(item.longitude) || 0, Number(item.latitude) || 0] as [number, number],
    popupContent: {
      title: item.name,
      title_en: item.name_en,
      features: item.features,
      description: item.description,
      coverImageSrc: item.cover_image_url,
      difficulty: item.difficulty,
      country_name: item.country_name,
      continent_name: item.continent_name,
      region: item.raw_payload?.slice(1).join(',') || '',
      visibility_meters: item.visibility_meters,
      thumbnail_image_urls: item.thumbnail_image_urls,
      business_label: item.business_label,
      traffic: item.traffic,
      water_flow: item.water_flow,
      labels: item.labels,
      jet_lag: item.jet_lag,
      languages: item.languages,
      costs: item.costs,      
      best_seasons: item.best_seasons,
      rain_seasons: item.rain_seasons,
    }
  }))
  

  addMultipleMarkersWithPopups(
    markersData,
    { 
      style: markerStyle.value
    } as any,
    {
      offset: 25,
      closeOnClick: false,
      onOpen: (marker: MapboxMarker) => {
        selectedMarker.value = marker
      }
    } as any
  )

  // 飞到第一个标记位置
  if (markersData.length > 0) {
    const firstMarker = markersData[0] || {lngLat: [0,0]}
    flyToLocation(firstMarker.lngLat[0], firstMarker.lngLat[1])
  }
}

// 筛选潜点数据
const filterDiveSites = (sites: any[]) => {
  let filtered = sites

  // 按标签筛选
  // if (filters.value.labels.length > 0) {
  //   filtered = filtered.filter(site => {
  //     const siteFeatures = site.features || []
  //     return filters.value.labels.some(tag => 
  //       siteFeatures.includes(tag)
  //     )
  //   })
  // }

  return filtered
}

// 飞到指定位置
const flyToLocation = (lng: number, lat: number): void => {
  flyTo([lng, lat], 4)
}

// 切换地图样式
// const changeStyle = (): void => {
//   const styles = [
//     'mapbox://styles/mapbox/light-v11',
//     'mapbox://styles/mapbox/dark-v11',
//     'mapbox://styles/mapbox/streets-v12',
//     'mapbox://styles/mapbox/satellite-v9'
//   ]
//   const currentStyle = map.value?.getStyle().sprite
//   const nextStyle = styles[(styles.findIndex(style => 
//     currentStyle?.includes(style.split('/').pop() || '')
//   ) + 1) % styles.length]
  
//   setStyle(nextStyle)
  
//   // 根据地图样式切换主题
//   theme.value = nextStyle.includes('dark') ? 'dark' : 'light'
// }

// 切换类型
const changeType = (type: string): void => {
  console.log('切换类型:', type)
  // 这里可以根据类型切换不同的数据或样式
  markerStyle.value = typeStyles[Number(type) - 1] || typeStyles[0]
  diveTypes.value = diveTypes.value.map(item => ({
    ...item,
    checked: item.id === type
  }))
  updateMapMarkers()
}

onMounted(() => {
  loadContinents()  
  loadLabels()
  if (mapContainer.value) {
    initMap()
  }
  
  
})
</script>

<style scoped>
/* 自定义样式 */
.backdrop-blur-sm {
  backdrop-filter: blur(4px);
}
</style>

<style lang="css">
  .custom-popup{
    width: 18rem;
  }
  .custom-popup .mapboxgl-popup-content{
    padding: 0;
    border-radius: var(--radius-xl);
  }
</style>