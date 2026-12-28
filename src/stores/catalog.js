import { defineStore } from "pinia";

export const useCatalogStore = defineStore("catalog", {
    state: () => ({
        machines: [],
        isLoading: false,
        error: ""
    }),
    getters: {
        getById: state => id => state.machines.find(item => item.id === id)
    },
    actions: {
        async loadMachines() {
            this.isLoading = true;
            this.error = "";
            try {
                const data = await import("../data/machines.json");
                this.machines = data.default;
            } catch {
                this.error = "Не удалось загрузить каталог.";
            } finally {
                this.isLoading = false;
            }
        }
    }
});
