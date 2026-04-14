
    // ═══════════════════════════════════════════
    // CONFIGURATION
    // ═══════════════════════════════════════════
    // Replace with your free API key from https://openweathermap.org/api
    const API_KEY = '8623a5254078978fd4779700d34f2536';
    const API_URL = 'https://api.openweathermap.org/data/2.5/weather';

    // Demo data for when no API key is set
    const DEMO_DATA = {
      'london': { name: 'London', country: 'GB', temp: 14, feels: 12, condition: 'Clouds', desc: 'overcast clouds', humidity: 78, wind: 5.2, visibility: 8, pressure: 1012 },
      'tokyo': { name: 'Tokyo', country: 'JP', temp: 28, feels: 31, condition: 'Clear', desc: 'clear sky', humidity: 65, wind: 3.1, visibility: 10, pressure: 1008 },
      'new york': { name: 'New York', country: 'US', temp: 22, feels: 24, condition: 'Rain', desc: 'light rain', humidity: 82, wind: 6.7, visibility: 6, pressure: 1015 },
      'paris': { name: 'Paris', country: 'FR', temp: 18, feels: 17, condition: 'Clouds', desc: 'scattered clouds', humidity: 60, wind: 4.5, visibility: 9, pressure: 1018 },
      'dubai': { name: 'Dubai', country: 'AE', temp: 42, feels: 48, condition: 'Clear', desc: 'clear sky', humidity: 25, wind: 8.3, visibility: 10, pressure: 1004 },
      'moscow': { name: 'Moscow', country: 'RU', temp: -5, feels: -10, condition: 'Snow', desc: 'light snow', humidity: 88, wind: 7.1, visibility: 3, pressure: 1022 },
      'sydney': { name: 'Sydney', country: 'AU', temp: 20, feels: 19, condition: 'Clear', desc: 'clear sky', humidity: 55, wind: 5.8, visibility: 10, pressure: 1020 },
      'mumbai': { name: 'Mumbai', country: 'IN', temp: 32, feels: 38, condition: 'Thunderstorm', desc: 'thunderstorm with rain', humidity: 90, wind: 4.2, visibility: 4, pressure: 1006 },
    };

    const isDemo = API_KEY === 'YOUR_API_KEY_HERE';

    // ═══════════════════════════════════════════
    // DOM REFERENCES
    // ═══════════════════════════════════════════
    const app = document.getElementById('app');
    const datetimeEl = document.getElementById('datetime');
    const cityInput = document.getElementById('city-input');
    const loadingEl = document.getElementById('loading');
    const weatherCard = document.getElementById('weather-card');
    const emptyState = document.getElementById('empty-state');
    const errorToast = document.getElementById('error-toast');
    const errorMsg = document.getElementById('error-msg');
    const demoBanner = document.getElementById('demo-banner');

    // ═══════════════════════════════════════════
    // DATE & TIME — updates every second
    // ═══════════════════════════════════════════
    function updateDateTime() {
      const now = new Date();
      const opts = { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' };
      datetimeEl.textContent = now.toLocaleDateString('en-US', opts);
    }
    updateDateTime();
    setInterval(updateDateTime, 1000);

    // ═══════════════════════════════════════════
    // WEATHER ICON SVGs (inline, no external images)
    // ═══════════════════════════════════════════
    function getWeatherSVG(condition) {
      const size = 72;
      const icons = {
        Clear: `<svg width="${size}" height="${size}" viewBox="0 0 72 72"><circle cx="36" cy="36" r="16" fill="#FBBF24" opacity="0.9"/><g stroke="#FBBF24" stroke-width="2.5" stroke-linecap="round" opacity="0.6"><line x1="36" y1="4" x2="36" y2="14"/><line x1="36" y1="58" x2="36" y2="68"/><line x1="4" y1="36" x2="14" y2="36"/><line x1="58" y1="36" x2="68" y2="36"/><line x1="13.4" y1="13.4" x2="20.5" y2="20.5"/><line x1="51.5" y1="51.5" x2="58.6" y2="58.6"/><line x1="13.4" y1="58.6" x2="20.5" y2="51.5"/><line x1="51.5" y1="20.5" x2="58.6" y2="13.4"/></g></svg>`,
        Clouds: `<svg width="${size}" height="${size}" viewBox="0 0 72 72"><ellipse cx="28" cy="42" rx="18" ry="12" fill="rgba(255,255,255,0.3)"/><ellipse cx="44" cy="38" rx="20" ry="14" fill="rgba(255,255,255,0.5)"/><ellipse cx="36" cy="44" rx="22" ry="12" fill="rgba(255,255,255,0.4)"/></svg>`,
        Rain: `<svg width="${size}" height="${size}" viewBox="0 0 72 72"><ellipse cx="36" cy="30" rx="22" ry="13" fill="rgba(255,255,255,0.35)"/><g stroke="rgba(96,165,250,0.7)" stroke-width="2" stroke-linecap="round"><line x1="24" y1="48" x2="22" y2="56"/><line x1="36" y1="48" x2="34" y2="58"/><line x1="48" y1="48" x2="46" y2="54"/><line x1="30" y1="52" x2="28" y2="60"/><line x1="42" y1="52" x2="40" y2="58"/></g></svg>`,
        Snow: `<svg width="${size}" height="${size}" viewBox="0 0 72 72"><ellipse cx="36" cy="28" rx="22" ry="13" fill="rgba(255,255,255,0.35)"/><g fill="white" opacity="0.7"><circle cx="22" cy="50" r="3"/><circle cx="36" cy="54" r="3"/><circle cx="50" cy="48" r="3"/><circle cx="28" cy="60" r="2.5"/><circle cx="44" cy="58" r="2.5"/></g></svg>`,
        Thunderstorm: `<svg width="${size}" height="${size}" viewBox="0 0 72 72"><ellipse cx="36" cy="26" rx="22" ry="13" fill="rgba(255,255,255,0.3)"/><polygon points="34,38 28,52 36,50 32,66 46,46 38,48 42,38" fill="#FBBF24" opacity="0.85"/></svg>`,
        Drizzle: `<svg width="${size}" height="${size}" viewBox="0 0 72 72"><ellipse cx="36" cy="30" rx="22" ry="13" fill="rgba(255,255,255,0.3)"/><g stroke="rgba(96,165,250,0.5)" stroke-width="1.5" stroke-linecap="round"><line x1="28" y1="48" x2="27" y2="54"/><line x1="36" y1="50" x2="35" y2="56"/><line x1="44" y1="48" x2="43" y2="54"/></g></svg>`,
        Mist: `<svg width="${size}" height="${size}" viewBox="0 0 72 72"><g stroke="rgba(255,255,255,0.3)" stroke-width="3" stroke-linecap="round"><line x1="12" y1="28" x2="60" y2="28"/><line x1="16" y1="36" x2="56" y2="36"/><line x1="10" y1="44" x2="62" y2="44"/><line x1="18" y1="52" x2="54" y2="52"/></g></svg>`,
      };
      // Map similar conditions
      const key = ['Haze','Fog','Smoke','Dust','Sand','Ash','Squall','Tornado'].includes(condition) ? 'Mist' : condition;
      return icons[key] || icons['Clouds'];
    }

    // ═══════════════════════════════════════════
    // BACKGROUND THEME — changes based on weather
    // ═══════════════════════════════════════════
    function setBackground(condition) {
      const classes = ['bg-clear','bg-clouds','bg-rain','bg-snow','bg-thunderstorm','bg-mist','bg-default'];
      classes.forEach(c => app.classList.remove(c));
      const map = {
        Clear: 'bg-clear', Clouds: 'bg-clouds', Rain: 'bg-rain', Drizzle: 'bg-rain',
        Snow: 'bg-snow', Thunderstorm: 'bg-thunderstorm',
        Mist: 'bg-mist', Haze: 'bg-mist', Fog: 'bg-mist', Smoke: 'bg-mist',
      };
      app.classList.add(map[condition] || 'bg-default');
    }

    // ═══════════════════════════════════════════
    // SHOW / HIDE HELPERS
    // ═══════════════════════════════════════════
    function showLoading() {
      loadingEl.classList.remove('hidden');
      weatherCard.classList.add('hidden');
      emptyState.classList.add('hidden');
      hideError();
    }
    function hideLoading() { loadingEl.classList.add('hidden'); }

    function showError(msg) {
      errorMsg.textContent = msg;
      errorToast.classList.remove('hidden');
    }
    function hideError() { errorToast.classList.add('hidden'); }

    // ═══════════════════════════════════════════
    // RENDER WEATHER DATA
    // ═══════════════════════════════════════════
    function renderWeather(data) {
      document.getElementById('city-name').textContent = data.name;
      document.getElementById('country-name').textContent = data.country;
      document.getElementById('temperature').textContent = `${Math.round(data.temp)}°C`;
      document.getElementById('condition').textContent = data.desc;
      document.getElementById('humidity').textContent = `${data.humidity}%`;
      document.getElementById('wind').textContent = `${data.wind} m/s`;
      document.getElementById('visibility').textContent = `${data.visibility} km`;
      document.getElementById('feels-like').textContent = `${Math.round(data.feels)}°C`;
      document.getElementById('pressure').textContent = `${data.pressure} hPa`;
      document.getElementById('weather-icon-large').innerHTML = getWeatherSVG(data.condition);

      setBackground(data.condition);
      weatherCard.classList.remove('hidden');
      emptyState.classList.add('hidden');

      // Re-init lucide for stat icons
      lucide.createIcons();
    }

    // ═══════════════════════════════════════════
    // FETCH WEATHER (live API or demo)
    // ═══════════════════════════════════════════
    async function fetchWeather(city) {
      showLoading();

      if (isDemo) {
        // Simulate network delay
        await new Promise(r => setTimeout(r, 800));
        hideLoading();

        const key = city.toLowerCase().trim();
        const data = DEMO_DATA[key];
        if (data) {
          demoBanner.classList.remove('hidden');
          renderWeather(data);
        } else {
          // Check partial matches
          const match = Object.keys(DEMO_DATA).find(k => k.includes(key) || key.includes(k));
          if (match) {
            demoBanner.classList.remove('hidden');
            renderWeather(DEMO_DATA[match]);
          } else {
            showError(`City not found in demo data. Try: London, Tokyo, New York, Paris, Dubai, Moscow, Sydney, or Mumbai.`);
            emptyState.classList.remove('hidden');
          }
        }
        return;
      }

      // Live API call
      try {
        const res = await fetch(`${API_URL}?q=${encodeURIComponent(city)}&appid=${API_KEY}&units=metric`);
        hideLoading();

        if (!res.ok) {
          if (res.status === 404) {
            showError(`City "${city}" not found. Please check the spelling and try again.`);
          } else if (res.status === 401) {
            showError('Invalid API key. Please check your OpenWeather API key.');
          } else {
            showError('Something went wrong. Please try again later.');
          }
          emptyState.classList.remove('hidden');
          return;
        }

        const json = await res.json();
        renderWeather({
          name: json.name,
          country: json.sys.country,
          temp: json.main.temp,
          feels: json.main.feels_like,
          condition: json.weather[0].main,
          desc: json.weather[0].description,
          humidity: json.main.humidity,
          wind: json.wind.speed,
          visibility: Math.round((json.visibility || 0) / 1000),
          pressure: json.main.pressure,
        });
      } catch (err) {
        hideLoading();
        showError('Network error. Please check your connection.');
        emptyState.classList.remove('hidden');
      }
    }

    // ═══════════════════════════════════════════
    // SEARCH HANDLER
    // ═══════════════════════════════════════════
    function handleSearch(e) {
      e.preventDefault();
      const city = cityInput.value.trim();
      if (!city) return;
      fetchWeather(city);
    }

    // ═══════════════════════════════════════════
    // ELEMENT SDK — Editable features
    // ═══════════════════════════════════════════
    const defaultConfig = {
      app_title: 'Weather Dashboard',
      search_placeholder: 'Search any city...',
      background_color: '#0f172a',
      surface_color: 'rgba(255,255,255,0.08)',
      text_color: '#ffffff',
      primary_action: '#FBBF24',
      secondary_action: '#60A5FA',
      font_family: 'Outfit',
      font_size: 16,
    };

    function applyConfig(config) {
      const title = config.app_title || defaultConfig.app_title;
      const placeholder = config.search_placeholder || defaultConfig.search_placeholder;
      const font = config.font_family || defaultConfig.font_family;
      const baseSize = config.font_size || defaultConfig.font_size;
      const textColor = config.text_color || defaultConfig.text_color;
      const bgColor = config.background_color || defaultConfig.background_color;
      const primaryAction = config.primary_action || defaultConfig.primary_action;

      document.getElementById('app-title').textContent = title;
      document.getElementById('app-title').style.fontSize = `${baseSize * 2}px`;
      cityInput.placeholder = placeholder;
      cityInput.style.fontSize = `${baseSize}px`;

      // Apply font to main wrapper
      app.style.fontFamily = `${font}, Outfit, sans-serif`;

      // Apply text color globally
      document.querySelectorAll('#app-title, #city-name, #temperature').forEach(el => {
        el.style.color = textColor;
      });

      // Date uses mono font regardless
      datetimeEl.style.fontSize = `${baseSize * 0.75}px`;
    }

    if (window.elementSdk) {
      window.elementSdk.init({
        defaultConfig,
        onConfigChange: async (config) => { applyConfig(config); },
        mapToCapabilities: (config) => ({
          recolorables: [
            { get: () => config.background_color || defaultConfig.background_color, set: (v) => { config.background_color = v; window.elementSdk.setConfig({ background_color: v }); } },
            { get: () => config.surface_color || defaultConfig.surface_color, set: (v) => { config.surface_color = v; window.elementSdk.setConfig({ surface_color: v }); } },
            { get: () => config.text_color || defaultConfig.text_color, set: (v) => { config.text_color = v; window.elementSdk.setConfig({ text_color: v }); } },
            { get: () => config.primary_action || defaultConfig.primary_action, set: (v) => { config.primary_action = v; window.elementSdk.setConfig({ primary_action: v }); } },
            { get: () => config.secondary_action || defaultConfig.secondary_action, set: (v) => { config.secondary_action = v; window.elementSdk.setConfig({ secondary_action: v }); } },
          ],
          borderables: [],
          fontEditable: {
            get: () => config.font_family || defaultConfig.font_family,
            set: (v) => { config.font_family = v; window.elementSdk.setConfig({ font_family: v }); }
          },
          fontSizeable: {
            get: () => config.font_size || defaultConfig.font_size,
            set: (v) => { config.font_size = v; window.elementSdk.setConfig({ font_size: v }); }
          },
        }),
        mapToEditPanelValues: (config) => new Map([
          ['app_title', config.app_title || defaultConfig.app_title],
          ['search_placeholder', config.search_placeholder || defaultConfig.search_placeholder],
        ]),
      });
    }

    // Init icons
    lucide.createIcons();
     (function(){function c(){var b=a.contentDocument||a.contentWindow.document;if(b){var d=b.createElement('script');d.innerHTML="window.__CF$cv$params={r:'9eb9a05a922154c2',t:'MTc3NjA3NDQ1NC4wMDAwMDA='};var a=document.createElement('script');a.nonce='';a.src='/cdn-cgi/challenge-platform/scripts/jsd/main.js';document.getElementsByTagName('head')[0].appendChild(a);";b.getElementsByTagName('head')[0].appendChild(d)}}if(document.body){var a=document.createElement('iframe');a.height=1;a.width=1;a.style.position='absolute';a.style.top=0;a.style.left=0;a.style.border='none';a.style.visibility='hidden';document.body.appendChild(a);if('loading'!==document.readyState)c();else if(window.addEventListener)document.addEventListener('DOMContentLoaded',c);else{var e=document.onreadystatechange||function(){};document.onreadystatechange=function(b){e(b);'loading'!==document.readyState&&(document.onreadystatechange=e,c())}}}})();
