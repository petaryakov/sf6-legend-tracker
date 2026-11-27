export default function createLegendCountChart(characters) {
    const width = 750;
    const height = 350;

    const margin = {
        top: 20,
        right: 10,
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
}