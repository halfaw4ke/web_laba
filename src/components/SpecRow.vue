<script setup>
defineProps({
    label: { type: String, required: true },
    value: { type: [String, Number], required: true }
});
</script>

<template>
    <li>{{ label }}: {{ value }}</li>
</template>
