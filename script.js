const API_KEY = "b186ac516fe002737aa2bd9e807cbe5d";
let debounceTimer;

function fetchWeather() {
    const city = document.getElementById("city").value.trim();
    if (!city) {
        alert("Please enter a city name!");
        return;
    }

    showLoading();
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${API_KEY}&units=metric`;

    fetch(weatherUrl)
        .then(response => response.json())
        .then(data => {
            updateTodayWeather(data);
            fetchForecast(data.coord.lat, data.coord.lon);
        })
        .catch(() => alert("City not found or API error"))
        .finally(() => hideLoading());
}

function updateTodayWeather(data) {
    const today = new Date().toISOString().split("T")[0];
    document.getElementById("city-date").innerText = `${data.name} (${today})`;
    document.getElementById("temperature").innerText = `Temperature: ${data.main.temp}°C`;
    document.getElementById("wind").innerText = `Wind: ${data.wind.speed} M/S`;
    document.getElementById("humidity").innerText = `Humidity: ${data.main.humidity}%`;
    document.getElementById("condition").innerText = `Condition: ${data.weather[0].description}`;
    document.getElementById("weather-icon").src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
}

function fetchForecast(lat, lon) {
    const forecastUrl = `https://api.openweathermap.org/data/2.5/forecast?lat=${lat}&lon=${lon}&cnt=32&appid=${API_KEY}&units=metric`;

    fetch(forecastUrl)
        .then(response => response.json())
        .then(data => updateForecast(data.list))
        .catch(error => console.error("Forecast fetch error", error));
}

function updateForecast(forecastList) {
    const forecastDays = [7, 15, 23, 31];
    for (let i = 0; i < 4; i++) {
        const dayData = forecastList[forecastDays[i]];
        const card = document.getElementById(`forecast-day-${i + 1}`);
        card.innerHTML = `
            <h4>${dayData.dt_txt.split(" ")[0]}</h4>
            <img src="https://openweathermap.org/img/wn/${dayData.weather[0].icon}@2x.png" alt="weather-icon" class="icon">
            <p>Temp: ${dayData.main.temp}°C</p>
            <p>Wind: ${dayData.wind.speed} M/S</p>
            <p>Humidity: ${dayData.main.humidity}%</p>
        `;
    }
}

function useCurrentLocation() {
    if (navigator.geolocation) {
        navigator.geolocation.getCurrentPosition((position) => {
            fetchWeatherByCoords(position.coords.latitude, position.coords.longitude);
        });
    } else {
        alert("Geolocation is not supported by this browser.");
    }
}

function fetchWeatherByCoords(lat, lon) {
    showLoading();
    const weatherUrl = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&appid=${API_KEY}&units=metric`;

    fetch(weatherUrl)
        .then(response => response.json())
        .then(data => {
            updateTodayWeather(data);
            fetchForecast(lat, lon);
        })
        .catch(() => alert("Location fetch error"))
        .finally(() => hideLoading());
}

function debounceAutoComplete() {
    clearTimeout(debounceTimer);
    debounceTimer = setTimeout(autoCompleteSuggestions, 500);
}

function autoCompleteSuggestions() {
    const city = document.getElementById("city").value.trim();
    if (!city) return;
    const geoUrl = `https://api.openweathermap.org/geo/1.0/direct?q=${city}&limit=5&appid=${API_KEY}`;

    fetch(geoUrl)
        .then(response => response.json())
        .then(data => {
            const suggestions = document.getElementById("suggestions");
            suggestions.innerHTML = "";
            data.forEach(place => {
                const div = document.createElement("div");
                div.innerText = place.name;
                div.onclick = () => {
                    document.getElementById("city").value = place.name;
                    suggestions.innerHTML = "";
                    fetchWeather();
                };
                suggestions.appendChild(div);
            });
        });
}

function showLoading() {
    document.getElementById("loading").classList.remove("hidden");
}

function hideLoading() {
    document.getElementById("loading").classList.add("hidden");
}