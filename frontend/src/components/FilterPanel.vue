<template>
  <div class="space-y-3 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-4 mb-2 w-30 cursor-pointer" @click.stop="toggleBlock">
    <!-- 标题和重置按钮 -->
    <div class="flex justify-between items-center ">
      <div class="flex items-center">        
        <span class="text-lg font-medium mr-2">{{ (localFilters?.tags?.length || 0) > 0 ? '已选' : '筛选'  }}</span>
        <span 
          v-show="(localFilters.tags?.length || 0) > 0"
          class="inline-flex items-center justify-center px-1.5 py-0.5 rounded-full text-xs font-medium bg-blue-500 text-white">
        {{ localFilters.tags?.length}}
        </span>
      </div>

      <ChevronDown v-if="!blockStatus" />
      <ChevronUp v-if="blockStatus" />      

    </div>
  </div>
  <transition enter-active-class="transition-all duration-200 ease-out"
    leave-active-class="transition-all duration-200 ease-in" enter-from-class="opacity-0 -translate-y-6 scale-95"
    enter-to-class="opacity-100 translate-y-0 scale-100" leave-from-class="opacity-100 translate-y-0 scale-100"
    leave-to-class="opacity-0 -translate-y-6 scale-95">
    <div class="space-y-3 bg-white/90 backdrop-blur-sm rounded-lg shadow-lg p-4" 
      v-show="blockStatus"
      ref="root"
    >

      <!-- 筛选内容区域 -->
      <div class="space-y-3 overflow-y-auto max-h-160">       
        <!-- 特色标签筛选 -->
        <FilterSection title="特色标签" :is-expanded="expandedSections.tags"
          @toggle="() => toggleSection('tags')" :has-active-filters="localFilters?.tags?.length || 0" :theme="theme">
          <CheckboxFilter 
            :options="allTags" 
            :selected-options="localFilters.tags || []" 
            @option-change="handleTagChange"
            :theme="theme" />
        </FilterSection>
      </div>

      <!-- 确认按钮 -->
      <div class="flex">
        <button           
          @click="handleReset"
          :class="theme === 'dark' ? 'text-blue-400 hover:text-blue-300' : 'text-blue-600 hover:text-blue-700'"
          class="text-base transition-colors w-20">
          重置
        </button>
        <button @click="handleConfirm" :class="[
          theme === 'dark'
            ? 'bg-blue-600 hover:bg-blue-700 hover:shadow-blue-500/20'
            : 'bg-blue-500 hover:bg-blue-600 hover:shadow-blue-500/20',
          'flex-1 py-3 rounded-lg font-medium transition-all duration-300 hover:shadow-lg text-white'
        ]">
          查看结果
          <!-- (<span class="text-base font-bold">{{ filteredCount }}</span>) -->
        </button>
      </div>
    </div>
  </transition>
</template>

<script setup lang="ts">
import { ref, watch, computed, onBeforeUnmount } from 'vue'
import CheckboxFilter from './CheckboxFilter.vue'
import FilterSection from './FilterSection.vue'
import { ChevronUp, ChevronDown } from 'lucide-vue-next'

interface Labels {
  id: string,
  name: string,
  icon?: string,
  description?: string,
  updated_at?: string,
  created_at?: string
}

interface Filters {
  continent?: string[]
  country?: string[]
  tags?: string[]
  labels?: Labels[]
}

interface Props {
  filters: Filters
  theme: 'light' | 'dark'
  filteredCount?: number
}

const props = defineProps<Props>()
const emit = defineEmits<{
  filterChange: [filters: Filters]
  confirm: []
  toggle: []
}>()

const root = ref<HTMLElement | null>(null)

// 响应式数据
const expandedSections = ref({
  continent: true,
  country: true,
  tags: true
})

const blockStatus = ref(false)
// 保存弹窗打开前的过滤状态，用于取消时恢复
const savedFilters = ref<Filters>({})

const toggleBlock = () => {
  if (!blockStatus.value) {
    // 打开弹窗时，保存当前状态
    savedFilters.value = JSON.parse(JSON.stringify(localFilters.value))
  } else {
    // 关闭弹窗时，恢复保存的状态（取消操作）
    localFilters.value = JSON.parse(JSON.stringify(savedFilters.value))
  }
  blockStatus.value = !blockStatus.value 
}

const localFilters = ref<Filters>({
  continent: [],
  country: [],
  tags: [],
  labels: [],
  ...props.filters
})

// 可用的洲、国家和特色标签选项（从 props.filters.labels 获取，响应式）
const allTags = computed(() => (props.filters.labels || []).map(label => label.name))

// 监听器
watch(() => props.filters, (newFilters) => {
  localFilters.value = { ...localFilters.value, ...newFilters }
}, { deep: true })

const handleTagChange = (tag: string) => {
  const cur = localFilters.value.tags || []
  const newTags = cur.includes(tag)
    ? cur.filter(t => t !== tag)
    : [...cur, tag]

  localFilters.value = { ...localFilters.value, tags: newTags }
}

const toggleSection = (section: keyof typeof expandedSections.value) => {
  expandedSections.value[section] = !expandedSections.value[section]
}

const handleConfirm = () => {
  emit('filterChange', localFilters.value)
  emit('confirm')

  toggleBlock()
}

const handleReset = () => {
  localFilters.value = { continent: [], country: [], tags: [], labels: props.filters.labels || [] }
}

const onDocumentClick = (e: MouseEvent) => {
  
  if (!blockStatus.value) return
  const el = root.value
  if (!el) return
  const target = e.target as Node | null
  if (!target) return
  if (!el.contains(target)) {
    // 关闭时恢复保存的状态，toggleBlock 会处理恢复逻辑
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

