import { describe, expect, it } from 'vitest';
import { textToIPA } from './ipaTranscription';

describe('textToIPA', () => {
  it.each([
    ['calle', '/k·aʝe/'],
    ['zapato', '/sap·ato/'],
    ['perro', '/p·ero/'],
    ['pero', '/p·eɾo/'],
    ['hablar', '/abl·aɾ/'],
  ])('uses Mexican Spanish sounds: %s', (word, ipa) => {
    expect(textToIPA(word)).toBe(ipa);
  });

  it.each([
    ['cédula', '/s·edula/'],
    ['energía', '/eneɾx·ia/'],
  ])('softens c and g before accented vowels: %s', (word, ipa) => {
    expect(textToIPA(word)).toBe(ipa);
  });

  it.each([
    ['guerra', '/ɡ·era/'],
    ['agua', '/·aɡwa/'],
    ['pingüino', '/pinɡw·ino/'],
  ])('keeps the u after g only when it is pronounced: %s', (word, ipa) => {
    expect(textToIPA(word)).toBe(ipa);
  });

  it.each([
    ['gracias', '/ɡɾ·asias/'],
    ['familia', '/fam·ilia/'],
    ['quiero', '/ki·eɾo/'],
    ['ciudad', '/siud·ad/'],
  ])('counts a diphthong as one syllable when placing stress: %s', (word, ipa) => {
    expect(textToIPA(word)).toBe(ipa);
  });

  it.each([
    ['aquí', '/ak·i/'],
    ['país', '/pa·is/'],
  ])('stresses the vowel with a written accent: %s', (word, ipa) => {
    expect(textToIPA(word)).toBe(ipa);
  });

  it('keeps trailing punctuation and leaves non-Spanish tokens alone', () => {
    expect(textToIPA('¿Qué hora es?')).toBe('/k·e/ /·oɾa/ /es/?');
    expect(textToIPA('Yo _____ aquí.')).toBe('/ʝo/ _____ /ak·i/.');
  });
});
