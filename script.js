// Kunci penyimpanan di LocalStorage browser
const STORAGE_KEY = 'sakuku_transactions_v1';

// Inisialisasi State
let transactions = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];

// Elemen DOM
const form = document.getElementById('transaction-form');
const typeInput = document.getElementById('type');
const dateInput = document.getElementById('date');
const amountInput = document.getElementById('amount');
const categoryInput = document.getElementById('category');
const noteInput = document.getElementById('note');
const monthFilter = document.getElementById('month-filter');
const listEl = document.getElementById('transaction-list');
const netBalanceEl = document.getElementById('net-balance');
const totalIncomeEl = document.getElementById('total-income');
const totalExpenseEl = document.getElementById('total-expense');
const statusBadge = document.getElementById('connection-status');

// Set tanggal hari ini & bulan aktif sebagai default
const today = new Date().toISOString().split('T')[0];
dateInput.value = today;
monthFilter.value = today.slice(0, 7); // Format YYYY-MM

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
}

// Render UI berdasarkan bulan yang dipilih
function renderApp() {
  const selectedMonth = monthFilter.value;
  
  // Filter transaksi berdasarkan YYYY-MM
  const filtered = transactions
    .filter(tx => tx.date.startsWith(selectedMonth))
    .sort((a, b) => new Date(b.date) - new Date(a.date));

  let income = 0;
  let expense = 0;
  listEl.innerHTML = '';

  if (filtered.length === 0) {
    listEl.innerHTML = '<p style="text-align:center; color:#64748b; font-size:0.85rem;">Belum ada transaksi di bulan ini.</p>';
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

  // Reset input nominal & catatan saja agar input berikutnya cepat
  amountInput.value = '';
  noteInput.value = '';
});

// Hapus Transaksi
window.deleteTransaction = function(id) {
  transactions = transactions.filter(tx => tx.id !== id);
  saveToStorage();
  renderApp();
};

// Ubah Filter Bulan
monthFilter.addEventListener('change', renderApp);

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

// Daftarkan Service Worker agar Web bisa dibuka saat Offline
if ('serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('./sw.js').catch(err => console.log('SW gagal:', err));
  });
}

// Jalankan pertama kali
updateOnlineStatus();
renderApp();
