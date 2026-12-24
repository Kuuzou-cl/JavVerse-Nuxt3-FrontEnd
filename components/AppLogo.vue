<template>
    <NuxtLink to="/" class="app-logo" aria-label="JavVerse home">
        <span aria-hidden="true">Jav<span class="app-logo__accent">Verse</span></span>
    </NuxtLink>
</template>

<style scoped lang="scss">
.app-logo {
    display: inline-flex;
    align-items: center;
    height: var(--control-height);
    color: var(--color-text);
    font-size: var(--font-size-lg);
    font-weight: var(--font-weight-bold);
    letter-spacing: -0.02em;
    white-space: nowrap;

    &:hover {
        color: var(--color-text);
    }
}

.app-logo__accent {
    background: var(--gradient-brand);
    background-clip: text;
    color: transparent;
}
</style>
