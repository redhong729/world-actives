<template>
  <div :class="theme === 'dark' ? 'border-b border-gray-700 pb-3 last:border-0' : 'border-b border-gray-200 pb-3 last:border-0'" class="mb-3">
    <button 
      @click="$emit('toggle')"
      class="flex justify-between items-center w-full text-left mb-4"
    >
      <div class="flex items-center gap-2">
        <Tag :size="16" />
        <span class="text-sm font-medium">{{ props.title }}</span>
      </div>
     
    </button>
    
    <transition
      enter-active-class="transition-all duration-200"
      leave-active-class="transition-all duration-200"
      enter-from-class="opacity-0 max-h-0"
      enter-to-class="opacity-100 max-h-96"
      leave-from-class="opacity-100 max-h-96"
      leave-to-class="opacity-0 max-h-0"
    >
      <div class="overflow-hidden mt-2 pl-8">
        <slot />
      </div>
    </transition>
  </div>
</template>

<script setup lang="ts">
import { Tag } from 'lucide-vue-next'
interface FilterSectionProps {
  title: string
  icon?: any
  isExpanded: boolean
  hasActiveFilters: number
  theme: 'light' | 'dark'
}

const props = defineProps<FilterSectionProps>()

</script>