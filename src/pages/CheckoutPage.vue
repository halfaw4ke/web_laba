<script setup>
import { computed, ref } from "vue";
import { createOrder } from "../api.js";
import { calculateEstimate, formatRubles } from "../estimate.js";
import { useEstimate } from "../useEstimate.js";

const props = defineProps({
    machines: { type: Array, required: true }
});

const { entries } = useEstimate(props.machines);
const estimate = computed(() => calculateEstimate(entries.value, props.machines));
const summary = computed(() => estimate.value.lines.length
    ? "Итог сметы с НДС: " + formatRubles(estimate.value.total)
    : "Смета пуста. Для оформления заказа выберите технику в каталоге.");
const submitting = ref(false);
const message = ref("");
const requestState = ref("");
const now = new Date();
const earliestDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

async function submitOrder(event) {
    if (submitting.value || !estimate.value.lines.length) {
        return;
    }

    const form = event.currentTarget;
    const requisites = Object.fromEntries(new FormData(form));
    const order = { createdAt: new Date().toISOString(), requisites, ...estimate.value };

    submitting.value = true;
    requestState.value = "loading";
    message.value = "Отправляем заявку…";

    try {
        const saved = await createOrder(order);
        form.reset();
        requestState.value = "";
        message.value = "Заявка № " + saved.id + " сохранена. Она доступна на странице сметы.";
    } catch (error) {
        requestState.value = "error";
        message.value = error.message;
    } finally {
        submitting.value = false;
    }
}
</script>

<template>
    <main class="page__main" id="main-content" tabindex="-1">
        <section class="section page__section">
            <h2 class="section__title">Форма заказа строительной спецтехники</h2>
            <p class="section__subtitle">Заполните реквизиты организации и параметры подачи техники на объект. Все поля обязательны для заполнения.</p>

            <p id="order-estimate">{{ summary }}</p>
            <p><a href="collection.html">Вернуться к смете и заявкам</a></p>

            <form class="order-form" id="order-form" @submit.prevent="submitOrder">
                <fieldset class="order-form__fieldset">
                    <legend class="order-form__legend">Реквизиты организации-заказчика</legend>

                    <div class="order-form__group">
                        <label class="order-form__label" for="org-name">Наименование организации:</label>
                        <input class="order-form__input" type="text" id="org-name" name="org_name" maxlength="150" required>
                    </div>

                    <div class="order-form__group">
                        <label class="order-form__label" for="org-inn">ИНН организации (10 или 12 цифр):</label>
                        <input class="order-form__input" type="text" id="org-inn" name="org_inn" pattern="[0-9]{10}|[0-9]{12}" maxlength="12" placeholder="7701234567" required>
                    </div>

                    <div class="order-form__group">
                        <label class="order-form__label" for="legal-address">Юридический адрес организации:</label>
                        <input class="order-form__input" type="text" id="legal-address" name="legal_address" minlength="10" maxlength="250" placeholder="г. Москва, ул. Строителей, д. 15, офис 4" required>
                    </div>

                    <div class="order-form__group">
                        <label class="order-form__label" for="contact-phone">Контактный телефон ответственного лица:</label>
                        <input class="order-form__input" type="tel" id="contact-phone" name="contact_phone" pattern="\+?[0-9\s\-\(\)]{10,18}" placeholder="+7 (999) 123-45-67" required>
                    </div>

                    <div class="order-form__group">
                        <label class="order-form__label" for="contact-email">Электронная почта для отправки счета и договора:</label>
                        <input class="order-form__input" type="email" id="contact-email" name="contact_email" placeholder="zakaz@stroycompany.ru" required>
                    </div>
                </fieldset>

                <fieldset class="order-form__fieldset">
                    <legend class="order-form__legend">Параметры подачи и эксплуатации техники</legend>

                    <div class="order-form__group">
                        <label class="order-form__label" for="delivery-date">Требуемая дата подачи техники на объект:</label>
                        <input class="order-form__input" type="date" id="delivery-date" name="delivery_date" :min="earliestDate" required>
                    </div>

                    <div class="order-form__group">
                        <label class="order-form__label" for="payment-method">Способ оплаты по договору:</label>
                        <select class="order-form__select" id="payment-method" name="payment_method" required>
                            <option value="">-- Выберите способ оплаты --</option>
                            <option value="cashless_vat">Безналичный расчет с НДС (20%)</option>
                            <option value="card_corporate">Корпоративная банковская карта</option>
                        </select>
                    </div>

                    <div class="order-form__group" role="group" aria-labelledby="operator-label">
                        <span class="order-form__label" id="operator-label">Необходимость водителя-оператора:</span>
                        <div class="order-form__radio-item">
                            <input class="order-form__radio" type="radio" id="operator-yes" name="need_operator" value="yes" required checked>
                            <label class="order-form__label_inline" for="operator-yes">Да, требуется экипаж (водитель-оператор арендодателя)</label>
                        </div>
                        <div class="order-form__radio-item">
                            <input class="order-form__radio" type="radio" id="operator-no" name="need_operator" value="no">
                            <label class="order-form__label_inline" for="operator-no">Нет, без водителя-оператора (холодная аренда)</label>
                        </div>
                    </div>

                    <div class="order-form__group">
                        <label class="order-form__label" for="task-description">Описание задачи и условий работы на объекте:</label>
                        <textarea class="order-form__textarea" id="task-description" name="task_description" rows="5" minlength="15" maxlength="1000" placeholder="Укажите адрес объекта, тип грунта, наличие подъездных путей и объем планируемых работ..." required></textarea>
                    </div>

                    <div class="order-form__group order-form__group_choice">
                        <input class="order-form__checkbox" type="checkbox" id="terms-agree" name="terms_agree" value="agreed" required>
                        <label class="order-form__label_inline" for="terms-agree">Подтверждаю достоверность реквизитов и согласен с условиями договора аренды спецтехники</label>
                    </div>
                </fieldset>

                <div class="order-form__actions">
                    <button class="button button_primary order-form__button" type="submit" :disabled="submitting || !estimate.lines.length">Отправить заявку</button>
                    <button class="button button_secondary order-form__button" type="reset" :disabled="submitting">Очистить форму</button>
                </div>
                <p v-if="message" class="request-status" id="order-status" :data-state="requestState" role="status">{{ message }}</p>
            </form>
        </section>
    </main>
</template>
