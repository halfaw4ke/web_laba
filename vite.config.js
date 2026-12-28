import { defineConfig } from "vite";
import vue from "@vitejs/plugin-vue";
import { fileURLToPath } from "node:url";

const pages = ["index", "catalog", "detail", "collection", "checkout"];

export default defineConfig({
    plugins: [vue()],
    build: {
        rolldownOptions: {
            input: pages.map((page) => fileURLToPath(new URL(`./${page}.html`, import.meta.url)))
        }
    }
});
