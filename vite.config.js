import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
// base: "./" keeps asset paths relative so the built app hosts cleanly on
// any static host (Netlify, Vercel, GitHub Pages subpath, etc.).
export default defineConfig({
    plugins: [react()],
    base: "./",
});
