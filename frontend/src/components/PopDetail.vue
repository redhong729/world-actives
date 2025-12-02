<template>
  <transition enter-active-class="transition-all duration-400 ease-out-back"
    leave-active-class="transition-all duration-300 ease-in" enter-from-class="opacity-0 translate-x-10"
    enter-to-class="opacity-100 translate-x-0" leave-from-class="opacity-100 translate-x-0"
    leave-to-class="opacity-0 translate-x-10">
    <div ref="root" v-show="visible"
      class="lg:block absolute right-6 bottom-6 w-sm top-20 overflow-y-auto rounded-xl shadow-xl backdrop-blur-md bg-opacity-95 z-30 bg-white/95">
      <div class="relative h-full flex flex-col">
        <!-- 关闭按钮 S -->
        <button @click.prevent="$emit('close')"
          class="absolute top-4 right-4 z-10 w-10 h-10 rounded-full flex items-center justify-center bg-white text-gray-800 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-110 cursor-pointer"
          aria-label="Close">
          <X :size="20" />
        </button>
        <!-- 关闭按钮 E -->

        <!-- 轮播图 + 互动按钮 S -->
        <div class="relative h-64 overflow-hidden">
          <Swiper :modules="[Navigation]" :free-mode="false" :slides-per-view="1" :space-between="0"
            :navigation="{ prevEl: '.activity-prev', nextEl: '.activity-next' }" class="activity-swiper h-full">
            <SwiperSlide class="bg-white overflow-hidden" v-for="(albums, index) in data?.thumbnail_image_urls || []"
              :key="index">
              <img :src="albums || ''" class="w-full h-full object-cover hover:scale-110 duration-300" />
            </SwiperSlide>
          </Swiper>

          <button
            class="activity-prev absolute top-1/2 left-2 bg-white/90 rounded-full z-10 cursor-pointer disabled:cursor-not-allowed disabled:opacity-20"
            aria-label="上一项">
            <ChevronLeft :size="32" :strokeWidth="1" class="text-gray-800" />
          </button>
          <button
            class="activity-next absolute top-1/2 right-2 bg-white/90 rounded-full z-10 cursor-pointer disabled:cursor-not-allowed disabled:opacity-20"
            aria-label="下一项">
            <ChevronRight :size="32" :strokeWidth="1" class="text-gray-800" />
          </button>

          
        </div>
        <!-- 轮播图 + 互动按钮 E -->

        <div class="p-5 space-y-4 overflow-y-auto flex-1">
          <div class="flex items-baseline relative">
            <h2 class="text-2xl font-bold">{{ data?.title }}</h2>
            <span v-if="data?.title_en" class="text-md text-gray-600 ml-2">({{ data?.title_en }})</span>
          </div>

          <div class="flex items-center gap-1 text-base whitespace-nowrap">
            <Flame :size="18" class="text-orange-700" /><span v-if="data?.business_label">{{ data?.business_label }}</span>
          </div>

          <!-- 特色潜水标签 S -->
          <ul class="grid grid-cols-5 gap-4 mb-4 text-xs text-center">
            <li class="bg-gray-100 rounded-md flex flex-col items-center gap-2 cursor-pointer pb-2"
              v-for="label in (dataLabels?.labels.filter((i: { id: number, description: string, name: string }) => data?.labels?.includes(Number(i.id)))) || []"
              :key="'label_' + label.id" :title='label.description'>
              <div class="p-2 pb-0">
                <img :src='"https://www.hellodive.com" + label.icon' :alt='label.description' />
              </div>
              <span class="whitespace-nowrap">{{ label.name }}</span>
            </li>

          </ul>
          <!-- 特色潜水标签 E -->

          <div>
            <p class="text-sm text-gray-600 leading-relaxed">{{ data?.description }}</p>
          </div>

          <!-- 潜水详情 S -->
          <div>
            <h3 class="font-medium mb-3">潜水详情</h3>
            <div class="grid grid-cols-2 gap-4">
              <!-- 难度 -->
              <div class="p-3 rounded-lg flex flex-col gap-2 bg-gray-100">
                <div class="flex items-center gap-2">
                  <Weight :size="16" class="text-yellow-500" />                 
                  <span class="text-sm font-medium">难度</span>
                </div>
                <span class="text-sm">{{ data?.difficulty || '—' }}</span>
              </div>

              <!-- 能见度 -->
              <div class="p-3 rounded-lg flex flex-col gap-2 bg-gray-100">
                <div class="flex items-center gap-2">
                  <Eye :size="16" class="text-green-500" />
                  <span class="text-sm font-medium">能见度</span>
              </div>
                <span class="text-lg font-bold">{{ data?.visibility_meters ?? '—' }}</span>
              </div>

              <!-- 水流 -->
              <div class="p-3 rounded-lg flex flex-col gap-2 bg-gray-100">
                <div class="flex items-center gap-2">
                  <Waves :size="16" class="text-blue-500" />
                  <span class="text-sm font-medium">水流</span>
              </div>
                <span class="text-sm">{{ data?.water_flow ?? '—' }}</span>
              </div>

              <!-- 特色 -->
              <div class="p-3 rounded-lg flex flex-col gap-2 bg-gray-100">
                <div class="flex items-center gap-2">
                  <Droplets :size="16" class="text-red-500" />
                  <span class="text-sm font-medium">特色</span>
              </div>
                <span class="text-sm">{{ data?.features ?? '—' }}</span>
              </div>
              
            </div>
          </div>
          <!-- 潜水详情 E -->

          <!-- 潜水季节 S -->
          <div v-if="data?.best_seasons">
            <h3 class="font-medium mb-3">最佳季节</h3>
            <div class="p-3 rounded-lg flex items-center gap-3 bg-gray-100">
              <Calendar :size="16" class="text-blue-500"  />
              <span class="text-sm">{{ data?.best_seasons?.join('月,') }}月</span>
            </div>
          </div>

          <div v-if="data?.rain_seasons">
            <h3 class="font-medium mb-3">雨季</h3>
            <div class="p-3 rounded-lg flex items-center gap-3 bg-gray-100">
              <Calendar :size="16" class="text-blue-500"  />
              <span class="text-sm">{{ data?.rain_seasons?.join('月,') }}月</span>
            </div>
          </div>
          <!-- 潜水季节 E -->

          <!-- 潜水区域 S -->
          <div>
            <h3 class="font-medium mb-3">潜水地区</h3>
            <div class="flex items-center gap-1 mb-1">
              <MapPin :size="16" class="text-blue-500" /><span>{{ data?.country_name }}</span>
            </div>
            <p class="text-sm text-gray-600 mt-1" v-if="data?.jet_lag">
              时差：{{ data?.jet_lag || '—' }}
            </p>
            <p class="text-sm text-gray-600 mt-1" v-if="data?.languages">
              语言：{{ data?.languages?.join(',') || '—' }}
            </p>
            <p class="text-sm text-gray-600 mt-1" v-if="data?.costs">
              消费：{{ data?.costs }}
            </p>
            <p class="text-sm text-gray-600 mt-1" v-if="data?.traffic">
              交通：{{ data?.traffic || '—'  }}
            </p>
            
          </div>
          <!-- 潜水区域 E -->
          <div class="h-20" />                   
        </div>

        <div class="absolute bottom-0 left-0 right-0 flex gap-3 p-5 bg-white/90 backdrop-blur-lg">
          <div class="flex gap-3 z-10">
            <button
              class="w-10 h-10 rounded-full flex items-center justify-center bg-white/80 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-110"
              aria-label="Remove from favorites">
              <Heart :size="20" />
            </button>
            <button
              class="w-10 h-10 rounded-full flex items-center justify-center bg-white/80 text-gray-800 backdrop-blur-md shadow-lg transition-all duration-300 hover:scale-110"
              aria-label="Share">
              <Share2 :size="20" />
            </button>
          </div>
          <button
            class="flex-1 flex items-center justify-center gap-2 px-4 py-3 rounded-full bg-green-500 text-white font-medium transition-all duration-300 hover:bg-green-600 hover:shadow-lg hover:shadow-green-500/20">规划行程</button>
        </div>

      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { defineEmits, defineProps, ref, watch, onBeforeUnmount } from 'vue'
import { X, Heart, Share2, MapPin, Waves, ChevronLeft, ChevronRight, Flame,Droplets,Eye, Weight,Calendar } from 'lucide-vue-next'
import { Swiper, SwiperSlide } from 'swiper/vue'
import { Navigation } from 'swiper/modules'

import type { PopupContent } from '@/types/types'

const props = defineProps<{
  visible: boolean
  data: PopupContent | null
  dataLabels?: any
}>()
const emit = defineEmits<{
  (e: 'close'): void
}>()

const root = ref<HTMLElement | null>(null)

const onDocumentClick = (e: MouseEvent) => {
  if (!props.visible) return
  const el = root.value
  if (!el) return
  const target = e.target as Node | null
  if (!target) return
  if (!el.contains(target)) {
    emit('close')
  }
}

watch(() => props.visible, (val) => {
  if (val) {
    document.addEventListener('click', onDocumentClick)
  } else {
    document.removeEventListener('click', onDocumentClick)
  }
})

onBeforeUnmount(() => {
  document.removeEventListener('click', onDocumentClick)
})

</script>

<style>
@import "swiper/css";
@import "swiper/css/navigation";
</style>