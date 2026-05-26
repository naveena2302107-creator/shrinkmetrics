import React from 'react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
  BarChart,
  Bar
} from 'recharts';

const COLORS = ['#6366f1', '#f97316', '#10b981', '#a855f7', '#06b6d4', '#ec4899', '#f59e0b'];

const CustomTooltip = ({ active, payload, label }) => {
  if (active && payload && payload.length) {
    return (
      <div style={{
        background: 'rgba(18, 16, 35, 0.95)',
        border: '1px solid var(--border-color)',
        borderRadius: '8px',
        padding: '0.6rem 1rem',
        boxShadow: 'var(--shadow-md)'
      }}>
        <p style={{ margin: 0, fontWeight: 600, fontSize: '0.85rem', color: '#fff' }}>{label}</p>
        <p style={{ margin: '0.2rem 0 0 0', fontSize: '0.85rem', color: 'var(--primary)' }}>
          Clicks: <span style={{ fontWeight: 700 }}>{payload[0].value}</span>
        </p>
      </div>
    );
  }
  return null;
};

const ChartComponent = ({ analytics }) => {
  const { timeline, browsers, operatingSystems, devices } = analytics;

  const hasTimeline = timeline && timeline.length > 0;
  const hasBrowsers = browsers && browsers.length > 0;
  const hasOs = operatingSystems && operatingSystems.length > 0;
  const hasDevices = devices && devices.length > 0;

  if (!hasTimeline && !hasBrowsers && !hasOs && !hasDevices) {
    return (
      <div className="glass-panel" style={{ textAlign: 'center', padding: '3rem' }}>
        <h4 style={{ color: 'var(--text-muted)' }}>No Analytics Recorded Yet</h4>
        <p style={{ fontSize: '0.9rem', color: 'var(--text-muted)', marginTop: '0.5rem' }}>
          Clicks and visitor statistics will appear here once someone visits this link.
        </p>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      {/* 1. Timeline Line Chart */}
      <div className="glass-panel">
        <h3 style={{ marginBottom: '1.5rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <span>Click Activity (Last 30 Days)</span>
        </h3>
        <div style={{ width: '100%', height: 300 }}>
          {hasTimeline ? (
            <ResponsiveContainer>
              <LineChart data={timeline} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.8}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                <XAxis 
                  dataKey="date" 
                  stroke="var(--text-muted)" 
                  fontSize={12} 
                  tickLine={false} 
                />
                <YAxis 
                  stroke="var(--text-muted)" 
                  fontSize={12} 
                  tickLine={false} 
                  allowDecimals={false}
                />
                <Tooltip content={<CustomTooltip />} />
                <Line 
                  type="monotone" 
                  dataKey="clicks" 
                  stroke="var(--primary)" 
                  strokeWidth={3} 
                  dot={{ r: 5, fill: 'var(--primary)', strokeWidth: 2 }} 
                  activeDot={{ r: 8 }} 
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
              No click timeline data available
            </div>
          )}
        </div>
      </div>

      {/* Grid of Breakdowns */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
        gap: '1.5rem'
      }}>
        {/* 2. Devices Breakdown */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '1.5rem' }}>Device Breakdown</h3>
          <div style={{ width: '100%', height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {hasDevices ? (
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={devices}
                    cx="50%"
                    cy="50%"
                    innerRadius={55}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {devices.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} clicks`, 'Clicks']} />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>No device data</div>
            )}
          </div>
        </div>

        {/* 3. Browsers Breakdown */}
        <div className="glass-panel">
          <h3 style={{ marginBottom: '1.5rem' }}>Browser Breakdown</h3>
          <div style={{ width: '100%', height: 220, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            {hasBrowsers ? (
              <ResponsiveContainer>
                <PieChart>
                  <Pie
                    data={browsers}
                    cx="50%"
                    cy="50%"
                    innerRadius={0}
                    outerRadius={70}
                    label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                    labelLine={false}
                    dataKey="value"
                  >
                    {browsers.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value) => [`${value} clicks`, 'Clicks']} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ color: 'var(--text-muted)' }}>No browser data</div>
            )}
          </div>
        </div>

        {/* 4. OS Breakdown */}
        <div className="glass-panel" style={{ gridColumn: 'span 1' }}>
          <h3 style={{ marginBottom: '1.5rem' }}>Operating Systems</h3>
          <div style={{ width: '100%', height: 220 }}>
            {hasOs ? (
              <ResponsiveContainer>
                <BarChart data={operatingSystems} layout="vertical" margin={{ top: 10, right: 30, left: 10, bottom: 5 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" horizontal={false} />
                  <XAxis type="number" stroke="var(--text-muted)" fontSize={12} tickLine={false} allowDecimals={false} />
                  <YAxis dataKey="name" type="category" stroke="var(--text-muted)" fontSize={12} tickLine={false} />
                  <Tooltip formatter={(value) => [`${value} clicks`, 'Clicks']} />
                  <Bar dataKey="value" fill="var(--primary)" radius={[0, 4, 4, 0]}>
                    {operatingSystems.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[(index + 2) % COLORS.length]} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div style={{ height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-muted)' }}>
                No OS data
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ChartComponent;
