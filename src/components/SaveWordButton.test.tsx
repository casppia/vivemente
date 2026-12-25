import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it } from 'vitest';
import { useWordStore } from '../store/useWordStore';
import { SaveWordButton } from './SaveWordButton';

describe('SaveWordButton', () => {
  beforeEach(() => {
    useWordStore.setState({ savedWords: [] });
  });

  it('saves the word after confirmation', async () => {
    const user = userEvent.setup();
    render(<SaveWordButton word="casa" type="noun" level="A1" translation="house" lemma="casa" />);

    await user.click(screen.getByTitle('Save word'));
    await user.click(screen.getByRole('button', { name: 'Save' }));

    expect(screen.getByTitle('Word saved')).toBeInTheDocument();
    expect(useWordStore.getState().savedWords[0]).toMatchObject({ word: 'casa', translation: 'house' });
  });

  it('does not save when the user cancels', async () => {
    const user = userEvent.setup();
    render(<SaveWordButton word="casa" type="noun" level="A1" />);

    await user.click(screen.getByTitle('Save word'));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));

    expect(useWordStore.getState().savedWords).toEqual([]);
  });

  it('recognises a saved word that starts with a capital letter', () => {
    useWordStore.getState().addWord({ word: 'Casa', type: 'noun', level: 'A1' });
    render(<SaveWordButton word="Casa" type="noun" level="A1" />);

    expect(screen.getByTitle('Word saved')).toBeInTheDocument();
  });
});
