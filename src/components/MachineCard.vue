<script setup>
import { computed } from "vue";
import BaseBadge from "./BaseBadge.vue";
import SpecRow from "./SpecRow.vue";
import { formatNumber } from "../format.js";

const props = defineProps({
    id: { type: String, required: true },
    type: { type: String, required: true },
    brand: { type: String, required: true },
    capacityTons: { type: Number, required: true },
    shiftPrice: { type: Number, required: true },
    productionYear: { type: Number, required: true },
    withOperator: { type: Boolean, required: true },
    imageUrl: { type: String, required: true },
    description: { type: String, required: true },
    dimensions: { type: Array, required: true },
    specs: { type: Array, required: true },
    illustrativeImage: { type: Boolean, default: false },
    available: { type: Boolean, default: true },
    shifts: { type: Number, default: 0 },
    detailed: { type: Boolean, default: false }
});

const emit = defineEmits(["add-to-estimate", "update-shifts"]);
const name = computed(() => props.type + " " + props.brand);
const size = computed(() => props.dimensions.map(formatNumber).join(" × ") + " мм");
const extraSpecs = computed(() => props.specs.map((text) => {
    const separator = text.indexOf(":");
    return { label: text.slice(0, separator), value: text.slice(separator + 1).trim() };
}));
</script>

<template>
    <article class="machine-card" :class="{ 'machine-card_crewed': withOperator }" :data-id="id">
        <component :is="detailed ? 'h2' : 'h3'" class="machine-card__title">{{ name }}</component>
        <figure class="machine-card__media">
            <img
                class="machine-card__image"
                :src="imageUrl"
                :alt="illustrativeImage ? '' : name"
                width="560"
                height="320"
                loading="lazy"
            >
            <figcaption v-if="illustrativeImage" class="machine-card__caption">Иллюстрация типа техники</figcaption>
            <span v-if="detailed" class="machine-card__dimensions-badge">Габариты: {{ size }}</span>
        </figure>
        <BaseBadge :variant="withOperator ? 'crew' : 'neutral'">
            {{ withOperator ? "С водителем" : "Без водителя" }}
        </BaseBadge>
        <p class="machine-card__description">{{ description }}</p>
        <div class="machine-card__specs">
            <div>
                <component :is="detailed ? 'h3' : 'h4'" class="machine-card__spec-title">Габариты</component>
                <p>Д × Ш × В</p>
                <p>{{ size }}</p>
            </div>
            <div>
                <component :is="detailed ? 'h3' : 'h4'" class="machine-card__spec-title">Характеристики</component>
                <ul>
                    <SpecRow label="Год выпуска" :value="productionYear" />
                    <SpecRow v-if="capacityTons > 0" label="Грузоподъёмность" :value="formatNumber(capacityTons) + ' т'" />
                    <SpecRow v-for="spec in extraSpecs" :key="spec.label" :label="spec.label" :value="spec.value" />
                </ul>
            </div>
        </div>
        <p class="machine-card__description">{{ available ? "Доступна для аренды" : "Временно недоступна" }}</p>
        <p class="machine-card__price">Стоимость смены: {{ formatNumber(shiftPrice) }} руб.</p>
        <div v-if="!detailed" class="machine-card__actions">
            <RouterLink class="button button_primary machine-card__button" :to="{ name: 'detail', params: { id } }" :aria-label="'Подробнее о модели: ' + name">Подробнее о модели</RouterLink>
            <div v-if="shifts" class="rental-shifts">
                <button class="button button_secondary" :disabled="shifts === 1" aria-label="Уменьшить число смен"
                    @click="emit('update-shifts', id, shifts - 1)">−</button>
                <span>В смете, смен: {{ shifts }}</span>
                <button class="button button_secondary" aria-label="Увеличить число смен"
                    @click="emit('update-shifts', id, shifts + 1)">+</button>
            </div>
            <button v-else class="button button_secondary machine-card__button" :disabled="!available"
                @click="emit('add-to-estimate', id)">
                {{ !available ? "Недоступна" : "Добавить в смету" }}
            </button>
        </div>
    </article>
</template>

<style lang="scss" scoped>
@use "../assets/scss/variables" as *;

.machine-card_crewed {
    border-top: 3px solid $color-primary;
}
</style>
