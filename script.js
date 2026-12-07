const INITIAL_SAVINGS = 400000;
const REPORT_MONTH = "2026-11";
const STORAGE_KEY = "myFinanceNovember2026_v2";

const initialTransactions = [
  {id:1,name:"Pemasukan Bulanan",category:"Pemasukan",amount:525000,type:"income",date:"2026-11-01"},
  {id:2,name:"Makeup",category:"Kebutuhan Pribadi",amount:100000,type:"expense",date:"2026-11-03"},
  {id:3,name:"Transportasi Pulang",category:"Transportasi",amount:63000,type:"expense",date:"2026-11-06"},
  {id:4,name:"Jajan",category:"Makanan",amount:100000,type:"expense",date:"2026-11-09"},
  {id:5,name:"Baju",category:"Belanja",amount:150000,type:"expense",date:"2026-11-12"},
  {id:6,name:"Softcase HP",category:"Aksesori",amount:50000,type:"expense",date:"2026-11-15"}
];

let transactions;

try {
  const saved = localStorage.getItem(STORAGE_KEY);
  transactions = saved ? JSON.parse(saved) : initialTransactions;
  if (!Array.isArray(transactions)) transactions = initialTransactions;
} catch {
  transactions = initialTransactions;
}

function saveData() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
}

function rupiah(number) {
  return "Rp" + Number(number).toLocaleString("id-ID");
}

function monthData() {
  return transactions.filter(item =>
    item.date && item.date.startsWith(REPORT_MONTH)
  );
}

function getIncome() {
  return monthData()
    .filter(item => item.type === "income")
    .reduce((sum, item) => sum + Number(item.amount), 0);
}

function getExpense() {
  return monthData()
    .filter(item => item.type === "expense")
    .reduce((sum, item) => sum + Number(item.amount), 0);
}

function getBalance() {
  return getIncome() - getExpense();
}

function getSavings() {
  return INITIAL_SAVINGS + getBalance();
}

function formatDate(date) {
  return new Date(date + "T00:00:00").toLocaleDateString("id-ID", {
    day:"numeric",
    month:"short",
    year:"numeric"
  });
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&":"&amp;",
    "<":"&lt;",
    ">":"&gt;",
    '"':"&quot;",
    "'":"&#039;"
  })[char]);
}

// NAVIGASI
const navItems = document.querySelectorAll(".nav-item");
const pages = document.querySelectorAll(".page");

const titles = {
  dashboard:"Dashboard",
  transaksi:"Transaksi",
  pengeluaran:"Pengeluaranku",
  laporan:"Laporan"
};

function showPage(name) {
  pages.forEach(page => page.classList.remove("active"));
  navItems.forEach(button => button.classList.remove("active"));

  document.getElementById(name)?.classList.add("active");
  document.querySelector(`[data-page="${name}"]`)?.classList.add("active");
  document.getElementById("pageTitle").textContent = titles[name] || "Dashboard";

  document.getElementById("sidebar").classList.remove("show");
  renderAll();
}

navItems.forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.page));
});

document.querySelectorAll("[data-goto]").forEach(button => {
  button.addEventListener("click", () => showPage(button.dataset.goto));
});

document.getElementById("menuToggle").addEventListener("click", () => {
  document.getElementById("sidebar").classList.toggle("show");
});

// DASHBOARD
function renderDashboard() {
  const income = getIncome();
  const expense = getExpense();
  const balance = getBalance();
  const savings = getSavings();

  document.getElementById("incomeTotal").textContent = rupiah(income);
  document.getElementById("expenseTotal").textContent = rupiah(expense);
  document.getElementById("balanceTotal").textContent = rupiah(balance);
  document.getElementById("savingTotal").textContent = rupiah(savings);
  document.getElementById("savingBig").textContent = rupiah(savings);

  // Isi tabungan awal dan penambahan secara otomatis
  const savingDetails = document.querySelectorAll(".saving-detail strong");
  if (savingDetails[0]) savingDetails[0].textContent = rupiah(INITIAL_SAVINGS);
  if (savingDetails[1]) savingDetails[1].textContent = rupiah(balance);

  const recent = monthData()
    .slice()
    .sort((a,b) => b.date.localeCompare(a.date))
    .slice(0,5);

  document.getElementById("recentTable").innerHTML = recent.map(item => `
    <tr>
      <td><strong>${escapeHTML(item.name)}</strong></td>
      <td>${escapeHTML(item.category)}</td>
      <td>${formatDate(item.date)}</td>
      <td class="${item.type === "income" ? "income-text" : "expense-text"}">
        ${item.type === "income" ? "+" : "-"}${rupiah(item.amount)}
      </td>
      <td>
        <span class="type-badge ${item.type}">
          ${item.type === "income" ? "Pemasukan" : "Pengeluaran"}
        </span>
      </td>
    </tr>
  `).join("");

  renderChart(income, expense);
}

// GRAFIK SATU BULAN
let financeChart = null;

function renderChart(income, expense) {
  const canvas = document.getElementById("financeChart");
  if (!canvas || typeof Chart === "undefined") return;

  if (financeChart) financeChart.destroy();

  financeChart = new Chart(canvas, {
    type:"bar",
    data:{
      labels:["November 2026"],
      datasets:[
        {
          label:"Pemasukan",
          data:[income],
          backgroundColor:"#8e7bd9",
          borderRadius:9
        },
        {
          label:"Pengeluaran",
          data:[expense],
          backgroundColor:"#f1a5c8",
          borderRadius:9
        }
      ]
    },
    options:{
      responsive:true,
      maintainAspectRatio:false,
      plugins:{legend:{position:"bottom"}},
      scales:{
        y:{
          beginAtZero:true,
          ticks:{
            callback:value => "Rp" + value.toLocaleString("id-ID")
          }
        }
      }
    }
  });
}

// TRANSAKSI
function renderTransactions() {
  const search = document.getElementById("searchTransaction").value.toLowerCase();
  const type = document.getElementById("transactionType").value;

  const filtered = monthData().filter(item => {
    const matchesSearch =
      item.name.toLowerCase().includes(search) ||
      item.category.toLowerCase().includes(search);

    return matchesSearch && (type === "all" || item.type === type);
  }).sort((a,b) => b.date.localeCompare(a.date));

  document.getElementById("transactionTable").innerHTML =
    filtered.length ? filtered.map(item => `
      <tr>
        <td><strong>${escapeHTML(item.name)}</strong></td>
        <td>${escapeHTML(item.category)}</td>
        <td>${formatDate(item.date)}</td>
        <td>${rupiah(item.amount)}</td>
        <td>
          <span class="type-badge ${item.type}">
            ${item.type === "income" ? "Pemasukan" : "Pengeluaran"}
          </span>
        </td>
        <td>
          <button class="delete-button" onclick="deleteTransaction(${item.id})">
            Hapus
          </button>
        </td>
      </tr>
    `).join("") :
    `<tr><td colspan="6" class="empty-state">Belum ada transaksi.</td></tr>`;
}

document.getElementById("searchTransaction").addEventListener("input", renderTransactions);
document.getElementById("transactionType").addEventListener("change", renderTransactions);

function deleteTransaction(id) {
  if (!confirm("Yakin ingin menghapus transaksi ini?")) return;
  transactions = transactions.filter(item => item.id !== id);
  saveData();
  renderAll();
}

// PENGELUARANKU TANPA TANGGAL
function renderExpenses() {
  const expenses = monthData()
    .filter(item => item.type === "expense")
    .sort((a,b) => a.date.localeCompare(b.date));

  const total = expenses.reduce((sum,item) => sum + Number(item.amount),0);

  document.getElementById("expensePageTotal").textContent = rupiah(total);
  document.getElementById("expenseBottomTotal").textContent = rupiah(total);
  document.getElementById("expenseCount").textContent = expenses.length + " Transaksi";

  const icons = {
    "Kebutuhan Pribadi":"💄",
    "Transportasi":"🚌",
    "Makanan":"🍜",
    "Belanja":"👚",
    "Aksesori":"📱"
  };

  document.getElementById("expenseList").innerHTML =
    expenses.length ? expenses.map(item => `
      <div class="expense-item">
        <div class="expense-item-left">
          <div class="expense-icon">${icons[item.category] || "🛍️"}</div>
          <div>
            <h3>${escapeHTML(item.name)}</h3>
            <p>${escapeHTML(item.category)}</p>
          </div>
        </div>
        <strong class="expense-price">${rupiah(item.amount)}</strong>
      </div>
    `).join("") :
    `<div class="panel empty-state">Belum ada pengeluaran.</div>`;
}

// LAPORAN SATU BULAN
function renderReport() {
  const income = getIncome();
  const expense = getExpense();
  const balance = getBalance();
  const savings = getSavings();

  document.getElementById("reportIncome").textContent = rupiah(income);
  document.getElementById("reportExpense").textContent = rupiah(expense);
  document.getElementById("reportBalance").textContent = rupiah(balance);

  document.getElementById("reportIncomeLine").textContent = rupiah(income);
  document.getElementById("reportExpenseLine").textContent = rupiah(expense);
  document.getElementById("reportRemaining").textContent = rupiah(balance);
  document.getElementById("reportSavingEnd").textContent = rupiah(savings);

  document.getElementById("conclusionText").textContent =
    `Laporan November 2026: pemasukan ${rupiah(income)}, ` +
    `pengeluaran ${rupiah(expense)}, dan sisa uang ${rupiah(balance)}. ` +
    `Tabungan awal ${rupiah(INITIAL_SAVINGS)} ditambah sisa uang ` +
    `${rupiah(balance)} menjadi tabungan akhir ${rupiah(savings)}.`;
}

// MODAL TRANSAKSI
const modal = document.getElementById("transactionModal");

document.getElementById("openModal").addEventListener("click", () => {
  modal.classList.add("show");
  document.getElementById("newDate").value = "2026-11-01";
});

document.getElementById("closeModal").addEventListener("click", () => {
  modal.classList.remove("show");
});

modal.addEventListener("click", event => {
  if (event.target === modal) modal.classList.remove("show");
});

document.getElementById("transactionForm").addEventListener("submit", event => {
  event.preventDefault();

  const name = document.getElementById("transactionName").value.trim();
  const category = document.getElementById("newCategory").value.trim();
  const amount = Number(document.getElementById("newAmount").value);
  const type = document.getElementById("newType").value;
  const date = document.getElementById("newDate").value;

  if (!name || !category || amount <= 0) {
    alert("Mohon isi semua data dengan benar.");
    return;
  }

  if (!date || !date.startsWith(REPORT_MONTH)) {
    alert("Tanggal harus 1–30 November 2026.");
    return;
  }

  transactions.push({
    id:Date.now(),
    name,
    category,
    amount,
    type,
    date
  });

  saveData();
  event.target.reset();
  modal.classList.remove("show");
  renderAll();
  alert("Transaksi berhasil disimpan!");
});

// CETAK LAPORAN
document.getElementById("printReport").addEventListener("click", () => {
  window.print();
});

// TAMPILKAN SEMUA DATA
function renderAll() {
  renderDashboard();
  renderTransactions();
  renderExpenses();
  renderReport();
}

saveData();
renderAll();

