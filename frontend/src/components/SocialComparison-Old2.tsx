import { useState } from 'react';
import { Card, Form, Input, Select, Button, Alert, Row, Col, Statistic, Progress, Typography, Space, Divider } from 'antd';
import { UserOutlined, TagOutlined, GlobalOutlined, SearchOutlined, TrophyOutlined } from '@ant-design/icons';

const { Title, Text } = Typography;
const { Option } = Select;

interface Player {
  summoner: { riot_id: string };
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
  const [form] = Form.useForm();
  const [player2, setPlayer2] = useState<Player | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showComparison, setShowComparison] = useState(false);

  const handleCompare = async (values: any) => {
    setLoading(true);
    setError(null);

    try {
      const response = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          gameName: values.friendName,
          tagLine: values.friendTag || 'NA1',
          region: values.friendRegion,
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
    
    const kdaDiff = Math.abs(player1.metrics.kda - player2.metrics.kda);
    const wrDiff = Math.abs(player1.metrics.win_rate - player2.metrics.win_rate);
    const killsDiff = Math.abs(player1.metrics.avg_kills - player2.metrics.avg_kills);
    
    const kdaScore = Math.max(0, 100 - (kdaDiff * 20));
    const wrScore = Math.max(0, 100 - wrDiff);
    const killsScore = Math.max(0, 100 - (killsDiff * 10));
    
    return Math.round((kdaScore + wrScore + killsScore) / 3);
  };

  const getCompatibilityMessage = (score: number) => {
    if (score >= 80) return '🔥 Perfect Duo! Your playstyles complement each other!';
    if (score >= 60) return '✨ Great Match! You\'d make a solid team!';
    if (score >= 40) return '👍 Good Pair! Some synergy potential!';
    return '🎮 Different Styles! But variety can be fun!';
  };

  const getColor = (p1Val: number, p2Val: number, higherBetter = true): "success" | "normal" | "exception" => {
    if (Math.abs(p1Val - p2Val) < 0.1) return 'normal';
    return higherBetter 
      ? (p1Val > p2Val ? 'success' : 'normal')
      : (p1Val < p2Val ? 'success' : 'normal');
  };

  if (!showComparison) {
    return (
      <Card 
        title={<><UserOutlined /> Compare with a Friend</>}
        bordered={false}
        style={{ borderRadius: '8px' }}
      >
        <div style={{ marginBottom: '16px' }}>
          <Text type="secondary">
            See how you stack up against another player!
          </Text>
        </div>

        <Form
          form={form}
          layout="vertical"
          onFinish={handleCompare}
          size="large"
          initialValues={{ friendRegion: 'na1' }}
        >
          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Friend's Name"
                name="friendName"
                rules={[{ required: true, message: 'Please enter friend\'s name' }]}
              >
                <Input 
                  prefix={<UserOutlined />}
                  placeholder="e.g., Faker"
                  disabled={loading}
                />
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item
                label="Tag"
                name="friendTag"
                rules={[{ required: true, message: 'Please enter tag' }]}
              >
                <Input 
                  prefix={<TagOutlined />}
                  placeholder="e.g., T1"
                  disabled={loading}
                />
              </Form.Item>
            </Col>
          </Row>

          <Row gutter={16}>
            <Col xs={24} sm={12}>
              <Form.Item
                label="Region"
                name="friendRegion"
                rules={[{ required: true }]}
              >
                <Select 
                  suffixIcon={<GlobalOutlined />}
                  disabled={loading}
                >
                  <Option value="na1">🇺🇸 North America</Option>
                  <Option value="euw1">🇪🇺 Europe West</Option>
                  <Option value="eun1">🇪🇺 Europe Nordic & East</Option>
                  <Option value="kr">🇰🇷 Korea</Option>
                  <Option value="br1">🇧🇷 Brazil</Option>
                  <Option value="jp1">🇯🇵 Japan</Option>
                </Select>
              </Form.Item>
            </Col>

            <Col xs={24} sm={12}>
              <Form.Item label=" ">
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SearchOutlined />}
                  loading={loading}
                  block
                >
                  Compare
                </Button>
              </Form.Item>
            </Col>
          </Row>

          {error && (
            <Alert
              message="Error"
              description={error}
              type="error"
              showIcon
              closable
              onClose={() => setError(null)}
            />
          )}
        </Form>
      </Card>
    );
  }

  if (!player2) return null;

  const compatibility = calculateCompatibility();

  return (
    <Card 
      title={<><UserOutlined /> Player Comparison</>}
      bordered={false}
      extra={
        <Button onClick={() => {
          setShowComparison(false);
          setPlayer2(null);
          form.resetFields();
        }}>
          New Comparison
        </Button>
      }
      style={{ borderRadius: '8px' }}
    >
      <Space direction="vertical" size="large" style={{ width: '100%' }}>
        <Card type="inner" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}>
          <div style={{ textAlign: 'center', color: '#fff' }}>
            <Title level={2} style={{ color: '#fff', marginBottom: '8px' }}>
              {compatibility}%
            </Title>
            <Title level={5} style={{ color: 'rgba(255,255,255,0.9)', fontWeight: 400, marginBottom: '8px' }}>
              Duo Compatibility Score
            </Title>
            <Text style={{ color: 'rgba(255,255,255,0.95)' }}>
              {getCompatibilityMessage(compatibility)}
            </Text>
          </div>
        </Card>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={12}>
            <Card type="inner" title={player1.summoner.riot_id} bordered={false}>
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <Text type="secondary">You</Text>
              </Space>
            </Card>
          </Col>
          <Col xs={24} md={12}>
            <Card type="inner" title={player2.summoner.riot_id} bordered={false}>
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <Text type="secondary">Friend</Text>
              </Space>
            </Card>
          </Col>
        </Row>

        <Divider>Head-to-Head Metrics</Divider>

        <Row gutter={[16, 16]}>
          <Col xs={24} md={8}>
            <Card size="small">
              <Statistic
                title="Win Rate"
                value={player1.metrics.win_rate}
                suffix="%"
                valueStyle={{ color: '#52c41a' }}
              />
              <Progress 
                percent={player1.metrics.win_rate} 
                status={getColor(player1.metrics.win_rate, player2.metrics.win_rate)}
                showInfo={false}
              />
            </Card>
          </Col>

          <Col xs={24} md={8} style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <Text strong>VS</Text>
          </Col>

          <Col xs={24} md={8}>
            <Card size="small">
              <Statistic
                title="Win Rate"
                value={player2.metrics.win_rate}
                suffix="%"
                valueStyle={{ color: '#52c41a' }}
              />
              <Progress 
                percent={player2.metrics.win_rate} 
                status={getColor(player2.metrics.win_rate, player1.metrics.win_rate)}
                showInfo={false}
              />
            </Card>
          </Col>

          <Col xs={24} md={8}>
            <Card size="small">
              <Statistic
                title="KDA"
                value={player1.metrics.kda}
                precision={2}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>

          <Col xs={24} md={8} />

          <Col xs={24} md={8}>
            <Card size="small">
              <Statistic
                title="KDA"
                value={player2.metrics.kda}
                precision={2}
                valueStyle={{ color: '#1890ff' }}
              />
            </Card>
          </Col>

          <Col xs={24} md={8}>
            <Card size="small">
              <Statistic
                title="Avg Kills"
                value={player1.metrics.avg_kills}
                precision={1}
              />
            </Card>
          </Col>

          <Col xs={24} md={8} />

          <Col xs={24} md={8}>
            <Card size="small">
              <Statistic
                title="Avg Kills"
                value={player2.metrics.avg_kills}
                precision={1}
              />
            </Card>
          </Col>
        </Row>

        {player1.most_played && player2.most_played && (
          <>
            <Divider>Signature Champions</Divider>
            <Row gutter={16}>
              <Col xs={24} md={12}>
                <Card size="small">
                  <Space>
                    <TrophyOutlined style={{ fontSize: '24px', color: '#FFD700' }} />
                    <div>
                      <Text strong>{player1.most_played.name}</Text>
                      <br />
                      <Text type="secondary">{player1.most_played.games} games</Text>
                    </div>
                  </Space>
                </Card>
              </Col>

              <Col xs={24} md={12}>
                <Card size="small">
                  <Space>
                    <TrophyOutlined style={{ fontSize: '24px', color: '#FFD700' }} />
                    <div>
                      <Text strong>{player2.most_played.name}</Text>
                      <br />
                      <Text type="secondary">{player2.most_played.games} games</Text>
                    </div>
                  </Space>
                </Card>
              </Col>
            </Row>
          </>
        )}
      </Space>
    </Card>
  );
};

export default SocialComparison;
