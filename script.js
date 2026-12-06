const STORAGE_KEY = 'sakuku_transactions_v1';
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Elemen DOM
const form = document.getElementById('transaction-form');
const typeInput = document.getElementById('type');
const dateInput = document.getElementById('date');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const noteInput = document.getElementById('note');

const periodMode = document.getElementById('period-mode');
const monthFilter = document.getElementById('month-filter');
const yearFilter = document.getElementById('year-filter');
const balanceLabel = document.getElementById('balance-label');

const listEl = document.getElementById('transaction-list');
const netBalanceEl = document.getElementById('net-balance');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const statusBadge = document.getElementById('connection-status');

// Set tanggal, bulan, dan tahun saat ini sebagai default
const now = new Date();
const today = now.toISOString().split('T')[0];
const currentYear = now.getFullYear();

dateInput.value = today;
monthFilter.value = today.slice(0, 7); // Format YYYY-MM

// Isi opsi dropdown tahun secara dinamis (dari tahun transaksi terlama s/d 2 tahun ke depan)
function populateYearOptions() {
  const years = new Set([currentYear, currentYear - 1, currentYear + 1]);
  transactions.forEach(tx => {
    const txYear = parseInt(tx.date.slice(0, 4), 10);
    if (!isNaN(txYear)) years.add(txYear);
  });

  const sortedYears = Array.from(years).sort((a, b) => b - a);
  const previousSelected = yearFilter.value || String(currentYear);

  yearFilter.innerHTML = '';
  sortedYears.forEach(yr => {
    const opt = document.createElement('option');
    opt.value = String(yr);
    opt.textContent = `Tahun ${yr}`;
    yearFilter.appendChild(opt);
  });

  yearFilter.value = previousSelected;
}

// Format Rupiah
function formatRupiah(angka) {
  return new Intl.NumberFormat('id-ID', {
    style: 'currency',
    currency: 'IDR',
    minimumFractionDigits: 0
  }).format(angka);
}

// Simpan ke LocalStorage
function saveToStorage() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
  populateYearOptions();
}

// Ganti tampilan input antara Bulanan dan Tahunan
periodMode.addEventListener('change', () => {
  if (periodMode.value === 'month') {
    monthFilter.style.display = 'inline-block';
    yearFilter.style.display = 'none';
  } else {
    monthFilter.style.display = 'none';
    yearFilter.style.display = 'inline-block';
  }
  renderApp();
});

// Render UI berdasarkan mode (Bulanan atau Tahunan)
function renderApp() {
  const mode = periodMode.value;
  const filterPrefix = mode === 'month' ? monthFilter.value : yearFilter.value;

  // Perbarui judul kartu saldo
  if (mode === 'month') {
    balanceLabel.textContent = `Sisa Saldo (${monthFilter.value})`;
  } else {
    balanceLabel.textContent = `Sisa Saldo (Tahun ${yearFilter.value})`;
  }

  // Filter transaksi sesuai prefix YYYY-MM atau YYYY
  const filtered = transactions
    .filter(tx => tx.date.startsWith(filterPrefix))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  let income = 0;
  let expense = 0;
  listEl.innerHTML = '';

  if (filtered.length === 0) {
    const periodeText = mode === 'month' ? 'bulan' : 'tahun';
    listEl.innerHTML = `<p style="text-align:center; color:#64748b; font-size:0.85rem;">Belum ada transaksi di ${periodeText} ini.</p>`;
  }

  filtered.forEach(tx => {
    if (tx.type === 'income') income += tx.amount;
    else expense += tx.amount;

    const li = document.createElement('li');
    li.className = 'tx-item';
    li.innerHTML = `
      <div class="tx-info">
        <strong>${tx.note}</strong>
        <small>${tx.date} • ${tx.category}</small>
      </div>
      <div class="tx-right">
        <span class="tx-amount ${tx.type}">
          ${tx.type === 'income' ? '+' : '-'} ${formatRupiah(tx.amount)}
        </span>
        <button class="btn-delete" onclick="deleteTransaction(${tx.id})" title="Hapus">✕</button>
      </div>
    `;
    listEl.appendChild(li);
  });

  totalIncomeEl.textContent = formatRupiah(income);
  totalExpenseEl.textContent = formatRupiah(expense);
  netBalanceEl.textContent = formatRupiah(income - expense);
}

// Tambah Transaksi Baru
form.addEventListener('submit', (e) => {
  e.preventDefault();

  const newTx = {
    id: Date.now(),
    type: typeInput.value,
    date: dateInput.value,
    amount: parseInt(amountInput.value, 10),
    category: categoryInput.value,
    note: noteInput.value.trim()
  };

  transactions.push(newTx);
  saveToStorage();
  renderApp();

  amountInput.value = '';
  noteInput.value = '';
});

// Hapus Transaksi
window.deleteTransaction = function(id) {
  transactions = transactions.filter(tx => tx.id !== id);
  saveToStorage();
  renderApp();
};

// Event Listener Filter
monthFilter.addEventListener('change', renderApp);
yearFilter.addEventListener('change', renderApp);

// Fitur Backup (Export JSON)
document.getElementById('export-btn').addEventListener('click', () => {
  const dataStr = JSON.stringify(transactions, null, 2);
  const blob = new Blob([dataStr], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `backup-sakuku-${today}.json`;
  a.click();
});

// Fitur Restore (Import JSON)
document.getElementById('import-file').addEventListener('change', (e) => {
  const file = e.target.files[0];
  if (!file) return;

  const reader = new FileReader();
  reader.onload = (event) => {
    try {
      const imported = JSON.parse(event.target.result);
      if (Array.isArray(imported)) {
        transactions = imported;
        saveToStorage();
        renderApp();
        alert('Data berhasil dipulihkan!');
      }
    } catch (err) {
      alert('Format file tidak valid.');
    }
  };
  reader.readAsText(file);
});

// Deteksi Status Online / Offline Real-time
function updateOnlineStatus() {
  if (navigator.onLine) {
    statusBadge.textContent = 'Online';
    statusBadge.className = 'badge online';
  } else {
    statusBadge.textContent = 'Mode Offline';
    statusBadge.className = 'badge offline';
  }
}

window.addEventListener('online', updateOnlineStatus);
window.addEventListener('offline', updateOnlineStatus);

// Daftarkan Service Worker
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(err => console.log('SW gagal:', err));
  });
}

// Inisialisasi Awal
populateYearOptions();
updateOnlineStatus();
renderApp();
