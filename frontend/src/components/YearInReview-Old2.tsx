import { useState } from 'react';
import { Card, Button, Typography, Space, Row, Col, Carousel, Statistic } from 'antd';
import { 
  LeftOutlined, 
  RightOutlined, 
  TwitterOutlined, 
  LinkOutlined,
  TrophyOutlined,
  FireOutlined,
  StarOutlined
} from '@ant-design/icons';
import type { CarouselRef } from 'antd/es/carousel';
import { useRef } from 'react';

const { Title, Text, Paragraph } = Typography;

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
  const carouselRef = useRef<CarouselRef>(null);
  const [currentSlide, setCurrentSlide] = useState(0);

  const totalSlides = 8;

  const slideStyle = {
    minHeight: '500px',
    display: 'flex',
    flexDirection: 'column' as const,
    justifyContent: 'center',
    alignItems: 'center',
    padding: '48px 24px',
    textAlign: 'center' as const
  };

  const handleShare = () => {
    const text = `My 2024 Rift Rewind: ${data.metrics.total_matches} matches, ${data.metrics.win_rate}% win rate! 🎮`;
    window.open(
      `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(window.location.href)}`,
      '_blank'
    );
  };

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    alert('Link copied to clipboard! 📋');
  };

  return (
    <Card 
      bordered={false}
      style={{ 
        borderRadius: '8px',
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: '#fff'
      }}
    >
      <Carousel 
        ref={carouselRef}
        dots={false}
        beforeChange={(_, next) => setCurrentSlide(next)}
        effect="fade"
      >
        {/* Slide 1: Welcome */}
        <div>
          <div style={slideStyle}>
            <Space direction="vertical" size="large" align="center">
              <Title level={1} style={{ color: '#fff', fontSize: '48px', marginBottom: 0 }}>
                🎮 Your 2024
              </Title>
              <Title level={2} style={{ color: '#fff', fontWeight: 800 }}>
                Rift Rewind
              </Title>
              <Paragraph style={{ color: 'rgba(255,255,255,0.9)', fontSize: '18px' }}>
                {data.summoner.riot_id}
              </Paragraph>
              <Text style={{ color: 'rgba(255,255,255,0.8)', fontSize: '16px' }}>
                Let's look back at your year on the Rift
              </Text>
            </Space>
          </div>
        </div>

        {/* Slide 2: Total Matches */}
        <div>
          <div style={slideStyle}>
            <Space direction="vertical" size="large" align="center">
              <Title level={2} style={{ color: '#fff' }}>You played</Title>
              <Statistic 
                value={data.metrics.total_matches}
                valueStyle={{ 
                  color: '#fff', 
                  fontSize: '96px', 
                  fontWeight: 900,
                  lineHeight: 1
                }}
              />
              <Title level={3} style={{ color: '#fff', fontWeight: 400 }}>matches</Title>
              <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: '16px' }}>
                That's {Math.round(data.metrics.total_matches / 12)} games per month!
              </Text>
            </Space>
          </div>
        </div>

        {/* Slide 3: Most Played */}
        {data.most_played && (
          <div>
            <div style={slideStyle}>
              <Space direction="vertical" size="large" align="center">
                <Title level={2} style={{ color: '#fff' }}>Your signature pick</Title>
                <TrophyOutlined style={{ fontSize: '72px', color: '#FFD700' }} />
                <Title level={1} style={{ color: '#fff', fontSize: '48px' }}>
                  {data.most_played.name}
                </Title>
                <Row gutter={48}>
                  <Col>
                    <Statistic
                      value={data.most_played.games}
                      title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>Games</span>}
                      valueStyle={{ color: '#fff', fontSize: '36px' }}
                    />
                  </Col>
                  <Col>
                    <Statistic
                      value={data.most_played.win_rate}
                      suffix="%"
                      title={<span style={{ color: 'rgba(255,255,255,0.85)' }}>Win Rate</span>}
                      valueStyle={{ color: '#fff', fontSize: '36px' }}
                    />
                  </Col>
                </Row>
              </Space>
            </div>
          </div>
        )}

        {/* Slide 4: Champion Pool */}
        {data.champions.length > 0 && (
          <div>
            <div style={slideStyle}>
              <Space direction="vertical" size="large" style={{ width: '100%', maxWidth: '600px' }}>
                <Title level={2} style={{ color: '#fff', textAlign: 'center' }}>Your champion pool</Title>
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  {data.champions.slice(0, 5).map((champ, idx) => (
                    <Card key={idx} size="small" style={{ background: 'rgba(255,255,255,0.15)' }}>
                      <Row justify="space-between" align="middle">
                        <Col>
                          <Space>
                            <Text strong style={{ color: '#fff', fontSize: '20px' }}>#{idx + 1}</Text>
                            <Text strong style={{ color: '#fff', fontSize: '16px' }}>{champ.name}</Text>
                          </Space>
                        </Col>
                        <Col>
                          <Space size="large">
                            <Text style={{ color: 'rgba(255,255,255,0.9)' }}>{champ.games} games</Text>
                            <Text strong style={{ color: '#FFD700' }}>{champ.win_rate}% WR</Text>
                          </Space>
                        </Col>
                      </Row>
                    </Card>
                  ))}
                </Space>
              </Space>
            </div>
          </div>
        )}

        {/* Slide 5: Best Performance */}
        {data.highlights.best_game && (
          <div>
            <div style={slideStyle}>
              <Space direction="vertical" size="large" align="center">
                <Title level={2} style={{ color: '#fff' }}>Your best performance</Title>
                <StarOutlined style={{ fontSize: '64px', color: '#FFD700' }} />
                <Statistic
                  value={data.highlights.best_game.kda}
                  precision={1}
                  valueStyle={{ 
                    color: '#FFD700', 
                    fontSize: '72px', 
                    fontWeight: 900 
                  }}
                  suffix={<span style={{ fontSize: '24px' }}>KDA</span>}
                />
                <Title level={3} style={{ color: '#fff', fontWeight: 400 }}>
                  {data.highlights.best_game.kills}/{data.highlights.best_game.deaths}/{data.highlights.best_game.assists}
                </Title>
                <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: '18px' }}>
                  on {data.highlights.best_game.champion}
                </Text>
              </Space>
            </div>
          </div>
        )}

        {/* Slide 6: Win Streak */}
        {data.highlights.max_win_streak > 0 && (
          <div>
            <div style={slideStyle}>
              <Space direction="vertical" size="large" align="center">
                <Title level={2} style={{ color: '#fff' }}>Longest win streak</Title>
                <FireOutlined style={{ fontSize: '64px', color: '#FF4500' }} />
                <Statistic
                  value={data.highlights.max_win_streak}
                  valueStyle={{ 
                    color: '#fff', 
                    fontSize: '96px', 
                    fontWeight: 900 
                  }}
                  suffix={<span style={{ fontSize: '32px' }}>🔥</span>}
                />
                <Title level={3} style={{ color: '#fff', fontWeight: 400 }}>
                  games in a row
                </Title>
                <Text style={{ color: 'rgba(255,255,255,0.85)', fontSize: '18px' }}>
                  Unstoppable!
                </Text>
              </Space>
            </div>
          </div>
        )}

        {/* Slide 7: Fun Facts */}
        {data.fun_facts.length > 0 && (
          <div>
            <div style={slideStyle}>
              <Space direction="vertical" size="large" style={{ width: '100%', maxWidth: '600px' }}>
                <Title level={2} style={{ color: '#fff', textAlign: 'center' }}>Fun Facts</Title>
                <Space direction="vertical" size="middle" style={{ width: '100%' }}>
                  {data.fun_facts.slice(0, 5).map((fact, idx) => (
                    <Card key={idx} size="small" style={{ background: 'rgba(255,255,255,0.15)' }}>
                      <Space>
                        <Text style={{ fontSize: '20px' }}>✨</Text>
                        <Text style={{ color: '#fff', fontSize: '15px' }}>{fact}</Text>
                      </Space>
                    </Card>
                  ))}
                </Space>
              </Space>
            </div>
          </div>
        )}

        {/* Slide 8: Share */}
        <div>
          <div style={slideStyle}>
            <Space direction="vertical" size="large" align="center">
              <Title level={2} style={{ color: '#fff' }}>Share Your Year</Title>
              <Paragraph style={{ color: 'rgba(255,255,255,0.9)', fontSize: '16px' }}>
                Share your Rift Rewind with friends!
              </Paragraph>
              <Space direction="vertical" size="middle" style={{ width: '100%', maxWidth: '400px' }}>
                <Button
                  type="default"
                  size="large"
                  icon={<TwitterOutlined />}
                  onClick={handleShare}
                  block
                  style={{ 
                    height: '48px',
                    background: '#000',
                    borderColor: '#fff',
                    color: '#fff'
                  }}
                >
                  𝕏 Share on X (Twitter)
                </Button>
                <Button
                  type="default"
                  size="large"
                  icon={<LinkOutlined />}
                  onClick={handleCopy}
                  block
                  style={{ 
                    height: '48px',
                    background: '#fff',
                    color: '#667eea'
                  }}
                >
                  📋 Copy Link
                </Button>
              </Space>
            </Space>
          </div>
        </div>
      </Carousel>

      {/* Navigation */}
      <div style={{ 
        marginTop: '24px', 
        display: 'flex', 
        justifyContent: 'space-between', 
        alignItems: 'center' 
      }}>
        <Button
          type="text"
          icon={<LeftOutlined />}
          onClick={() => carouselRef.current?.prev()}
          disabled={currentSlide === 0}
          style={{ color: '#fff' }}
        >
          Previous
        </Button>

        <Space size="small">
          {Array.from({ length: totalSlides }, (_, i) => (
            <div
              key={i}
              style={{
                width: currentSlide === i ? '24px' : '8px',
                height: '8px',
                borderRadius: '4px',
                background: currentSlide === i ? '#fff' : 'rgba(255,255,255,0.3)',
                transition: 'all 0.3s',
                cursor: 'pointer'
              }}
              onClick={() => carouselRef.current?.goTo(i)}
            />
          ))}
        </Space>

        <Button
          type="text"
          onClick={() => carouselRef.current?.next()}
          disabled={currentSlide === totalSlides - 1}
          style={{ color: '#fff' }}
        >
          Next
          <RightOutlined />
        </Button>
      </div>
    </Card>
  );
};

export default YearInReview;
