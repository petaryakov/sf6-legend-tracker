import fetchAllLegends from "./api/fetchLegendsCached.js";
import characters from "../data/characters.js";

export default async function processLegendsData() {
    let page = 1;
    let onlyLegends = true;
    let count = 0;

    const characterStats = new Map();

    while (onlyLegends) {
        // make length: 26
        const pages = Array.from({ length: 26 }, (_, i) => page + i);
        // console.log("========PAGES=========")
        // console.log(pages);

        const results = await Promise.all(
            pages.map(page => fetchAllLegends(page))
        );
        console.log("========RESULTS=========")
        console.log(results)

        for (const legends of results) {
            for (const legend of legends) {
                const { character_name, master_league, rating } = legend;

                // 37 is a Legend rank
                if (master_league !== 37) {
                    onlyLegends = false;
                    break;
                }

                const character = characters.get(character_name);
                if (character) {
                    const currentCount = characterStats.get(character_name)?.count ?? 0;
                    const totalRating = characterStats.get(character_name)?.totalRating ?? 0;
                    
                    characterStats.set(
                        character_name, 
                        { count: currentCount + 1, totalRating: totalRating + rating}
                    );
                }

                count++
            }

            if (!onlyLegends) break;
        }

        page += 26;
    }

    console.log("========FINAL=========")
    const sortedCharacters = [...characters]
        .map(([name, info]) => {
            const stats = characterStats.get(name);

            return {
                name,
                ...info,
                count: stats?.count ?? 0,
                avgRating: stats?.count ? stats.totalRating / stats.count : 0
            }
        })
        .sort((a, b) => b.count - a.count);

    console.log(sortedCharacters)
    console.log(count);

    return {
        characters: sortedCharacters,
        total: count
    }
}