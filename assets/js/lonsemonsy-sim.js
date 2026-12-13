// Fake LoNSeMonSy Grafana: made-up data, runs in the browser only
(function () {
  var PAGES = [
    ['alarms', '🔔 Alarms'], ['overview', '🛡️ Security Overview'], ['devices', '📡 Devices'],
    ['health', '📈 System Health'], ['vulns', '⚠️ Vulnerabilities'], ['audit', '📋 Audit'],
    ['backups', '💾 Backups'], ['updates', '⬆️ Updates']
  ];

  var DEVS = [['office-pc-1', 'Dell Inc.', 90], ['front-desk', 'HP Inc.', 90], ['nas-01', 'Synology Incorporated', 90], ['lonsemonsy-server', 'Intel Corporate', 90],
    ['Office-Printer', 'Brother Industries', 90], ['router', 'TP-LINK Technologies', 90], ['iPhone', '(Unknown: locally administered)', 12], ['Galaxy-S24', 'Samsung Electronics', 30],
    ['Front-TV', 'Roku, Inc.', 60], ['(name not found)', 'Ubiquiti Inc.', 45]];

  function rng(seed) { return function () { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; }; }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function fmt(d) {
    var h = d.getHours(), ap = h < 12 ? 'am' : 'pm'; h = h % 12 || 12;
    return pad(d.getMonth() + 1) + '/' + pad(d.getDate()) + '/' + d.getFullYear() + ' ' + h + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + ' ' + ap;
  }
  function ago(min) { return new Date(Date.now() - min * 60000); }
  function id6(r) { var c = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnopqrstuvwxyz0123456789_'; var s = ''; for (var i = 0; i < 6; i++) s += c[Math.floor(r() * c.length)]; return s; }
  function table(cols, rows, empty) {
    var h = '<table class="g-t"><thead><tr>' + cols.map(function (c) { return '<th>' + c + '</th>'; }).join('') + '</tr></thead><tbody>';
    if (!rows.length) h += '<tr><td colspan="' + cols.length + '" class="g-empty">' + (empty || 'No data') + '</td></tr>';
    rows.forEach(function (r) { h += '<tr' + (r.isNew ? ' class="new"' : '') + '>' + r.cells.map(function (c) { return '<td>' + c + '</td>'; }).join('') + '</tr>'; });
    return h + '</tbody></table>';
  }
  function panel(span, title, inner) { return '<div class="g-p ' + span + '"><h4>' + title + '</h4><div class="g-in">' + inner + '</div></div>'; }
  function stat(span, title, value, color, spark) {
    return '<div class="g-p ' + span + '"><h4>' + title + '</h4><div class="g-stat ' + color + '">' + value + (spark || '') + '</div></div>';
  }
  function spark(seed) {
    var r = rng(seed), d = '';
    for (var i = 0; i < 60; i++) { var v = r() < 0.15 ? r() * 90 : r() * 15; d += 'M' + (i * 5) + ' 100V' + (100 - v).toFixed(1); }
    return '<svg viewBox="0 0 300 100" preserveAspectRatio="none"><path d="' + d + '" stroke="#fff" stroke-width="1.5" fill="none"/></svg>';
  }
  function k(n) { return n >= 1000 ? (n / 1000).toFixed(2) + '<small>K</small>' : String(n); }

  // line chart, viewBox 600x160
  function chart(series, opt) {
    var W = 600, H = 160, L = 34, B = 18, T = 6, max = opt.max;
    var s = '<svg class="g-chart" viewBox="0 0 ' + W + ' ' + H + '">';
    opt.y.forEach(function (v) {
      var y = T + (H - B - T) * (1 - v / max);
      s += '<line class="ax" x1="' + L + '" x2="' + W + '" y1="' + y + '" y2="' + y + '"/><text x="' + (L - 4) + '" y="' + (y + 3) + '" text-anchor="end">' + v + (opt.unit || '') + '</text>';
    });
    opt.x.forEach(function (t, i) { s += '<text x="' + (L + (W - L) * (i + 0.5) / opt.x.length) + '" y="' + (H - 4) + '" text-anchor="middle">' + t + '</text>'; });
    series.forEach(function (se) {
      var n = se.data.length, pts = se.data.map(function (v, i) {
        return (L + (W - L) * i / (n - 1)).toFixed(1) + ',' + (T + (H - B - T) * (1 - Math.min(v, max) / max)).toFixed(1);
      });
      if (opt.bars) {
        var d = ''; se.data.forEach(function (v, i) { if (v > 0) { var x = L + (W - L) * i / (n - 1); d += 'M' + x.toFixed(1) + ' ' + (H - B) + 'V' + (T + (H - B - T) * (1 - Math.min(v, max) / max)).toFixed(1); } });
        s += '<path d="' + d + '" stroke="' + se.color + '" stroke-width="1.6"/>';
      } else {
        s += '<polygon points="' + L + ',' + (H - B) + ' ' + pts.join(' ') + ' ' + W + ',' + (H - B) + '" fill="' + se.color + '" opacity=".12"/>';
        s += '<polyline points="' + pts.join(' ') + '" fill="none" stroke="' + se.color + '" stroke-width="1.6"/>';
      }
    });
    s += '</svg><div class="g-legend">' + series.map(function (se) { return '<span><i style="background:' + se.color + '"></i>' + se.name + '</span>'; }).join('') + '</div>';
    return s;
  }
  function walk(seed, n, base, spread, spikes) {
    var r = rng(seed), v = base, out = [];
    for (var i = 0; i < n; i++) { v += (r() - 0.5) * spread; v = Math.max(2, Math.min(95, v + (base - v) * 0.1)); out.push(spikes && r() < 0.06 ? Math.min(98, v + r() * 50) : v); }
    return out;
  }
  function hours(n) { var out = []; for (var i = n; i > 0; i--) { var d = ago(i * 60), h = d.getHours(); out.push((h % 12 || 12) + ':00 ' + (h < 12 ? 'am' : 'pm')); } return out; }
  function days(n) { var out = []; for (var i = n - 1; i >= 0; i--) { var d = ago(i * 1440); out.push((d.getMonth() + 1) + '/' + d.getDate()); } return out; }

  var FROM = 'Acme Dental via LoNSeMonSy';
  function alarmBody(title, mach, sev) {
    return '<p><b>' + title + '</b> on ' + mach + ' (' + sev + ')</p><p>Open the Alarms page in Grafana for the details. The AI explanation is sent in a separate email.</p>';
  }
  function mailBody(A) {
    return '<p><b>What happened:</b> ' + A.what + '</p><p><b>How serious:</b> ' + A.why + '</p>' +
      '<p><b>What LoNSeMonSy already did:</b> ' + A.did + '</p><p><b>What to do:</b> ' + A.todo + '</p>';
  }

  function fresh() {
    var r = rng(7);
    var alerts = [
      [12, 'Windows logon failure.', 'frontdesk', 'front-desk', '10.0.0.41'],
      [47, 'PAM: User login failed.', 'admin', 'nas-01', '10.0.0.77'],
      [95, 'Windows Defender: definitions updated.', '', 'office-pc-1', ''],
      [180, 'New device seen on the network.', '', 'lonsemonsy-server', '10.0.0.63'],
      [260, 'sshd: authentication failed.', 'root', 'lonsemonsy-server', '10.0.0.52'],
      [420, 'Listened ports status (netstat) changed.', '', 'nas-01', '']
    ].map(function (a) { return { t: ago(a[0]), alert: a[1], acct: a[2], mach: a[3], ip: a[4], ref: id6(r) }; });
    return {
      alarms: [], ai: [
        { t: ago(1500), sev: 'Medium', what: 'The "frontdesk" account had 6 wrong passwords in a row on the front-desk computer (10.0.0.41).', todo: 'Ask whoever uses front-desk if it was them. If not, change the frontdesk password.', mach: 'front-desk', ref: id6(r) }
      ],
      mails: [
        { t: ago(1500), sub: 'AI explained: Multiple Windows logon failures on front-desk (Medium)', body: mailBody({
          what: 'The "frontdesk" account had 6 wrong passwords in a row on the front-desk computer (10.0.0.41).',
          why: 'Medium. It could be someone who forgot their password, or someone trying to guess it.',
          did: 'Saved the alarm and added it to Failed logins on the Audit page.',
          todo: 'Ask whoever uses front-desk if it was them. If not, change the frontdesk password.' }) },
        { t: ago(1501), sub: 'Alarm: Multiple Windows logon failures on front-desk (Medium)', body: alarmBody('Multiple Windows logon failures', 'front-desk', 'Medium') }
      ], open: -1,
      alerts: alerts, total: 1284, attention: 9, brute: 3,
      logins: 37, failed: 14, admin: 112, acct: 2,
      failedRows: [
        { t: ago(12), dev: 'front-desk', user: 'frontdesk', from: 'hidden', what: 'Windows logon failure.', n: 2 },
        { t: ago(47), dev: 'nas-01', user: 'admin', from: 'hidden', what: 'PAM: User login failed.', n: 1 }
      ],
      backups: [0, 1, 2, 3, 4, 5].map(function (i) { var d = ago(i * 1440); d.setHours(1, 0, 4 + i, 0); if (d > new Date()) d = new Date(d - 864e5); return { t: d, store: i % 2 ? 'Cloud' : 'Local', ok: true, size: (412 + i * 3) + ' MB', by: 'nightly' }; }),
      newDevs: [], running: false, device: 'All'
    };
  }

  function init(root) {
    var S = fresh(), page = 'alarms';
    var body = root.querySelector('[data-g-page]'), tabs = root.querySelector('[data-g-tabs]'), term = root.querySelector('[data-g-term]');
    var timers = [];
    function later(ms, fn) { timers.push(setTimeout(fn, ms)); }

    tabs.innerHTML = PAGES.map(function (p) { return '<button type="button" class="g-tab" data-p="' + p[0] + '">' + p[1] + '</button>'; }).join('');
    tabs.addEventListener('click', function (e) { var b = e.target.closest('[data-p]'); if (b) { page = b.getAttribute('data-p'); draw(); } });

    var R = {
      alarms: function () {
        var n = S.alarms.length;
        var h = '<div class="g-banner ' + (n ? 'bad' : 'ok') + '">' + (n ? n + ' alarm' + (n > 1 ? 's' : '') + ' going off' : 'No current alarms') + '</div>';
        h += panel('s12', 'Alarms going off now', table(['Time', 'Alert', 'Times', 'Account', 'From IP', 'Wazuh ID'],
          S.alarms.map(function (a) { return { isNew: a.isNew, cells: [fmt(a.t), a.alert, a.n, a.acct, a.ip, '<span class="g-link">' + a.ref + ' ↗</span>'] }; }), 'No alarms right now'));
        h += panel('s12', 'AI explanations', table(['Time', 'Severity', 'What happened', 'What to do', 'Machine', 'Wazuh ID'],
          S.ai.map(function (a) { return { isNew: a.isNew, cells: [fmt(a.t), '<span class="sev-' + a.sev[0].toLowerCase() + '">' + a.sev + '</span>', a.what, a.todo, a.mach, '<span class="g-link">' + a.ref + ' ↗</span>'] }; })));
        return h;
      },
      overview: function () {
        var h = stat('s3', 'Total alerts', k(S.total), 'c-blue', spark(3)) + stat('s3', 'Needs attention', S.attention, 'c-orange', spark(5)) +
          stat('s3', 'Brute-force alerts', S.brute, 'c-red', spark(9)) + stat('s3', 'Machines seen', 4, 'c-green');
        var r = rng(11), d = []; for (var i = 0; i < 168; i++) d.push(r() < 0.12 ? r() * 160 : r() * 12);
        if (S.alarms.length) d[167] = 150;
        h += panel('s12', 'Security alerts over time', chart([{ name: 'Count', color: '#73bf69', data: d }], { max: 200, y: [0, 100, 200], x: days(7), bars: true }));
        h += panel('s12', 'Alerts in this time range', table(['Time', 'Alert', 'Account', 'Machine', 'From IP', 'Wazuh'],
          S.alerts.map(function (a) { return { isNew: a.isNew, cells: [fmt(a.t), a.alert, a.acct, a.mach, a.ip, '<span class="g-link">Open ↗</span>'] }; })));
        return h;
      },
      devices: function () {
        var day = function (d) { return fmt(d).replace(/:\d\d (am|pm)$/, ' $1'); };
        var h = stat('s4', 'Devices on network', 23 + S.newDevs.length, 'c-blue') + stat('s4', 'New devices (last 24 h)', S.newDevs.length, S.newDevs.length ? 'c-orange' : 'c-green') + stat('s4', 'Online now', 14 + S.newDevs.length, 'c-green');
        var rows = S.newDevs.map(function (d) { return { isNew: d.isNew, cells: [d.ip, d.name, d.vendor, day(d.t), day(d.t)] }; })
          .concat(DEVS.map(function (d) { return { cells: ['hidden', d[0], d[1], day(ago(d[2] * 1440)), day(ago(2))] }; }));
        h += panel('s12', 'Network device inventory', table(['IP', 'Name', 'Vendor', 'First Seen', 'Last Seen'], rows));
        return h;
      },
      health: function () {
        var cpu = S.alarms.length ? 41 : 23;
        function bar(name, v) { var c = v > 90 ? 'hot' : v > 75 ? 'warn' : ''; return '<span class="n">' + name + '</span><div class="t"><div class="f ' + c + '" style="width:' + v + '%"></div></div><span class="v ' + c + '">' + v + '%</span>'; }
        var h = panel('s3', 'CPU in use', '<div class="g-bars">' + bar('lonsemonsy-server', cpu) + '</div>') +
          panel('s3', 'Memory in use', '<div class="g-bars">' + bar('lonsemonsy-server', 71) + '</div>') +
          panel('s3', 'Disk space used', '<div class="g-bars">' + bar('lonsemonsy-server', 38) + '</div>') +
          panel('s3', 'Time since last restart', '<div class="g-up"><span>lonsemonsy-server</span><span>3 days</span></div>');
        h += panel('s6', 'CPU over time', chart([{ name: 'lonsemonsy-server', color: '#73bf69', data: walk(21, 120, 22, 14, true) }], { max: 100, unit: '%', y: [0, 50, 100], x: hours(6) }));
        h += panel('s6', 'Memory over time', chart([{ name: 'lonsemonsy-server', color: '#5794f2', data: walk(4, 120, 70, 3) }], { max: 100, unit: '%', y: [0, 50, 100], x: hours(6) }));
        return h;
      },
      vulns: function () {
        var V = {
          'office-pc-1': { c: [2, 19, 37, 4], sw: [['Google Chrome', 9], ['Mozilla Firefox', 9], ['Adobe Acrobat Reader', 2], ['7-Zip', 1]],
            fix: [['Google Chrome', 'Update to 131.0.6778.86 or newer', 'CVE-2026-1102'], ['Mozilla Firefox', 'Update to 133.0 or newer', 'CVE-2026-0944']] },
          'front-desk': { c: [1, 15, 30, 5], sw: [['Google Chrome', 5], ['Adobe Acrobat Reader', 4], ['7-Zip', 2]],
            fix: [['Adobe Acrobat Reader', 'Update to 24.005.20320 or newer', 'CVE-2026-0871'], ['7-Zip', 'Update to 24.09 or newer', 'CVE-2026-0411']] },
          'nas-01': { c: [0, 7, 21, 3], sw: [['openssl', 7], ['curl', 4]],
            fix: [['openssl', 'No fix released yet', 'CVE-2026-2214'], ['curl', 'Update to 8.11.1 or newer', 'CVE-2026-1305']] }
        };
        var names = Object.keys(V), pick = S.device === 'All' ? names : [S.device];
        var c = [0, 0, 0, 0], sw = {}, fix = [];
        pick.forEach(function (n) {
          V[n].c.forEach(function (v, i) { c[i] += v; });
          V[n].sw.forEach(function (x) { sw[x[0]] = (sw[x[0]] || 0) + x[1]; });
          V[n].fix.forEach(function (x) { fix.push([n].concat(x)); });
        });
        var swRows = Object.keys(sw).sort(function (a, b) { return sw[b] - sw[a]; }).map(function (k2) { return { cells: [k2, sw[k2]] }; });
        var h = stat('s3', 'Critical', c[0], 'c-crit') + stat('s3', 'High', c[1], 'c-orange') + stat('s3', 'Medium', c[2], 'c-yellow') + stat('s3', 'Low', c[3], 'c-blue2');
        h += panel('s6', 'Software to update first', table(['Software', 'Critical and high issues'], swRows));
        h += panel('s6', 'Devices', table(['Device', 'Critical', 'High', 'Medium', 'Low'], pick.map(function (n) { return { cells: [n].concat(V[n].c) }; })));
        h += panel('s12', 'What to fix', table(['Device', 'Software', 'What to do', 'CVE'],
          fix.map(function (r) { r[3] = '<span class="g-link">' + r[3] + ' \u2197</span>'; return { cells: r }; })));
        return h;
      },
      audit: function () {
        var h = stat('s3', 'Logins', S.logins, 'c-gfwd') + stat('s3', 'Failed logins', S.failed, 'c-orange') + stat('s3', 'Admin commands', S.admin, 'c-blue2') + stat('s3', 'Account changes', S.acct, 'c-purple');
        h += panel('s12', 'Who logged in', table(['Time', 'Device', 'User', 'From', 'Times'],
          [[30, 'lonsemonsy-server', 'tim', 'hidden', 3], [140, 'office-pc-1', 'avery', '', 1], [300, 'front-desk', 'frontdesk', '', 2], [720, 'nas-01', 'admin', 'hidden', 1]]
            .map(function (r) { return { cells: [fmt(ago(r[0])), r[1], r[2], r[3], r[4]] }; })));
        h += panel('s12', 'Failed logins', table(['Time', 'Device', 'User', 'From', 'What happened', 'Times'],
          S.failedRows.map(function (f) { return { isNew: f.isNew, cells: [fmt(f.t), f.dev, f.user, f.from, f.what, f.n] }; })));
        return h;
      },
      backups: function () {
        var last = function (store) { for (var i = 0; i < S.backups.length; i++) if (S.backups[i].store === store) return S.backups[i]; };
        var lo = last('Local'), cl = last('Cloud');
        var h = stat('s4', 'Latest local backup', '<span style="font-size:.55em">' + fmt(lo.t) + '</span>', 'c-green') +
          stat('s4', 'Latest cloud backup', '<span style="font-size:.55em">' + fmt(cl.t) + '</span>', 'c-green');
        h += '<div class="g-p s4"><h4>Back up now</h4><div class="g-in"><button type="button" class="g-act go" data-backup="Local"' + (S.running ? ' disabled' : '') + '>Local backup now</button> ' +
          '<button type="button" class="g-act" data-backup="Cloud"' + (S.running ? ' disabled' : '') + '>Cloud backup now</button>' +
          '<div class="g-prog"><div data-prog style="width:' + (S.prog || 0) + '%"></div></div><span data-prog-text>' + (S.progText || 'Idle') + '</span></div></div>';
        h += panel('s12', 'Backup history (30 days)', table(['Time', 'Where', 'Result', 'Size', 'Started by'],
          S.backups.map(function (b) { return { isNew: b.isNew, cells: [fmt(b.t), b.store, '<span class="sev-l">ok</span>', b.size, b.by] }; })));
        return h;
      },
      updates: function () {
        var h = '<div class="g-p s3"><h4>Installed version</h4><div class="g-ver">1.0.0</div></div><div class="g-p s3"><h4>Newest version</h4><div class="g-ver">1.0.0</div></div>' +
          '<div class="g-p s3"><h4>Last checked</h4><div class="g-in" style="display:flex;align-items:center;justify-content:center;font-size:20px;min-height:80px">' + fmt(ago(140)) + '</div></div>' +
          panel('s3', 'How to update', '<p>Run <span class="g-code">lsmsy update</span> on the server.</p><p>Settings and data are kept.</p>');
        h += panel('s12', "What's new in the newest version", table([''], [{ cells: ['This is the Demo Day version.'] }, { cells: ['Built for CPSC 355 Demo Day on December 2, 2026, by Tim Smith, Avery Schmoyer and Logan Herndon.'] }]).replace('<thead><tr><th></th></tr></thead>', ''));
        return h;
      }
    };

    var inbox = root.querySelector('[data-g-mail]');
    function drawMail() {
      if (!S.mails.length) { inbox.innerHTML = '<div class="g-inbox-empty">No emails yet.</div>'; return; }
      var h = '';
      S.mails.forEach(function (m, i) {
        if (i === S.open) {
          h += '<div class="g-mail"><button type="button" class="g-close" data-close>&#8592; Back to inbox</button>' +
            '<div class="sub">' + m.sub + '</div><div class="hd">From: ' + FROM + ' &middot; To: you &middot; ' + fmt(m.t) + '</div>' + m.body + '</div>';
        } else {
          h += '<button type="button" class="g-row' + (m.read ? '' : ' unread') + (m.isNew ? ' new' : '') + '" data-mail="' + i + '">' +
            '<span class="fr">' + FROM + '</span><span class="sb">' + m.sub + '</span><span class="tm">' + fmt(m.t).replace(/:\d\d (am|pm)$/, ' $1') + '</span></button>';
        }
        delete m.isNew;
      });
      inbox.innerHTML = h;
    }
    inbox.addEventListener('click', function (e) {
      if (e.target.closest('[data-close]')) { S.open = -1; drawMail(); return; }
      var b = e.target.closest('[data-mail]'); if (!b) return;
      S.open = +b.getAttribute('data-mail'); S.mails[S.open].read = true; drawMail();
    });
    function addMail(m) { S.mails.unshift(m); if (S.open >= 0) S.open++; }

    var vars = root.querySelector('[data-g-vars]');
    vars.addEventListener('change', function (e) { S.device = e.target.value; draw(); });
    function draw() {
      vars.hidden = page !== 'vulns';
      vars.innerHTML = '<label class="g-var"><span>Device</span><select>' + ['All', 'office-pc-1', 'front-desk', 'nas-01'].map(function (d) {
        return '<option' + (d === S.device ? ' selected' : '') + '>' + d + '</option>'; }).join('') + '</select></label>';
      tabs.querySelectorAll('[data-p]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-p') === page ? 'true' : 'false'); });
      body.innerHTML = R[page]();
      ['alarms', 'ai', 'alerts', 'failedRows', 'backups', 'newDevs'].forEach(function (key) { S[key].forEach(function (x) { delete x.isNew; }); });
    }

    body.addEventListener('click', function (e) {
      var b = e.target.closest('[data-backup]'); if (!b || S.running) return;
      var store = b.getAttribute('data-backup'); S.running = true; S.prog = 0; S.progText = 'Backing up to ' + store.toLowerCase() + '...'; draw();
      var step = function () {
        S.prog += 10;
        var bar = body.querySelector('[data-prog]'); if (bar) bar.style.width = S.prog + '%';
        if (S.prog < 100) return later(300, step);
        S.running = false; S.prog = 0; S.progText = 'Done. ' + store + ' backup ok.';
        S.backups.unshift({ t: new Date(), store: store, ok: true, size: '431 MB', by: 'you (button)', isNew: true });
        if (page === 'backups') draw();
      };
      later(300, step);
    });

    function print(line) { term.innerHTML += (term.innerHTML ? '\n' : '') + line; term.scrollTop = term.scrollHeight; }

    // Fake attacks. Each one shows what LoNSeMonSy would catch and what the AI would write.
    // Only "ssh" is the real "lsmsy test" command; the others show the attack itself.
    var ATTACKS = {
      ssh: {
        intro: ['<b>tim@lonsemonsy-server:~$</b> sudo lsmsy test'],
        count: ['Sending fake failed logins from 192.0.2.99: ', 8, 8, 220],
        caught: 'Wazuh caught it: TEST ALARM (lsmsy test): SSH brute force, level 10',
        done: ['Blocked 192.0.2.99 for 10 minutes.'],
        title: 'TEST ALARM (lsmsy test): SSH brute force', mach: 'lonsemonsy-server', sev: 'Low',
        what: 'Test alarm. A fake address, 192.0.2.99, failed to log in to lonsemonsy-server over SSH 8 times in 2 minutes.',
        why: 'Low, since it was a test. A real one would be High.',
        did: 'Blocked 192.0.2.99 for 10 minutes.',
        todo: 'Nothing. If you didn\'t run a test, check the Audit page to make sure none of the logins worked.',
        apply: function (now, ref, r) {
          S.alarms.unshift({ t: now, alert: 'Attacker IP blocked: 192.0.2.99 (10 minutes)', n: 1, acct: '', ip: '192.0.2.99', ref: id6(r), isNew: true });
          S.alarms.unshift({ t: now, alert: this.title, n: 8, acct: 'tim', ip: '192.0.2.99', ref: ref, isNew: true });
          S.alerts.unshift({ t: now, alert: 'Attacker IP blocked: 192.0.2.99', acct: '', mach: 'lonsemonsy-server', ip: '192.0.2.99', isNew: true });
          S.alerts.unshift({ t: now, alert: this.title, acct: 'tim', mach: 'lonsemonsy-server', ip: '192.0.2.99', isNew: true });
          S.total += 10; S.attention += 2; S.brute += 1; S.failed += 8;
          S.failedRows.unshift({ t: now, dev: 'lonsemonsy-server', user: 'tim', from: 'hidden', what: 'sshd: authentication failed.', n: 8, isNew: true });
        }
      },
      portscan: {
        intro: ['<i># On a laptop plugged into the office network:</i>', '<b>someone@laptop:~$</b> nmap -sS 10.0.0.10'],
        count: ['Ports checked: ', 1000, 8, 220],
        after: ['22/tcp open ssh, 443/tcp open https'],
        caught: 'Suricata caught it: possible port scan from 10.0.0.66',
        done: ['Not blocked. A scan alone isn\'t an attack, so a person should check who did it.'],
        title: 'Port scan from 10.0.0.66', mach: 'lonsemonsy-server', sev: 'Medium',
        what: '10.0.0.66 checked 1,000 ports on lonsemonsy-server in a few seconds. That\'s a port scan, and it\'s often done before an attack.',
        why: 'Medium. Nothing got in, but it could be someone looking for a way in. It can also be harmless, like an IT person running a scan.',
        did: 'Saved the alarm and emailed you. Port scans aren\'t blocked automatically.',
        todo: 'Look up 10.0.0.66 on the Devices page. If nobody on your team ran a scan, take that device off the network and change the Wi-Fi password.',
        apply: function (now, ref) {
          S.alarms.unshift({ t: now, alert: 'Port scan detected (Suricata): 1,000 ports checked', n: 1, acct: '', ip: '10.0.0.66', ref: ref, isNew: true });
          S.alerts.unshift({ t: now, alert: 'Port scan detected (Suricata)', acct: '', mach: 'lonsemonsy-server', ip: '10.0.0.66', isNew: true });
          S.total += 4; S.attention += 1;
        }
      },
      device: {
        intro: ['<i># A phone nobody knows joins the office Wi-Fi</i>'],
        count: ['NetAlertX checking addresses: ', 254, 8, 220],
        caught: 'NetAlertX caught it: new device at 10.0.0.88 (maker unknown)',
        done: [],
        title: 'New device on the network: 10.0.0.88', mach: 'office network', sev: 'Medium',
        what: 'A new device joined the network at 10.0.0.88. Its maker is hidden, which usually means a phone or laptop using a private Wi-Fi address.',
        why: 'Medium. A new device isn\'t a problem by itself, but one nobody recognizes shouldn\'t be on the network.',
        did: 'Added it to the Devices page and emailed you.',
        todo: 'Check if anyone got a new phone or laptop or had a guest today. If nobody knows whose it is, change the Wi-Fi password.',
        apply: function (now, ref) {
          S.newDevs.unshift({ t: now, ip: '10.0.0.88', name: '(name not found)', vendor: '(Unknown: locally administered)', isNew: true });
          S.alarms.unshift({ t: now, alert: this.title, n: 1, acct: '', ip: '10.0.0.88', ref: ref, isNew: true });
          S.alerts.unshift({ t: now, alert: 'New device seen on the network.', acct: '', mach: 'lonsemonsy-server', ip: '10.0.0.88', isNew: true });
          S.total += 1; S.attention += 1;
        }
      },
      windows: {
        intro: ['<i># Someone at the front-desk computer keeps typing the wrong password</i>'],
        count: ['Wrong passwords on front-desk: ', 6, 6, 350],
        caught: 'Wazuh agent on front-desk caught it: multiple Windows logon failures, level 10',
        done: [],
        title: 'Multiple Windows logon failures', mach: 'front-desk', sev: 'Medium',
        what: 'The "frontdesk" account had 6 wrong passwords in a row on the front-desk computer.',
        why: 'Medium. It could be someone who forgot their password, or someone trying to guess it.',
        did: 'Saved the alarm, added it to Failed logins on the Audit page, and emailed you.',
        todo: 'Ask whoever uses front-desk if it was them. If not, change the frontdesk password.',
        apply: function (now, ref) {
          S.alarms.unshift({ t: now, alert: this.title, n: 6, acct: 'frontdesk', ip: '10.0.0.41', ref: ref, isNew: true });
          S.alerts.unshift({ t: now, alert: 'Multiple Windows logon failures.', acct: 'frontdesk', mach: 'front-desk', ip: '10.0.0.41', isNew: true });
          S.failedRows.unshift({ t: now, dev: 'front-desk', user: 'frontdesk', from: '', what: 'Windows logon failure.', n: 6, isNew: true });
          S.total += 6; S.attention += 1; S.brute += 1; S.failed += 6;
        }
      }
    };

    var btn = root.querySelector('[data-g-test]'), pick = root.querySelector('[data-g-attack]'), autoDone = false;
    function run(key, auto) {
      if (S.running) return;
      var A = ATTACKS[key] || ATTACKS.ssh;
      autoDone = true; btn.disabled = true; pick.disabled = true; S.running = true; page = 'alarms'; draw();
      term.innerHTML = '';
      if (auto) print('<i># Demo: this one runs on its own. Pick another attack above and press Run attack.</i>');
      A.intro.forEach(print);
      var c = A.count, i = 0;
      print(c[0] + '<span data-n>0</span> of ' + c[1].toLocaleString());
      (function tick() {
        i++; var el = term.querySelector('[data-n]'); if (el) el.textContent = Math.round(c[1] * i / c[2]).toLocaleString();
        if (i < c[2]) return later(c[3], tick);
        (A.after || []).forEach(function (l) { print(l); });
        later(500, function () { print('<span class="warn">' + A.caught + '</span>'); });
        later(1100, function () {
          var r = rng(Date.now() % 2147483646 + 1), now = new Date();
          S.pendingRef = id6(r);
          A.apply(now, S.pendingRef, r);
          addMail({ t: now, sub: 'Alarm: ' + A.title + ' on ' + A.mach + ' (' + A.sev + ')', body: alarmBody(A.title, A.mach, A.sev), isNew: true });
          draw(); drawMail();
          A.done.forEach(print);
          print('Alarm emailed. The AI explanation follows in a few seconds.');
        });
        later(4200, function () {
          var now = new Date();
          S.ai.unshift({ t: now, sev: A.sev, what: A.what, todo: A.todo, mach: A.mach, ref: S.pendingRef, isNew: true });
          addMail({ t: now, sub: 'AI explained: ' + A.title + ' on ' + A.mach + ' (' + A.sev + ')', body: mailBody(A), read: true });
          S.open = 0;
          S.running = false; btn.disabled = false; pick.disabled = false;
          if (page === 'alarms') draw();
          drawMail();
          print('AI explanation saved and emailed.');
        });
      })();
    }
    btn.addEventListener('click', function () { run(pick.value, false); });

    // Many people didn't see the button, so run one attack on its own once the sim has been on screen a few seconds
    if ('IntersectionObserver' in window) {
      var autoTimer = null;
      new IntersectionObserver(function (es) {
        es.forEach(function (e) {
          if (autoDone) return;
          if (e.isIntersecting && e.intersectionRatio >= 0.3) {
            if (!autoTimer) autoTimer = setTimeout(function () {
              autoTimer = null;
              if (!autoDone && !S.running && !document.hidden) run(pick.value, true);
            }, 2500);
          } else if (autoTimer) { clearTimeout(autoTimer); autoTimer = null; }
        });
      }, { threshold: [0, 0.3, 0.6] }).observe(root);
    }

    root.querySelector('[data-g-reset]').addEventListener('click', function () {
      timers.forEach(clearTimeout); timers = [];
      S = fresh(); term.innerHTML = ''; page = 'alarms';
      btn.disabled = false; pick.disabled = false; draw(); drawMail();
    });

    var tbtn = root.querySelector('[data-g-theme]');
    function setTheme(t) { root.setAttribute('data-gtheme', t); tbtn.textContent = t === 'dark' ? '☀️ Light' : '🌙 Dark'; }
    var saved = null; try { saved = localStorage.getItem('gsim-theme'); } catch (e) {}
    setTheme(saved === 'dark' ? 'dark' : 'light');
    tbtn.addEventListener('click', function () {
      var t = root.getAttribute('data-gtheme') === 'dark' ? 'light' : 'dark'; setTheme(t);
      try { localStorage.setItem('gsim-theme', t); } catch (e) {}
    });

    draw(); drawMail();
  }

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () { document.querySelectorAll('[data-gsim]').forEach(init); });
})();
