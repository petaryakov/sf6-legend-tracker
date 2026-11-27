const BASE_URL = "https://www.streetfighter.com/6/buckler";

let cachedBuildId = null;
let buildIdPromise = null;

async function getBuildId() {
    if (cachedBuildId) {
        return cachedBuildId;
    }

    // Share the same request across concurrent calls.
    if (!buildIdPromise) {
        buildIdPromise = (async () => {
            const response = await fetch(
                `${BASE_URL}/en/ranking/master`
            );

            if (!response.ok) {
                throw new Error(
                    `Failed to fetch master page: HTTP ${response.status}`
                );
            }

            const html = await response.text();
            const match = html.match(/"buildId"\s*:\s*"([^"]+)"/);

            if (!match) {
                throw new Error("Could not find buildId");
            }

            cachedBuildId = match[1];
            return cachedBuildId;
        })();
    }

    try {
        return await buildIdPromise;
    } finally {
        buildIdPromise = null;
    }
}

export default async function fetchAllLegends(page) {
    const buildId = await getBuildId();

    const url =
        `${BASE_URL}/_next/data/${buildId}/en/ranking/master.json` +
        `?character_filter=1&character_id=luke&platform=1` +
        `&home_filter=1&home_category_id=0&home_id=0` +
        `&page=${page}&season_type=1`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error(
            `Failed to fetch data: HTTP ${response.status} ${response.statusText}`
        );
    }

    const data = await response.json();

    return data.pageProps.master_rating_ranking
        .ranking_fighter_list;
}