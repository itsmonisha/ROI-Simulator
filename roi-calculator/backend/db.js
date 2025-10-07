const path = require('path');
const fs = require('fs');

const DB_FILE = path.join(__dirname, 'scenarios.json');

// Helper to load scenarios from file
function loadScenarios() {
    if (!fs.existsSync(DB_FILE)) return [];
    const raw = fs.readFileSync(DB_FILE, 'utf8');
    try {
        return JSON.parse(raw);
    } catch {
        return [];
    }
}

// Helper to save scenarios to file
function saveScenarios(scenarios) {
    fs.writeFileSync(DB_FILE, JSON.stringify(scenarios, null, 2));
}

// CRUD operations
module.exports = {
    // List all scenarios
    list: () => loadScenarios(),

    // Get scenario by id
    get: (id) => loadScenarios().find(s => s.id === id),

    // Save new scenario
    save: (scenario) => {
        const scenarios = loadScenarios();
        scenarios.push(scenario);
        saveScenarios(scenarios);
        return scenario;
    },

    // Delete scenario by id
    delete: (id) => {
        let scenarios = loadScenarios();
        scenarios = scenarios.filter(s => s.id !== id);
        saveScenarios(scenarios);
    }
};