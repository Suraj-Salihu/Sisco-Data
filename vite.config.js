import { createServer } from "node:http";
import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";
import { createApiHandler } from "./src/server/api.js";

const apiPort = Number(process.env.API_PORT || 3001);

function localApiPlugin() {
  let apiServer;

  return {
    name: "sisco-local-api",
    configureServer(server) {
      apiServer = createServer(createApiHandler());
      apiServer.listen(apiPort, "127.0.0.1");
      server.httpServer?.once("close", () => apiServer.close());
    }
  };
}

export default defineConfig({
  plugins: [react(), localApiPlugin()],
  server: {
    proxy: {
      "/api": `http://127.0.0.1:${apiPort}`
    }
  }
});
