// Cipher Algorithms

const mod = (n, m) => ((n % m) + m) % m;

// 1. Caesar Cipher
export const caesarCipher = {
  id: 'caesar',
  name: 'Caesar Cipher',
  defaultConfig: { shift: 3 },
  encrypt: (text, config) => {
    const shift = parseInt(config.shift, 10) || 0;
    return text.split('').map(char => {
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        return String.fromCharCode(mod(code - 65 + shift, 26) + 65);
      }
      if (code >= 97 && code <= 122) {
        return String.fromCharCode(mod(code - 97 + shift, 26) + 97);
      }
      return char;
    }).join('');
  },
  decrypt: (text, config) => {
    const shift = parseInt(config.shift, 10) || 0;
    return caesarCipher.encrypt(text, { shift: -shift });
  }
};

// 2. XOR Cipher
export const xorCipher = {
  id: 'xor',
  name: 'XOR Cipher',
  defaultConfig: { key: 'secret' },
  encrypt: (text, config) => {
    const key = config.key || '\x00';
    let result = '';
    for (let i = 0; i < text.length; i++) {
      result += String.fromCharCode(text.charCodeAt(i) ^ key.charCodeAt(i % key.length));
    }
    // Encode to base64 so special characters render nicely in UI
    return btoa(result);
  },
  decrypt: (text, config) => {
    try {
      const decoded = atob(text);
      const key = config.key || '\x00';
      let result = '';
      for (let i = 0; i < decoded.length; i++) {
        result += String.fromCharCode(decoded.charCodeAt(i) ^ key.charCodeAt(i % key.length));
      }
      return result;
    } catch (e) {
      return text;
    }
  }
};

// 3. Vigenère Cipher
export const vigenereCipher = {
  id: 'vigenere',
  name: 'Vigenère Cipher',
  defaultConfig: { keyword: 'KEY' },
  encrypt: (text, config) => {
    const keyword = (config.keyword || 'A').toUpperCase();
    let result = '';
    let j = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        const shift = keyword.charCodeAt(j % keyword.length) - 65;
        result += String.fromCharCode(mod(code - 65 + shift, 26) + 65);
        j++;
      } else if (code >= 97 && code <= 122) {
        const shift = keyword.charCodeAt(j % keyword.length) - 65;
        result += String.fromCharCode(mod(code - 97 + shift, 26) + 97);
        j++;
      } else {
        result += char;
      }
    }
    return result;
  },
  decrypt: (text, config) => {
    const keyword = (config.keyword || 'A').toUpperCase();
    let result = '';
    let j = 0;
    for (let i = 0; i < text.length; i++) {
      const char = text[i];
      const code = char.charCodeAt(0);
      if (code >= 65 && code <= 90) {
        const shift = keyword.charCodeAt(j % keyword.length) - 65;
        result += String.fromCharCode(mod(code - 65 - shift, 26) + 65);
        j++;
      } else if (code >= 97 && code <= 122) {
        const shift = keyword.charCodeAt(j % keyword.length) - 65;
        result += String.fromCharCode(mod(code - 97 - shift, 26) + 97);
        j++;
      } else {
        result += char;
      }
    }
    return result;
  }
};

// 4. Base64
export const base64Cipher = {
  id: 'base64',
  name: 'Base64 Encode',
  defaultConfig: {},
  encrypt: (text) => btoa(text),
  decrypt: (text) => {
    try {
      return atob(text);
    } catch {
      return text;
    }
  }
};

// 5. Reverse
export const reverseCipher = {
  id: 'reverse',
  name: 'Reverse String',
  defaultConfig: {},
  encrypt: (text) => text.split('').reverse().join(''),
  decrypt: (text) => text.split('').reverse().join('')
};

export const ALGORITHMS = {
  caesar: caesarCipher,
  xor: xorCipher,
  vigenere: vigenereCipher,
  base64: base64Cipher,
  reverse: reverseCipher
};

export const AVAILABLE_NODES = Object.values(ALGORITHMS);

// Pipeline Execution Engine
export const executePipeline = (plaintext, pipeline, mode) => {
  if (!plaintext || pipeline.length === 0) {
    return { finalOutput: plaintext, intermediateSteps: [] };
  }

  let currentText = plaintext;
  const intermediateSteps = [];

  // If encrypting, go forward. If decrypting, go backward.
  const orderedPipeline = mode === 'encrypt' ? pipeline : [...pipeline].reverse();

  for (let i = 0; i < orderedPipeline.length; i++) {
    const node = orderedPipeline[i];
    const algo = ALGORITHMS[node.type];
    
    if (mode === 'encrypt') {
      currentText = algo.encrypt(currentText, node.config);
    } else {
      currentText = algo.decrypt(currentText, node.config);
    }
    
    intermediateSteps.push({
      nodeId: node.id,
      text: currentText
    });
  }

  return {
    finalOutput: currentText,
    intermediateSteps
  };
};
