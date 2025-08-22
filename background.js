// background.js: Service worker for API calls and message handling

const API_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'gpt-4o-mini';

// Listen for messages from content.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getAnalysis') {
    handleAnalysis(request.problemText).then(sendResponse).catch(err => {
      sendResponse({ error: 'Background script error: ' + err.message });
    });
    return true; // Async response
  } else if (request.action === 'getStarterCode') {
    handleStarterCode(request.problemText).then(sendResponse).catch(err => {
      sendResponse({ error: 'Background script error: ' + err.message });
    });
    return true;
  }
});

// Function to get API key from storage
async function getApiKey() {
  try {
    const result = await chrome.storage.local.get('apiKey');
    return result.apiKey;
  } catch (err) {
    throw new Error('Failed to retrieve API key from storage');
  }
}

// Helper to sanitize AI response (strip code fences and extra text)
function sanitizeJsonResponse(content) {
  if (!content) return content;
  
  content = content.trim();
  
  // Remove markdown code fences
  if (content.startsWith('```json') && content.endsWith('```')) {
    content = content.slice(7, -3).trim();
  } else if (content.startsWith('```') && content.endsWith('```')) {
    content = content.slice(3, -3).trim();
  }
  
  // Find JSON object boundaries
  const jsonStart = content.indexOf('{');
  const jsonEnd = content.lastIndexOf('}');
  
  if (jsonStart !== -1 && jsonEnd !== -1 && jsonEnd > jsonStart) {
    content = content.substring(jsonStart, jsonEnd + 1);
  }
  
  return content;
}

// Handle analysis API call
async function handleAnalysis(problemText) {
  const apiKey = await getApiKey();
  if (!apiKey) {
    return { error: 'API key not set. Please configure in the extension popup.' };
  }

  const prompt = `Analyze this programming problem: "${problemText}"

Respond ONLY with valid JSON object, no other text, no formatting, no code fences:
{
  "inputsOutputs": "concise I/O format description",
  "constraints": "listed constraints and edge cases",
  "logicalPlan": "step-by-step algorithmic plan",
  "mistakes": "common pitfalls to avoid"
}`;

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': chrome.runtime.getURL(''),
        'X-Title': 'Logic Builder Coach'
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 1000,
        temperature: 0.7
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`API request failed: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    if (!data.choices || !data.choices[0] || !data.choices[0].message) {
      throw new Error('Invalid API response structure');
    }

    let content = data.choices[0].message.content;
    content = sanitizeJsonResponse(content);
    
    if (!content) {
      throw new Error('Empty response from API');
    }

    const parsed = JSON.parse(content);
    
    // Validate required fields
    if (!parsed.inputsOutputs || !parsed.constraints || !parsed.logicalPlan || !parsed.mistakes) {
      throw new Error('Missing required fields in API response');
    }

    return { data: { ...parsed, problemText } };
  } catch (err) {
    console.error('Analysis API error:', err);
    return { error: 'API error: ' + err.message };
  }
}

// Handle starter code API call
async function handleStarterCode(problemText) {
  const apiKey = await getApiKey();
  if (!apiKey) {
    return { error: 'API key not set. Please configure in the extension popup.' };
  }

  const prompt = `For this programming problem: "${problemText}"

Provide partial starter code (not full solution), such as function signature, initial variables, or basic structure.

Respond ONLY with valid JSON object, no other text, no formatting, no code fences:
{
  "starterCode": "partial code snippet with function signature and basic setup"
}`;

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': chrome.runtime.getURL(''),
        'X-Title': 'Logic Builder Coach'
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }],
        response_format: { type: "json_object" },
        max_tokens: 500,
        temperature: 0.3
      })
    });

    if (!response.ok) {
      const errorData = await response.text();
      throw new Error(`API request failed: ${response.status} - ${errorData}`);
    }

    const data = await response.json();
    let content = data.choices[0].message.content;
    content = sanitizeJsonResponse(content);
    
    const parsed = JSON.parse(content);
    
    if (!parsed.starterCode) {
      throw new Error('Missing starterCode in API response');
    }
    
    return { data: parsed };
  } catch (err) {
    console.error('Starter code API error:', err);
    return { error: 'API error: ' + err.message };
  }
}