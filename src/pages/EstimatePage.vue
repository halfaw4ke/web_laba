<script setup>
import { onMounted, ref } from "vue";
import { getOrders } from "../api.js";
import { formatRubles } from "../estimate.js";
import { formatNumber } from "../format.js";


defineProps({
    estimate: { type: Object, required: true }
});
const emit = defineEmits(["update-shifts", "remove"]);
const orders = ref([]);
const ordersState = ref("loading");
const ordersMessage = ref("Загружаем заявки…");
onMounted(async () => {
    try {
        orders.value = (await getOrders()).slice().reverse();
        ordersMessage.value = "";
        ordersState.value = "";
    } catch (error) {
        ordersMessage.value = error.message;
        ordersState.value = "error";
    }
});
</script>

<template>
    <main class="page__main" id="main-content" tabindex="-1">
        <section class="section page__section">
            <h2 class="section__title" id="estimate-title">Смета аренды заказанной спецтехники</h2>
            <p class="section__subtitle">Измените количество смен для каждой машины. Стоимость аренды рассчитывается с учётом НДС 20%.</p>
            <p v-if="!estimate.lines.length">Смета пуста. Выберите технику в каталоге.</p>

            <div v-else class="table-scroll" role="region" aria-labelledby="estimate-title" tabindex="0">
                <table class="data-table">
                    <thead class="data-table__head">
                        <tr>
                            <th class="data-table__header-cell" scope="col">Вид техники</th>
                            <th class="data-table__header-cell" scope="col">Цена смены, руб.</th>
                            <th class="data-table__header-cell" scope="col">Смен</th>
                            <th class="data-table__header-cell" scope="col">Стоимость, руб.</th>
                            <th class="data-table__header-cell" scope="col">Действие</th>
                        </tr>
                    </thead>
                    <tbody>
                        <tr v-for="line in estimate.lines" :key="line.machineId" class="data-table__row">
                            <td class="data-table__cell">{{ line.name }}</td>
                            <td class="data-table__cell data-table__cell_numeric">{{ formatNumber(line.shiftPrice) }}</td>
                            <td class="data-table__cell">
                                <div class="rental-shifts">
                                    <button type="button" class="button button_secondary" :disabled="line.shifts === 1"
                                        :aria-label="'Уменьшить число смен: ' + line.name" @click="emit('update-shifts', line.machineId, line.shifts - 1)">−</button>
                                    <span>{{ line.shifts }}</span>
                                    <button type="button" class="button button_secondary"
                                        :aria-label="'Увеличить число смен: ' + line.name" @click="emit('update-shifts', line.machineId, line.shifts + 1)">+</button>
                                </div>
                            </td>
                            <td class="data-table__cell data-table__cell_numeric">{{ formatNumber(line.amount) }}</td>
                            <td class="data-table__cell">
                                <button type="button" class="button button_secondary"
                                    :aria-label="'Удалить из сметы: ' + line.name" @click="emit('remove', line.machineId)">Удалить</button>
                            </td>
                        </tr>
                    </tbody>
                    <tfoot class="data-table__foot">
                        <tr>
                            <th class="data-table__foot-label" scope="row" colspan="3">Итого без НДС</th>
                            <td class="data-table__foot-value" colspan="2">{{ formatRubles(estimate.subtotal) }}</td>
                        </tr>
                        <tr>
                            <th class="data-table__foot-label" scope="row" colspan="3">НДС 20%</th>
                            <td class="data-table__foot-value" colspan="2">{{ formatRubles(estimate.vat) }}</td>
                        </tr>
                        <tr>
                            <th class="data-table__foot-label" scope="row" colspan="3">Всего с НДС</th>
                            <td class="data-table__foot-value data-table__foot-value_accent" colspan="2">{{ formatRubles(estimate.total) }}</td>
                        </tr>
                    </tfoot>
                </table>
            </div>

            <p id="estimate-status" role="status">Позиций в смете: {{ estimate.lines.length }}. Итого с НДС: {{ formatRubles(estimate.total) }}</p>
            <a v-if="estimate.lines.length" class="button button_primary machine-card__button" href="checkout.html">Перейти к оформлению заказа</a>
            <a class="button button_secondary machine-card__button" href="catalog.html">Выбрать технику в каталоге</a>
        </section>

        <section class="section page__section" aria-labelledby="contracts-title">
            <h2 class="section__title" id="contracts-title">Заявки на аренду</h2>
            <p v-if="ordersMessage" class="request-status" :data-state="ordersState" role="status">{{ ordersMessage }}</p>
            <p v-else-if="!orders.length">Сохранённых заявок пока нет.</p>
            <ul v-else class="contracts">
                <li v-for="order in orders" :key="order.id">
                    <strong>Заявка № {{ order.id }} · ИНН {{ order.requisites.org_inn }}</strong>
                    <p>Подача: {{ order.requisites.delivery_date.split("-").reverse().join(".") }}. Техника: {{ order.lines.map((line) => line.name + " × " + line.shifts).join(", ") }}.</p>
                    <p>Сумма с НДС: {{ formatRubles(order.total) }}</p>
                </li>
            </ul>
        </section>
    </main>
</template>
