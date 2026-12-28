<script setup>
import { computed, ref } from "vue";
import MachineCard from "../components/MachineCard.vue";
import { formatRubles } from "../estimate.js";

import { useRoute } from "vue-router";
import { storeToRefs } from "pinia";
import { useCatalogStore } from "../stores/catalog.js";
import { useEstimateStore } from "../stores/collection.js";

const route = useRoute();
const catalog = useCatalogStore();
const estimate = useEstimateStore();
const { entries } = storeToRefs(estimate);
const machine = computed(() => catalog.getById(route.params.id));
const selected = computed(() => entries.value.find(item => item.machineId === route.params.id));
const units = ref(selected.value?.units || 1);
const shifts = ref(selected.value?.shifts || 1);

const valid = computed(() =>
    Number.isInteger(units.value) && units.value >= 1 && units.value <= 20 &&
    Number.isInteger(shifts.value) && shifts.value >= 1 && (!!selected.value || shifts.value <= 90)
);

// Учебный график на ближайшие семь дней.
const schedule = computed(() => {
    const days = [];
    for (let i = 0; i < 7; i++) {
        const date = new Date();
        date.setDate(date.getDate() + i);
        const label = date.toLocaleDateString("ru-RU", { weekday: "short", day: "numeric", month: "short" });
        const free = machine.value.available && !machine.value.busyDays.includes(date.getDay());
        days.push({ label, free });
    }
    return days;
});
</script>

<template>
    <main class="page__main" id="main-content" tabindex="-1">
        <article class="section detail-view page__section">
            <RouterLink class="detail-view__back-link" to="/catalog">&larr; Вернуться в каталог спецтехники</RouterLink>
            <p v-if="!machine" class="request-status" data-state="error" role="status">Модель не найдена.</p>
            <div v-else class="detail-view__layout">
                <div class="detail-view__content">
                    <MachineCard
                        :id="machine.id"
                        :type="machine.type"
                        :brand="machine.brand"
                        :capacity-tons="machine.capacityTons"
                        :shift-price="machine.shiftPrice"
                        :production-year="machine.productionYear"
                        :with-operator="machine.withOperator"
                        :image-url="machine.imageUrl"
                        :illustrative-image="machine.illustrativeImage"
                        :description="machine.description"
                        :dimensions="machine.dimensions"
                        :specs="machine.specs"
                        :available="machine.available"
                        detailed
                    />
                    <section v-if="machine.details" class="detail-view__block">
                        <h3 class="detail-view__subtitle">Рабочая зона и дополнительные характеристики</h3>
                        <figure class="machine-card__media">
                            <img class="machine-card__image" :src="machine.details.scheme" :alt="'Рабочая зона модели ' + machine.brand">
                            <figcaption class="machine-card__caption">{{ machine.details.schemeCaption }}</figcaption>
                        </figure>
                        <p v-for="text in machine.details.description" :key="text" class="detail-view__text">{{ text }}</p>
                        <ul>
                            <li v-for="spec in machine.details.specs" :key="spec">{{ spec }}</li>
                        </ul>
                    </section>
                </div>
                <aside class="rental-calculator" aria-labelledby="calculator-title">
                    <h3 class="rental-calculator__title" id="calculator-title">Калькулятор итоговой стоимости аренды</h3>
                    <div class="rental-calculator__row">
                        <div class="rental-calculator__field">
                            <label class="rental-calculator__label" for="calc-units">Количество единиц:</label>
                            <input v-model.number="units" :readonly="!!selected" class="rental-calculator__input" type="number" id="calc-units" min="1" max="20">
                        </div>
                        <div class="rental-calculator__field">
                            <label class="rental-calculator__label" for="calc-shifts">Количество смен (по 8 ч):</label>
                            <input v-model.number="shifts" :readonly="!!selected" class="rental-calculator__input" type="number" id="calc-shifts" min="1" max="90">
                        </div>
                    </div>
                    <p class="rental-calculator__summary">
                        Итого с НДС 20%:
                        <span v-if="valid" class="rental-calculator__total-value">
                            {{ formatRubles(units * shifts * machine.shiftPrice * 1.2) }}
                        </span>
                        <span v-else>Укажите от 1 до 20 единиц и от 1 до 90 смен.</span>
                    </p>
                    <p v-if="!machine.available">Техника временно недоступна.</p>
                    <RouterLink v-else-if="selected" class="button button_primary" to="/collection">
                        В смете · Перейти к смете
                    </RouterLink>
                    <button v-else class="button button_primary" :disabled="!valid"
                        @click="estimate.addMachine(machine.id, units, shifts)">Добавить в смету</button>
                    <h3>График доступности</h3>
                    <div v-for="day in schedule" :key="day.label" class="day">
                        <span>{{ day.label }}</span>
                        <span :class="{ free: day.free }">{{ day.free ? "Свободна" : "Занята" }}</span>
                    </div>
                </aside>
            </div>
        </article>
    </main>
</template>

<style scoped>
.button { margin-top: 16px; }
.day {
    display: flex;
    justify-content: space-between;
    padding: 5px 0;
    border-top: 1px solid #47535e;
}
.free { color: #99e6b6; }
</style>
