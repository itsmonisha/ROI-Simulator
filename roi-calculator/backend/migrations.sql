-- migrations.sql
-- SQLite schema for ROI Calculator scenarios

CREATE TABLE IF NOT EXISTS scenarios (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scenario_name TEXT NOT NULL,
    monthly_invoice_volume INTEGER NOT NULL,
    num_ap_staff INTEGER NOT NULL,
    avg_hours_per_invoice REAL NOT NULL,
    hourly_wage REAL NOT NULL,
    error_rate_manual REAL NOT NULL,
    error_cost REAL NOT NULL,
    time_horizon_months INTEGER NOT NULL,
    one_time_implementation_cost REAL DEFAULT 0,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
);

-- Optional: Table to store generated reports and emails (for lead capture)
CREATE TABLE IF NOT EXISTS reports (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    scenario_id INTEGER,
    email TEXT NOT NULL,
    report_url TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (scenario_id) REFERENCES scenarios(id)
);