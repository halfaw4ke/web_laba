<script setup>
import MachineCard from "./MachineCard.vue";

defineProps({
    items: { type: Array, required: true },
    entries: { type: Array, default: () => [] }
});

const emit = defineEmits(["add-to-estimate", "update-shifts", "reset"]);
</script>

<template>
    <div v-if="items.length" class="catalog-grid">
        <MachineCard
            v-for="item in items"
            :key="item.id"
            :id="item.id"
            :type="item.type"
            :brand="item.brand"
            :capacity-tons="item.capacityTons"
            :shift-price="item.shiftPrice"
            :production-year="item.productionYear"
            :with-operator="item.withOperator"
            :image-url="item.imageUrl"
            :illustrative-image="item.illustrativeImage"
            :description="item.description"
            :dimensions="item.dimensions"
            :specs="item.specs"
            :available="item.available"
            :shifts="entries.find(entry => entry.machineId === item.id)?.shifts"
            @add-to-estimate="emit('add-to-estimate', $event)"
            @update-shifts="(id, shifts) => emit('update-shifts', id, shifts)"
        />
    </div>
    <div v-else role="status">
        <p>По вашему запросу ничего не найдено</p>
        <button class="button button_primary" @click="emit('reset')">Сбросить фильтры</button>
    </div>
</template>
