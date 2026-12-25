import { beforeEach, describe, expect, it, vi } from 'vitest';
import { spanishAnalyzer } from './nlp';
import { generateText } from './openai';

vi.mock('./openai', () => ({ generateText: vi.fn() }));

describe('spanishAnalyzer.analyzeSentence', () => {
  beforeEach(() => {
    vi.mocked(generateText).mockReset();
  });

  it('does not call the API for empty text', async () => {
    const analysis = await spanishAnalyzer.analyzeSentence('');

    expect(analysis.words).toEqual([]);
    expect(generateText).not.toHaveBeenCalled();
  });

  it('combines the AI word analysis with local grammar features', async () => {
    vi.mocked(generateText).mockResolvedValue(
      JSON.stringify({
        translation: 'The girls sing',
        culturalNotes: ['A note'],
        wordAnalysis: {
          niñas: { type: 'noun', lemma: 'niña', translation: 'girls' },
          cantan: { type: 'verb', lemma: 'cantar', translation: 'they sing' },
        },
      })
    );

    const analysis = await spanishAnalyzer.analyzeSentence('Las niñas cantan');

    expect(analysis.translation).toBe('The girls sing');
    expect(analysis.culturalNotes).toEqual(['A note']);
    expect(analysis.words.map(word => word.text)).toEqual(['Las', 'niñas', 'cantan']);
    expect(analysis.words[1]).toMatchObject({ type: 'noun', lemma: 'niña', features: { number: 'plural' } });
    expect(analysis.words[2]).toMatchObject({
      type: 'verb',
      lemma: 'cantar',
      features: { person: 'third', number: 'plural' },
    });
  });

  it('still returns every word when the AI response is not valid JSON', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(generateText).mockResolvedValue('Sorry, I cannot do that');

    const analysis = await spanishAnalyzer.analyzeSentence('Un día feliz');

    expect(analysis.translation).toBe('Translation unavailable');
    expect(analysis.words.map(word => word.text)).toEqual(['Un', 'día', 'feliz']);
    expect(analysis.sentiment).toBe('positive');
  });

  it('does not label function words as nouns or verbs', async () => {
    vi.mocked(generateText).mockResolvedValue(JSON.stringify({ translation: '', culturalNotes: [], wordAnalysis: {} }));

    const analysis = await spanishAnalyzer.analyzeSentence('Cada mañana los vecinos caminan entre las calles de Guadalajara mientras hablan');

    const types = Object.fromEntries(analysis.words.map(word => [word.text, word.type]));
    expect(types).toMatchObject({
      Cada: 'determiner',
      los: 'determiner',
      entre: 'preposition',
      de: 'preposition',
      mientras: 'other',
    });
  });
});
