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

function App() {
    const [inputs, setInputs] = useState(initialInputs);
    const [results, setResults] = useState(null);
    const [scenarios, setScenarios] = useState([]);
    const [selectedScenario, setSelectedScenario] = useState(null);
    const [email, setEmail] = useState("");
    const [reportUrl, setReportUrl] = useState("");

    // Fetch scenarios on load
    useEffect(() => {
        fetch("/scenarios")
            .then((res) => res.json())
            .then(setScenarios)
            .catch(() => {});
    }, []);

    // Run simulation when inputs change
    useEffect(() => {
        fetch("/simulate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(inputs),
        })
            .then((res) => res.json())
            .then(setResults)
            .catch(() => setResults(null));
    }, [inputs]);

    // Handle input changes
    const handleChange = (e) => {
        const { name, value } = e.target;
        setInputs((prev) => ({
            ...prev,
            [name]: name === "scenario_name" ? value : Number(value),
        }));
    };

    // Save scenario
    const handleSave = () => {
        fetch("/scenarios", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(inputs),
        })
            .then((res) => res.json())
            .then((saved) => {
                setScenarios((prev) => [...prev, saved]);
            });
    };

    // Load scenario
    const handleLoad = (id) => {
        fetch(`/scenarios/${id}`)
            .then((res) => res.json())
            .then((data) => {
                setInputs(data.inputs);
                setSelectedScenario(id);
            });
    };

    // Delete scenario
    const handleDelete = (id) => {
        fetch(`/scenarios/${id}`, { method: "DELETE" })
            .then(() => {
                setScenarios((prev) => prev.filter((s) => s.id !== id));
                if (selectedScenario === id) setSelectedScenario(null);
            });
    };

    // Generate report
    const handleReport = () => {
        fetch("/report/generate", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ ...inputs, email }),
        })
            .then((res) => res.json())
            .then((data) => setReportUrl(data.url));
    };

    return (
        <div style={{ maxWidth: 600, margin: "auto", padding: 24 }}>
            <h2>Invoicing ROI Simulator</h2>
            <form
                onSubmit={(e) => {
                    e.preventDefault();
                }}
                style={{ marginBottom: 24 }}
            >
                {Object.entries(initialInputs).map(([key, def]) => (
                    <div key={key} style={{ marginBottom: 12 }}>
                        <label>
                            {key.replace(/_/g, " ")}:
                            <input
                                type={typeof def === "number" ? "number" : "text"}
                                name={key}
                                value={inputs[key]}
                                onChange={handleChange}
                                step="any"
                                style={{ marginLeft: 8, width: 120 }}
                            />
                        </label>
                    </div>
                ))}
                <button type="button" onClick={handleSave}>
                    Save Scenario
                </button>
            </form>

            <h3>Saved Scenarios</h3>
            <ul>
                {scenarios.map((s) => (
                    <li key={s.id}>
                        <button onClick={() => handleLoad(s.id)}>{s.inputs.scenario_name}</button>
                        <button onClick={() => handleDelete(s.id)} style={{ marginLeft: 8 }}>
                            Delete
                        </button>
                    </li>
                ))}
            </ul>

            <h3>Simulation Results</h3>
            {results ? (
                <div>
                    <div>Monthly Savings: <b>${results.monthly_savings.toLocaleString()}</b></div>
                    <div>Payback (months): <b>{results.payback_months.toFixed(1)}</b></div>
                    <div>ROI ({inputs.time_horizon_months} months): <b>{results.roi_percentage.toFixed(1)}%</b></div>
                </div>
            ) : (
                <div>Enter inputs to see results.</div>
            )}

            <h3>Download Report</h3>
            <input
                type="email"
                placeholder="Enter your email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                style={{ marginRight: 8 }}
            />
            <button type="button" onClick={handleReport} disabled={!email}>
                Generate Report
            </button>
            {reportUrl && (
                <div>
                    <a href={reportUrl} target="_blank" rel="noopener noreferrer">
                        Download Report
                    </a>
                </div>
            )}
        </div>
    );
}

export default App;</div></li></div></form></div>