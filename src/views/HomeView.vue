<template>
  <div class="w-full min-h-[100vh] flex flex-col justify-center">
    <div class="slogan-area self-center">
      <slogan-area></slogan-area>
    </div>
    <div class="count-area self-center">
      <count-area></count-area>
    </div>
  </div>
</template>

<script setup lang="ts">
import SloganArea from "@/components/SloganArea.vue";
import CountArea from "@/components/CountArea.vue";
</script>

<style scoped></style>
