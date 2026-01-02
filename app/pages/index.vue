<script setup lang="ts">
const links = ref([
  {
    label: "Get started",
    to: "/auth/login",
    color: "success",
    variant: "soft",
    class: "px-10",
  },
]);
</script>

<template>
  <div class="h-screen flex items-center justify-center">
    <UPageHero
      title="Have a realworld chating experience with Socket.IO!"
      description="A Nuxt/Vue-integrated UI library providing a rich set of fully-styled, accessible and highly customizable components for building modern web applications."
      :links="links"
    />
  </div>
</template>
