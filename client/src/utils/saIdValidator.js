// Identification number validator supporting:
// - South African ID: 13 digits (YYMMDD SSSS C A Z + Luhn checksum)
// - Lesotho National ID: 12 digits (e.g. 056228252123)
// - Passport: 6-12 alphanumeric characters (e.g. RC252072)

/**
 * Validate a South African ID number.
 * @param {string} rawId
 * @returns {string|null} A human-readable error message, or null if the ID is valid.
 */
export function validateSAID(rawId) {
  const id = String(rawId || '').replace(/\s+/g, '');

  if (!id) return 'ID Number is required.';
  if (!/^\d+$/.test(id)) return `ID Number must contain digits only (you entered "${rawId}").`;
  if (id.length < 13) return `ID Number is too short: ${id.length} digits entered, 13 required.`;
  if (id.length > 13) return `ID Number is too long: ${id.length} digits entered, 13 required.`;

  // Date of birth check
  const yy = parseInt(id.substring(0, 2), 10);
  const mm = parseInt(id.substring(2, 4), 10);
  const dd = parseInt(id.substring(4, 6), 10);
  const currentYY = new Date().getFullYear() % 100;
  const fullYear = yy <= currentYY ? 2000 + yy : 1900 + yy;
  const dob = new Date(Date.UTC(fullYear, mm - 1, dd));
  if (
    mm < 1 || mm > 12 ||
    dob.getUTCFullYear() !== fullYear ||
    dob.getUTCMonth() !== mm - 1 ||
    dob.getUTCDate() !== dd
  ) {
    return `ID Number has an invalid date of birth (${id.substring(0, 6)} is not a real YYMMDD date).`;
  }

  // Citizenship digit
  const citizenship = id.charAt(10);
  if (citizenship !== '0' && citizenship !== '1') {
    return 'ID Number is invalid: 11th digit (citizenship) must be 0 or 1.';
  }

  // Luhn checksum
  let sum = 0;
  for (let i = 0; i < 13; i++) {
    let digit = parseInt(id.charAt(12 - i), 10);
    if (i % 2 === 1) {
      digit *= 2;
      if (digit > 9) digit -= 9;
    }
    sum += digit;
  }
  if (sum % 10 !== 0) {
    return 'ID Number is invalid: checksum failed. Please re-check the digits (possible typo).';
  }

  return null;
}

/**
 * Validate an identification number by type.
 * @param {string} rawId
 * @param {'sa_id'|'lesotho_id'|'passport'} idType
 * @returns {string|null}
 */
export function validateIdentification(rawId, idType = 'sa_id') {
  const id = String(rawId || '').replace(/\s+/g, '');
  if (!id) return 'ID / Passport Number is required.';

  if (idType === 'lesotho_id') {
    if (!/^\d+$/.test(id)) return `Lesotho ID must contain digits only (you entered "${rawId}").`;
    if (id.length !== 12) return `Lesotho ID must be 12 digits (${id.length} entered).`;
    return null;
  }

  if (idType === 'passport') {
    if (!/^[A-Za-z0-9]{6,12}$/.test(id)) {
      return 'Passport Number must be 6 to 12 letters/numbers with no spaces or symbols (e.g. RC252072).';
    }
    return null;
  }

  return validateSAID(id);
}

/**
 * Detect likely ID type from an existing saved value.
 * @param {string} rawId
 * @returns {'sa_id'|'lesotho_id'|'passport'}
 */
export function detectIdType(rawId) {
  const id = String(rawId || '').replace(/\s+/g, '');
  if (!id) return 'sa_id';
  if (/^\d{12}$/.test(id)) return 'lesotho_id';
  if (!/^\d+$/.test(id) && /^[A-Za-z0-9]{6,12}$/.test(id)) return 'passport';
  return 'sa_id';
}

export default validateSAID;
