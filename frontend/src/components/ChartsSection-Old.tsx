import React from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar
} from 'recharts';
import './ChartsSection.css';

interface ChartsSectionProps {
  champions: Array<{
    name: string;
    games: number;
    win_rate: number;
    kda: number;
  }>;
  metrics: {
    avg_kills: number;
    avg_deaths: number;
    avg_assists: number;
    win_rate: number;
    kda: number;
  };
}

const ChartsSection: React.FC<ChartsSectionProps> = ({ champions, metrics }) => {
  // Prepare champion data for bar chart
  const championData = champions.slice(0, 5).map(champ => ({
    name: champ.name.length > 10 ? champ.name.slice(0, 10) + '...' : champ.name,
    games: champ.games,
    winRate: champ.win_rate
  }));

  // Prepare radar chart data (normalized to 0-100 scale)
  const performanceData = [
    {
      metric: 'Win Rate',
      value: metrics.win_rate,
      fullMark: 100
    },
    {
      metric: 'KDA',
      value: Math.min((metrics.kda / 5) * 100, 100), // Normalize KDA (5.0 = 100%)
      fullMark: 100
    },
    {
      metric: 'Kills',
      value: Math.min((metrics.avg_kills / 15) * 100, 100), // Normalize (15 kills = 100%)
      fullMark: 100
    },
    {
      metric: 'Survival',
      value: Math.min((10 / Math.max(metrics.avg_deaths, 1)) * 100, 100), // Inverse deaths
      fullMark: 100
    },
    {
      metric: 'Support',
      value: Math.min((metrics.avg_assists / 15) * 100, 100), // Normalize (15 assists = 100%)
      fullMark: 100
    }
  ];

  return (
    <div className="charts-section">
      <h3 className="charts-title">📊 Performance Visualizations</h3>

      <div className="charts-grid">
        {/* Champion Play Rate Chart */}
        <div className="chart-card">
          <h4 className="chart-title">Top Champions by Games Played</h4>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={championData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip
                contentStyle={{
                  background: 'white',
                  border: '2px solid #667eea',
                  borderRadius: '10px',
                  padding: '10px'
                }}
              />
              <Bar dataKey="games" fill="#667eea" radius={[10, 10, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Performance Radar Chart */}
        <div className="chart-card">
          <h4 className="chart-title">Performance Profile</h4>
          <ResponsiveContainer width="100%" height={300}>
            <RadarChart data={performanceData}>
              <PolarGrid />
              <PolarAngleAxis dataKey="metric" />
              <PolarRadiusAxis angle={90} domain={[0, 100]} />
              <Radar
                name="Performance"
                dataKey="value"
                stroke="#667eea"
                fill="#667eea"
                fillOpacity={0.6}
              />
              <Tooltip
                contentStyle={{
                  background: 'white',
                  border: '2px solid #667eea',
                  borderRadius: '10px',
                  padding: '10px'
                }}
              />
            </RadarChart>
          </ResponsiveContainer>
        </div>

        {/* Champion Win Rate Chart */}
        <div className="chart-card full-width">
          <h4 className="chart-title">Champion Win Rates</h4>
          <ResponsiveContainer width="100%" height={250}>
            <BarChart data={championData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis type="number" domain={[0, 100]} />
              <YAxis dataKey="name" type="category" width={100} />
              <Tooltip
                contentStyle={{
                  background: 'white',
                  border: '2px solid #667eea',
                  borderRadius: '10px',
                  padding: '10px'
                }}
                formatter={(value: number) => `${value}%`}
              />
              <Bar dataKey="winRate" fill="#764ba2" radius={[0, 10, 10, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default ChartsSection;
