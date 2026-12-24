import React, { useState, useMemo } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
} from "recharts";

function App() {
  const [query, setQuery] = useState("");
  const [summary, setSummary] = useState("");
  const [chart, setChart] = useState(null);
  const [table, setTable] = useState([]);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!query.trim()) return;

    setLoading(true);
    setErrorMsg("");
    setSummary("");
    setChart(null);
    setTable([]);

    try {
      const response = await fetch("http://127.0.0.1:8000/api/analyze/", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }), // matches backend: request.data.get("query")
      });

      if (!response.ok) {
        const text = await response.text();
        console.error("Bad response : ", response.status, text);
        throw new Error("Server error");
      }

      const data = await response.json();

      setSummary(data.summary || "");
      setChart(data.chart || null);
      setTable(data.table || []);
    } catch (err) {
      console.error("Error calling backend:", err);
      setErrorMsg("Error connecting to backend.");
    } finally {
      setLoading(false);
    }
  };

  // Transform backend chart format → Recharts format
  const chartData = useMemo(() => {
    if (!chart || !chart.labels || !chart.datasets) return [];
    return chart.labels.map((label, index) => {
      const point = { label };
      chart.datasets.forEach((ds) => {
        point[ds.label] = ds.data[index];
      });
      return point;
    });
  }, [chart]);

  return (
    <div className="container py-4">
      <h2 className="mb-4 text-center">Real Estate Analysis Chatbot</h2>

      {/* Query input */}
      <form onSubmit={handleSubmit} className="mb-4">
        <div className="input-group">
          <input
            type="text"
            className="form-control"
            placeholder='Try: "Analyze Wakad", "Compare Aundh and Ambegaon"'
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
          <button className="btn btn-primary" type="submit" disabled={loading}>
            {loading ? "Analyzing..." : "Analyze"}
          </button>
        </div>
      </form>

      {errorMsg && (
        <div className="alert alert-danger" role="alert">
          {errorMsg}
        </div>
      )}

      {/* Summary */}
      {summary && (
        <div className="card mb-4">
          <div className="card-header">Summary</div>
          <div className="card-body">
            <p className="mb-0">{summary}</p>
          </div>
        </div>
      )}

      {/* Chart */}
      {chart && chartData.length > 0 && (
        <div className="card mb-4">
          <div className="card-header">Chart</div>
          <div className="card-body" style={{ height: 350 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" />
                <XAxis dataKey="label" />
                <YAxis />
                <Tooltip />
                <Legend />
                {chart.datasets.map((ds) => (
                  <Line
                    key={ds.label}
                    type="monotone"
                    dataKey={ds.label}
                    dot={false}
                  />
                ))}
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Table */}
      {table && table.length > 0 && (
        <div className="card mb-4">
          <div className="card-header">Data Table</div>
          <div className="card-body table-responsive">
            <table className="table table-striped table-bordered mb-0">
              <thead>
                <tr>
                  {Object.keys(table[0]).map((col) => (
                    <th key={col}>{col.toUpperCase()}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {table.map((row, idx) => (
                  <tr key={idx}>
                    {Object.keys(table[0]).map((col) => (
                      <td key={col}>{row[col]}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {!loading && !summary && !chart && table.length === 0 && (
        <p className="text-muted text-center">
          Start by typing something like <strong>"Analyze Wakad"</strong>.
        </p>
      )}
    </div>
  );
}

export default App;
