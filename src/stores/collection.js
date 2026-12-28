import { defineStore } from "pinia";
import { useCatalogStore } from "./catalog.js";
import { loadEstimate, saveEstimate } from "../estimate.js";
import { createOrder } from "../api.js";

export const useEstimateStore = defineStore("estimate", {
    state: () => ({
        entries: [],
        storageError: false
    }),
    getters: {
        count: state => state.entries.length,
        lines(state) {
            const catalog = useCatalogStore();
            return state.entries.map(({ machineId, units, shifts }) => {
                const machine = catalog.getById(machineId);
                const name = machine.type + " " + machine.brand;
                const shiftPrice = machine.shiftPrice;
                const amount = shiftPrice * units * shifts;
                return { machineId, name, shiftPrice, units, shifts, amount };
            });
        },
        subtotal() {
            return this.lines.reduce((sum, line) => sum + line.amount, 0);
        },
        vat() {
            return this.subtotal * 0.2;
        },
        total() {
            return this.subtotal + this.vat;
        }
    },
    actions: {
        restore() {
            this.entries = loadEstimate(useCatalogStore().machines);
            this.$subscribe((mutation, state) => {
                try {
                    saveEstimate(state.entries);
                    this.storageError = false;
                } catch {
                    this.storageError = true;
                }
            });
        },
        addMachine(machineId, units = 1, shifts = 1) {
            const machine = useCatalogStore().getById(machineId);
            if (!machine?.available) return;
            if (this.entries.some(item => item.machineId === machineId)) return;
            this.entries.push({ machineId, units, shifts });
        },
        setShifts(id, shifts) {
            const item = this.entries.find(item => item.machineId === id);
            if (item && Number.isInteger(shifts) && shifts > 0) {
                item.shifts = shifts;
            }
        },
        removeMachine(id) {
            this.entries = this.entries.filter(item => item.machineId !== id);
        },
        clear() {
            this.entries = [];
        },
        async submitOrder(requisites) {
            const order = await createOrder({
                createdAt: new Date().toISOString(),
                requisites,
                lines: this.lines,
                subtotal: this.subtotal,
                vat: this.vat,
                total: this.total
            });
            this.clear();
            return order.id;
        }
    }
});

export const useCollectionStore = useEstimateStore;
