import { act, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SpeakingPractice } from './SpeakingPractice';

const recorder = vi.hoisted(() => ({ startRecording: vi.fn(), stopRecording: vi.fn(), getBlob: vi.fn() }));

vi.mock('recordrtc', () => ({
  default: Object.assign(
    function RecordRTC() {
      return recorder;
    },
    { StereoAudioRecorder: class {} }
  ),
}));

vi.mock('../utils/openai', () => ({ generateText: vi.fn(), transcribeAudio: vi.fn() }));

async function startRecording() {
  await act(async () => {
    fireEvent.click(screen.getByRole('button', { name: 'Start recording' }));
  });
}

describe('SpeakingPractice', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    recorder.startRecording.mockClear();
    recorder.stopRecording.mockClear();
    vi.stubGlobal('navigator', {
      ...navigator,
      mediaDevices: { getUserMedia: async () => ({ getTracks: () => [{ stop: vi.fn() }] }) },
    });
  });

  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it('stops recording by itself after 60 seconds', async () => {
    render(<SpeakingPractice isOpen onClose={() => {}} />);
    await startRecording();
    expect(recorder.startRecording).toHaveBeenCalledTimes(1);

    act(() => void vi.advanceTimersByTime(59_000));
    expect(recorder.stopRecording).not.toHaveBeenCalled();

    act(() => void vi.advanceTimersByTime(1_000));
    expect(recorder.stopRecording).toHaveBeenCalledTimes(1);
  });

  it('does not fire the auto-stop after the dialog is gone', async () => {
    const { unmount } = render(<SpeakingPractice isOpen onClose={() => {}} />);
    await startRecording();

    unmount();
    vi.advanceTimersByTime(60_000);

    expect(recorder.stopRecording).not.toHaveBeenCalled();
  });
});
