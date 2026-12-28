import { createOrder } from "./api.js";
import { calculateEstimate, formatRubles, loadEstimate, saveEstimate } from "./estimate.js";
import { Machine, formatNumber, makeElement, printMachineAnalytics, showStatus, showRequestError } from "./ui.js";

export function setupCatalog(container, machines) {
    const status = document.querySelector("#catalog-status");
    const count = document.querySelector("#estimate-count");

    function updateSelection() {
        const estimate = loadEstimate(machines);
        count.textContent = `(${estimate.length})`;

        for (const card of container.children) {
            const machine = machines.find((item) => item.id === card.dataset.id);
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

        const machineId = button.closest("[data-id]").dataset.id;
        const estimate = loadEstimate(machines);
        if (estimate.some((item) => item.machineId === machineId)) {
            updateSelection();
            return;
        }

        try {
            saveEstimate([...estimate, { machineId, shifts: 1 }]);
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

export function renderOrders(orders) {
    const list = document.querySelector("#contracts-list");
    document.querySelector("#contracts-empty").hidden = orders.length > 0;

    list.replaceChildren(...orders.slice().reverse().map((contract) => {
        const item = makeElement("li");
        const date = contract.requisites.delivery_date.split("-").reverse().join(".");
        const lines = contract.lines.map((line) => `${line.name} × ${line.shifts}`);
        item.append(
            makeElement("strong", "", `Заявка № ${contract.id} · ИНН ${contract.requisites.org_inn}`),
            makeElement("p", "", `Подача: ${date}. Техника: ${lines.join("; ")}.`),
            makeElement("p", "", `Сумма с НДС: ${formatRubles(contract.total)}`)
        );
        return item;
    }));
}

export function setupEstimate(container, machines) {
    const table = document.querySelector("#estimate-table");
    const checkout = document.querySelector("#estimate-checkout");
    const empty = document.querySelector("#estimate-empty");
    const status = document.querySelector("#estimate-status");

    function renderEstimate() {
        const { lines, subtotal, vat, total } = calculateEstimate(loadEstimate(machines), machines);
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

        const machineId = button.closest("[data-id]").dataset.id;
        const estimate = loadEstimate(machines);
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
            saveEstimate(estimate);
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

    window.addEventListener("pageshow", renderEstimate);
    window.addEventListener("storage", renderEstimate);
    renderEstimate();
}

export function setupOrder(form, machines) {
    const status = document.querySelector("#order-status");
    const summary = document.querySelector("#order-estimate");
    const submit = form.querySelector('[type="submit"]');
    const reset = form.querySelector('[type="reset"]');
    let submitting = false;

    function updateSummary() {
        const { lines, total } = calculateEstimate(loadEstimate(machines), machines);
        submit.disabled = submitting || lines.length === 0;
        summary.textContent = lines.length
            ? `Итог сметы с НДС: ${formatRubles(total)}`
            : "Смета пуста. Для оформления заказа выберите технику в каталоге.";
    }

    const now = new Date();
    const localDate = new Date(now.getTime() - now.getTimezoneOffset() * 60000);
    form.elements.delivery_date.min = localDate.toISOString().slice(0, 10);

    form.addEventListener("submit", async (event) => {
        event.preventDefault();
        if (submitting) {
            return;
        }

        const estimate = calculateEstimate(loadEstimate(machines), machines);
        if (!estimate.lines.length) {
            updateSummary();
            return;
        }

        const requisites = Object.fromEntries(new FormData(form));
        const order = { createdAt: new Date().toISOString(), requisites, ...estimate };

        submitting = true;
        submit.disabled = true;
        reset.disabled = true;
        showStatus(status, "Отправляем заявку…", "loading");

        try {
            const savedOrder = await createOrder(order);
            form.reset();
            showStatus(status, `Заявка № ${savedOrder.id} сохранена. Она доступна на странице сметы.`);
        } catch (error) {
            showRequestError(status, error);
        } finally {
            submitting = false;
            reset.disabled = false;
            updateSummary();
        }
    });

    window.addEventListener("pageshow", updateSummary);
    window.addEventListener("storage", updateSummary);
    updateSummary();
}
