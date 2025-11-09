"""
Simplified Lambda handler for Rift Rewind with AWS Bedrock AI
"""

import json
import logging
import os
from typing import Dict, Any, List
import requests
import boto3

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Get API key from environment
RIOT_API_KEY = os.environ.get('RIOT_API_KEY', '')

# Initialize Bedrock client
try:
    bedrock_runtime = boto3.client('bedrock-runtime', region_name='us-east-1')
    BEDROCK_ENABLED = True
    logger.info("✅ Bedrock client initialized")
except Exception as e:
    logger.warning(f"⚠️ Bedrock not available: {e}")
    BEDROCK_ENABLED = False

# Regional routing
REGION_TO_ROUTING = {
    'na1': 'americas',
    'br1': 'americas',
    'la1': 'americas',
    'la2': 'americas',
    'kr': 'asia',
    'jp1': 'asia',
    'eun1': 'europe',
    'euw1': 'europe',
    'tr1': 'europe',
    'ru': 'europe',
}


def generate_ai_insight(player_data: Dict[str, Any]) -> str:
    """
    Generate AI-powered insight using AWS Bedrock (Claude)
    """
    if not BEDROCK_ENABLED:
        return "AI insights temporarily unavailable"
    
    try:
        # Extract key stats
        summoner_name = player_data.get('summoner', {}).get('game_name', 'Player')
        total_matches = player_data.get('metrics', {}).get('total_matches', 0)
        win_rate = player_data.get('metrics', {}).get('win_rate', 0)
        kda = player_data.get('metrics', {}).get('kda', 0)
        most_played = player_data.get('most_played', {}).get('name', 'Unknown')
        best_kda = 0
        
        # Find best KDA
        if player_data.get('highlights', {}).get('best_game'):
            best_kda = player_data['highlights']['best_game'].get('kda', 0)
        
        # Create prompt for Claude
        prompt = f"""You are an enthusiastic League of Legends esports commentator. Create an exciting, personalized 2-3 sentence recap of this player's performance. Make it sound epic and engaging!

Player Stats:
- Summoner: {summoner_name}
- Games Played: {total_matches}
- Win Rate: {win_rate}%
- KDA Ratio: {kda}
- Favorite Champion: {most_played}
- Best Game KDA: {best_kda}

Write an exciting recap that celebrates their achievements. Keep it under 100 words. Use emojis to make it fun!"""

        # Call Bedrock Claude
        request_body = json.dumps({
            "anthropic_version": "bedrock-2023-05-31",
            "max_tokens": 200,
            "messages": [
                {
                    "role": "user",
                    "content": prompt
                }
            ],
            "temperature": 0.7,
            "top_p": 0.9
        })
        
        logger.info("🤖 Calling AWS Bedrock Claude...")
        response = bedrock_runtime.invoke_model(
            modelId='anthropic.claude-3-haiku-20240307-v1:0',
            contentType='application/json',
            accept='application/json',
            body=request_body
        )
        
        response_body = json.loads(response['body'].read())
        ai_text = response_body.get('content', [{}])[0].get('text', '')
        
        logger.info(f"✅ AI insight generated: {ai_text[:50]}...")
        return ai_text.strip()
        
    except Exception as e:
        logger.error(f"❌ Bedrock error: {e}")
        # Fallback to simple message
        return f"🎮 {summoner_name} played {total_matches} matches with a {win_rate}% win rate! Main champion: {most_played}. Keep up the great work!"


def get_summoner_by_riot_id(game_name: str, tag_line: str, region: str) -> Dict[str, Any]:
    """Fetch summoner by Riot ID"""
    routing = REGION_TO_ROUTING.get(region, 'americas')
    url = f"https://{routing}.api.riotgames.com/riot/account/v1/accounts/by-riot-id/{game_name}/{tag_line}"
    headers = {'X-Riot-Token': RIOT_API_KEY}
    
    logger.info(f"Fetching summoner: {game_name}#{tag_line}")
    response = requests.get(url, headers=headers, timeout=10)
    
    if response.status_code == 200:
        return response.json()
    else:
        logger.error(f"Error fetching summoner: {response.status_code}")
        return None


def get_match_history(puuid: str, region: str, count: int = 20) -> List[str]:
    """Fetch match history"""
    routing = REGION_TO_ROUTING.get(region, 'americas')
    url = f"https://{routing}.api.riotgames.com/lol/match/v5/matches/by-puuid/{puuid}/ids"
    headers = {'X-Riot-Token': RIOT_API_KEY}
    params = {'start': 0, 'count': count}
    
    logger.info(f"Fetching match history")
    response = requests.get(url, headers=headers, params=params, timeout=10)
    
    if response.status_code == 200:
        return response.json()
    return []


def get_match_details(match_id: str, region: str) -> Dict[str, Any]:
    """Fetch match details"""
    routing = REGION_TO_ROUTING.get(region, 'americas')
    url = f"https://{routing}.api.riotgames.com/lol/match/v5/matches/{match_id}"
    headers = {'X-Riot-Token': RIOT_API_KEY}
    
    response = requests.get(url, headers=headers, timeout=10)
    
    if response.status_code == 200:
        return response.json()
    return None


def calculate_basic_metrics(matches: List[Dict], puuid: str) -> Dict[str, Any]:
    """Calculate basic metrics"""
    if not matches:
        return {}
    
    total_matches = len(matches)
    wins = 0
    kills = 0
    deaths = 0
    assists = 0
    total_gold = 0
    
    for match in matches:
        participants = match.get('info', {}).get('participants', [])
        for participant in participants:
            if participant.get('puuid') == puuid:
                if participant.get('win', False):
                    wins += 1
                kills += participant.get('kills', 0)
                deaths += participant.get('deaths', 0)
                assists += participant.get('assists', 0)
                total_gold += participant.get('goldEarned', 0)
                break
    
    losses = total_matches - wins
    win_rate = (wins / total_matches * 100) if total_matches > 0 else 0
    avg_kills = kills / total_matches if total_matches > 0 else 0
    avg_deaths = deaths / total_matches if total_matches > 0 else 0
    avg_assists = assists / total_matches if total_matches > 0 else 0
    avg_gold = total_gold / total_matches if total_matches > 0 else 0
    kda = (kills + assists) / max(deaths, 1)
    
    return {
        'total_matches': total_matches,
        'wins': wins,
        'losses': losses,
        'win_rate': round(win_rate, 1),
        'kda': round(kda, 2),
        'avg_kills': round(avg_kills, 1),
        'avg_deaths': round(avg_deaths, 1),
        'avg_assists': round(avg_assists, 1),
        'avg_gold': int(avg_gold)
    }


def analyze_champions(matches: List[Dict], puuid: str) -> List[Dict]:
    """Analyze champion performance"""
    champion_stats = {}
    
    for match in matches:
        participants = match.get('info', {}).get('participants', [])
        for participant in participants:
            if participant.get('puuid') == puuid:
                champ = participant.get('championName', 'Unknown')
                
                if champ not in champion_stats:
                    champion_stats[champ] = {
                        'name': champ,
                        'games': 0,
                        'wins': 0,
                        'kills': 0,
                        'deaths': 0,
                        'assists': 0
                    }
                
                stats = champion_stats[champ]
                stats['games'] += 1
                if participant.get('win', False):
                    stats['wins'] += 1
                stats['kills'] += participant.get('kills', 0)
                stats['deaths'] += participant.get('deaths', 0)
                stats['assists'] += participant.get('assists', 0)
                break
    
    # Calculate final stats
    champions = []
    for champ, stats in champion_stats.items():
        games = stats['games']
        champions.append({
            'name': champ,
            'games': games,
            'wins': stats['wins'],
            'losses': games - stats['wins'],
            'win_rate': round((stats['wins'] / games * 100), 1),
            'avg_kills': round(stats['kills'] / games, 1),
            'avg_deaths': round(stats['deaths'] / games, 1),
            'avg_assists': round(stats['assists'] / games, 1),
            'kda': round((stats['kills'] + stats['assists']) / max(stats['deaths'], 1), 2)
        })
    
    return sorted(champions, key=lambda x: x['games'], reverse=True)


def extract_highlights(matches: List[Dict], puuid: str) -> Dict[str, Any]:
    """Extract highlights"""
    best_kda = 0
    best_game = None
    max_kills = 0
    most_kills_game = None
    longest_duration = 0
    longest_game = None
    current_streak = 0
    max_streak = 0
    
    for match in matches:
        duration = match.get('info', {}).get('gameDuration', 0)
        participants = match.get('info', {}).get('participants', [])
        
        for participant in participants:
            if participant.get('puuid') == puuid:
                kills = participant.get('kills', 0)
                deaths = participant.get('deaths', 0)
                assists = participant.get('assists', 0)
                kda = (kills + assists) / max(deaths, 1)
                win = participant.get('win', False)
                champ = participant.get('championName', 'Unknown')
                
                if kda > best_kda:
                    best_kda = kda
                    best_game = {
                        'champion': champ,
                        'kills': kills,
                        'deaths': deaths,
                        'assists': assists,
                        'kda': round(kda, 1),
                        'win': win
                    }
                
                if kills > max_kills:
                    max_kills = kills
                    most_kills_game = {
                        'champion': champ,
                        'kills': kills,
                        'deaths': deaths,
                        'assists': assists
                    }
                
                if duration > longest_duration:
                    longest_duration = duration
                    longest_game = {
                        'duration': duration,
                        'duration_min': round(duration / 60, 1),
                        'champion': champ
                    }
                
                if win:
                    current_streak += 1
                    max_streak = max(max_streak, current_streak)
                else:
                    current_streak = 0
                
                break
    
    return {
        'best_game': best_game,
        'most_kills_game': most_kills_game,
        'longest_game': longest_game,
        'max_win_streak': max_streak
    }


def generate_fun_facts(data: Dict) -> List[str]:
    """Generate fun facts"""
    facts = []
    metrics = data.get('metrics', {})
    highlights = data.get('highlights', {})
    
    facts.append(f"Played {metrics.get('total_matches', 0)} matches analyzed")
    
    if highlights.get('best_game'):
        best = highlights['best_game']
        facts.append(f"Best KDA: {best.get('kda', 0)} on {best.get('champion', 'Unknown')}")
    
    if highlights.get('most_kills_game'):
        facts.append(f"Most kills in a game: {highlights['most_kills_game'].get('kills', 0)}")
    
    if highlights.get('max_win_streak', 0) > 0:
        facts.append(f"Longest win streak: {highlights['max_win_streak']} games")
    
    if highlights.get('longest_game'):
        facts.append(f"Longest game: {highlights['longest_game'].get('duration_min', 0)} minutes")
    
    total_kills = int(metrics.get('avg_kills', 0) * metrics.get('total_matches', 0))
    if total_kills > 0:
        facts.append(f"Total kills: {total_kills}")
    
    champions = data.get('champions', [])
    if champions:
        facts.append(f"Champion pool: {len(champions)} unique champions")
    
    return facts


def handler(event, context):
    """Lambda handler"""
    try:
        logger.info(f"Received event: {json.dumps(event)}")
        
        # Parse body
        if isinstance(event.get('body'), str):
            body = json.loads(event['body'])
        else:
            body = event.get('body', {})
        
        game_name = body.get('gameName')
        tag_line = body.get('tagLine', 'NA1')
        region = body.get('region', 'na1')
        match_count = body.get('match_count', 20)
        
        if not game_name:
            return {
                'statusCode': 400,
                'headers': {'Content-Type': 'application/json'},
                'body': json.dumps({'error': 'gameName required'})
            }
        
        logger.info(f"Analyzing {game_name}#{tag_line} in {region}")
        
        # Fetch summoner
        account = get_summoner_by_riot_id(game_name, tag_line, region)
        if not account:
            return {
                'statusCode': 404,
                'headers': {'Content-Type': 'application/json'},
                'body': json.dumps({'error': 'Summoner not found'})
            }
        
        puuid = account.get('puuid')
        logger.info(f"Found summoner with PUUID: {puuid}")
        
        # Fetch matches
        match_ids = get_match_history(puuid, region, match_count)
        if not match_ids:
            return {
                'statusCode': 404,
                'headers': {'Content-Type': 'application/json'},
                'body': json.dumps({'error': 'No matches found'})
            }
        
        logger.info(f"Found {len(match_ids)} matches, fetching details...")
        
        # Fetch match details
        matches = []
        for i, match_id in enumerate(match_ids):
            match_detail = get_match_details(match_id, region)
            if match_detail:
                matches.append(match_detail)
            
            if (i + 1) % 10 == 0:
                logger.info(f"Fetched {i + 1}/{len(match_ids)} matches")
        
        logger.info(f"Successfully fetched {len(matches)} match details")
        
        # Calculate metrics
        metrics = calculate_basic_metrics(matches, puuid)
        champions = analyze_champions(matches, puuid)
        highlights = extract_highlights(matches, puuid)
        
        # Build response
        response_data = {
            'summoner': {
                'game_name': game_name,
                'tag_line': tag_line,
                'riot_id': f"{game_name}#{tag_line}",
                'puuid': puuid
            },
            'region': region,
            'metrics': metrics,
            'champions': champions,
            'most_played': champions[0] if champions else None,
            'highlights': highlights,
            'fun_facts': generate_fun_facts({
                'metrics': metrics,
                'champions': champions,
                'highlights': highlights
            }),
            'year_in_review': {
                'total_matches': metrics.get('total_matches', 0),
                'favorite_champion': champions[0]['name'] if champions else 'Unknown',
                'best_performance': highlights.get('best_game'),
                'champion_pool': len(champions),
                'win_streak_record': highlights.get('max_win_streak', 0)
            }
        }
        
        # 🤖 GENERATE AI INSIGHT using AWS Bedrock
        logger.info("🤖 Generating AI-powered insight...")
        ai_insight = generate_ai_insight(response_data)
        response_data['ai_insight'] = ai_insight
        logger.info(f"✅ AI insight added to response")
        
        return {
            'statusCode': 200,
            'headers': {
                'Content-Type': 'application/json',
                
                
                
            },
            'body': json.dumps(response_data)
        }
        
    except Exception as e:
        logger.error(f"Error: {str(e)}", exc_info=True)
        return {
            'statusCode': 500,
            'headers': {'Content-Type': 'application/json'},
            'body': json.dumps({'error': str(e)})
        }
