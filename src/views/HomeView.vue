<script setup>
import { useCatalogStore } from "../stores/catalog.js";
import { useRoute } from "vue-router";
import { formatRubles } from "../estimate.js";

const route = useRoute();
const catalog = useCatalogStore();
const popular = catalog.machines.filter(item => ["1", "2", "4"].includes(item.id));
</script>

<template>
    <main class="page__main page__main_split" id="main-content" tabindex="-1">
        <div class="page__content">
            <p v-if="route.query.order" class="info-box page__section" role="status">
                Договор утверждён. Заявка № {{ route.query.order }} сохранена.
                <RouterLink to="/collection">Посмотреть заявки</RouterLink>
            </p>
            <section class="hero page__section">
                <h2 class="hero__title">Надежная строительная спецтехника в аренду на любой срок</h2>
                <p class="hero__text">Сервис <strong>«СпецТехАренда»</strong> предоставляет юридическим лицам и подрядным организациям современную строительную спецтехнику на выгодных условиях. Выберите модель и рассчитайте стоимость аренды с НДС.</p>
                <RouterLink class="button button_primary hero__button" to="/catalog">Перейти в каталог техники</RouterLink>
                <RouterLink class="button button_secondary hero__button" to="/checkout">Оставить заявку на подачу</RouterLink>
            </section>

            <section class="section page__section">
                <h2 class="section__title">Популярная техника</h2>
                <div class="popular">
                    <RouterLink v-for="item in popular" :key="item.id" :to="{ name: 'detail', params: { id: item.id } }">
                        <img :src="item.imageUrl" alt="">
                        <strong>{{ item.type }} {{ item.brand }}</strong>
                        <span>{{ formatRubles(item.shiftPrice) }} за смену</span>
                    </RouterLink>
                </div>
            </section>
            <section class="section page__section">
                <h2 class="section__title">Основные направления работы</h2>
                <article class="info-box section__item">
                    <h3 class="info-box__title">Земляные работы и разработка котлованов</h3>
                    <p class="info-box__text">Гусеничные и колесные экскаваторы, тяжелые бульдозеры и экскаваторы-погрузчики для подготовки строительных площадок и прокладки траншей.</p>
                </article>
                <article class="info-box section__item">
                    <h3 class="info-box__title">Грузоподъемные и монтажные операции</h3>
                    <p class="info-box__text">Автомобильные краны грузоподъемностью от 16 до 50 тонн для монтажа металлоконструкций, ЖБИ и разгрузки тяжелого оборудования.</p>
                </article>
                <article class="info-box section__item">
                    <h3 class="info-box__title">Работа с НДС и прозрачная смета</h3>
                    <p class="info-box__text">Предоставляем полный пакет закрывающих документов для бухгалтерии, расчет стоимости с учетом НДС 20% и услуги квалифицированных машинистов-операторов.</p>
                </article>
            </section>
        </div>

        <aside class="info-box info-box_highlight page__aside" aria-labelledby="rental-terms">
            <h2 class="info-box__title" id="rental-terms">Условия аренды</h2>
            <ul class="info-box__list">
                <li class="info-box__list-item">Минимальный срок заказа — 1 рабочая смена (8 часов).</li>
                <li class="info-box__list-item">Подача техники на объект низкорамным тралом в день обращения.</li>
                <li class="info-box__list-item">Круглосуточная сервисная поддержка и оперативная замена техники при поломке.</li>
            </ul>
        </aside>
    </main>
</template>

<style scoped>
.popular {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(min(180px, 100%), 1fr));
    gap: 20px;
}
.popular img {
    width: 100%;
    height: 130px;
    object-fit: contain;
}
.popular span {
    display: block;
}
</style>
