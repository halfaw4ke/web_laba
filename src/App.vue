<script setup>
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import { useCatalogStore } from "./stores/catalog.js";
import { useEstimateStore } from "./stores/collection.js";

const catalog = useCatalogStore();
const estimate = useEstimateStore();

async function start() {
    await catalog.loadMachines();
    if (!catalog.error) estimate.restore();
}

start();
</script>

<template>
    <div class="page">
        <a class="skip-link" href="#main-content">К основному содержимому</a>
        <AppHeader />
        <p v-if="estimate.storageError" role="alert">Не удалось сохранить смету в браузере.</p>
        <p v-if="catalog.isLoading" role="status">Загружаем технику…</p>
        <p v-else-if="catalog.error" role="alert">
            {{ catalog.error }}
            <button class="button button_secondary" @click="start">Повторить</button>
        </p>
        <RouterView v-else :key="$route.path" />
        <AppFooter />
    </div>
</template>
