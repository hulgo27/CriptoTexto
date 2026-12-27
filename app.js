/**
 * CriptoTexto - client-side text transcription/encoding tool.
 * All processing happens locally in the browser.
 */
(() => {
  'use strict';

  // -----------------------------
  // DOM
  // -----------------------------
  const inputText = document.getElementById('inputText');
  const outputText = document.getElementById('outputText');
  const methodSelect = document.getElementById('methodSelect');
  const shiftGroup = document.getElementById('shiftGroup');
  const shiftInput = document.getElementById('shiftInput');
  const shiftDown = document.getElementById('shiftDown');
  const shiftUp = document.getElementById('shiftUp');
  const keyGroup = document.getElementById('keyGroup');
  const keyInput = document.getElementById('keyInput');
  const swapBtn = document.getElementById('swapBtn');
  const copyBtn = document.getElementById('copyBtn');
  const clearBtn = document.getElementById('clearBtn');
  const inputCount = document.getElementById('inputCount');
  const outputCount = document.getElementById('outputCount');
  const inputLabel = document.getElementById('inputLabel');
  const outputLabel = document.getElementById('outputLabel');
  const methodHintText = document.getElementById('methodHintText');
  const statusLine = document.getElementById('statusLine');
  const statusText = document.getElementById('statusText');
  const directionInputs = Array.from(document.querySelectorAll('input[name="direction"]'));
  const methodInfo = document.getElementById('methodInfo');
  const methodInfoToggle = document.getElementById('methodInfoToggle');
  const methodInfoName = document.getElementById('methodInfoName');
  const methodInfoDesc = document.getElementById('methodInfoDesc');
  const methodInfoExampleIn = document.getElementById('methodInfoExampleIn');
  const methodInfoExampleOut = document.getElementById('methodInfoExampleOut');
  const methodInfoNotes = document.getElementById('methodInfoNotes');
  const methodInfoTipWrap = document.getElementById('methodInfoTipWrap');
  const methodInfoTip = document.getElementById('methodInfoTip');
  const openMethodGuideBtn = document.getElementById('openMethodGuideBtn');
  const viewTool = document.getElementById('view-tool');
  const viewMethods = document.getElementById('view-methods');
  const methodsGrid = document.getElementById('methodsGrid');
  const methodsCount = document.getElementById('methodsCount');
  const backToToolBtn = document.getElementById('backToToolBtn');
  const navLinks = Array.from(document.querySelectorAll('.nav-link[data-view]'));

  // -----------------------------
  // Method metadata
  // -----------------------------
  const METHODS = {
    caesar: {
      name: 'Cifrado César',
      hint: 'Desplaza cada letra un número fijo de posiciones en el alfabeto. Los números y símbolos no cambian.',
      description: 'El cifrado César desplaza cada letra del alfabeto un número fijo de posiciones. Por ejemplo, con un desplazamiento de 3, la A se convierte en D, la B en E y así sucesivamente. Al llegar al final del alfabeto, vuelve a empezar. Para descifrar, se aplica el mismo desplazamiento en sentido contrario.',
      exampleIn: 'HOLA',
      exampleOut: 'KROD',
      notes: [
        'Solo cambia las letras (A-Z). Números, espacios y signos se mantienen igual.',
        'Respeta mayúsculas y minúsculas.',
        'El desplazamiento puede ir de -25 a 25.'
      ],
      tip: 'Usa "Intercambiar" para pasar el resultado como entrada y probar el descifrado al instante.',
      supportsDirection: true,
      usesShift: true,
      usesKey: false,
      encodeLabel: 'Cifrar',
      decodeLabel: 'Descifrar',
      inputEncode: 'Texto original',
      outputEncode: 'Texto cifrado',
      inputDecode: 'Texto cifrado',
      outputDecode: 'Texto descifrado'
    },
    vigenere: {
      name: 'Cifrado Vigenère',
      hint: 'Cifra usando una palabra clave: cada letra de la clave indica cuánto se desplaza cada letra del mensaje.',
      description: 'El cifrado Vigenère es una mejora del César que usa una palabra clave en lugar de un solo número. Cada letra de la clave indica un desplazamiento (A = 0, B = 1, C = 2...). La clave se repite a lo largo del mensaje. Para descifrar, se resta el desplazamiento de la clave en vez de sumarlo.',
      exampleIn: 'HOLA  (clave: CLAVE)',
      exampleOut: 'JZLV',
      notes: [
        'Debes introducir una palabra clave (solo se usan sus letras).',
        'La clave se repite automáticamente para cubrir todo el texto.',
        'Los números, espacios y símbolos no cambian y no consumen letras de la clave.'
      ],
      tip: 'Usa una clave fácil de recordar. La misma clave sirve para cifrar y para descifrar (cambiando la dirección).',
      supportsDirection: true,
      usesShift: false,
      usesKey: true,
      encodeLabel: 'Cifrar',
      decodeLabel: 'Descifrar',
      inputEncode: 'Texto original',
      outputEncode: 'Texto cifrado',
      inputDecode: 'Texto cifrado',
      outputDecode: 'Texto descifrado'
    },
    rot13: {
      name: 'ROT13',
      hint: 'Un caso especial de César que desplaza 13 posiciones. Aplicarlo dos veces devuelve el texto original.',
      description: 'ROT13 es una variante del cifrado César con un desplazamiento fijo de 13 posiciones. Como el alfabeto tiene 26 letras, aplicar ROT13 una vez cifra el texto y aplicarlo una segunda vez lo devuelve a su forma original.',
      exampleIn: 'HOLA MUNDO',
      exampleOut: 'UBYN ZHAQB',
      notes: [
        'El desplazamiento es siempre 13 (no se puede cambiar).',
        'Cifrar y descifrar hacen exactamente lo mismo.',
        'Solo afecta a las letras; lo demás queda igual.'
      ],
      tip: 'Es útil para ocultar spoilers o respuestas de forma rápida, sin una clave secreta.',
      supportsDirection: true,
      usesShift: false,
      encodeLabel: 'Cifrar',
      decodeLabel: 'Descifrar',
      inputEncode: 'Texto original',
      outputEncode: 'Texto ROT13',
      inputDecode: 'Texto ROT13',
      outputDecode: 'Texto original'
    },
    atbash: {
      name: 'Atbash',
      hint: 'Sustituye cada letra por su opuesta en el alfabeto (A ↔ Z, B ↔ Y). Es simétrico: cifrar y descifrar es lo mismo.',
      description: 'Atbash es un cifrado por sustitución que reemplaza cada letra por su equivalente en el alfabeto invertido: la A se convierte en Z, la B en Y, la C en X, y así hasta el final. Es un método muy antiguo y simétrico.',
      exampleIn: 'HOLA',
      exampleOut: 'SLOZ',
      notes: [
        'Es simétrico: aplicar la misma operación descifra el mensaje.',
        'No necesita clave ni desplazamiento.',
        'Solo transforma letras; números y símbolos no cambian.'
      ],
      tip: 'Si ves un texto que parece "reflejado" letra a letra, prueba Atbash.',
      supportsDirection: true,
      usesShift: false,
      encodeLabel: 'Cifrar',
      decodeLabel: 'Descifrar',
      inputEncode: 'Texto original',
      outputEncode: 'Texto transformado',
      inputDecode: 'Texto transformado',
      outputDecode: 'Texto original'
    },
    base64: {
      name: 'Base64',
      hint: 'Codifica el texto en Base64 (compatible con UTF-8). Útil para transportar datos como texto seguro.',
      description: 'Base64 es un esquema de codificación que convierte datos (incluido texto) en una cadena formada por letras, números, "+" y "/". No es un cifrado de seguridad, sino una forma de representar datos para transportarlos con seguridad en sistemas que solo manejan texto.',
      exampleIn: 'Hola',
      exampleOut: 'SG9sYQ==',
      notes: [
        'No es un cifrado seguro: cualquiera puede decodificarlo.',
        'Esta herramienta lo hace compatible con acentos y caracteres UTF-8.',
        'El resultado suele terminar en "=" o "==" como relleno.'
      ],
      tip: 'Es común en correos, APIs y datos incrustados (por ejemplo, imágenes en línea).',
      supportsDirection: true,
      usesShift: false,
      encodeLabel: 'Codificar',
      decodeLabel: 'Decodificar',
      inputEncode: 'Texto original',
      outputEncode: 'Texto en Base64',
      inputDecode: 'Texto en Base64',
      outputDecode: 'Texto decodificado'
    },
    binary: {
      name: 'Binario',
      hint: 'Convierte cada carácter a su representación binaria de 8 bits (UTF-8). Para descifrar, separa los bytes con espacios.',
      description: 'La representación binaria muestra cada carácter como una secuencia de bits (0 y 1). En esta herramienta, cada byte se escribe en 8 bits y los bytes se separan con espacios, lo que hace fácil ver y copiar el resultado.',
      exampleIn: 'Hi',
      exampleOut: '01001000 01101001',
      notes: [
        'Cada byte se representa con 8 dígitos binarios.',
        'Para descifrar, puedes pegar los bytes separados por espacios.',
        'Los caracteres con acento o emojis usan varios bytes (UTF-8).'
      ],
      tip: 'Si pegas una cadena continua de 0 y 1, su longitud debe ser múltiplo de 8.',
      supportsDirection: true,
      usesShift: false,
      encodeLabel: 'Codificar',
      decodeLabel: 'Decodificar',
      inputEncode: 'Texto original',
      outputEncode: 'Texto en binario',
      inputDecode: 'Texto en binario',
      outputDecode: 'Texto decodificado'
    },
    hex: {
      name: 'Hexadecimal',
      hint: 'Convierte cada byte del texto a su valor hexadecimal. Para descifrar, acepta espacios, saltos de línea o bloques continuos.',
      description: 'El sistema hexadecimal representa valores usando 16 símbolos (0-9 y a-f). Cada byte del texto se convierte en dos dígitos hexadecimales. Es muy usado en programación para ver datos en bruto de forma compacta.',
      exampleIn: 'Hola',
      exampleOut: '48 6f 6c 61',
      notes: [
        'Cada byte se convierte en dos caracteres hexadecimales.',
        'Al descifrar se aceptan espacios, comas o texto continuo.',
        'No distingue mayúsculas/minúsculas en la entrada hex.'
      ],
      tip: 'Es más compacto que el binario y muy común para representar colores, bytes y hashes.',
      supportsDirection: true,
      usesShift: false,
      encodeLabel: 'Codificar',
      decodeLabel: 'Decodificar',
      inputEncode: 'Texto original',
      outputEncode: 'Texto en hexadecimal',
      inputDecode: 'Texto en hexadecimal',
      outputDecode: 'Texto decodificado'
    },
    morse: {
      name: 'Código Morse',
      hint: 'Convierte letras y números a puntos y rayas. Separa letras con espacios y palabras con " / ". Los acentos se aproximan a su letra base.',
      description: 'El código Morse representa letras y números mediante combinaciones de puntos (.) y rayas (-). En esta herramienta, las letras se separan con un espacio y las palabras con " / ", siguiendo una convención legible.',
      exampleIn: 'SOS',
      exampleOut: '... --- ...',
      notes: [
        'Las letras se separan con espacios y las palabras con " / ".',
        'Al codificar, los acentos se aproximan a su letra base (á → A).',
        'Al descifrar, el resultado se muestra en minúsculas por legibilidad.'
      ],
      tip: 'Para decodificar, respeta los espacios entre letras y usa " / " entre palabras.',
      supportsDirection: true,
      usesShift: false,
      encodeLabel: 'Codificar',
      decodeLabel: 'Decodificar',
      inputEncode: 'Texto original',
      outputEncode: 'Código Morse',
      inputDecode: 'Código Morse',
      outputDecode: 'Texto decodificado'
    },
    url: {
      name: 'URL (percent-encoding)',
      hint: 'Codifica caracteres especiales para usarlos en URLs (por ejemplo, espacios en %20). Útil para enlaces y parámetros.',
      description: 'La codificación URL (o percent-encoding) convierte caracteres especiales en secuencias que empiezan por "%", seguidas de un código hexadecimal. Esto permite incluir texto de forma segura dentro de enlaces y parámetros.',
      exampleIn: 'Hola mundo?',
      exampleOut: 'Hola%20mundo%3F',
      notes: [
        'Los espacios se convierten en %20.',
        'Es reversible: puedes decodificar una URL para leerla mejor.',
        'Muy útil para query strings y parámetros de enlaces.'
      ],
      tip: 'Si una URL se ve "rara" o llena de %XX, pégala aquí y usa "Decodificar".',
      supportsDirection: true,
      usesShift: false,
      encodeLabel: 'Codificar',
      decodeLabel: 'Decodificar',
      inputEncode: 'Texto original',
      outputEncode: 'Texto codificado para URL',
      inputDecode: 'Texto codificado para URL',
      outputDecode: 'Texto decodificado'
    },
    reverse: {
      name: 'Invertir texto',
      hint: 'Invierte el orden de los caracteres. Aplicarlo dos veces devuelve el texto original.',
      description: 'Este método invierte el orden de los caracteres del texto: el primero pasa a ser el último, y viceversa. Es una transformación simple y simétrica, útil para juegos, pruebas rápidas o efectos curiosos.',
      exampleIn: 'Hola mundo',
      exampleOut: 'odnum aloH',
      notes: [
        'Es simétrico: invertir dos veces devuelve el texto original.',
        'Funciona con letras, números, espacios y símbolos.',
        'Invierte por caracteres (code points), por lo que también maneja emojis.'
      ],
      tip: 'Combínalo con otro método (usando "Intercambiar") para hacer una transformación en dos pasos.',
      supportsDirection: true,
      usesShift: false,
      encodeLabel: 'Invertir',
      decodeLabel: 'Invertir',
      inputEncode: 'Texto original',
      outputEncode: 'Texto invertido',
      inputDecode: 'Texto invertido',
      outputDecode: 'Texto original'
    }
  };

  // -----------------------------
  // Morse tables
  // -----------------------------
  const MORSE_MAP = {
    'A': '.-',    'B': '-...',  'C': '-.-.',  'D': '-..',   'E': '.',
    'F': '..-.',  'G': '--.',   'H': '....',  'I': '..',    'J': '.---',
    'K': '-.-',   'L': '.-..',  'M': '--',    'N': '-.',    'O': '---',
    'P': '.--.',  'Q': '--.-',  'R': '.-.',   'S': '...',   'T': '-',
    'U': '..-',   'V': '...-',  'W': '.--',   'X': '-..-',  'Y': '-.--',
    'Z': '--..',
    '0': '-----', '1': '.----', '2': '..---', '3': '...--', '4': '....-',
    '5': '.....', '6': '-....', '7': '--...', '8': '---..', '9': '----.',
    '.': '.-.-.-', ',': '--..--', '?': '..--..', "'": '.----.', '!': '-.-.--',
    '/': '-..-.',  '(': '-.--.',  ')': '-.--.-', '&': '.-...',  ':': '---...',
    ';': '-.-.-.', '=': '-...-',  '+': '.-.-.',  '-': '-....-', '_': '..--.-',
    '"': '.-..-.', '$': '...-..-', '@': '.--.-.', '¿': '..-.-',  '¡': '--...-'
  };

  const REVERSE_MORSE = Object.create(null);
  for (const key of Object.keys(MORSE_MAP)) {
    REVERSE_MORSE[MORSE_MAP[key]] = key;
  }

  // -----------------------------
  // Utilities
  // -----------------------------
  function getDirection() {
    const checked = directionInputs.find((i) => i.checked);
    return checked ? checked.value : 'encode';
  }

  function setDirection(value) {
    directionInputs.forEach((i) => { i.checked = i.value === value; });
  }

  function getMethod() {
    return METHODS[methodSelect.value] ? methodSelect.value : 'caesar';
  }

  function getShift() {
    const raw = parseInt(shiftInput.value, 10);
    if (Number.isNaN(raw)) return 0;
    return Math.max(-25, Math.min(25, raw));
  }

  function normalizeShiftForDirection(shift, direction) {
    // For display/logic we apply the sign based on direction.
    // Encode uses shift as-is, decode uses inverse.
    return direction === 'decode' ? -shift : shift;
  }

  function mod(n, m) {
    return ((n % m) + m) % m;
  }

  function countChars(str) {
    // Count Unicode code points for a more honest count.
    return Array.from(str).length;
  }

  function pluralize(n, singular, plural) {
    return n === 1 ? singular : plural;
  }

  function updateCounts() {
    const inLen = countChars(inputText.value);
    const outLen = countChars(outputText.value);
    inputCount.textContent = inLen + ' ' + pluralize(inLen, 'carácter', 'caracteres');
    outputCount.textContent = outLen + ' ' + pluralize(outLen, 'carácter', 'caracteres');
  }

  function setStatus(message, type) {
    statusText.textContent = message;
    statusLine.classList.remove('is-error', 'is-ok');
    if (type === 'error') statusLine.classList.add('is-error');
    if (type === 'ok') statusLine.classList.add('is-ok');
  }

  function bytesToBinary(bytes) {
    const parts = [];
    for (let i = 0; i < bytes.length; i++) {
      parts.push(bytes[i].toString(2).padStart(8, '0'));
    }
    return parts.join(' ');
  }

  function bytesToHex(bytes) {
    const parts = [];
    for (let i = 0; i < bytes.length; i++) {
      parts.push(bytes[i].toString(16).padStart(2, '0'));
    }
    return parts.join(' ');
  }

  function hexToBytes(hex) {
    const clean = hex.trim().replace(/0x/gi, '').replace(/[\s,;:]/g, '');
    if (clean.length === 0) return new Uint8Array(0);
    if (!/^[0-9a-fA-F]+$/.test(clean)) {
      throw new Error('El texto contiene caracteres no válidos para hexadecimal.');
    }
    if (clean.length % 2 !== 0) {
      throw new Error('El hexadecimal debe tener un número par de dígitos.');
    }
    const bytes = new Uint8Array(clean.length / 2);
    for (let i = 0; i < clean.length; i += 2) {
      bytes[i / 2] = parseInt(clean.slice(i, i + 2), 16);
    }
    return bytes;
  }

  function binaryToBytes(bin) {
    const clean = bin.trim();
    if (clean.length === 0) return new Uint8Array(0);

    // Accept space-separated bytes or a continuous stream of 0/1.
    let tokens;
    if (/[\s,;:]/.test(clean)) {
      tokens = clean.split(/[\s,;:]+/).filter(Boolean);
    } else {
      if (!/^[01]+$/.test(clean)) {
        throw new Error('El texto contiene caracteres no válidos para binario.');
      }
      if (clean.length % 8 !== 0) {
        throw new Error('La cadena binaria debe tener múltiplos de 8 bits (o separar los bytes con espacios).');
      }
      tokens = clean.match(/.{8}/g) || [];
    }

    const bytes = new Uint8Array(tokens.length);
    for (let i = 0; i < tokens.length; i++) {
      const token = tokens[i];
      if (!/^[01]+$/.test(token)) {
        throw new Error('El binario solo puede contener 0, 1 y separadores.');
      }
      if (token.length !== 8) {
        throw new Error('Cada byte binario debe tener exactamente 8 bits: "' + token + '".');
      }
      bytes[i] = parseInt(token, 2);
    }
    return bytes;
  }

  function encodeBase64(text) {
    const bytes = new TextEncoder().encode(text);
    let binary = '';
    const chunk = 0x8000;
    for (let i = 0; i < bytes.length; i += chunk) {
      binary += String.fromCharCode.apply(null, bytes.subarray(i, i + chunk));
    }
    return btoa(binary);
  }

  function decodeBase64(text) {
    const clean = text.trim().replace(/\s+/g, '');
    if (clean.length === 0) return '';
    // Validate base64 characters
    if (!/^[A-Za-z0-9+/]*={0,2}$/.test(clean) || clean.length % 4 === 1) {
      throw new Error('El texto no parece un Base64 válido.');
    }
    let binary;
    try {
      binary = atob(clean);
    } catch (e) {
      throw new Error('No se pudo decodificar el Base64. Revisa que el texto sea válido.');
    }
    const bytes = new Uint8Array(binary.length);
    for (let i = 0; i < binary.length; i++) {
      bytes[i] = binary.charCodeAt(i);
    }
    try {
      return new TextDecoder('utf-8', { fatal: true }).decode(bytes);
    } catch (e) {
      // Fallback: decode permissively if it's not strict UTF-8.
      return new TextDecoder('utf-8').decode(bytes);
    }
  }

  function stripDiacritics(str) {
    if (typeof str.normalize === 'function') {
      return str.normalize('NFD').replace(/[\u0300-\u036f]/g, '');
    }
    return str;
  }

  // -----------------------------
  // Transforms
  // -----------------------------
  function transformCaesar(text, shift) {
    return text.replace(/[A-Za-z]/g, (ch) => {
      const base = ch >= 'a' && ch <= 'z' ? 97 : 65;
      const code = ch.charCodeAt(0) - base;
      return String.fromCharCode(mod(code + shift, 26) + base);
    });
  }

  function normalizeKey(key) {
    return stripDiacritics(key).replace(/[^A-Za-z]/g, '').toUpperCase();
  }

  function transformVigenere(text, key, direction) {
    const cleanKey = normalizeKey(key);
    if (!cleanKey) {
      throw new Error('Introduce una palabra clave (solo letras) para usar Vigenère.');
    }

    let keyIndex = 0;
    const keyLen = cleanKey.length;

    return text.replace(/[A-Za-z]/g, (ch) => {
      const isLower = ch >= 'a' && ch <= 'z';
      const base = isLower ? 97 : 65;
      const textCode = ch.charCodeAt(0) - base;
      const keyCode = cleanKey.charCodeAt(keyIndex % keyLen) - 65;
      keyIndex += 1;

      const shift = direction === 'decode' ? -keyCode : keyCode;
      return String.fromCharCode(mod(textCode + shift, 26) + base);
    });
  }

  function transformAtbash(text) {
    return text.replace(/[A-Za-z]/g, (ch) => {
      if (ch >= 'a' && ch <= 'z') {
        return String.fromCharCode(122 - (ch.charCodeAt(0) - 97));
      }
      return String.fromCharCode(90 - (ch.charCodeAt(0) - 65));
    });
  }

  function transformBinaryEncode(text) {
    const bytes = new TextEncoder().encode(text);
    return bytesToBinary(bytes);
  }

  function transformBinaryDecode(text) {
    const bytes = binaryToBytes(text);
    return new TextDecoder('utf-8').decode(bytes);
  }

  function transformHexEncode(text) {
    const bytes = new TextEncoder().encode(text);
    return bytesToHex(bytes);
  }

  function transformHexDecode(text) {
    const bytes = hexToBytes(text);
    return new TextDecoder('utf-8').decode(bytes);
  }

  function transformMorseEncode(text) {
    // Normalize to decompose accents, then map base letters. Keep unknown chars as-is when reasonable.
    const normalized = stripDiacritics(text).toUpperCase();
    const words = normalized.split(/\s+/);
    const encodedWords = [];

    for (const word of words) {
      if (!word) continue;
      const letters = [];
      for (const ch of Array.from(word)) {
        if (MORSE_MAP[ch]) {
          letters.push(MORSE_MAP[ch]);
        } else if (ch.trim() === '') {
          // skip
        } else {
          // Keep unknown character as a visible token so info isn't silently lost.
          letters.push(ch);
        }
      }
      if (letters.length > 0) encodedWords.push(letters.join(' '));
    }

    return encodedWords.join(' / ');
  }

  function transformMorseDecode(text) {
    const clean = text.trim();
    if (clean.length === 0) return '';

    // Support "/" as word separator. Also accept newlines as word breaks.
    const wordTokens = clean
      .replace(/\r\n/g, '\n')
      .split(/\s*\/\s*|\n{2,}/);

    // If no explicit word separator found but there are multiple spaces/newlines, try to be helpful.
    // We'll treat 3+ spaces as a word break too.
    let words;
    if (wordTokens.length === 1) {
      words = clean.split(/\s{3,}|\n/);
    } else {
      words = wordTokens;
    }

    const decodedWords = [];
    for (const word of words) {
      const tokens = word.trim().split(/\s+/).filter(Boolean);
      if (tokens.length === 0) continue;
      let decoded = '';
      for (const token of tokens) {
        if (REVERSE_MORSE[token]) {
          decoded += REVERSE_MORSE[token];
        } else if (token === '/') {
          // ignore stray separator
        } else {
          // Unknown token: keep it visible so the user can spot the issue.
          decoded += '�';
        }
      }
      decodedWords.push(decoded);
    }

    // Preserve simple case: Morse is case-insensitive; return lowercase for readability.
    return decodedWords.join(' ').toLowerCase();
  }

  function transformUrlEncode(text) {
    return encodeURIComponent(text);
  }

  function transformUrlDecode(text) {
    try {
      return decodeURIComponent(text.replace(/\+/g, '%20'));
    } catch (e) {
      throw new Error('No se pudo decodificar la URL. Revisa que la codificación sea válida.');
    }
  }

  function transformReverse(text) {
    // Reverse by user-perceived characters (code points) to behave better with emoji.
    return Array.from(text).reverse().join('');
  }  // -----------------------------
  // Main dispatcher
  // -----------------------------
  function runTransform() {
    const method = getMethod();
    const direction = getDirection();
    const source = inputText.value;

    if (source.length === 0) {
      outputText.value = '';
      setStatus('Listo para transformar.', null);
      updateCounts();
      return;
    }

    try {
      let result = '';
      switch (method) {
        case 'caesar': {
          const shift = normalizeShiftForDirection(getShift(), direction);
          result = transformCaesar(source, shift);
          break;
        }
        case 'vigenere':
          result = transformVigenere(source, keyInput.value, direction);
          break;
        case 'rot13':
          result = transformCaesar(source, 13);
          break;
        case 'atbash':
          result = transformAtbash(source);
          break;
        case 'base64':
          result = direction === 'encode' ? encodeBase64(source) : decodeBase64(source);
          break;
        case 'binary':
          result = direction === 'encode' ? transformBinaryEncode(source) : transformBinaryDecode(source);
          break;
        case 'hex':
          result = direction === 'encode' ? transformHexEncode(source) : transformHexDecode(source);
          break;
        case 'morse':
          result = direction === 'encode' ? transformMorseEncode(source) : transformMorseDecode(source);
          break;
        case 'url':
          result = direction === 'encode' ? transformUrlEncode(source) : transformUrlDecode(source);
          break;
        case 'reverse':
          result = transformReverse(source);
          break;
        default:
          result = source;
      }

      outputText.value = result;
      setStatus('Transformación aplicada correctamente.', 'ok');
    } catch (err) {
      outputText.value = '';
      const message = err && err.message ? err.message : 'No se pudo transformar el texto.';
      setStatus(message, 'error');
    }

    updateCounts();
  }

  // -----------------------------
  // UI sync
  // -----------------------------
  function updateMethodUI() {
    const methodKey = getMethod();
    const method = METHODS[methodKey];
    const direction = getDirection();

    // Hint
    methodHintText.textContent = method.hint;

    // Method info section
    if (methodInfoName) methodInfoName.textContent = method.name;
    if (methodInfoDesc) methodInfoDesc.textContent = method.description || method.hint;
    if (methodInfoExampleIn) methodInfoExampleIn.textContent = method.exampleIn || '';
    if (methodInfoExampleOut) methodInfoExampleOut.textContent = method.exampleOut || '';
    if (methodInfoNotes) {
      methodInfoNotes.innerHTML = '';
      const notes = method.notes || [];
      for (const note of notes) {
        const li = document.createElement('li');
        li.textContent = note;
        methodInfoNotes.appendChild(li);
      }
    }
    if (methodInfoTipWrap && methodInfoTip) {
      if (method.tip) {
        methodInfoTip.textContent = method.tip;
        methodInfoTipWrap.classList.remove('is-hidden');
      } else {
        methodInfoTip.textContent = '';
        methodInfoTipWrap.classList.add('is-hidden');
      }
    }

    // Shift visibility
    if (method.usesShift) {
      shiftGroup.classList.remove('is-hidden');
    } else {
      shiftGroup.classList.add('is-hidden');
    }

    // Key visibility (Vigenère)
    if (method.usesKey) {
      keyGroup.classList.remove('is-hidden');
    } else {
      keyGroup.classList.add('is-hidden');
    }

    // Direction labels
    const encodeBtn = directionInputs.find((i) => i.value === 'encode');
    const decodeBtn = directionInputs.find((i) => i.value === 'decode');
    if (encodeBtn) {
      const label = encodeBtn.parentElement.querySelector('.segmented-btn');
      // Update text node but keep the SVG
      const svg = label.querySelector('svg');
      label.textContent = '';
      if (svg) label.appendChild(svg);
      label.appendChild(document.createTextNode(' ' + method.encodeLabel));
    }
    if (decodeBtn) {
      const label = decodeBtn.parentElement.querySelector('.segmented-btn');
      const svg = label.querySelector('svg');
      label.textContent = '';
      if (svg) label.appendChild(svg);
      label.appendChild(document.createTextNode(' ' + method.decodeLabel));
    }

    // Panel labels
    if (direction === 'encode') {
      inputLabel.textContent = method.inputEncode;
      outputLabel.textContent = method.outputEncode;
      inputText.placeholder = 'Escribe o pega aquí tu texto...';
    } else {
      inputLabel.textContent = method.inputDecode;
      outputLabel.textContent = method.outputDecode;
      inputText.placeholder = 'Pega aquí el texto que quieres descifrar...';
    }
  }

  function handleMethodChange() {
    // For symmetric methods (atbash/reverse/rot13) direction doesn't really matter much,
    // but we keep the control for clarity and consistency.
    updateMethodUI();
    runTransform();
  }

  function handleDirectionChange() {
    updateMethodUI();
    runTransform();
  }

  // -----------------------------
  // View / navigation
  // -----------------------------
  function showView(name, options) {
    const opts = options || {};
    const showMethods = name === 'methods';

    if (viewTool) viewTool.classList.toggle('is-hidden', showMethods);
    if (viewMethods) viewMethods.classList.toggle('is-hidden', !showMethods);

    navLinks.forEach((btn) => {
      const active = btn.getAttribute('data-view') === name;
      btn.classList.toggle('is-active', active);
      if (active) btn.setAttribute('aria-current', 'page');
      else btn.removeAttribute('aria-current');
    });

    if (showMethods) renderMethodsPage();
    if (opts.scroll !== false) window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function renderMethodsPage() {
    if (!methodsGrid) return;
    const entries = Object.keys(METHODS).map((key) => ({ key: key, meta: METHODS[key] }));
    if (methodsCount) methodsCount.textContent = String(entries.length);

    methodsGrid.innerHTML = entries.map((entry, index) => {
      const m = entry.meta;
      const num = String(index + 1).padStart(2, '0');
      const badges = [];
      if (m.usesKey) badges.push('<span class="method-card-badge is-key">Requiere clave</span>');
      if (m.usesShift) badges.push('<span class="method-card-badge">Desplazamiento</span>');
      if (!m.usesKey && !m.usesShift) badges.push('<span class="method-card-badge">Sin clave</span>');
      const notes = (m.notes || []).map((n) => '<li>' + escapeHtml(n) + '</li>').join('');
      return '' +
        '<article class="method-card" id="method-card-' + escapeHtml(entry.key) + '">' +
          '<div class="method-card-head">' +
            '<div class="method-card-title-wrap">' +
              '<span class="method-card-index">' + num + '</span>' +
              '<h2 class="method-card-title">' + escapeHtml(m.name) + '</h2>' +
            '</div>' +
            '<div class="method-card-badges">' + badges.join('') + '</div>' +
          '</div>' +
          '<p class="method-card-desc">' + escapeHtml(m.description || m.hint) + '</p>' +
          '<div class="method-card-example">' +
            '<div class="example-row"><span class="example-tag">Entrada</span><code class="example-text">' + escapeHtml(m.exampleIn || '') + '</code></div>' +
            '<div class="example-arrow" aria-hidden="true"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><path d="M12 5v14m0 0 4-4m-4 4-4-4"/></svg></div>' +
            '<div class="example-row"><span class="example-tag example-tag-out">Salida</span><code class="example-text">' + escapeHtml(m.exampleOut || '') + '</code></div>' +
          '</div>' +
          '<ul class="method-card-notes">' + notes + '</ul>' +
          '<div class="method-card-footer">' +
            '<button type="button" class="method-card-use" data-use-method="' + escapeHtml(entry.key) + '">' +
              '<span>Usar este método</span>' +
              '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M5 12h14m-6-5 5 5-5 5"/></svg>' +
            '</button>' +
          '</div>' +
        '</article>';
    }).join('');
  }

  function openMethodFromGuide(methodKey) {
    if (METHODS[methodKey]) {
      methodSelect.value = methodKey;
      updateMethodUI();
      runTransform();
    }
    showView('tool');
  }

  // -----------------------------
  // Actions
  // -----------------------------
  function toggleMethodInfo() {
    if (!methodInfo || !methodInfoToggle) return;
    const collapsed = methodInfo.classList.toggle('is-collapsed');
    methodInfoToggle.setAttribute('aria-expanded', String(!collapsed));
  }
  async function copyOutput() {
    const value = outputText.value;
    if (!value) {
      setStatus('No hay resultado para copiar.', 'error');
      return;
    }

    try {
      await navigator.clipboard.writeText(value);
      showCopiedState();
      setStatus('Resultado copiado al portapapeles.', 'ok');
    } catch (e) {
      // Fallback for older browsers / restricted contexts
      outputText.removeAttribute('readonly');
      outputText.select();
      outputText.setSelectionRange(0, value.length);
      let ok = false;
      try {
        ok = document.execCommand('copy');
      } catch (_) {
        ok = false;
      }
      outputText.setAttribute('readonly', '');
      window.getSelection().removeAllRanges();

      if (ok) {
        showCopiedState();
        setStatus('Resultado copiado al portapapeles.', 'ok');
      } else {
        setStatus('No se pudo copiar automáticamente. Selecciona el texto y cópialo manualmente.', 'error');
      }
    }
  }

  let copyTimer = null;
  function showCopiedState() {
    copyBtn.classList.add('is-copied');
    const textEl = copyBtn.querySelector('.copy-text');
    if (textEl) textEl.textContent = 'Copiado';
    clearTimeout(copyTimer);
    copyTimer = setTimeout(() => {
      copyBtn.classList.remove('is-copied');
      if (textEl) textEl.textContent = 'Copiar';
    }, 1600);
  }

  function swapTexts() {
    const out = outputText.value;
    if (!out && !inputText.value) return;

    // Swap content
    inputText.value = out;

    // Flip direction when appropriate
    const method = METHODS[getMethod()];
    if (method.supportsDirection) {
      const current = getDirection();
      setDirection(current === 'encode' ? 'decode' : 'encode');
    }

    updateMethodUI();
    runTransform();
    inputText.focus();
  }

  function clearInput() {
    inputText.value = '';
    outputText.value = '';
    updateCounts();
    setStatus('Listo para transformar.', null);
    inputText.focus();
  }

  function clampShift() {
    const value = getShift();
    shiftInput.value = String(value);
    return value;
  }

  // -----------------------------
  // Events
  // -----------------------------
  inputText.addEventListener('input', runTransform);

  methodSelect.addEventListener('change', handleMethodChange);

  directionInputs.forEach((input) => {
    input.addEventListener('change', handleDirectionChange);
  });

  shiftInput.addEventListener('input', () => {
    clampShift();
    runTransform();
  });
  shiftInput.addEventListener('change', () => {
    clampShift();
    runTransform();
  });

  shiftDown.addEventListener('click', () => {
    const next = Math.max(-25, getShift() - 1);
    shiftInput.value = String(next);
    runTransform();
  });

  shiftUp.addEventListener('click', () => {
    const next = Math.min(25, getShift() + 1);
    shiftInput.value = String(next);
    runTransform();
  });

  if (keyInput) {
    keyInput.addEventListener('input', runTransform);
  }

  copyBtn.addEventListener('click', copyOutput);
  swapBtn.addEventListener('click', swapTexts);
  clearBtn.addEventListener('click', clearInput);
  if (methodInfoToggle) {
    methodInfoToggle.addEventListener('click', toggleMethodInfo);
  }

  if (openMethodGuideBtn) {
    openMethodGuideBtn.addEventListener('click', () => {
      const key = getMethod();
      showView('methods', { scroll: false });
      requestAnimationFrame(() => {
        const card = document.getElementById('method-card-' + key);
        if (card) {
          card.scrollIntoView({ behavior: 'smooth', block: 'start' });
          card.classList.add('is-highlighted');
          setTimeout(() => card.classList.remove('is-highlighted'), 1200);
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    });
  }

  navLinks.forEach((btn) => {
    btn.addEventListener('click', () => {
      const view = btn.getAttribute('data-view');
      if (view) showView(view);
    });
  });

  if (backToToolBtn) {
    backToToolBtn.addEventListener('click', () => showView('tool'));
  }

  if (methodsGrid) {
    methodsGrid.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-use-method]');
      if (!btn) return;
      const key = btn.getAttribute('data-use-method');
      if (key) openMethodFromGuide(key);
    });
  }

  // Keyboard shortcut: Ctrl/Cmd + Enter to focus result; Ctrl/Cmd + Shift+C to copy
  document.addEventListener('keydown', (e) => {
    const modKey = e.ctrlKey || e.metaKey;
    if (modKey && e.shiftKey && (e.key === 'C' || e.key === 'c')) {
      e.preventDefault();
      copyOutput();
    }
  });

  // -----------------------------
  // Init
  // -----------------------------
  function init() {
    // Default example to make the page feel alive
    inputText.value = 'Hola, este es un mensaje secreto.';
    updateMethodUI();
    runTransform();
    updateCounts();
    renderMethodsPage();
    showView('tool', { scroll: false });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
