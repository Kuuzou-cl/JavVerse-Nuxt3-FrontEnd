<template>
    <footer class="app-footer">
        <div class="app-footer__inner">
            <p class="app-footer__copy">© {{ year }} JavVerse · Adults only (18+)</p>
            <!-- A plain link: NuxtLink would hide from the other site where the visit comes from. -->
            <nav class="app-footer__nav" aria-label="Sister site">
                <a href="https://jav4free.watch" target="_blank" rel="noopener">Jav4Free</a>
            </nav>
            <nav class="app-footer__nav app-footer__nav--legal" aria-label="Legal">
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

// One row with the sister site in its centre; where it does not fit, centred lines.
.app-footer__inner {
    display: grid;
    grid-template-columns: 1fr auto 1fr;
    align-items: center;
    gap: var(--space-2) var(--space-4);
    max-width: var(--content-max-width);
    margin: 0 auto;
    padding: var(--space-3) var(--content-padding);

    @media (max-width: 767.98px) {
        grid-template-columns: auto;
        justify-content: center;
        justify-items: center;
    }
}

.app-footer__copy {
    margin: 0;
}

.app-footer__nav {
    display: flex;
    flex-wrap: wrap;
    justify-content: center;
    gap: var(--space-1) var(--space-4);

    a {
        color: var(--color-text-secondary);

        &:hover {
            color: var(--color-text);
        }
    }
}

.app-footer__nav--legal {
    justify-self: end;

    @media (max-width: 767.98px) {
        justify-self: center;
    }
}
</style>
