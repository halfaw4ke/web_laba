import { defineConfig } from "vite";
import { fileURLToPath } from "node:url";

const pages = ["index", "catalog", "detail", "collection", "checkout"];

export default defineConfig({
    build: {
        rolldownOptions: {
            input: pages.map((page) => fileURLToPath(new URL(`./${page}.html`, import.meta.url)))
        }
    }
});
