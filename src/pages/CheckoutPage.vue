<script setup>
import CheckoutForm from "../components/CheckoutForm.vue";
import { formatRubles } from "../estimate.js";

defineProps({ estimate: Object });
</script>

<template>
    <main class="page__main" id="main-content" tabindex="-1">
        <section class="section page__section">
            <h2 class="section__title">Форма заказа строительной спецтехники</h2>
            <p class="section__subtitle">Заполните реквизиты организации и параметры подачи техники на объект. Все поля обязательны для заполнения.</p>

            <p v-if="estimate.lines.length">Итог сметы с НДС: {{ formatRubles(estimate.total) }}</p>
            <p v-else>Смета пуста. Выберите технику в каталоге.</p>
            <p><a href="collection.html">Вернуться к смете и заявкам</a></p>

            <CheckoutForm :estimate="estimate" />
        </section>
    </main>
</template>
