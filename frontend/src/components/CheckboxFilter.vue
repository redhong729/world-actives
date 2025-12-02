<template>
  <div class="grid grid-cols-3 gap-1.5">
    <label 
      v-for="option in options"
      :key="option"
      :class="[
        selectedOptions.includes(option) 
          ? 'bg-blue-500 text-white' 
          : theme === 'dark' ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-100 hover:bg-gray-200',
        'flex items-center gap-1.5 p-1.5 rounded-lg cursor-pointer transition-all'
      ]"
    >
      <input
        type="checkbox"
        :checked="selectedOptions.includes(option)"
        @change="$emit('optionChange', option)"
        class="sr-only"
      />
      <Check v-if="selectedOptions.includes(option)" :size="14" />
      <div 
        v-else 
        :class="theme === 'dark' ? 'border-gray-400' : 'border-gray-500'" 
        class="w-3.5 h-3.5 rounded border" 
      />
      <span class="text-xs">{{ option }}</span>
    </label>
  </div>
</template>

<script setup lang="ts">
import { Check } from 'lucide-vue-next'

interface CheckboxFilterProps {
  options: string[]
  selectedOptions: string[]
  theme: 'light' | 'dark'
}

defineProps<CheckboxFilterProps>()
defineEmits<{
  optionChange: [option: string]
}>()
</script>