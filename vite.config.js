import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { createApiHandler } from "./src/server/api.js";

function localApiPlugin() {
  const apiHandler = createApiHandler();

  return {
    name: "sisco-local-api",
    configureServer(server) {
      server.middlewares.use((request, response, next) => {
        if (request.url?.startsWith("/api/")) {
          void apiHandler(request, response);
          return;
        }
        next();
      });
    }
  };
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
  server: {
    allowedHosts: [".adcproxy.io"]
  }
});
