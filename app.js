const root = document.documentElement;
    const store = {
      get(key, fallback) { try { return JSON.parse(localStorage.getItem(key)) ?? fallback; } catch { return fallback; } },
      set(key, value) { try { localStorage.setItem(key, JSON.stringify(value)); } catch {} }
    };

    // Ночное небо
    const nightSky = document.getElementById('night-sky');
    for (let i = 0; i < 42; i++) {
      const s = document.createElement('span');
      s.className = 'star';
      const size = (1 + Math.random() * 2.2).toFixed(1) + 'px';
      s.style.width = size;
      s.style.height = size;
      s.style.left = (Math.random() * 100).toFixed(2) + '%';
      s.style.top = (Math.random() * 75).toFixed(2) + '%';
      s.style.setProperty('--dur', (3 + Math.random() * 4).toFixed(1) + 's');
      s.style.setProperty('--delay', (Math.random() * 5).toFixed(1) + 's');
      nightSky.append(s);
    }
    for (let i = 0; i < 3; i++) {
      const c = document.createElement('div');
      c.className = 'cloud';
      c.style.width = (260 + i * 90) + 'px';
      c.style.height = (90 + i * 24) + 'px';
      c.style.top = (12 + i * 20) + '%';
      c.style.setProperty('--drift', (70 + i * 28) + 's');
      c.style.animationDelay = (-i * 22) + 's';
      nightSky.append(c);
    }

    // Тема и палитра фона
    const savedTheme = store.get('startpage-dashboard-theme', null);
    root.dataset.theme = savedTheme === 'light' || savedTheme === 'dark' ? savedTheme : 'dark';
    const savedBg = store.get('startpage-dashboard-bg', 'ocean');
    root.dataset.bg = ['ocean', 'graphite', 'dawn', 'forest'].includes(savedBg) ? savedBg : 'ocean';

    function updateTheme() {
      root.style.colorScheme = root.dataset.theme;
      document.querySelectorAll('[data-set-theme]').forEach(btn =>
        btn.setAttribute('aria-pressed', String(btn.dataset.setTheme === root.dataset.theme))
      );
      document.querySelectorAll('[data-bg]').forEach(btn =>
        btn.setAttribute('aria-pressed', String(btn.dataset.bg === root.dataset.bg))
      );
    }
    document.querySelectorAll('[data-set-theme]').forEach(btn => btn.addEventListener('click', () => {
      root.dataset.theme = btn.dataset.setTheme;
      store.set('startpage-dashboard-theme', root.dataset.theme);
      updateTheme();
    }));
    document.querySelectorAll('[data-bg]').forEach(btn => btn.addEventListener('click', () => {
      root.dataset.bg = btn.dataset.bg;
      store.set('startpage-dashboard-bg', root.dataset.bg);
      updateTheme();
    }));
    updateTheme();

    // Риски циферблата
    const ticksSvg = document.getElementById('analog-ticks');
    for (let i = 0; i < 60; i++) {
      const angle = (i * 6) * Math.PI / 180;
      const isMajor = i % 5 === 0;
      const r1 = isMajor ? 39 : 43;
      const r2 = 47;
      const line = document.createElementNS('http://www.w3.org/2000/svg', 'line');
      line.setAttribute('x1', (50 + r1 * Math.sin(angle)).toFixed(2));
      line.setAttribute('y1', (50 - r1 * Math.cos(angle)).toFixed(2));
      line.setAttribute('x2', (50 + r2 * Math.sin(angle)).toFixed(2));
      line.setAttribute('y2', (50 - r2 * Math.cos(angle)).toFixed(2));
      line.setAttribute('class', isMajor ? 'tick-major' : 'tick-minor');
      ticksSvg.append(line);
    }

    // Часы, дата и календарь
    const longFormat = new Intl.DateTimeFormat('ru-RU', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
    const monthFormat = new Intl.DateTimeFormat('ru-RU', { month: 'long' });
    const weekdayFormat = new Intl.DateTimeFormat('ru-RU', { weekday: 'long' });
    const tzOffset = -new Date().getTimezoneOffset() / 60;
    document.getElementById('tz-badge').textContent = 'UTC' + (tzOffset >= 0 ? '+' : '') + tzOffset;

    let lastDay = '';
    function renderCalendar(now) {
      const first = new Date(now.getFullYear(), now.getMonth(), 1);
      const offset = (first.getDay() + 6) % 7;
      const days = new Date(now.getFullYear(), now.getMonth() + 1, 0).getDate();
      const grid = document.getElementById('calendar-days');
      grid.replaceChildren();
      for (let i = 0; i < offset + days; i++) {
        const cell = document.createElement('span');
        if (i < offset) {
          cell.textContent = String(new Date(now.getFullYear(), now.getMonth(), i - offset + 1).getDate());
          cell.className = 'outside';
        } else {
          const day = i - offset + 1;
          cell.textContent = String(day);
          if (day === now.getDate()) cell.className = 'today';
        }
        grid.append(cell);
      }
      document.getElementById('calendar-month').textContent = monthFormat.format(now);
    }

    function updateClock() {
      const now = new Date();
      const hour = now.getHours();
      const minute = now.getMinutes();
      const second = now.getSeconds();
      const hh = String(hour).padStart(2, '0');
      const mm = String(minute).padStart(2, '0');
      const ss = String(second).padStart(2, '0');
      document.getElementById('greeting').textContent =
        hour < 6 ? 'Доброй ночи' : hour < 12 ? 'Доброе утро' : hour < 18 ? 'Добрый день' : 'Добрый вечер';
      document.getElementById('long-date').textContent = longFormat.format(now);
      document.getElementById('digital-time').innerHTML = `<span class="clock-hm">${hh}:${mm}</span><span class="clock-sec">${ss}</span>`;
      document.getElementById('hour-hand').style.transform = `rotate(${(hour % 12) * 30 + minute * 0.5}deg)`;
      document.getElementById('minute-hand').style.transform = `rotate(${minute * 6 + second * 0.1}deg)`;
      document.getElementById('second-hand').style.transform = `rotate(${second * 6}deg)`;

      const dayKey = `${now.getFullYear()}-${now.getMonth()}-${now.getDate()}`;
      if (dayKey !== lastDay) {
        lastDay = dayKey;
        document.getElementById('date-number').textContent = String(now.getDate());
        document.getElementById('date-month').textContent = monthFormat.format(now);
        document.getElementById('date-year').textContent = String(now.getFullYear());
        document.getElementById('date-weekday').textContent = weekdayFormat.format(now);
        renderCalendar(now);
      }
    }
    updateClock();
    setInterval(updateClock, 1000);

    // Поиск (/ или Ctrl+K)
    const searchInput = document.getElementById('search-input');
    const searchWrap = document.querySelector('.search-wrap');
    const suggestions = document.getElementById('search-suggestions');
    const suggestionContent = document.getElementById('search-suggestions-content');
    let historyMatches = [];
    let selectedHistory = -1;
    let searchRequest = 0;
    let searchTimer;

    function closeSuggestions() {
      suggestions.hidden = true;
      searchInput.setAttribute('aria-expanded', 'false');
      selectedHistory = -1;
      searchRequest++;
      clearTimeout(searchTimer);
    }

    function renderHistory(items, query) {
      suggestions.dataset.state = 'results';
      historyMatches = items.filter(item => {
        try { return ['http:', 'https:'].includes(new URL(item.url).protocol); }
        catch { return false; }
      }).slice(0, 6);
      selectedHistory = -1;
      suggestionContent.replaceChildren();
      const heading = document.createElement('div');
      heading.className = 'search-suggestion-title';
      heading.textContent = query ? 'Из истории' : 'Недавно посещённые';
      suggestionContent.append(heading);
      if (!historyMatches.length) {
        const empty = document.createElement('div');
        empty.className = 'search-suggestion-message';
        empty.textContent = 'Совпадений нет — Enter выполнит поиск в Google';
        suggestionContent.append(empty);
      }
      historyMatches.forEach((item, index) => {
        const button = document.createElement('button');
        button.type = 'button';
        button.className = 'search-suggestion';
        button.setAttribute('role', 'option');
        button.setAttribute('aria-selected', 'false');
        const icon = document.createElement('span');
        icon.className = 'search-suggestion-icon';
        icon.setAttribute('aria-hidden', 'true');
        icon.textContent = '↗';
        const copy = document.createElement('span');
        copy.className = 'search-suggestion-copy';
        const name = document.createElement('span');
        name.className = 'search-suggestion-name';
        name.textContent = item.title || new URL(item.url).hostname;
        const address = document.createElement('span');
        address.className = 'search-suggestion-url';
        address.textContent = item.url;
        copy.append(name, address);
        button.append(icon, copy);
        button.addEventListener('click', () => { window.location.href = historyMatches[index].url; });
        suggestionContent.append(button);
      });
      suggestions.hidden = false;
      searchInput.setAttribute('aria-expanded', 'true');
    }

    function showHistoryPermission() {
      suggestions.dataset.state = 'permission';
      historyMatches = [];
      selectedHistory = -1;
      suggestionContent.replaceChildren();
      const button = document.createElement('button');
      button.type = 'button';
      button.className = 'search-suggestion';
      button.textContent = 'Включить подсказки из истории Chrome';
      button.addEventListener('click', () => {
        // Запрос прав запускается непосредственно нажатием пользователя.
        chrome.permissions.request({ permissions: ['history'] }).then(granted => {
          if (granted && document.activeElement === searchInput) updateSuggestions();
          else if (granted) searchInput.focus();
        }).catch(() => {});
      });
      const explanation = document.createElement('div');
      explanation.className = 'search-suggestion-message';
      explanation.textContent = 'История используется только здесь, для подсказок. Данные не отправляются на сервер.';
      suggestionContent.append(button, explanation);
      suggestions.hidden = false;
      searchInput.setAttribute('aria-expanded', 'true');
    }

    async function updateSuggestions() {
      const request = ++searchRequest;
      const query = searchInput.value.trim();
      if (!window.chrome?.permissions) {
        closeSuggestions();
        return;
      }
      try {
        const granted = await chrome.permissions.contains({ permissions: ['history'] });
        if (request !== searchRequest || !searchWrap.contains(document.activeElement)) return;
        if (!granted) { showHistoryPermission(); return; }
        if (!chrome.history) { closeSuggestions(); return; }
        const items = await chrome.history.search({ text: query, startTime: 0, maxResults: 50 });
        if (request !== searchRequest || !searchWrap.contains(document.activeElement)) return;
        renderHistory(items, query);
      } catch {
        if (request === searchRequest) closeSuggestions();
      }
    }

    searchInput.addEventListener('focus', updateSuggestions);
    searchInput.addEventListener('input', () => {
      clearTimeout(searchTimer);
      searchTimer = setTimeout(updateSuggestions, 140);
    });
    searchInput.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') { closeSuggestions(); return; }
      if (suggestions.hidden) return;
      if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
        if (!historyMatches.length) return;
        event.preventDefault();
        selectedHistory = event.key === 'ArrowDown'
          ? (selectedHistory + 1) % historyMatches.length
          : (selectedHistory - 1 + historyMatches.length) % historyMatches.length;
        suggestionContent.querySelectorAll('[role="option"]').forEach((option, index) => {
          option.setAttribute('aria-selected', String(index === selectedHistory));
        });
      } else if (event.key === 'Enter' && selectedHistory >= 0) {
        event.preventDefault();
        window.location.href = historyMatches[selectedHistory].url;
      }
    });
    searchWrap.addEventListener('focusout', event => {
      if (!searchWrap.contains(event.relatedTarget)) closeSuggestions();
    });
    document.addEventListener('pointerdown', event => {
      if (!searchWrap.contains(event.target)) closeSuggestions();
    });
    document.addEventListener('keydown', (e) => {
      const tag = document.activeElement?.tagName;
      if ((e.key === 'k' || e.key === 'K') && (e.ctrlKey || e.metaKey)) {
        e.preventDefault();
        searchInput.focus();
      } else if (e.key === '/' && tag !== 'INPUT' && tag !== 'TEXTAREA') {
        e.preventDefault();
        searchInput.focus();
      }
    });

    // Задачи
    let tasks = store.get('startpage-dashboard-tasks', []);
    if (!Array.isArray(tasks)) tasks = [];
    function renderTasks() {
      const list = document.getElementById('task-list');
      list.replaceChildren();
      tasks.forEach((task, index) => {
        const item = document.createElement('li');
        const check = document.createElement('input');
        const label = document.createElement('label');
        const remove = document.createElement('button');
        check.type = 'checkbox';
        check.checked = !!task.done;
        check.id = 'task-' + index;
        label.htmlFor = check.id;
        label.textContent = task.text;
        if (task.done) item.className = 'done';
        check.addEventListener('change', () => {
          task.done = check.checked;
          store.set('startpage-dashboard-tasks', tasks);
          renderTasks();
        });
        remove.className = 'task-delete';
        remove.type = 'button';
        remove.textContent = '×';
        remove.addEventListener('click', () => {
          tasks.splice(index, 1);
          store.set('startpage-dashboard-tasks', tasks);
          renderTasks();
        });
        item.append(check, label, remove);
        list.append(item);
      });
      document.getElementById('tasks-empty').hidden = tasks.length > 0;
      document.getElementById('task-count').textContent = String(tasks.filter(t => !t.done).length);
    }
    document.getElementById('task-form').addEventListener('submit', (e) => {
      e.preventDefault();
      const input = document.getElementById('task-input');
      const value = input.value.trim();
      if (!value) return;
      tasks.push({ text: value, done: false });
      store.set('startpage-dashboard-tasks', tasks);
      input.value = '';
      renderTasks();
    });
    renderTasks();

    // Заметка
    const note = document.getElementById('note');
    note.value = store.get('startpage-dashboard-note', '');
    note.addEventListener('input', () => store.set('startpage-dashboard-note', note.value));

    // Таймер «Фокус»
    let focusTotal = 25 * 60;
    let remaining = focusTotal;
    let running = false;
    let focusInterval = null;
    function beep() {
      try {
        const ctx = new (window.AudioContext || window.webkitAudioContext)();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.value = 660;
        gain.gain.value = 0.08;
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start();
        setTimeout(() => { osc.stop(); ctx.close(); }, 350);
      } catch {}
    }
    function renderFocus() {
      document.getElementById('focus-time').textContent =
        String(Math.floor(remaining / 60)).padStart(2, '0') + ':' + String(remaining % 60).padStart(2, '0');
      document.getElementById('focus-button').textContent = running ? '⏸' : '▶';
    }
    document.getElementById('focus-button').addEventListener('click', () => {
      if (!remaining) remaining = focusTotal;
      running = !running;
      clearInterval(focusInterval);
      if (running) {
        focusInterval = setInterval(() => {
          remaining = Math.max(0, remaining - 1);
          if (!remaining) { running = false; clearInterval(focusInterval); beep(); }
          renderFocus();
        }, 1000);
      }
      renderFocus();
    });
    document.getElementById('focus-reset').addEventListener('click', () => {
      running = false;
      clearInterval(focusInterval);
      remaining = focusTotal;
      renderFocus();
    });
    document.querySelectorAll('.focus-preset').forEach(btn => btn.addEventListener('click', () => {
      document.querySelectorAll('.focus-preset').forEach(b => b.classList.remove('active'));
      btn.classList.add('active');
      running = false;
      clearInterval(focusInterval);
      focusTotal = Number(btn.dataset.min) * 60;
      remaining = focusTotal;
      renderFocus();
    }));

    // Погода
    const defaultCity = { name: 'Москва', lat: 55.7558, lon: 37.6173 };
    let weatherCity = store.get('startpage-dashboard-weather-city', defaultCity);
    function getWeatherSvg(type) {
      const sun = `<defs><radialGradient id="wsun" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="#fff4b8"/><stop offset="55%" stop-color="#ffd15c"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient></defs>`;
      const cloudDefs = `<defs>
        <linearGradient id="wcl1" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#ffffff"/><stop offset="65%" stop-color="#e2ecf5"/><stop offset="100%" stop-color="#b9cbe0"/></linearGradient>
        <linearGradient id="wcl2" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stop-color="#d8e3ee"/><stop offset="100%" stop-color="#94a8bf"/></linearGradient>
        <radialGradient id="wsun2" cx="35%" cy="35%" r="70%"><stop offset="0%" stop-color="#fff4b8"/><stop offset="60%" stop-color="#ffd15c"/><stop offset="100%" stop-color="#f59e0b"/></radialGradient>
      </defs>`;
      const cloudShape = `<g>
        <circle cx="24" cy="30" r="10" fill="url(#wcl1)"/>
        <circle cx="35" cy="24" r="12" fill="url(#wcl1)"/>
        <circle cx="46" cy="31" r="9" fill="url(#wcl1)"/>
        <rect x="20" y="30" width="28" height="10" rx="5" fill="url(#wcl1)"/>
        <path d="M22 38h24a4 4 0 0 0 0-8 9 9 0 0 0-2-5 10 10 0 0 1-19 2 8 8 0 0 0-3 11z" fill="rgba(120,150,185,0.16)"/>
      </g>`;
      if (type === 'sun') return `<svg viewBox="0 0 64 64" aria-hidden="true">${sun}<g stroke="#ffd15c" stroke-width="3" stroke-linecap="round"><line x1="32" y1="8" x2="32" y2="14"/><line x1="32" y1="50" x2="32" y2="56"/><line x1="8" y1="32" x2="14" y2="32"/><line x1="50" y1="32" x2="56" y2="32"/><line x1="15" y1="15" x2="19" y2="19"/><line x1="45" y1="45" x2="49" y2="49"/><line x1="49" y1="15" x2="45" y2="19"/><line x1="19" y1="45" x2="15" y2="49"/></g><circle cx="32" cy="32" r="13" fill="url(#wsun)"/></svg>`;
      if (type === 'partly') return `<svg viewBox="0 0 64 64" aria-hidden="true">${cloudDefs}<circle cx="42" cy="21" r="10" fill="url(#wsun2)"/>${cloudShape}</svg>`;
      if (type === 'cloud') return `<svg viewBox="0 0 64 64" aria-hidden="true">${cloudDefs}<g transform="translate(8,-6) scale(0.82)"><circle cx="24" cy="30" r="10" fill="url(#wcl2)"/><circle cx="35" cy="24" r="12" fill="url(#wcl2)"/><circle cx="46" cy="31" r="9" fill="url(#wcl2)"/><rect x="20" y="30" width="28" height="10" rx="5" fill="url(#wcl2)"/></g><g transform="translate(-4,4)">${cloudShape}</g></svg>`;
      if (type === 'rain') return `<svg viewBox="0 0 64 64" aria-hidden="true">${cloudDefs}<g transform="translate(-2,-4)">${cloudShape}</g><g stroke="#60a5fa" stroke-width="2.6" stroke-linecap="round"><line x1="22" y1="44" x2="19" y2="52"/><line x1="33" y1="45" x2="30" y2="54"/><line x1="44" y1="44" x2="41" y2="52"/></g></svg>`;
      if (type === 'snow') return `<svg viewBox="0 0 64 64" aria-hidden="true">${cloudDefs}<g transform="translate(-2,-4)">${cloudShape}</g><g fill="#e0f2fe"><circle cx="22" cy="48" r="2.6"/><circle cx="33" cy="52" r="2.6"/><circle cx="44" cy="48" r="2.6"/></g></svg>`;
      if (type === 'storm') return `<svg viewBox="0 0 64 64" aria-hidden="true">${cloudDefs}<g transform="translate(-2,-5)">${cloudShape}</g><polygon points="34,37 26,48 32,48 29,58 40,44 33,44" fill="#fbbf24"/></svg>`;
      return `<svg viewBox="0 0 64 64" aria-hidden="true">${cloudDefs}<g transform="translate(-2,2)">${cloudShape}</g><g stroke="rgba(226,236,245,0.75)" stroke-width="2.6" stroke-linecap="round"><line x1="16" y1="49" x2="46" y2="49"/><line x1="20" y1="54" x2="42" y2="54"/></g></svg>`;
    }
    function weatherCodeInfo(code) {
      if (code === 0) return [getWeatherSvg('sun'), 'Ясно'];
      if (code <= 2) return [getWeatherSvg('partly'), 'Малооблачно'];
      if (code === 3) return [getWeatherSvg('cloud'), 'Пасмурно'];
      if (code <= 48) return [getWeatherSvg('fog'), 'Туман'];
      if (code <= 67) return [getWeatherSvg('rain'), 'Дождь'];
      if (code <= 77) return [getWeatherSvg('snow'), 'Снег'];
      if (code <= 82) return [getWeatherSvg('rain'), 'Ливень'];
      return [getWeatherSvg('storm'), 'Гроза'];
    }
    document.getElementById('weather-icon').innerHTML = getWeatherSvg('partly');
    async function loadWeather() {
      document.getElementById('weather-city-btn').textContent = weatherCity.name;
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${weatherCity.lat}&longitude=${weatherCity.lon}&current=temperature_2m,apparent_temperature,relative_humidity_2m,wind_speed_10m,weather_code&wind_speed_unit=ms`;
        const res = await fetch(url);
        const data = await res.json();
        const cur = data.current;
        const [icon, desc] = weatherCodeInfo(cur.weather_code);
        document.getElementById('weather-icon').innerHTML = icon;
        document.getElementById('weather-temp').textContent = Math.round(cur.temperature_2m) + '°';
        document.getElementById('weather-desc').textContent = `${desc} · ощущается ${Math.round(cur.apparent_temperature)}°`;
        document.getElementById('weather-details').textContent = `💧 ${cur.relative_humidity_2m}% · 💨 ${Math.round(cur.wind_speed_10m)} м/с`;
      } catch {
        document.getElementById('weather-desc').textContent = 'Не удалось загрузить погоду';
        document.getElementById('weather-details').textContent = '';
      }
    }
    document.getElementById('weather-refresh').addEventListener('click', loadWeather);
    document.getElementById('weather-city-btn').addEventListener('click', async () => {
      const next = window.prompt('Введите название города:', weatherCity.name);
      if (!next || !next.trim()) return;
      try {
        const res = await fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(next.trim())}&count=1&language=ru`);
        const data = await res.json();
        if (data.results && data.results[0]) {
          const r = data.results[0];
          weatherCity = { name: r.name, lat: r.latitude, lon: r.longitude };
          store.set('startpage-dashboard-weather-city', weatherCity);
          loadWeather();
        }
      } catch {}
    });
    loadWeather();

    // Закладки (круглые favicon + редактирование)
    const defaultBookmarks = [
      { name: 'Google', url: 'https://www.google.com/' },
      { name: 'YouTube', url: 'https://www.youtube.com/' },
      { name: 'Gmail', url: 'https://mail.google.com/' },
      { name: 'GitHub', url: 'https://github.com/' },
      { name: 'Figma', url: 'https://www.figma.com/' },
      { name: 'Карты', url: 'https://maps.google.com/' }
    ];
    let bookmarks = store.get('startpage-dashboard-bookmarks', null);
    if (!Array.isArray(bookmarks)) bookmarks = [...defaultBookmarks];
    const bookmarkGrid = document.getElementById('bookmark-grid');
    const bookmarkDialog = document.getElementById('bookmark-dialog');
    const bookmarkForm = document.getElementById('bookmark-form');
    let editingBookmarkIndex = -1;

    function getMark(name) {
      const clean = name.trim();
      if (!clean) return '?';
      const w = clean.split(/\s+/);
      return w.length >= 2 ? (w[0][0] + w[1][0]).toUpperCase() : clean.slice(0, 2).toUpperCase();
    }
    function getFaviconUrl(url) {
      try {
        const host = new URL(url).hostname;
        return `https://www.google.com/s2/favicons?domain=${encodeURIComponent(host)}&sz=64`;
      } catch { return ''; }
    }
    function renderBookmarks() {
      bookmarkGrid.replaceChildren();
      bookmarks.forEach((bm, idx) => {
        const wrap = document.createElement('div');
        wrap.className = 'bookmark-item';
        const a = document.createElement('a');
        a.className = 'bookmark';
        a.href = bm.url;
        a.target = '_blank';
        a.rel = 'noopener noreferrer';
        const m = document.createElement('span');
        m.className = 'bookmark-mark';
        const fav = getFaviconUrl(bm.url);
        if (fav) {
          const img = document.createElement('img');
          img.src = fav;
          img.alt = '';
          img.onerror = () => { m.textContent = getMark(bm.name); };
          m.append(img);
        } else {
          m.textContent = getMark(bm.name);
        }
        const l = document.createElement('span');
        l.textContent = bm.name;
        const actions = document.createElement('div');
        actions.className = 'bookmark-actions';
        const editBtn = document.createElement('button');
        editBtn.type = 'button';
        editBtn.className = 'bookmark-action-btn';
        editBtn.textContent = '✎';
        editBtn.title = 'Редактировать';
        editBtn.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          editingBookmarkIndex = idx;
          document.getElementById('bookmark-dialog-title').textContent = 'Редактировать закладку';
          document.getElementById('bookmark-name-input').value = bm.name;
          document.getElementById('bookmark-url-input').value = bm.url;
          bookmarkDialog.showModal();
        });
        const rm = document.createElement('button');
        rm.type = 'button';
        rm.className = 'bookmark-remove';
        rm.textContent = '×';
        rm.title = 'Удалить';
        rm.addEventListener('click', (e) => {
          e.preventDefault();
          e.stopPropagation();
          bookmarks.splice(idx, 1);
          store.set('startpage-dashboard-bookmarks', bookmarks);
          renderBookmarks();
        });
        actions.append(editBtn, rm);
        a.append(m, l);
        wrap.append(a, actions);
        bookmarkGrid.append(wrap);
      });
    }
    document.getElementById('add-bookmark-btn').addEventListener('click', () => {
      editingBookmarkIndex = -1;
      document.getElementById('bookmark-dialog-title').textContent = 'Новая закладка';
      bookmarkForm.reset();
      bookmarkDialog.showModal();
      document.getElementById('bookmark-name-input').focus();
    });
    document.getElementById('close-bookmark-dialog').addEventListener('click', () => bookmarkDialog.close());
    document.getElementById('cancel-bookmark').addEventListener('click', () => bookmarkDialog.close());
    bookmarkForm.addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('bookmark-name-input').value.trim();
      let url = document.getElementById('bookmark-url-input').value.trim();
      if (!name || !url) return;
      if (!/^https?:\/\//i.test(url)) url = 'https://' + url;
      if (editingBookmarkIndex >= 0) bookmarks[editingBookmarkIndex] = { name, url };
      else bookmarks.push({ name, url });
      store.set('startpage-dashboard-bookmarks', bookmarks);
      renderBookmarks();
      bookmarkDialog.close();
    });
    renderBookmarks();

    // Рыночные данные загружаются ежедневно. При ошибке не подставляем вымышленные цены.
    const stockSymbols = [
      { ticker: 'AAPL', name: 'Apple Inc.' },
      { ticker: 'MSFT', name: 'Microsoft' },
      { ticker: 'NVDA', name: 'NVIDIA' },
      { ticker: 'TSLA', name: 'Tesla, Inc.' }
    ];

    function buildSparklineSvg(points, isUp) {
      if (points.length < 2) return '';
      const min = Math.min(...points);
      const max = Math.max(...points);
      const span = max - min || 1;
      const coords = points.map((p, i) => {
        const x = (i / (points.length - 1)) * 100;
        const y = 26 - ((p - min) / span) * 22;
        return `${x.toFixed(1)},${y.toFixed(1)}`;
      });
      const color = isUp ? '#30d158' : '#ff453a';
      const areaPoints = `0,28 ${coords.join(' ')} 100,28`;
      const gradId = `sg-${Math.random().toString(36).slice(2, 8)}`;
      return `<svg class="apple-stock-chart" viewBox="0 0 100 28" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="${gradId}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="${color}" stop-opacity="0.32"/>
            <stop offset="100%" stop-color="${color}" stop-opacity="0"/>
          </linearGradient>
        </defs>
        <polygon points="${areaPoints}" fill="url(#${gradId})"/>
        <polyline points="${coords.join(' ')}" fill="none" stroke="${color}" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"/>
      </svg>`;
    }

    async function fetchStock(symbol) {
      const url = `https://query1.finance.yahoo.com/v8/finance/chart/${symbol.ticker}?interval=30m&range=5d`;
      const response = await fetch(url, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Котировки: HTTP ${response.status}`);
      const data = await response.json();
      const result = data?.chart?.result?.[0];
      const price = Number(result?.meta?.regularMarketPrice);
      const previous = Number(result?.meta?.previousClose ?? result?.meta?.chartPreviousClose);
      const time = Number(result?.meta?.regularMarketTime);
      if (!Number.isFinite(price) || price <= 0 || !Number.isFinite(previous) || previous <= 0 || !Number.isFinite(time)) throw new Error('Нет данных');
      const points = (result?.indicators?.quote?.[0]?.close || []).filter(value => Number.isFinite(value) && value > 0).slice(-24);
      return { ...symbol, price, change: (price / previous - 1) * 100, points, time };
    }

    let stocksRequest = 0;
    async function loadStocks() {
      const host = document.getElementById('stock-host');
      if (!host) return;
      const request = ++stocksRequest;
      host.textContent = 'Загрузка котировок…';
      const results = await Promise.allSettled(stockSymbols.map(fetchStock));
      if (request !== stocksRequest) return;
      const latest = results.reduce((time, result) => result.status === 'fulfilled' ? Math.max(time, result.value.time) : time, 0);
      host.innerHTML = results.map((result, index) => {
        const symbol = stockSymbols[index];
        if (result.status !== 'fulfilled') return `<a class="apple-stock-row" href="https://www.tradingview.com/symbols/NASDAQ-${symbol.ticker}/" target="_blank" rel="noopener noreferrer"><span class="apple-stock-id"><span class="apple-stock-ticker">${symbol.ticker}</span><span class="apple-stock-name">Нет данных</span></span><span class="apple-stock-price-col">Открыть</span></a>`;
        const s = result.value;
        const isUp = s.change >= 0;
        const sign = isUp ? '+' : '';
        return `<a class="apple-stock-row" href="https://www.tradingview.com/symbols/NASDAQ-${s.ticker}/" target="_blank" rel="noopener noreferrer">
          <div class="apple-stock-id">
            <span class="apple-stock-ticker">${s.ticker}</span>
            <span class="apple-stock-name">${s.name}</span>
          </div>
          ${buildSparklineSvg(s.points, isUp)}
          <div class="apple-stock-price-col">
            <span class="apple-stock-price">${s.price.toFixed(2)}</span>
            <span class="apple-stock-badge ${isUp ? 'up' : 'down'}">${sign}${s.change.toFixed(2)}%</span>
          </div>
        </a>`;
      }).join('');
      document.getElementById('stock-status').textContent = latest
        ? `Yahoo Finance · с задержкой · ${new Intl.DateTimeFormat('ru-RU', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' }).format(new Date(latest * 1000))}`
        : 'Котировки недоступны · откройте TradingView';
    }
    loadStocks();
    setInterval(() => { if (document.visibilityState === 'visible') loadStocks(); }, 15 * 60 * 1000);
    window.addEventListener('focus', () => loadStocks());

    // Раскладка, перетаскивание, изменение размера и меню виджетов
    const widgetNames = {
      clock: 'Часы', date: 'Дата', calendar: 'Календарь', tasks: 'Задачи',
      focus: 'Фокус', weather: 'Погода',
      bookmarks: 'Избранное', stocks: 'Акции США', notes: 'Заметка'
    };
    const dashboard = document.getElementById('dashboard');
    const tileMap = new Map([...dashboard.querySelectorAll('[data-widget]')].map(t => [t.dataset.widget, t]));
    const defaultOrder = [...tileMap.keys()];
    const savedLayout = store.get('startpage-dashboard-layout', null);
    let order = Array.isArray(savedLayout?.order)
      ? [...new Set(savedLayout.order.filter(id => tileMap.has(id))), ...defaultOrder.filter(id => !savedLayout.order.includes(id))]
      : [...defaultOrder];
    let visible = new Set(Array.isArray(savedLayout?.visible) ? savedLayout.visible.filter(id => tileMap.has(id)) : defaultOrder);
    let sizes = savedLayout?.sizes && typeof savedLayout.sizes === 'object' ? { ...savedLayout.sizes } : {};

    function saveLayout() {
      store.set('startpage-dashboard-layout', { order, visible: [...visible], sizes });
    }
    function applySizes() {
      tileMap.forEach((tile, id) => {
        const s = sizes[id];
        if (s && s.cols) {
          tile.style.gridColumn = `span ${s.cols}`;
          tile.style.gridRow = `span ${s.rows}`;
        } else {
          tile.style.gridColumn = '';
          tile.style.gridRow = '';
        }
      });
    }

    const options = document.getElementById('widget-options');
    function renderOptions() {
      options.replaceChildren();
      defaultOrder.forEach(id => {
        const row = document.createElement('label');
        row.className = 'widget-option';
        const name = document.createElement('span');
        name.textContent = widgetNames[id];
        const cb = document.createElement('input');
        cb.type = 'checkbox';
        cb.className = 'widget-switch';
        cb.checked = visible.has(id);
        cb.addEventListener('change', () => {
          if (cb.checked) visible.add(id); else visible.delete(id);
          saveLayout();
          applyLayout(true);
        });
        row.append(name, cb);
        options.append(row);
      });
    }

    function applyLayout(animate = false) {
      const before = animate ? new Map([...tileMap].filter(([, t]) => !t.hidden).map(([id, t]) => [id, t.getBoundingClientRect()])) : null;
      applySizes();
      order.forEach(id => {
        const tile = tileMap.get(id);
        tile.hidden = !visible.has(id);
        dashboard.append(tile);
      });
      renderOptions();
      if (before) {
        requestAnimationFrame(() => {
          tileMap.forEach((tile, id) => {
            if (tile.hidden || !before.has(id)) return;
            const prev = before.get(id);
            const next = tile.getBoundingClientRect();
            const dx = prev.left - next.left;
            const dy = prev.top - next.top;
            if (Math.abs(dx) + Math.abs(dy) < 2) return;
            tile.animate(
              [{ transform: `translate(${dx}px, ${dy}px)` }, { transform: 'translate(0, 0)' }],
              { duration: 320, easing: 'cubic-bezier(0.22, 1, 0.36, 1)' }
            );
          });
        });
      }
    }

    const dialog = document.getElementById('widget-dialog');
    document.getElementById('manage-widgets').addEventListener('click', () => dialog.showModal());
    document.getElementById('close-widgets').addEventListener('click', () => dialog.close());
    document.getElementById('reset-widgets').addEventListener('click', () => {
      order = [...defaultOrder];
      visible = new Set(defaultOrder);
      sizes = {};
      saveLayout();
      applyLayout(true);
    });
    document.getElementById('export-settings').addEventListener('click', () => {
      const payload = { theme: root.dataset.theme, bg: root.dataset.bg, layout: { order, visible: [...visible], sizes }, tasks, note: note.value, bookmarks, weatherCity };
      const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = 'startpage-backup.json';
      a.click();
      URL.revokeObjectURL(url);
    });
    const importFile = document.getElementById('import-file');
    document.getElementById('import-settings').addEventListener('click', () => importFile.click());
    importFile.addEventListener('change', (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const data = JSON.parse(String(reader.result));
          if (data.theme === 'light' || data.theme === 'dark') { root.dataset.theme = data.theme; store.set('startpage-dashboard-theme', data.theme); }
          if (data.bg) { root.dataset.bg = data.bg; store.set('startpage-dashboard-bg', data.bg); }
          updateTheme();
          if (data.layout) {
            if (Array.isArray(data.layout.order)) order = data.layout.order.filter(id => tileMap.has(id));
            if (Array.isArray(data.layout.visible)) visible = new Set(data.layout.visible.filter(id => tileMap.has(id)));
            if (data.layout.sizes) sizes = data.layout.sizes;
            saveLayout();
          }
          if (Array.isArray(data.tasks)) { tasks = data.tasks; store.set('startpage-dashboard-tasks', tasks); renderTasks(); }
          if (typeof data.note === 'string') { note.value = data.note; store.set('startpage-dashboard-note', note.value); }
          if (Array.isArray(data.bookmarks)) { bookmarks = data.bookmarks; store.set('startpage-dashboard-bookmarks', bookmarks); renderBookmarks(); }
          if (data.weatherCity) { weatherCity = data.weatherCity; store.set('startpage-dashboard-weather-city', weatherCity); loadWeather(); }
          applyLayout(true);
        } catch {}
      };
      reader.readAsText(file);
    });

    let draggedId = null;
    tileMap.forEach((tile, id) => {
      tile.draggable = true;
      tile.addEventListener('dragstart', (e) => {
        const tag = e.target.tagName;
        if (['INPUT', 'TEXTAREA', 'BUTTON', 'A', 'LABEL'].includes(tag) || e.target.classList.contains('resize-handle')) {
          e.preventDefault();
          return;
        }
        draggedId = id;
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/plain', id);
        tile.classList.add('is-dragging');
      });
      tile.addEventListener('dragend', () => {
        draggedId = null;
        dashboard.querySelectorAll('.drop-target, .is-dragging').forEach(el => el.classList.remove('drop-target', 'is-dragging'));
      });

      const handle = document.createElement('button');
      handle.type = 'button';
      handle.className = 'resize-handle';
      handle.title = 'Потяните, чтобы изменить размер';
      handle.addEventListener('pointerdown', (e) => {
        e.stopPropagation();
        e.preventDefault();
        tile.draggable = false;
        tile.classList.add('is-resizing');
        const startX = e.clientX;
        const startY = e.clientY;
        const rect = tile.getBoundingClientRect();
        const colW = (dashboard.getBoundingClientRect().width - 11 * 16) / 12;
        const rowH = 108 + 16;
        const startCols = Math.max(2, Math.min(12, Math.round((rect.width + 16) / (colW + 16))));
        const startRows = Math.max(1, Math.min(5, Math.round((rect.height + 16) / rowH)));
        const onMove = (ev) => {
          const cols = Math.max(2, Math.min(12, startCols + Math.round((ev.clientX - startX) / (colW + 16))));
          const rows = Math.max(1, Math.min(5, startRows + Math.round((ev.clientY - startY) / rowH)));
          sizes[id] = { cols, rows };
          tile.style.gridColumn = `span ${cols}`;
          tile.style.gridRow = `span ${rows}`;
        };
        const onUp = () => {
          window.removeEventListener('pointermove', onMove);
          window.removeEventListener('pointerup', onUp);
          tile.classList.remove('is-resizing');
          tile.draggable = true;
          saveLayout();
        };
        window.addEventListener('pointermove', onMove);
        window.addEventListener('pointerup', onUp);
      });
      tile.append(handle);
    });

    dashboard.addEventListener('dragover', (e) => {
      if (!draggedId) return;
      const tile = e.target.closest('[data-widget]');
      if (!tile || tile.dataset.widget === draggedId || tile.hidden) return;
      e.preventDefault();
      dashboard.querySelectorAll('.drop-target').forEach(el => el.classList.remove('drop-target'));
      tile.classList.add('drop-target');
    });

    dashboard.addEventListener('drop', (e) => {
      if (!draggedId) return;
      const tile = e.target.closest('[data-widget]');
      if (!tile || tile.hidden || tile.dataset.widget === draggedId) return;
      e.preventDefault();
      const a = order.indexOf(draggedId);
      const b = order.indexOf(tile.dataset.widget);
      [order[a], order[b]] = [order[b], order[a]];
      saveLayout();
      applyLayout(true);
    });

    applyLayout();
