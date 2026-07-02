:root {
  --bg: #0f1115;
  --panel: #171a21;
  --panel-2: #1e222b;
  --border: #2a2f3a;
  --text: #e8e9ec;
  --text-dim: #9aa0ac;
  --accent: #ff8a3d;
  --accent-dim: #7a4a29;
  --good: #4fd1a5;
  --warn: #f2c94c;
  --bad: #ef5d5d;
  --mono: "SFMono-Regular", Consolas, "Liberation Mono", Menlo, monospace;
  --sans: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
}

* { box-sizing: border-box; }

html, body {
  padding: 0;
  margin: 0;
  background: var(--bg);
  color: var(--text);
  font-family: var(--sans);
}

a { color: var(--accent); text-decoration: none; }
a:hover { text-decoration: underline; }

.shell {
  max-width: 980px;
  margin: 0 auto;
  padding: 32px 24px 80px;
}

.topbar {
  display: flex;
  align-items: baseline;
  justify-content: space-between;
  margin-bottom: 28px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 16px;
}

.brand {
  font-family: var(--mono);
  font-size: 14px;
  letter-spacing: 0.08em;
  text-transform: uppercase;
  color: var(--text-dim);
}

.brand strong { color: var(--text); }

.nav a {
  margin-left: 20px;
  font-size: 14px;
  color: var(--text-dim);
}

.nav a.active { color: var(--accent); }

h1 {
  font-size: 22px;
  margin: 0 0 4px;
}

.subtitle {
  color: var(--text-dim);
  font-size: 14px;
  margin: 0 0 28px;
}

.panel {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 10px;
  padding: 20px;
  margin-bottom: 20px;
}

.panel h2 {
  font-size: 15px;
  margin: 0 0 14px;
  color: var(--text-dim);
  text-transform: uppercase;
  letter-spacing: 0.06em;
}

.dropzone {
  border: 1px dashed var(--border);
  border-radius: 8px;
  padding: 28px;
  text-align: center;
  color: var(--text-dim);
  cursor: pointer;
  transition: border-color 0.15s;
}

.dropzone:hover, .dropzone.drag {
  border-color: var(--accent);
  color: var(--text);
}

.dropzone input { display: none; }

table {
  width: 100%;
  border-collapse: collapse;
  font-size: 13px;
}

th, td {
  text-align: left;
  padding: 8px 10px;
  border-bottom: 1px solid var(--border);
}

th {
  color: var(--text-dim);
  font-weight: 500;
  text-transform: uppercase;
  font-size: 11px;
  letter-spacing: 0.05em;
}

.role-card {
  background: var(--panel-2);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 16px;
  margin-bottom: 14px;
}

.role-card-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 10px;
}

.role-name {
  font-weight: 600;
  font-size: 15px;
}

.pill {
  background: var(--accent-dim);
  color: var(--accent);
  border-radius: 999px;
  padding: 2px 10px;
  font-size: 12px;
  font-family: var(--mono);
}

label {
  display: block;
  font-size: 12px;
  color: var(--text-dim);
  margin: 10px 0 4px;
}

input[type="text"], textarea {
  width: 100%;
  background: var(--bg);
  border: 1px solid var(--border);
  border-radius: 6px;
  color: var(--text);
  padding: 8px 10px;
  font-family: var(--sans);
  font-size: 13px;
}

textarea { min-height: 90px; resize: vertical; font-family: var(--mono); }

.hint { color: var(--text-dim); font-size: 12px; margin-top: 4px; }

button {
  background: var(--accent);
  color: #1a1200;
  border: none;
  border-radius: 6px;
  padding: 10px 18px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
}

button:disabled { opacity: 0.5; cursor: not-allowed; }

button.secondary {
  background: transparent;
  color: var(--text);
  border: 1px solid var(--border);
}

.status-msg {
  margin-top: 14px;
  font-size: 13px;
  padding: 10px 12px;
  border-radius: 6px;
}

.status-msg.ok { background: rgba(79, 209, 165, 0.1); color: var(--good); }
.status-msg.err { background: rgba(239, 93, 93, 0.1); color: var(--bad); }

.stat-grid {
  display: grid;
  grid-template-columns: repeat(5, 1fr);
  gap: 12px;
  margin-bottom: 24px;
}

.stat-box {
  background: var(--panel);
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 14px;
  text-align: center;
}

.stat-box .num {
  font-family: var(--mono);
  font-size: 22px;
  color: var(--accent);
}

.stat-box .label {
  font-size: 11px;
  color: var(--text-dim);
  text-transform: uppercase;
  letter-spacing: 0.05em;
  margin-top: 4px;
}

.badge {
  font-size: 11px;
  padding: 2px 8px;
  border-radius: 999px;
  font-family: var(--mono);
}

.badge.sent { background: rgba(154,160,172,0.15); color: var(--text-dim); }
.badge.delivered { background: rgba(79,209,165,0.12); color: var(--good); }
.badge.opened { background: rgba(242,201,76,0.15); color: var(--warn); }
.badge.clicked { background: rgba(255,138,61,0.15); color: var(--accent); }
.badge.bounced, .badge.complained { background: rgba(239,93,93,0.15); color: var(--bad); }

.empty-state {
  text-align: center;
  color: var(--text-dim);
  padding: 40px 0;
  font-size: 14px;
}

@media (max-width: 640px) {
  .stat-grid { grid-template-columns: repeat(2, 1fr); }
}
