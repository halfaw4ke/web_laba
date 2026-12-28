const apiUrl = "http://127.0.0.1:3000";

async function request(path, options) {
    let response;
    try {
        response = await fetch(`${apiUrl}${path}`, options);
    } catch (error) {
        throw new Error("Нет связи с сервером. Проверьте, запущен ли json-server на порту 3000.", { cause: error });
    }

    if (!response.ok) {
        throw new Error(`Сервер вернул ошибку HTTP ${response.status}.`);
    }

    return await response.json();
}

export function getMachines() {
    return request("/machines");
}

export function getMachine(id) {
    return request(`/machines/${encodeURIComponent(id)}`);
}

export function getOrders() {
    return request("/orders");
}

export function createOrder(order) {
    return request("/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(order)
    });
}
