import React, { useState } from 'react';
import './App.css';
import YearInReview from './components/YearInReview';
import ChartsSection from './components/ChartsSection';
import SocialComparison from './components/SocialComparison';

// API Configuration
const API_URL = 'https://mkdxecufn4hezzmxmtcn3cadma0yhgyh.lambda-url.us-east-1.on.aws';

interface Metrics {
  total_matches: number;
  wins: number;
  losses: number;
  win_rate: number;
  kda: number;
  avg_kills: number;
  avg_deaths: number;
  avg_assists: number;
  avg_gold: number;
}

interface Champion {
  name: string;
  games: number;
  wins: number;
  losses: number;
  win_rate: number;
  avg_kills: number;
  avg_deaths: number;
  avg_assists: number;
  kda: number;
}

interface AnalysisData {
  summoner: {
    game_name: string;
    tag_line: string;
    riot_id: string;
    puuid: string;
  };
  region: string;
  metrics: Metrics;
  champions: Champion[];
  most_played?: Champion;
  highlights: {
    best_game?: {
      champion: string;
      kills: number;
      deaths: number;
      assists: number;
      kda: number;
      win: boolean;
    };
    most_kills_game?: any;
    longest_game?: any;
    max_win_streak: number;
  };
  fun_facts: string[];
  year_in_review?: any;
  message?: string;
}

function App() {
  const [gameName, setGameName] = useState('');
  const [tagLine, setTagLine] = useState('');
  const [region, setRegion] = useState('na1');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<AnalysisData | null>(null);
  const [showReview, setShowReview] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setData(null);

    try {
      console.log('🔍 Fetching from API:', API_URL);
      console.log('📝 Request:', { gameName, tagLine, region });

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          gameName,
          tagLine,
          region,
          match_count: 20
        })
      });

      console.log('📡 Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ API Error:', errorData);
        throw new Error(errorData.error || `HTTP ${response.status}: Failed to analyze summoner`);
      }

      const result = await response.json();
      console.log('✅ Success:', result.summoner?.riot_id);
      console.log('📦 Full response:', result);
      
      // Validate response has required data
      if (!result.summoner || !result.metrics) {
        console.error('❌ Invalid response structure:', result);
        throw new Error('Invalid API response format');
      }
      
      setData(result);
      setShowReview(false); // Reset review view
    } catch (err) {
      console.error('❌ Fetch Error:', err);
      console.error('❌ Error type:', err?.constructor?.name);
      console.error('❌ Error message:', err instanceof Error ? err.message : String(err));
      
      const errorMessage = err instanceof Error ? err.message : 'An error occurred';
      setError(`${errorMessage}. Please check: 1) Summoner name is correct, 2) Tag line is valid (e.g., NA1, KR1), 3) Region matches`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="app">
      <header className="header">
        <div className="container">
          <h1 className="title">🎮 Rift Rewind</h1>
          <p className="subtitle">AI-Powered League of Legends Analytics</p>
        </div>
      </header>

      <main className="main">
        <div className="container">
          <div className="search-card">
            <form onSubmit={handleSubmit}>
              <div className="form-grid">
                <div className="form-group">
                  <label htmlFor="gameName">Summoner Name</label>
                  <input
                    id="gameName"
                    type="text"
                    value={gameName}
                    onChange={(e) => setGameName(e.target.value)}
                    placeholder="e.g., Hide on bush"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="tagLine">Tag Line</label>
                  <input
                    id="tagLine"
                    type="text"
                    value={tagLine}
                    onChange={(e) => setTagLine(e.target.value)}
                    placeholder="e.g., KR1"
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="region">Region</label>
                  <select
                    id="region"
                    value={region}
                    onChange={(e) => setRegion(e.target.value)}
                  >
                    <option value="na1">NA</option>
                    <option value="euw1">EUW</option>
                    <option value="eun1">EUNE</option>
                    <option value="kr">KR</option>
                    <option value="br1">BR</option>
                    <option value="la1">LAN</option>
                    <option value="la2">LAS</option>
                    <option value="jp1">JP</option>
                    <option value="tr1">TR</option>
                    <option value="ru">RU</option>
                  </select>
                </div>
              </div>

              <button type="submit" className="btn-submit" disabled={loading}>
                {loading ? 'Analyzing...' : 'Analyze Matches'}
              </button>
            </form>

            {error && (
              <div className="error-message">
                <strong>Error:</strong> {error}
              </div>
            )}
          </div>

          {loading && (
            <div className="loading-card">
              <div className="spinner"></div>
              <p>Analyzing your matches...</p>
            </div>
          )}

          {data && !showReview && (
            <div className="results-card">
              <div className="summoner-header">
                <h2>{data.summoner.riot_id}</h2>
                <p>{data.region.toUpperCase()} • {data.metrics.total_matches} Matches</p>
              </div>

              <div className="metrics-grid">
                <div className="metric-card">
                  <div className="metric-value">{data.metrics.win_rate}%</div>
                  <div className="metric-label">Win Rate</div>
                </div>

                <div className="metric-card">
                  <div className="metric-value">{data.metrics.wins}/{data.metrics.losses}</div>
                  <div className="metric-label">W/L</div>
                </div>

                <div className="metric-card">
                  <div className="metric-value">{data.metrics.kda}</div>
                  <div className="metric-label">KDA</div>
                </div>

                <div className="metric-card">
                  <div className="metric-value">{data.metrics.avg_kills}</div>
                  <div className="metric-label">Avg Kills</div>
                </div>

                <div className="metric-card">
                  <div className="metric-value">{data.metrics.avg_deaths}</div>
                  <div className="metric-label">Avg Deaths</div>
                </div>

                <div className="metric-card">
                  <div className="metric-value">{data.metrics.avg_assists}</div>
                  <div className="metric-label">Avg Assists</div>
                </div>

                <div className="metric-card">
                  <div className="metric-value">{(data.metrics.avg_gold / 1000).toFixed(1)}k</div>
                  <div className="metric-label">Avg Gold</div>
                </div>
              </div>

              {data.most_played && (
                <div className="champion-section">
                  <h3>Most Played Champion</h3>
                  <div className="champion-highlight">
                    <span className="champion-icon">🏆</span>
                    <div className="champion-info">
                      <div className="champion-name">{data.most_played.name}</div>
                      <div className="champion-stats-inline">
                        {data.most_played.games} games • {data.most_played.win_rate}% WR • {data.most_played.kda} KDA
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {data.champions && data.champions.length > 0 && (
                <ChartsSection champions={data.champions} metrics={data.metrics} />
              )}

              <SocialComparison player1={data} apiUrl={API_URL} />

              <button className="btn-year-review" onClick={() => setShowReview(true)}>
                🎉 See Your Year in Review
              </button>
            </div>
          )}

          {data && showReview && (
            <div>
              <button className="btn-back" onClick={() => setShowReview(false)}>
                ← Back to Stats
              </button>
              <YearInReview data={data} />
            </div>
          )}

          {!data && !loading && !error && (
            <div className="empty-state">
              <h2>Welcome to Rift Rewind</h2>
              <p>Enter your Riot ID to analyze your League of Legends matches</p>
              <div className="features">
                <div className="feature">
                  <span className="icon">📊</span>
                  <span>Match Analytics</span>
                </div>
                <div className="feature">
                  <span className="icon">🎯</span>
                  <span>Performance Metrics</span>
                </div>
                <div className="feature">
                  <span className="icon">🚀</span>
                  <span>Real-time Data</span>
                </div>
              </div>
            </div>
          )}
        </div>
      </main>

      <footer className="footer">
        <p>Powered by AWS Lambda + Riot Games API | Built for DevPost Hackathon</p>
      </footer>
    </div>
  );
}

export default App;
