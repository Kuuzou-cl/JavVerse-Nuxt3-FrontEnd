<template>
    <div class="page ds">
        <UiSectionHeader :level="1" title="Design system" subtitle="Development only — synthetic data and media." />

        <section class="page-section">
            <UiSectionHeader title="Color" />
            <ul class="ds-swatches">
                <li v-for="c in colors" :key="c" class="ds-swatch">
                    <span class="ds-swatch__color" :style="{ background: `var(--color-${c})` }" />
                    <code>--color-{{ c }}</code>
                </li>
            </ul>
        </section>

        <section class="page-section">
            <UiSectionHeader title="Buttons" />
            <div class="ds-row">
                <UiButton variant="primary">Primary</UiButton>
                <UiButton>Secondary</UiButton>
                <UiButton variant="ghost">Ghost</UiButton>
                <UiButton variant="danger">Danger</UiButton>
                <UiButton variant="primary" loading>Saving</UiButton>
                <UiButton disabled>Disabled</UiButton>
                <UiButton variant="primary" size="sm">
                    <template #icon="{ size }"><Play :size="size" /></template>
                    Small
                </UiButton>
                <UiButton variant="primary" size="lg">Large</UiButton>
                <UiIconButton label="Mute"><template #default="{ size }"><Volume2 :size="size" /></template></UiIconButton>
                <UiIconButton label="Muted" :pressed="true"><template #default="{ size }"><VolumeX :size="size" /></template></UiIconButton>
                <UiIconButton label="Menu" variant="secondary"><template #default="{ size }"><Menu :size="size" /></template></UiIconButton>
            </div>
        </section>

        <section class="page-section ds-narrow">
            <UiSectionHeader title="Forms" />
            <div class="ds-stack">
                <UiInput v-model="demoText" label="Email" type="email" placeholder="you@example.com" hint="We never share it." />
                <UiInput label="Password" type="password" error="Incorrect email or password." />
                <UiInput label="Search" hide-label placeholder="Search code or idols">
                    <template #icon="{ size }"><Search :size="size" /></template>
                </UiInput>
                <UiSelect v-model="demoOrder" label="Order by" :options="[{ value: 'latest', label: 'Latest added' }, { value: 'release', label: 'Release date' }]">
                    <template #icon="{ size }"><ArrowUpDown :size="size" /></template>
                </UiSelect>
                <div class="form-check">
                    <input id="ds-check" class="form-check-input" type="checkbox" checked>
                    <label class="form-check-label" for="ds-check">Hidden</label>
                </div>
            </div>
        </section>

        <section class="page-section">
            <UiSectionHeader title="Chips" />
            <ul class="chip-list">
                <li v-for="(c, i) in fixtureCategories" :key="c.id"><UiChip :to="`#${c.name}`" :active="i === 0">{{ c.name }}</UiChip></li>
                <li><UiChip size="sm">Small</UiChip></li>
                <li><UiChip variant="accent" size="sm">Accent</UiChip></li>
            </ul>
        </section>

        <section class="page-section">
            <UiCarousel :items="fixtureJavs" title="Featured cards (UiCarousel + CardJav)">
                <template #default="{ item }"><CardJav :data="item" /></template>
            </UiCarousel>
        </section>

        <section class="page-section">
            <UiCarousel :items="fixtureJavs" title="Small cards (UiCarousel compact + CardScene)" compact>
                <template #default="{ item }"><CardScene :data="item" /></template>
            </UiCarousel>
        </section>

        <section class="page-section">
            <UiSectionHeader title="Video cards (CardScene)" to="#" />
            <ul class="media-grid">
                <li v-for="j in fixtureJavs" :key="j.id"><CardScene :data="j" /></li>
            </ul>
        </section>

        <section class="page-section">
            <UiSectionHeader title="Idol cards (CardIdol)" />
            <ul class="portrait-grid">
                <li v-for="i in fixtureIdols" :key="i.id"><CardIdol :data="i" /></li>
            </ul>
        </section>

        <section class="page-section">
            <UiSectionHeader title="Video details (CardJavFull)" />
            <CardJavFull :data="fixtureJavs[1]" />
        </section>

        <section class="page-section">
            <UiSectionHeader title="Media thumbnails" to="#" link-label="View all" />
            <ul class="media-grid">
                <li v-for="j in fixtureJavs.slice(0, 4)" :key="j.id">
                    <MediaThumb :src="j.poster" :alt="j.title" :label="j.code" />
                </li>
                <li><MediaThumb src="/broken.jpg" alt="Broken image falls back" label="FALLBACK" /></li>
            </ul>
        </section>

        <section class="page-section">
            <UiSectionHeader title="Loading" />
            <UiSkeleton variant="video" :count="4" />
        </section>

        <section class="page-section">
            <UiSectionHeader title="Empty and error states" />
            <div class="ds-grid-2">
                <UiEmptyState title="No videos yet" description="Videos you watch appear here.">
                    <UiButton to="/" variant="primary">Browse videos</UiButton>
                </UiEmptyState>
                <UiEmptyState tone="error" title="Something went wrong" description="We could not load this page. Try again in a moment.">
                    <UiButton>Try again</UiButton>
                </UiEmptyState>
            </div>
        </section>

        <section class="page-section">
            <UiSectionHeader title="Pagination" />
            <UiPagination :page="6" :last-page="20" :to="(p) => `/design-system?page=${p}`" />
        </section>

        <section class="page-section">
            <UiSectionHeader title="Modal" />
            <UiButton variant="primary" data-bs-toggle="modal" data-bs-target="#ds-modal">Open modal</UiButton>
            <UiModal id="ds-modal" title="Modal title" description="Supporting text for the dialog.">
                <p>Modal body content.</p>
                <template #footer>
                    <UiButton variant="ghost" data-bs-dismiss="modal">Cancel</UiButton>
                    <UiButton variant="primary">Confirm</UiButton>
                </template>
            </UiModal>
        </section>
    </div>
</template>

<script setup>
import { ArrowUpDown, Menu, Play, Search, Volume2, VolumeX } from '@lucide/vue';
import { fixtureCategories, fixtureIdols, fixtureJavs } from './fixtures';

useHead({ title: 'Design system | JavVerse', meta: [{ name: 'robots', content: 'noindex' }] });

const demoText = ref('');
const demoOrder = ref('latest');
const colors = [
    'bg', 'surface', 'surface-elevated', 'border', 'border-strong',
    'primary', 'primary-hover', 'primary-light', 'on-primary', 'on-primary-hover',
    'text', 'text-secondary', 'text-disabled', 'success', 'warning', 'error',
];
</script>

<style scoped lang="scss">
.ds-swatches {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(180px, 1fr));
    gap: var(--space-3);
    margin: 0;
    padding: 0;
    list-style: none;
}

.ds-swatch {
    display: flex;
    align-items: center;
    gap: var(--space-3);

    code {
        color: var(--color-text-secondary);
        font-size: var(--font-size-xs);
    }
}

.ds-swatch__color {
    width: 40px;
    height: 40px;
    flex-shrink: 0;
    border: 1px solid var(--color-border);
    border-radius: var(--radius-button);
}

.ds-row {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: var(--space-3);
}

.ds-narrow {
    max-width: 420px;
}

.ds-stack {
    display: flex;
    flex-direction: column;
    gap: var(--space-4);
}

.ds-grid-2 {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
    gap: var(--grid-gap);
}
</style>
