<script setup>
import CheckoutForm from "../components/CheckoutForm.vue";
import { formatRubles } from "../estimate.js";

import { useRouter } from "vue-router";
import { storeToRefs } from "pinia";
import { useEstimateStore } from "../stores/collection.js";

const router = useRouter();
const { count, total } = storeToRefs(useEstimateStore());

function showConfirmation(id) {
    router.push({ name: "home", query: { order: id } });
}
</script>

<template>
    <main class="page__main" id="main-content" tabindex="-1">
        <section class="section page__section">
            <h2 class="section__title">Форма заказа строительной спецтехники</h2>
            <p class="section__subtitle">Заполните реквизиты организации и параметры подачи техники на объект. Все поля обязательны для заполнения.</p>

            <p v-if="count">Итог сметы с НДС: {{ formatRubles(total) }}</p>
            <p v-else>Смета пуста. <RouterLink to="/catalog">Выбрать технику в каталоге</RouterLink></p>
            <p><RouterLink to="/collection">Вернуться к смете и заявкам</RouterLink></p>

            <CheckoutForm v-show="count" @approved="showConfirmation" />
        </section>
    </main>
</template>
