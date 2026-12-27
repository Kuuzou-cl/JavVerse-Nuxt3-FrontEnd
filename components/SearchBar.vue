<template>
    <form class="search-bar" role="search" @submit.prevent="searchQuery" @focusout="onFocusOut">
        <label :for="inputId" class="visually-hidden">Search by code, idol, category or title</label>
        <Search class="search-bar__icon" :size="18" aria-hidden="true" />
        <input
            :id="inputId"
            ref="input"
            v-model="searching"
            class="search-bar__input"
            type="search"
            placeholder="Code, idol, category, title"
            autocomplete="off"
            enterkeyhint="search"
            required
            role="combobox"
            aria-autocomplete="list"
            :aria-expanded="String(shown)"
            :aria-controls="listId"
            :aria-activedescendant="shown && active >= 0 ? `${listId}-${active}` : undefined"
            @focus="open = true"
            @click="open = true"
            @input="open = true"
            @keydown="onKeydown"
        >
        <button type="submit" class="search-bar__submit" aria-label="Search">
            <ArrowRight :size="18" />
        </button>
        <!-- mousedown: the focus stays in the box, or the list would close before the click. -->
        <div v-if="shown" :id="listId" class="search-bar__list" role="listbox" aria-label="Suggestions" @mousedown.prevent>
            <ul v-for="group in groups" :key="group.label" class="search-bar__group" role="group" :aria-label="`Suggested ${group.label.toLowerCase()}`">
                <li class="search-bar__heading" role="presentation">{{ group.label }}</li>
                <li v-for="option in group.options" :key="option.to" role="presentation">
                    <NuxtLink
                        :id="`${listId}-${option.index}`"
                        :to="option.to"
                        class="search-bar__option"
                        :class="{ 'is-active': option.index === active }"
                        role="option"
                        tabindex="-1"
                        :aria-selected="String(option.index === active)"
                        @mousemove="active = option.index"
                        @click="close"
                    >
                        <MediaThumb v-if="group.ratio" class="search-bar__thumb" :class="`search-bar__thumb--${group.ratio}`" :ratio="group.ratio" :src="option.poster ?? ''" :label="option.thumb" />
                        <component :is="group.icon" v-else :size="16" aria-hidden="true" />
                        <span class="search-bar__text">
                            <span v-if="option.code" class="search-bar__code">{{ option.code }}</span>
                            <span class="search-bar__name">{{ option.name }}</span>
                        </span>
                    </NuxtLink>
                </li>
            </ul>
        </div>
    </form>
</template>

<script setup>
import { ArrowRight, Search, Tags } from '@lucide/vue';

const emit = defineEmits(['submitted']);
const router = useRouter();
const route = useRoute();
const inputId = useId();
const input = ref(null);

// Keep the current query visible on the results page.
const searching = ref(route.name === 'search-query-page' ? String(route.params.query ?? '') : '');

const searchQuery = () => {
    const query = searching.value.trim();
    if (!query) return;
    router.push(searchPath(query));
    close();
};

// Suggestions while typing. Enter still searches what is written, unless one was chosen with the arrows.
const { apiBase } = useRuntimeConfig().public;
const MIN_LENGTH = 2;
const DELAY = 150; // without typing, before asking
const listId = useId();
const open = ref(false);
const active = ref(-1); // -1: none
const found = shallowRef(null);
const answers = new Map(); // typing and deleting asks for the same ones
let timer;
let asked = '';

const groups = computed(() => {
    if (!found.value) return [];
    const { query, Javs, Idols, Categories, total } = found.value;
    let index = 0;
    return [
        { label: 'Idols', ratio: 'portrait', options: Idols.map(({ name, poster }) => ({ name, poster, thumb: name.split(' ').map((word) => word[0]).join(''), to: idolPath(name) })) },
        { label: 'Categories', icon: Tags, options: Categories.map(({ name }) => ({ name, to: categoryPath(name) })) },
        { label: 'Videos', ratio: 'video', options: Javs.map(({ code, title, poster }) => ({ code, name: title, poster, thumb: code, to: javPath(code) })) },
        { label: 'Search', icon: Search, options: total ? [{ name: `All results for “${query}” (${total})`, to: searchPath(query) }] : [] },
    ]
        .filter(({ options }) => options.length)
        .map((group) => ({ ...group, options: group.options.map((option) => ({ ...option, index: index++ })) }));
});
const options = computed(() => groups.value.flatMap((group) => group.options));
const shown = computed(() => open.value && options.value.length > 0);

async function suggest(query) {
    asked = query;
    if (!answers.has(query)) {
        try {
            const { Response } = await $fetch(`${apiBase}/search/suggestions`, { query: { keyword: query }, retry: 0 });
            answers.set(query, { ...Response, query });
        } catch {
            // The search itself does not need them.
        }
    }
    if (asked !== query) return; // something else was typed meanwhile
    active.value = -1;
    found.value = answers.get(query) ?? null;
}

watch(searching, (value) => {
    clearTimeout(timer);
    const query = value.trim().replace(/\s+/g, ' ');
    if (query.length < MIN_LENGTH) {
        asked = '';
        active.value = -1;
        found.value = null;
    } else {
        timer = setTimeout(suggest, answers.has(query) ? 0 : DELAY, query);
    }
});
onBeforeUnmount(() => clearTimeout(timer));

function close() {
    open.value = false;
    active.value = -1;
    emit('submitted');
}

async function move(step) {
    open.value = true;
    const count = options.value.length;
    if (!count) return;
    // -1, what is written, is one more stop between the last one and the first.
    active.value = ((active.value + 1 + step + count + 1) % (count + 1)) - 1;
    await nextTick();
    document.getElementById(`${listId}-${active.value}`)?.scrollIntoView({ block: 'nearest' });
}

function onKeydown(event) {
    if (event.isComposing) return;
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        event.preventDefault();
        move(event.key === 'ArrowDown' ? 1 : -1);
    } else if (event.key === 'Enter' && shown.value && active.value >= 0) {
        event.preventDefault();
        router.push(options.value[active.value].to);
        close();
    } else if (event.key === 'Escape' && shown.value) {
        event.preventDefault();
        event.stopPropagation(); // only the list: the navbar would close the whole search
        open.value = false;
        active.value = -1;
    }
}

function onFocusOut(event) {
    if (!event.currentTarget.contains(event.relatedTarget)) open.value = false;
}

defineExpose({ focus: () => input.value?.focus() });
</script>

<style scoped lang="scss">
.search-bar {
    position: relative;
    display: flex;
    align-items: center;
    width: 100%;
}

.search-bar__icon {
    position: absolute;
    left: var(--space-3);
    color: var(--color-text-secondary);
    pointer-events: none;
}

.search-bar__input {
    width: 100%;
    height: var(--control-height);
    padding: 0 calc(var(--control-height) + var(--space-1)) 0 calc(var(--space-3) + 18px + var(--space-2));
    border: 1px solid var(--color-border-strong);
    border-radius: var(--radius-button);
    background: var(--color-surface);
    color: var(--color-text);
    font: inherit;
    transition: border-color var(--duration-fast) var(--ease);

    &::placeholder {
        color: var(--color-text-disabled);
    }

    &:hover {
        border-color: var(--color-text-secondary);
    }

    &:focus-visible {
        border-color: var(--color-primary-light);
        outline-offset: 0;
    }

    // Hide the native clear button so it does not overlap the submit button.
    &::-webkit-search-cancel-button {
        display: none;
    }
}

.search-bar__list {
    position: absolute;
    top: calc(100% + var(--space-1));
    right: 0;
    left: 0;
    z-index: 1;
    max-height: min(640px, calc(100dvh - var(--navbar-height) - 72px));
    padding: var(--space-2);
    overflow-y: auto;
    overscroll-behavior: contain;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-button);
    background: var(--color-surface);
    box-shadow: var(--shadow-overlay);
}

.search-bar__group {
    margin: 0;
    padding: 0;
    list-style: none;

    & + & {
        margin-top: var(--space-2);
    }
}

.search-bar__heading {
    padding: var(--space-1) var(--space-2);
    color: var(--color-text-secondary);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
}

.search-bar__option {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    min-height: 40px;
    padding: var(--space-1) var(--space-2);
    border-radius: var(--radius-sm);
    color: var(--color-text);

    &:hover {
        color: var(--color-text);
    }

    &.is-active {
        background: var(--color-surface-elevated);
    }

    > svg {
        flex: none;
        color: var(--color-text-secondary);
    }
}

.search-bar__thumb {
    flex: none;
    width: 72px;
    border-radius: var(--radius-sm);
}

.search-bar__thumb--portrait {
    width: 36px;
}

.search-bar__text {
    display: flex;
    flex-direction: column;
    min-width: 0;
}

.search-bar__code {
    color: var(--color-primary-light);
    font-size: var(--font-size-xs);
    font-weight: var(--font-weight-semibold);
}

.search-bar__name {
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
}

.search-bar__submit {
    position: absolute;
    right: var(--space-1);
    display: flex;
    align-items: center;
    justify-content: center;
    width: var(--control-height-sm);
    height: var(--control-height-sm);
    border: 0;
    border-radius: var(--radius-sm);
    background: transparent;
    color: var(--color-text-secondary);
    cursor: pointer;
    transition:
        background-color var(--duration-fast) var(--ease),
        color var(--duration-fast) var(--ease);

    &:hover {
        background: var(--color-surface-elevated);
        color: var(--color-text);
    }
}
</style>
