import processLegendsData from "./services/legendDataProcessor.js";
import createLegendCountChart from "./charts/legendCountChart.js";
import createLegendCountAvgMrScatterPlot from "./charts/legendCountAvgMrScatterPlot.js";
import createLegendCountAvgMrComboChart from "./charts/legendCountAvgMRComboChart.js";

const searchButton = document.getElementById("searchButton");
const legendChartContainer = document.getElementById("legendChartContainer");
const errorContainer = document.getElementById("errorContainer");
const errorText = document.getElementById("errorText");
const chartDropdown = document.getElementById("chartDropdown");
const totalLegends = document.getElementById("totalLegends");

// let loadingTimeline;
let botTimeline;
let topTimeline;
let groupTimeline;
let masterTimeline;


searchButton.onclick = async function() {
    showLoading();

    try {
         const result = await processLegendsData();
        // console.log(result.characters);
        // console.log(result.total);

        legendChartContainer.hidden = false;

        const dropdownValue = chartDropdown.value;

        if("count" === dropdownValue) {
            // Bar Chart
            createLegendCountChart(result.characters);
        } else if("count_mr_scatter" === dropdownValue) {
            // Scatter Plot
            createLegendCountAvgMrScatterPlot(result.characters);
        } else if("count_mr_combo" === dropdownValue) {
            // Combo Chart
            createLegendCountAvgMrComboChart(result.characters);
        }

        totalLegends.textContent = result.total;

    } catch (error) {
        console.log(error);
        errorText.textContent = error.message;
        errorContainer.hidden = false;
        totalLegends.textContent = "0"

    } finally {
        hideLoading();
    }

}

function showLoading() {
    const bot = "#loadingBot";
    const top = "#loadingTop";
    const group = "#loadingAnimationGroup";
    
    const loadingContainer = document.getElementById("loadingContainer");
    const searchButton = document.getElementById("searchButton")

    d3.select("#chart")
        .selectAll("svg")
        .remove();

    errorContainer.hidden = true;
    loadingContainer.hidden = false;
    searchButton.textContent = "Loading...";
    searchButton.disabled = true;

    // Stop the previous animation, if any
    // if (loadingTimeline) {
    //     loadingTimeline.kill();
    // }
    if(masterTimeline) {
        masterTimeline.kill();
    }

     gsap.set([bot, top], {
        y: () => -window.innerHeight,
        rotation: 0
    });

    gsap.set(group, {
        rotation: 0
    });

     // 1. Bottom image: drop and land
    botTimeline = gsap.timeline();

    botTimeline.to(bot, {
        y: -40,
        duration: 0.2,
        ease: "power4.in"
    });

    botTimeline.to(bot, {
        y: 0,
        rotation: 0,
        duration: 0.3,
        ease: "elastic.out(3, 1)"
    });

    botTimeline.to(bot, {
        y: 20,
        duration: 0.1,
        ease: "power4.out"
    }, "+=0.1");

    botTimeline.to(bot, {
        y: 0,
        duration: 0.1,
        ease: "power4.out"
    });

    // 2. Top image: drop and land
    topTimeline = gsap.timeline();

    topTimeline.to(top, {
        y: -40,
        duration: 0.2,
        ease: "power4.in"
    });

    topTimeline.to(top, {
        y: 0,
        rotation: 0,
        duration: 0.3,
        ease: "elastic.out(3, 1)"
    });

    // 3. Rotate both images as a group
    groupTimeline = gsap.timeline();

    groupTimeline.to(group, {
        rotation: -90,
        duration: 0.3,
        ease: "power4.in"
    });

    // Coordinate the three timelines
    masterTimeline = gsap.timeline({
        repeat: -1,
        repeatDelay: 0
    });

    masterTimeline.add(botTimeline, 0);
    masterTimeline.add(topTimeline, 0.4);
    masterTimeline.add(groupTimeline, 0.8);

    masterTimeline.to({}, {
        duration: 1
    });

    // Reset for the next loop
    masterTimeline.set([bot, top], {
        y: () => -window.innerHeight,
        rotation: 0
    });

    masterTimeline.set(group, {
        rotation: 0
    });
}

function hideLoading() {
    if (masterTimeline) {
        masterTimeline.kill();
        masterTimeline = null;
    }
    // if (botTimeline) botTimeline.kill();
    // if (topTimeline) topTimeline.kill();
    // if (groupTimeline) groupTimeline.kill();

    gsap.set(["#loadingBot", "#loadingTop", "#loadingAnimationGroup"], {
        clearProps: "transform"
    });

    document.getElementById("loadingContainer").hidden = true;

    const searchButton = document.getElementById("searchButton");
    searchButton.textContent = "Search";
    searchButton.disabled = false;
}