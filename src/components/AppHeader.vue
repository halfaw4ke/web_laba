<script setup>
defineProps({
    currentPage: { type: String, required: true }
});

const links = [
    { href: "index.html", label: "Главная" },
    { href: "catalog.html", label: "Каталог техники" },
    { href: "detail.html", label: "Детальный обзор" },
    { href: "collection.html", label: "Смета аренды" },
    { href: "checkout.html", label: "Оформить заказ" }
];
</script>

<template>
    <header class="header page__header">
        <div class="header__container">
            <h1 class="header__title">СпецТехАренда — Каталог строительной спецтехники</h1>
            <p class="header__subtitle">Аренда тяжелой землеройной, грузоподъемной и дорожной техники для строительных объектов</p>
            <nav class="nav" aria-label="Основная навигация">
                <ul class="nav__list">
                    <li v-for="link in links" :key="link.href" class="nav__item">
                        <a class="nav__link" :class="{ nav__link_active: link.href === currentPage }"
                            :aria-current="link.href === currentPage ? 'page' : undefined" :href="link.href">{{ link.label }}</a>
                    </li>
                </ul>
            </nav>
        </div>
    </header>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as *;

.header {
  background-color: $color-dark;
  color: $color-text-light;
  padding: $spacing-md 0;
  border-bottom: 4px solid $color-primary;

  &__container {
    max-width: $container-max-width;
    margin: 0 auto;
    padding-inline: var(--gutter);
  }

  &__title {
    margin: 0 0 $spacing-xs 0;
    font-size: clamp(1.25rem, 3vw, $font-size-h1);
    font-weight: 700;
    color: $color-text-light;
  }

  &__subtitle {
    margin: 0 0 $spacing-md 0;
    font-size: $font-size-base;
    color: $color-bg-muted;
  }
}

.nav {
  background-color: $color-dark-secondary;
  padding: $spacing-xs;
  border-radius: $border-radius-sm;

  &__list {
    display: flex;
    flex-wrap: wrap;
    gap: 4px $spacing-xs;
    list-style: none;
    margin: 0;
    padding: 0;
  }

  &__link {
    display: inline-block;
    padding: $spacing-xs $spacing-sm;
    color: $color-text-light;
    text-decoration: none;
    font-weight: 500;
    border-radius: $border-radius-sm;
    transition: background-color $transition-base, color $transition-base;

    &:hover {
      background-color: $color-primary;
      color: $color-dark;
    }

    &_active {
      background-color: $color-primary;
      color: $color-dark;
      font-weight: 700;
    }
  }
}
</style>
