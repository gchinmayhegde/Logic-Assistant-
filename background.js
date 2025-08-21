// background.js: Service worker for API calls and message handling.

// Placeholder OpenRouter API endpoint and model
const API_ENDPOINT = 'https://openrouter.ai/api/v1/chat/completions';
const MODEL = 'gpt-4o-mini';  // Placeholder model

// Listen for messages from content.js
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.action === 'getAnalysis') {
    handleAnalysis(request.problemText).then(sendResponse);
    return true;  // Async response
  } else if (request.action === 'getStarterCode') {
    handleStarterCode(request.problemText).then(sendResponse);
    return true;
  }
});

// Function to get API key from storage
async function getApiKey() {
  const { apiKey } = await chrome.storage.local.get('apiKey');
  return apiKey;
}

// Helper to sanitize AI response (strip code fences if present)
function sanitizeJsonResponse(content) {
  content = content.trim();
  if (content.startsWith('```json') && content.endsWith('```')) {
    content = content.slice(7, -3).trim();
  } else if (content.startsWith('```') && content.endsWith('```')) {
    content = content.slice(3, -3).trim();
  }
  return content;
}

// Handle analysis API call
async function handleAnalysis(problemText) {
  const apiKey = await getApiKey();
  if (!apiKey) return { error: 'API key not set. Please configure in the extension popup.' };

  const prompt = `Analyze this problem: "${problemText}"\n\nRespond ONLY with valid JSON, no other text, no formatting, no code fences: { "inputsOutputs": "concise I/O format", "constraints": "listed constraints and edges", "logicalPlan": "step-by-step plan", "mistakes": "common pitfalls" }`;

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    if (!response.ok) throw new Error('API request failed.');
    const data = await response.json();
    let content = data.choices[0].message.content;
    content = sanitizeJsonResponse(content);
    const parsed = JSON.parse(content);  // Parse sanitized content
    return { data: { ...parsed, problemText } };  // Include problemText for starter
  } catch (err) {
    return { error: 'API error: ' + err.message };
  }
}

// Handle starter code API call
async function handleStarterCode(problemText) {
  const apiKey = await getApiKey();
  if (!apiKey) return { error: 'API key not set.' };

  const prompt = `For this problem: "${problemText}"\n\nProvide partial starter code (not full solution), e.g., function signature and initial variables. Respond ONLY with valid JSON, no other text, no formatting, no code fences: { "starterCode": "code snippet" }`;

  try {
    const response = await fetch(API_ENDPOINT, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`
      },
      body: JSON.stringify({
        model: MODEL,
        messages: [{ role: 'user', content: prompt }]
      })
    });
    if (!response.ok) throw new Error('API request failed.');
    const data = await response.json();
    let content = data.choices[0].message.content;
    content = sanitizeJsonResponse(content);
    const parsed = JSON.parse(content);
    return { data: parsed };
  } catch (err) {
    return { error: 'API error: ' + err.message };
  }
}