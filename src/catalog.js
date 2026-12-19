export const NETWORKS = ["MTN", "Airtel", "Glo", "9mobile"];

export const DATA_PLANS = [
  { id: "data-1gb-1d", label: "1 GB · 1 day", price: 500 },
  { id: "data-2gb-7d", label: "2 GB · 7 days", price: 1000 },
  { id: "data-3gb-30d", label: "3 GB · 30 days", price: 1500 },
  { id: "data-6gb-30d", label: "6 GB · 30 days", price: 2500 },
  { id: "data-12gb-30d", label: "12 GB · 30 days", price: 5000 }
];

export const ELECTRICITY_PROVIDERS = [
  "IKEDC (Ikeja Electric)",
  "EKEDC (Eko Electric)",
  "Abuja Electricity (AEDC)",
  "Kano Electricity (KEDCO)",
  "PHED (Port Harcourt Electric)"
];

export const CABLE_PACKAGES = [
  { id: "gotv-jinja", provider: "GOtv", label: "GOtv Jinja", price: 2200 },
  { id: "gotv-jolli", provider: "GOtv", label: "GOtv Jolli", price: 3300 },
  { id: "dstv-compact", provider: "DStv", label: "DStv Compact", price: 6500 },
  { id: "dstv-compact-plus", provider: "DStv", label: "DStv Compact Plus", price: 10500 },
  { id: "startimes-smart", provider: "StarTimes", label: "StarTimes Smart", price: 2500 }
];

export const SERVICES = {
  data: { title: "Buy data", subtitle: "Choose a network and bundle to get connected.", icon: "▤" },
  airtime: { title: "Buy airtime", subtitle: "Top up any Nigerian network in seconds.", icon: "◉" },
  electricity: { title: "Pay electricity bill", subtitle: "Make a secure payment to your electricity provider.", icon: "ϟ" },
  cable: { title: "Cable TV subscription", subtitle: "Renew your TV subscription without the queue.", icon: "▣" }
};
