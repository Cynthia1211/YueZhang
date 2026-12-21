export async function rateLimitMessage(response, fallback) {
  try {
    const data = await response.json();
    if (typeof data.detail === 'string' && data.detail.trim()) return data.detail;
  } catch {
    // A missing or malformed response body should still produce a useful message.
  }
  return fallback;
}

export async function chatHttpError(response) {
  if (response.status === 422) return 'Please check your message and try again.';
  if (response.status === 429) return rateLimitMessage(response, 'Too many requests. Please try again later.');
  if (response.status === 404) return 'This conversation has expired. Please start a new chat.';
  if (response.status === 409) return 'Please wait for the current response to finish.';
  if (response.status === 503) return 'The chat service is temporarily unavailable. Please try again later.';
  return 'Unable to reach the chat service. Please try again later.';
}
