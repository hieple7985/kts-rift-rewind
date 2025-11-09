import React, { useState } from 'react';
import './YearInReview.css';

interface YearInReviewProps {
  data: {
    summoner: {
      riot_id: string;
    };
    metrics: {
      total_matches: number;
      win_rate: number;
    };
    most_played?: {
      name: string;
      games: number;
      win_rate: number;
    };
    champions: Array<{
      name: string;
      games: number;
      win_rate: number;
      kda: number;
    }>;
    highlights: {
      best_game?: {
        champion: string;
        kills: number;
        deaths: number;
        assists: number;
        kda: number;
      };
      max_win_streak: number;
    };
    fun_facts: string[];
  };
}

const YearInReview: React.FC<YearInReviewProps> = ({ data }) => {
  const [currentSlide, setCurrentSlide] = useState(0);

  const slides = [
    // Slide 1: Welcome
    <div className="review-slide slide-welcome">
      <h1 className="slide-title">🎮 Your 2024</h1>
      <h2 className="slide-subtitle">Rift Rewind</h2>
      <div className="slide-content">
        <p className="big-stat">{data.summoner.riot_id}</p>
        <p className="slide-description">Let's look back at your year on the Rift</p>
      </div>
    </div>,

    // Slide 2: Total Matches
    <div className="review-slide slide-matches">
      <h2 className="slide-title">You played</h2>
      <div className="slide-content">
        <div className="huge-number">{data.metrics.total_matches}</div>
        <p className="slide-label">matches</p>
        <p className="slide-description">That's {Math.round(data.metrics.total_matches / 12)} games per month!</p>
      </div>
    </div>,

    // Slide 3: Most Played Champion
    data.most_played && (
      <div className="review-slide slide-champion">
        <h2 className="slide-title">Your signature pick</h2>
        <div className="slide-content">
          <div className="champion-icon">🏆</div>
          <h3 className="champion-name">{data.most_played.name}</h3>
          <div className="champion-stats">
            <div className="stat-item">
              <div className="stat-value">{data.most_played.games}</div>
              <div className="stat-label">Games</div>
            </div>
            <div className="stat-item">
              <div className="stat-value">{data.most_played.win_rate}%</div>
              <div className="stat-label">Win Rate</div>
            </div>
          </div>
        </div>
      </div>
    ),

    // Slide 4: Top Champions
    data.champions.length > 0 && (
      <div className="review-slide slide-top-champions">
        <h2 className="slide-title">Your champion pool</h2>
        <div className="slide-content">
          <div className="top-champions-list">
            {data.champions.slice(0, 5).map((champ, idx) => (
              <div key={idx} className="champion-row">
                <span className="champion-rank">#{idx + 1}</span>
                <span className="champion-name">{champ.name}</span>
                <span className="champion-games">{champ.games} games</span>
                <span className="champion-wr">{champ.win_rate}% WR</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    ),

    // Slide 5: Best Game
    data.highlights.best_game && (
      <div className="review-slide slide-best-game">
        <h2 className="slide-title">Your best performance</h2>
        <div className="slide-content">
          <div className="best-game-kda">
            <span className="kda-number">{data.highlights.best_game.kda}</span>
            <span className="kda-label">KDA</span>
          </div>
          <div className="best-game-scoreline">
            {data.highlights.best_game.kills}/{data.highlights.best_game.deaths}/{data.highlights.best_game.assists}
          </div>
          <p className="best-game-champion">on {data.highlights.best_game.champion}</p>
        </div>
      </div>
    ),

    // Slide 6: Win Streak
    data.highlights.max_win_streak > 0 && (
      <div className="review-slide slide-streak">
        <h2 className="slide-title">Longest win streak</h2>
        <div className="slide-content">
          <div className="streak-number">
            {data.highlights.max_win_streak}
            <span className="streak-icon">🔥</span>
          </div>
          <p className="slide-label">games in a row</p>
          <p className="slide-description">Unstoppable!</p>
        </div>
      </div>
    ),

    // Slide 7: Fun Facts
    data.fun_facts.length > 0 && (
      <div className="review-slide slide-fun-facts">
        <h2 className="slide-title">Fun Facts</h2>
        <div className="slide-content">
          <ul className="fun-facts-list">
            {data.fun_facts.slice(0, 5).map((fact, idx) => (
              <li key={idx} className="fun-fact-item">
                <span className="fact-icon">✨</span>
                {fact}
              </li>
            ))}
          </ul>
        </div>
      </div>
    ),

    // Slide 8: Share
    <div className="review-slide slide-share">
      <h2 className="slide-title">Share Your Year</h2>
      <div className="slide-content">
        <p className="slide-description">Share your Rift Rewind with friends!</p>
        <div className="share-buttons">
          <button
            className="share-btn share-twitter"
            onClick={() => {
              const text = `My 2024 Rift Rewind: ${data.metrics.total_matches} matches, ${data.metrics.win_rate}% win rate! 🎮`;
              window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(window.location.href)}`, '_blank');
            }}
          >
            𝕏 Share on X (Twitter)
          </button>
          <button
            className="share-btn share-copy"
            onClick={() => {
              navigator.clipboard.writeText(window.location.href);
              alert('Link copied to clipboard! 📋');
            }}
          >
            📋 Copy Link
          </button>
        </div>
      </div>
    </div>
  ].filter(Boolean); // Remove null slides

  const nextSlide = () => {
    if (currentSlide < slides.length - 1) {
      setCurrentSlide(currentSlide + 1);
    }
  };

  const prevSlide = () => {
    if (currentSlide > 0) {
      setCurrentSlide(currentSlide - 1);
    }
  };

  return (
    <div className="year-in-review">
      <div className="review-container">
        <div className="slides-wrapper">
          {slides.map((slide, idx) => (
            <div
              key={idx}
              className={`slide ${idx === currentSlide ? 'active' : ''} ${idx < currentSlide ? 'past' : ''}`}
            >
              {slide}
            </div>
          ))}
        </div>

        <div className="review-navigation">
          <button
            className="nav-btn nav-prev"
            onClick={prevSlide}
            disabled={currentSlide === 0}
          >
            ← Previous
          </button>

          <div className="progress-dots">
            {slides.map((_, idx) => (
              <button
                key={idx}
                className={`dot ${idx === currentSlide ? 'active' : ''}`}
                onClick={() => setCurrentSlide(idx)}
              />
            ))}
          </div>

          <button
            className="nav-btn nav-next"
            onClick={nextSlide}
            disabled={currentSlide === slides.length - 1}
          >
            Next →
          </button>
        </div>
      </div>
    </div>
  );
};

export default YearInReview;
