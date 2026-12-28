<script setup>
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import HomePage from "./pages/HomePage.vue";
import CatalogPage from "./pages/CatalogPage.vue";
import DetailPage from "./pages/DetailPage.vue";
import EstimatePage from "./pages/EstimatePage.vue";
import CheckoutPage from "./pages/CheckoutPage.vue";
import { computed, onMounted, onUnmounted, ref, watch } from "vue";
import catalog from "./data/machines.json";
import { calculateEstimate, loadEstimate, saveEstimate } from "./estimate.js";

const currentPage = window.location.pathname.split("/").pop() || "index.html";
const machines = ref([]);
const entries = ref([]);
const storageError = ref(false);
const estimate = computed(() => calculateEstimate(entries.value, machines.value));

function readEstimate() {
    entries.value = loadEstimate(machines.value);
}

onMounted(() => {
    machines.value = catalog;
    readEstimate();
    window.addEventListener("storage", readEstimate);
    window.addEventListener("pageshow", readEstimate);
});

onUnmounted(() => {
    window.removeEventListener("storage", readEstimate);
    window.removeEventListener("pageshow", readEstimate);
});

watch(entries, (items) => {
    try {
        saveEstimate(items);
        storageError.value = false;
    } catch {
        storageError.value = true;
    }
}, { deep: true });

function addToEstimate(id) {
    const machine = machines.value.find(item => item.id === id);
    if (machine?.available && !entries.value.some(item => item.machineId === id)) {
        entries.value.push({ machineId: id, shifts: 1 });
    }
}

function updateShifts(id, shifts) {
    const item = entries.value.find(entry => entry.machineId === id);
    if (item && shifts >= 1) {
        item.shifts = shifts;
    }
}

function removeMachine(id) {
    entries.value = entries.value.filter(item => item.machineId !== id);
}
</script>

<template>
    <div class="page">
        <a class="skip-link" href="#main-content">К основному содержимому</a>
        <AppHeader :current-page="currentPage" :estimate="estimate" />
        <p v-if="storageError" role="alert">Не удалось сохранить смету в браузере.</p>
        <CatalogPage v-if="currentPage === 'catalog.html'" :machines="machines" :entries="entries"
            @add-to-estimate="addToEstimate" @update-shifts="updateShifts" />
        <DetailPage v-else-if="currentPage === 'detail.html' && machines.length" :machines="machines" />
        <EstimatePage v-else-if="currentPage === 'collection.html'" :estimate="estimate"
            @update-shifts="updateShifts" @remove="removeMachine" />
        <CheckoutPage v-else-if="currentPage === 'checkout.html'" :estimate="estimate" />
        <HomePage v-else />
        <AppFooter />
    </div>
</template>
