import { formatNumber } from "./format.js";

const estimateKey = "specteh.estimate";

export function loadEstimate(machines) {
    try {
        const entries = JSON.parse(localStorage.getItem(estimateKey));
        if (!Array.isArray(entries)) {
            return [];
        }
        return entries
            .filter((item) =>
                item && machines.some((machine) => machine.id === String(item.machineId) && machine.available) &&
                Number.isSafeInteger(item.shifts) && item.shifts > 0
            )
            .map((item) => ({ machineId: String(item.machineId), shifts: item.shifts }));
    } catch {
        return [];
    }
}

export function saveEstimate(entries) {
    localStorage.setItem(estimateKey, JSON.stringify(entries));
}

export function calculateEstimate(estimate, machines) {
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

export function formatRubles(value) {
    return `${formatNumber(value)} руб.`;
}
