<template>
    <Star :size="size" :fill="filled ? 'currentColor' : 'none'" aria-hidden="true" />
</template>

<script setup>
import { Star } from '@lucide/vue';

// The mark of the favorites, everywhere they appear: a star here, a heart in Jav4Free. Only this
// file differs between both sites.
defineProps({
    size: { type: Number, default: 20 },
    filled: { type: Boolean, default: false },
});
</script>
