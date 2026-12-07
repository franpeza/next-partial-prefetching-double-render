# Partial Prefetching renders and sends every dynamic page twice

With `cacheComponents` and `partialPrefetching` enabled, every dynamic render
(documents and client navigations) also runs a runtime prerender and embeds its
result in the RSC payload (the `p` field). When the page reads only runtime data
(`cookies()`, `params`) and cached data (`'use cache'`), that embedded result
holds the same content as the response it is embedded in.

The app has one route, `/shop/[category]`: a `'use cache'` product list of 100
items, rendered under `<Suspense>` with `params` and a cookie. Each item contains
the token `REPRO_MARKER`, so the count of that token divided by 100 is the number
of copies of the list in a response.

## Run

```sh
npm install
./scripts/run-all.sh
```

`run-all.sh` builds and starts the app with `PARTIAL_PREFETCHING=true` and then
`false`, and runs `scripts/measure.mjs` against each. The script requests
`/shop/garden` as a document and as a client navigation from `/shop/kitchen`,
counts the copies of the list, and measures requests per second with 16
concurrent keep-alive connections for 10 seconds (`SECONDS_PER_RUN` to change).
