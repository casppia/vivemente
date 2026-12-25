import { z } from 'zod';

const SpotifyImageSchema = z.object({
  url: z.string(),
  height: z.number(),
  width: z.number(),
});

export const SpotifyEpisodeSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  duration_ms: z.number(),
  release_date: z.string(),
  audio_preview_url: z.string().nullable(),
  external_urls: z.object({
    spotify: z.string(),
  }),
  images: z.array(SpotifyImageSchema),
});

export type SpotifyEpisode = z.infer<typeof SpotifyEpisodeSchema>;

export const SpotifyPodcastSchema = z.object({
  id: z.string(),
  name: z.string(),
  description: z.string(),
  total_episodes: z.number(),
  images: z.array(SpotifyImageSchema),
});

export type SpotifyPodcast = z.infer<typeof SpotifyPodcastSchema>;

export interface SpotifyAuthState {
  accessToken: string | null;
  expiresAt: number | null;
  isAuthenticated: boolean;
}