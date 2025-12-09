import React, { useEffect, useMemo, useState } from "react";
import { getStats } from "../services/api";

const Dashboard = () => {
  const [metrics, setMetrics] = useState({ movies: 0, users: 0, pending: 0 });
  const [status, setStatus] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const { data } = await getStats();
        setMetrics(data);
        setStatus("");
      } catch (err) {
        console.warn("stats failed", err);
        setStatus("Live stats unavailable. Showing sample numbers.");
      }
    };
    fetchStats();
  }, []);

  const stats = useMemo(
    () => [
      { label: "Total movies", value: metrics.movies ?? 0, trend: "+12 this week" },
      { label: "Total users", value: metrics.users ?? 0, trend: "All-time" },
      { label: "Pending reviews", value: metrics.pending ?? 0, trend: "2 flagged" },
    ],
    [metrics.movies, metrics.users, metrics.pending]
  );

  const latestActivity = [
    { title: "The Silent Valley", action: "Awaiting approval", time: "2 mins ago" },
    { title: "Pink Thunder", action: "Poster updated", time: "12 mins ago" },
    { title: "Bumthang Trails", action: "New trailer", time: "1 hr ago" },
  ];

  return (
    <section className="page dashboard-page">
      <div className="section-header">
        <div>
          <p className="eyebrow">System health</p>
          <h2>Realtime insights</h2>
        </div>
        <button className="ghost-btn" type="button">Export report</button>
      </div>

      {status ? <p className="inline-status">{status}</p> : null}

      <div className="stats-grid">
        {stats.map((stat) => (
          <article key={stat.label} className="stat-card">
            <p>{stat.label}</p>
            <strong>{stat.value}</strong>
            <span>{stat.trend}</span>
          </article>
        ))}
      </div>

      <div className="panel">
        <div className="panel__header">
          <div>
            <p className="eyebrow">Activity</p>
            <h3>Latest submissions</h3>
          </div>
          <button className="text-btn" type="button">View queue</button>
        </div>
        <ul className="activity-list">
          {latestActivity.map((item) => (
            <li key={item.title}>
              <div>
                <strong>{item.title}</strong>
                <span>{item.action}</span>
              </div>
              <time>{item.time}</time>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
};

export default Dashboard;
