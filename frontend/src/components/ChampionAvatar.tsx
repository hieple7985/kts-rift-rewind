import { Avatar } from 'antd';
import { getChampionIcon } from '../utils/championIcons';
import { useState } from 'react';

interface ChampionAvatarProps {
  championName: string;
  size?: number;
  style?: React.CSSProperties;
}

const ChampionAvatar: React.FC<ChampionAvatarProps> = ({ 
  championName, 
  size = 64,
  style 
}) => {
  const [imageError, setImageError] = useState(false);
  const iconUrl = getChampionIcon(championName);

  if (imageError || !iconUrl) {
    return (
      <Avatar 
        size={size} 
        style={{ 
          ...style,
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)'
        }}
      >
        🏆
      </Avatar>
    );
  }

  return (
    <Avatar
      size={size}
      src={iconUrl}
      alt={championName}
      style={{
        ...style,
        border: '2px solid #d9d9d9'
      }}
      onError={() => {
        setImageError(true);
        return true;
      }}
    />
  );
};

export default ChampionAvatar;
