import React, { useState } from 'react';
import './SocialComparison.css';

interface Player {
  summoner: {
    riot_id: string;
  };
  metrics: {
    total_matches: number;
    win_rate: number;
    kda: number;
    avg_kills: number;
    avg_deaths: number;
    avg_assists: number;
  };
  most_played?: {
    name: string;
    games: number;
    win_rate: number;
  };
  highlights: {
    max_win_streak: number;
  };
}

interface SocialComparisonProps {
  player1: Player;
  apiUrl: string;
}

const SocialComparison: React.FC<SocialComparisonProps> = ({ player1, apiUrl }) => {
  const [friendName, setFriendName] = useState('');
  const [friendTag, setFriendTag] = useState('');
  const [friendRegion, setFriendRegion] = useState('na1');
  const [player2, setPlayer2] = useState<Player | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const handleCompare = async () => {
    if (!friendName.trim()) {
      setError('Please enter friend\'s name');
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameName: friendName,
          tagLine: friendTag || 'NA1',
          region: friendRegion,
          match_count: 20
        })
      });

      if (!response.ok) {
        throw new Error('Failed to fetch friend data');
      }

      const data = await response.json();
      setPlayer2(data);
      setShowComparison(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load friend');
    } finally {
      setLoading(false);
    }
  };

  const calculateCompatibility = () => {
    if (!player2) return 0;
    
    // Compatibility based on playstyle similarity
    const kdaDiff = Math.abs(player1.metrics.kda - player2.metrics.kda);
    const wrDiff = Math.abs(player1.metrics.win_rate - player2.metrics.win_rate);
    const killsDiff = Math.abs(player1.metrics.avg_kills - player2.metrics.avg_kills);
    
    // Lower difference = higher compatibility
    const kdaScore = Math.max(0, 100 - (kdaDiff * 20));
    const wrScore = Math.max(0, 100 - (wrDiff));
    const killsScore = Math.max(0, 100 - (killsDiff * 10));
    
    return Math.round((kdaScore + wrScore + killsScore) / 3);
  };

  const getCompatibilityMessage = (score: number) => {
    if (score >= 80) return '🔥 Perfect Duo! Your playstyles complement each other!';
    if (score >= 60) return '✨ Great Match! You\'d make a solid team!';
    if (score >= 40) return '👍 Good Pair! Some synergy potential!';
    return '🎮 Different Styles! But variety can be fun!';
  };

  const compareMetric = (metric1: number, metric2: number, higherIsBetter = true) => {
    const diff = metric1 - metric2;
    if (Math.abs(diff) < 0.1) return { result: 'tie', text: 'Tied!' };
    
    const winner = higherIsBetter ? (diff > 0 ? 1 : 2) : (diff < 0 ? 1 : 2);
    return {
      result: winner === 1 ? 'win' : 'lose',
      text: `${Math.abs(diff).toFixed(1)} ${higherIsBetter ? 'higher' : 'lower'}`
    };
  };

  if (!showComparison) {
    return (
      <div className="social-comparison-widget">
        <div className="comparison-header">
          <h3>👥 Compare with a Friend</h3>
          <p>See how you stack up against another player!</p>
        </div>

        <div className="friend-input-form">
          <div className="input-row">
            <input
              type="text"
              placeholder="Friend's Game Name"
              value={friendName}
              onChange={(e) => setFriendName(e.target.value)}
              className="friend-input"
            />
            <input
              type="text"
              placeholder="Tag (e.g. NA1)"
              value={friendTag}
              onChange={(e) => setFriendTag(e.target.value)}
              className="friend-tag-input"
            />
          </div>

          <div className="input-row">
            <select
              value={friendRegion}
              onChange={(e) => setFriendRegion(e.target.value)}
              className="region-select"
            >
              <option value="na1">North America</option>
              <option value="euw1">Europe West</option>
              <option value="eun1">Europe Nordic & East</option>
              <option value="kr">Korea</option>
              <option value="br1">Brazil</option>
              <option value="jp1">Japan</option>
              <option value="la1">Latin America North</option>
              <option value="la2">Latin America South</option>
              <option value="tr1">Turkey</option>
            </select>

            <button
              onClick={handleCompare}
              disabled={loading}
              className="compare-btn"
            >
              {loading ? '⏳ Loading...' : '🔍 Compare'}
            </button>
          </div>

          {error && <div className="error-message">{error}</div>}
        </div>
      </div>
    );
  }

  if (!player2) return null;

  const compatibility = calculateCompatibility();

  return (
    <div className="social-comparison-full">
      <div className="comparison-header">
        <h3>👥 Player Comparison</h3>
        <button 
          className="close-comparison"
          onClick={() => {
            setShowComparison(false);
            setPlayer2(null);
            setFriendName('');
            setFriendTag('');
          }}
        >
          ✕ Close
        </button>
      </div>

      {/* Compatibility Score */}
      <div className="compatibility-card">
        <div className="compatibility-score">
          <div className="score-circle">
            <div className="score-number">{compatibility}%</div>
            <div className="score-label">Duo Score</div>
          </div>
        </div>
        <p className="compatibility-message">{getCompatibilityMessage(compatibility)}</p>
      </div>

      {/* Head-to-Head Comparison */}
      <div className="comparison-grid">
        {/* Player Names */}
        <div className="player-header player-1">
          <h4>{player1.summoner.riot_id}</h4>
          <p className="player-label">You</p>
        </div>

        <div className="vs-divider">VS</div>

        <div className="player-header player-2">
          <h4>{player2.summoner.riot_id}</h4>
          <p className="player-label">Friend</p>
        </div>

        {/* Win Rate */}
        <div className={`stat-box player-1 ${compareMetric(player1.metrics.win_rate, player2.metrics.win_rate).result}`}>
          <div className="stat-value">{player1.metrics.win_rate}%</div>
          <div className="stat-diff">{compareMetric(player1.metrics.win_rate, player2.metrics.win_rate).text}</div>
        </div>

        <div className="metric-label">Win Rate</div>

        <div className={`stat-box player-2 ${compareMetric(player2.metrics.win_rate, player1.metrics.win_rate).result}`}>
          <div className="stat-value">{player2.metrics.win_rate}%</div>
          <div className="stat-diff">{compareMetric(player2.metrics.win_rate, player1.metrics.win_rate).text}</div>
        </div>

        {/* KDA */}
        <div className={`stat-box player-1 ${compareMetric(player1.metrics.kda, player2.metrics.kda).result}`}>
          <div className="stat-value">{player1.metrics.kda}</div>
          <div className="stat-diff">{compareMetric(player1.metrics.kda, player2.metrics.kda).text}</div>
        </div>

        <div className="metric-label">KDA</div>

        <div className={`stat-box player-2 ${compareMetric(player2.metrics.kda, player1.metrics.kda).result}`}>
          <div className="stat-value">{player2.metrics.kda}</div>
          <div className="stat-diff">{compareMetric(player2.metrics.kda, player1.metrics.kda).text}</div>
        </div>

        {/* Kills */}
        <div className={`stat-box player-1 ${compareMetric(player1.metrics.avg_kills, player2.metrics.avg_kills).result}`}>
          <div className="stat-value">{player1.metrics.avg_kills}</div>
          <div className="stat-diff">{compareMetric(player1.metrics.avg_kills, player2.metrics.avg_kills).text}</div>
        </div>

        <div className="metric-label">Avg Kills</div>

        <div className={`stat-box player-2 ${compareMetric(player2.metrics.avg_kills, player1.metrics.avg_kills).result}`}>
          <div className="stat-value">{player2.metrics.avg_kills}</div>
          <div className="stat-diff">{compareMetric(player2.metrics.avg_kills, player1.metrics.avg_kills).text}</div>
        </div>

        {/* Deaths */}
        <div className={`stat-box player-1 ${compareMetric(player1.metrics.avg_deaths, player2.metrics.avg_deaths, false).result}`}>
          <div className="stat-value">{player1.metrics.avg_deaths}</div>
          <div className="stat-diff">{compareMetric(player1.metrics.avg_deaths, player2.metrics.avg_deaths, false).text}</div>
        </div>

        <div className="metric-label">Avg Deaths</div>

        <div className={`stat-box player-2 ${compareMetric(player2.metrics.avg_deaths, player1.metrics.avg_deaths, false).result}`}>
          <div className="stat-value">{player2.metrics.avg_deaths}</div>
          <div className="stat-diff">{compareMetric(player2.metrics.avg_deaths, player1.metrics.avg_deaths, false).text}</div>
        </div>

        {/* Win Streak */}
        <div className={`stat-box player-1 ${compareMetric(player1.highlights.max_win_streak, player2.highlights.max_win_streak).result}`}>
          <div className="stat-value">{player1.highlights.max_win_streak}</div>
          <div className="stat-diff">{compareMetric(player1.highlights.max_win_streak, player2.highlights.max_win_streak).text}</div>
        </div>

        <div className="metric-label">Win Streak</div>

        <div className={`stat-box player-2 ${compareMetric(player2.highlights.max_win_streak, player1.highlights.max_win_streak).result}`}>
          <div className="stat-value">{player2.highlights.max_win_streak}</div>
          <div className="stat-diff">{compareMetric(player2.highlights.max_win_streak, player1.highlights.max_win_streak).text}</div>
        </div>
      </div>

      {/* Champion Comparison */}
      {player1.most_played && player2.most_played && (
        <div className="champion-comparison">
          <h4>Signature Champions</h4>
          <div className="champions-row">
            <div className="champion-card">
              <span className="champion-icon">🏆</span>
              <div className="champion-name">{player1.most_played.name}</div>
              <div className="champion-stats">{player1.most_played.games} games</div>
            </div>

            <div className="vs-small">VS</div>

            <div className="champion-card">
              <span className="champion-icon">🏆</span>
              <div className="champion-name">{player2.most_played.name}</div>
              <div className="champion-stats">{player2.most_played.games} games</div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default SocialComparison;
