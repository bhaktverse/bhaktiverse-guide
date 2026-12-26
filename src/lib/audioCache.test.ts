import { beforeEach, afterEach, describe, expect, it, vi } from 'vitest';
import { cacheAudioTrack, clearAudioCache, isTrackCached } from './audioCache';

const cache = { match: vi.fn(), put: vi.fn(), keys: vi.fn(), delete: vi.fn() };
const storage = { open: vi.fn(), delete: vi.fn() };

beforeEach(() => {
  vi.resetAllMocks();
  storage.open.mockResolvedValue(cache);
  storage.delete.mockResolvedValue(true);
  cache.keys.mockResolvedValue([]);
  cache.match.mockResolvedValue(undefined);
  cache.put.mockResolvedValue(undefined);
  vi.stubGlobal('caches', storage);
});
afterEach(() => vi.unstubAllGlobals());

describe('offline audio integrity', () => {
  it('does not store a partial 206 response as a complete download', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('partial', { status: 206 })));
    expect(await cacheAudioTrack('https://archive.org/download/item/file.mp3')).toBe(false);
    expect(cache.put).not.toHaveBeenCalled();
  });
  it('stores a complete 200 response', async () => {
    vi.stubGlobal('fetch', vi.fn().mockResolvedValue(new Response('full', { status: 200 })));
    expect(await cacheAudioTrack('https://archive.org/download/item/file.mp3')).toBe(true);
    expect(cache.put).toHaveBeenCalledTimes(1);
  });
  it('keeps different query versions distinct', async () => {
    await isTrackCached('https://archive.org/download/item/file.mp3?version=2');
    expect(cache.match).toHaveBeenCalledWith('https://archive.org/download/item/file.mp3?version=2', { ignoreVary: true });
  });
  it('clears both manually downloaded and service-worker runtime audio', async () => {
    await clearAudioCache();
    expect(storage.delete).toHaveBeenCalledWith('bv-audio-v1');
    expect(storage.delete).toHaveBeenCalledWith('bv-audio-runtime');
  });
  it('does not repopulate the cache from a download started before clearing', async () => {
    let complete: ((response: Response) => void) | undefined;
    const started = new Promise<Response>((resolve) => { complete = resolve; });
    vi.stubGlobal('fetch', vi.fn().mockReturnValue(started));
    const pending = cacheAudioTrack('https://archive.org/download/item/file.mp3');
    await vi.waitFor(() => expect(fetch).toHaveBeenCalled());
    await clearAudioCache();
    if (!complete) throw new Error('Download was not started');
    complete(new Response('full', { status: 200 }));
    expect(await pending).toBe(false);
    expect(cache.put).not.toHaveBeenCalled();
  });
});
