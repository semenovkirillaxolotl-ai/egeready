(() => {
  'use strict';

  const app = document.getElementById('app');
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const $ = (sel, root = app) => root.querySelector(sel);
  const $$ = (sel, root = app) => [...root.querySelectorAll(sel)];

  const store = {
    get(key, fallback) {
      try { const v = localStorage.getItem('egeready:' + key); return v ? JSON.parse(v) : fallback; } catch { return fallback; }
    },
    set(key, value) {
      try { localStorage.setItem('egeready:' + key, JSON.stringify(value)); } catch { /* хранилище недоступно */ }
    },
  };

  async function api(url, options) {
    let res;
    try { res = await fetch(url, options); } catch { throw new Error('Сервер недоступен. Запустите его командой python3 server.py'); }
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || 'Ошибка сервера');
    return data;
  }

  const EXAMS = { ege: 'ЕГЭ', oge: 'ОГЭ' };
  const SUBJECTS = {
    russian: 'Русский язык', math: 'Математика', social: 'Обществознание', informatics: 'Информатика',
    physics: 'Физика', english: 'Английский язык', history: 'История', biology: 'Биология',
    chemistry: 'Химия', literature: 'Литература', geography: 'География', other: 'Другой предмет',
  };
  const HOME_SUBJECTS = {
    ege: [['russian', '27 заданий', '#/ege/russian'], ['math', '12 заданий · часть 1', '#/math/theory'], ['social', '12 заданий', '#/soc/theory'], ['informatics', '12 заданий', '#/inf/theory'], ['physics', '12 заданий', '#/phys/theory'], ['english', 'задания 10–36', '#/eng/theory']],
    oge: [['russian', 'задания 2–12 и сочинение', '#/oge/rus/theory'], ['math', '19 заданий · часть 1', '#/oge/math/theory'], ['social', '10 заданий', '#/oge/soc/theory'], ['informatics', '10 заданий', '#/oge/inf/theory'], ['geography', '12 заданий', '#/oge/geo/theory'], ['english', 'задания 12–34', '#/oge/eng/theory']],
  };
  const plural = (n, one, few, many) => {
    const a = n % 10, b = n % 100;
    return a === 1 && b !== 11 ? one : a >= 2 && a <= 4 && (b < 12 || b > 14) ? few : many;
  };

  /* ---------- переключатель-сегмент ---------- */
  function segHtml(id, options, current) {
    const at = Math.max(0, options.findIndex(o => o[0] === current));
    return `<div class="seg" id="${id}" style="--n:${options.length};--at:${at}"><i class="pill"></i>${options
      .map(([v, label], i) => `<button type="button" data-v="${v}" class="${i === at ? 'on' : ''}">${label}</button>`).join('')}</div>`;
  }
  function segBind(id, onChange) {
    const seg = document.getElementById(id);
    seg.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn || btn.classList.contains('on')) return;
      const buttons = $$('button', seg);
      buttons.forEach(b => b.classList.toggle('on', b === btn));
      seg.style.setProperty('--at', buttons.indexOf(btn));
      onChange(btn.dataset.v);
    });
  }

  /* ---------- главная ---------- */
  function home() {
    const title = [['Готовься'], ['к'], ['экзамену'], ['спокойно.', 'acc']]
      .map(([w, cls], i) => `<span style="--i:${i}"${cls ? ` class="${cls}"` : ''}>${w}</span>`).join(' ');
    app.innerHTML = `
      <section class="hero">
        <p class="eyebrow">Подготовка к ЕГЭ и ОГЭ</p>
        <h1>${title}</h1>
        <p class="lead">Разбор каждого задания, тренажёры и варианты с автоматической проверкой. Ничего лишнего.</p>
        <div class="actions">
          <a class="btn primary" href="#/variants">Варианты ОГЭ/ЕГЭ <span class="arr">→</span></a>
          <a class="btn" href="#/tasks">Задания по номерам</a>
          <a class="btn" href="#/theory">Теория</a>
        </div>
      </section>
      <section>
        <div class="row-head"><h2>Предметы</h2>${segHtml('exam', [['ege', 'ЕГЭ'], ['oge', 'ОГЭ']], 'ege')}</div>
        <div class="grid stagger" id="subjects"></div>
        <p class="muted small" id="exam-note" style="margin-top:14px"></p>
      </section>
      <section class="steps">
        <div><i>01</i><h2>Разбери задания</h2><p>Что проверяется, как решать и что запомнить — по каждому номеру.</p></div>
        <div><i>02</i><h2>Потренируйся</h2><p>Короткие тренажёры доводят правила до автоматизма.</p></div>
        <div><i>03</i><h2>Реши вариант</h2><p>Таймер, бланк ответов и мгновенная проверка первой части.</p></div>
      </section>`;
    const draw = exam => {
      $('#subjects').innerHTML = HOME_SUBJECTS[exam].map(([key, meta, href], i) => href
        ? `<a class="subject" href="${href}" style="--i:${i}"><span class="name">${SUBJECTS[key]}</span><span class="meta"><span>${meta}</span><span>→</span></span></a>`
        : `<div class="subject soon" style="--i:${i}"><span class="name">${SUBJECTS[key]}</span><span class="meta"><span class="badge plain">скоро</span></span></div>`).join('');
      $('#exam-note').textContent = exam === 'oge'
        ? 'По ОГЭ доступны теория, задания по номерам и готовые варианты.'
        : 'В разделе «Варианты» можно собрать свой вариант из заданий любого типа.';
    };
    draw('ege');
    segBind('exam', draw);
  }

  /* ---------- раздел «Русский язык ЕГЭ» ---------- */
  function russian(subj = 'rus') {
    const isRus = subj === 'rus', T = { rus: RUS, math: MTH, oger: window.ORT, ogem: window.OMT, eng: window.ENT, oeng: window.OENT }[subj] || SUBJ[subj].data, S = SUBJ[subj], base = S.base, dkey = { rus: 'rus-done', math: 'math-done' }[subj] || subj + '-done';
    const H = isRus ? { name: 'Русский язык', lead: '26 заданий с кратким ответом и сочинение. Открой задание, чтобы увидеть, что в нём проверяют и как его решать.', stats: [['27', 'заданий'], ['3 ч 30 мин', 'на работу'], ['50', 'первичных баллов']] } : T.head;
    const all = T.groups.flatMap(g => g.tasks);
    const done = new Set(store.get(dkey, []));
    const taskHtml = t => `
      <div class="task${done.has(t.n) ? ' done' : ''}" data-n="${t.n}">
        <button class="task-head" type="button" aria-expanded="false">
          <span class="n">${String(t.n).padStart(2, '0')}</span><span class="t">${t.title}</span>
          <span class="pts">${t.pts} ${plural(t.pts, 'балл', 'балла', 'баллов')}</span><span class="chev"></span>
        </button>
        <div class="task-body"><div><div class="task-in">
          <p class="what">${t.what}</p>
          <ol>${t.how.map(s => `<li>${s}</li>`).join('')}</ol>
          ${t.tip ? `<p class="tip">${t.tip}</p>` : ''}
          ${t.crit ? `<div class="crit">${t.crit.map(([k, v]) => `<div><span>${k}</span><span>${v}</span></div>`).join('')}</div>` : ''}
          ${t.n <= S.count && S.bank()[0] && S.bank()[0].t[t.n] ? `<a class="link" href="#${base}/task/${t.n}" style="width:fit-content">Тренировать задание ${t.n} →</a>` : ''}
          <label class="check"><input type="checkbox"${done.has(t.n) ? ' checked' : ''}> Разобрано</label>
        </div></div></div>
      </div>`;
    app.innerHTML = `
      <section class="page-head">
        <a class="back" href="#/theory">← Все предметы</a>
        <p class="eyebrow">${S.exam} · теория</p>
        <h1>${H.name}</h1>
        <p class="lead">${H.lead}</p>
        ${subjPicker(subj, 'theory')}
        <div class="stats">${H.stats.map(([b, t]) => `<div><b>${b}</b><span>${t}</span></div>`).join('')}</div>
      </section>
      <section class="progress">
        <div class="sub"><span class="small muted">Прогресс по заданиям</span><span class="small" id="pcount"></span></div>
        <div class="bar"><i id="pbar"></i></div>
      </section>
      <section class="duo">
        <a class="tile" href="#${base}/tasks"><span><b>Задания по номерам</b><span>Отработка каждого типа отдельно</span></span><span class="arr">→</span></a>
        ${isRus ? `<a class="tile" href="#/trainer/stress"><span><b>Тренажёр ударений</b><span>Задание 4 · слова из орфоэпического словника</span></span><span class="arr">→</span></a>` : ''}
        <a class="tile" href="#/variants"><span><b>Варианты</b><span>Свой вариант из выбранных заданий</span></span><span class="arr">→</span></a>
      </section>
      ${T.groups.map(g => `<section class="group"><h2>${g.title}</h2><p>${g.note}</p>${g.tasks.map(taskHtml).join('')}</section>`).join('')}`;

    const paint = () => {
      $('#pcount').textContent = `${done.size} из ${all.length}`;
      requestAnimationFrame(() => { $('#pbar').style.width = (done.size / all.length * 100) + '%'; });
    };
    paint();
    app.onclick = e => {
      const head = e.target.closest('.task-head');
      if (head) {
        const open = head.parentElement.classList.toggle('open');
        head.setAttribute('aria-expanded', open);
      }
    };
    app.onchange = e => {
      const task = e.target.closest('.task');
      if (!task || e.target.type !== 'checkbox') return;
      const n = +task.dataset.n;
      e.target.checked ? done.add(n) : done.delete(n);
      task.classList.toggle('done', e.target.checked);
      store.set(dkey, [...done]);
      paint();
    };
  }

  /* ---------- тренажёр ударений ---------- */
  function stress() {
    const VOWELS = 'аеёиоуыэюя';
    const shuffle = list => { for (let i = list.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [list[i], list[j]] = [list[j], list[i]]; } return list; };
    let queue = shuffle([...STRESS]), pos = 0, right = 0, total = 0, streak = 0, timer = 0;
    app.innerHTML = `
      <section class="page-head">
        <a class="back" href="#/ege/russian">← Русский язык</a>
        <h1>Тренажёр ударений</h1>
        <p class="lead">Нажми на гласную, на которую падает ударение. Слова — из орфоэпического словника к заданию 4.</p>
      </section>
      <section class="trainer">
        <div class="word" id="word" aria-live="polite"></div>
        <div class="stats">
          <div><b id="s-right">0</b><span>верно</span></div>
          <div><b id="s-total">0</b><span>всего</span></div>
          <div><b id="s-streak">0</b><span>подряд</span></div>
        </div>
        <p class="muted small" id="hint">&nbsp;</p>
      </section>`;
    const word = $('#word');
    const show = () => {
      if (pos >= queue.length) { queue = shuffle([...STRESS]); pos = 0; }
      const spec = queue[pos];
      word.className = 'word';
      word.innerHTML = [...spec.toLowerCase()].map((ch, i) => VOWELS.includes(ch) ? `<button type="button" data-i="${i}">${ch}</button>` : `<span>${ch}</span>`).join('');
      void word.offsetWidth;
      word.classList.add('in');
      $('#hint').innerHTML = '&nbsp;';
    };
    word.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if (!btn || word.classList.contains('locked')) return;
      const spec = queue[pos];
      const answer = [...spec].findIndex(ch => ch !== ch.toLowerCase());
      const ok = +btn.dataset.i === answer;
      word.classList.add('locked');
      $(`button[data-i="${answer}"]`, word).classList.add('hit');
      total++;
      if (ok) { right++; streak++; } else { streak = 0; btn.classList.add('miss'); word.classList.remove('in'); void word.offsetWidth; word.classList.add('no'); $('#hint').textContent = 'Правильно: ' + spec; }
      $('#s-right').textContent = right; $('#s-total').textContent = total; $('#s-streak').textContent = streak;
      pos++;
      timer = setTimeout(show, ok ? 750 : 1700);
    });
    show();
    return () => clearTimeout(timer);
  }

  /* ---------- варианты: конструктор из заданий ---------- */
  const shuffled = list => { const a = [...list]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
  const contextOf = (subj, v, n) => (subj === 'rus'
    ? (n <= 3 ? textHtml(v.mini) : n >= 23 ? textHtml(v.big) : '')
    : ((v.ctx || []).find(c => n >= c.from && n <= c.to) || {}).html || '');
  const poolOf = (subj, n) => { // все разные задания данного номера
    const seen = new Set();
    return SUBJ[subj].bank().filter(v => {
      const key = JSON.stringify(v.t[n]) + (subj === 'rus' ? '' : contextOf(subj, v, n));
      return !seen.has(key) && seen.add(key);
    });
  };
  function variants() {
    let subj = SUBJ[store.get('bank-tab', 'rus')] ? store.get('bank-tab', 'rus') : 'rus';
    let mode = store.get('variants-mode', 'ready') === 'own' ? 'own' : 'ready';
    const LEADS = {
      ready: 'Готовые варианты по каждому предмету: открой вариант, реши задания и проверь ответы одним нажатием.',
      own: 'Собери свой вариант: укажи, сколько заданий каждого типа добавить — до 100. Задания подбираются случайно и идут в случайном порядке.',
    };
    app.innerHTML = `
      <section class="page-head">
        <h1>Варианты</h1>
        <div class="vtabs" id="vtabs">${[['ready', 'Готовые варианты'], ['own', 'Свой вариант']].map(([k, label]) => `<button type="button" data-mode="${k}">${label}</button>`).join('')}</div>
        <p class="lead" id="vlead"></p>
        <div id="bsel"></div>
      </section>
      <section id="builder"></section>`;
    const read = () => Object.fromEntries($$('.bline').map(line => {
      const input = $('input', line);
      return [line.dataset.n, Math.max(0, Math.min(+input.max, Math.floor(+input.value) || 0))];
    }));
    const sync = () => {
      const counts = read(), total = Object.values(counts).reduce((a, b) => a + b, 0);
      store.set('builder:' + subj, counts);
      $('#btotal').textContent = `Всего заданий: ${total}`;
      $('#bgo').disabled = !total;
    };
    const draw = () => {
      const S = SUBJ[subj], counts = store.get('builder:' + subj, {});
      $$('#vtabs button').forEach(b => b.classList.toggle('on', b.dataset.mode === mode));
      $('#vlead').textContent = LEADS[mode];
      $('#bsel').innerHTML = subjPicker(subj, 'bank');
      $('#builder').className = mode === 'own' ? 'narrow' : '';
      if (mode === 'ready') { $('#builder').innerHTML = builtinSection(subj); return; }
      $('#builder').innerHTML = `
        <div class="bquick"><span class="muted small">Каждого задания по:</span>${[0, 1, 3, 5, 10].map(k => `<button type="button" class="btn" data-all="${k}">${k}</button>`).join('')}<button type="button" class="btn" data-all="100">максимум</button></div>
        <div class="brows stagger">${range(S.from || 1, S.count).map((n, i) => {
          const max = Math.min(100, poolOf(subj, n).length);
          return `<div class="bline" data-n="${n}" style="--i:${Math.min(i, 14)}">
            <span class="n">${String(n).padStart(2, '0')}</span>
            <span class="t">${S.title(n)}<small>доступно ${max}</small></span>
            <span class="step"><button type="button" data-d="-1" aria-label="Меньше">−</button><input type="number" inputmode="numeric" min="0" max="${max}" value="${Math.min(max, counts[n] || 0)}" aria-label="Сколько заданий ${n} добавить"><button type="button" data-d="1" aria-label="Больше">+</button></span>
          </div>`;
        }).join('')}</div>
        <div class="bbar"><span id="btotal"></span><button type="button" class="btn primary" id="bgo">Составить вариант <span class="arr">→</span></button></div>`;
      sync();
    };
    draw();
    app.onclick = e => {
      const tab = e.target.closest('[data-mode]');
      if (tab) { mode = tab.dataset.mode; store.set('variants-mode', mode); return draw(); }
      const chosen = e.target.closest('[data-subj]');
      if (chosen) { subj = chosen.dataset.subj; store.set('bank-tab', subj); return draw(); }
      const all = e.target.closest('[data-all]');
      if (all) { $$('.bline input').forEach(i => { i.value = Math.min(+i.max, +all.dataset.all); }); return sync(); }
      const step = e.target.closest('[data-d]');
      if (step) { const i = $('input', step.parentElement); i.value = Math.max(0, Math.min(+i.max, (+i.value || 0) + +step.dataset.d)); return sync(); }
      if (e.target.closest('#bgo')) {
        const items = [];
        Object.entries(read()).forEach(([n, k]) => { shuffled(poolOf(subj, +n)).slice(0, k).forEach(v => items.push([v.id, +n])); });
        store.set('custom', { subj, items: shuffled(items) });
        location.hash = '#/custom';
      }
    };
    app.onchange = e => {
      if (!e.target.matches('.bline input')) return;
      e.target.value = Math.max(0, Math.min(+e.target.max, Math.floor(+e.target.value) || 0));
      sync();
    };
  }

  /* составленный вариант */
  function custom() {
    const data = store.get('custom', null), S = data && SUBJ[data.subj];
    const items = S ? data.items.map(([id, n]) => ({ v: S.bank().find(x => x.id === id), n })).filter(x => x.v && x.v.t[x.n]) : [];
    if (!items.length) { location.hash = '#/variants'; return; }
    const max = items.reduce((sum, x) => sum + maxOf(x.v, x.n), 0);
    let checked = false;
    app.innerHTML = `
      <section class="page-head narrow">
        <a class="back" href="#/variants">← Изменить состав варианта</a>
        <p class="eyebrow">${S.exam} · ${S.name}</p>
        <h1>Мой вариант</h1>
        <p class="lead">${items.length} ${plural(items.length, 'задание', 'задания', 'заданий')} в случайном порядке. Максимум — ${max} ${plural(max, 'балл', 'балла', 'баллов')}.</p>
      </section>
      <form class="narrow full" id="full" autocomplete="off">
        <div id="result"></div>
        ${items.map((x, i) => {
          const context = contextOf(data.subj, x.v, x.n);
          return `<div class="citem">
            <p class="eyebrow">Задание ${x.n} · ${S.title(x.n)}</p>
            ${context ? `<details class="btext"${context.length < 1500 ? ' open' : ''}><summary>Текст или условие к заданию</summary>${context}</details>` : ''}
            ${taskHtml(x.v, x.n, '', 'c' + i, i + 1)}
          </div>`;
        }).join('')}
        <button class="btn primary" id="fsubmit" style="width:fit-content;margin-top:18px">Завершить и проверить</button>
      </form>`;
    const form = $('#full');
    form.onkeydown = e => {
      if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
      e.preventDefault();
      const inputs = $$('input', form);
      inputs[inputs.indexOf(e.target) + 1]?.focus();
    };
    form.onsubmit = e => {
      e.preventDefault();
      if (checked) { // «Решить заново»
        checked = false;
        $$('input', form).forEach(i => { i.value = ''; i.readOnly = false; });
        $$('.btask', form).forEach(a => { a.classList.remove('ok', 'half', 'bad'); $('.bkey', a)?.remove(); });
        $('#result').innerHTML = '';
        $('#fsubmit').textContent = 'Завершить и проверить';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      checked = true;
      let total = 0;
      items.forEach((x, i) => {
        const input = form.elements['c' + i], got = checkTask(x.v, x.n, input.value);
        total += got;
        input.readOnly = true;
        markTask(input.closest('.btask'), x.v, x.n, got, data.subj);
      });
      showResult($('#result'), total, max);
      $('#fsubmit').textContent = 'Решить заново';
    };
  }

  /* ---------- проверка ответов ---------- */
  const norm = s => String(s ?? '').toLowerCase().replace(/ё/g, 'е').replace(/\s+/g, '').replace(/,/g, '.').replace(/[−–]/g, '-').replace(/[’`]/g, "'");
  function scoreOne(key, given, max, unordered, perPosition) {
    const digits = /^\d+$/.test(key) && /^\d+$/.test(given);
    if (max >= 2 && digits) { // задания на соответствие: один неверный символ — 1 балл
      let errors = 0;
      for (let i = 0; i < Math.max(key.length, given.length); i++) if (key[i] !== given[i]) errors++;
      if (perPosition) return Math.max(0, max - errors);
      if (max === 3) return errors === 0 ? 3 : errors === 1 ? 2 : errors <= 3 ? 1 : 0;
      return errors === 0 ? 2 : errors === 1 ? 1 : 0;
    }
    if (max >= 2) return key === given ? max : 0;
    if (digits && unordered) return [...key].sort().join('') === [...given].sort().join('') ? 1 : 0;
    return key === given ? 1 : 0;
  }
  function grade(v, values) {
    let total = 0, max = 0;
    const rows = v.answers.map((key, i) => {
      const keys = key.split('|').map(norm).filter(Boolean);
      if (!keys.length) return null;
      const m = v.two.includes(v.first + i) ? 2 : 1;
      const given = norm(values[i]);
      const pts = given ? Math.max(...keys.map(k => scoreOne(k, given, m, v.unordered))) : 0;
      total += pts; max += m;
      return { pts, max: m };
    });
    return { rows, total, max };
  }

  /* ---------- банк заданий (русский язык, ЕГЭ) ---------- */
  const SAME = 'Укажите варианты ответов, в которых во всех словах одного ряда пропущена одна и та же буква. Запишите номера ответов.';
  const COMMAS = 'Расставьте знаки препинания: укажите все цифры, на месте которых в предложении должны стоять запятые.';
  const TASK_Q = {
    2: 'В тексте выделено пять слов. Укажите варианты ответов, в которых лексическое значение выделенного слова соответствует его значению в данном тексте. Запишите номера ответов.',
    3: 'Укажите варианты ответов, в которых даны верные характеристики фрагмента текста. Запишите номера ответов.',
    4: 'Укажите варианты ответов, в которых верно выделена буква, обозначающая ударный гласный звук. Запишите номера ответов.',
    5: 'В одном из приведённых ниже предложений НЕВЕРНО употреблено выделенное слово. Исправьте лексическую ошибку, подобрав к выделенному слову пароним. Запишите подобранное слово.',
    7: 'В одном из выделенных ниже слов допущена ошибка в образовании формы слова. Исправьте ошибку и запишите слово правильно.',
    8: 'Установите соответствие между грамматическими ошибками и предложениями, в которых они допущены: к каждой позиции первого столбца подберите соответствующую позицию из второго столбца. Запишите цифры в порядке букв АБВГД.',
    9: SAME, 10: SAME, 11: SAME, 12: SAME,
    16: 'Расставьте знаки препинания. Укажите предложения, в которых нужно поставить ОДНУ запятую. Запишите номера этих предложений.',
    17: COMMAS, 18: COMMAS, 19: COMMAS, 20: COMMAS,
    22: 'Установите соответствие между предложениями и названиями изобразительно-выразительных средств языка, которые в них использованы: к каждой позиции первого столбца подберите соответствующую позицию из второго столбца. Запишите цифры в порядке букв АБВГД.',
    23: 'Какие из высказываний соответствуют содержанию текста? Укажите номера ответов.',
    24: 'Какие из перечисленных утверждений являются верными? Укажите номера ответов.',
  };
  function taskPrompt(n, t) {
    if (t.q) return t.q;
    if (n === 6) return 'Отредактируйте предложение: исправьте лексическую ошибку, ' + (t.x ? 'исключив лишнее слово. Выпишите это слово.' : 'заменив неверно употреблённое слово. Запишите подобранное слово.');
    if (n === 13) return `Укажите варианты ответов, в которых НЕ с выделенным словом пишется ${t.k}. Запишите номера ответов.`;
    if (n === 14) return `Укажите варианты ответов, в которых оба выделенных слова пишутся ${t.k}. Запишите номера ответов.`;
    if (n === 15) return `Укажите все цифры, на месте которых пишется ${t.k}.`;
    if (n === 21) return `Найдите предложения, в которых ${t.k} ставится в соответствии с одним и тем же правилом пунктуации. Запишите номера этих предложений.`;
    return TASK_Q[n];
  }
  const ESSAY = 'Сформулируйте позицию автора (рассказчика) по указанной проблеме. Прокомментируйте, как в тексте раскрывается эта позиция: приведите два примера-иллюстрации из прочитанного текста, поясните их и укажите смысловую связь между ними. Сформулируйте и обоснуйте своё отношение к позиции автора. Объём сочинения — не менее 150 слов.';
  const taskTitle = n => RUS.groups.flatMap(g => g.tasks).find(t => t.n === n).title;
  const taskMax = n => (n === 8 || n === 22 ? 2 : 1);
  const maxOf = (v, n) => (v.math || v.plain ? (v.t[n].m || 1) : taskMax(n));
  const textHtml = s => s.split('\n').map(p => `<p>${p}</p>`).join('');
  const showKey = a => a.split('|').join(' или ');
  const range = (a, b) => Array.from({ length: b - a + 1 }, (_, i) => a + i);
  function taskHtml(v, n, value, name = 't' + n, label = n) {
    const t = v.t[n];
    const list = (items, mark) => `<ol>${items.map((s, i) => `<li><i>${mark(i)}</i><span>${s}</span></li>`).join('')}</ol>`;
    let body = '';
    if (t.l) body = `<div class="match">${list(t.l, i => (t.L || 'АБВГД')[i] + ')')}${list(t.o, i => i + 1 + ')')}</div>`;
    else body = (t.s ? `<p class="sent">${t.s}</p>` : '') + (t.o ? list(t.o, i => i + 1 + ')') : '');
    return `<article class="btask" data-n="${n}">
      <header><span class="bn">${label}</span><p>${taskPrompt(n, t)}</p></header>${body}
      <label class="bans"><span>Ответ</span><input name="${name}" value="${esc(value || '')}" autocapitalize="off" spellcheck="false" autocomplete="off"></label>
    </article>`;
  }
  function checkTask(v, n, given) {
    const g = norm(given);
    return g ? Math.max(...v.t[n].a.split('|').map(k => scoreOne(norm(k), g, maxOf(v, n), v.math || v.plain ? !!v.t[n].u : n !== 26, v.t[n].pp))) : 0;
  }
  const theoryOf = subj => ({ rus: RUS, math: MTH, oger: window.ORT, ogem: window.OMT, eng: window.ENT, oeng: window.OENT }[subj] || (SUBJ[subj] && SUBJ[subj].data));
  function explainHtml(subj, v, n) { // разбор: решение задания, верные варианты и способ решения из теории
    const t = v.t[n], parts = [];
    if (t.e) parts.push(`<p><b>Решение.</b> ${t.e}</p>`);
    const keys = String(t.a).split('|')[0];
    if (t.l && t.o && /^\d+$/.test(keys)) {
      parts.push(`<p><b>Соответствие:</b></p><ul>${t.l.map((left, i) => `<li>${(t.L || 'АБВГД')[i]}) ${left} — <b>${keys[i]})</b> ${t.o[keys[i] - 1] || ''}</li>`).join('')}</ul>`);
    } else if (t.o && /^\d+$/.test(keys) && [...keys].every(d => t.o[d - 1])) {
      parts.push(`<p><b>${keys.length > 1 ? 'Верные варианты' : 'Верный вариант'}:</b></p><ul>${[...keys].map(d => `<li><b>${d})</b> ${t.o[d - 1]}</li>`).join('')}</ul>`);
    }
    const T = subj && theoryOf(subj);
    const entry = T && T.groups.flatMap(g => g.tasks).filter(x => x.n <= n).sort((a, b) => b.n - a.n)[0];
    if (entry && entry.how) parts.push(`<p><b>Как решать</b> (${entry.title.toLowerCase()}):</p><ol>${entry.how.map(x => `<li>${x}</li>`).join('')}</ol>${entry.tip ? `<p class="tip">${entry.tip}</p>` : ''}`);
    return parts.length ? `<details class="bsol"><summary>Разбор</summary>${parts.join('')}</details>` : '';
  }
  function record(subj, n, pts, max) { // статистика: попытки, набранные и возможные баллы по номеру задания
    if (!subj) return;
    const stats = store.get('stats', {}), row = ((stats[subj] = stats[subj] || {})[n] = stats[subj][n] || [0, 0, 0]);
    row[0]++; row[1] += pts; row[2] += max;
    store.set('stats', stats);
  }
  function markTask(article, v, n, pts, subj) {
    const max = maxOf(v, n);
    article.classList.remove('ok', 'half', 'bad');
    article.classList.add(pts === max ? 'ok' : pts ? 'half' : 'bad');
    $('.bkey', article)?.remove();
    article.insertAdjacentHTML('beforeend', `<div class="bkey"><p>${pts === max ? 'Верно' : (pts ? `${pts} из ${max}. ` : '') + 'Верный ответ: <b>' + showKey(v.t[n].a) + '</b>'}</p>${explainHtml(subj, v, n)}</div>`);
    record(subj, n, pts, max);
  }
  function showResult(box, total, max) {
    const share = max ? total / max : 0;
    box.innerHTML = `<div class="result">
      <div class="ring"><svg viewBox="0 0 84 84"><circle cx="42" cy="42" r="36"/><circle class="val" cx="42" cy="42" r="36"/></svg><b class="num">0</b></div>
      <p><strong>${total} из ${max} первичных ${plural(max, 'балла', 'баллов', 'баллов')}</strong>${share === 1 ? 'Без единой ошибки. Отличная работа!' : share >= .8 ? 'Сильный результат. Разбери ошибки ниже.' : share >= .5 ? 'Хорошая основа. Посмотри, где потерялись баллы.' : 'Есть над чем поработать — начни с разбора заданий.'}</p>
    </div>`;
    requestAnimationFrame(() => requestAnimationFrame(() => { const val = $('.val', box); if (val) val.style.strokeDashoffset = 226.2 * (1 - share); }));
    const start = performance.now();
    const count = now => {
      const k = Math.min(1, (now - start) / 900), num = $('.num', box);
      if (!num) return;
      num.textContent = Math.round(total * (1 - Math.pow(1 - k, 3)));
      if (k < 1) requestAnimationFrame(count);
    };
    requestAnimationFrame(count);
    box.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }

  /* предметы банка заданий */
  const MATH_TITLES = {
    1: 'Планиметрия', 2: 'Векторы', 3: 'Стереометрия', 4: 'Классическая вероятность', 5: 'Теоремы о вероятностях',
    6: 'Простейшие уравнения', 7: 'Вычисления и преобразования', 8: 'Производная и её применение',
    9: 'Задачи с прикладным содержанием', 10: 'Текстовые задачи', 11: 'Функции и их свойства', 12: 'Наибольшее и наименьшее значение функции',
  };
  const SUBJ = {
    rus: { exam: 'ЕГЭ', theory: '/ege/russian', name: 'Русский язык', bank: () => BANK, own: () => BANK.filter(v => !v.gen), count: 26, base: '', sk: '', title: taskTitle, total: 28, seconds: 210 * 60, time: '3 ч 30 мин',
      note: '26 заданий и сочинение', lead: '26 заданий с кратким ответом и сочинение. На работу — 3 часа 30 минут.' },
    math: { exam: 'ЕГЭ', theory: '/math/theory', name: 'Математика (профиль)', bank: () => window.MBANK || [], count: 12, base: '/math', sk: 'm', title: n => MATH_TITLES[n], total: 12, seconds: 90 * 60, time: '1 ч 30 мин',
      note: 'часть 1 · 12 заданий', lead: '12 заданий с кратким ответом — первая часть профильного экзамена. На работу — 1 час 30 минут. Десятичные дроби записывай через запятую.' },
    oger: { exam: 'ОГЭ', theory: '/oge/rus/theory', name: 'Русский язык', bank: () => window.OBANK || [], from: 2, count: 12, base: '/oge/rus', sk: 'or', title: n => OGE_RUS_TITLES[n], total: 11, seconds: 120 * 60, time: '2 ч',
      note: 'задания 2–12 и сочинение', lead: 'Задания 2–12 с кратким ответом и сочинение по тексту. На работу — 2 часа.', foot: 'Изложение (задание 1) в вариант не входит. Сочинение автоматически не проверяется.' },
    eng: { exam: 'ЕГЭ', theory: '/eng/theory', name: 'Английский язык', bank: () => window.EBANK || [], from: 10, count: 36, base: '/eng', sk: 'e', title: n => span(ENG_TITLES, n), total: 30, seconds: 100 * 60, time: '1 ч 40 мин',
      note: 'задания 10–36', lead: 'Чтение, грамматика и лексика: задания 10–36 с кратким ответом. На работу — 1 час 40 минут.', foot: 'Аудирование, письмо и устная часть в вариант не входят.' },
    oeng: { exam: 'ОГЭ', theory: '/oge/eng/theory', name: 'Английский язык', bank: () => window.OEBANK || [], from: 12, count: 34, base: '/oge/eng', sk: 'oe', title: n => span(OGE_ENG_TITLES, n), total: 28, seconds: 75 * 60, time: '1 ч 15 мин',
      note: 'задания 12–34', lead: 'Чтение, грамматика и словообразование: задания 12–34 с кратким ответом. На работу — 1 час 15 минут.', foot: 'Аудирование, письмо и устная часть в вариант не входят.' },
    ogem: { exam: 'ОГЭ', theory: '/oge/math/theory', name: 'Математика', bank: () => window.OMBANK || [], count: 19, base: '/oge/math', sk: 'om', title: n => OGE_MATH_TITLES[n], total: 19, seconds: 150 * 60, time: '2 ч 30 мин',
      note: 'часть 1 · 19 заданий', lead: '19 заданий с кратким ответом — первая часть экзамена. На работу — 2 часа 30 минут. Десятичные дроби записывай через запятую.' },
  };
  const span = (map, n) => map[Object.keys(map).map(Number).filter(k => k <= n).pop()];
  const ENG_TITLES = { 10: 'Заголовки к текстам', 11: 'Текст с пропусками', 12: 'Вопросы по тексту', 19: 'Грамматические формы', 25: 'Словообразование', 30: 'Выбор слова' };
  const OGE_ENG_TITLES = { 12: 'Заголовки к текстам', 13: 'True, False, Not stated', 20: 'Грамматические формы', 29: 'Словообразование' };
  const OGE_RUS_TITLES = { 2: 'Грамматическая основа', 3: 'Словосочетание', 4: 'Запятые в предложении', 5: 'Пунктуационный анализ', 6: 'Правописание НЕ', 7: 'Н и НН', 8: 'Грамматические нормы', 9: 'Содержание текста', 10: 'Средства выразительности', 11: 'Лексический анализ', 12: 'Связь предложений' };
  const OGE_MATH_TITLES = { 1: 'Практическая задача', 2: 'Практическая задача', 3: 'Практическая задача', 4: 'Практическая задача', 5: 'Практическая задача', 6: 'Числа и вычисления', 7: 'Числовые промежутки', 8: 'Степени и корни', 9: 'Уравнения', 10: 'Вероятность', 11: 'Функции', 12: 'Расчёты по формулам', 13: 'Неравенства', 14: 'Прогрессии', 15: 'Треугольники', 16: 'Окружность', 17: 'Четырёхугольники', 18: 'Фигуры на клетчатой бумаге', 19: 'Анализ утверждений' };
  for (const x of window.EXTRA || []) {
    SUBJ[x.key] = { exam: x.exam, theory: x.base + '/theory', name: x.name, bank: () => x.bank, count: x.count, base: x.base, sk: x.sk,
      title: n => x.topics[n - 1].title, total: x.count, seconds: x.minutes * 60, time: x.time, note: x.note, lead: x.lead, foot: x.foot, data: x.data };
  }
  const subjPicker = (cur, kind) => {
    const exam = SUBJ[cur].exam, all = Object.entries(SUBJ);
    const word = x => x.name.split(' ')[0];
    const target = e => (all.find(([, x]) => x.exam === e && word(x) === word(SUBJ[cur])) || all.find(([, x]) => x.exam === e))[0];
    const tag = (key, cls, label) => (kind === 'bank'
      ? `<button type="button" class="${cls}" data-subj="${key}">${label}</button>`
      : `<a class="${cls}" href="#${kind === 'theory' ? SUBJ[key].theory : kind === 'stats' ? '/stats/' + key : SUBJ[key].base + '/tasks'}">${label}</a>`);
    return `<div class="picker"><div class="seg" style="--n:2;--at:${exam === 'ЕГЭ' ? 0 : 1}"><i class="pill"></i>${['ЕГЭ', 'ОГЭ'].map(e => tag(target(e), e === exam ? 'on' : '', e)).join('')}</div>
      <div class="actions">${all.filter(([, x]) => x.exam === exam).map(([key, x]) => tag(key, 'btn' + (key === cur ? ' primary' : ''), x.name)).join('')}</div></div>`;
  };
  const subjTabs = current => `<div class="actions">${Object.entries(SUBJ).map(([key, s]) => `<a class="btn${key === current ? ' primary' : ''}" href="#${s.base}/tasks">${s.exam} · ${s.name}</a>`).join('')}</div>`;
  function builtinSection(subj) {
    const S = SUBJ[subj], results = store.get('results', {});
    return `<section style="margin-bottom:52px">
      <div class="row-head"><h2>Готовые варианты · ${S.exam}, ${S.name.toLowerCase()}</h2><span class="muted small">${S.note}</span></div>
      <div class="grid stagger">${S.bank().map((v, i) => {
        const r = results['full:' + S.sk + v.id];
        return `<a class="vcard" href="#${S.base}/full/${v.id}" style="--i:${Math.min(i, 14)}">
          <span class="tags"><span class="badge">${S.exam}</span><span class="badge plain">${S.name}</span></span>
          <span class="name">Вариант ${v.id}</span>
          <span class="meta"><span>${S.time}</span>${r && r.best > 0 ? `<span class="best">${r.best} / ${r.max}</span>` : '<span>→</span>'}</span></a>`;
      }).join('')}</div>
    </section>`;
  }

  /* выбор задания по номеру */
  function tasks(subj = 'rus') {
    const S = SUBJ[subj], bank = (S.own || S.bank)(), solved = store.get('bank-solved', {});
    app.innerHTML = `
      <section class="page-head">
        <p class="eyebrow">${S.exam} · ${S.name}</p>
        <h1>Задания по номерам</h1>
        <p class="lead">Выбери номер и отработай его отдельно: по ${bank.length} заданий каждого типа с мгновенной проверкой.</p>
        ${subjPicker(subj, 'tasks')}
      </section>
      <section class="grid stagger">${range(S.from || 1, S.count).map(n => {
        const done = bank.filter(v => solved[S.sk + n + ':' + v.id]).length;
        return `<a class="subject" href="#${S.base}/task/${n}" style="--i:${Math.min(n - 1, 14)}">
          <span class="name"><span class="muted">${String(n).padStart(2, '0')}</span> ${S.title(n)}</span>
          <span class="meta"><span${done ? ' class="best"' : ''}>${done} из ${bank.length}</span><span>→</span></span></a>`;
      }).join('')}</section>
      <p id="resetSubj" style="margin-top:22px"><button class="link danger" type="button">Сбросить прогресс по предмету</button></p>`;
    const mine = new RegExp('^' + S.sk + '\\d+:\\d+$'); // ключи решённых заданий этого предмета
    $('#resetSubj').hidden = !Object.keys(solved).some(k => mine.test(k));
    $('#resetSubj button').onclick = () => {
      if (!confirm(`Сбросить весь прогресс по заданиям: ${S.exam}, ${S.name.toLowerCase()}?`)) return;
      Object.keys(solved).filter(k => mine.test(k)).forEach(k => delete solved[k]);
      store.set('bank-solved', solved);
      tasks(subj);
    };
  }
  function task(num, subj = 'rus') {
    const S = SUBJ[subj], bank = (S.own || S.bank)(), n = +num;
    if (!(n >= (S.from || 1) && n <= S.count)) throw new Error('Такого задания нет.');
    const solved = store.get('bank-solved', {});
    const textOf = v => (subj !== 'rus' ? '' : n <= 3 ? v.mini : n >= 23 ? v.big : '');
    const ctxOf = v => (v.ctx || []).find(c => n >= c.from && n <= c.to);
    const seenTasks = new Set();
    const items = bank.filter(v => { const key = JSON.stringify(v.t[n]) + (ctxOf(v) ? ctxOf(v).html : ''); return !seenTasks.has(key) && seenTasks.add(key); });
    const pts = bank.length ? maxOf(bank[0], n) : 1;
    app.innerHTML = `
      <section class="page-head narrow">
        <a class="back" href="#${S.base}/tasks">← Все задания</a>
        <p class="eyebrow">${S.exam} · ${S.name} · задание ${n} · ${pts} ${plural(pts, 'балл', 'балла', 'баллов')}</p>
        <h1>${S.title(n)}</h1>
        <div class="actions">
          ${S.theory ? `<a class="btn" href="#${S.theory}">Теория</a>` : ''}
          ${n > (S.from || 1) ? `<a class="btn" href="#${S.base}/task/${n - 1}">← Задание ${n - 1}</a>` : ''}
          ${n < S.count ? `<a class="btn" href="#${S.base}/task/${n + 1}">Задание ${n + 1} <span class="arr">→</span></a>` : ''}
        </div>
      </section>
      <section class="narrow bank">${items.map(v => `
        <div class="bitem" data-id="${v.id}">
          <p class="eyebrow">Вариант ${v.id}<span class="bdone"${solved[S.sk + n + ':' + v.id] ? '' : ' hidden'}> · <span class="best">решено</span></span></p>
          ${textOf(v) ? `<details class="btext"${n <= 3 ? ' open' : ''}><summary>Текст к заданию</summary>${textHtml(textOf(v))}</details>` : ''}
          ${ctxOf(v) ? `<details class="btext"${subj === 'oger' ? '' : ' open'}><summary>Условие к заданию</summary>${ctxOf(v).html}</details>` : ''}
          ${taskHtml(v, n, '')}
          <div class="brow"><button class="btn primary" type="button" data-check>Проверить</button><button class="btn" type="button" data-reset${solved[S.sk + n + ':' + v.id] ? '' : ' hidden'}>Сбросить</button></div>
        </div>`).join('')}
        <div class="brow" id="resetTask"${items.some(v => solved[S.sk + n + ':' + v.id]) ? '' : ' hidden'}><button class="link danger" type="button" data-reset-all>Сбросить прогресс по этому заданию</button></div>
      </section>`;
    const anySolved = () => { $('#resetTask').hidden = !items.some(v => solved[S.sk + n + ':' + v.id]); };
    const check = item => {
      const v = bank.find(x => x.id === +item.dataset.id), input = $('input', item);
      if (!input.value.trim()) return input.focus();
      const got = checkTask(v, n, input.value);
      markTask($('.btask', item), v, n, got, subj);
      $('[data-reset]', item).hidden = false;
      if (got === maxOf(v, n)) { solved[S.sk + n + ':' + v.id] = 1; store.set('bank-solved', solved); $('.bdone', item).hidden = false; anySolved(); }
    };
    const reset = item => { // вернуть задание в исходное состояние
      delete solved[S.sk + n + ':' + item.dataset.id];
      store.set('bank-solved', solved);
      $('input', item).value = '';
      $('.btask', item).classList.remove('ok', 'half', 'bad');
      $('.bkey', item)?.remove();
      $('.bdone', item).hidden = true;
      $('[data-reset]', item).hidden = true;
      anySolved();
    };
    app.onclick = e => {
      if (e.target.closest('[data-check]')) return check(e.target.closest('.bitem'));
      if (e.target.closest('[data-reset]')) return reset(e.target.closest('.bitem'));
      if (e.target.closest('[data-reset-all]') && confirm('Сбросить прогресс по всем вариантам этого задания?')) { $$('.bitem').forEach(reset); window.scrollTo({ top: 0, behavior: 'smooth' }); }
    };
    app.onkeydown = e => { if (e.key === 'Enter' && e.target.tagName === 'INPUT') { e.preventDefault(); check(e.target.closest('.bitem')); } };
  }

  /* полный вариант из заданий банка */
  function full(id, subj = 'rus') {
    const S = SUBJ[subj], isRus = subj === 'rus';
    const v = S.bank().find(x => x.id === +id);
    if (!v) throw new Error('Такого варианта нет.');
    const rkey = 'full:' + S.sk + v.id, dkey = 'draft:' + rkey, draft = store.get(dkey, {});
    let left = S.seconds, tick = 0, checked = false;
    const clock = s => `${Math.floor(s / 3600)}:${String(Math.floor(s % 3600 / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`;
    const list = (a, b) => range(a, b).map(n => taskHtml(v, n, draft['t' + n])).join('');
    app.innerHTML = `
      <section class="page-head narrow">
        <a class="back" href="#/variants">← Все варианты</a>
        <p class="eyebrow">${S.exam} · ${S.name}</p>
        <h1>Вариант ${v.id}</h1>
        <p class="lead">${S.lead}</p>
      </section>
      <form class="narrow full" id="full" autocomplete="off">
        <div class="timer float" id="timer"><b id="clock">${clock(left)}</b><button class="btn" type="button" id="tbtn">Старт</button></div>
        <div id="result"></div>
        ${isRus ? `
        <div class="btext"><p class="eyebrow">Прочитайте текст и выполните задания 1–3.</p>${textHtml(v.mini)}</div>
        ${list(1, 22)}
        <div class="btext"><p class="eyebrow">Прочитайте текст и выполните задания 23–27.</p>${textHtml(v.big)}</div>
        ${list(23, 26)}
        <article class="btask" data-n="27">
          <header><span class="bn">27</span><p>Напишите сочинение-рассуждение по проблеме исходного текста «${v.t[27].q}» ${ESSAY}</p></header>
          <textarea name="t27" placeholder="Текст сочинения">${esc(draft.t27 || '')}</textarea>
          <p class="bkey" id="words"></p>
        </article>` : range(S.from || 1, S.count).map(n => (v.ctx || []).filter(c => c.from === n).map(c => `<div class="btext">${c.html}</div>`).join('') + taskHtml(v, n, draft['t' + n])).join('')
          + (v.essay ? `<article class="btask" data-n="essay"><header><span class="bn">${S.count + 1}</span><p>${v.essay}</p></header><textarea name="tEssay" placeholder="Текст сочинения">${esc(draft.tEssay || '')}</textarea><p class="bkey" id="words"></p></article>` : '')}
        <button class="btn primary" id="fsubmit" style="width:fit-content">Завершить и проверить</button>
        <p class="muted small">${isRus ? 'Сочинение автоматически не проверяется — оцени его по критериям в разделе «Теория».' : (S.foot || 'Вторая часть экзамена (задания с развёрнутым ответом) в вариант не входит.')}</p>
      </form>`;
    const form = $('#full'), essay = $('textarea', form);
    const words = () => {
      if (!essay) return;
      const n = essay.value.trim().split(/\s+/).filter(Boolean).length;
      $('#words').textContent = `${n} ${plural(n, 'слово', 'слова', 'слов')} из ${v.words || 150}`;
    };
    words();
    const stop = () => { clearInterval(tick); tick = 0; $('#tbtn').textContent = 'Продолжить'; };
    $('#tbtn').onclick = () => {
      if (tick) return stop();
      if (left <= 0) left = S.seconds;
      $('#tbtn').textContent = 'Пауза';
      tick = setInterval(() => {
        left--;
        $('#clock').textContent = left > 0 ? clock(left) : 'Время вышло';
        $('#timer').classList.toggle('low', left <= 300);
        if (left <= 0) { stop(); $('#tbtn').textContent = 'Заново'; }
      }, 1000);
    };
    form.oninput = () => {
      words();
      if (!checked) store.set(dkey, Object.fromEntries([...new FormData(form)]));
    };
    form.onkeydown = e => {
      if (e.key !== 'Enter' || e.target.tagName !== 'INPUT') return;
      e.preventDefault();
      const inputs = $$('input', form);
      inputs[inputs.indexOf(e.target) + 1]?.focus();
    };
    form.onsubmit = e => {
      e.preventDefault();
      const inputs = $$('input', form);
      if (checked) {
        checked = false;
        inputs.forEach(i => { i.value = ''; i.readOnly = false; });
        $$('.btask', form).forEach(a => { a.classList.remove('ok', 'half', 'bad'); if (!$('textarea', a)) $('.bkey', a)?.remove(); });
        if (essay) essay.value = '';
        words();
        store.set(dkey, {});
        const saved = store.get('results', {}); // сброс убирает и результат с карточки варианта
        delete saved[rkey];
        store.set('results', saved);
        $('#result').innerHTML = '';
        $('#fsubmit').textContent = 'Завершить и проверить';
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      checked = true;
      if (tick) stop();
      let total = 0;
      range(S.from || 1, S.count).forEach(n => {
        const input = form.elements['t' + n], got = checkTask(v, n, input.value);
        total += got;
        input.readOnly = true;
        markTask(input.closest('.btask'), v, n, got, subj);
      });
      const results = store.get('results', {});
      results[rkey] = { best: Math.max(total, results[rkey]?.best || 0), max: S.total, date: Date.now() };
      store.set('results', results);
      showResult($('#result'), total, S.total);
      $('#fsubmit').textContent = 'Решить заново';
    };
    return () => clearInterval(tick);
  }

  /* статистика по заданиям */
  function statsPage(key) {
    const subj = SUBJ[key] ? key : (SUBJ[store.get('stats-subj', 'rus')] ? store.get('stats-subj', 'rus') : 'rus');
    store.set('stats-subj', subj);
    const S = SUBJ[subj], all = store.get('stats', {}), mine = all[subj] || {};
    const rows = range(S.from || 1, S.count).map(n => {
      const [tries, got, max] = mine[n] || [0, 0, 0];
      return { n, tries, got, max, share: max ? got / max : null };
    });
    const tried = rows.filter(r => r.tries), tries = tried.reduce((a, r) => a + r.tries, 0);
    const got = tried.reduce((a, r) => a + r.got, 0), max = tried.reduce((a, r) => a + r.max, 0);
    const weak = tried.filter(r => r.share < .7).sort((a, b) => a.share - b.share || b.tries - a.tries).slice(0, 3);
    const pct = x => Math.round(x * 100) + '%';
    const tone = x => (x >= .8 ? 'good' : x >= .5 ? 'mid' : 'low');
    const others = Object.keys(all).filter(k => k !== subj && SUBJ[k] && Object.keys(all[k]).length);
    app.innerHTML = `
      <section class="page-head">
        <h1>Статистика</h1>
        <p class="lead">Сколько заданий каждого номера ты решил и с каким результатом. Учитываются все проверки: в заданиях по номерам, готовых вариантах и своём варианте.</p>
        ${subjPicker(subj, 'stats')}
        ${others.length ? `<p class="muted small">Есть статистика и по другим предметам: ${others.map(k => `<a class="link" href="#/stats/${k}">${SUBJ[k].exam} · ${SUBJ[k].name}</a>`).join(', ')}.</p>` : ''}
      </section>
      ${tried.length ? `
      <section class="stats" style="margin-bottom:34px">
        <div><b>${tries}</b><span>${plural(tries, 'проверка', 'проверки', 'проверок')}</span></div>
        <div><b>${pct(got / max)}</b><span>баллов набрано</span></div>
        <div><b>${tried.length} из ${rows.length}</b><span>номеров заданий опробовано</span></div>
      </section>
      <section class="group">
        <h2>Слабые места</h2>
        ${weak.length ? `<p>Номера с результатом ниже 70% — их стоит повторить в первую очередь.</p>
        <div class="duo">${weak.map(r => `<a class="tile" href="#${S.base}/task/${r.n}"><span><b>Задание ${r.n} · ${S.title(r.n)}</b><span>${pct(r.share)} баллов за ${r.tries} ${plural(r.tries, 'проверку', 'проверки', 'проверок')} · тренировать</span></span><span class="arr">→</span></a>`).join('')}</div>`
        : '<p>Пока ни по одному номеру результат не ниже 70%. Так держать!</p>'}
      </section>` : `<div class="empty" style="margin-bottom:34px"><p>По этому предмету пока нет проверенных заданий.</p><a class="btn primary" href="#${S.base}/tasks">Решать задания <span class="arr">→</span></a></div>`}
      <section class="group">
        <h2>Все задания</h2>
        <p>Цвет полосы: зелёный — от 80%, жёлтый — от 50%, красный — ниже.</p>
        <div class="srows stagger">${rows.map((r, i) => `
          <a class="srow" href="#${S.base}/task/${r.n}" style="--i:${Math.min(i, 14)}">
            <span class="n">${String(r.n).padStart(2, '0')}</span>
            <span class="t">${S.title(r.n)}<small>${r.tries ? `${r.tries} ${plural(r.tries, 'проверка', 'проверки', 'проверок')}` : 'ещё не решалось'}</small></span>
            <span class="sbar"><i class="${r.tries ? tone(r.share) : ''}" style="--w:${r.tries ? pct(r.share) : '0%'}"></i></span>
            <span class="pct">${r.tries ? pct(r.share) : '—'}</span>
          </a>`).join('')}</div>
      </section>
      ${tried.length ? '<p><button class="link danger" type="button" id="sreset">Сбросить статистику по предмету</button></p>' : ''}`;
    requestAnimationFrame(() => requestAnimationFrame(() => $$('.sbar i').forEach(x => { x.style.width = x.style.getPropertyValue('--w'); })));
    const reset = $('#sreset');
    if (reset) reset.onclick = () => {
      if (!confirm(`Сбросить статистику: ${S.exam}, ${S.name.toLowerCase()}?`)) return;
      const next = store.get('stats', {});
      delete next[subj];
      store.set('stats', next);
      statsPage(subj);
    };
  }

  /* раздел «Теория»: выбор экзамена и предмета */
  function theoryHome() {
    const draw = exam => {
      store.set('theory-exam', exam);
      $('#tsubjects').innerHTML = Object.values(SUBJ).filter(x => x.exam === exam && x.theory).map((x, i) => `
        <a class="subject" href="#${x.theory}" style="--i:${i}">
          <span class="name">${x.name}</span>
          <span class="meta"><span>${x.note}</span><span>→</span></span>
        </a>`).join('');
    };
    const saved = store.get('theory-exam', 'ЕГЭ') === 'ОГЭ' ? 'ОГЭ' : 'ЕГЭ';
    app.innerHTML = `
      <section class="page-head">
        <h1>Теория</h1>
        <p class="lead">Выбери экзамен и предмет. Внутри — разбор каждого задания: что проверяется, как решать и что запомнить.</p>
      </section>
      <section>
        <div class="row-head"><h2>Предметы</h2>${segHtml('texam', [['ЕГЭ', 'ЕГЭ'], ['ОГЭ', 'ОГЭ']], saved)}</div>
        <div class="grid stagger" id="tsubjects"></div>
      </section>`;
    draw(saved);
    segBind('texam', draw);
  }

  /* ---------- маршруты ---------- */
  const routes = [
    [/^\/$/, home],
    [/^\/theory$/, theoryHome],
    [/^\/stats$/, () => statsPage()],
    [/^\/stats\/(\w+)$/, statsPage],
    [/^\/ege\/russian$/, russian],
    [/^\/math\/theory$/, () => russian('math')],
    [/^\/oge\/rus\/theory$/, () => russian('oger')],
    [/^\/oge\/math\/theory$/, () => russian('ogem')],
    [/^\/tasks$/, tasks],
    [/^\/task\/(\d{1,2})$/, task],
    [/^\/full\/(\d{1,3})$/, full],
    [/^\/math\/tasks$/, () => tasks('math')],
    [/^\/math\/task\/(\d{1,2})$/, n => task(n, 'math')],
    [/^\/math\/full\/(\d{1,3})$/, id => full(id, 'math')],
    [/^\/eng\/theory$/, () => russian('eng')],
    [/^\/eng\/tasks$/, () => tasks('eng')],
    [/^\/eng\/task\/(\d{1,2})$/, n => task(n, 'eng')],
    [/^\/eng\/full\/(\d{1,3})$/, id => full(id, 'eng')],
    [/^\/oge\/eng\/theory$/, () => russian('oeng')],
    [/^\/oge\/eng\/tasks$/, () => tasks('oeng')],
    [/^\/oge\/eng\/task\/(\d{1,2})$/, n => task(n, 'oeng')],
    [/^\/oge\/eng\/full\/(\d{1,3})$/, id => full(id, 'oeng')],
    [/^\/oge\/rus\/tasks$/, () => tasks('oger')],
    [/^\/oge\/rus\/task\/(\d{1,2})$/, n => task(n, 'oger')],
    [/^\/oge\/rus\/full\/(\d{1,3})$/, id => full(id, 'oger')],
    [/^\/oge\/math\/tasks$/, () => tasks('ogem')],
    [/^\/oge\/math\/task\/(\d{1,2})$/, n => task(n, 'ogem')],
    [/^\/oge\/math\/full\/(\d{1,3})$/, id => full(id, 'ogem')],
    [/^\/trainer\/stress$/, stress],
    [/^\/variants$/, variants],
    [/^\/custom$/, custom],
  ];
  Object.entries(SUBJ).filter(([, x]) => x.data).forEach(([key, x]) => {
    const base = x.base.replace(/\//g, '\\/');
    routes.push([new RegExp('^' + base + '\\/theory$'), () => russian(key)]);
    routes.push([new RegExp('^' + base + '\\/tasks$'), () => tasks(key)]);
    routes.push([new RegExp('^' + base + '\\/task\\/(\\d{1,2})$'), n => task(n, key)]);
    routes.push([new RegExp('^' + base + '\\/full\\/(\\d{1,3})$'), id => full(id, key)]);
  });
  let token = 0, cleanup = null;
  async function render() {
    const mine = ++token;
    if (cleanup) { cleanup(); cleanup = null; }
    app.onclick = app.onchange = app.onkeydown = null;
    const path = location.hash.replace(/^#/, '') || '/';
    document.body.classList.toggle('wide', path.startsWith('/variant/'));
    const section = /\/theory$|^\/ege\/|^\/trainer/.test(path) ? 0 : /\/tasks?(\/|$)/.test(path) ? 1 : /^\/variant|\/full\/|^\/custom/.test(path) ? 2 : path.startsWith('/stats') ? 3 : -1;
    $$('nav a', document).forEach((a, i) => a.classList.toggle('on', i === section));
    window.scrollTo(0, 0);
    const play = () => { app.classList.remove('enter'); void app.offsetWidth; app.classList.add('enter'); };
    for (const [re, view, needsAlive] of routes) {
      const m = path.match(re);
      if (!m) continue;
      try {
        const done = needsAlive ? view(() => mine === token, ...m.slice(1)) : view(...m.slice(1));
        play();
        const result = await done;
        if (mine !== token) { if (typeof result === 'function') result(); return; }
        if (needsAlive && view === variant) play();
        if (typeof result === 'function') cleanup = result;
      } catch (err) {
        if (mine !== token) return;
        app.innerHTML = `<section class="page-head"><h1>Что-то пошло не так</h1><p class="lead">${esc(err.message)}</p><a class="btn" href="#/" style="width:fit-content">На главную</a></section>`;
        play();
      }
      return;
    }
    app.innerHTML = '<section class="page-head"><h1>Страница не найдена</h1><a class="btn" href="#/" style="width:fit-content">На главную</a></section>';
    play();
  }
  window.addEventListener('hashchange', render);
  render();
})();
