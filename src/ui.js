const numberFormat = new Intl.NumberFormat("ru-RU", { maximumFractionDigits: 2 });

export function formatNumber(value) {
    return numberFormat.format(value);
}

export function makeElement(tag, className = "", text = "") {
    const element = document.createElement(tag);
    if (className) {
        element.className = className;
    }
    element.textContent = text;
    return element;
}

export class Machine {
    constructor(data) {
        this.id = data.id;
        this.type = data.type;
        this.brand = data.brand;
        this.shiftPrice = data.shiftPrice;
        this.year = data.year;
        this.available = data.available;
        this.dimensions = data.dimensions;
        this.capacity = data.capacity;
        this.image = data.image;
        this.illustrativeImage = data.illustrativeImage;
        this.description = data.description;
        this.specs = data.specs;
    }

    get name() {
        return `${this.type} ${this.brand}`;
    }

    render({ heading = "h3", isDetail = false } = {}) {
        const card = makeElement("article", "machine-card");
        card.dataset.id = this.id;

        const title = makeElement(heading, "machine-card__title", this.name);
        const media = makeElement("figure", "machine-card__media");
        const image = makeElement("img", "machine-card__image");
        image.setAttribute("src", this.image);
        image.setAttribute("alt", this.illustrativeImage ? "" : this.name);
        image.setAttribute("width", "560");
        image.setAttribute("height", "320");
        image.setAttribute("loading", "lazy");
        media.append(image);
        if (this.illustrativeImage) {
            media.append(makeElement("figcaption", "machine-card__caption", "Иллюстрация типа техники"));
        }

        const description = makeElement("p", "machine-card__description", this.description);
        const specs = makeElement("div", "machine-card__specs");
        const specHeading = isDetail ? "h3" : "h4";
        const dimensions = makeElement("div");
        const size = this.dimensions.map(formatNumber).join(" × ");
        if (isDetail) {
            media.append(makeElement("div", "machine-card__dimensions-badge", "Габариты: " + size + " мм"));
        }
        dimensions.append(
            makeElement(specHeading, "machine-card__spec-title", "Габариты"),
            makeElement("p", "", "Д × Ш × В"),
            makeElement("p", "", `${size} мм`)
        );

        const properties = makeElement("div");
        const list = makeElement("ul");
        const items = [`Год выпуска: ${this.year}`, ...this.specs];
        if (this.capacity !== null) {
            items.unshift(`Грузоподъёмность: ${formatNumber(this.capacity)} т`);
        }
        list.append(...items.map((item) => makeElement("li", "", item)));
        properties.append(makeElement(specHeading, "machine-card__spec-title", "Характеристики"), list);
        specs.append(dimensions, properties);

        const availability = makeElement(
            "p", "machine-card__description", this.available ? "Доступна для аренды" : "Временно недоступна"
        );
        const price = makeElement("p", "machine-card__price", `Стоимость смены: ${formatNumber(this.shiftPrice)} руб.`);
        card.append(title, media, description, specs, availability, price);

        if (!isDetail) {
            const actions = makeElement("div", "machine-card__actions");
            const detail = makeElement("a", "button button_primary machine-card__button", "Подробнее о модели");
            detail.setAttribute("href", `detail.html?id=${this.id}`);
            detail.setAttribute("aria-label", `Подробнее о модели: ${this.name}`);
            const select = makeElement("button", "button button_secondary machine-card__button");
            select.type = "button";
            select.dataset.action = "select-shift";
            actions.append(detail, select);
            card.append(actions);
        }

        return card;
    }
}

export function printMachineAnalytics(data) {
    const excavators = data.filter((machine) => machine.type === "Экскаватор");
    const totalShiftPrice = excavators.reduce((total, machine) => total + machine.shiftPrice, 0);
    const averagePrice = excavators.length ? totalShiftPrice / excavators.length : null;

    const maxCapacityMachine = data.reduce((best, machine) => {
        if (machine.capacity !== null && (!best || machine.capacity > best.capacity)) {
            return machine;
        }
        return best;
    }, null);

    console.info(`Экскаваторов в каталоге: ${excavators.length}`);
    console.info(
        "Средняя цена смены экскаваторов:",
        averagePrice === null ? "нет данных" : `${formatNumber(averagePrice)} руб.`
    );
    console.info(
        "Техника с максимальной грузоподъёмностью:",
        maxCapacityMachine ? `${maxCapacityMachine.type} ${maxCapacityMachine.brand} — ${formatNumber(maxCapacityMachine.capacity)} т` : "нет данных"
    );
}


export function showStatus(element, message, state = "") {
    element.textContent = message;
    element.dataset.state = state;
    element.hidden = message === "";
}

export function showRequestError(element, error) {
    console.error(error);
    showStatus(element, error.message, "error");
}

export function renderMachineDetail(container, data) {
    const machine = new Machine(data);
    const content = container.querySelector(".detail-view__content");
    content.append(machine.render({ heading: "h2", isDetail: true }));

    if (data.details) {
        const details = makeElement("section", "detail-view__block");
        const scheme = makeElement("figure", "machine-card__media");
        const image = makeElement("img", "machine-card__image");
        image.src = data.details.scheme;
        image.alt = `Рабочая зона модели ${machine.brand}`;
        scheme.append(image, makeElement("figcaption", "machine-card__caption", data.details.schemeCaption));

        const specs = makeElement("dl");
        for (const [name, value] of data.details.specs) {
            specs.append(makeElement("dt", "", name), makeElement("dd", "", value));
        }
        details.append(
            makeElement("h3", "detail-view__subtitle", "Рабочая зона и дополнительные характеристики"),
            scheme,
            ...data.details.description.map((text) => makeElement("p", "detail-view__text", text)),
            specs
        );
        content.append(details);
    }

    const units = container.querySelector("#calc-units");
    const shifts = container.querySelector("#calc-shifts");
    const total = container.querySelector(".rental-calculator__total-value");

    function updateTotal() {
        const amount = units.valueAsNumber * shifts.valueAsNumber * machine.shiftPrice * 1.2;
        total.textContent = units.validity.valid && shifts.validity.valid && Number.isFinite(amount)
            ? `${formatNumber(amount)} руб.`
            : "Укажите количество техники и смен";
    }

    units.addEventListener("input", updateTotal);
    shifts.addEventListener("input", updateTotal);
    updateTotal();
    document.title = `${machine.name} — «СпецТехАренда»`;
    container.hidden = false;
}
