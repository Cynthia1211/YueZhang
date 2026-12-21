import { rateLimitMessage } from './apiErrors.js';

export async function submitContact(endpoint, fields, fetchRequest = fetch) {
  const name = fields.name.trim();
  const contactInfo = fields.contactInfo.trim();
  const message = fields.message.trim();
  if (!name || name.length > 100 || /[\r\n]/.test(name)) throw new Error('Please enter your name on one line, using up to 100 characters.');
  if (contactInfo.length > 200 || /[\r\n]/.test(contactInfo)) throw new Error('Please enter your contact information on one line, using up to 200 characters.');
  if (!message || message.length > 2000) throw new Error('Please enter a message of up to 2,000 characters.');

  let response;
  try {
    response = await fetchRequest(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, contact_info: contactInfo, message, website: '' }),
    });
  } catch {
    throw new Error('The connection was interrupted. Your message may have been received; please check before sending again.');
  }
  if (response.status === 422) throw new Error('Please check your name, contact information, and message.');
  if (response.status === 429) throw new Error(await rateLimitMessage(response, 'Too many messages have been sent. Please try again later.'));
  if (response.status === 503) throw new Error('Your message could not be saved. Please try again later.');
  if (response.status !== 201) throw new Error('Your message could not be submitted. Please try again later.');
}
