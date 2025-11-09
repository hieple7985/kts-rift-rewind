/**
 * API Configuration
 * Centralized API endpoint configuration
 */

// Lambda Function URL (AWS Lambda direct HTTPS endpoint)
export const API_CONFIG = {
  // Production API URL
  BASE_URL: 'https://mkdxecufn4hezzmxmtcn3cadma0yhgyh.lambda-url.us-east-1.on.aws/',
  
  // API metadata
  REGION: 'us-east-1',
  SERVICE: 'AWS Lambda',
  
  // Request defaults
  DEFAULT_MATCH_COUNT: 20,
  REQUEST_TIMEOUT: 30000, // 30 seconds
  
  // Health check
  HEALTH_CHECK_ENABLED: true,
} as const;

/**
 * Verify API URL is accessible
 */
export async function checkApiHealth(): Promise<boolean> {
  try {
    const response = await fetch(API_CONFIG.BASE_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ gameName: 'health-check' }),
      signal: AbortSignal.timeout(5000) // 5 second timeout
    });
    
    // API is healthy if it responds (even with 400/404)
    return response.status === 400 || response.status === 404 || response.status === 200;
  } catch (err) {
    console.error('API health check failed:', err);
    return false;
  }
}

/**
 * Get API status message
 */
export function getApiStatusMessage(isHealthy: boolean): string {
  if (isHealthy) {
    return `✅ Connected to ${API_CONFIG.SERVICE} (${API_CONFIG.REGION})`;
  }
  return `❌ Unable to connect to API: ${API_CONFIG.BASE_URL}`;
}

