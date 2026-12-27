<template>
  <section class="jav-details" aria-labelledby="jav-title">
    <div class="jav-details__main">
      <div class="jav-details__heading">
        <div class="jav-details__titles">
          <p v-if="data.title" class="jav-details__code">{{ data.code }}</p>
          <h1 id="jav-title" class="jav-details__title">{{ data.title || data.code }}</h1>
        </div>
        <FavoriteButton :id="data.id" text />
      </div>

      <dl class="jav-details__facts">
        <div v-if="releaseDate">
          <dt>Release date</dt>
          <dd><time :datetime="data.release_date">{{ releaseDate }}</time></dd>
        </div>
        <div v-if="data.categories?.length">
          <dt>Categories</dt>
          <dd>
            <ul class="chip-list">
              <li v-for="category in data.categories" :key="category.id">
                <UiChip size="sm" :to="categoryPath(category.name)">{{ category.name }}</UiChip>
              </li>
            </ul>
          </dd>
        </div>
        <div v-if="data.idols?.length">
          <dt>Idols</dt>
          <dd>
            <ul class="chip-list">
              <li v-for="idol in data.idols" :key="idol.id">
                <UiChip size="sm" variant="accent" :to="idolPath(idol.name)">
                  <template #icon="{ size }"><UserRound :size="size" /></template>
                  {{ idol.name }}
                </UiChip>
              </li>
            </ul>
          </dd>
        </div>
      </dl>
    </div>

    <div v-if="data.poster" class="jav-details__poster">
      <MediaThumb :src="data.poster" :alt="'Cover of ' + data.code" :label="data.code" />
    </div>
  </section>
</template>

<script setup>
import { UserRound } from '@lucide/vue';

const props = defineProps(['data']);

const releaseDate = computed(() => {
  if (!props.data.release_date) return '';
  const date = new Date(props.data.release_date);
  return isNaN(date) ? props.data.release_date : date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric', timeZone: 'UTC' });
});
</script>

<style scoped lang="scss">
.jav-details {
  display: grid;
  gap: var(--space-6);
  padding: var(--space-6) 0;
  border-bottom: 1px solid var(--color-border);

  @media (min-width: 768px) {
    grid-template-columns: minmax(0, 1fr) 280px;
  }
}

.jav-details__heading {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  justify-content: space-between;
  gap: var(--space-4);
}

.jav-details__titles {
  flex: 1 1 320px;
  min-width: 0;
}

.jav-details__code {
  margin: 0 0 var(--space-1);
  color: var(--color-primary-light);
  font-size: var(--font-size-sm);
  font-weight: var(--font-weight-semibold);
  letter-spacing: 0.06em;
  text-transform: uppercase;
}

.jav-details__title {
  margin: 0;
  font-size: var(--font-size-xl);
  font-weight: var(--font-weight-semibold);
  line-height: var(--line-height-tight);
}

.jav-details__facts {
  display: grid;
  gap: var(--space-4);
  margin: var(--space-6) 0 0;

  > div {
    display: grid;
    gap: var(--space-2);

    @media (min-width: 576px) {
      grid-template-columns: 120px minmax(0, 1fr);
      align-items: baseline;
    }
  }

  dt {
    color: var(--color-text-secondary);
    font-size: var(--font-size-sm);
    font-weight: var(--font-weight-medium);
  }

  dd {
    margin: 0;
  }
}

.jav-details__poster {
  display: none;

  @media (min-width: 768px) {
    display: block;
  }
}
</style>
