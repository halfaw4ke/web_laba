<script setup>
import { computed, ref, onMounted } from "vue";
import MachineCard from "../components/MachineCard.vue";
import { formatRubles } from "../estimate.js";

const props = defineProps({
    machines: { type: Array, required: true }
});

const id = new URLSearchParams(window.location.search).get("id") || "1";
const machine = props.machines.find((item) => item.id === id);
const units = ref(1);
const shifts = ref(3);

const estimate = computed(() => {
    const validUnits = Number.isInteger(units.value) && units.value >= 1 && units.value <= 20;
    const validShifts = Number.isInteger(shifts.value) && shifts.value >= 1 && shifts.value <= 90;
    return validUnits && validShifts
        ? formatRubles(units.value * shifts.value * machine.shiftPrice * 1.2)
        : "Укажите количество техники и смен";
});

onMounted(() => {
    if (machine) {
        document.title = machine.type + " " + machine.brand + " — «СпецТехАренда»";
    }
});
</script>

<template>
    <main class="page__main" id="main-content" tabindex="-1">
        <article class="section detail-view page__section">
            <a class="detail-view__back-link" href="catalog.html">&larr; Вернуться в каталог спецтехники</a>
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
                            <input v-model.number="units" class="rental-calculator__input" type="number" id="calc-units" min="1" max="20">
                        </div>
                        <div class="rental-calculator__field">
                            <label class="rental-calculator__label" for="calc-shifts">Количество смен (по 8 ч):</label>
                            <input v-model.number="shifts" class="rental-calculator__input" type="number" id="calc-shifts" min="1" max="90">
                        </div>
                    </div>
                    <p class="rental-calculator__summary">
                        Предварительный итог (с НДС 20%): <span class="rental-calculator__total-value">{{ estimate }}</span>
                    </p>
                </aside>
            </div>
        </article>
    </main>
</template>
