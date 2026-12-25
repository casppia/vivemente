import { beforeEach, describe, expect, it } from 'vitest';
import { useWordStore } from './useWordStore';

const store = () => useWordStore.getState();

describe('useWordStore', () => {
  beforeEach(() => {
    useWordStore.setState({ savedWords: [] });
  });

  it('saves words in lowercase and skips duplicates in any case', () => {
    store().addWord({ word: 'Casa', type: 'noun', level: 'A1', lemma: 'casa' });
    store().addWord({ word: 'CASA', type: 'noun', level: 'A1' });

    expect(store().savedWords).toHaveLength(1);
    expect(store().savedWords[0]).toMatchObject({ word: 'casa', lemma: 'casa', isLearned: false });
  });

  it('marks a word as learned and back', () => {
    store().addWord({ word: 'casa', type: 'noun', level: 'A1' });

    store().markAsLearned('Casa');
    expect(store().savedWords[0].isLearned).toBe(true);
    expect(store().savedWords[0].learnedAt).toEqual(expect.any(Number));

    store().markAsUnlearned('casa');
    expect(store().savedWords[0]).toMatchObject({ isLearned: false, learnedAt: undefined });
  });

  it('removes only the given word', () => {
    store().addWord({ word: 'casa', type: 'noun', level: 'A1' });
    store().addWord({ word: 'perro', type: 'noun', level: 'A1' });

    store().removeWord('CASA');

    expect(store().savedWords.map(word => word.word)).toEqual(['perro']);
  });
});
