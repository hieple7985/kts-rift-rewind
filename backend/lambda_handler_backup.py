"""
Simplified Lambda handler for Rift Rewind
Working demo with Riot API integration
"""

import json
import logging
import os
from typing import Dict, Any, List
import requests

logger = logging.getLogger()
logger.setLevel(logging.INFO)

# Get API key from environment
RIOT_API_KEY = os.environ.get('RIOT_API_KEY', '')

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
        logger.error(f"Error fetching summoner: {response.status_code} - {response.text}")
        return None


def get_match_history(puuid: str, region: str, count: int = 20) -> List[str]:
    """Fetch match history"""
    routing = REGION_TO_ROUTING.get(region, 'americas')
    url = f"https://{routing}.api.riotgames.com/lol/match/v5/matches/by-puuid/{puuid}/ids"
    headers = {'X-Riot-Token': RIOT_API_KEY}
    params = {'start': 0, 'count': count}
    
    logger.info(f"Fetching match history for PUUID: {puuid}")
    response = requests.get(url, headers=headers, params=params, timeout=10)
    
    if response.status_code == 200:
        return response.json()
    else:
        logger.error(f"Error fetching matches: {response.status_code}")
        return []


def get_match_details(match_id: str, region: str) -> Dict[str, Any]:
    """Fetch match details"""
    routing = REGION_TO_ROUTING.get(region, 'americas')
    url = f"https://{routing}.api.riotgames.com/lol/match/v5/matches/{match_id}"
    headers = {'X-Riot-Token': RIOT_API_KEY}
    
    response = requests.get(url, headers=headers, timeout=10)
    
    if response.status_code == 200:
        return response.json()
    else:
        logger.warning(f"Error fetching match {match_id}: {response.status_code}")
        return None


def calculate_basic_metrics(matches: List[Dict], puuid: str) -> Dict[str, Any]:
    """Calculate basic metrics from matches"""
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
    
    kda = round((kills + assists) / max(deaths, 1), 2)
    win_rate = round((wins / total_matches) * 100, 2)
    avg_kills = round(kills / total_matches, 1)
    avg_deaths = round(deaths / total_matches, 1)
    avg_assists = round(assists / total_matches, 1)
    avg_gold = round(total_gold / total_matches)
    
    return {
        'total_matches': total_matches,
        'wins': wins,
        'losses': total_matches - wins,
        'win_rate': win_rate,
        'kda': kda,
        'avg_kills': avg_kills,
        'avg_deaths': avg_deaths,
        'avg_assists': avg_assists,
        'avg_gold': avg_gold
    }


def handler(event: Dict[str, Any], context: Any) -> Dict[str, Any]:
    """Main Lambda handler"""
    try:
        logger.info(f"Received event: {json.dumps(event)}")
        
        # Extract HTTP info
        http_method = event.get('requestContext', {}).get('http', {}).get('method') or event.get('httpMethod', 'GET')
        path = event.get('rawPath') or event.get('path', '/')
        
        # Health check
        if path in ['/', '/health'] or http_method == 'GET':
            return {
                'statusCode': 200,
                'headers': {
                    'Content-Type': 'application/json',
                    'Access-Control-Allow-Origin': '*',
                },
                'body': json.dumps({
                    'status': 'ok',
                    'service': 'rift-rewind-api',
                    'version': '2.1.0',
                    'message': 'Simplified Lambda implementation with Riot API integration!',
                    'riot_api_configured': bool(RIOT_API_KEY)
                })
            }
        
        # Analysis endpoint
        if http_method == 'POST':
            # Parse body
            body = json.loads(event['body']) if isinstance(event.get('body'), str) else event.get('body', {})
            
            game_name = body.get('summoner_name') or body.get('gameName')
            tag_line = body.get('tag_line') or body.get('tagLine', 'NA1')
            region = body.get('region', 'na1')
            match_count = min(body.get('match_count', 20), 50)  # Limit to 50
            
            if not game_name:
                return {
                    'statusCode': 400,
                    'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
                    'body': json.dumps({'error': 'summoner_name or gameName is required'})
                }
            
            if not RIOT_API_KEY:
                return {
                    'statusCode': 500,
                    'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
                    'body': json.dumps({'error': 'RIOT_API_KEY not configured'})
                }
            
            # Fetch summoner
            logger.info(f"Analyzing {game_name}#{tag_line} in {region}")
            summoner = get_summoner_by_riot_id(game_name, tag_line, region)
            
            if not summoner:
                return {
                    'statusCode': 404,
                    'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
                    'body': json.dumps({'error': f'Summoner {game_name}#{tag_line} not found in {region}'})
                }
            
            puuid = summoner.get('puuid')
            logger.info(f"Found summoner with PUUID: {puuid}")
            
            # Fetch matches
            match_ids = get_match_history(puuid, region, match_count)
            
            if not match_ids:
                return {
                    'statusCode': 404,
                    'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
                    'body': json.dumps({'error': 'No matches found'})
                }
            
            logger.info(f"Found {len(match_ids)} matches, fetching details...")
            
            # Fetch match details
            matches = []
            for i, match_id in enumerate(match_ids):
                match_detail = get_match_details(match_id, region)
                if match_detail:
                    matches.append(match_detail)
                
                if (i + 1) % 5 == 0:
                    logger.info(f"Fetched {i + 1}/{len(match_ids)} matches")
            
            if not matches:
                return {
                    'statusCode': 404,
                    'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
                    'body': json.dumps({'error': 'Could not fetch match details'})
                }
            
            logger.info(f"Successfully fetched {len(matches)} match details")
            
            # Calculate metrics
            metrics = calculate_basic_metrics(matches, puuid)
            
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
                'message': 'Analysis complete! Full insights coming soon.'
            }
            
            logger.info("Analysis complete!")
            return {
                'statusCode': 200,
                'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
                'body': json.dumps(response_data)
            }
        
        # Not found
        return {
            'statusCode': 404,
            'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'error': 'Endpoint not found'})
        }
        
    except Exception as e:
        logger.error(f"Error: {str(e)}", exc_info=True)
        return {
            'statusCode': 500,
            'headers': {'Content-Type': 'application/json', 'Access-Control-Allow-Origin': '*'},
            'body': json.dumps({'error': f'Internal server error: {str(e)}'})
        }
