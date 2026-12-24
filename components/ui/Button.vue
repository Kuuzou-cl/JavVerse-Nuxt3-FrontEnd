<template>
    <component
        :is="tag"
        v-bind="linkAttrs"
        class="ui-btn"
        :class="[`ui-btn--${variant}`, `ui-btn--${size}`, { 'ui-btn--block': block, 'is-loading': loading }]"
        :aria-busy="loading || undefined"
        :aria-disabled="tag !== 'button' && isDisabled ? 'true' : undefined"
    >
        <LoaderCircle v-if="loading" class="ui-btn__spinner" :size="iconSize" />
        <slot v-else name="icon" :size="iconSize" />
        <span v-if="$slots.default" class="ui-btn__label"><slot /></span>
        <slot name="icon-end" :size="iconSize" />
    </component>
</template>

<script setup>
import { LoaderCircle } from '@lucide/vue';

const props = defineProps({
    variant: { type: String, default: 'secondary' }, // primary | secondary | ghost | danger
    size: { type: String, default: 'md' },           // sm | md | lg
    to: { type: [String, Object], default: null },
    href: { type: String, default: null },
    type: { type: String, default: 'button' },
    loading: { type: Boolean, default: false },
    disabled: { type: Boolean, default: false },
    block: { type: Boolean, default: false },
});

const NuxtLink = resolveComponent('NuxtLink');
const isDisabled = computed(() => props.disabled || props.loading);
const tag = computed(() => (props.to ? NuxtLink : props.href ? 'a' : 'button'));
const iconSize = computed(() => (props.size === 'sm' ? 16 : 18));

const linkAttrs = computed(() => {
    if (props.to) return { to: props.to };
    if (props.href) return { href: props.href };
    return { type: props.type, disabled: isDisabled.value };
});
</script>

<style scoped lang="scss">
.ui-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: var(--space-2);
    height: var(--control-height);
    padding: 0 var(--space-4);
    border: 1px solid transparent;
    border-radius: var(--radius-button);
    font-family: inherit;
    font-size: var(--font-size-base);
    font-weight: var(--font-weight-medium);
    line-height: 1;
    white-space: nowrap;
    text-decoration: none;
    cursor: pointer;
    user-select: none;
    transition:
        background-color var(--duration-fast) var(--ease),
        border-color var(--duration-fast) var(--ease),
        color var(--duration-fast) var(--ease);

    &:disabled,
    &[aria-disabled='true'] {
        opacity: 0.5;
        cursor: not-allowed;
        pointer-events: none;
    }

    &.is-loading {
        opacity: 0.8;
    }
}

.ui-btn--sm {
    height: var(--control-height-sm);
    padding: 0 var(--space-3);
    font-size: var(--font-size-sm);
}

.ui-btn--lg {
    height: 48px;
    padding: 0 var(--space-6);
    font-size: var(--font-size-md);
}

.ui-btn--block {
    width: 100%;
}

.ui-btn--primary {
    background: var(--color-primary);
    color: var(--color-on-primary);

    &:hover {
        background: var(--color-primary-hover);
        color: var(--color-on-primary-hover);
    }
}

.ui-btn--secondary {
    border-color: var(--color-border);
    background: var(--color-surface-elevated);
    color: var(--color-text);

    &:hover {
        background: var(--color-surface-elevated-hover);
        color: var(--color-text);
    }
}

.ui-btn--ghost {
    background: transparent;
    color: var(--color-text-secondary);

    &:hover {
        background: var(--color-surface-elevated);
        color: var(--color-text);
    }
}

.ui-btn--danger {
    background: var(--color-error);
    color: var(--color-on-primary);

    &:hover {
        background: var(--color-error-hover);
        color: var(--color-on-primary);
    }
}

.ui-btn__spinner {
    animation: ui-spin 800ms linear infinite;
}

@keyframes ui-spin {
    to {
        transform: rotate(360deg);
    }
}
</style>
