import { defineCloudflareConfig } from '@opennextjs/cloudflare';
import r2IncrementalCache from '@opennextjs/cloudflare/overrides/incremental-cache/r2-incremental-cache';
import memoryQueue from '@opennextjs/cloudflare/overrides/queue/memory-queue';
import { withRegionalCache } from '@opennextjs/cloudflare/overrides/incremental-cache/regional-cache';

/*
  The cache is R2, because the home page is drawn again once a day, with the
  blog's Medium feed (`app/page.tsx`): a read-only cache (the Worker's static
  assets) could not keep the new one. R2 lives in one region; the regional
  cache keeps what was read in the data center that serves the request, as
  OpenNext recommends for a site that revalidates
  (https://opennext.js.org/cloudflare/perf). Cache interception answers a
  prerendered page before the Next server loads.

  A visitor who meets the old page gets it at once, and the queue asks the
  Worker for the new one through WORKER_SELF_REFERENCE. In memory it knows only
  its own isolate, so two data centers may both draw it: one page a day needs
  no Durable Object.
*/
export default defineCloudflareConfig({
  incrementalCache: withRegionalCache(r2IncrementalCache, {
    mode: 'long-lived'
  }),
  queue: memoryQueue,
  enableCacheInterception: true
});
