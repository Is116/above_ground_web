// One-time setup helper: generates a TOTP secret for one admin and prints a QR code
// to scan into Google Authenticator / Authy / 1Password, plus the raw secret for manual entry.
//
// Usage:
//   node scripts/setup-totp.mjs "Isuru"
//   node scripts/setup-totp.mjs "Second Admin"
//
// Run it once per person, then put each printed secret into .env as
// ADMIN_TOTP_SECRET_1 / ADMIN_TOTP_SECRET_2 (see src/lib/auth.ts).

import { authenticator } from 'otplib';
import qrcode from 'qrcode-terminal';

const label = process.argv[2];
if (!label) {
  console.error('Usage: node scripts/setup-totp.mjs "<name for this admin>"');
  process.exit(1);
}

const issuer = 'AG Admin';
const secret = authenticator.generateSecret();
const uri = authenticator.keyuri(label, issuer, secret);

console.log(`\nTOTP secret for "${label}":\n`);
console.log(`  ${secret}\n`);
console.log('Scan this QR code in your authenticator app:\n');
qrcode.generate(uri, { small: true });
console.log(`\nCan't scan? Enter manually in the app:`);
console.log(`  Account name: ${label}`);
console.log(`  Key: ${secret}`);
console.log(`  Type: Time based\n`);
console.log('Then add this secret to .env (pick an unused slot):');
console.log(`  ADMIN_TOTP_SECRET_1="${secret}"`);
console.log('  (or ADMIN_TOTP_SECRET_2 for the second person)\n');
