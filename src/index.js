import config from './config.json' with { type: 'json' };
const apiKey = config.apiKey;

const form = document.querySelector("#weather-form");

const locationInput = document.querySelector('#location');
const weatherResult = document.querySelector("#weather-result");

const submitBtn = document.querySelector("#submit");

form.addEventListener("submit", async (e) => {
    e.preventDefault();
    const query = locationInput.value.trim();
    if (!query){
        return;
    }

    submitBtn.disabled = true;
    submitBtn.textContent = "Loading...";
    weatherResult.innerHTML = `<div class="loader"></div>`;


try {
    // const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

    // await delay(1200);
    const dt = await getData(query);
    const result = filterData(dt);
    form.reset();
    viewLoader(result);
}catch(err) {
         weatherResult.innerHTML = `<p style="color: var(--color-text-muted);">${err.message}</p>`
} finally {
    submitBtn.disabled = false;
    submitBtn.textContent = "Get the results.";
}
});

async function getData(location) {
    const response = await fetch(`https://weather.visualcrossing.com/VisualCrossingWebServices/rest/services/timeline/${encodeURIComponent(location)}/today?unitGroup=metric&include=days&key=${apiKey}&contentType=json`);
    if (!response.ok) {
        if (response.status === 400) {
            throw new Error("Unknown location or date (400 Bad Request)");
        }
        throw new Error(`API Crashed out: ${response.status}`);
    }

    return await response.json();
}
function filterData(data) {
    return {
        location: data.address,
        days: data.days[0]
    };
}
function viewLoader(result) {
    const { location, days } = result;
    weatherResult.innerHTML = `
        <div class="title-bar">
            <h1 class="title">${location}</h1>
            <span class="date">${days.datetime}</span>
        </div>

        <div class="weather-hero">
            <div class="weather-hero-main">
               <span style="font-size: 3.5rem;">${getWeatherEmoji(days.icon)}</span>
                <span class="weather-temp">${Math.round(days.temp)}°</span>
            </div>
            
            <div class="weather-hero-details">
                <span class="weather-condition">${days.conditions}</span>
                <span class="weather-minmax">H: ${Math.round(days.tempmax)}° / L: ${Math.round(days.tempmin)}°</span>
                <p class="weather-desc">${days.description}</p>
            </div>
        </div>

        <div class="weather-grid">
            <div class="weather-card">
                <span class="card-label">Feels Like</span>
                <span class="card-value">${Math.round(days.feelslike)}°</span>
                <span class="card-sub">Max ${Math.round(days.feelslikemax)}° / Min ${Math.round(days.feelslikemin)}°</span>
            </div>

            <div class="weather-card">
                <span class="card-label">Precipitation</span>
                <span class="card-value">${days.precipprob}%</span>
                <span class="card-sub">${days.precip} mm expected</span>
            </div>

            <div class="weather-card">
                <span class="card-label">Wind</span>
                <span class="card-value">${days.windspeed} km/h</span>
                <span class="card-sub">Gusts up to ${days.windgust} km/h</span>
            </div>

            <div class="weather-card">
                <span class="card-label">Humidity</span>
                <span class="card-value">${Math.round(days.humidity)}%</span>
                <span class="card-sub">Dew point: ${days.dew}°</span>
            </div>

            <div class="weather-card">
                <span class="card-label">Sunrise</span>
                <span class="card-value">${days.sunrise.slice(0, 5)}</span>
                <span class="card-sub">AM</span>
            </div>

            <div class="weather-card">
                <span class="card-label">Sunset</span>
                <span class="card-value">${days.sunset.slice(0, 5)}</span>
                <span class="card-sub">PM</span>
            </div>
        </div>
    `;
}
function getWeatherEmoji(icon) {
    const icons = {
        'clear-day': '☀️',
        'clear-night': '🌙',
        'rain': '🌧️',
        'snow': '❄️',
        'sleet': '🌨️',
        'wind': '💨',
        'fog': '🌫️',
        'cloudy': '☁️',
        'partly-cloudy-day': '⛅',
        'partly-cloudy-night': '☁️'
    };
    return icons[icon] || '🌡️';
}