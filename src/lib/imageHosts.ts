// Hosts whose images Next's optimizer may resize/convert. Used by next.config.ts (remotePatterns)
// and by canOptimize() in src/lib/images.ts, so the two can't drift apart.
// "*." matches one subdomain level (e.g. eugyl49crx.ufs.sh).
export const IMAGE_HOSTS = [
  '*.ufs.sh',      // UploadThing (event gallery uploads)
  'utfs.io',       // UploadThing (older URLs)
  '*.bcbits.com',  // Bandcamp cover art
  '*.sndcdn.com',  // SoundCloud cover art
  'i.ytimg.com',   // YouTube thumbnails
];
