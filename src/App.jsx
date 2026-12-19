import { useEffect, useRef, useState } from "react";
import {
  CABLE_PACKAGES,
  DATA_PLANS,
  ELECTRICITY_PROVIDERS,
  NETWORKS,
  SERVICES
} from "./catalog.js";

const initialTransactions = [
  { id: "seed-1", service: "airtime", description: "Airtime purchase", details: "MTN · 0803 456 7890", amount: 1000, date: "Today, 10:42 AM", status: "Successful" },
  { id: "seed-2", service: "data", description: "Data purchase", details: "Glo · 0705 123 4567", amount: 2500, date: "Yesterday, 4:18 PM", status: "Successful" },
  { id: "seed-3", service: "wallet", description: "Wallet funding", details: "Bank transfer · Access Bank", amount: -10000, date: "Dec 16, 9:05 AM", status: "Successful" },
  { id: "seed-4", service: "electricity", description: "Electricity bill", details: "IKEDC · Prepaid", amount: 5000, date: "Dec 14, 7:31 PM", status: "Successful" }
];

const serviceCards = [
  { id: "data", title: "Buy data", description: "Instant data bundles", icon: "▤", iconClass: "data-service-icon" },
  { id: "airtime", title: "Buy airtime", description: "Top up any network", icon: "◉", iconClass: "airtime-service-icon" },
  { id: "electricity", title: "Electricity", description: "Pay your power bills", icon: "ϟ", iconClass: "electricity-service-icon" },
  { id: "cable", title: "Cable TV", description: "Renew your subscription", icon: "▣", iconClass: "cable-service-icon" }
];

const navigation = [
  { page: "Overview", icon: "⌂" },
  { page: "Buy data", icon: "▤", iconClass: "nav-data" },
  { page: "Buy airtime", icon: "◉", iconClass: "nav-airtime" },
  { page: "Pay bills", icon: "▦", iconClass: "nav-bills" },
  { page: "Transactions", icon: "↔", iconClass: "nav-transactions" }
];

const networkBrand = {
  MTN: ["MTN", "mtn-logo"],
  Airtel: ["airtel", "airtel-logo"],
  Glo: ["glo", "glo-logo"],
  "9mobile": ["9mobile", "nine-logo"]
};

function money(amount) {
  return `₦${Number(amount).toLocaleString("en-NG")}`;
}

function currentDateLabel() {
  return new Intl.DateTimeFormat("en-NG", {
    weekday: "long",
    day: "numeric",
    month: "long",
    year: "numeric"
  }).format(new Date()).toUpperCase();
}

function transactionDetails(transaction) {
  if (transaction.details) return transaction.details;
  if (transaction.service === "data" || transaction.service === "airtime") {
    return `${transaction.network} · ${transaction.phone}`;
  }
  if (transaction.service === "electricity") return `${transaction.provider} · Meter ${transaction.meterNumber}`;
  if (transaction.service === "cable") return `${transaction.cableProvider} · ${transaction.smartcard}`;
  return "Sisco Data";
}

function transactionIconClass(service) {
  if (service === "airtime") return "airtime-table";
  if (service === "data") return "data-table";
  if (service === "electricity") return "electricity-table";
  if (service === "wallet") return "wallet-table";
  return "data-table";
}

function transactionIcon(service) {
  if (service === "airtime") return "◉";
  if (service === "electricity") return "ϟ";
  if (service === "wallet") return "↓";
  return "▤";
}

function TransactionRow({ transaction }) {
  const isCredit = transaction.service === "wallet";
  const date = transaction.createdAt
    ? new Date(transaction.createdAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })
    : transaction.date;
  return (
    <div className="transaction-row">
      <span className="transaction-description">
        <i className={`table-icon ${transactionIconClass(transaction.service)}`}>{transactionIcon(transaction.service)}</i>
        <span><strong>{transaction.description}</strong><small>{transactionDetails(transaction)}</small></span>
      </span>
      <span className="transaction-date">{date}</span>
      <strong className={`transaction-amount ${isCredit ? "amount-credit" : ""}`}>
        {isCredit ? "+" : "−"}{money(transaction.amount)}
      </strong>
      <span className={`status-pill ${transaction.status === "demo" ? "demo-status" : ""}`}>
        {transaction.status === "demo" ? "Demo" : transaction.status}
      </span>
    </div>
  );
}

function PurchaseModal({ service, selectedNetwork, onClose, onComplete }) {
  const [network, setNetwork] = useState(selectedNetwork || "");
  const [planId, setPlanId] = useState("");
  const [amount, setAmount] = useState("");
  const [provider, setProvider] = useState("");
  const [meterNumber, setMeterNumber] = useState("");
  const [cableProvider, setCableProvider] = useState("");
  const [smartcard, setSmartcard] = useState("");
  const [packageId, setPackageId] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const firstControl = useRef(null);
  const onCloseRef = useRef(onClose);
  onCloseRef.current = onClose;
  const details = SERVICES[service];
  const selectedDataPlan = DATA_PLANS.find((plan) => plan.id === planId);
  const selectedCablePackage = CABLE_PACKAGES.find((plan) => plan.id === packageId);
  const isPhoneService = service === "data" || service === "airtime";
  const total = service === "data"
    ? selectedDataPlan?.price
    : service === "cable"
      ? selectedCablePackage?.price
      : Number(amount) || 0;

  useEffect(() => {
    firstControl.current?.focus();
    const handleKeyDown = (event) => {
      if (event.key === "Escape") onCloseRef.current();
    };
    document.addEventListener("keydown", handleKeyDown);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", handleKeyDown);
      document.body.style.overflow = "";
    };
  }, []);

  async function submitPurchase(event) {
    event.preventDefault();
    setError("");
    setSubmitting(true);
    const formData = new FormData(event.currentTarget);
    const payload = {
      service,
      network,
      phone: String(formData.get("phone") || "").replace(/\s/g, ""),
      planId,
      amount: Number(amount),
      provider,
      meterNumber,
      cableProvider,
      smartcard,
      packageId
    };

    try {
      const response = await fetch("/api/purchases", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify(payload)
      });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "Unable to submit your request.");
      onComplete(result.transaction, result.message);
    } catch (requestError) {
      setError(requestError.message || "The server could not process this request.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="modal-backdrop open" onClick={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section className="purchase-modal" role="dialog" aria-modal="true" aria-labelledby="modalTitle">
        <button className="modal-close" onClick={onClose} aria-label="Close dialog">×</button>
        <div className={`modal-icon ${service}-service-icon`}>{details.icon}</div>
        <div className="modal-eyebrow">SISCO DATA · QUICK SERVICE</div>
        <h2 id="modalTitle">{details.title}</h2>
        <p className="modal-subtitle">{details.subtitle}</p>
        <form onSubmit={submitPurchase}>
          {isPhoneService && (
            <div className="network-field">
              <label htmlFor="networkSelect">Network</label>
              <select id="networkSelect" ref={firstControl} value={network} onChange={(event) => setNetwork(event.target.value)} required>
                <option value="">Select a network</option>
                {NETWORKS.map((item) => <option key={item}>{item}</option>)}
              </select>
            </div>
          )}
          {isPhoneService && (
            <div>
              <label htmlFor="phoneInput">Phone number</label>
              <div className="input-with-prefix">
                <span>🇳🇬 +234</span>
                <input id="phoneInput" name="phone" type="tel" inputMode="numeric" placeholder="801 234 5678" maxLength="13" autoComplete="tel-national" required />
              </div>
            </div>
          )}
          {service === "data" && (
            <div>
              <label htmlFor="bundleSelect">Data plan</label>
              <select id="bundleSelect" value={planId} onChange={(event) => setPlanId(event.target.value)} required>
                <option value="">Choose a data plan</option>
                {DATA_PLANS.map((plan) => <option value={plan.id} key={plan.id}>{plan.label} — {money(plan.price)}</option>)}
              </select>
            </div>
          )}
          {service === "airtime" && (
            <AmountField value={amount} onChange={setAmount} min="50" max="50000" step="50" />
          )}
          {service === "electricity" && (
            <>
              <div>
                <label htmlFor="providerSelect">Service provider</label>
                <select id="providerSelect" ref={firstControl} value={provider} onChange={(event) => setProvider(event.target.value)} required>
                  <option value="">Select a provider</option>
                  {ELECTRICITY_PROVIDERS.map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="meterInput">Meter number</label>
                <input id="meterInput" value={meterNumber} onChange={(event) => setMeterNumber(event.target.value)} inputMode="numeric" placeholder="Enter your meter number" required />
              </div>
              <AmountField value={amount} onChange={setAmount} min="1000" max="500000" step="100" />
            </>
          )}
          {service === "cable" && (
            <>
              <div>
                <label htmlFor="cableSelect">Cable provider</label>
                <select id="cableSelect" ref={firstControl} value={cableProvider} onChange={(event) => { setCableProvider(event.target.value); setPackageId(""); }} required>
                  <option value="">Select a provider</option>
                  {["DStv", "GOtv", "StarTimes"].map((item) => <option key={item}>{item}</option>)}
                </select>
              </div>
              <div>
                <label htmlFor="smartcardInput">Smartcard / IUC number</label>
                <input id="smartcardInput" value={smartcard} onChange={(event) => setSmartcard(event.target.value)} inputMode="numeric" placeholder="Enter your number" required />
              </div>
              <div>
                <label htmlFor="packageSelect">Subscription package</label>
                <select id="packageSelect" value={packageId} onChange={(event) => setPackageId(event.target.value)} required>
                  <option value="">Select a package</option>
                  {CABLE_PACKAGES.filter((plan) => plan.provider === cableProvider).map((plan) => (
                    <option value={plan.id} key={plan.id}>{plan.label} — {money(plan.price)}</option>
                  ))}
                </select>
              </div>
            </>
          )}
          <div className="payment-summary">
            <span>Paying with</span>
            <strong>Wallet balance <b>{total ? money(total) : "Select an amount"}</b></strong>
          </div>
          {error && <p className="form-error" role="alert">{error}</p>}
          <button className="button button-primary modal-submit" type="submit" disabled={submitting}>
            {submitting ? "Processing…" : <>Continue <span>→</span></>}
          </button>
        </form>
        <p className="modal-footnote"><span>◈</span> Demo only · No payment is made</p>
      </section>
    </div>
  );
}

function AmountField({ value, onChange, min, max, step }) {
  return (
    <div>
      <label htmlFor="amountInput">Amount</label>
      <div className="input-with-prefix">
        <span>₦</span>
        <input id="amountInput" type="number" min={min} max={max} step={step} value={value} onChange={(event) => onChange(event.target.value)} placeholder="Enter amount" required />
      </div>
    </div>
  );
}

function App() {
  const [activePage, setActivePage] = useState("Overview");
  const [purchase, setPurchase] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [balanceVisible, setBalanceVisible] = useState(true);
  const [toast, setToast] = useState("");
  const [transactions, setTransactions] = useState(initialTransactions);
  const toastTimer = useRef(null);

  function showToast(message) {
    setToast(message);
    window.clearTimeout(toastTimer.current);
    toastTimer.current = window.setTimeout(() => setToast(""), 3200);
  }

  useEffect(() => {
    fetch("/api/transactions")
      .then(async (response) => {
        if (!response.ok) throw new Error("Unable to load transactions.");
        return response.json();
      })
      .then(({ transactions: savedTransactions }) => {
        if (savedTransactions.length) {
          setTransactions((current) => {
            const savedIds = new Set(savedTransactions.map(({ id }) => id));
            return [...savedTransactions, ...current.filter(({ id }) => !savedIds.has(id))];
          });
        }
      })
      .catch(() => showToast("Transaction history is temporarily unavailable."));
    return () => window.clearTimeout(toastTimer.current);
  }, []);

  function openPurchase(service, network = "") {
    setPurchase({ service, network });
  }

  function navigate(page) {
    setActivePage(page);
    setSidebarOpen(false);
    if (page === "Buy data") openPurchase("data");
    else if (page === "Buy airtime") openPurchase("airtime");
    else if (page === "Pay bills") openPurchase("electricity");
    else if (page === "Transactions") {
      document.querySelector(".transactions-panel")?.scrollIntoView({ behavior: "smooth", block: "center" });
    } else if (page === "Referrals") {
      showToast("Invite friends and earn ₦500 when they join.");
    } else if (page === "Help center") {
      showToast("Support is available at help@siscodata.com.");
    }
  }

  function completePurchase(transaction, message) {
    setTransactions((current) => [transaction, ...current]);
    setPurchase(null);
    showToast(message);
  }

  async function shareReferral() {
    const inviteLink = `${window.location.origin}/?ref=SISCO500`;
    try {
      await navigator.clipboard.writeText(inviteLink);
      showToast("Referral link copied to clipboard.");
    } catch {
      showToast(`Copy unavailable. Share this link: ${inviteLink}`);
    }
  }

  return (
    <div className="app-shell">
      <aside className={`sidebar ${sidebarOpen ? "open" : ""}`}>
        <a className="brand" href="#" aria-label="Sisco Data home" onClick={(event) => { event.preventDefault(); navigate("Overview"); }}>
          <span className="brand-mark"><span /><span /><span /><span /></span>
          <span>Sisco<span className="brand-light">Data</span></span>
        </a>
        <div className="sidebar-label">MENU</div>
        <nav className="main-nav" aria-label="Main navigation">
          {navigation.map((item) => (
            <button key={item.page} className={`nav-link ${activePage === item.page ? "active" : ""}`} onClick={() => navigate(item.page)}>
              <span className={`nav-icon ${item.iconClass || ""}`}>{item.icon}</span>{item.page}
            </button>
          ))}
        </nav>
        <div className="sidebar-label tools-label">TOOLS</div>
        <nav className="main-nav" aria-label="Account tools">
          <button className={`nav-link ${activePage === "Referrals" ? "active" : ""}`} onClick={() => navigate("Referrals")}>
            <span className="nav-icon">♧</span>Refer &amp; earn <span className="nav-badge">₦500</span>
          </button>
          <button className={`nav-link ${activePage === "Help center" ? "active" : ""}`} onClick={() => navigate("Help center")}>
            <span className="nav-icon">◌</span>Help center
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div className="support-card">
            <div className="support-icon">✦</div>
            <strong>Need a hand?</strong>
            <p>Our support team is always happy to help.</p>
            <button className="support-link" onClick={() => navigate("Help center")}>Get support <span>↗</span></button>
          </div>
          <button className="profile-button" onClick={() => showToast("Profile settings are coming soon.")}>
            <span className="avatar">SO</span>
            <span className="profile-meta"><strong>Sisco User</strong><small>Personal account</small></span>
            <span className="profile-menu">···</span>
          </button>
        </div>
      </aside>

      <main className="main-content">
        <header className="topbar">
          <button className="mobile-menu" onClick={() => setSidebarOpen((open) => !open)} aria-label="Toggle menu">☰</button>
          <div className="breadcrumbs"><span>Pages</span><span className="crumb-slash">/</span><strong>{activePage}</strong></div>
          <div className="topbar-right">
            <div className="secure-pill"><span /> Secure &amp; encrypted</div>
            <button className="icon-button notification-button" onClick={() => showToast("You're all caught up on notifications.")} aria-label="Notifications">♧<i /></button>
            <span className="topbar-divider" />
            <button className="topbar-user" onClick={() => showToast("Profile settings are coming soon.")}>
              <span className="avatar small-avatar">SO</span><span>Sisco User</span><span className="chevron">⌄</span>
            </button>
          </div>
        </header>

        <div className="page-content">
          <section className="welcome-row">
            <div>
              <div className="eyebrow"><span className="eyebrow-dot" />{currentDateLabel()}</div>
              <h1>Good afternoon, Sisco <span className="wave">✦</span></h1>
              <p className="welcome-copy">Here’s what’s happening with your account today.</p>
            </div>
            <button className="button button-outline" onClick={() => showToast("Wallet funding options are coming soon.")}><span className="plus">＋</span> Add money</button>
          </section>

          <section className="overview-grid" aria-label="Account overview">
            <article className="balance-card">
              <div className="balance-card-top">
                <span className="balance-label">Total wallet balance <span className="info-dot" title="Available balance in your wallet">i</span></span>
                <button className="balance-menu" aria-label="More balance options">···</button>
              </div>
              <div className="balance-amount">
                <span>{balanceVisible ? "₦24,850" : "₦••,•••"}</span><span className="balance-kobo">{balanceVisible ? ".00" : ""}</span>
                <button className="visibility-button" onClick={() => setBalanceVisible((visible) => !visible)} aria-label={balanceVisible ? "Hide balance" : "Show balance"}>◉</button>
              </div>
              <div className="balance-footer"><span className="balance-status"><span /> Wallet active</span><button onClick={() => showToast("Wallet funding options are coming soon.")}>Fund wallet <span>↗</span></button></div>
              <div className="balance-watermark">₦</div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span className="metric-icon spend-icon">↗</span><span className="metric-change">↗ 12.8%</span></div>
              <p className="metric-label">Total spent this month</p>
              <div className="metric-value">₦18,400<span>.00</span></div>
              <div className="metric-caption"><span className="mini-bars">{Array.from({ length: 12 }, (_, index) => <i key={index} />)}</span> vs last month</div>
            </article>
            <article className="metric-card">
              <div className="metric-top"><span className="metric-icon transaction-icon">↔</span><span className="metric-subtle">This month</span></div>
              <p className="metric-label">Transactions</p>
              <div className="metric-value">32<span className="metric-word"> transactions</span></div>
              <div className="metric-caption"><span className="success-dot" /> All transactions successful</div>
            </article>
          </section>

          <section className="promo-banner">
            <div className="promo-copy">
              <span className="promo-tag"><span>✦</span> SISCO SPECIAL</span>
              <h2>More data.<br /><span>Less spending.</span></h2>
              <p>Get up to 20% off selected data bundles.<br />Your next top-up just got better.</p>
              <button onClick={() => openPurchase("data")}>Explore data plans <span>→</span></button>
            </div>
            <div className="promo-art" aria-hidden="true">
              <div className="art-orbit orbit-one" /><div className="art-orbit orbit-two" />
              <div className="art-glow" /><div className="art-phone"><div className="phone-speaker" /><div className="phone-screen">
                <div className="screen-signal">◔</div><div className="screen-data">1.5<span>GB</span></div><div className="screen-caption">DATA BUNDLE</div>
                <div className="screen-line" /><div className="screen-price">₦750</div><div className="screen-buy">Buy now <span>→</span></div>
              </div></div>
              <div className="floating-chip chip-percent"><strong>20%</strong><small>OFF</small></div>
              <div className="floating-chip chip-lightning">ϟ</div>
              <div className="promo-spark spark-one">✦</div><div className="promo-spark spark-two">✧</div>
            </div>
            <div className="promo-dots"><i className="selected" /><i /><i /></div>
          </section>

          <section className="section-block">
            <div className="section-heading">
              <div><h2>What would you like to do?</h2><p>All your everyday essentials, just a tap away.</p></div>
              <button className="text-button" onClick={() => showToast("Choose a service below to get started.")}>View all services <span>→</span></button>
            </div>
            <div className="service-grid">
              {serviceCards.map((service) => (
                <button className="service-card" key={service.id} onClick={() => openPurchase(service.id)}>
                  <span className={`service-icon ${service.iconClass}`}><span>{service.icon}</span></span>
                  <span className="service-title">{service.title}</span><span className="service-desc">{service.description}</span>
                  <span className="service-arrow">↗</span>
                </button>
              ))}
            </div>
          </section>

          <section className="lower-grid">
            <article className="transactions-panel">
              <div className="section-heading transaction-heading">
                <div><h2>Recent transactions</h2><p>A little history of your activity.</p></div>
                <button className="text-button" onClick={() => showToast("You're viewing your recent transactions.")}>See all <span>→</span></button>
              </div>
              <div className="transaction-table">
                <div className="table-head"><span>DESCRIPTION</span><span>DATE</span><span>AMOUNT</span><span>STATUS</span></div>
                {transactions.map((transaction) => <TransactionRow key={transaction.id} transaction={transaction} />)}
              </div>
            </article>
            <aside className="right-column">
              <article className="network-panel">
                <div className="section-heading compact-heading"><div><h2>Popular networks</h2><p>Quick access to your favourites.</p></div><button className="dots-button" aria-label="Network options">···</button></div>
                <div className="network-list">
                  {NETWORKS.map((network) => {
                    const [label, logoClass] = networkBrand[network];
                    return (
                      <button className="network-item" key={network} onClick={() => openPurchase("data", network)}>
                        <span className={`network-logo ${logoClass}`}>{label}</span>
                        <span><strong>{network === "Glo" ? "Globacom" : `${network} Nigeria`}</strong><small>Data &amp; airtime</small></span>
                        <span className="network-arrow">›</span>
                      </button>
                    );
                  })}
                </div>
              </article>
              <article className="referral-panel">
                <div className="referral-icon">♧</div>
                <div><strong>Invite friends, earn ₦500</strong><p>Share Sisco Data with a friend and you both get rewarded.</p><button onClick={shareReferral}>Invite a friend <span>→</span></button></div>
                <span className="referral-decoration">₦</span>
              </article>
            </aside>
          </section>
          <footer className="page-footer">
            <span>© 2026 Sisco Data. Made for you, in Nigeria <span className="nigeria-flag">●</span></span>
            <span><a href="#" onClick={(event) => { event.preventDefault(); navigate("Help center"); }}>Help</a><a href="#">Privacy</a><a href="#">Terms</a></span>
          </footer>
        </div>
      </main>
      {purchase && (
        <PurchaseModal
          key={`${purchase.service}-${purchase.network}`}
          service={purchase.service}
          selectedNetwork={purchase.network}
          onClose={() => setPurchase(null)}
          onComplete={completePurchase}
        />
      )}
      {toast && <div className="toast show" role="status" aria-live="polite"><span className="toast-check">✓</span><span>{toast}</span></div>}
    </div>
  );
}

export default App;
