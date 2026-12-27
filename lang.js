/* Runner pages for Python, Java, Dart, C and C++. Code is compiled and run by Compiler Explorer (godbolt.org). */
(function () {
  'use strict';
  const { $, $$, store, toast, pack, unpack, history } = window.Saral;
  const LANG = document.body.dataset.lang;

  const DEFS = {
    python: {
      compiler: 'python313', mode: 'python', file: 'main.py', reads: /\binput\s*\(|sys\.stdin/,
      examples: {
        'Hello world': ['# Press Run to see the output on the right.\nname = "SaralPad"\nprint("Hello from", name)\n\nfor i in range(1, 6):\n    print(i, "squared is", i * i)\n', ''],
        'Read input': ['# Type your input in the Input box (one value per line), then press Run.\nname = input()\nage = int(input())\n\nprint("Hello,", name)\nprint("Next year you will be", age + 1)\n', 'Aarav\n20\n'],
        'Functions and lists': ['def is_prime(n):\n    if n < 2:\n        return False\n    for d in range(2, int(n ** 0.5) + 1):\n        if n % d == 0:\n            return False\n    return True\n\nprimes = [n for n in range(1, 50) if is_prime(n)]\nprint("Primes below 50:", primes)\nprint("How many:", len(primes))\n', ''],
        'Dictionary and loop': ['marks = {"Maths": 82, "Science": 91, "English": 67}\n\nfor subject, score in marks.items():\n    grade = "A" if score >= 80 else "B"\n    print(f"{subject:10} {score:3}  grade {grade}")\n\nprint("Average:", sum(marks.values()) / len(marks))\n', ''],
      },
    },
    java: {
      compiler: 'java2501', mode: 'text/x-java', file: 'Main.java', reads: /Scanner|System\.in|BufferedReader/,
      examples: {
        'Hello world': ['// Press Run to see the output on the right.\npublic class Main {\n    public static void main(String[] args) {\n        System.out.println("Hello from SaralPad");\n\n        for (int i = 1; i <= 5; i++) {\n            System.out.println(i + " squared is " + (i * i));\n        }\n    }\n}\n', ''],
        'Read input': ['// Type your input in the Input box (one value per line), then press Run.\nimport java.util.Scanner;\n\npublic class Main {\n    public static void main(String[] args) {\n        Scanner in = new Scanner(System.in);\n        String name = in.nextLine();\n        int age = in.nextInt();\n\n        System.out.println("Hello, " + name);\n        System.out.println("Next year you will be " + (age + 1));\n    }\n}\n', 'Aarav\n20\n'],
        'Class and objects': ['import java.util.ArrayList;\nimport java.util.List;\n\nclass Student {\n    String name;\n    int score;\n\n    Student(String name, int score) {\n        this.name = name;\n        this.score = score;\n    }\n\n    String grade() {\n        return score >= 80 ? "A" : "B";\n    }\n}\n\npublic class Main {\n    public static void main(String[] args) {\n        List<Student> list = new ArrayList<>();\n        list.add(new Student("Diya", 91));\n        list.add(new Student("Kabir", 67));\n\n        for (Student s : list) {\n            System.out.println(s.name + " scored " + s.score + ", grade " + s.grade());\n        }\n    }\n}\n', ''],
      },
    },
    dart: {
      compiler: 'dart394', mode: 'dart', file: 'main.dart', reads: /stdin\./,
      examples: {
        'Hello world': ['// Press Run to see the output on the right.\nvoid main() {\n  var name = \'SaralPad\';\n  print(\'Hello from $name\');\n\n  for (var i = 1; i <= 5; i++) {\n    print(\'$i squared is ${i * i}\');\n  }\n}\n', ''],
        'Read input': ['// Type your input in the Input box (one value per line), then press Run.\nimport \'dart:io\';\n\nvoid main() {\n  var name = stdin.readLineSync() ?? \'\';\n  var age = int.parse(stdin.readLineSync() ?? \'0\');\n\n  print(\'Hello, $name\');\n  print(\'Next year you will be ${age + 1}\');\n}\n', 'Aarav\n20\n'],
        'Class and list': ['class Student {\n  final String name;\n  final int score;\n  Student(this.name, this.score);\n\n  String get grade => score >= 80 ? \'A\' : \'B\';\n}\n\nvoid main() {\n  final students = [Student(\'Diya\', 91), Student(\'Kabir\', 67), Student(\'Meera\', 74)];\n\n  for (final s in students) {\n    print(\'${s.name} scored ${s.score}, grade ${s.grade}\');\n  }\n\n  final total = students.map((s) => s.score).reduce((a, b) => a + b);\n  print(\'Average: ${total / students.length}\');\n}\n', ''],
      },
    },
    c: {
      compiler: 'cg152', mode: 'text/x-csrc', file: 'main.c', reads: /\bscanf\s*\(|\bgets\s*\(|\bfgets\s*\(|getchar\s*\(/,
      examples: {
        'Hello world': ['// Press Run to see the output on the right.\n#include <stdio.h>\n\nint main(void) {\n    printf("Hello from SaralPad\\n");\n\n    for (int i = 1; i <= 5; i++) {\n        printf("%d squared is %d\\n", i, i * i);\n    }\n    return 0;\n}\n', ''],
        'Read input': ['// Type your input in the Input box, then press Run.\n#include <stdio.h>\n\nint main(void) {\n    char name[50];\n    int age;\n\n    scanf("%49s", name);\n    scanf("%d", &age);\n\n    printf("Hello, %s\\n", name);\n    printf("Next year you will be %d\\n", age + 1);\n    return 0;\n}\n', 'Aarav\n20\n'],
        'Array and function': ['#include <stdio.h>\n\nint largest(int a[], int n) {\n    int max = a[0];\n    for (int i = 1; i < n; i++) {\n        if (a[i] > max) max = a[i];\n    }\n    return max;\n}\n\nint main(void) {\n    int marks[] = {82, 91, 67, 74, 88};\n    int n = sizeof(marks) / sizeof(marks[0]);\n\n    printf("Largest mark: %d\\n", largest(marks, n));\n    return 0;\n}\n', ''],
      },
    },
    cpp: {
      compiler: 'g152', mode: 'text/x-c++src', file: 'main.cpp', reads: /\bcin\b|getline\s*\(|\bscanf\s*\(/,
      examples: {
        'Hello world': ['// Press Run to see the output on the right.\n#include <iostream>\nusing namespace std;\n\nint main() {\n    cout << "Hello from SaralPad" << endl;\n\n    for (int i = 1; i <= 5; i++) {\n        cout << i << " squared is " << i * i << endl;\n    }\n    return 0;\n}\n', ''],
        'Read input': ['// Type your input in the Input box, then press Run.\n#include <iostream>\n#include <string>\nusing namespace std;\n\nint main() {\n    string name;\n    int age;\n    cin >> name >> age;\n\n    cout << "Hello, " << name << endl;\n    cout << "Next year you will be " << age + 1 << endl;\n    return 0;\n}\n', 'Aarav\n20\n'],
        'Vector and sort': ['#include <algorithm>\n#include <iostream>\n#include <vector>\nusing namespace std;\n\nint main() {\n    vector<int> marks = {82, 91, 67, 74, 88};\n    sort(marks.begin(), marks.end());\n\n    cout << "Sorted:";\n    for (int m : marks) cout << " " << m;\n    cout << endl;\n\n    cout << "Highest: " << marks.back() << endl;\n    return 0;\n}\n', ''],
      },
    },
  };
  const def = DEFS[LANG];
  const SKEY = 'saral.lang.' + LANG;
  const firstExample = Object.values(def.examples)[0];

  /* ── editor ── */
  const host = $('#editor'), stdinEl = $('#stdin'), savedEl = $('#saved');
  let ed;
  if (window.CodeMirror) {
    const cm = window.CodeMirror(host, {
      mode: def.mode, theme: 'saral', lineNumbers: true, lineWrapping: true, tabSize: LANG === 'dart' ? 2 : 4, indentUnit: LANG === 'dart' ? 2 : 4,
      autoCloseBrackets: true, matchBrackets: true, styleActiveLine: true,
      extraKeys: { Tab: (c) => (c.somethingSelected() ? c.indentSelection('add') : c.replaceSelection(' '.repeat(c.getOption('indentUnit')), 'end')), 'Shift-Tab': 'indentLess' },
    });
    ed = { getValue: () => cm.getValue(), setValue: (v) => cm.setValue(v), refresh: () => cm.refresh(), focus: () => cm.focus(), onChange: (fn) => cm.on('change', fn) };
    window.Saral.hints(cm, LANG);
  } else { // the editor library did not load: fall back to a plain text box
    const ta = document.createElement('textarea');
    ta.className = 'plain'; ta.spellcheck = false;
    host.append(ta);
    ed = { getValue: () => ta.value, setValue: (v) => { ta.value = v; }, refresh() {}, focus: () => ta.focus(), onChange: (fn) => ta.addEventListener('input', fn) };
  }

  let loading = false, saveTimer;
  function setCode(code, stdin) {
    loading = true;
    ed.setValue(code);
    stdinEl.value = stdin || '';
    loading = false;
    save();
  }
  const charsEl = $('#chars');
  function save() {
    const code = ed.getValue();
    savedEl.textContent = store.set(SKEY, { code, stdin: stdinEl.value }) ? 'Saved in this browser' : '';
    charsEl.textContent = code.length.toLocaleString() + ' chars · ' + code.split('\n').length + ' lines';
    charsEl.title = code.length + ' characters, ' + code.replace(/\s/g, '').length + ' without spaces';
  }
  const changed = () => { if (loading) return; savedEl.textContent = '…'; clearTimeout(saveTimer); saveTimer = setTimeout(save, 400); };
  ed.onChange(changed);
  stdinEl.addEventListener('input', changed);

  function applyCode(code, stdin, msg) {
    const before = { code: ed.getValue(), stdin: stdinEl.value };
    setCode(code, stdin);
    toast(msg, 'Undo', () => setCode(before.code, before.stdin));
  }

  /* ── examples ── */
  const exSel = $('#examples');
  Object.keys(def.examples).forEach((name) => exSel.add(new Option(name, name)));
  exSel.addEventListener('change', () => {
    const name = exSel.value;
    const ex = def.examples[name];
    if (ex) applyCode(ex[0], ex[1], name + ' example loaded');
  });

  /* ── run ── */
  const out = $('#out'), statusEl = $('#out-status'), runBtn = $('#run');
  const clean = (lines) => (lines || []).map((l) => l.text).join('\n').replace(/\x1b\[[0-9;]*[A-Za-z]/g, '').replace(/<source>|\/app\/output\.s|\bexample\.(?:java|dart|py|c|cpp)\b/g, def.file);
  function show(parts, status, kind) {
    out.textContent = '';
    parts.forEach(([cls, text]) => {
      if (!text) return;
      const s = document.createElement('span');
      s.className = cls;
      s.textContent = text.endsWith('\n') ? text : text + '\n';
      out.append(s);
    });
    statusEl.textContent = status;
    statusEl.className = 'run-status' + (kind ? ' ' + kind : '');
  }
  let busy = false;
  async function run() {
    if (busy) return;
    const code = ed.getValue();
    if (!code.trim()) { toast('Write some code first'); return; }
    const stdin = stdinEl.value;
    if (document.body.dataset.view === 'code') setView('out');
    busy = true; runBtn.disabled = true;
    show([], 'Running…', 'busy');
    // Compiler Explorer saves the file under its own name, so a public Java class cannot keep its file name.
    const source = LANG === 'java' ? code.replace(/^(\s*)public\s+((?:(?:final|abstract|strictfp)\s+)*(?:class|interface|enum|record)\b)/gm, '$1$2') : code;
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 45000);
    try {
      const res = await fetch('https://godbolt.org/api/compiler/' + def.compiler + '/compile', {
        method: 'POST', signal: ctrl.signal,
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ source, options: { userArguments: '', compilerOptions: { executorRequest: true }, filters: { execute: true }, executeParameters: { args: [], stdin } } }),
      });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const d = await res.json();
      const build = d.buildResult || {};
      if (!d.didExecute) {
        show([['err', clean(build.stderr) || clean(d.stderr) || 'The code could not be compiled.']], 'Compile error', 'bad');
      } else {
        const stdout = clean(d.stdout), stderr = clean(d.stderr);
        const hint = !stdin.trim() && def.reads.test(code) ? 'Tip: this program reads input. Type it in the Input box below (one value per line) and run again.' : '';
        show([['', stdout], ['err', stderr], ['hint', hint], ['hint', d.truncated ? 'Output was cut because it is too long.' : ''], ['hint', !stdout && !stderr && !hint ? 'The program finished and printed nothing.' : '']],
          d.timedOut ? 'Stopped: the program ran too long' : d.code === 0 ? 'Finished in ' + (d.execTime || 0) + ' ms' : 'Finished with exit code ' + d.code,
          d.timedOut || d.code !== 0 ? 'bad' : 'ok');
        if (hint) $('#input-box').classList.remove('closed');
        history.add(LANG, code, stdin);
      }
    } catch (e) {
      show([['err', e.name === 'AbortError' ? 'The run took too long and was stopped.' : 'Could not reach the run service. Check your internet connection and try again.']], 'Not run', 'bad');
    } finally {
      clearTimeout(timer);
      busy = false; runBtn.disabled = false;
    }
  }

  /* ── share, download, copy ── */
  async function share() {
    const url = location.origin + location.pathname + '#' + await pack([ed.getValue(), stdinEl.value]);
    try { await navigator.clipboard.writeText(url); toast('Share link copied'); } catch { prompt('Copy this link:', url); }
    window.history.replaceState(null, '', url);
  }
  function download() {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(new Blob([ed.getValue()], { type: 'text/plain' }));
    a.download = def.file;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  async function copyOut() {
    try { await navigator.clipboard.writeText(out.textContent); toast('Output copied'); } catch { toast('Could not copy'); }
  }

  /* ── layout ── */
  const setView = (v) => { document.body.dataset.view = v; if (v === 'code') ed.refresh(); };
  $('#to-out').onclick = () => setView('out');
  $('#to-code').onclick = () => setView('code');
  const work = $('#work'), gutter = $('#gutter');
  gutter.addEventListener('pointerdown', (e) => {
    gutter.setPointerCapture(e.pointerId);
    document.body.classList.add('dragging');
    const move = (ev) => {
      const r = work.getBoundingClientRect();
      work.style.setProperty('--split', Math.min(80, Math.max(20, ((ev.clientX - r.left) / r.width) * 100)) + '%');
    };
    const up = () => { document.body.classList.remove('dragging'); gutter.removeEventListener('pointermove', move); ed.refresh(); };
    gutter.addEventListener('pointermove', move);
    gutter.addEventListener('pointerup', up, { once: true });
  });
  $('#input-toggle').onclick = () => $('#input-box').classList.toggle('closed');

  function setFont(step) {
    const size = Math.min(22, Math.max(11, store.get('saral.font', 14) + step));
    store.set('saral.font', size);
    document.documentElement.style.setProperty('--ed-size', size + 'px');
    ed.refresh();
  }
  setFont(0);
  const toggleTheme = () => {
    const t = document.documentElement.dataset.theme === 'dark' ? 'light' : 'dark';
    document.documentElement.dataset.theme = t; store.set('saral.theme', t);
  };

  const menu = $('#menu'), more = $('#more');
  const closeMenu = () => { menu.hidden = true; more.setAttribute('aria-expanded', 'false'); };
  more.addEventListener('click', (e) => { e.stopPropagation(); menu.hidden = !menu.hidden; more.setAttribute('aria-expanded', String(!menu.hidden)); });
  const paintHints = () => { const b = $('[data-act="hints"] span'); if (b) b.textContent = window.Saral.hintsOn() ? 'On' : 'Off'; };
  paintHints();
  function cleanCode() {
    const before = ed.getValue(), after = window.Saral.cleanSpaces(before, { code: 'js' });
    if (after === before) { toast('No extra spaces found'); return; }
    applyCode(after, stdinEl.value, 'Removed ' + (before.length - after.length) + ' extra spaces');
  }
  const ACTIONS = {
    run, share, download, copyout: copyOut, theme: toggleTheme, clean: cleanCode,
    hints: () => { const on = !window.Saral.hintsOn(); store.set('saral.hints', on); paintHints(); toast('Suggestions while typing ' + (on ? 'on' : 'off')); },
    'font-': () => setFont(-1), 'font+': () => setFont(1),
    reset: () => { exSel.selectedIndex = 0; applyCode(firstExample[0], firstExample[1], 'Started over'); },
  };
  document.addEventListener('click', (e) => {
    const b = e.target.closest('[data-act]');
    if (b && ACTIONS[b.dataset.act]) {
      if (!b.dataset.act.startsWith('font') && b.dataset.act !== 'hints') closeMenu();
      ACTIONS[b.dataset.act]();
    } else if (!e.target.closest('#menu')) closeMenu();
  });
  document.addEventListener('keydown', (e) => {
    const mod = e.ctrlKey || e.metaKey;
    if (mod && e.key === 'Enter') { e.preventDefault(); run(); }
    else if (mod && e.key.toLowerCase() === 's') { e.preventDefault(); save(); toast(history.add(LANG, ed.getValue(), stdinEl.value) ? 'Saved to your history' : 'Nothing to save'); }
    else if (e.key === 'Escape') closeMenu();
  });

  /* ── start: history item, shared link, saved code or the first example ── */
  (async () => {
    const h = /^#h=(.+)$/.exec(location.hash);
    const item = h && history.get(h[1]);
    const shared = !item && await unpack(location.hash);
    const saved = store.get(SKEY, null);
    if (item && typeof item.code === 'string') setCode(item.code, item.stdin);
    else if (Array.isArray(shared) && typeof shared[0] === 'string') setCode(shared[0], shared[1]);
    else if (saved && typeof saved.code === 'string') setCode(saved.code, saved.stdin);
    else setCode(firstExample[0], firstExample[1]);
    if (h) window.history.replaceState(null, '', location.pathname);
    savedEl.textContent = '';
    ed.refresh();
  })();
})();
