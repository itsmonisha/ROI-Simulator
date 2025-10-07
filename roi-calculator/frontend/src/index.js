import React, { useState, useEffect } from "react";

const initialInputs = {
    scenario_name: "",
    monthly_invoice_volume: 2000,
    num_ap_staff: 3,
    avg_hours_per_invoice: 0.17,
    hourly_wage: 30,
    error_rate_manual: 0.5,
    error_cost: 100,
    time_horizon_months: 36,
    one_time_implementation_cost: 50000,
};

function InputField({ label, name, value, onChange, type = "number", min = 0 }) {
    return (
        <div style={{ marginBottom: 12 }}>
            <label>
                {label}:{" "}
                <input
                    type={type}
                    name={name}
                    value={value}
                    min={min}
                    onChange={onChange}
                    style={{ width: 120 }}
                />
            </label>
        </div>
    );
}

function App() {
    const [inputs, setInputs] = useState(initialInputs);
    const [results, setResults] = useState(null);
    const [scenarios, setScenarios] = useState([]);
    const [selectedScenario, setSelectedScenario] = useState("");
    const [email, setEmail] = useState("");
    const [reportLink, setReportLink] = useState("");

    // Live simulation
    useEffect(() => {
        async function simulate() {
            const res = await fetch("/api/simulate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify(inputs),
            });
            setResults(await res.json());
        }
        simulate();
    }, [inputs]);

    // Load scenarios
    useEffect(() => {
        fetch("/api/scenarios")
            .then((r) => r.json())
            .then(setScenarios);
    }, []);

    function handleInput(e) {
        const { name, value } = e.target;
        setInputs((prev) => ({
            ...prev,
            [name]: name === "scenario_name" ? value : Number(value),
        }));
    }

    function saveScenario() {
        fetch("/api/scenarios", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(inputs),
        }).then(() => {
            fetch("/api/scenarios")
                .then((r) => r.json())
                .then(setScenarios);
        });
    }

    function loadScenario(id) {
        fetch(`/api/scenarios/${id}`)
            .then((r) => r.json())
            .then((data) => {
                setInputs(data.inputs);
                setSelectedScenario(id);
            });
    }

    function deleteScenario(id) {
        fetch(`/api/scenarios/${id}`, { method: "DELETE" }).then(() => {
            fetch("/api/scenarios")
                .then((r) => r.json())
                .then(setScenarios);
            setSelectedScenario("");
        });
    }

    function generateReport() {
        fetch("/api/report/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...inputs, email }),
        })
            .then((r) => r.json())
            .then((data) => setReportLink(data.link));
    }

    return (
        <div style={{ maxWidth: 600, margin: "40px auto", fontFamily: "sans-serif" }}>
            <h2>Invoicing ROI Simulator</h2>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                    saveScenario();
                }}
            >
                <InputField
                    label="Scenario Name"
                    name="scenario_name"
                    value={inputs.scenario_name}
                    onChange={handleInput}
                    type="text"
                />
                <InputField
                    label="Monthly Invoice Volume"
                    name="monthly_invoice_volume"
                    value={inputs.monthly_invoice_volume}
                    onChange={handleInput}
                />
                <InputField
                    label="Number of AP Staff"
                    name="num_ap_staff"
                    value={inputs.num_ap_staff}
                    onChange={handleInput}
                />
                <InputField
                    label="Avg Hours per Invoice"
                    name="avg_hours_per_invoice"
                    value={inputs.avg_hours_per_invoice}
                    onChange={handleInput}
                />
                <InputField
                    label="Hourly Wage"
                    name="hourly_wage"
                    value={inputs.hourly_wage}
                    onChange={handleInput}
                />
                <InputField
                    label="Manual Error Rate (%)"
                    name="error_rate_manual"
                    value={inputs.error_rate_manual}
                    onChange={handleInput}
                />
                <InputField
                    label="Error Cost"
                    name="error_cost"
                    value={inputs.error_cost}
                    onChange={handleInput}
                />
                <InputField
                    label="Time Horizon (months)"
                    name="time_horizon_months"
                    value={inputs.time_horizon_months}
                    onChange={handleInput}
                />
                <InputField
                    label="One-time Implementation Cost"
                    name="one_time_implementation_cost"
                    value={inputs.one_time_implementation_cost}
                    onChange={handleInput}
                />
                <button type="submit" style={{ marginTop: 10 }}>
                    Save Scenario
                </button>
            </form>

            <div style={{ margin: "24px 0" }}>
                <h3>Saved Scenarios</h3>
                <ul>
                    {scenarios.map((sc) => (
                        <li key={sc.id} style={{ marginBottom: 6 }}>
                            <button onClick={() => loadScenario(sc.id)}>
                                Load
                            </button>{" "}
                            <b>{sc.inputs.scenario_name}</b>
                            <button
                                onClick={() => deleteScenario(sc.id)}
                                style={{ marginLeft: 8, color: "red" }}
                            >
                                Delete
                            </button>
                        </li>
                    ))}
                </ul>
            </div>

            <div style={{ background: "#f9f9f9", padding: 16, borderRadius: 8 }}>
                <h3>Simulation Results</h3>
                {results ? (
                    <ul>
                        <li>
                            <b>Monthly Savings:</b> ${results.monthly_savings.toLocaleString()}
                        </li>
                        <li>
                            <b>Payback Period:</b> {results.payback_months.toFixed(1)} months
                        </li>
                        <li>
                            <b>ROI ({inputs.time_horizon_months} months):</b>{" "}
                            {results.roi_percentage.toFixed(1)}%
                        </li>
                        <li>
                            <b>Cumulative Savings:</b> ${results.cumulative_savings.toLocaleString()}
                        </li>
                    </ul>
                ) : (
                    <span>Calculating...</span>
                )}
            </div>

            <div style={{ marginTop: 32 }}>
                <h3>Download Report</h3>
                <input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    style={{ width: 220, marginRight: 8 }}
                />
                <button onClick={generateReport} disabled={!email}>
                    Generate Report
                </button>
                {reportLink && (
                    <div style={{ marginTop: 12 }}>
                        <a href={reportLink} target="_blank" rel="noopener noreferrer">
                            Download Report
                        </a>
                    </div>
                )}
            </div>
        </div>
    );
}

export default App;