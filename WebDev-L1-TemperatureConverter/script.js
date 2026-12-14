const form = document.getElementById("converter-form");
const temperatureInput = document.getElementById("temperature");
const unitSelect = document.getElementById("unit");

const errorMessage = document.getElementById("error-message");

const celsiusResult = document.getElementById("celsius-result");
const fahrenheitResult = document.getElementById("fahrenheit-result");
const kelvinResult = document.getElementById("kelvin-result");

// Listen for form submission
form.addEventListener("submit", function (event) {
  event.preventDefault();

  const temperature = parseFloat(temperatureInput.value);
  const selectedUnit = unitSelect.value;

  errorMessage.textContent = "";

  // Validate empty or invalid input
  if (temperatureInput.value.trim() === "" || !Number.isFinite(temperature)) {
    errorMessage.textContent = "Please enter a valid temperature.";
    clearResults();
    return;
  }

  let celsius;

  // Convert the input to Celsius first
  if (selectedUnit === "celsius") {
    celsius = temperature;
  } else if (selectedUnit === "fahrenheit") {
    celsius = ((temperature - 32) * 5) / 9;
  } else if (selectedUnit === "kelvin") {
    celsius = temperature - 273.15;
  }

  // Check absolute zero
  if (celsius < -273.15) {
    errorMessage.textContent = "Temperature cannot be below absolute zero.";
    clearResults();
    return;
  }

  // Convert Celsius to all three units
  const fahrenheit = (celsius * 9) / 5 + 32;
  const kelvin = celsius + 273.15;

  // Display results
  celsiusResult.textContent = `${formatNumber(celsius)} °C`;
  fahrenheitResult.textContent = `${formatNumber(fahrenheit)} °F`;
  kelvinResult.textContent = `${formatNumber(kelvin)} K`;
});

// Format results to two decimal places
function formatNumber(value) {
  return Number(value.toFixed(2));
}

// Clear previous results
function clearResults() {
  celsiusResult.textContent = "-- °C";
  fahrenheitResult.textContent = "-- °F";
  kelvinResult.textContent = "-- K";
}
