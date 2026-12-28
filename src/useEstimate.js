import { onMounted, onUnmounted, ref } from "vue";
import { loadEstimate, saveEstimate } from "./estimate.js";

export function useEstimate(machines) {
    const entries = ref(loadEstimate(machines));

    function refresh() {
        entries.value = loadEstimate(machines);
    }

    function update(next) {
        saveEstimate(next);
        entries.value = next;
    }

    onMounted(() => {
        window.addEventListener("pageshow", refresh);
        window.addEventListener("storage", refresh);
    });

    onUnmounted(() => {
        window.removeEventListener("pageshow", refresh);
        window.removeEventListener("storage", refresh);
    });

    return { entries, update };
}
