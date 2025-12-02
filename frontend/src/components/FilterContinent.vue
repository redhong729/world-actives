<template>
  <div class="space-y-3 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-4 mb-2 w-30 cursor-pointer" @click.stop="toggleBlock">
    <!-- 标题-->
    <div class="flex justify-between items-center" >
      <div class="flex items-center">
        <span class="text-lg font-medium mr-2">{{ props.filters.currentLabelName }}</span>
      </div>

      <ChevronDown v-if="!blockStatus" />
      <ChevronUp v-if="blockStatus" />
    </div>
  </div>
  <transition 
    enter-active-class="transition-all duration-200 ease-out"
    leave-active-class="transition-all duration-200 ease-in" 
    enter-from-class="opacity-0 -translate-y-6 scale-95"
    enter-to-class="opacity-100 translate-y-0 scale-100" 
    leave-from-class="opacity-100 translate-y-0 scale-100"
    leave-to-class="opacity-0 -translate-y-6 scale-95">
    <div 
      ref="root"
      class="space-y-3 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg" v-show="blockStatus">

      <ul>
        <li 
          class="p-4 rounded-lg cursor-pointer transition-colors text-lg hover:bg-blue-500 hover:text-white"
          v-for="(item,index) in props.filters.continent"
          :key="index"
          :class='item.cid === props.filters.currentLabel ? "bg-blue-500 text-white" : ""'
          @click="(e) => handleContinentChange(e, item.cid, item.cname)"
        >
          {{ item?.cname }}
        </li>
        
      </ul>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, watch, onBeforeUnmount } from 'vue'
import { ChevronUp, ChevronDown } from 'lucide-vue-next'

interface Continents {
  continent: {
    cname: string,
    cid: string,
    cnumber: number,
    areas: string
  }[]
  currentLabel : string
  currentLabelName: string
}

interface Props {
  filters: Continents
  theme: 'light' | 'dark'
}

const props = defineProps<Props>()
const emit = defineEmits<{
  filterChange: [filters: Continents]
}>()

const blockStatus = ref(false)

const toggleBlock = () => {
  blockStatus.value = !blockStatus.value 
}

const root = ref<HTMLElement | null>(null)

const localFilters = ref<Continents>({ ...props.filters })

// 监听器
watch(() => props.filters, (newFilters) => {
  localFilters.value = { ...newFilters }
}, { deep: true })

// 方法
const handleContinentChange = (e: Event, cid: string, cname:string) => {
  // 阻止事件冒泡，避免触发外层的 toggle
  e.stopPropagation()

  const newContinents = {
    continent: localFilters.value.continent,
    currentLabel: cid,
    currentLabelName: cname
  }

  // 更新本地状态并通知父组件
  localFilters.value = {  ...newContinents }
  emit('filterChange', newContinents)

  // 选择后收起面板（可选）
  blockStatus.value = false
}

const onDocumentClick = (e: MouseEvent) => {
  
  if (!blockStatus.value) return
  const el = root.value
  if (!el) return
  const target = e.target as Node | null
  if (!target) return
  if (!el.contains(target)) {
    toggleBlock()
  }
}

watch(blockStatus, (val) => {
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

