/* global process */
import {
  isHoneypotTriggered,
  validateName,
  validateEmail,
  validateCity,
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

// 2. Validate Name (Nome e cognome)
assert(validateName('Marco Rossi').valid, 'Nome e cognome validi');
assert(validateName('Maria Chiara De Luca').valid, 'Nome e cognome composti validi');
assert(validateName("Luca D'Angelo").valid, 'Nome con apostrofo valido');
assert(validateName('Anna-Maria Bianchi').valid, 'Nome con trattino valido');
assert(!validateName('Marco').valid, 'Solo nome senza cognome rifiutato');
assert(!validateName('M').valid, 'Nome troppo corto rifiutato');
assert(!validateName('Mario123 Rossi').valid, 'Nome con numeri rifiutato');
assert(!validateName('Test11 Dic1').valid, 'Nome e cognome con numeri rifiutato');
assert(!validateName('http://spam.ru test').valid, 'Nome con link http rifiutato');
assert(!validateName('Guarda www.test.com').valid, 'Nome con www rifiutato');
assert(!validateName('12345 67890').valid, 'Nome senza lettere rifiutato');

// 2b. Validate Email
assert(validateEmail('giulia.rossi@example.it').valid, 'Email valida');
assert(!validateEmail('').valid, 'Email vuota rifiutata');
assert(!validateEmail('giulia@').valid, 'Email incompleta rifiutata');
assert(!validateEmail('giulia.rossi.it').valid, 'Email senza @ rifiutata');

// 2c. Validate City
assert(validateCity('Milano').valid, 'Città semplice valida');
assert(validateCity("L'Aquila").valid, 'Città con apostrofo valida');
assert(validateCity('Reggio Emilia (RE)').valid, 'Città con provincia tra parentesi valida');
assert(validateCity('Forlì').valid, 'Città con accento valida');
assert(!validateCity('').valid, 'Città vuota rifiutata');
assert(!validateCity('M').valid, 'Città di 1 carattere rifiutata');
assert(!validateCity('Milano 20100').valid, 'Città con numeri rifiutata');
assert(!validateCity('http://spam.it').valid, 'Città con link rifiutata');

// 3. Validate Phone
assert(validatePhone('+39', '3401234567').valid, 'Cellulare italiano valido');
assert(validatePhone('+39', '333 4567890').valid, 'Cellulare italiano con spazi valido');
assert(!validatePhone('+39', '06 123456').valid, 'Numero fisso italiano che non inizia per 3 rifiutato');
assert(!validatePhone('+39', '34012').valid, 'Numero italiano troppo corto rifiutato');
assert(!validatePhone('+39', '1111111111').valid, 'Numero fittizio a cifre uguali rifiutato');
assert(!validatePhone('+39', '123456789').valid, 'Numero fittizio sequenziale rifiutato');
assert(validatePhone('+1', '4155552671').valid, 'Numero internazionale non +39 valido');

console.log('✅ TUTTI I TEST DI SICUREZZA SUPERATI!');
