/* ==========================================================================
   1. KONFIGURASI & SELEKSI ELEMEN DOM
   ========================================================================== */
const STORAGE_KEY = 'dompet_harian_siswa_v1';

const elements = {
    form: document.getElementById('transaction-form'),
    descInput: document.getElementById('desc'),
    amountInput: document.getElementById('amount'),
    typeInput: document.getElementById('type'),
    list: document.getElementById('transaction-list'),
    balance: document.getElementById('total-balance'),
    income: document.getElementById('total-income'),
    expense: document.getElementById('total-expense'),
    clearAllBtn: document.getElementById('clear-all')
};

// State utama aplikasi (daftar transaksi)
let transactions = loadTransactions();

/* ==========================================================================
   2. FUNGSI UTILITAS & PENYIMPANAN DATA (LOCALSTORAGE)
   ========================================================================== */

/**
 * Mengambil data transaksi dari localStorage secara aman.
 * @returns {Array} Daftar objek transaksi
 */
function loadTransactions() {
    try {
        const rawData = localStorage.getItem(STORAGE_KEY);
        const parsed = rawData ? JSON.parse(rawData) : [];
        return Array.isArray(parsed) ? parsed : [];
    } catch (error) {
        console.error('Gagal membaca data dari localStorage:', error);
        return [];
    }
}

/**
 * Menyimpan state transaksi terbaru ke localStorage.
 */
function saveTransactions() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(transactions));
    } catch (error) {
        console.error('Gagal menyimpan data ke localStorage:', error);
    }
}

/**
 * Memformat angka menjadi format mata uang Rupiah.
 * @param {number} amount
 * @returns {string}
 */
function formatRupiah(amount) {
    return 'Rp ' + Math.abs(amount).toLocaleString('id-ID');
}

/**
 * Membuat stempel waktu transaksi dalam format bahasa Indonesia.
 * @returns {string}
 */
function getFormattedTimestamp() {
    const now = new Date();
    const datePart = now.toLocaleDateString('id-ID', {
        day: 'numeric',
        month: 'short',
        year: 'numeric'
    });
    const timePart = now.toLocaleTimeString('id-ID', {
        hour: '2-digit',
        minute: '2-digit'
    });
    return `${datePart} • ${timePart}`;
}

/**
 * Membersihkan karakter HTML agar input pengguna aman dari XSS.
 * @param {string} text
 * @returns {string}
 */
function escapeHTML(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

/* ==========================================================================
   3. FUNGSI PERHITUNGAN & RENDER TAMPILAN (UI)
   ========================================================================== */

/**
 * Menghitung total pemasukan, pengeluaran, dan saldo akhir.
 * @param {Array} items
 * @returns {{ income: number, expense: number, balance: number }}
 */
function calculateSummary(items) {
    let income = 0;
    let expense = 0;

    for (const item of items) {
        if (item.type === 'income') {
            income += item.amount;
        } else if (item.type === 'expense') {
            expense += item.amount;
        }
    }

    return {
        income,
        expense,
        balance: income - expense
    };
}

/**
 * Membuat elemen HTML <li> untuk satu item transaksi.
 * @param {Object} trx
 * @returns {HTMLLIElement}
 */
function createTransactionElement(trx) {
    const isIncome = trx.type === 'income';
    const sign = isIncome ? '+' : '-';
    const typeLabel = isIncome ? 'Pemasukan' : 'Pengeluaran';

    const li = document.createElement('li');
    li.className = 'transaction-item';
    li.innerHTML = `
        <div class="trx-info">
            <h4>${escapeHTML(trx.desc)}</h4>
            <span>${typeLabel} • ${escapeHTML(trx.date)}</span>
        </div>
        <div class="trx-right">
            <span class="trx-amount ${trx.type}">${sign}${formatRupiah(trx.amount)}</span>
            <button
                type="button"
                class="btn-delete"
                data-id="${trx.id}"
                aria-label="Hapus transaksi ${escapeHTML(trx.desc)}"
                title="Hapus catatan"
            >&times;</button>
        </div>
    `;

    return li;
}

/**
 * Merender ulang seluruh kartu ringkasan dan daftar riwayat transaksi.
 */
function renderApp() {
    const summary = calculateSummary(transactions);

    // Perbarui kartu ringkasan saldo
    const balancePrefix = summary.balance < 0 ? '-' : '';
    elements.balance.textContent = `${balancePrefix}${formatRupiah(summary.balance)}`;
    elements.income.textContent = `+${formatRupiah(summary.income)}`;
    elements.expense.textContent = `-${formatRupiah(summary.expense)}`;

    // Kosongkan dan render ulang daftar transaksi
    elements.list.innerHTML = '';

    if (transactions.length === 0) {
        elements.clearAllBtn.style.display = 'none';
        elements.list.innerHTML = `
            <li class="empty-state">
                Belum ada catatan transaksi.<br>
                Mulai catat pemasukan atau pengeluaranmu di atas.
            </li>
        `;
        return;
    }

    elements.clearAllBtn.style.display = 'inline';

    const fragment = document.createDocumentFragment();
    for (const trx of transactions) {
        fragment.appendChild(createTransactionElement(trx));
    }
    elements.list.appendChild(fragment);
}

/* ==========================================================================
   4. EVENT HANDLERS & INISIALISASI
   ========================================================================== */

/**
 * Menangani pengiriman form untuk menambah transaksi baru.
 * @param {SubmitEvent} event
 */
function handleFormSubmit(event) {
    event.preventDefault();

    const desc = elements.descInput.value.trim();
    const amount = Number.parseInt(elements.amountInput.value, 10);
    const type = elements.typeInput.value;

    if (!desc || Number.isNaN(amount) || amount <= 0) {
        return;
    }

    const newTransaction = {
        id: Date.now(),
        desc,
        amount,
        type,
        date: getFormattedTimestamp()
    };

    transactions.unshift(newTransaction);
    saveTransactions();
    renderApp();

    elements.form.reset();
    elements.descInput.focus();
}

/**
 * Menangani klik hapus pada daftar transaksi (event delegation).
 * @param {MouseEvent} event
 */
function handleListClick(event) {
    const deleteBtn = event.target.closest('.btn-delete');
    if (!deleteBtn) return;

    const id = Number(deleteBtn.dataset.id);
    transactions = transactions.filter((trx) => trx.id !== id);
    saveTransactions();
    renderApp();
}

/**
 * Menghapus seluruh riwayat transaksi setelah konfirmasi.
 */
function handleClearAll() {
    if (transactions.length === 0) return;

    const confirmed = window.confirm('Yakin ingin menghapus semua catatan transaksi?');
    if (!confirmed) return;

    transactions = [];
    saveTransactions();
    renderApp();
}

// Daftarkan event listener
elements.form.addEventListener('submit', handleFormSubmit);
elements.list.addEventListener('click', handleListClick);
elements.clearAllBtn.addEventListener('click', handleClearAll);

// Render awal saat halaman selesai dimuat
renderApp();
