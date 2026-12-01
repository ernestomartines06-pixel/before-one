/* global process */
import {
  isHoneypotTriggered,
  validateName,
  validatePhone
} from './security.js';

function assert(condition, message) {
  if (!condition) {
    console.error('❌ FAILED:', message);
    process.exit(1);
  }
}

console.log('🧪 Test suite per security.js...');

// 1. Honeypot
assert(!isHoneypotTriggered(''), 'Honeypot vuoto è valido');
assert(!isHoneypotTriggered(null), 'Honeypot null è valido');
assert(!isHoneypotTriggered(undefined), 'Honeypot undefined è valido');
assert(isHoneypotTriggered('bot-text'), 'Honeypot con testo viene intercettato');
assert(isHoneypotTriggered('  spam  '), 'Honeypot con spazi viene intercettato');

// 2. Validate Name
assert(validateName('Marco').valid, 'Nome normale valido');
assert(validateName('Maria Chiara').valid, 'Nome composto valido');
assert(!validateName('M').valid, 'Nome troppo corto rifiutato');
assert(!validateName('http://spam.ru').valid, 'Nome con link http rifiutato');
assert(!validateName('Guarda www.test.com').valid, 'Nome con www rifiutato');
assert(!validateName('12345').valid, 'Nome senza lettere rifiutato');

// 3. Validate Phone
assert(validatePhone('+39', '3401234567').valid, 'Cellulare italiano valido');
assert(validatePhone('+39', '333 4567890').valid, 'Cellulare italiano con spazi valido');
assert(!validatePhone('+39', '06 123456').valid, 'Numero fisso italiano che non inizia per 3 rifiutato');
assert(!validatePhone('+39', '34012').valid, 'Numero italiano troppo corto rifiutato');
assert(!validatePhone('+39', '1111111111').valid, 'Numero fittizio a cifre uguali rifiutato');
assert(!validatePhone('+39', '123456789').valid, 'Numero fittizio sequenziale rifiutato');
assert(validatePhone('+1', '4155552671').valid, 'Numero internazionale non +39 valido');

console.log('✅ TUTTI I TEST DI SICUREZZA SUPERATI!');
