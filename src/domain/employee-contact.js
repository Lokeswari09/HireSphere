import { ValidationError } from '../core/errors.js';

export function validateContactInput(input) {
  const data = input && typeof input === 'object' ? input : {};
  const out = {};
  if (data.phone !== undefined && data.phone !== null && data.phone !== '') {
    if (typeof data.phone !== 'string' || data.phone.trim().length < 7 || data.phone.trim().length > 30) {
      throw new ValidationError('Invalid phone number', { phone: 'must be 7-30 characters' });
    }
    out.phone = data.phone.trim();
  }
  if (data.address !== undefined && data.address !== null) {
    if (typeof data.address !== 'string' || data.address.trim().length > 400) {
      throw new ValidationError('Invalid address', { address: 'must be a string up to 400 characters' });
    }
    out.address = data.address.trim();
  }
  const emergency = data.emergencyContact;
  if (emergency !== undefined && emergency !== null) {
    if (!emergency || typeof emergency !== 'object') {
      throw new ValidationError('Invalid emergency contact', { emergencyContact: 'must be an object' });
    }
    const name = typeof emergency.name === 'string' ? emergency.name.trim() : '';
    const phone = typeof emergency.phone === 'string' ? emergency.phone.trim() : '';
    const relationship = typeof emergency.relationship === 'string' ? emergency.relationship.trim() : '';
    if (name.length < 2 || phone.length < 7) {
      throw new ValidationError('Invalid emergency contact', { emergencyContact: 'requires name and phone' });
    }
    out.emergencyContact = { name, phone, relationship };
  }
  if (Object.keys(out).length === 0) throw new ValidationError('No contact fields provided');
  return out;
}
