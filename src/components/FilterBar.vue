<script setup>
const search = defineModel("search");
const capacity = defineModel("capacity");
const operator = defineModel("operator");
const sort = defineModel("sort");
const emit = defineEmits(["reset"]);
</script>

<template>
    <div class="filters">
        <label>Марка или тип техники
            <input v-model.trim="search" type="search" class="order-form__input" placeholder="Например, Komatsu">
        </label>
        <label>Грузоподъёмность от, т
            <input v-model.number="capacity" type="number" min="0" step="any" class="order-form__input" placeholder="0">
        </label>
        <label>Сортировка
            <select v-model="sort" class="order-form__select">
                <option value="">По умолчанию</option>
                <option value="cheap">Сначала дешевле</option>
                <option value="expensive">Сначала дороже</option>
                <option value="new">Сначала новые</option>
                <option value="old">Сначала старые</option>
            </select>
        </label>
        <label><input v-model="operator" type="checkbox"> С водителем-оператором</label>
        <button class="button button_secondary" @click="emit('reset')">Сбросить</button>
    </div>
</template>

<style scoped>
.filters {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 16px;
    margin: 20px 0;
}
label {
    display: grid;
    gap: 6px;
    min-width: 0;
    flex: 1 1 190px;
}
label:last-of-type {
    display: flex;
    align-items: center;
}
</style>
