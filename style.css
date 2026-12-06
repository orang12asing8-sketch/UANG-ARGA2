:root {
  --bg: #f1f5f9;
  --surface: #ffffff;
  --primary: #2563eb;
  --primary-hover: #1d4ed8;
  --income: #10b981;
  --expense: #ef4444;
  --text: #1e293b;
  --muted: #64748b;
  --border: #e2e8f0;
}

* {
  box-sizing: border-box;
  margin: 0;
  padding: 0;
  font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
}

body {
  background-color: var(--bg);
  color: var(--text);
  display: flex;
  justify-content: center;
  padding: 16px;
}

.app-container {
  width: 100%;
  max-width: 480px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.app-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.app-header h1 {
  font-size: 1.5rem;
  color: var(--primary);
}

.subtitle {
  font-size: 0.85rem;
  color: var(--muted);
}

.badge {
  padding: 4px 10px;
  border-radius: 999px;
  font-size: 0.75rem;
  font-weight: 600;
}

.badge.online {
  background: #dcfce7;
  color: #166534;
}

.badge.offline {
  background: #fee2e2;
  color: #991b1b;
}

.filter-bar {
  background: var(--surface);
  padding: 12px 16px;
  border-radius: 12px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border: 1px solid var(--border);
}

.filter-bar input {
  padding: 6px 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 0.9rem;
}

.summary-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 12px;
}

.card {
  background: var(--surface);
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--border);
}

.card.total {
  grid-column: span 2;
  background: var(--primary);
  color: #ffffff;
  border: none;
}

.card span {
  font-size: 0.8rem;
  opacity: 0.85;
}

.card h2 {
  font-size: 1.75rem;
  margin-top: 4px;
}

.card h3 {
  font-size: 1.15rem;
  margin-top: 4px;
}

.card.income h3 { color: var(--income); }
.card.expense h3 { color: var(--expense); }

.form-section, .history-section {
  background: var(--surface);
  padding: 16px;
  border-radius: 12px;
  border: 1px solid var(--border);
}

.form-section h3, .history-header h3 {
  font-size: 1rem;
  margin-bottom: 12px;
}

form {
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.form-row {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 10px;
}

input, select {
  width: 100%;
  padding: 10px;
  border: 1px solid var(--border);
  border-radius: 8px;
  font-size: 0.95rem;
  background: #fff;
}

.btn-primary {
  background: var(--primary);
  color: white;
  border: none;
  padding: 12px;
  border-radius: 8px;
  font-weight: 600;
  cursor: pointer;
  transition: background 0.2s;
}

.btn-primary:hover {
  background: var(--primary-hover);
}

.history-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.backup-actions {
  display: flex;
  gap: 6px;
}

.btn-small {
  background: var(--bg);
  border: 1px solid var(--border);
  padding: 4px 10px;
  border-radius: 6px;
  font-size: 0.75rem;
  cursor: pointer;
  color: var(--text);
}

.transaction-list {
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 10px;
}

.tx-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding-bottom: 10px;
  border-bottom: 1px solid var(--border);
}

.tx-item:last-child {
  border-bottom: none;
  padding-bottom: 0;
}

.tx-info strong {
  display: block;
  font-size: 0.95rem;
}

.tx-info small {
  color: var(--muted);
  font-size: 0.78rem;
}

.tx-right {
  display: flex;
  align-items: center;
  gap: 10px;
}

.tx-amount.income { color: var(--income); font-weight: 600; }
.tx-amount.expense { color: var(--expense); font-weight: 600; }

.btn-delete {
  background: none;
  border: none;
  color: var(--muted);
  cursor: pointer;
  font-size: 1rem;
}

.btn-delete:hover {
  color: var(--expense);
}
