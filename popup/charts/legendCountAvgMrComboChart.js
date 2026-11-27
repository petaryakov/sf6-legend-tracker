export default function createLegendCountAvgMrComboChart(characters) {
    const width = 750;
    const height = 350;

    const margin = {
        top: 20,
        right: 40,
        bottom: 100,
        left: 10
    };

    const charactersByName = new Map(characters.map(c => [c.name, c]));

    d3.select("#chart")
        .selectAll("svg")
        .remove();

    const svg = d3
        .select("#chart")
        .append("svg")
        .attr(
            "viewBox",
            `0 0 ${width} ${height}`
        )
        .attr("preserveAspectRatio", "xMidYMid meet");
    // .attr("width", width)
    // .attr("height", height);

    svg.selectAll("text")
        .attr("fill", "white");

    const x = d3
        .scaleBand()
        .domain(characters.map(d => d.name))
        .range([margin.left, width - margin.right])
        .padding(0.1);

    const y = d3
        .scaleLinear()
        .domain([0, d3.max(characters, d => d.count)])
        .nice()
        .range([height - margin.bottom, margin.top]);

    const yRating = d3
        .scaleLinear()
        .domain([
            d3.min(characters, d => d.avgRating) * 1,
            d3.max(characters, d => d.avgRating) * 1
        ])
        .nice()
        .range([height - margin.bottom, margin.top]);

    // Bars
    svg
        .selectAll("rect")
        .data(characters)
        .join("rect")
        .attr("x", d => x(d.name))
        .attr("y", d => y(0))
        .attr("width", x.bandwidth())
        .attr("height", 0)
        .attr("fill", d => d.color)
        .attr("rx", 4)
        .transition()
        .duration(1000)
        .attr("y", d => y(d.count))
        .attr("height", d => y(0) - y(d.count));

    svg
        .selectAll(".bar-label")
        .data(characters)
        .join("text")
        .attr("class", "bar-label")
        .attr("x", d => x(d.name) + x.bandwidth() / 2)
        .attr("y", d => y(0))
        .attr("text-anchor", "middle")
        .attr("fill", "white")
        .text(d => d.count)
        .transition()
        .duration(1000)
        .attr("y", d => y(d.count) - 5);

    // Line generator
    const line = d3
        .line()
        .x(d => x(d.name) + x.bandwidth() / 2)
        .y(d => yRating(d.avgRating))
        .defined(d => Number.isFinite(d.avgRating));

    // Average rating line
    const ratingPath = svg
        .append("path")
        .datum(characters)
        .attr("fill", "none")
        .attr("stroke", "#FFD166")
        .attr("stroke-width", 2.5)
        .attr("opacity", 0.5)
        .attr("d", line);

    const totalLength = ratingPath.node().getTotalLength();

    ratingPath
        .attr("stroke-dasharray", `${totalLength} ${totalLength}`)
        .attr("stroke-dashoffset", totalLength)
        .transition()
        .duration(1500)
        .ease(d3.easeCubicOut)
        .attr("stroke-dashoffset", 0);

    // Points on the line
    const points = svg
        .selectAll(".rating-point")
        .data(characters)
        .join("circle")
        .attr("class", "rating-point")
        .attr("cx", d => x(d.name) + x.bandwidth() / 2)
        // .attr("cy", d => yRating(d.avgRating))
        .attr("cy", (height - margin.bottom + margin.top) / 2)
        .attr("r", 4)
        .attr("fill", "#FFD166")
        .attr("stroke", "#222")
        .attr("stroke-width", 1)
        .attr("opacity", 0.5)
        .style("cursor", "pointer")
    // .selectAll("title")
    // .data(d => [d])
    // .join("title")
    // .text(d =>
    //     `Avg Rating: ${d.avgRating.toFixed(0)}`
    // );

    // Animate points to their actual positions
    points
        .transition()
        .duration(1000)
        .delay((d, i) => i * 10)  // if I have delay the point rearrange from left to right
        .attr("cy", d => yRating(d.avgRating));

    // Tooltips
    points
        .append("title")
        .text(d => `Avg Rating: ${d.avgRating.toFixed(0)}`);

    // X axis
    const xAxis = svg
        .append("g")
        .attr(
            "transform",
            `translate(0,${height - margin.bottom})`
        )
        .call(d3.axisBottom(x));
    xAxis
        .selectAll("text")
        .attr("fill", "white")
        .attr("transform", "translate(0, 35) rotate(-45)")
        .style("text-anchor", "end");

    xAxis.select(".domain").remove();

    // removes the labels on the x axis
    // xAxis.selectAll("text").remove();
    xAxis.selectAll(".tick line").remove();

    xAxis.selectAll(".tick")

        .append("image")
        .attr("href", d => {
            const character = charactersByName.get(d);
            return character.icon;
        })
        .attr("width", x.bandwidth())
        .attr("height", x.bandwidth())
        .attr("x", -x.bandwidth() / 2)
        .attr("y", 10);

    // Y axis
    const yAxis = svg
        .append("g")
        .attr("transform", `translate(${margin.left},0)`)
        .call(d3.axisLeft(y));

    yAxis.select(".domain").remove();
    yAxis.selectAll(".tick").remove();

    // Y Rating axis
    const ratingAxis = svg
        .append("g")
        .attr("transform", `translate(${width - margin.right}, 0)`)
        .call(d3.axisRight(yRating).ticks(5));

    ratingAxis
        .selectAll("text")
        .attr("fill", "#FFD166");

    ratingAxis
        .selectAll("line")
        .attr("stroke", "#FFD166");

    ratingAxis
        .select(".domain")
        .attr("stroke", "#FFD166");
}