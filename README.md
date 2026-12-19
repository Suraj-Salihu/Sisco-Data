# Sisco Data

A React and Vite frontend for a Nigerian VTU dashboard, backed by a small Node.js API.

## Run locally

Requires Node.js 20.19 or newer.

```sh
npm install
npm run dev
```

Vite serves the frontend and proxies API requests to the local Node.js service. To run the production build:

```sh
npm run build
npm start
```

The API validates data, airtime, electricity and cable requests and keeps demo transactions in memory. It does not connect to a VTU provider, debit a wallet, or make payments. Demo transactions are cleared when the server restarts.