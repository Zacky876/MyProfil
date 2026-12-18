const storageKey = "trading-journal-data";
const rupiahLocale = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const today = new Date();
const currentMonth = today.toISOString().slice(0, 7);
let trades = JSON.parse(localStorage.getItem(storageKey) || "[]");

const elements = {
  monthFilter: document.getElementById("monthFilter"),
  dashboardView: document.getElementById("dashboardView"),
  journalView: document.getElementById("journalView"),
  totalTrades: document.getElementById("totalTrades"),
  sessionSummary: document.getElementById("sessionSummary"),
  winRate: document.getElementById("winRate"),
  winLossSummary: document.getElementById("winLossSummary"),
  totalPnl: document.getElementById("totalPnl"),
  avgPnl: document.getElementById("avgPnl"),
  lastBalance: document.getElementById("lastBalance"),
  pipsSummary: document.getElementById("pipsSummary"),
  pnlChart: document.getElementById("pnlChart"),
  chartMonthLabel: document.getElementById("chartMonthLabel"),
  pairSummaryBody: document.getElementById("pairSummaryBody"),
  tradeTableBody: document.getElementById("tradeTableBody"),
  tradeCountLabel: document.getElementById("tradeCountLabel"),
  form: document.getElementById("tradeForm"),
  formTitle: document.getElementById("formTitle"),
  cancelEditButton: document.getElementById("cancelEditButton")
};

elements.monthFilter.value = currentMonth;

function saveTrades() {
  localStorage.setItem(storageKey, JSON.stringify(trades));
}

function money(value) {
  return rupiahLocale.format(Number(value) || 0);
}

function escapeHtml(value) {
  return String(value ?? "").replace(/[&<>"']/g, (char) => ({
    "&": "&amp;",
    "<": "&lt;",
    ">": "&gt;",
    '"': "&quot;",
    "'": "&#039;"
  })[char]);
}

function getMonthlyTrades() {
  const month = elements.monthFilter.value;
  return trades.filter((trade) => trade.date && trade.date.slice(0, 7) === month);
}

function setView(viewName) {
  document.querySelectorAll("[data-view-button]").forEach((button) => {
    button.classList.toggle("active", button.dataset.viewButton === viewName);
  });
  elements.dashboardView.classList.toggle("active", viewName === "dashboard");
  elements.journalView.classList.toggle("active", viewName === "journal");
  if (viewName === "journal") setNextNumber();
}

function setNextNumber() {
  if (document.getElementById("tradeId").value) return;
  const maxNo = trades.reduce((max, trade) => Math.max(max, Number(trade.no) || 0), 0);
  document.getElementById("tradeNo").value = maxNo + 1;
  document.getElementById("tradeDate").value = new Date().toISOString().slice(0, 10);
}

function resetForm() {
  elements.form.reset();
  document.getElementById("tradeId").value = "";
  elements.formTitle.textContent = "Trade Baru";
  elements.cancelEditButton.hidden = true;
  setNextNumber();
}

function renderDashboard() {
  const monthly = getMonthlyTrades();
  const wins = monthly.filter((trade) => trade.result === "Win").length;
  const losses = monthly.filter((trade) => trade.result === "Loss").length;
  const totalPnl = monthly.reduce((sum, trade) => sum + Number(trade.pnl || 0), 0);
  const totalPips = monthly.reduce((sum, trade) => sum + Number(trade.pips || 0), 0);
  const lastTrade = [...monthly].sort((a, b) => new Date(a.date) - new Date(b.date)).at(-1);
  const sessions = [...new Set(monthly.map((trade) => trade.session).filter(Boolean))];

  elements.totalTrades.textContent = monthly.length;
  elements.sessionSummary.textContent = sessions.length ? sessions.join(", ") : "Belum ada sesi";
  elements.winRate.textContent = monthly.length ? `${Math.round((wins / monthly.length) * 100)}%` : "0%";
  elements.winLossSummary.textContent = `${wins} win / ${losses} loss`;
  elements.totalPnl.textContent = money(totalPnl);
  elements.totalPnl.className = totalPnl < 0 ? "negative" : "positive";
  elements.avgPnl.textContent = `${money(monthly.length ? totalPnl / monthly.length : 0)} rata-rata`;
  elements.lastBalance.textContent = money(lastTrade ? lastTrade.balance : 0);
  elements.pipsSummary.textContent = `${Number(totalPips.toFixed(1))} pips`;
  elements.chartMonthLabel.textContent = elements.monthFilter.value || currentMonth;

  renderChart(monthly);
  renderPairSummary(monthly);
}

function renderChart(monthly) {
  elements.pnlChart.innerHTML = "";
  if (!monthly.length) {
    elements.pnlChart.innerHTML = '<div class="empty-state" style="width:100%;">Belum ada data untuk bulan ini.</div>';
    return;
  }

  const maxAbs = Math.max(...monthly.map((trade) => Math.abs(Number(trade.pnl) || 0)), 1);
  monthly.forEach((trade) => {
    const height = Math.max(8, Math.round((Math.abs(Number(trade.pnl) || 0) / maxAbs) * 220));
    const wrap = document.createElement("div");
    wrap.className = "bar-wrap";
    wrap.title = `No ${trade.no}: ${money(trade.pnl)}`;
    wrap.innerHTML = `
      <div class="bar-area">
        <div class="bar ${Number(trade.pnl) < 0 ? "loss" : ""}" style="height:${height}px"></div>
      </div>
      <span>${trade.no}</span>
    `;
    elements.pnlChart.appendChild(wrap);
  });
}

function renderPairSummary(monthly) {
  const byPair = monthly.reduce((map, trade) => {
    const pair = trade.pair || "-";
    map[pair] ||= { total: 0, wins: 0, pnl: 0 };
    map[pair].total += 1;
    map[pair].wins += trade.result === "Win" ? 1 : 0;
    map[pair].pnl += Number(trade.pnl || 0);
    return map;
  }, {});

  const rows = Object.entries(byPair).map(([pair, item]) => `
    <tr>
      <td>${escapeHtml(pair)}</td>
      <td>${item.total}</td>
      <td>${Math.round((item.wins / item.total) * 100)}%</td>
      <td class="${item.pnl < 0 ? "negative" : "positive"}">${money(item.pnl)}</td>
    </tr>
  `).join("");

  elements.pairSummaryBody.innerHTML = rows || '<tr><td colspan="4" class="empty-state">Belum ada ringkasan pair.</td></tr>';
}

function renderTable() {
  const sorted = [...trades].sort((a, b) => Number(a.no) - Number(b.no));
  elements.tradeCountLabel.textContent = `${sorted.length} trade`;
  elements.tradeTableBody.innerHTML = sorted.map((trade) => `
    <tr>
      <td>${trade.no}</td>
      <td>${escapeHtml(trade.date)}</td>
      <td>${escapeHtml(trade.session)}</td>
      <td>${escapeHtml(trade.pair)}</td>
      <td><span class="badge ${trade.direction.toLowerCase()}">${trade.direction}</span></td>
      <td>${Number(trade.lot).toFixed(2)}</td>
      <td><span class="badge ${trade.result.toLowerCase()}">${trade.result}</span></td>
      <td>${trade.entryPrice}</td>
      <td>${trade.closePrice}</td>
      <td class="${Number(trade.pips) < 0 ? "negative" : "positive"}">${trade.pips}</td>
      <td class="${Number(trade.pnl) < 0 ? "negative" : "positive"}">${money(trade.pnl)}</td>
      <td>${money(trade.balance)}</td>
      <td>${escapeHtml(trade.reason || "-")}</td>
      <td>
        <button class="icon-button" type="button" title="Edit" data-edit="${trade.id}">E</button>
        <button class="icon-button" type="button" title="Hapus" data-delete="${trade.id}">X</button>
      </td>
    </tr>
  `).join("") || '<tr><td colspan="14" class="empty-state">Belum ada trade. Tambahkan data pertama Anda.</td></tr>';
}

function refresh() {
  renderDashboard();
  renderTable();
}

function readForm() {
  return {
    id: document.getElementById("tradeId").value || crypto.randomUUID(),
    no: Number(document.getElementById("tradeNo").value),
    date: document.getElementById("tradeDate").value,
    session: document.getElementById("session").value,
    pair: document.getElementById("pair").value.trim().toUpperCase(),
    direction: document.getElementById("direction").value,
    lot: Number(document.getElementById("lot").value),
    result: document.getElementById("result").value,
    entryPrice: Number(document.getElementById("entryPrice").value),
    closePrice: Number(document.getElementById("closePrice").value),
    pips: Number(document.getElementById("pips").value),
    pnl: Number(document.getElementById("pnl").value),
    balance: Number(document.getElementById("balance").value),
    reason: document.getElementById("reason").value.trim()
  };
}

function fillForm(trade) {
  document.getElementById("tradeId").value = trade.id;
  document.getElementById("tradeNo").value = trade.no;
  document.getElementById("tradeDate").value = trade.date;
  document.getElementById("session").value = trade.session;
  document.getElementById("pair").value = trade.pair;
  document.getElementById("direction").value = trade.direction;
  document.getElementById("lot").value = trade.lot;
  document.getElementById("result").value = trade.result;
  document.getElementById("entryPrice").value = trade.entryPrice;
  document.getElementById("closePrice").value = trade.closePrice;
  document.getElementById("pips").value = trade.pips;
  document.getElementById("pnl").value = trade.pnl;
  document.getElementById("balance").value = trade.balance;
  document.getElementById("reason").value = trade.reason || "";
  elements.formTitle.textContent = `Edit Trade No ${trade.no}`;
  elements.cancelEditButton.hidden = false;
  setView("journal");
  window.scrollTo({ top: 0, behavior: "smooth" });
}

document.querySelectorAll("[data-view-button]").forEach((button) => {
  button.addEventListener("click", () => setView(button.dataset.viewButton));
});

document.getElementById("goDashboardButton").addEventListener("click", () => setView("dashboard"));
document.getElementById("clearFormButton").addEventListener("click", resetForm);
elements.cancelEditButton.addEventListener("click", resetForm);
elements.monthFilter.addEventListener("change", renderDashboard);

elements.form.addEventListener("submit", (event) => {
  event.preventDefault();
  const trade = readForm();
  const existingIndex = trades.findIndex((item) => item.id === trade.id);
  if (existingIndex >= 0) {
    trades[existingIndex] = trade;
  } else {
    trades.push(trade);
  }
  saveTrades();
  resetForm();
  refresh();
});

elements.tradeTableBody.addEventListener("click", (event) => {
  const editId = event.target.dataset.edit;
  const deleteId = event.target.dataset.delete;
  if (editId) {
    const trade = trades.find((item) => item.id === editId);
    if (trade) fillForm(trade);
  }
  if (deleteId && confirm("Hapus trade ini?")) {
    trades = trades.filter((item) => item.id !== deleteId);
    saveTrades();
    refresh();
    resetForm();
  }
});

document.getElementById("seedButton").addEventListener("click", () => {
  const month = elements.monthFilter.value || currentMonth;
  const maxNo = trades.reduce((max, trade) => Math.max(max, Number(trade.no) || 0), 0);
  const samples = [
    {
      id: crypto.randomUUID(),
      no: maxNo + 1,
      date: `${month}-03`,
      session: "London",
      pair: "EURUSD",
      direction: "Buy",
      lot: 0.1,
      result: "Win",
      entryPrice: 1.0875,
      closePrice: 1.0912,
      pips: 37,
      pnl: 42.5,
      balance: 1042.5,
      reason: "Break struktur dan retest area demand."
    },
    {
      id: crypto.randomUUID(),
      no: maxNo + 2,
      date: `${month}-07`,
      session: "New York",
      pair: "GBPUSD",
      direction: "Sell",
      lot: 0.1,
      result: "Loss",
      entryPrice: 1.274,
      closePrice: 1.2761,
      pips: -21,
      pnl: -25,
      balance: 1017.5,
      reason: "Entry terlalu cepat sebelum candle konfirmasi."
    },
    {
      id: crypto.randomUUID(),
      no: maxNo + 3,
      date: `${month}-12`,
      session: "Overlap",
      pair: "XAUUSD",
      direction: "Buy",
      lot: 0.03,
      result: "Win",
      entryPrice: 2382.4,
      closePrice: 2391.8,
      pips: 94,
      pnl: 58.2,
      balance: 1075.7,
      reason: "Momentum news searah trend harian."
    }
  ];
  trades = [...trades, ...samples];
  saveTrades();
  resetForm();
  refresh();
});

resetForm();
refresh();