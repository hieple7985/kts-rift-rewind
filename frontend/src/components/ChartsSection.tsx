import { Card, Row, Col, Typography } from 'antd';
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
import { BarChartOutlined } from '@ant-design/icons';

const { Title } = Typography;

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
  const championData = champions.slice(0, 5).map(champ => ({
    name: champ.name.length > 10 ? champ.name.slice(0, 10) + '...' : champ.name,
    games: champ.games,
    winRate: Number(champ.win_rate.toFixed(1))
  }));

  const performanceData = [
    {
      metric: 'Win Rate',
      value: Number(metrics.win_rate.toFixed(2)),
      fullMark: 100
    },
    {
      metric: 'KDA',
      value: Number(Math.min((metrics.kda / 5) * 100, 100).toFixed(2)),
      fullMark: 100
    },
    {
      metric: 'Kills',
      value: Number(Math.min((metrics.avg_kills / 15) * 100, 100).toFixed(2)),
      fullMark: 100
    },
    {
      metric: 'Survival',
      value: Number(Math.min((10 / Math.max(metrics.avg_deaths, 1)) * 100, 100).toFixed(2)),
      fullMark: 100
    },
    {
      metric: 'Support',
      value: Number(Math.min((metrics.avg_assists / 15) * 100, 100).toFixed(2)),
      fullMark: 100
    }
  ];

  return (
    <Card 
      title={
        <span>
          <BarChartOutlined style={{ marginRight: 8 }} />
          Performance Analytics
        </span>
      }
      bordered={false}
      style={{ borderRadius: '8px' }}
    >
      <Row gutter={[24, 24]}>
        <Col xs={24} lg={12}>
          <Card 
            type="inner" 
            title={<Title level={5} style={{ margin: 0 }}>Champion Play Frequency</Title>}
            bordered={false}
          >
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={championData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  dataKey="name" 
                  tick={{ fill: '#595959', fontSize: 12 }}
                />
                <YAxis 
                  tick={{ fill: '#595959', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    padding: '8px 12px'
                  }}
                />
                <Bar 
                  dataKey="games" 
                  fill="#1890ff" 
                  radius={[4, 4, 0, 0]}
                  maxBarSize={60}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        <Col xs={24} lg={12}>
          <Card 
            type="inner" 
            title={<Title level={5} style={{ margin: 0 }}>Performance Profile</Title>}
            bordered={false}
          >
            <ResponsiveContainer width="100%" height={300}>
              <RadarChart data={performanceData}>
                <PolarGrid stroke="#d9d9d9" />
                <PolarAngleAxis 
                  dataKey="metric" 
                  tick={{ fill: '#595959', fontSize: 12 }}
                />
                <PolarRadiusAxis 
                  angle={90} 
                  domain={[0, 100]} 
                  tick={{ fill: '#595959', fontSize: 11 }}
                />
                <Radar
                  name="Performance"
                  dataKey="value"
                  stroke="#1890ff"
                  fill="#1890ff"
                  fillOpacity={0.5}
                />
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    padding: '8px 12px'
                  }}
                  formatter={(value: number) => `${value.toFixed(2)}%`}
                />
              </RadarChart>
            </ResponsiveContainer>
          </Card>
        </Col>

        <Col xs={24}>
          <Card 
            type="inner" 
            title={<Title level={5} style={{ margin: 0 }}>Champion Win Rates</Title>}
            bordered={false}
          >
            <ResponsiveContainer width="100%" height={250}>
              <BarChart data={championData} layout="vertical">
                <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
                <XAxis 
                  type="number" 
                  domain={[0, 100]} 
                  tick={{ fill: '#595959', fontSize: 12 }}
                />
                <YAxis 
                  dataKey="name" 
                  type="category" 
                  width={100}
                  tick={{ fill: '#595959', fontSize: 12 }}
                />
                <Tooltip
                  contentStyle={{
                    background: '#fff',
                    border: '1px solid #d9d9d9',
                    borderRadius: '4px',
                    padding: '8px 12px'
                  }}
                  formatter={(value: number) => `${value.toFixed(1)}%`}
                />
                <Bar 
                  dataKey="winRate" 
                  fill="#52c41a" 
                  radius={[0, 4, 4, 0]}
                  maxBarSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </Card>
        </Col>
      </Row>
    </Card>
  );
};

export default ChartsSection;
