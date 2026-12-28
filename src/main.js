import "./scss/style.scss";
import { getMachine, getMachines, getOrders } from "./api.js";
import { renderMachineDetail, showStatus, showRequestError } from "./ui.js";
import { renderOrders, setupCatalog, setupEstimate, setupOrder } from "./rental.js";

async function loadPageData(statusId, message, request, render) {
    const status = document.getElementById(statusId);
    showStatus(status, message, "loading");
    try {
        render(await request());
        showStatus(status, "");
    } catch (error) {
        showRequestError(status, error);
    }
}

const catalog = document.querySelector("#catalog-container");
const detail = document.querySelector("#detail-content");
const estimate = document.querySelector("#estimate-items");
const orderForm = document.querySelector("#order-form");

if (catalog) {
    loadPageData("catalog-request", "Загружаем каталог техники…", getMachines, (machines) => {
        if (machines.length === 0) {
            catalog.textContent = "В каталоге пока нет техники.";
            return;
        }
        setupCatalog(catalog, machines);
    });
}

if (detail) {
    const id = new URLSearchParams(window.location.search).get("id") || "1";
    loadPageData("detail-request", "Загружаем данные модели…", () => getMachine(id), (machine) => {
        renderMachineDetail(detail, machine);
    });
}

if (estimate) {
    loadPageData("estimate-request", "Загружаем данные для сметы…", getMachines, (machines) => {
        setupEstimate(estimate, machines);
    });
    loadPageData("orders-request", "Загружаем заявки…", getOrders, renderOrders);
}

if (orderForm) {
    loadPageData("checkout-request", "Загружаем данные для оформления…", getMachines, (machines) => {
        setupOrder(orderForm, machines);
    });
}
