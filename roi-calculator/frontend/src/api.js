/**
 * API client for Invoicing ROI Simulator frontend.
 * Provides functions to interact with backend REST API.
 */

const API_BASE = '/api'; // Adjust if backend is hosted elsewhere

// Run simulation and get results
export async function simulate(inputs) {
    const res = await fetch(`${API_BASE}/simulate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(inputs),
    });
    if (!res.ok) throw new Error('Simulation failed');
    return await res.json();
}

// Save a scenario
export async function saveScenario(scenario) {
    const res = await fetch(`${API_BASE}/scenarios`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(scenario),
    });
    if (!res.ok) throw new Error('Save failed');
    return await res.json();
}

// List all scenarios
export async function listScenarios() {
    const res = await fetch(`${API_BASE}/scenarios`);
    if (!res.ok) throw new Error('List failed');
    return await res.json();
}

// Get scenario details by ID
export async function getScenario(id) {
    const res = await fetch(`${API_BASE}/scenarios/${encodeURIComponent(id)}`);
    if (!res.ok) throw new Error('Fetch failed');
    return await res.json();
}

// Generate report (PDF/HTML) - requires email
export async function generateReport({ scenarioId, email }) {
    const res = await fetch(`${API_BASE}/report/generate`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ scenarioId, email }),
    });
    if (!res.ok) throw new Error('Report generation failed');
    return await res.json(); // Should include download link or file data
}