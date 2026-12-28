<script setup>
import { computed, ref } from "vue";
import ItemList from "../components/ItemList.vue";
import PageSection from "../components/PageSection.vue";
import { useEstimate } from "../useEstimate.js";

const props = defineProps({
    machines: { type: Array, required: true }
});

const { entries, update } = useEstimate(props.machines);
const selectedIds = computed(() => entries.value.map((entry) => entry.machineId));
const status = ref("");

function selectMachine(machine) {
    if (!machine.available || selectedIds.value.includes(machine.id)) {
        return;
    }

    try {
        update([...entries.value, { machineId: machine.id, shifts: 1 }]);
        status.value = machine.brand + ": в смету добавлена 1 смена.";
    } catch {
        status.value = "Не удалось сохранить смету в браузере.";
    }
}
</script>

<template>
    <main class="page__main" id="main-content" tabindex="-1">
        <PageSection>
            <template #header>
                <h2 class="section__title">Каталог строительной спецтехники</h2>
                <p class="section__subtitle">Выберите модель для просмотра характеристик и стоимости смены.</p>
            </template>
            <p id="catalog-status" role="status">{{ status }}</p>
            <ItemList v-if="machines.length" :items="machines" :selected-ids="selectedIds" @select="selectMachine" />
            <p v-else>В каталоге пока нет техники.</p>
            <template #footer>
                <a class="button button_primary" href="collection.html">Смета аренды ({{ entries.length }})</a>
            </template>
        </PageSection>
    </main>
</template>
