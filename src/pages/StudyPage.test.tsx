import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { useWordStore } from '../store/useWordStore';
import { generateText } from '../utils/openai';
import { StudyPage } from './StudyPage';

vi.mock('../utils/openai', () => ({ generateText: vi.fn() }));
vi.mock('../components/SpanishAudioPlayer', () => ({ SpanishAudioPlayer: () => null }));

describe('StudyPage', () => {
  beforeEach(() => {
    vi.mocked(generateText).mockReset();
    useWordStore.setState({ savedWords: [] });
    useWordStore.getState().addWord({ word: 'casa', type: 'noun', level: 'A1' });
    useWordStore.getState().addWord({
      word: 'hablo',
      type: 'verb',
      level: 'A1',
      conjugation: { infinitive: 'hablar', conjugatedForm: 'hablo', tense: 'Present', person: 'yo' },
    });
  });

  it('separates saved words from conjugated verbs', async () => {
    const user = userEvent.setup();
    render(<StudyPage />);
    expect(screen.getByText('casa')).toBeInTheDocument();
    expect(screen.queryByText('hablo')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Conjugated Verbs' }));

    expect(screen.getByText('hablo')).toBeInTheDocument();
    expect(screen.queryByText('casa')).not.toBeInTheDocument();
  });

  it('updates progress when a word is learned', async () => {
    const user = userEvent.setup();
    render(<StudyPage />);
    expect(screen.getByText('0 of 2 words learned')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Mark as Learned' }));

    expect(screen.getByText('1 of 2 words learned')).toBeInTheDocument();
    expect(screen.queryByText('casa')).not.toBeInTheDocument();
  });

  it('shows generated examples', async () => {
    vi.mocked(generateText).mockResolvedValue(
      JSON.stringify([{ spanish: 'La casa es grande.', english: 'The house is big.' }])
    );
    const user = userEvent.setup();
    render(<StudyPage />);

    await user.click(screen.getByRole('button', { name: 'Generate Examples' }));

    expect(await screen.findByText('La casa es grande.')).toBeInTheDocument();
  });

  it('shows the error when generation fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    vi.mocked(generateText).mockRejectedValue(new Error('Rate limit exceeded'));
    const user = userEvent.setup();
    render(<StudyPage />);

    await user.click(screen.getByRole('button', { name: 'Generate Examples' }));

    expect(await screen.findByRole('button', { name: 'Generate Examples' })).toBeEnabled();
    expect(await screen.findByText('Rate limit exceeded')).toBeInTheDocument();
  });
});
