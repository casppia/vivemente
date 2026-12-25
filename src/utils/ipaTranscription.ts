const CONSONANTS: Record<string, string> = {
  b: 'b', d: 'd', f: 'f', j: 'x', k: 'k', l: 'l', m: 'm', n: 'n', ñ: 'ɲ',
  p: 'p', q: 'k', s: 's', t: 't', v: 'b', w: 'w', x: 'ks', y: 'ʝ', z: 's',
};

const VOWELS: Record<string, string> = {
  a: 'a', e: 'e', i: 'i', o: 'o', u: 'u', ü: 'u',
  á: 'a', é: 'e', í: 'i', ó: 'o', ú: 'u',
};

const PUNCTUATION = /[¿?¡!,.;:]/g;
const SPANISH_WORD = /^[a-záéíóúñü]+$/;
const FRONT_VOWEL = /[eiéí]/;

interface Sound {
  ipa: string;
  /** The written vowel, or undefined for consonants. */
  vowel?: string;
}

/** Splits a word into sounds, using Mexican Spanish pronunciation (seseo and yeísmo). */
function toSounds(word: string): Sound[] {
  const sounds: Sound[] = [];
  let i = 0;

  while (i < word.length) {
    const char = word[i];
    const next = word[i + 1] ?? '';
    const afterNext = word[i + 2] ?? '';

    if (char === 'c' && next === 'h') {
      sounds.push({ ipa: 'tʃ' });
      i += 2;
    } else if (char === 'l' && next === 'l') {
      sounds.push({ ipa: 'ʝ' });
      i += 2;
    } else if (char === 'r' && next === 'r') {
      sounds.push({ ipa: 'r' });
      i += 2;
    } else if (char === 'q' && next === 'u') {
      sounds.push({ ipa: 'k' });
      i += 2;
    } else if (char === 'g' && next === 'u' && FRONT_VOWEL.test(afterNext)) {
      // The u is silent: guerra, guitarra
      sounds.push({ ipa: 'ɡ' });
      i += 2;
    } else if (char === 'g' && (next === 'u' || next === 'ü') && VOWELS[afterNext]) {
      // The u is a glide: agua, pingüino
      sounds.push({ ipa: 'ɡw' });
      i += 2;
    } else if (char === 'g') {
      sounds.push({ ipa: FRONT_VOWEL.test(next) ? 'x' : 'ɡ' });
      i++;
    } else if (char === 'c') {
      sounds.push({ ipa: FRONT_VOWEL.test(next) ? 's' : 'k' });
      i++;
    } else if (char === 'r') {
      // Trilled at the start of a word and after n, l or s
      sounds.push({ ipa: i === 0 || /[nls]/.test(word[i - 1]) ? 'r' : 'ɾ' });
      i++;
    } else if (char === 'y' && next === '') {
      // Final y is a vowel: muy, hoy
      sounds.push({ ipa: 'i', vowel: 'i' });
      i++;
    } else {
      if (VOWELS[char]) {
        sounds.push({ ipa: VOWELS[char], vowel: char });
      } else if (char !== 'h') {
        sounds.push({ ipa: CONSONANTS[char] });
      }
      i++;
    }
  }

  return sounds;
}

const isWeak = (vowel: string) => /[iuü]/.test(vowel);

/**
 * Returns the index of the main vowel of each syllable. An unaccented i or u next to
 * another vowel forms a diphthong with it, so "gracias" has two syllables, not three.
 */
function findSyllableVowels(sounds: Sound[]): number[] {
  const syllables: number[] = [];

  sounds.forEach(({ vowel }, index) => {
    if (!vowel) return;

    const previous = syllables[syllables.length - 1];
    const previousVowel = sounds[index - 1]?.vowel;
    const isDiphthong = previousVowel !== undefined && (isWeak(vowel) || isWeak(previousVowel));

    if (!isDiphthong) {
      syllables.push(index);
    } else if (previous === index - 1 && isWeak(previousVowel)) {
      // ie, ua, ui: the second vowel carries the syllable
      syllables[syllables.length - 1] = index;
    } else if (previous !== index - 1 && !isWeak(vowel)) {
      // A glide between two full vowels starts a new syllable
      syllables.push(index);
    }
  });

  return syllables;
}

function findStressedVowel(word: string, sounds: Sound[]): number | undefined {
  const accented = sounds.findIndex(({ vowel }) => vowel && /[áéíóú]/.test(vowel));
  if (accented !== -1) return accented;

  const syllables = findSyllableVowels(sounds);
  if (syllables.length < 2) return undefined;

  return /[aeiouns]$/.test(word) ? syllables[syllables.length - 2] : syllables[syllables.length - 1];
}

/** Transcribes Spanish text to IPA, with "·" before the stressed vowel. */
export function textToIPA(text: string): string {
  return text
    .toLowerCase()
    .split(/\s+/)
    .map(token => {
      const word = token.replace(PUNCTUATION, '');
      if (!SPANISH_WORD.test(word)) return token;

      const sounds = toSounds(word);
      const stressed = findStressedVowel(word, sounds);
      const ipa = sounds
        .map((sound, index) => (index === stressed ? `·${sound.ipa}` : sound.ipa))
        .join('');
      const trailing = token.match(/[¿?¡!,.;:]+$/)?.[0] ?? '';

      return `/${ipa}/${trailing[0] ?? ''}`;
    })
    .join(' ');
}

export function wordToIPA(word: string): string {
  return textToIPA(word);
}
