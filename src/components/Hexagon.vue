<template>
    <div class="hexagon" :class="{ 'is-horizontal': horizontal }">
        <slot></slot>
    </div>
</template>

<script setup lang="ts">
defineProps<{ horizontal?: boolean }>()
</script>

<style lang="less">
:root {
    --hexagon-ratio: 1.1547;
}
</style>

<style scoped lang="less">
.hexagon {
    aspect-ratio: 1 / var(--hexagon-ratio);
    clip-path: polygon(50% 0%, 100% 25%, 100% 75%, 50% 100%, 0% 75%, 0% 25%);
    overflow: hidden;

    &.is-horizontal {
        aspect-ratio: var(--hexagon-ratio) / 1;
        clip-path: polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%);
    }
}
</style>
