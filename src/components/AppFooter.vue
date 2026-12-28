<template>
    <footer class="footer page__footer">
        <div class="footer__container">
            <p class="footer__text">&copy; 2026 ООО «СпецТехАренда». Все права защищены.</p>
            <p class="footer__text">Контактный телефон: <a class="footer__link" href="tel:+74951234567">+7 (495) 123-45-67</a> | Email: <a class="footer__link" href="mailto:order@specteh-arenda.ru">order@specteh-arenda.ru</a></p>
            <address class="footer__address">Адрес базы спецтехники: г. Москва, Проектируемый проезд № 4062, д. 6</address>
        </div>
    </footer>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as *;

.footer {
  background-color: $color-dark;
  color: $color-bg-muted;
  padding: $spacing-lg 0;
  border-top: 4px solid $color-primary;

  &__container {
    max-width: $container-max-width;
    margin: 0 auto;
    padding-inline: var(--gutter);
  }

  &__text {
    margin: 0 0 $spacing-xs 0;
    font-size: $font-size-sm;
  }

  &__link {
    color: $color-primary;
    text-decoration: none;
    transition: color $transition-base;

    &:hover {
      color: $color-text-light;
      text-decoration: underline;
    }
  }

  &__address {
    font-style: normal;
    font-size: $font-size-sm;
    color: $color-bg-muted;
  }
}
</style>
