<script setup>
import { computed, reactive, ref } from "vue";
import { createOrder } from "../api.js";

const props = defineProps({ estimate: Object });
const initial = {
    org_name: "", org_inn: "", legal_address: "", contact_phone: "",
    contact_email: "", delivery_date: "", payment_method: "",
    need_operator: "yes", task_description: "", terms_agree: false
};
const form = reactive({ ...initial });
const submitted = ref(false);
const submitting = ref(false);
const message = ref("");
const requestState = ref("");
const now = new Date();
const earliestDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000).toISOString().slice(0, 10);

const errors = computed(() => {
    const result = {};
    if (!form.org_name) result.org_name = "Введите название организации.";
    if (!/^\d{10}(\d{2})?$/.test(form.org_inn)) result.org_inn = "ИНН должен содержать 10 или 12 цифр.";
    if (form.legal_address.length < 10) result.legal_address = "Введите адрес длиной не менее 10 символов.";
    const digits = form.contact_phone.replace(/\D/g, "");
    if (!/^\+?[\d ()-]+$/.test(form.contact_phone) || digits.length < 10 || digits.length > 15) {
        result.contact_phone = "Укажите телефон с кодом города или страны, от 10 до 15 цифр.";
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.contact_email)) result.contact_email = "Проверьте адрес почты.";
    if (form.delivery_date < earliestDate) result.delivery_date = "Выберите сегодняшнюю или будущую дату.";
    if (!form.payment_method) result.payment_method = "Выберите способ оплаты.";
    if (form.task_description.length < 15) result.task_description = "Опишите задачу хотя бы в 15 символах.";
    if (!form.terms_agree) result.terms_agree = "Подтвердите согласие с условиями.";
    return result;
});

function resetForm() {
    Object.assign(form, initial);
    submitted.value = false;
    message.value = "";
}

async function submitOrder() {
    submitted.value = true;
    message.value = "";
    if (Object.keys(errors.value).length || submitting.value || !props.estimate.lines.length) return;

    submitting.value = true;
    requestState.value = "loading";
    message.value = "Отправляем заявку…";
    try {
        const saved = await createOrder({
            createdAt: new Date().toISOString(),
            requisites: { ...form },
            ...props.estimate
        });
        resetForm();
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
    <form class="order-form" id="order-form" novalidate @submit.prevent="submitOrder">
        <fieldset class="order-form__fieldset">
            <legend class="order-form__legend">Реквизиты организации-заказчика</legend>

            <div class="order-form__group">
                <label class="order-form__label" for="org-name">Наименование организации:</label>
                <input class="order-form__input" type="text" id="org-name" name="org_name" v-model.trim="form.org_name" maxlength="150" required>
                <small v-if="(submitted || form.org_name) && errors.org_name">{{ errors.org_name }}</small>
            </div>

            <div class="order-form__group">
                <label class="order-form__label" for="org-inn">ИНН организации (10 или 12 цифр):</label>
                <input class="order-form__input" type="text" id="org-inn" name="org_inn" v-model.trim="form.org_inn" maxlength="12" placeholder="7701234567" required>
                <small v-if="(submitted || form.org_inn) && errors.org_inn">{{ errors.org_inn }}</small>
            </div>

            <div class="order-form__group">
                <label class="order-form__label" for="legal-address">Юридический адрес организации:</label>
                <input class="order-form__input" type="text" id="legal-address" name="legal_address" v-model.trim="form.legal_address" minlength="10" maxlength="250" placeholder="г. Москва, ул. Строителей, д. 15, офис 4" required>
                <small v-if="(submitted || form.legal_address) && errors.legal_address">{{ errors.legal_address }}</small>
            </div>

            <div class="order-form__group">
                <label class="order-form__label" for="contact-phone">Контактный телефон ответственного лица:</label>
                <input class="order-form__input" type="tel" id="contact-phone" name="contact_phone" v-model.trim="form.contact_phone" placeholder="+7 (999) 123-45-67" required>
                <small v-if="(submitted || form.contact_phone) && errors.contact_phone">{{ errors.contact_phone }}</small>
            </div>

            <div class="order-form__group">
                <label class="order-form__label" for="contact-email">Электронная почта для отправки счета и договора:</label>
                <input class="order-form__input" type="email" id="contact-email" name="contact_email" v-model.trim="form.contact_email" placeholder="zakaz@stroycompany.ru" required>
                <small v-if="(submitted || form.contact_email) && errors.contact_email">{{ errors.contact_email }}</small>
            </div>
        </fieldset>

        <fieldset class="order-form__fieldset">
            <legend class="order-form__legend">Параметры подачи и эксплуатации техники</legend>

            <div class="order-form__group">
                <label class="order-form__label" for="delivery-date">Требуемая дата подачи техники на объект:</label>
                <input class="order-form__input" type="date" id="delivery-date" name="delivery_date" v-model="form.delivery_date" :min="earliestDate" required>
                <small v-if="(submitted || form.delivery_date) && errors.delivery_date">{{ errors.delivery_date }}</small>
            </div>

            <div class="order-form__group">
                <label class="order-form__label" for="payment-method">Способ оплаты по договору:</label>
                <select class="order-form__select" id="payment-method" name="payment_method" v-model="form.payment_method" required>
                    <option value="">-- Выберите способ оплаты --</option>
                    <option value="cashless_vat">Безналичный расчет с НДС (20%)</option>
                    <option value="card_corporate">Корпоративная банковская карта</option>
                </select>
                <small v-if="(submitted || form.payment_method) && errors.payment_method">{{ errors.payment_method }}</small>
            </div>

            <div class="order-form__group" role="group" aria-labelledby="operator-label">
                <span class="order-form__label" id="operator-label">Необходимость водителя-оператора:</span>
                <div class="order-form__radio-item">
                    <input class="order-form__radio" type="radio" id="operator-yes" name="need_operator" v-model="form.need_operator" value="yes" required>
                    <label class="order-form__label_inline" for="operator-yes">Да, требуется экипаж (водитель-оператор арендодателя)</label>
                </div>
                <div class="order-form__radio-item">
                    <input class="order-form__radio" type="radio" id="operator-no" name="need_operator" v-model="form.need_operator" value="no">
                    <label class="order-form__label_inline" for="operator-no">Нет, без водителя-оператора (холодная аренда)</label>
                </div>
            </div>

            <div class="order-form__group">
                <label class="order-form__label" for="task-description">Описание задачи и условий работы на объекте:</label>
                <textarea class="order-form__textarea" id="task-description" name="task_description" v-model.trim="form.task_description" rows="5" minlength="15" maxlength="1000" placeholder="Укажите адрес объекта, тип грунта, наличие подъездных путей и объем планируемых работ..." required></textarea>
                <small v-if="(submitted || form.task_description) && errors.task_description">{{ errors.task_description }}</small>
            </div>

            <div class="order-form__group order-form__group_choice">
                <input class="order-form__checkbox" type="checkbox" id="terms-agree" name="terms_agree" v-model="form.terms_agree" required>
                <label class="order-form__label_inline" for="terms-agree">Подтверждаю достоверность реквизитов и согласен с условиями договора аренды спецтехники</label>
            </div>
                <small v-if="(submitted || form.terms_agree) && errors.terms_agree">{{ errors.terms_agree }}</small>
        </fieldset>

        <div class="order-form__actions">
            <button class="button button_primary order-form__button" type="submit" :disabled="submitting || !estimate.lines.length">Отправить заявку</button>
            <button class="button button_secondary order-form__button" type="button" @click="resetForm" :disabled="submitting">Очистить форму</button>
        </div>
        <p v-if="message" class="request-status" id="order-status" :data-state="requestState" role="status">{{ message }}</p>
    </form>
</template>

<style scoped>
small {
    display: block;
    color: #a31d15;
}
</style>
