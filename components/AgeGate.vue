<template>
    <div ref="gate" class="age-gate" role="dialog" aria-modal="true" aria-labelledby="age-gate-title" aria-describedby="age-gate-text" tabindex="-1">
        <div class="age-gate__box">
            <AppLogo />
            <h2 id="age-gate-title" class="age-gate__title">Are you 18 or older?</h2>
            <p id="age-gate-text" class="age-gate__text">
                This site has sexually explicit videos and images. To enter you must be at least 18 years old,
                or the age of majority where you live if it is higher.
            </p>
            <div class="age-gate__actions">
                <UiButton variant="primary" size="lg" block @click="$emit('confirm')">I am 18 or older: enter</UiButton>
                <UiButton href="https://www.google.com/" size="lg" block rel="nofollow" @click="$emit('leave')">Leave</UiButton>
            </div>
            <p class="age-gate__legal">
                By entering you accept the <NuxtLink to="/terms">terms</NuxtLink> and the <NuxtLink to="/privacy">privacy policy</NuxtLink>.
            </p>
        </div>
    </div>
</template>

<script setup>
// Covers the whole page, opaque, until the visitor confirms. The layout makes the rest inert.
defineEmits(['confirm', 'leave']);

const gate = ref(null);
onMounted(() => gate.value?.focus());

// The page behind does not scroll.
useHead({ htmlAttrs: { style: 'overflow: hidden' } });
</script>

<style scoped lang="scss">
.age-gate {
    position: fixed;
    inset: 0;
    z-index: var(--z-modal);
    display: flex;
    padding: var(--space-4);
    overflow-y: auto;
    background: var(--gradient-surface);

    &:focus {
        outline: none;
    }
}

.age-gate__box {
    display: flex;
    flex-direction: column;
    align-items: center;
    gap: var(--space-4);
    width: 100%;
    max-width: 440px;
    margin: auto;
    padding: var(--space-8) var(--space-6);
    border: 1px solid var(--color-border);
    border-radius: var(--radius-modal);
    background: var(--color-surface);
    text-align: center;
}

.age-gate__title {
    margin: var(--space-2) 0 0;
    font-size: var(--font-size-2xl);
    font-weight: var(--font-weight-semibold);
}

.age-gate__text {
    margin: 0;
    color: var(--color-text-secondary);
    font-size: var(--font-size-md);
}

.age-gate__actions {
    display: grid;
    gap: var(--space-2);
    width: 100%;
    margin-top: var(--space-2);
}

.age-gate__legal {
    margin: 0;
    color: var(--color-text-secondary);
    font-size: var(--font-size-sm);
}
</style>
