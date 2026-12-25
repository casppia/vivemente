import { describe, expect, it } from 'vitest';
import { SpotifyPodcastSchema } from './spotify';

describe('SpotifyPodcastSchema', () => {
  it('keeps the cover image and accepts the paged episodes object Spotify returns', () => {
    const image = { url: 'https://example.com/cover.jpg', height: 640, width: 640 };

    const podcast = SpotifyPodcastSchema.parse({
      id: '1',
      name: 'Podcast',
      description: 'About Spanish',
      total_episodes: 12,
      images: [image],
      episodes: { items: [], total: 12, offset: 0, limit: 20 },
    });

    expect(podcast.images).toEqual([image]);
  });
});
