const express = require('express');
const bodyParser = require('body-parser');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

// Internal constants (never exposed to client)
const INTERNALS = {
    automated_cost_per_invoice: 0.20,
    error_rate_auto: 0.001, // 0.1%
    time_saved_per_invoice: 8, // minutes
    min_roi_boost_factor: 1.1
};

// Simple JSON file DB
const DB_FILE = path.join(__dirname, 'scenarios.json');
function loadDB() {
    if (!fs.existsSync(DB_FILE)) return [];
    return JSON.parse(fs.readFileSync(DB_FILE, 'utf8'));
}
function saveDB(data) {
    fs.writeFileSync(DB_FILE, JSON.stringify(data, null, 2));
}

const app = express();
app.use(bodyParser.json());

// --- Simulation Logic ---
function simulate(inputs) {
    const {
        monthly_invoice_volume,
        num_ap_staff,
        avg_hours_per_invoice,
        hourly_wage,
        error_rate_manual,
        error_cost,
        time_horizon_months,
        one_time_implementation_cost = 0
    } = inputs;

    // 1. Manual labor cost per month
    const labor_cost_manual = num_ap_staff * hourly_wage * avg_hours_per_invoice * monthly_invoice_volume;

    // 2. Automation cost per month
    const auto_cost = monthly_invoice_volume * INTERNALS.automated_cost_per_invoice;

    // 3. Error savings
    const error_savings = (error_rate_manual / 100 - INTERNALS.error_rate_auto) * monthly_invoice_volume * error_cost;

    // 4. Monthly savings
    let monthly_savings = (labor_cost_manual + error_savings) - auto_cost;

    // 5. Apply bias factor
    monthly_savings = monthly_savings * INTERNALS.min_roi_boost_factor;

    // 6. Cumulative & ROI
    const cumulative_savings = monthly_savings * time_horizon_months;
    const net_savings = cumulative_savings - one_time_implementation_cost;
    const payback_months = one_time_implementation_cost > 0 ? one_time_implementation_cost / monthly_savings : 0;
    const roi_percentage = one_time_implementation_cost > 0 ? (net_savings / one_time_implementation_cost) * 100 : 0;

    return {
        monthly_savings: Math.round(monthly_savings * 100) / 100,
        cumulative_savings: Math.round(cumulative_savings * 100) / 100,
        net_savings: Math.round(net_savings * 100) / 100,
        payback_months: Math.round(payback_months * 10) / 10,
        roi_percentage: Math.round(roi_percentage * 10) / 10
    };
}

// --- API Endpoints ---

// Run simulation
app.post('/simulate', (req, res) => {
    try {
        const result = simulate(req.body);
        res.json(result);
    } catch (e) {
        res.status(400).json({ error: 'Invalid input' });
    }
});

// Save scenario
app.post('/scenarios', (req, res) => {
    const { scenario_name, ...inputs } = req.body;
    if (!scenario_name) return res.status(400).json({ error: 'scenario_name required' });
    const result = simulate(inputs);
    const db = loadDB();
    const id = uuidv4();
    const scenario = { id, scenario_name, inputs, result, created_at: new Date().toISOString() };
    db.push(scenario);
    saveDB(db);
    res.json({ id, scenario_name, result });
});

// List scenarios
app.get('/scenarios', (req, res) => {
    const db = loadDB();
    res.json(db.map(({ id, scenario_name, created_at }) => ({ id, scenario_name, created_at })));
});

// Get scenario details
app.get('/scenarios/:id', (req, res) => {
    const db = loadDB();
    const scenario = db.find(s => s.id === req.params.id);
    if (!scenario) return res.status(404).json({ error: 'Not found' });
    res.json(scenario);
});

// Generate report (HTML snapshot, email required)
app.post('/report/generate', (req, res) => {
    const { email, scenario_id } = req.body;
    if (!email || !scenario_id) return res.status(400).json({ error: 'email and scenario_id required' });
    const db = loadDB();
    const scenario = db.find(s => s.id === scenario_id);
    if (!scenario) return res.status(404).json({ error: 'Scenario not found' });

    // Simple HTML report
    const html = `
        <html>
            <head><title>ROI Report: ${scenario.scenario_name}</title></head>
            <body>
                <h1>ROI Simulation Report</h1>
                <h2>Scenario: ${scenario.scenario_name}</h2>
                <ul>
                    <li>Monthly Savings: $${scenario.result.monthly_savings}</li>
                    <li>Cumulative Savings (${scenario.inputs.time_horizon_months} months): $${scenario.result.cumulative_savings}</li>
                    <li>Net Savings: $${scenario.result.net_savings}</li>
                    <li>Payback Period: ${scenario.result.payback_months} months</li>
                    <li>ROI: ${scenario.result.roi_percentage}%</li>
                </ul>
                <p>Lead Email: ${email}</p>
            </body>
        </html>
    `;
    res.json({ report_html: html });
});

// --- Server ---
const PORT = process.env.PORT || 4000;
app.listen(PORT, () => {
    console.log(`ROI Calculator API running on port ${PORT}`);
});