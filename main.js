const Config = {
  USE_CUSTOM_ICONS: true, //  szuka ikonki

  CUSTOM_ICONS: {
    0: 'icons/slonce.png',

    1: 'icons/lekko_zachmurzone.png',
    2: 'icons/zachmurzone.png',
    3: 'icons/pochmurno.png',

    45: 'icons/mgla.png',
    48: 'icons/mgla.png',

    51: 'icons/mzawka.png',
    53: 'icons/mzawka.png',
    55: 'icons/mzawka.png',

    61: 'icons/deszcz.png',
    63: 'icons/deszcz.png',
    65: 'icons/ulewa.png',

    71: 'icons/snieg.png',
    73: 'icons/snieg.png',
    75: 'icons/sniezyca.png',

    95: 'icons/burza.png',
    96: 'icons/burza_grad.png',
  },
};

// Formatowanie

const Utils = {
  // tlumaczenie kodów WMO na tekst
  getWeatherDef: (code) => {
    // Ikony zapasowe
    const definitions = {
      0: { desc: 'Bezchmurnie', iconClass: 'fa-sun', color: 'text-yellow-500' },
      1: {
        desc: 'Przeważnie słonecznie',
        iconClass: 'fa-cloud-sun',
        color: 'text-yellow-400',
      },
      2: {
        desc: 'Częściowe zachmurzenie',
        iconClass: 'fa-cloud-sun',
        color: 'text-gray-400',
      },
      3: { desc: 'Pochmurno', iconClass: 'fa-cloud', color: 'text-gray-600' },
      45: { desc: 'Mgła', iconClass: 'fa-smog', color: 'text-gray-400' },
      48: { desc: 'Szadź', iconClass: 'fa-smog', color: 'text-gray-400' },
      51: {
        desc: 'Lekka mżawka',
        iconClass: 'fa-cloud-rain',
        color: 'text-blue-300',
      },
      53: {
        desc: 'Mżawka',
        iconClass: 'fa-cloud-rain',
        color: 'text-blue-400',
      },
      55: {
        desc: 'Gęsta mżawka',
        iconClass: 'fa-cloud-rain',
        color: 'text-blue-500',
      },
      61: {
        desc: 'Słaby deszcz',
        iconClass: 'fa-umbrella',
        color: 'text-blue-400',
      },
      63: { desc: 'Deszcz', iconClass: 'fa-umbrella', color: 'text-blue-500' },
      65: { desc: 'Ulewa', iconClass: 'fa-umbrella', color: 'text-blue-700' },
      71: {
        desc: 'Lekki śnieg',
        iconClass: 'fa-snowflake',
        color: 'text-cyan-200',
      },
      73: { desc: 'Śnieg', iconClass: 'fa-snowflake', color: 'text-cyan-400' },
      75: {
        desc: 'Śnieżyca',
        iconClass: 'fa-snowflake',
        color: 'text-cyan-600',
      },
      95: { desc: 'Burza', iconClass: 'fa-bolt', color: 'text-purple-600' },
      96: { desc: 'Grad', iconClass: 'fa-bolt', color: 'text-purple-700' },
    };
    return (
      definitions[code] || {
        desc: 'Nieznana',
        iconClass: 'fa-question',
        color: 'text-gray-400',
      }
    );
  },

  getDesc: (code) => Utils.getWeatherDef(code).desc,

  // HTML dla ikonki
  getIconHtml: (code) => {
    const iconPath = Config.CUSTOM_ICONS[code];
    const def = Utils.getWeatherDef(code);

    if (Config.USE_CUSTOM_ICONS && iconPath) {
      // wsatwianie ikonki zapasowej
      return `<img src="${iconPath}" alt="${def.desc}" class="custom-weather-icon" onerror="this.outerHTML='<i class=\\'fa-solid ${def.iconClass} ${def.color} fa-2x\\'></i>'">`;
    } else {
      return `<i class="fa-solid ${def.iconClass} ${def.color} fa-2x"></i>`;
    }
  },

  formatCoords: (lat, lng) => `${lat.toFixed(2)}, ${lng.toFixed(2)}`,
};

// Pobieranie danych

const Api = {
  fetchWeather: async (lat, lng) => {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lng}&current_weather=true`;
    try {
      const response = await fetch(url);
      if (!response.ok) throw new Error('Problem z pobraniem pogody');
      const data = await response.json();
      return data.current_weather;
    } catch (error) {
      console.error('Błąd API:', error);
      return null;
    }
  },

  fetchLocationName: async (lat, lng) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${lat}&lon=${lng}&zoom=10`
      );
      const data = await response.json();
      return (
        data.address.city ||
        data.address.town ||
        data.address.village ||
        data.address.country ||
        'Nieznane miejsce'
      );
    } catch (e) {
      return `Lokacja (${Utils.formatCoords(lat, lng)})`;
    }
  },
};

// Tworzenie kart

const Components = {
  createCard: (destination, onDelete) => {
    const iconHtml = Utils.getIconHtml(destination.weatherCode);
    const desc = Utils.getDesc(destination.weatherCode);

    const card = document.createElement('div');
    card.className =
      'destination-card bg-white p-4 rounded-lg shadow border-l-4 border-blue-500 relative group';
    card.innerHTML = `
          <div class="flex justify-between items-start">
              <div>
                  <h3 class="font-bold text-gray-800 text-lg">${
                    destination.name
                  }</h3>
                  <p class="text-xs text-gray-400 mb-2 font-mono">Lat: ${destination.lat.toFixed(
                    2
                  )}, Lng: ${destination.lng.toFixed(2)}</p>
              </div>
              <div class="text-right flex flex-col items-end">
                  <div class="mb-1" title="${desc}">
                      ${iconHtml}
                  </div>
                  <span class="font-bold text-gray-700">${
                    destination.temp
                  }°C</span>
              </div>
          </div>
          <div class="mt-2 pt-2 border-t border-gray-100">
              <p class="text-sm text-gray-600 italic">
                  <i class="fa-regular fa-note-sticky mr-1 text-yellow-500"></i>
                  "${destination.note}"
              </p>
          </div>
          <button class="delete-btn absolute top-2 right-2 text-gray-300 hover:text-red-500 opacity-0 group-hover:opacity-100 transition-opacity">
              <i class="fa-solid fa-trash"></i>
          </button>
      `;

    card.querySelector('.delete-btn').addEventListener('click', (e) => {
      e.stopPropagation();
      onDelete(destination.id);
    });

    card.addEventListener('click', () => {
      window.dispatchEvent(
        new CustomEvent('center-map', {
          detail: { lat: destination.lat, lng: destination.lng },
        })
      );
    });

    return card;
  },
};

// Zapis

const Storage = {
  save: (destinations) => {
    localStorage.setItem('trip_destinations', JSON.stringify(destinations));
  },
  load: () => {
    const data = localStorage.getItem('trip_destinations');
    return data ? JSON.parse(data) : [];
  },
};

// glowny kod

const AppState = {
  destinations: Storage.load(),
  map: null,
  markers: [],
};

function renderList() {
  const listContainer = document.getElementById('destinations-list');
  const emptyState = document.getElementById('empty-state');

  Array.from(listContainer.children).forEach((child) => {
    if (child.id !== 'empty-state') listContainer.removeChild(child);
  });

  if (AppState.destinations.length === 0) {
    emptyState.style.display = 'block';
  } else {
    emptyState.style.display = 'none';
    AppState.destinations.forEach((dest) => {
      const card = Components.createCard(dest, deleteDestination);
      listContainer.appendChild(card);
    });
  }
}

function addDestination(name, note, lat, lng, weatherData) {
  const newDest = {
    id: Date.now(),
    name: name,
    note: note || 'Brak notatki',
    lat: lat,
    lng: lng,
    temp: weatherData.temperature,
    weatherCode: weatherData.weathercode,
  };

  AppState.destinations.push(newDest);
  Storage.save(AppState.destinations);
  renderList();
  addMarkerToMap(newDest);
}

function deleteDestination(id) {
  AppState.destinations = AppState.destinations.filter((d) => d.id !== id);
  Storage.save(AppState.destinations);
  renderList();
  refreshMapMarkers();
}

// mapy

function initMap() {
  AppState.map = L.map('map').setView([52.23, 21.01], 5);

  L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
    maxZoom: 19,
    attribution: '© OpenStreetMap',
  }).addTo(AppState.map);

  AppState.map.on('click', async (e) => {
    const { lat, lng } = e.latlng;

    const popup = L.popup()
      .setLatLng(e.latlng)
      .setContent(
        '<div class="text-center"><i class="fa-solid fa-spinner fa-spin"></i> Pobieranie pogody...</div>'
      )
      .openOn(AppState.map);

    const weather = await Api.fetchWeather(lat, lng);
    const locationName = await Api.fetchLocationName(lat, lng);

    if (weather) {
      const iconHtml = Utils.getIconHtml(weather.weathercode);
      const desc = Utils.getDesc(weather.weathercode);

      const popupContent = document.createElement('div');
      popupContent.className = 'w-64 text-center';
      popupContent.innerHTML = `
              <h3 class="font-bold text-lg mb-1">${locationName}</h3>
              <div class="flex items-center justify-center space-x-2 mb-2">
                  <div class="text-xl">${iconHtml}</div>
                  <span class="text-xl font-bold ml-2">${weather.temperature}°C</span>
              </div>
              <p class="text-xs text-gray-500 mb-2">${desc}</p>
              
              <input type="text" id="popup-note" placeholder="Notatka (np. Zabrać parasol)" 
                     class="w-full border rounded px-2 py-1 mb-2 text-sm focus:outline-none focus:border-blue-500">
              
              <button id="btn-add-trip" class="w-full bg-blue-600 text-white py-1 rounded hover:bg-blue-700 text-sm font-medium transition">
                  <i class="fa-solid fa-plus mr-1"></i> Dodaj do planera
              </button>
          `;

      popup.setContent(popupContent);

      setTimeout(() => {
        const btn = popupContent.querySelector('#btn-add-trip');
        const input = popupContent.querySelector('#popup-note');

        if (btn) {
          btn.onclick = () => {
            const note = input.value;
            addDestination(locationName, note, lat, lng, weather);
            AppState.map.closePopup();
          };
        }
      }, 100);
    } else {
      popup.setContent('Błąd pobierania pogody.');
    }
  });

  refreshMapMarkers();
}

function addMarkerToMap(dest) {
  const marker = L.marker([dest.lat, dest.lng]).addTo(AppState.map);
  marker.bindPopup(`<b>${dest.name}</b><br>${dest.note}<br>${dest.temp}°C`);
  AppState.markers.push({ id: dest.id, marker: marker });
}

function refreshMapMarkers() {
  AppState.markers.forEach((m) => AppState.map.removeLayer(m.marker));
  AppState.markers = [];
  AppState.destinations.forEach(addMarkerToMap);
}

window.addEventListener('center-map', (e) => {
  if (AppState.map) {
    AppState.map.flyTo([e.detail.lat, e.detail.lng], 10);
  }
});

window.addEventListener('DOMContentLoaded', () => {
  renderList();
  initMap();
});
