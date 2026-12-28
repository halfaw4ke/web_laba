<script setup>
import MachineCard from "./MachineCard.vue";

defineProps({
    items: { type: Array, required: true },
    selectedIds: { type: Array, default: () => [] }
});

const emit = defineEmits(["select"]);
</script>

<template>
    <div class="catalog-grid">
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
            :selected="selectedIds.includes(item.id)"
            @select="emit('select', item)"
        />
    </div>
</template>
