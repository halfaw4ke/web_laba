<script setup>
defineProps({
    variant: { type: String, default: "crew" }
});
</script>

<template>
    <span class="badge" :class="'badge_' + variant"><slot /></span>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as *;

.badge {
    align-self: flex-start;
    padding: 0.15rem 0.5rem;
    border-radius: $border-radius-sm;
    font-size: $font-size-sm;
    font-weight: 600;

    &_crew {
        background-color: $color-primary;
        color: $color-dark;
    }

    &_neutral {
        background-color: $color-bg-muted;
        color: $color-dark;
    }
}
</style>
