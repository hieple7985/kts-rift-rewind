import { useState, useEffect } from 'react';
import {
  Layout,
  Card,
  Form,
  Input,
  Select,
  Button,
  Spin,
  Alert,
  Row,
  Col,
  Typography,
  Space,
  Statistic,
  Divider,
  Tooltip
} from 'antd';
import {
  TrophyOutlined,
  UserOutlined,
  TagOutlined,
  GlobalOutlined,
  SearchOutlined,
  RobotOutlined,
  RiseOutlined,
  FallOutlined,
  FireOutlined,
  ThunderboltOutlined,
  HeartOutlined,
  TeamOutlined,
  DollarOutlined
} from '@ant-design/icons';
import ChartsSection from './components/ChartsSection';
import YearInReview from './components/YearInReview';
import SocialComparison from './components/SocialComparison';
import ChampionAvatar from './components/ChampionAvatar';
import { getRankedEmblem } from './utils/championIcons';
import { API_CONFIG, checkApiHealth } from './config/api';

const { Header, Content } = Layout;
const { Title, Text } = Typography;
const { Option } = Select;

// Lambda Function URL (direct HTTPS endpoint)
const API_URL = API_CONFIG.BASE_URL;

interface SummonerData {
  summoner: {
    riot_id: string;
    game_name?: string;
    tag_line?: string;
    puuid?: string;
  };
  region: string;
  metrics: {
    total_matches: number;
    win_rate: number;
    kda: number;
    avg_kills: number;
    avg_deaths: number;
    avg_assists: number;
    avg_gold: number;
    wins: number;
    losses: number;
  };
  champions: Array<{
    name: string;
    games: number;
    win_rate: number;
    kda: number;
  }>;
  most_played?: {
    name: string;
    games: number;
    win_rate: number;
  };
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
  ai_insight?: string;
}

function App() {
  const [form] = Form.useForm();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [data, setData] = useState<SummonerData | null>(null);
  const [showReview, setShowReview] = useState(false);
  const [apiHealthy, setApiHealthy] = useState<boolean | null>(null);

  // Health check API on mount
  useEffect(() => {
    const runHealthCheck = async () => {
      console.log('🏥 Checking API health:', API_URL);
      const isHealthy = await checkApiHealth();
      setApiHealthy(isHealthy);
      console.log(isHealthy ? '✅ API is healthy' : '❌ API health check failed');
    };

    if (API_CONFIG.HEALTH_CHECK_ENABLED) {
      runHealthCheck();
    }
  }, []);

  const handleSearch = async (values: any) => {
    setLoading(true);
    setError(null);
    setData(null);
    setShowReview(false);

    try {
      console.log('🔍 Searching for:', values);
      console.log('📡 API URL:', API_URL);

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          gameName: values.summonerName,
          tagLine: values.tagLine || 'NA1',
          region: values.region,
          match_count: 20
        }),
      });

      console.log('📡 Response status:', response.status);

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({ error: 'Unknown error' }));
        console.error('❌ API error:', errorData);

        // Better error messages based on status code
        if (response.status === 404) {
          if (errorData.error === 'No matches found') {
            throw new Error('No ranked matches found for this player in the selected region. Please try a different region or verify the summoner name.');
          } else if (errorData.error === 'Summoner not found') {
            throw new Error('Summoner not found. Please check the name, tag (e.g., NA1, KR1), and region are correct.');
          }
        } else if (response.status === 400) {
          throw new Error('Invalid request. Please check your summoner name and tag.');
        } else if (response.status >= 500) {
          throw new Error('Server error. The API might be temporarily unavailable. Please try again in a moment.');
        }

        throw new Error(errorData.error || 'Failed to fetch data');
      }

      const result = await response.json();
      console.log('✅ Data received:', result.summoner?.riot_id);
      setData(result);
    } catch (err) {
      console.error('❌ Search error:', err);

      // Network error vs API error
      if (err instanceof TypeError && err.message.includes('fetch')) {
        setError('Network error: Unable to connect to API. Please check your internet connection.');
      } else {
        setError(err instanceof Error ? err.message : 'An error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <Layout style={{ minHeight: '100vh', background: '#f0f2f5' }}>
      <Header style={{
        background: '#fff',
        boxShadow: '0 2px 8px rgba(0,0,0,0.06)',
        display: 'flex',
        alignItems: 'center',
        padding: window.innerWidth < 768 ? '0 16px' : '0 48px',
        flexWrap: 'wrap'
      }}>
        <Space size="middle">
          <TrophyOutlined style={{ fontSize: '28px', color: '#1890ff' }} />
          <Title level={window.innerWidth < 768 ? 4 : 3} style={{ margin: 0, color: '#1890ff' }}>
            Rift Rewind
          </Title>
        </Space>
        {window.innerWidth >= 768 && (
          <Text type="secondary" style={{ marginLeft: '16px' }}>
            Your League of Legends Year in Review
          </Text>
        )}
      </Header>

      <Content style={{ padding: window.innerWidth < 768 ? '16px' : '48px' }}>
        <Card bordered={false} style={{ maxWidth: '1200px', margin: '0 auto', borderRadius: '8px' }}>
          <Space direction="vertical" size="large" style={{ width: '100%' }}>
            <div style={{ textAlign: 'center' }}>
              <Title level={2}>Analyze Your Performance</Title>
              <Text type="secondary">
                Enter your Riot ID to see your 2024 League of Legends stats
              </Text>
              <br />
              <Text type="secondary" style={{ fontSize: '12px', marginTop: '8px', display: 'block' }}>
                💡 <strong>Test Examples:</strong> "Hide on bush#KR1" (Korea) or use your own Riot ID
              </Text>
              {apiHealthy === false && (
                <Alert
                  message="API Connection Issue"
                  description={`Unable to connect to API: ${API_URL}`}
                  type="warning"
                  showIcon
                  style={{ marginTop: '16px' }}
                />
              )}
            </div>

            <Form
              form={form}
              layout="vertical"
              onFinish={handleSearch}
              size="large"
              initialValues={{ region: 'na1' }}
            >
              <Row gutter={16}>
                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    label={
                      <Space>
                        Summoner Name
                        <Tooltip title="Try: 'Hide on bush' or use your own Riot ID">
                          <span style={{ cursor: 'help', color: '#1890ff' }}>ⓘ</span>
                        </Tooltip>
                      </Space>
                    }
                    name="summonerName"
                    rules={[{ required: true, message: 'Please enter your summoner name' }]}
                  >
                    <Input
                      prefix={<UserOutlined />}
                      placeholder="e.g., Hide on bush"
                      disabled={loading}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    label={
                      <Space>
                        Tag
                        <Tooltip title="Your Riot tag (e.g., KR1, NA1, VN2). Find it in your LoL client profile.">
                          <span style={{ cursor: 'help', color: '#1890ff' }}>ⓘ</span>
                        </Tooltip>
                      </Space>
                    }
                    name="tagLine"
                    rules={[{ required: true, message: 'Please enter your tag' }]}
                  >
                    <Input
                      prefix={<TagOutlined />}
                      placeholder="e.g., KR1"
                      disabled={loading}
                    />
                  </Form.Item>
                </Col>

                <Col xs={24} sm={12} md={8}>
                  <Form.Item
                    label={
                      <Space>
                        Region
                        <Tooltip title="Select the server region where you play. Must match your account's region.">
                          <span style={{ cursor: 'help', color: '#1890ff' }}>ⓘ</span>
                        </Tooltip>
                      </Space>
                    }
                    name="region"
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
              </Row>

              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  icon={<SearchOutlined />}
                  loading={loading}
                  size="large"
                  block
                >
                  Analyze Matches
                </Button>
              </Form.Item>
            </Form>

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
          </Space>
        </Card>

        {loading && (
          <div style={{ textAlign: 'center', padding: '48px' }}>
            <Spin size="large" tip="Fetching match data from Riot API..." />
            <div style={{ marginTop: '16px' }}>
              <Text type="secondary">This may take 10-15 seconds</Text>
            </div>
          </div>
        )}

        {data && !showReview && (
          <Space direction="vertical" size="large" style={{ width: '100%', marginTop: '24px', maxWidth: '1200px', margin: '24px auto 0' }}>
            <Card bordered={false} style={{ borderRadius: '8px' }}>
              <Space direction="vertical" size="small" style={{ width: '100%' }}>
                <Title level={4} style={{ marginBottom: '4px' }}>
                  {data.summoner.riot_id}
                </Title>
                <Space>
                  <Text type="secondary">{data.region?.toUpperCase() || 'UNKNOWN'}</Text>
                  <Divider type="vertical" />
                  <Text type="secondary">{data.metrics.total_matches} Matches Analyzed</Text>
                </Space>
              </Space>
            </Card>

            <Row gutter={[16, 16]}>
              <Col xs={12} sm={8} md={6} lg={6}>
                <Card bordered={false} hoverable>
                  <Statistic
                    title="Win Rate"
                    value={data.metrics.win_rate}
                    suffix="%"
                    precision={1}
                    valueStyle={{ color: data.metrics.win_rate >= 50 ? '#52c41a' : '#ff4d4f' }}
                    prefix={data.metrics.win_rate >= 50 ? <RiseOutlined /> : <FallOutlined />}
                  />
                </Card>
              </Col>

              <Col xs={12} sm={8} md={6} lg={6}>
                <Card bordered={false} hoverable>
                  <Statistic
                    title="KDA Ratio"
                    value={data.metrics.kda}
                    precision={2}
                    valueStyle={{ color: '#1890ff' }}
                    prefix={<FireOutlined />}
                  />
                </Card>
              </Col>

              <Col xs={12} sm={8} md={6} lg={6}>
                <Card bordered={false} hoverable>
                  <Statistic
                    title="Win / Loss"
                    value={`${data.metrics.wins} / ${data.metrics.losses}`}
                    valueStyle={{ color: '#722ed1' }}
                    prefix={<TrophyOutlined />}
                  />
                </Card>
              </Col>

              <Col xs={12} sm={8} md={6} lg={6}>
                <Card bordered={false} hoverable>
                  <Statistic
                    title="Avg Kills"
                    value={data.metrics.avg_kills}
                    precision={1}
                    valueStyle={{ color: '#52c41a' }}
                    prefix={<ThunderboltOutlined />}
                  />
                </Card>
              </Col>

              <Col xs={12} sm={8} md={6} lg={6}>
                <Card bordered={false} hoverable>
                  <Statistic
                    title="Avg Deaths"
                    value={data.metrics.avg_deaths}
                    precision={1}
                    valueStyle={{ color: '#ff4d4f' }}
                    prefix={<HeartOutlined />}
                  />
                </Card>
              </Col>

              <Col xs={12} sm={8} md={6} lg={6}>
                <Card bordered={false} hoverable>
                  <Statistic
                    title="Avg Assists"
                    value={data.metrics.avg_assists}
                    precision={1}
                    valueStyle={{ color: '#13c2c2' }}
                    prefix={<TeamOutlined />}
                  />
                </Card>
              </Col>

              <Col xs={12} sm={8} md={6} lg={6}>
                <Card bordered={false} hoverable>
                  <Statistic
                    title="Avg Gold"
                    value={data.metrics.avg_gold}
                    valueStyle={{ color: '#faad14' }}
                    prefix={<DollarOutlined />}
                  />
                </Card>
              </Col>
            </Row>

            {data.most_played && (
              <Card 
                title={<>
                  <img 
                    src={getRankedEmblem('GOLD')}
                    alt="Gold"
                    style={{ width: '24px', height: '24px', verticalAlign: 'middle', marginRight: '8px' }}
                  />
                  Most Played Champion
                </>}
                bordered={false}
                style={{ borderRadius: '8px' }}
              >
                <Row align="middle" gutter={[24, 16]}>
                  <Col>
                    <ChampionAvatar 
                      championName={data.most_played.name} 
                      size={80}
                    />
                  </Col>
                  <Col flex="auto">
                    <Title level={4} style={{ marginBottom: '4px' }}>
                      {data.most_played.name}
                    </Title>
                    <Space split={<Divider type="vertical" />}>
                      <Text>{data.most_played.games} games</Text>
                      <Text type="success">{data.most_played.win_rate}% WR</Text>
                    </Space>
                  </Col>
                </Row>
              </Card>
            )}

            {data.ai_insight && (
              <Alert
                message={<><RobotOutlined /> AI-Powered Performance Insight (AWS Bedrock)</>}
                description={data.ai_insight}
                type="info"
                showIcon
                icon={<RobotOutlined style={{ fontSize: '24px' }} />}
                style={{ borderRadius: '8px', marginBottom: '24px' }}
              />
            )}

            {data.champions && data.champions.length > 0 && (
              <ChartsSection champions={data.champions} metrics={data.metrics} />
            )}

            <SocialComparison player1={data} apiUrl={API_URL} />

            <Card bordered={false} style={{ textAlign: 'center', borderRadius: '8px' }}>
              <Button
                size="large"
                onClick={() => setShowReview(true)}
                style={{ 
                  height: '56px',
                  fontSize: '16px',
                  background: '#fff',
                  color: '#667eea',
                  fontWeight: 600,
                  border: 'none'
                }}
                block
              >
                🎉 See Your Year in Review
              </Button>
            </Card>
          </Space>
        )}

        {data && showReview && (
          <Space direction="vertical" size="large" style={{ width: '100%', maxWidth: '1200px', margin: '24px auto 0' }}>
            <Button
              type="link"
              onClick={() => setShowReview(false)}
              size="large"
            >
              ← Back to Stats
            </Button>
            <YearInReview data={data} />
          </Space>
        )}
      </Content>
    </Layout>
  );
}

export default App;
