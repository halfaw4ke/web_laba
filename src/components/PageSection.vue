<template>
    <section class="section page__section">
        <slot name="header" />
        <slot name="default" />
        <footer v-if="$slots.footer" class="section__footer">
            <slot name="footer" />
        </footer>
    </section>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as *;

.section__footer {
    margin-top: $spacing-md;
}
</style>
