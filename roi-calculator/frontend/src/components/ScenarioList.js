import React, { useEffect, useState } from "react";

// ScenarioList: lists saved scenarios, allows load/delete
export default function ScenarioList({ onLoadScenario, onDeleteScenario }) {
    const [scenarios, setScenarios] = useState([]);
    const [loading, setLoading] = useState(false);

    // Fetch scenarios from backend
    useEffect(() => {
        setLoading(true);
        fetch("/scenarios")
            .then((res) => res.json())
            .then((data) => {
                setScenarios(data || []);
                setLoading(false);
            })
            .catch(() => setLoading(false));
    }, []);

    const handleLoad = (id) => {
        if (onLoadScenario) onLoadScenario(id);
    };

    const handleDelete = (id) => {
        if (!window.confirm("Delete this scenario?")) return;
        fetch(`/scenarios/${id}`, { method: "DELETE" })
            .then(() => {
                setScenarios((prev) => prev.filter((s) => s.id !== id));
                if (onDeleteScenario) onDeleteScenario(id);
            })
            .catch(() => {});
    };

    if (loading) return <div>Loading scenarios...</div>;
    if (!scenarios.length) return <div>No saved scenarios.</div>;

    return (
        <div>
            <h3>Saved Scenarios</h3>
            <ul style={{ listStyle: "none", padding: 0 }}>
                {scenarios.map((s) => (
                    <li key={s.id} style={{ marginBottom: 8 }}>
                        <strong>{s.scenario_name}</strong>
                        <button
                            style={{ marginLeft: 12 }}
                            onClick={() => handleLoad(s.id)}
                        >
                            Load
                        </button>
                        <button
                            style={{ marginLeft: 6, color: "red" }}
                            onClick={() => handleDelete(s.id)}
                        >
                            Delete
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}</div>