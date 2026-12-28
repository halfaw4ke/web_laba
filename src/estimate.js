import { formatNumber } from "./format.js";

const estimateKey = "specteh.lab9.estimate";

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
            .map((item) => ({
                machineId: String(item.machineId),
                shifts: item.shifts,
                units: Number.isInteger(item.units) && item.units > 0 ? item.units : 1
            }));
    } catch {
        return [];
    }
}

export function saveEstimate(entries) {
    localStorage.setItem(estimateKey, JSON.stringify(entries));
}

export function formatRubles(value) {
    return `${formatNumber(value)} руб.`;
}
