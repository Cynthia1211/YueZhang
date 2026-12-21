import { rateLimitMessage } from './apiErrors.js';

export function validateContact(fields) {
  const name = fields.name.trim();
  const contactInfo = fields.contactInfo.trim();
  const message = fields.message.trim();
  return {
    ...(!name || name.length > 100 || /[\r\n]/.test(name) ? { name: 'Please enter your name (up to 100 characters).' } : {}),
    ...(contactInfo.length > 200 || /[\r\n]/.test(contactInfo) ? { contactInfo: 'Please check your contact information.' } : {}),
    ...(!message || message.length > 2000 ? { message: 'Please enter a message (up to 2,000 characters).' } : {}),
  };
}

export async function submitContact(endpoint, fields, fetchRequest = fetch) {
  const errors = validateContact(fields);
  if (Object.keys(errors).length) throw new Error(Object.values(errors)[0]);
  const name = fields.name.trim();
  const contactInfo = fields.contactInfo.trim();
  const message = fields.message.trim();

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
