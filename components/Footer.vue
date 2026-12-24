<template>
    <footer class="app-footer">
        <div class="app-footer__inner">
            <p class="app-footer__copy">© {{ year }} JavVerse · Adults only (18+)</p>
            <nav class="app-footer__nav" aria-label="Legal">
                <NuxtLink to="/terms">Terms</NuxtLink>
                <NuxtLink to="/privacy">Privacy</NuxtLink>
                <NuxtLink to="/content-removal">Content removal</NuxtLink>
                <NuxtLink to="/contact">Contact</NuxtLink>
            </nav>
        </div>
    </footer>
</template>

<script setup>
const year = new Date().getFullYear();
</script>

<style scoped lang="scss">
.app-footer {
    border-top: 1px solid var(--color-border);
    color: var(--color-text-secondary);
    font-size: var(--font-size-sm);
}

// One row; on phones, where it does not fit, two centred lines.
.app-footer__inner {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    justify-content: space-between;
    gap: var(--space-2) var(--space-4);
    max-width: var(--content-max-width);
    margin: 0 auto;
    padding: var(--space-3) var(--content-padding);

    @media (max-width: 575.98px) {
        justify-content: center;
    }
}

.app-footer__copy {
    margin: 0;
}

.app-footer__nav {
    display: flex;
    flex-wrap: wrap;
    gap: var(--space-1) var(--space-4);

    a {
        color: var(--color-text-secondary);

        &:hover {
            color: var(--color-text);
        }
    }
}
</style>
