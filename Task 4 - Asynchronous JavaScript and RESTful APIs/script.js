
/* =====================================
   WEATHERWISE - WEATHER API
   Fetch API + Async/Await
===================================== */

// 1. GET HTML ELEMENTS

const weatherForm = document.getElementById("weatherForm");
const cityInput = document.getElementById("cityInput");
const searchButton = document.getElementById("searchButton");
const message = document.getElementById("message");

const cityName = document.getElementById("cityName");
const weatherDate = document.getElementById("weatherDate");
const temperature = document.getElementById("temperature");
const weatherCondition = document.getElementById("weatherCondition");
const weatherIcon = document.getElementById("weatherIcon");

const feelsLike = document.getElementById("feelsLike");
const humidity = document.getElementById("humidity");
const windSpeed = document.getElementById("windSpeed");
const pressure = document.getElementById("pressure");
const cloudCover = document.getElementById("cloudCover");


// 2. WEATHER CONDITION MAPPING

function getWeatherInfo(code, isDay) {

    const weatherCodes = {
        0: ["Clear Sky", isDay ? "☀️" : "🌙"],
        1: ["Mainly Clear", isDay ? "🌤️" : "🌙"],
        2: ["Partly Cloudy", "⛅"],
        3: ["Overcast", "☁️"],
        45: ["Fog", "🌫️"],
        48: ["Depositing Rime Fog", "🌫️"],
        51: ["Light Drizzle", "🌦️"],
        53: ["Moderate Drizzle", "🌦️"],
        55: ["Dense Drizzle", "🌧️"],
        61: ["Slight Rain", "🌧️"],
        63: ["Moderate Rain", "🌧️"],
        65: ["Heavy Rain", "🌧️"],
        71: ["Slight Snow", "🌨️"],
        73: ["Moderate Snow", "🌨️"],
        75: ["Heavy Snow", "❄️"],
        80: ["Rain Showers", "🌦️"],
        81: ["Moderate Showers", "🌧️"],
        82: ["Violent Showers", "⛈️"],
        95: ["Thunderstorm", "⛈️"],
        96: ["Thunderstorm with Hail", "⛈️"],
        99: ["Heavy Thunderstorm with Hail", "⛈️"]
    };

    return weatherCodes[code] || ["Unknown Conditions", "🌡️"];
}


// 3. FETCH CITY COORDINATES

async function getCityCoordinates(city) {

    const url =
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(city)}&count=5&language=en&format=json`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to find city information.");
    }

    const data = await response.json();

    if (!data.results || data.results.length === 0) {
        throw new Error("City not found. Please check the spelling.");
    }

    // Use the first matching city
    return data.results[0];
}


// 4. FETCH WEATHER DATA

async function getWeatherData(latitude, longitude) {

    const url =
        `https://api.open-meteo.com/v1/forecast?latitude=${latitude}&longitude=${longitude}&current=temperature_2m,relative_humidity_2m,apparent_temperature,is_day,weather_code,wind_speed_10m,surface_pressure,cloud_cover&timezone=auto`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather information.");
    }

    const data = await response.json();

    if (!data.current) {
        throw new Error("Weather information is unavailable.");
    }

    return data;
}


// 5. DISPLAY WEATHER INFORMATION

function displayWeather(city, data) {

    const current = data.current;

    const weather = getWeatherInfo(
        current.weather_code,
        current.is_day === 1
    );

    // City information
    cityName.textContent = `${city.name}, ${city.country}`;

    weatherDate.textContent = new Date(
        current.time
    ).toLocaleString("en-IN", {
        weekday: "long",
        day: "numeric",
        month: "long",
        hour: "2-digit",
        minute: "2-digit",
        timeZone: data.timezone
    });

    // Temperature and condition
    temperature.textContent =
        `${Math.round(current.temperature_2m)}°C`;

    weatherCondition.textContent = weather[0];

    weatherIcon.textContent = weather[1];

    // Weather details
    feelsLike.textContent =
        `${Math.round(current.apparent_temperature)}°C`;

    humidity.textContent =
        `${current.relative_humidity_2m}%`;

    windSpeed.textContent =
        `${current.wind_speed_10m} km/h`;

    pressure.textContent =
        `${Math.round(current.surface_pressure)} hPa`;

    cloudCover.textContent =
        `${current.cloud_cover}%`;

}


// 6. MAIN WEATHER SEARCH FUNCTION

async function searchWeather(city) {

    try {

        // Show loading message
        message.textContent = "Fetching weather information...";

        searchButton.disabled = true;
        searchButton.textContent = "Loading...";

        // Get city coordinates
        const cityData = await getCityCoordinates(city);

        // Get weather using coordinates
        const weatherData = await getWeatherData(
            cityData.latitude,
            cityData.longitude
        );

        // Display results
        displayWeather(cityData, weatherData);

        message.textContent = "Weather updated successfully!";

    } catch (error) {

        // Handle errors
        message.textContent = error.message;

        console.error("Weather API Error:", error);

    } finally {

        // Restore search button
        searchButton.disabled = false;
        searchButton.textContent = "Search";

    }

}


// 7. HANDLE SEARCH FORM

weatherForm.addEventListener("submit", function(event) {

    event.preventDefault();

    const city = cityInput.value.trim();

    if (!city) {
        message.textContent = "Please enter a city name.";
        return;
    }

    searchWeather(city);

});


// 8. INITIAL MESSAGE

message.textContent = "Search for a city to see its live weather.";

console.log("WeatherWise API connected successfully!");
