<script setup>
import { computed, reactive } from "vue";
import ItemList from "../components/ItemList.vue";
import FilterBar from "../components/FilterBar.vue";
import PageSection from "../components/PageSection.vue";

import { storeToRefs } from "pinia";
import { useCatalogStore } from "../stores/catalog.js";
import { useEstimateStore } from "../stores/collection.js";

const { machines } = storeToRefs(useCatalogStore());
const estimate = useEstimateStore();
const { entries } = storeToRefs(estimate);

const defaults = { search: "", capacity: "", operator: false, sort: "" };
const filters = reactive({ ...defaults });

function resetFilters() {
    Object.assign(filters, defaults);
}

const filteredAndSortedItems = computed(() => {
    const query = filters.search.toLowerCase();
    const result = machines.value.filter(machine => {
        const name = machine.type + " " + machine.brand;
        return name.toLowerCase().includes(query)
            && machine.capacityTons >= filters.capacity
            && (!filters.operator || machine.withOperator);
    });

    // filter уже вернул новый массив, поэтому порядок исходных машин сохранится.
    if (filters.sort === "cheap") result.sort((a, b) => a.shiftPrice - b.shiftPrice);
    if (filters.sort === "expensive") result.sort((a, b) => b.shiftPrice - a.shiftPrice);
    if (filters.sort === "new") result.sort((a, b) => b.productionYear - a.productionYear);
    if (filters.sort === "old") result.sort((a, b) => a.productionYear - b.productionYear);
    return result;
});
</script>

<template>
    <main class="page__main" id="main-content" tabindex="-1">
        <PageSection>
            <template #header>
                <h2 class="section__title">Каталог строительной спецтехники</h2>
            </template>
            <FilterBar v-model:search="filters.search" v-model:capacity="filters.capacity"
                v-model:operator="filters.operator" v-model:sort="filters.sort" @reset="resetFilters" />
            <p role="status">Найдено моделей: {{ filteredAndSortedItems.length }} из {{ machines.length }}</p>
            <ItemList :items="filteredAndSortedItems" :entries="entries" @reset="resetFilters"
                @add-to-estimate="estimate.addMachine($event)"
                @update-shifts="estimate.setShifts" />
            <template #footer>
                <RouterLink class="button button_primary" to="/collection">Смета аренды ({{ entries.length }})</RouterLink>
            </template>
        </PageSection>
    </main>
</template>
