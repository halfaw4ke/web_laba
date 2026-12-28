<script setup>
import AppHeader from "./components/AppHeader.vue";
import AppFooter from "./components/AppFooter.vue";
import HomePage from "./pages/HomePage.vue";
import CatalogPage from "./pages/CatalogPage.vue";
import DetailPage from "./pages/DetailPage.vue";
import EstimatePage from "./pages/EstimatePage.vue";
import CheckoutPage from "./pages/CheckoutPage.vue";
import machines from "./data/machines.json";

const pages = {
    "index.html": HomePage,
    "catalog.html": CatalogPage,
    "detail.html": DetailPage,
    "collection.html": EstimatePage,
    "checkout.html": CheckoutPage
};

const path = window.location.pathname.split("/").pop();
const currentPage = Object.hasOwn(pages, path) ? path : "index.html";
</script>

<template>
    <div class="page">
        <a class="skip-link" href="#main-content">К основному содержимому</a>
        <AppHeader :current-page="currentPage" />
        <HomePage v-if="currentPage === 'index.html'" />
        <component v-else :is="pages[currentPage]" :machines="machines" />
        <AppFooter />
    </div>
</template>
