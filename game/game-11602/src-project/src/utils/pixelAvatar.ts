import { createAvatar } from '@dicebear/core';
import { pixelArt } from '@dicebear/collection';

const avatarCache = new Map<string, string>();

export function getPixelAvatarUrl(seed: string, bgHex = 'f3e3c3'): string {
  const key = `${seed}_${bgHex}`;
  const cached = avatarCache.get(key);
  if (cached) return cached;

  const avatar = createAvatar(pixelArt, {
    seed,
    size: 96,
    backgroundColor: [bgHex],
  });

  const dataUri = avatar.toDataUri();
  avatarCache.set(key, dataUri);
  return dataUri;
}
