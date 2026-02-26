<template>
    <div class="w-full max-w-xs mx-auto h-48 flex flex-col items-center justify-center gap-4">
        <button
            @click="handleClick"
            class="w-full h-12 text-lg font-semibold rounded-xl cursor-pointer bg-[#00BFA6]/90 border-none shadow-lg hover:bg-[#00D1B8]/90 shadow-md hover:shadow-lg transition-all duration-300"
        >
            count++
        </button>
        <span class="text-xl font-medium text-gray-200">
            {{ 'count: ' + count }}
        </span>
        <p class="text-gray-200">当count成为两位数时会有惊喜</p>
    </div>
</template>

<script setup lang="ts">
import { useCountStore } from '@/store/count'
import { computed } from 'vue'
const countStore = useCountStore()
const count = computed(() => countStore.count)
const handleClick = () => {
    countStore.increaseCount()
    countStore.AlertMessage('蠢完了给你...')
}
</script>

<style scoped>
button:hover {
    transform: translateY(-2px);
    scale: 1.1;
}
button:active {
    transform: translateY(0);
    scale: 1.1;
}
</style>
