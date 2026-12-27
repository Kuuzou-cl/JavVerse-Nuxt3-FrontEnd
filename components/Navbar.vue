<template>
    <header class="app-navbar" @keydown.esc="closePanels">
        <div class="app-navbar__inner">
            <UiIconButton
                class="app-navbar__menu-toggle"
                :label="menuOpen ? 'Close menu' : 'Open menu'"
                aria-controls="mobile-nav"
                :aria-expanded="String(menuOpen)"
                @click="toggleMenu"
            >
                <X v-if="menuOpen" :size="20" />
                <Menu v-else :size="20" />
            </UiIconButton>

            <AppLogo />

            <nav class="app-navbar__nav" aria-label="Main">
                <NuxtLink
                    v-for="link in links"
                    :key="link.to"
                    :to="link.to"
                    class="app-navbar__link"
                    :class="{ 'is-active': isActive(link) }"
                    :aria-current="isActive(link) ? 'page' : undefined"
                >
                    {{ link.label }}
                </NuxtLink>
            </nav>

            <div class="app-navbar__search">
                <SearchBar />
            </div>

            <div class="app-navbar__actions">
                <UiIconButton
                    class="app-navbar__search-toggle"
                    :label="searchOpen ? 'Close search' : 'Search'"
                    aria-controls="mobile-search"
                    :aria-expanded="String(searchOpen)"
                    @click="toggleSearch"
                >
                    <X v-if="searchOpen" :size="20" />
                    <Search v-else :size="20" />
                </UiIconButton>

            </div>
        </div>

        <div v-show="searchOpen" id="mobile-search" class="app-navbar__mobile-search">
            <SearchBar ref="mobileSearch" @submitted="closePanels" />
        </div>

        <nav v-show="menuOpen" id="mobile-nav" class="app-navbar__mobile-nav" aria-label="Main">
            <NuxtLink
                v-for="link in links"
                :key="link.to"
                :to="link.to"
                class="app-navbar__mobile-link"
                :class="{ 'is-active': isActive(link) }"
                :aria-current="isActive(link) ? 'page' : undefined"
            >
                <component :is="link.icon" :size="20" />
                {{ link.label }}
            </NuxtLink>
        </nav>
    </header>
</template>

<script setup>
import { ClockArrowLeft, Film, Flame, Menu, Search, Tags, UserRound, X } from '@lucide/vue';
import FavoriteIcon from './FavoriteIcon.vue';

const route = useRoute();
const links = [
    { label: 'JAVs', to: javsPath(), match: '/javs', icon: Film },
    { label: 'Weekly top', to: '/weekly-top/1', match: '/weekly-top', icon: Flame },
    { label: 'Categories', to: '/categories', match: '/categories', icon: Tags },
    { label: 'AV Idol', to: '/av-idol/1', match: '/av-idol', icon: UserRound },
    { label: 'History', to: '/history/1', match: '/history', icon: ClockArrowLeft },
    { label: 'Favorites', to: '/favorites/1', match: '/favorites', icon: FavoriteIcon },
];

const isActive = (link) => route.path.startsWith(link.match);

const menuOpen = ref(false);
const searchOpen = ref(false);
const mobileSearch = ref(null);

const toggleMenu = () => {
    menuOpen.value = !menuOpen.value;
    if (menuOpen.value) searchOpen.value = false;
};

const toggleSearch = async () => {
    searchOpen.value = !searchOpen.value;
    if (searchOpen.value) {
        menuOpen.value = false;
        await nextTick();
        mobileSearch.value?.focus();
    }
};

const closePanels = () => {
    menuOpen.value = false;
    searchOpen.value = false;
};

watch(() => route.fullPath, closePanels);
</script>

<style scoped lang="scss">
.app-navbar {
    position: sticky;
    top: 0;
    z-index: var(--z-navbar);
    border-bottom: 1px solid var(--color-border);
    background: var(--color-bg);
}

.app-navbar__inner {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    max-width: var(--content-max-width);
    height: var(--navbar-height);
    margin: 0 auto;
    padding: 0 var(--content-padding);
}

// Primary navigation: inline from 1024px, a disclosure panel below.
.app-navbar__nav {
    display: none;
    gap: var(--space-1);
    margin-left: var(--space-4);
}

.app-navbar__link {
    display: inline-flex;
    align-items: center;
    height: var(--control-height-sm);
    padding: 0 var(--space-3);
    border-radius: var(--radius-button);
    color: var(--color-text-secondary);
    font-weight: var(--font-weight-medium);
    white-space: nowrap;
    transition:
        background-color var(--duration-fast) var(--ease),
        color var(--duration-fast) var(--ease);

    &:hover {
        background: var(--color-surface-elevated);
        color: var(--color-text);
    }

    &.is-active {
        color: var(--color-primary-light);
        background: var(--color-primary-subtle);
    }
}

// Search: inline from 768px, a toggled row below.
.app-navbar__search {
    display: none;
    flex: 1;
    max-width: 420px;
    margin-left: auto;
}

.app-navbar__actions {
    display: flex;
    align-items: center;
    gap: var(--space-2);
    margin-left: auto;
}

.app-navbar__mobile-search {
    padding: 0 var(--content-padding) var(--space-3);
}

.app-navbar__mobile-nav {
    display: flex;
    flex-direction: column;
    gap: var(--space-1);
    padding: var(--space-2) var(--content-padding) var(--space-4);
    border-top: 1px solid var(--color-border);
}

.app-navbar__mobile-link {
    display: flex;
    align-items: center;
    gap: var(--space-3);
    height: 44px;
    padding: 0 var(--space-3);
    border-radius: var(--radius-button);
    color: var(--color-text-secondary);
    font-size: var(--font-size-md);
    font-weight: var(--font-weight-medium);

    &:hover {
        background: var(--color-surface-elevated);
        color: var(--color-text);
    }

    &.is-active {
        background: var(--color-primary-subtle);
        color: var(--color-primary-light);
    }
}

@media (min-width: 768px) {
    .app-navbar__search {
        display: block;
    }

    // The actions only hold the search toggle, which is not needed from here on.
    .app-navbar__actions,
    .app-navbar__mobile-search {
        display: none !important;
    }
}

@media (min-width: 1024px) {
    .app-navbar__nav {
        display: flex;
    }

    .app-navbar__menu-toggle,
    .app-navbar__mobile-nav {
        display: none !important;
    }
}
</style>
