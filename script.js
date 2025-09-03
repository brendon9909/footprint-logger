//DOM ELEMENTS
const transportBtn = document.getElementById("transport");
const foodBtn = document.getElementById("food");
const energyBtn = document.getElementById("energy");
const shoppingBtn = document.getElementById("shopping");
const allBtn = document.getElementById("all");
const buttons = document.querySelectorAll(".sections button");

const totalCost = document.querySelector(".cost");
const pastActs = document.querySelector(".past");
const optionsEl = document.querySelector(".options");
const chartEl = document.getElementById("chartData").getContext("2d");

// Form variables
const activityName = document.getElementById("actName");
const categorySelect = document.getElementById("category");
const co2Num = document.getElementById("co2");
const submitBtn = document.querySelector(".addAct");

//STATE
let total = 0; // running total of CO₂
let prevActs = []; // store recent activities
let pieChartData = []; // data for pie chart

//DATA
const activities = [
  { name: "Drive Car", category: "transport", value: 1 },
  { name: "Train Ride", category: "transport", value: 0.5 },
  { name: "Beef meal", category: "food", value: 2 },
  { name: "Vegan meal", category: "food", value: 0.4 },
  { name: "electricity", category: "energy", value: 1 },
  { name: "electronics", category: "shopping", value: 3 },
  { name: "clothing", category: "shopping", value: 2 },
];

//FUNCTIONS
// Add activity to list, update total and chart
function add(name, val, cat) {
  total += parseFloat(val);

  // track previous activities (max 8)
  prevActs.unshift({ name: name, value: val });
  if (prevActs.length === 8) prevActs.pop();

  // update UI
  totalCost.textContent = `${total.toFixed(2)} CO₂`;
  pastActs.innerHTML = `
    <h2>Past Activities</h2>
    ${prevActs
      .map((item) => {
        return `<div class="pastVal">
                  <p>${item.name}</p>
                  <p>${item.value}</p>
                </div>`;
      })
      .join("")}
  `;

  // update chart data
  pieChartData.push({ name: name, value: val, category: cat });
  updateChart(pieChartData, pieChart);
  saveState();
}

// update chart
function updateChart(arr, pieChart) {
  pieChart.data.datasets[0].data[0] = 0;
  pieChart.data.datasets[0].data[1] = 0;
  pieChart.data.datasets[0].data[2] = 0;
  pieChart.data.datasets[0].data[3] = 0;

  for (let x = 0; x < arr.length; x++) {
    if (arr[x].category === "transport") {
      pieChart.data.datasets[0].data[0] += arr[x].value;
    } else if (arr[x].category === "food") {
      pieChart.data.datasets[0].data[1] += arr[x].value;
    } else if (arr[x].category === "energy") {
      pieChart.data.datasets[0].data[2] += arr[x].value;
    } else {
      pieChart.data.datasets[0].data[3] += arr[x].value;
    }
  }

  pieChart.update();
  saveState();
}

// Render activities list based on category
function addActivities(options, cat) {
  if (cat === "all") {
    optionsEl.innerHTML = activities
      .map((act) => {
        return `<div class="act">
                  <p>${act.name}</p>
                  <p class="amount">CO₂: ${act.value}</p>
                  <button onclick="add('${act.name}', ${act.value}, '${act.category}')" class="addBtn">
                    + Add Activity
                  </button>
                </div>`;
      })
      .join("");
  } else {
    options.innerHTML = activities
      .map((act) => {
        if (act.category === cat) {
          return `<div class="act">
                    <p>${act.name}</p>
                    <p class="amount">CO₂: ${act.value}</p>
                    <button onclick="add('${act.name}', ${act.value}, '${act.category}')" class="addBtn">
                      + Add Activity
                    </button>
                  </div>`;
        }
      })
      .join("");
  }
}

// Handle form submission for new custom activity
function addNewActivity(name, category, co2) {
  if (!name || !co2) {
    alert("please make sure all details are provided");
  } else {
    activities.push({
      name: name,
      category: category.toLowerCase(),
      value: parseFloat(co2),
    });
    addActivities(optionsEl, "all");
  }
  saveState();
}

//save state in local storage
function saveState() {
  localStorage.setItem("total", total);
  localStorage.setItem("prevActs", JSON.stringify(prevActs));
  localStorage.setItem("pieChartData", JSON.stringify(pieChartData));
  localStorage.setItem("activities", JSON.stringify(activities));
}

//EVENT LISTENERS
// toggle active state on category buttons
buttons.forEach((btn) => {
  btn.addEventListener("click", () => {
    buttons.forEach((b) => b.classList.remove("active"));
    btn.classList.add("active");
  });
});

// category filters
transportBtn.onclick = () => addActivities(optionsEl, "transport");
foodBtn.onclick = () => addActivities(optionsEl, "food");
energyBtn.onclick = () => addActivities(optionsEl, "energy");
shoppingBtn.onclick = () => addActivities(optionsEl, "shopping");
allBtn.onclick = () => addActivities(optionsEl, "all");

// form submission
submitBtn.onclick = () =>
  addNewActivity(activityName.value, categorySelect.value, co2Num.value);

//INITIALIZATION
addActivities(optionsEl, "all");

// Create pie chart
const pieChart = new Chart(chartEl, {
  type: "pie",
  data: {
    labels: ["transport", "food", "energy", "shopping"],
    datasets: [
      {
        label: "",
        data: [0, 0, 0, 0],
        backgroundColor: ["#b894ff", "#ffbc78", "#ff91a9", "#81d2d3"],
        hoverOffset: 4,
      },
    ],
  },
  options: {
    responsive: true,
    plugins: {
      legend: { position: "bottom" },
      title: { display: true, text: "Pie Chart" },
    },
  },
});

//LOAD STATE FROM STORAGE
const savedTotal = localStorage.getItem("total");
const savedPrevActs = localStorage.getItem("prevActs");
const savedPieChartData = localStorage.getItem("pieChartData");
const savedActivities = localStorage.getItem("activities");

if (savedTotal) {
  total = parseFloat(savedTotal);
  totalCost.textContent = `${total.toFixed(2)} CO₂`;
}

if (savedPrevActs) {
  prevActs = JSON.parse(savedPrevActs);
  pastActs.innerHTML = `
    <h2>Past Activities</h2>
    ${prevActs
      .map((item) => {
        return `<div class="pastVal">
                <p>${item.name}</p>
                <p>${item.value}</p>
              </div>`;
      })
      .join("")}
  `;
}

if (savedPieChartData) {
  pieChartData = JSON.parse(savedPieChartData);
  updateChart(pieChartData, pieChart);
}

if (savedActivities) {
  activities.length = 0;
  activities.push(...JSON.parse(savedActivities));
  addActivities(optionsEl, "all");
}
