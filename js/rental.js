"use strict";

const estimateKey = "specteh.estimate";
const contractsKey = "specteh.contracts";

function loadList(key) {
    try {
        const value = JSON.parse(localStorage.getItem(key));
        return Array.isArray(value) ? value : [];
    } catch {
        return [];
    }
}

function saveList(key, entries) {
    localStorage.setItem(key, JSON.stringify(entries));
}

function loadEstimate() {
    return loadList(estimateKey).filter((item) =>
        item && machines.some((machine) => machine.id === item.machineId && machine.available) &&
        Number.isSafeInteger(item.shifts) && item.shifts > 0
    );
}

function calculateEstimate(estimate) {
    const lines = estimate.map(({ machineId, shifts }) => {
        const machine = machines.find((item) => item.id === machineId);
        return {
            machineId,
            name: `${machine.type} ${machine.brand}`,
            shiftPrice: machine.shiftPrice,
            shifts,
            amount: machine.shiftPrice * shifts
        };
    });
    const subtotal = lines.reduce((sum, line) => sum + line.amount, 0);
    const vat = subtotal * 0.2;
    return { lines, subtotal, vat, total: subtotal + vat };
}

function formatRubles(value) {
    return `${formatNumber(value)} руб.`;
}

function setupCatalog(container) {
    const status = document.querySelector("#catalog-status");
    const count = document.querySelector("#estimate-count");

    function updateSelection() {
        const estimate = loadEstimate();
        count.textContent = `(${estimate.length})`;

        for (const card of container.children) {
            const machine = machines.find((item) => item.id === Number(card.dataset.id));
            const button = card.querySelector('[data-action="select-shift"]');
            const selected = estimate.some((item) => item.machineId === machine.id);
            button.disabled = !machine.available || selected;
            button.textContent = !machine.available ? "Недоступна" : selected ? "В смете" : "Выбрать смену";
        }
    }

    container.replaceChildren(...machines.map((machine) => new Machine(machine).render()));
    printMachineAnalytics(machines);

    container.addEventListener("click", (event) => {
        const button = event.target.closest('[data-action="select-shift"]');
        if (!button || button.disabled) {
            return;
        }

        const machineId = Number(button.closest("[data-id]").dataset.id);
        const estimate = loadEstimate();
        if (estimate.some((item) => item.machineId === machineId)) {
            updateSelection();
            return;
        }

        try {
            saveList(estimateKey, [...estimate, { machineId, shifts: 1 }]);
        } catch {
            status.textContent = "Не удалось сохранить смету в браузере.";
            return;
        }

        updateSelection();
        const machine = machines.find((item) => item.id === machineId);
        status.textContent = `${machine.brand}: в смету добавлена 1 смена.`;
    });

    window.addEventListener("pageshow", updateSelection);
    window.addEventListener("storage", updateSelection);
    updateSelection();
}

function estimateButton(line, action, text, label) {
    const button = makeElement("button", "button button_secondary", text);
    button.type = "button";
    button.dataset.action = action;
    button.setAttribute("aria-label", `${label}: ${line.name}`);
    return button;
}

function renderEstimateRow(line) {
    const row = makeElement("tr", "data-table__row");
    row.dataset.id = line.machineId;

    const controls = makeElement("div", "rental-shifts");
    const decrease = estimateButton(line, "decrease", "−", "Уменьшить число смен");
    decrease.disabled = line.shifts === 1;
    controls.append(
        decrease,
        makeElement("span", "", line.shifts),
        estimateButton(line, "increase", "+", "Увеличить число смен")
    );

    const shifts = makeElement("td", "data-table__cell");
    shifts.append(controls);

    const actions = makeElement("td", "data-table__cell");
    actions.append(estimateButton(line, "remove", "Удалить", "Удалить из сметы"));

    row.append(
        makeElement("td", "data-table__cell", line.name),
        makeElement("td", "data-table__cell data-table__cell_numeric", formatNumber(line.shiftPrice)),
        shifts,
        makeElement("td", "data-table__cell data-table__cell_numeric", formatNumber(line.amount)),
        actions
    );
    return row;
}

function renderContracts() {
    const list = document.querySelector("#contracts-list");
    const contracts = loadList(contractsKey);
    document.querySelector("#contracts-empty").hidden = contracts.length > 0;

    list.replaceChildren(...contracts.slice().reverse().map((contract) => {
        const item = makeElement("li");
        const date = contract.requisites.delivery_date.split("-").reverse().join(".");
        const lines = contract.lines.map((line) => `${line.name} × ${line.shifts}`);
        item.append(
            makeElement("strong", "", `Акт № ${contract.number} · ИНН ${contract.requisites.org_inn}`),
            makeElement("p", "", `Подача: ${date}. Техника: ${lines.join("; ")}.`),
            makeElement("p", "", `Сумма с НДС: ${formatRubles(contract.total)}`)
        );
        return item;
    }));
}

function setupEstimate(container) {
    const table = document.querySelector("#estimate-table");
    const checkout = document.querySelector("#estimate-checkout");
    const empty = document.querySelector("#estimate-empty");
    const status = document.querySelector("#estimate-status");

    function renderEstimate() {
        const { lines, subtotal, vat, total } = calculateEstimate(loadEstimate());
        const isEmpty = lines.length === 0;
        container.replaceChildren(...lines.map(renderEstimateRow));
        table.hidden = isEmpty;
        checkout.hidden = isEmpty;
        empty.hidden = !isEmpty;
        document.querySelector("#estimate-subtotal").textContent = formatRubles(subtotal);
        document.querySelector("#estimate-vat").textContent = formatRubles(vat);
        document.querySelector("#estimate-total").textContent = formatRubles(total);
        return total;
    }

    container.addEventListener("click", (event) => {
        const button = event.target.closest("button[data-action]");
        if (!button) {
            return;
        }

        const machineId = Number(button.closest("[data-id]").dataset.id);
        const estimate = loadEstimate();
        const index = estimate.findIndex((item) => item.machineId === machineId);
        if (index === -1) {
            renderEstimate();
            return;
        }

        const action = button.dataset.action;
        if (action === "remove") {
            estimate.splice(index, 1);
        } else {
            const change = action === "increase" ? 1 : -1;
            estimate[index].shifts = Math.max(1, estimate[index].shifts + change);
        }

        try {
            saveList(estimateKey, estimate);
        } catch {
            status.textContent = "Не удалось сохранить изменения сметы в браузере.";
            return;
        }

        const total = renderEstimate();
        status.textContent = `Итог сметы с НДС: ${formatRubles(total)}`;

        const row = container.querySelector(`[data-id="${machineId}"]`);
        const nextButton = row?.querySelector(`[data-action="${action}"]:enabled`);
        const focusTarget = nextButton ?? row?.querySelector('[data-action="increase"]') ??
            container.querySelector('[data-action="remove"]') ?? document.querySelector("#estimate-catalog");
        focusTarget.focus();
    });

    function refresh() {
        renderEstimate();
        renderContracts();
    }

    window.addEventListener("pageshow", refresh);
    window.addEventListener("storage", refresh);
    refresh();
}

function setupOrder(form) {
    const status = document.querySelector("#order-status");
    const summary = document.querySelector("#order-estimate");
    const submit = form.querySelector('[type="submit"]');

    function updateSummary() {
        const { lines, total } = calculateEstimate(loadEstimate());
        submit.disabled = lines.length === 0;
        summary.textContent = lines.length
            ? `Итог сметы с НДС: ${formatRubles(total)}`
            : "Смета пуста. Для оформления заказа выберите технику в каталоге.";
    }

    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    form.elements.delivery_date.min = localDate.toISOString().slice(0, 10);

    form.addEventListener("submit", (event) => {
        event.preventDefault();

        const estimate = calculateEstimate(loadEstimate());
        if (!estimate.lines.length) {
            updateSummary();
            return;
        }

        const requisites = Object.fromEntries(new FormData(form));
        const contracts = loadList(contractsKey);
        const number = (contracts.at(-1)?.number ?? 0) + 1;
        const contract = { number, createdAt: new Date().toISOString(), requisites, ...estimate };

        try {
            saveList(contractsKey, [...contracts, contract]);
        } catch {
            status.textContent = "Не удалось сохранить акт заказа в браузере.";
            return;
        }

        form.reset();
        status.textContent = `Акт № ${number} сохранён. Его можно посмотреть на странице сметы.`;
    });

    window.addEventListener("pageshow", updateSummary);
    window.addEventListener("storage", updateSummary);
    updateSummary();
}

const catalog = document.querySelector("#catalog-container");
const estimateItems = document.querySelector("#estimate-items");
const orderForm = document.querySelector("#order-form");

if (catalog) {
    setupCatalog(catalog);
}
if (estimateItems) {
    setupEstimate(estimateItems);
}
if (orderForm) {
    setupOrder(orderForm);
}
