export default function createLegendCountAvgMrScatterPlot(characters) {
    const width = 750;
    const height = 350;

    const margin = {
        top: 20,
        right: 10,
        bottom: 40,
        left: 60
    };

    d3.select("#chart")
        .selectAll("svg")
        .remove();

    const svg = d3.select("#chart")
        .append("svg")
        .attr("viewBox", `0 0 ${width} ${height}`)
        .attr("preserveAspectRatio", "xMidYMid meet");


    const x = d3
        .scaleLinear()
        .domain([0, d3.max(characters, d => d.count) * 1.01])
        .nice()
        .range([margin.left, width - margin.right]);

    const y = d3.scaleLinear()
        .domain([
            d3.min(characters, d => d.avgRating) * 1,
            d3.max(characters, d => d.avgRating) * 1
        ])
        .nice()
        .range([height - margin.bottom, margin.top]);

    // X axis: count
    svg.append("g")
        .attr("transform", `translate(0,${height - margin.bottom})`)
        .attr("fill", "white")
        .call(d3.axisBottom(x));

    svg.append("text")
        .attr("x", width / 2)
        .attr("y", height - 12)
        .attr("text-anchor", "middle")
        .attr("fill", "white")
        .text("Count");

    // Y axis: average rating
    svg.append("g")
        .attr("transform", `translate(${margin.left},0)`)
        .attr("fill", "white")
        .call(d3.axisLeft(y));

    svg.append("text")
        .attr("transform", "rotate(-90)")
        .attr("x", -height / 2)
        .attr("y", 18)
        .attr("text-anchor", "middle")
        .attr("fill", "white")
        .text("Average Rating");

    // Make axis lines, tick marks, and tick labels white
    svg.selectAll(".domain, .tick line")
        .attr("stroke", "white");

    svg.selectAll(".tick text")
        .attr("fill", "white");

    // Make axis titles white
    svg.selectAll("text")
        .filter(function () {
            return !d3.select(this).classed("tick");
        })
        .attr("fill", "white");


    // image dots
    const iconSize = 20;
    const radius = iconSize / 2;

    // Create circular clip paths
    svg.selectAll("clipPath.character-clip")
        .data(characters)
        .join("clipPath")
        .attr("class", "character-clip") 
        .attr("id", d => `character-clip-${d.name.replace(/[ .]/g, "_")}`)
        .attr("clipPathUnits", "objectBoundingBox")
        .selectAll("circle")
        .data([null])
        .join("circle")
        .attr("cx", 0.5)
        .attr("cy", 0.5)
        .attr("r", 0.5);


    svg.selectAll("image.character")
        .data(characters)
        .join("image")
        .attr("class", "character")
        .attr("href", d => d.icon)
        .attr("width", iconSize)
        .attr("height", iconSize)
        .attr("x", d => x(d.count) - radius)
        .attr("y", d => y(d.avgRating) - radius)
        .attr("clip-path", d => `url(#character-clip-${d.name.replace(/[ .]/g, "_")})`)
        .style("cursor", "pointer")
        .selectAll("title")
        .data(d => [d])
        .join("title")
        .text(d =>
            `${d.name}\nCount: ${d.count}\nAvg Rating: ${d.avgRating.toFixed(0)}`
        );


    // Circle dots
    // const dotRadius = 5;
    // svg.selectAll(".character")
    //     .data(characters)
    //     .join("circle")
    //     .attr("class", "character")
    //     .attr("cx", d => x(d.count))
    //     .attr("cy", d => y(d.avgRating))
    //     .attr("r", dotRadius)
    //     .attr("fill", "white")
    //     .style("cursor", "pointer")
    //     .append("title")
    //     .text(d => `${d.name}\nCount: ${d.count}\nAvg Rating: ${d.avgRating.toFixed(0)}`);

}