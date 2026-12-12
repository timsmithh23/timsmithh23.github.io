// NotAFluke simulator: a copy of the Pi app (v1.0) with made-up results.
// Same flow as the real one: plug in -> Switch, DNS, Ping, Speed -> results.
// Everything is laid out at 683x400 (the 1024x600 screen at the app's 1.5x scale) and scaled to fit.
(function () {
  var W = 683, H = 400;
  var THEMES = {
    dark: { bg: '#121212', card: '#1A1A1A', bar: '#2B2B2B', accent: '#00E5FF', text: '#FFFFFF', muted: '#8A8A8A',
            soft: '#BBBBBB', line: '#333333', pressed: '#444444', on: '#000000', good: '#76FF03', ok: '#FFD700',
            bad: '#FF5252', shadow: '#050505',
            channels: ['#FFEB3B', '#00E5FF', '#FF5252', '#B15CFF', '#76FF03', '#FF9A2E', '#4DA3FF', '#FF80AB'] },
    light: { bg: '#F2F2F2', card: '#FFFFFF', bar: '#DCDCDC', accent: '#0077B6', text: '#111111', muted: '#666666',
             soft: '#333333', line: '#D0D0D0', pressed: '#BBBBBB', on: '#FFFFFF', good: '#2E8B12', ok: '#B8860B',
             bad: '#D32F2F', shadow: '#C4C4C4',
             channels: ['#E65100', '#0077B6', '#D32F2F', '#7B1FA2', '#2E7D32', '#C2185B', '#00838F', '#5D4037'] }
  };
  var C = THEMES.dark;
  var DOWN_COLOR = '#FF9A2E', UP_COLOR = '#B15CFF';
  var STEPS = ['Switch', 'DNS', 'Ping', 'Speed'];
  var SUMMARY_KEYS = ['Link', 'Switch', 'DNS', 'Internet'];
  var NO_SWITCH = 'No managed switch';
  var WIFI_IP = '192.168.1.44', WIFI_NAME = 'Lab-WiFi';
  var FONT = '"NF DejaVu", "DejaVu Sans", Verdana, sans-serif';
  var MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  var VIEW_TAB = { scanner: 'cable', results: 'cable', cable_speed: 'cable', log_cable: 'cable', share_cable: 'cable',
                   wifi: 'wifi', channels: 'wifi', ap: 'wifi', wifi_speed: 'wifi',
                   history: 'history', speed_history: 'history', detail: 'history', log_history: 'history', share_history: 'history' };
  var SECTION = { log_cable: 'log', log_history: 'log', share_cable: 'share', share_history: 'share' };
  var SLIDE_ORDER = { scanner: 0, results: 0, cable_speed: 1, wifi: 10, channels: 11, wifi_speed: 12, history: 20, speed_history: 21 };
  var TABS = ['cable', 'wifi', 'history'];
  var BASE = (document.querySelector('[data-notafluke]') || {}).getAttribute ? document.querySelector('[data-notafluke]').getAttribute('data-base') || '' : '';

  // the drops you can plug into, one after another
  var DROPS = [
    { lldp: true, link: '1000 Mbps full', ip: '10.20.30.57', gw: '10.20.30.1', dhcp: '10.20.0.10', lease: '8 hours', dns: '10.20.0.10',
      sw: { switch_name: 'IDF2-C9300-48P', switch_port: 'GigabitEthernet1/0/24', switch_vlan: '20', switch_voice: '120',
            switch_ip: '10.20.0.2', switch_proto: 'LLDP', switch_poe: 'Yes, class 4, 15400 mW' },
      server: 'Comcast (Philadelphia, PA)', pub: '203.0.113.24', isp: 'Comcast Cable',
      down: [380, 460], up: [36, 44], lat: [10, 15], jit: [0.8, 2.4], loss: 0 },
    { lldp: true, link: '1000 Mbps full', ip: '10.30.4.112', gw: '10.30.4.1', dhcp: '10.30.0.10', lease: '12 hours', dns: '10.30.0.10',
      sw: { switch_name: 'CONF-2960X', switch_port: 'GigabitEthernet0/7', switch_vlan: '30', switch_voice: 'None',
            switch_ip: '10.30.0.3', switch_proto: 'CDP', switch_poe: 'Yes, 15.4 W available (CDP)' },
      server: 'Comcast (Philadelphia, PA)', pub: '203.0.113.24', isp: 'Comcast Cable',
      down: [220, 290], up: [30, 38], lat: [13, 19], jit: [1.5, 4], loss: 0 },
    { lldp: false, link: '100 Mbps half', ip: '192.168.8.143', gw: '192.168.8.1', dhcp: '192.168.8.1', lease: '12 hours', dns: '192.168.8.1',
      sw: {}, server: 'Verizon (Philadelphia, PA)', pub: '198.51.100.77', isp: 'Verizon Fios',
      down: [62, 78], up: [24, 31], lat: [21, 34], jit: [6, 12], loss: 5 }
  ];
  var APS = [
    { ssid: 'Lab-WiFi', freq: 5180, center: 5210, width: '80 MHz', signal: -48, security: 'WPA2', standard: 'Wi-Fi 6 (ax)', clients: '7', busy: '12%', bssid: '3c:84:6a:1f:22:90', connected: true },
    { ssid: 'eduroam', freq: 2437, width: '20 MHz', signal: -58, security: 'WPA2-ENT', standard: 'Wi-Fi 5 (ac)', clients: '23', busy: '31%', bssid: '70:3a:0e:55:c1:12', connected: false },
    { ssid: 'Guest', freq: 2412, width: '20 MHz', signal: -66, security: 'OPEN', standard: 'Wi-Fi 4 (n)', clients: '14', busy: '58%', bssid: '70:3a:0e:55:c1:10', connected: false },
    { ssid: 'eduroam', freq: 5745, center: 5775, width: '80 MHz', signal: -69, security: 'WPA2-ENT', standard: 'Wi-Fi 5 (ac)', clients: '9', busy: '18%', bssid: '70:3a:0e:55:c1:1a', connected: false },
    { ssid: 'NETGEAR-5G', freq: 5500, center: 5530, width: '80 MHz', signal: -73, security: 'WPA2/3', standard: 'Wi-Fi 6 (ax)', clients: '--', busy: '--', bssid: 'a0:40:a0:7b:09:e4', connected: false },
    { ssid: 'DIRECT-4B-HP OfficeJet', freq: 2462, width: '20 MHz', signal: -77, security: 'WPA2', standard: 'Wi-Fi 4 (n)', clients: '--', busy: '--', bssid: 'fa:da:0c:4b:91:3d', connected: false },
    { ssid: '<hidden>', freq: 2437, center: 2447, width: '40 MHz', signal: -84, security: 'WPA2', standard: 'a/b/g', clients: '--', busy: '--', bssid: '00:1d:7e:2c:5a:f1', connected: false }
  ];
  var QR = ["00000000000000000000000000000000000000000", "00000000000000000000000000000000000000000", "00111111101011000000100001001110111111100", "00100000100011111110011010111000100000100", "00101110100101010101100101000000101110100", "00101110101111110110100001111110101110100", "00101110101100100010000101001110101110100", "00100000101110111010010010110000100000100", "00111111101010101010101010101010111111100", "00000000001001001001010111000100000000000", "00100010111100101111010111000001111100100", "00100111010000110000100001000110001111000", "00110111111001001101100011100100011000000", "00000101011110101111011111100111001011000", "00110010100101001001000101101011100111100", "00110110001101010110000001010110001100000", "00000110101011100100101101001100011110000", "00011100011100110111010101101110011011100", "00101000110011111100111100100100110111000", "00111001011111010010101101011110001101000", "00000110110111001010000001110111110110000", "00101111010110100001111111000100010011000", "00110011101010101101100110001001110010000", "00011100001010011111100101000110011000000", "00101110111000011110101101110100111110000", "00000001010111001100000101001100111010100", "00101101110010011010011111100111100111000", "00110110001101001001100111011110001000000", "00000011111101000100101111110100100010000", "00001101010001001111100100001000011011100", "00111010110011010001011110101111111011000", "00000000001111101110100001011010001000000", "00111111101100111101001011101010101001000", "00100000100011101101111100101010001110000", "00101110101010010000101110001011111110100", "00101110100110010011000101001111110100100", "00101110100010001011101001111110100100000", "00100000100101110001110101100100101011000", "00111111101110001101011101100100010011100", "00000000000000000000000000000000000000000", "00000000000000000000000000000000000000000"];

  function rnd(a, b) { return a + Math.random() * (b - a); }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function sleep(ms) { return new Promise(function (r) { setTimeout(r, ms); }); }
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function num(text) { var m = /-?\d+(?:\.\d+)?/.exec(String(text)); return m ? parseFloat(m[0]) : null; }
  function g(v) { return String(Math.round(v * 1000) / 1000); }
  function ampm(d) { return d.getHours() < 12 ? 'AM' : 'PM'; }
  function h12(d) { return d.getHours() % 12 || 12; }
  function fmtFull(d) { return d ? d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(h12(d)) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds()) + ' ' + ampm(d) : '--'; }
  function fmtShort(d) { return d ? pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(h12(d)) + ':' + pad(d.getMinutes()) + ampm(d) : '--'; }
  function hm(d) { return pad(h12(d)) + ':' + pad(d.getMinutes()) + ' ' + ampm(d); }
  function clock(d) { return h12(d) + ':' + pad(d.getMinutes()) + ' ' + ampm(d); }
  function blend(color, bg, amount) {
    var c = [1, 3, 5].map(function (i) { return parseInt(color.substr(i, 2), 16); });
    var b = [1, 3, 5].map(function (i) { return parseInt(bg.substr(i, 2), 16); });
    return 'rgb(' + c.map(function (v, k) { return Math.round(v + (b[k] - v) * amount); }).join(',') + ')';
  }
  function font(pt, bold) { return (bold ? 'bold ' : '') + (pt * 4 / 3).toFixed(2) + 'px ' + FONT; }

  function speedRating(m) { return m < 10 ? 'Poor' : m < 25 ? 'Fair' : m < 100 ? 'Good' : m < 500 ? 'Very Good' : 'Excellent'; }
  var QUALITY = [
    ['Video Streaming', 'Streaming', [['down', 25, 10, 3, false]]],
    ['Online Gaming', 'Gaming', [['latency', 40, 80, 150, true], ['jitter', 15, 30, 60, true], ['loss', 0.5, 1, 2, true]]],
    ['Video Chatting', 'Video Chat', [['down', 5, 3, 1.5, false], ['up', 3, 1.5, 0.8, false], ['latency', 100, 150, 250, true],
                                      ['jitter', 30, 50, 100, true], ['loss', 0.5, 1, 3, true]]]
  ];
  var LEVELS = ['Poor', 'Average', 'Good', 'Great'];
  function quality(r) {
    return QUALITY.map(function (q) {
      var grades = [];
      for (var i = 0; i < q[2].length; i++) {
        var rule = q[2][i], v = r[rule[0]];
        if (v === null) { grades = []; break; }
        grades.push(rule[4] ? (v <= rule[1] ? 3 : v <= rule[2] ? 2 : v <= rule[3] ? 1 : 0)
                            : (v >= rule[1] ? 3 : v >= rule[2] ? 2 : v >= rule[3] ? 1 : 0));
      }
      return [q[0], q[1], grades.length ? LEVELS[Math.min.apply(null, grades)] : 'N/A'];
    });
  }
  function ratingColors() { return { Great: '#4DA3FF', Good: C.good, Average: C.ok, Poor: C.bad, 'N/A': C.muted }; }

  // made-up speed curve: ramp up, wobble around the average, a dip or two
  function curve(avg, spike) {
    var pts = [], n = 64 + Math.floor(Math.random() * 12), dip = Math.floor(rnd(20, n - 10));
    for (var i = 0; i < n; i++) {
      var v = avg * (1 + rnd(-0.09, 0.09));
      if (i < 7) v = avg * (i + 1) / 7 * rnd(0.85, 1.05);
      if (Math.abs(i - dip) < 3) v *= 0.72 + 0.08 * Math.abs(i - dip);
      if (spike && i < 3) v = avg * (2.4 - i * 0.6);
      pts.push(Math.max(0, v));
    }
    return pts;
  }

  function emptyResults(started) {
    var f = started ? 'Failed' : '--';
    return {
      started_at: started ? new Date() : null, finished_at: null, clock_synced: started ? 'yes' : 'unknown', complete: false,
      link_speed: '--', switch_name: started ? 'Not Found' : '--', switch_ip: started ? 'Not Advertised' : '--',
      switch_port: started ? 'Not Found' : '--', switch_vlan: started ? 'None / Untagged' : '--', switch_voice: started ? 'None' : '--',
      switch_proto: '--', speed_down: f, speed_up: f, speed_ping: f, ping_latency: f, ping_jitter: f, ping_loss: f,
      dns_queries: 0, dns_last_domain: started ? 'None' : '--', dns_server: started ? 'None' : '--', dns_time: f,
      switch_poe: started ? 'Unknown (no CDP/LLDP)' : '--', speed_rating: '--', log: {}
    };
  }
  function shortLink(text) {
    var s = num(text);
    if (s === null) return '';
    return (s >= 1000 ? g(s / 1000) + 'G' : g(s) + 'M') + (String(text).indexOf('half') >= 0 ? ' half' : '');
  }
  function summary(r) {
    var link = r.link_speed, s = num(link), down = num(r.speed_down);
    var found = ['Not Found', '--', NO_SWITCH].indexOf(r.switch_name) < 0;
    return [
      [('Link ' + shortLink(link)).trim(), s === null || (s >= 1000 && String(link).indexOf('half') < 0) ? C.good : C.ok],
      ['Switch', found ? C.good : C.ok],
      ['DNS', String(r.dns_time).indexOf('ms') >= 0 ? C.good : C.bad],
      ['Internet', down === null ? C.bad : r.speed_rating === 'Poor' ? C.ok : C.good]
    ];
  }
  function shortPort(p) {
    return p.replace('TenGigabitEthernet', 'Te').replace('TwoGigabitEthernet', 'Tw').replace('GigabitEthernet', 'Gi').replace('FastEthernet', 'Fa');
  }
  function recordColor(r) {
    if (!r.complete || !/^\d/.test(String(r.speed_down))) return C.bad;
    return r.speed_rating === 'Poor' ? C.bad : r.speed_rating === 'Fair' ? C.ok : C.good;
  }
  var DETAIL_GROUPS = [
    ['Switch', [['Switch', 'switch_name'], ['Port', 'switch_port'], ['VLAN', 'switch_vlan'], ['Voice VLAN', 'switch_voice'],
                ['PoE', 'switch_poe'], ['Link', 'link_speed'], ['Switch IP', 'switch_ip'], ['Found via', 'switch_proto']]],
    ['Network', [["Pi's IP", 'lan_ip'], ['Gateway', 'gateway'], ['DHCP server', 'dhcp_server'], ['Lease', 'lease']]],
    ['DNS', [['Server', 'dns_server'], ['Answer', 'dns_time']]],
    ['Speed', [['Download', 'speed_down'], ['Upload', 'speed_up'], ['Ping', 'ping_latency'], ['Jitter', 'ping_jitter'],
               ['Packet loss', 'ping_loss'], ['Rating', 'speed_rating'], ['Server', 'speed_server'], ['Public IP', 'public_ip'], ['ISP', 'isp']]]
  ];

  function fillDrop(r, d) {
    r.link_speed = d.link;
    r.lan_ip = d.ip; r.gateway = d.gw; r.dhcp_server = d.dhcp; r.lease = d.lease;
    if (d.lldp) for (var k in d.sw) r[k] = d.sw[k];
    else { r.switch_name = NO_SWITCH; r.switch_port = '--'; }
    r.dns_server = d.dns;
  }
  function fakeSpeed(r, d) {
    var down = rnd(d.down[0], d.down[1]), up = rnd(d.up[0], d.up[1]);
    r.speed_down = down.toFixed(1) + ' Mbps'; r.speed_up = up.toFixed(1) + ' Mbps';
    r.speed_ping = Math.round(rnd(d.lat[0], d.lat[1]) + 2) + ' ms'; r.speed_rating = speedRating(down);
    r.speed_server = d.server; r.public_ip = d.pub; r.isp = d.isp;
    r.speed_curves = { down: curve(down, false), up: curve(up, true) };
  }
  // a few old scans so History isn't empty
  function seedHistory() {
    var out = [], now = Date.now();
    [26, 49, 50, 73, 122, 146, 170, 194].forEach(function (hours, k) {
      var d = DROPS[k % 3], r = emptyResults(true);
      r.started_at = new Date(now - hours * 3600e3 - k * 431e3);
      r.finished_at = new Date(r.started_at.getTime() + 24e3);
      fillDrop(r, d);
      r.dns_time = Math.round(rnd(9, 30)) + ' ms'; r.dns_queries = 1 + Math.round(rnd(0, 6)); r.dns_last_domain = 'google.com';
      r.ping_latency = rnd(d.lat[0], d.lat[1]).toFixed(1) + ' ms'; r.ping_jitter = rnd(d.jit[0], d.jit[1]).toFixed(1) + ' ms'; r.ping_loss = d.loss + ' %';
      if (k === 2) { r.finished_at = new Date(r.started_at.getTime() + 9e3); r.ping_latency = r.ping_jitter = r.ping_loss = 'Failed'; }
      else { fakeSpeed(r, d); r.complete = true; }
      r.log = { Link: ['Link up: ' + d.link], Switch: ['Listening for the switch (CDP / LLDP)...', d.lldp ? 'Found ' + d.sw.switch_name : 'No managed switch found (router or plain switch)'] };
      out.push(r);
    });
    return out;
  }
  function seedWifiTests() {
    var now = Date.now();
    return [9, 7, 4, 2].map(function (days) {
      return { ssid: WIFI_NAME, started_at: new Date(now - days * 86400e3), speed_down: rnd(130, 175).toFixed(1) + ' Mbps', speed_up: rnd(28, 38).toFixed(1) + ' Mbps' };
    });
  }

  // ---- drawing (graph.py), in the app's own pixels ----
  function fmtVal(v) { return v === null ? 'N/A' : v >= 100 ? v.toFixed(0) : v >= 10 ? v.toFixed(1) : v.toFixed(2); }
  function prepCanvas(canvas, w, h, scale) {
    var ratio = (window.devicePixelRatio || 1) * scale, c = canvas.getContext('2d');
    canvas.width = Math.max(1, Math.round(w * ratio)); canvas.height = Math.max(1, Math.round(h * ratio));
    canvas.style.width = w + 'px'; canvas.style.height = h + 'px';
    c.setTransform(ratio, 0, 0, ratio, 0, 0);
    return c;
  }
  function text(c, s, x, y, pt, bold, color, align, base) {
    c.font = font(pt, bold); c.fillStyle = color; c.textAlign = align || 'left'; c.textBaseline = base || 'top'; c.fillText(s, x, y);
  }
  function line(c, x1, y1, x2, y2, color, dash) {
    c.strokeStyle = color; c.lineWidth = 1; c.setLineDash(dash || []);
    c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke(); c.setLineDash([]);
  }
  function lh(pt) { return pt * 4 / 3 * 1.17; }

  function bigValue(c, x, y, number, unit, size, center) {
    var small = Math.max(9, Math.floor(size / 3));
    c.font = font(size, true); var bw = c.measureText(number).width;
    c.font = font(small, true); var sw = unit ? c.measureText(unit).width + 4 : 0;
    var left = center ? x - (bw + sw) / 2 : x, base = y + size * 4 / 3 * 0.93;
    text(c, number, left, base, size, true, C.text, 'left', 'alphabetic');
    if (unit) text(c, unit, left + bw + 4, base, small, true, C.soft, 'left', 'alphabetic');
    return y + lh(size);
  }
  function speedChart(c, x, y, w, h, values, color, avg) {
    if (values.length < 2) {
      line(c, x, y + h - 0.5, x + w, y + h - 0.5, C.line);
      if (avg !== null) text(c, 'no live speed curve recorded', x + w / 2, y + h / 2, 9, false, C.muted, 'center', 'middle');
      return;
    }
    var sorted = values.slice().sort(function (a, b) { return a - b; });
    var top = Math.max(sorted[Math.floor(0.9 * (sorted.length - 1))], avg || 0) * 1.2 || 1;
    var pts = values.map(function (v, i) { return [x + i * w / (values.length - 1), y + h - 1 - Math.min(h - 2, v / top * (h - 2))]; });
    function trace() {
      c.beginPath(); c.moveTo(pts[0][0], pts[0][1]);
      for (var i = 1; i < pts.length - 1; i++) c.quadraticCurveTo(pts[i][0], pts[i][1], (pts[i][0] + pts[i + 1][0]) / 2, (pts[i][1] + pts[i + 1][1]) / 2);
      c.lineTo(pts[pts.length - 1][0], pts[pts.length - 1][1]);
    }
    var grad = c.createLinearGradient(0, y, 0, y + h);
    grad.addColorStop(0, blend(color, C.card, 0.35)); grad.addColorStop(1, blend(color, C.card, 0.98));
    trace(); c.lineTo(x + w, y + h); c.lineTo(x, y + h); c.closePath(); c.fillStyle = grad; c.fill();
    if (avg) {
      var ay = y + h - 1 - Math.min(h - 2, avg / top * (h - 2));
      line(c, x, ay, x + w, ay, C.muted, [4, 3]);
      if (ay + 15 <= y + h) text(c, 'average', x + 3, ay + 2, 8, false, C.muted);
      else text(c, 'average', x + 3, ay - 2, 8, false, C.muted, 'left', 'bottom');
    }
    trace(); c.strokeStyle = color; c.lineWidth = 2; c.lineJoin = 'round'; c.stroke();
  }
  function drawMetrics(canvas, results, curves, scale) {
    var w = canvas.parentNode.clientWidth - 8;
    if (w < 50) return;
    var down = num(results.speed_down), up = num(results.speed_up), lat = num(results.ping_latency),
        jit = num(results.ping_jitter), loss = num(results.ping_loss);
    var size = Math.max(26, Math.min(40, Math.floor(w / 13))), chartH = Math.max(64, Math.min(110, Math.floor(w / 6)));
    var height = 6 + 2 * (lh(11) + lh(size) + 2 + chartH + 12) + 6 + lh(10) + lh(22) + 10 + 10 + 24 + 52 + (results.speed_server ? 20 : 0) + 10;
    var c = prepCanvas(canvas, w, height, scale);
    c.fillStyle = C.card; c.fillRect(0, 0, w, height);
    var y = 6;
    [['Download', down, curves.down || [], DOWN_COLOR], ['Upload', up, curves.up || [], UP_COLOR]].forEach(function (s) {
      text(c, s[0], 12, y, 11, true, s[3]);
      var bottom = bigValue(c, 12, y + lh(11), fmtVal(s[1]), s[1] === null ? '' : 'Mbps', size);
      speedChart(c, 12, bottom + 2, w - 24, chartH, s[2], s[3], s[1]);
      y = bottom + 2 + chartH + 12;
    });
    line(c, 12, y - 4, w - 12, y - 4, C.line);
    y += 6;
    var stats = [['Latency', fmtVal(lat), lat === null ? '' : 'ms'], ['Jitter', fmtVal(jit), jit === null ? '' : 'ms'],
                 ['Packet Loss', loss === null ? 'N/A' : g(loss), loss === null ? '' : '%']];
    var col = w / 3, bottom = y;
    stats.forEach(function (s, k) {
      text(c, s[0], col * (k + 0.5), y, 10, true, C.text, 'center');
      bottom = bigValue(c, col * (k + 0.5), y + lh(10), s[1], s[2], 22, true);
    });
    y = bottom + 10;
    line(c, 12, y, w - 12, y, C.line);
    y += 10;
    text(c, 'Network Quality Score', 12, y, 11, true, C.text);
    y += 24;
    var rc = ratingColors();
    quality({ down: down, up: up, latency: lat, jitter: jit, loss: loss }).forEach(function (q, k) {
      var cx = col * (k + 0.5);
      text(c, col < 130 ? q[1] : q[0], cx, y, 10, false, C.soft, 'center');
      text(c, q[2], cx, y + lh(10), 15, true, rc[q[2]], 'center');
      if (k > 0) line(c, col * k, y, col * k, y + 42, C.line);
    });
    y += 52;
    if (results.speed_server) text(c, 'Server: ' + results.speed_server, 12, y + 4, 9, false, C.muted);
  }

  // past speed tests, one dot per test (graph.py draw_history_chart)
  function drawHistoryChart(canvas, tests, scale) {
    var width = canvas.parentNode.clientWidth - 12, height = 140;
    if (width < 50) return;
    var c = prepCanvas(canvas, width, height, scale);
    var left = 40, right = width - 8, top = 24, bottom = height - 30;
    var highest = Math.max.apply(null, tests.map(function (t) { return Math.max(t[0], t[1]); })) * 1.15 || 1;
    text(c, '● Download', left, 2, 9, true, DOWN_COLOR);
    text(c, '● Upload', left + 90, 2, 9, true, UP_COLOR);
    [0, highest / 2, highest].forEach(function (v) {
      var yy = bottom - v / highest * (bottom - top);
      line(c, left, yy, right, yy, C.line);
      text(c, v.toFixed(0), left - 4, yy, 8, false, C.muted, 'right', 'middle');
    });
    text(c, 'Mbps', 2, 2, 8, false, C.muted);
    text(c, 'each dot is one test', (left + right) / 2, bottom + 14, 8, false, C.muted, 'center');
    var step = (right - left) / Math.max(tests.length - 1, 1), month = '';
    tests.forEach(function (t, n) {
      var m = t[2].getFullYear() + '-' + t[2].getMonth();
      if (m !== month) {
        month = m;
        line(c, left + n * step, top, left + n * step, bottom, C.line, [2, 3]);
        text(c, MONTHS[t[2].getMonth()] + " '" + String(t[2].getFullYear()).slice(2), left + n * step, bottom + 3, 8, false, C.muted);
      }
    });
    [[0, DOWN_COLOR], [1, UP_COLOR]].forEach(function (s) {
      var pts = tests.map(function (t, n) { return [left + n * step, bottom - t[s[0]] / highest * (bottom - top)]; });
      if (pts.length > 1) {
        c.strokeStyle = s[1]; c.lineWidth = 2; c.beginPath();
        pts.forEach(function (p, i) { if (i) c.lineTo(p[0], p[1]); else c.moveTo(p[0], p[1]); });
        c.stroke();
      }
      pts.forEach(function (p) { c.fillStyle = s[1]; c.beginPath(); c.arc(p[0], p[1], 3, 0, 7); c.fill(); });
    });
  }

  // Wi-Fi channel map (graph.py draw_channel_chart)
  var BAND_AXES = { '2.4': [2397, 2497, [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13, 14]],
                    '5': [5140, 5850, [36, 44, 52, 60, 100, 108, 116, 124, 132, 140, 149, 157, 165]] };
  function channelFreq(ch, band) { return band === '2.4' ? (ch === 14 ? 2484 : 2407 + 5 * ch) : 5000 + 5 * ch; }
  function freqChannel(f) { return f === 2484 ? 14 : f < 3000 ? (f - 2407) / 5 : (f - 5000) / 5; }
  function widthMhz(t) { var m = /^\d+/.exec(t || ''); return m ? +m[0] : 20; }
  function bandAps(aps, band) {
    return aps.filter(function (ap) { return band === '2.4' ? ap.freq >= 2400 && ap.freq < 3000 : ap.freq >= 5000 && ap.freq < 5925; })
              .sort(function (a, b) { return b.signal - a.signal; });
  }
  function bestChannel(aps, band) {
    var choices = band === '2.4' ? [1, 6, 11] : [36, 40, 44, 48, 149, 153, 157, 161, 165];
    function crowd(ch) {
      var f = channelFreq(ch, band);
      return bandAps(aps, band).reduce(function (s, ap) {
        return s + (Math.abs((ap.center || ap.freq) - f) < widthMhz(ap.width) / 2 + 10 ? Math.max(0, ap.signal + 100) : 0);
      }, 0);
    }
    return choices.reduce(function (best, ch) { return crowd(ch) < crowd(best) ? ch : best; });
  }
  function apColor(rank) { return C.channels[rank % C.channels.length]; }
  function signalY(dbm, top, bottom) { dbm = Math.max(-100, Math.min(-30, dbm)); return bottom - (dbm + 100) / 70 * (bottom - top); }

  function drawChannels(app) {
    var canvas = app.$('[data-chan]'), wrap = canvas.parentNode;
    var width = wrap.clientWidth, height = wrap.clientHeight;
    if (width < 100 || height < 80) return;
    var c = prepCanvas(canvas, width, height, app.scale), band = app.band;
    c.fillStyle = C.card; c.fillRect(0, 0, width, height);
    var left = 34, right = width - 8, top = 18, bottom = height - 30;
    var axes = BAND_AXES[band], span = (axes[1] - axes[0]) / app.zoom;
    if (app.middle === null) app.middle = (axes[0] + axes[1]) / 2;
    app.middle = Math.max(axes[0] + span / 2, Math.min(axes[1] - span / 2, app.middle));
    var low = app.middle - span / 2, high = app.middle + span / 2;
    function fx(f) { return left + (f - low) / span * (right - left); }
    for (var dbm = -90; dbm <= -30; dbm += 10) {
      var yy = signalY(dbm, top, bottom);
      line(c, left, yy, right, yy, C.line);
      text(c, String(dbm), left - 4, yy, 8, false, C.muted, 'right', 'middle');
    }
    line(c, left, bottom, right, bottom, C.line);
    text(c, 'dBm', left - 4, 2, 8, true, C.muted, 'right');
    text(c, 'Channel', (left + right) / 2, bottom + 16, 8, true, C.muted, 'center');
    var labelled = axes[2];
    if (span < (axes[1] - axes[0]) / 1.5) {
      labelled = [];
      for (var ch = band === '2.4' ? 1 : 32; ch < (band === '2.4' ? 15 : 178); ch += band === '2.4' ? 1 : 4) labelled.push(ch);
    }
    labelled.forEach(function (ch) {
      var f = channelFreq(ch, band);
      if (f < low || f > high) return;
      line(c, fx(f), bottom, fx(f), bottom + 3, C.line);
      text(c, String(ch), fx(f), bottom + 4, 8, false, C.soft, 'center');
    });
    var inBand = bandAps(app.aps, band);
    app.shapes = [];
    if (!inBand.length) { text(c, 'No networks on ' + band + ' GHz', (left + right) / 2, (top + bottom) / 2, 11, false, C.muted, 'center', 'middle'); return; }
    var shapes = inBand.map(function (ap, rank) {
      return { rank: rank, ap: ap, color: apColor(rank), cx: fx(ap.center || ap.freq), peak: signalY(ap.signal, top, bottom),
               half: widthMhz(ap.width) / 2 / span * (right - left) };
    });
    function arch(s) {
      c.beginPath();
      for (var k = -14; k <= 14; k++) {
        var t = k / 14, px = Math.max(left, Math.min(right, s.cx + t * s.half)), py = s.peak + (bottom - s.peak) * t * t;
        if (k === -14) c.moveTo(px, py); else c.lineTo(px, py);
      }
    }
    c.save(); c.beginPath(); c.rect(left, 0, right - left, height); c.clip();
    shapes.slice().reverse().forEach(function (s) { arch(s); c.fillStyle = blend(s.color, C.card, 0.7); c.fill(); });
    shapes.slice().reverse().forEach(function (s) { arch(s); c.strokeStyle = s.color; c.lineWidth = s.ap.connected ? 3 : 2; c.stroke(); });
    c.restore();
    var placed = [], lineH = 14;
    shapes.forEach(function (s) {
      if (s.cx < left || s.cx > right || s.ap.ssid === '<hidden>') return;
      var name = s.ap.name || s.ap.ssid;
      if (name.length > 32) name = name.slice(0, 31) + '…';
      var tw = name.length * 7.5 + 6, lx = Math.max(left + tw / 2, Math.min(right - tw / 2, s.cx)), spot = null;
      [s.peak - 2, s.peak - 2 - lineH, s.peak - 2 - 2 * lineH, s.peak + lineH].some(function (ly) {
        var clash = placed.some(function (p) { return Math.abs(p[0] - lx) < (tw + p[2]) / 2 && Math.abs(p[1] - ly) < lineH; });
        if (ly >= top + lineH && !clash) { spot = ly; return true; }
        return false;
      });
      if (spot === null) return;
      placed.push([lx, spot, tw]);
      text(c, name, lx, spot, 9, true, s.color, 'center', 'bottom');
      s.label = [lx - tw / 2, spot - lineH, lx + tw / 2, spot];
    });
    app.shapes = shapes; app.chanBox = [left, right, bottom];
  }

  // ---- the app ----
  function App(root) {
    var self = this;
    this.root = root;
    this.base = root.getAttribute('data-base') || '';
    this.app = root.querySelector('[data-nf-app]');
    this.cableBtn = root.querySelector('[data-nf-cable]');
    this.toggleBtn = root.querySelector('[data-nf-toggle]');
    this.plugged = true;
    this.history = seedHistory();
    this.wifiTests = seedWifiTests();
    this.dropIndex = 0;
    this.scale = 1;
    this.theme = document.documentElement.getAttribute('data-theme') === 'light' ? 'light' : 'dark';
    C = THEMES[this.theme];
    this.build();

    function fit() {
      self.scale = self.app.parentNode.clientWidth / W;
      self.app.style.setProperty('--nf-s', self.scale);
      self.redraw();
    }
    fit();
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(this.app.parentNode);
    else window.addEventListener('resize', fit);
    this.cableBtn.addEventListener('click', function () { self.setPlugged(!self.plugged); });
    this.toggleBtn.addEventListener('click', function () { self.setPlugged(!self.plugged); });
    setInterval(function () { self.$('[data-clock]').textContent = clock(new Date()); }, 1000);

    // like the Pi, it boots to the start screen; tapping it opens the app
    this.off = 'start';
    this.startScreen();
  }
  App.prototype.$ = function (sel) { return this.app.querySelector(sel); };
  App.prototype.$$ = function (sel) { return Array.prototype.slice.call(this.app.querySelectorAll(sel)); };

  function seg(names, gos, cls) {
    return '<div class="nf-seg ' + (cls || '') + '" style="--n:' + names.length + '"><span class="nf-seg-blk"></span>' +
      names.map(function (n, k) { return '<button type="button" data-go="' + gos[k] + '">' + n + '</button>'; }).join('') + '</div>';
  }
  function pill(label, attr, cls) { return '<button type="button" class="nf-pill ' + (cls || '') + '" ' + attr + '>' + label + '</button>'; }
  function header(title, back, extra) {
    return '<div class="nf-head">' + pill('‹ Back', 'data-back="' + back + '"', 'nf-back') + '<h4 data-title>' + title + '</h4>' + (extra || '') + '</div>';
  }
  function card(title, rows, color) {
    return '<div class="nf-card"><h4' + (color ? ' style="color:' + color + '"' : '') + '>' + esc(title) + '</h4>' + rows.map(function (r) {
      return '<div class="nf-row"><b>' + esc(r[0]) + '</b><span' + (r[2] ? ' data-r="' + r[2] + '"' : '') + '>' + esc(r[1]) + '</span></div>';
    }).join('') + '</div>';
  }
  var SUMMARY_HTML = '<div class="nf-sum">' + SUMMARY_KEYS.map(function (k) { return '<button type="button" data-sum="' + k + '"></button>'; }).join('') + '</div>';

  App.prototype.build = function () {
    var self = this, logo = this.base + '/assets/images/notafluke/notafluke-logo.png';
    var steps = STEPS.map(function (s) { return '<span data-step>○ ' + s + '</span>'; }).join('');
    var resultCards = DETAIL_GROUPS.map(function (gr) {
      var rows = gr[1].map(function (r) { return [r[0], '--', r[1]]; });
      if (gr[0] === 'DNS') rows.push(['Lookups', '--', 'lookups']);
      return card(gr[0], rows);
    }).join('');
    var wifiSeg = function (on) { return seg(['Networks', 'Channels', 'Speed'], ['wifi', 'channels', 'wifi_speed'], 'on' + on); };
    var histSeg = function (on) { return seg(['Scans', 'Speed history'], ['history', 'speed_history'], 'on' + on); };
    var cableSeg = function (on) { return seg(['Results', 'Speed'], ['results', 'cable_speed'], 'on' + on); };
    this.app.innerHTML =
      '<div class="nf-top">' +
        '<button type="button" class="nf-logo" data-logo aria-label="Restart the test"><img src="' + logo + '" alt=""></button>' +
        '<div class="nf-addr"><span data-lan></span><span data-wip></span></div>' +
        '<div class="nf-tools"><span class="nf-clock" data-clock>' + clock(new Date()) + '</span>' +
          '<button type="button" class="nf-tb" data-theme-btn aria-label="Light or dark"></button></div>' +
        '<button type="button" class="nf-tb nf-x" data-exit aria-label="Exit">✕</button>' +
        '<div class="nf-exitc"><span class="nf-ver">v1.0</span>' + pill('Terminal', 'data-exit-to="terminal"', 'nf-pp') +
          pill('Start screen', 'data-exit-to="start"', 'nf-pp') +
          pill('<svg viewBox="0 0 24 24" width="15" height="15" aria-hidden="true"><path d="M12 3v9M7 6.3a7.5 7.5 0 1 0 10 0" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>', 'data-shutdown aria-label="Shut down"', 'nf-red') +
        '</div>' +
      '</div>' +
      '<div class="nf-mid"><div class="nf-views">' +
        '<section class="nf-view nf-scanner" data-view="scanner">' +
          '<div class="nf-statusbox"><div class="nf-status" data-status>WAITING FOR CABLE...</div></div>' +
          '<div class="nf-steps">' + steps + '</div>' +
          '<div class="nf-biglogo"><img src="' + logo + '" alt=""></div>' +
          '<div class="nf-loading"><p data-loading></p><div class="nf-trough"><span></span></div></div>' +
          '<div class="nf-info nf-mono"><pre data-info></pre></div>' +
        '</section>' +
        '<section class="nf-view" data-view="results">' + cableSeg(0) +
          '<div class="nf-scroll">' + SUMMARY_HTML +
            '<div class="nf-line"><span data-tested>Tested: --</span>' + pill('PDF', 'data-qr="results"') + pill('↻ Rescan', 'data-rescan', 'nf-wide') + '</div>' +
            resultCards +
          '</div></section>' +
        '<section class="nf-view" data-view="cable_speed">' + cableSeg(1) +
          '<div class="nf-scroll"><div class="nf-card"><h4>LAN speed</h4><canvas class="nf-graph" data-graph="cable"></canvas></div></div></section>' +
        '<section class="nf-view" data-view="log">' + header('', 'log') + '<div class="nf-scroll"><pre class="nf-log nf-mono" data-log></pre></div></section>' +
        '<section class="nf-view" data-view="share">' + header('Send to phone', 'share') +
          '<div class="nf-share"><canvas data-qrcanvas></canvas><div class="nf-side"><p data-share-msg></p>' +
            '<div data-share-ready><p>Scan it with your phone to get this scan as a PDF.</p>' +
            '<a class="nf-pill" target="_blank" rel="noopener" href="' + this.base + '/assets/media/notafluke/notafluke-sample-scan.pdf">Open it like a phone ›</a>' +
            '<small>Here it opens a sample PDF from a real scan.</small></div></div></div></section>' +
        '<section class="nf-view" data-view="wifi">' + wifiSeg(0) +
          '<div class="nf-line"><span data-wifi-status></span>' + pill('↻ Scan', 'data-wifi-scan', 'nf-scanbtn') + '</div>' +
          '<div class="nf-scroll" data-wifi-list></div></section>' +
        '<section class="nf-view" data-view="channels">' + wifiSeg(1) +
          '<div class="nf-chtop">' + pill('−', 'data-zoom="-1"') + pill('+', 'data-zoom="1"') + pill('2.4 GHz', 'data-band', 'nf-band') + pill('↻ Scan', 'data-wifi-scan', 'nf-scanbtn') + '</div>' +
          '<div class="nf-chstatus" data-ch-status></div>' +
          '<div class="nf-chwrap"><canvas data-chan></canvas></div>' +
          '<div class="nf-legend" data-legend></div></section>' +
        '<section class="nf-view" data-view="ap">' + header('Network info', 'ap') + '<div class="nf-scroll" data-apinfo></div></section>' +
        '<section class="nf-view" data-view="wifi_speed">' + wifiSeg(2) +
          '<div class="nf-line"><span class="nf-wrap" data-ws-status></span>' + pill('▶ Run', 'data-ws-run', 'nf-runbtn') + '</div>' +
          '<div class="nf-scroll"><div class="nf-card"><h4>Wi-Fi speed</h4><canvas class="nf-graph" data-graph="wifi"></canvas></div></div></section>' +
        '<section class="nf-view" data-view="history">' + histSeg(0) +
          '<div class="nf-hist" data-hist></div>' +
          '<div class="nf-nav">' + pill('‹ Newer', 'data-page="-1"') + '<span data-pages></span>' + pill('Older ›', 'data-page="1"') + '</div></section>' +
        '<section class="nf-view" data-view="speed_history">' + histSeg(1) + '<div class="nf-scroll" data-sh></div></section>' +
        '<section class="nf-view" data-view="detail">' + header('Scan detail', 'detail', pill('PDF', 'data-qr="detail"', 'nf-right')) +
          '<div class="nf-scroll" data-detail></div></section>' +
      '</div>' +
      '<div class="nf-arrows"><button type="button" class="nf-arrow" data-arrow="-1" aria-label="Scroll up">▲</button>' +
        '<button type="button" class="nf-arrow" data-arrow="1" aria-label="Scroll down">▼</button></div></div>' +
      seg(['LAN', 'Wi-Fi', 'History'], ['tab-cable', 'tab-wifi', 'tab-history'], 'nf-tabs') +
      '<div class="nf-ask" data-ask><p data-ask-q></p><div>' + pill('', 'data-ask-yes', 'nf-big') + pill('Cancel', 'data-ask-no', 'nf-big') + '</div></div>' +
      '<button type="button" class="nf-black" data-black></button>';

    this.results = emptyResults(false);
    this.curves = { down: [], up: [] };
    this.wsResults = {}; this.wsCurves = { down: [], up: [] };
    this.cableView = 'scanner'; this.view = 'scanner'; this.tab = 'cable';
    this.scanId = 0; this.scanning = false;
    this.aps = []; this.band = '2.4'; this.zoom = 1; this.middle = null; this.shapes = [];
    this.wifiScanning = false; this.wsRunning = false; this.wsDone = false;
    this.histPage = 0; this.pageSize = 4; this.infoLines = [];
    this.lanIp = null;
    this.setTheme(this.theme);

    this.app.addEventListener('click', function (e) {
      if (self.dragged) { self.dragged = false; return; }
      var t = e.target.closest('button');
      if (!t || !self.app.contains(t)) return;
      var go = t.getAttribute('data-go');
      if (go) {
        if (go === 'tab-cable') self.openCable();
        else if (go === 'tab-wifi') self.openWifi();
        else if (go === 'tab-history') self.openHistory();
        else if (go === 'wifi') self.show('wifi');
        else if (go === 'channels') self.openChannels();
        else if (go === 'wifi_speed') self.openWifiSpeed();
        else if (go === 'history') self.openHistory();
        else if (go === 'speed_history') self.openSpeedHistory();
        else self.show(go);
        return;
      }
      if (t.hasAttribute('data-back')) self.back(t.getAttribute('data-back'));
      else if (t.hasAttribute('data-sum')) self.showLog(t.getAttribute('data-sum'));
      else if (t.hasAttribute('data-qr')) self.openShare(t.getAttribute('data-qr'));
      else if (t.hasAttribute('data-rescan') || t.hasAttribute('data-logo')) self.ask('Restart the test?', 'Restart', function () { self.restartTest(); });
      else if (t.hasAttribute('data-wifi-scan')) self.wifiScan();
      else if (t.hasAttribute('data-band')) self.toggleBand();
      else if (t.hasAttribute('data-zoom')) { self.zoom = t.getAttribute('data-zoom') === '1' ? Math.min(8, self.zoom * 2) : Math.max(1, self.zoom / 2); drawChannels(self); }
      else if (t.hasAttribute('data-ws-run')) self.wifiSpeed();
      else if (t.hasAttribute('data-page')) self.page(+t.getAttribute('data-page'));
      else if (t.hasAttribute('data-ap')) self.showAp(self.aps[+t.getAttribute('data-ap')], null, 'wifi');
      else if (t.hasAttribute('data-leg')) { var s = self.shapes[+t.getAttribute('data-leg')]; self.showAp(s.ap, s.color, 'channels'); }
      else if (t.hasAttribute('data-rec')) self.showDetail(self.history[+t.getAttribute('data-rec')]);
      else if (t.hasAttribute('data-theme-btn')) self.setTheme(self.theme === 'dark' ? 'light' : 'dark');
      else if (t.hasAttribute('data-exit')) self.exitPressed();
      else if (t.hasAttribute('data-exit-to')) self.exitTo(t.getAttribute('data-exit-to'));
      else if (t.hasAttribute('data-shutdown')) { self.disarmExit(); self.ask('Shut down the Pi?', 'Shut down', function () { self.exitTo('off'); }, C.bad); }
      else if (t.hasAttribute('data-ask-yes')) { var fn = self.askYes; self.closeAsk(); if (fn) fn(); }
      else if (t.hasAttribute('data-ask-no')) self.closeAsk();
      else if (t.hasAttribute('data-black')) self.blackTapped();
    });

    // tap an arch on the channel map
    this.$('[data-chan]').addEventListener('click', function (e) {
      if (self.chanDragged) { self.chanDragged = false; return; }
      var r = this.getBoundingClientRect(), x = (e.clientX - r.left) / self.scale, y = (e.clientY - r.top) / self.scale;
      for (var i = 0; i < self.shapes.length; i++) {
        var s = self.shapes[i], t = (x - s.cx) / s.half;
        var inArch = Math.abs(t) <= 1 && y >= s.peak + (self.chanBox[2] - s.peak) * t * t - 4 && y <= self.chanBox[2];
        var onLabel = s.label && x >= s.label[0] && x <= s.label[2] && y >= s.label[1] && y <= s.label[3];
        if (inArch || onLabel) { self.showAp(s.ap, s.color, 'channels'); return; }
      }
    });
    // drag sideways on the channel map when zoomed in
    var cd = null;
    this.$('[data-chan]').addEventListener('pointerdown', function (e) { cd = { x: e.clientX, moved: false }; });
    window.addEventListener('pointermove', function (e) {
      if (!cd || self.zoom === 1) return;
      var dx = (e.clientX - cd.x) / self.scale;
      if (!cd.moved && Math.abs(dx) < 10) return;
      cd.moved = true;
      var axes = BAND_AXES[self.band], w = self.$('[data-chan]').clientWidth;
      self.middle -= dx / w * (axes[1] - axes[0]); cd.x = e.clientX;
      drawChannels(self);
    });
    window.addEventListener('pointerup', function () { if (cd && cd.moved) self.chanDragged = true; cd = null; });

    // hold an arrow to keep scrolling
    this.$$('[data-arrow]').forEach(function (a) {
      var dir = +a.getAttribute('data-arrow'), job = null;
      function stop() { a.classList.remove('down'); clearTimeout(job); clearInterval(job); job = null; }
      a.addEventListener('pointerdown', function (e) {
        e.preventDefault(); a.classList.add('down');
        if (self.view === 'history') { self.page(dir); return; }
        self.scrollBy(dir * 4);
        job = setTimeout(function () { job = setInterval(function () { self.scrollBy(dir); }, 15); }, 300);
      });
      a.addEventListener('pointerup', stop); a.addEventListener('pointerleave', stop); a.addEventListener('pointercancel', stop);
    });

    // drag a page to scroll it (twice the finger, like the Pi). Swipe up / down flips History pages
    var drag = null;
    this.app.addEventListener('pointerdown', function (e) {
      if (e.target.closest('[data-chan], .nf-arrow')) return;
      var area = e.target.closest('.nf-scroll');
      var hist = e.target.closest('[data-view="history"]');
      if (!area && !hist) return;
      if (area && e.pointerType !== 'mouse') return;   // phones scroll natively
      drag = { area: area, hist: !!hist, y: e.clientY, y0: e.clientY, moved: false };
    });
    window.addEventListener('pointermove', function (e) {
      if (!drag) return;
      var dy = (e.clientY - drag.y) / self.scale;
      if (!drag.moved && Math.abs((e.clientY - drag.y0) / self.scale) > 14) drag.moved = true;
      if (drag.moved && drag.area) { drag.area.scrollTop -= dy * 2; drag.y = e.clientY; }
    });
    window.addEventListener('pointerup', function (e) {
      if (!drag) return;
      var moved = (e.clientY - drag.y0) / self.scale;
      if (drag.hist && Math.abs(moved) > 50) { self.page(moved < 0 ? 1 : -1); drag.moved = true; }
      if (drag.moved) { self.dragged = true; setTimeout(function () { self.dragged = false; }, 0); }
      drag = null;
    });

    this.show('scanner', true);
    this.updateScanner('WAITING FOR CABLE...', 'ok', -1);
  };

  App.prototype.setTheme = function (theme) {
    this.theme = theme; C = THEMES[theme];
    var map = { bg: C.bg, card: C.card, bar: C.bar, accent: C.accent, text: C.text, muted: C.muted, soft: C.soft,
                line: C.line, pressed: C.pressed, on: C.on, good: C.good, ok: C.ok, bad: C.bad, shadow: C.shadow };
    for (var k in map) this.app.style.setProperty('--nf-' + k, map[k]);
    this.app.setAttribute('data-theme', theme);
    this.$('[data-theme-btn]').textContent = theme === 'dark' ? '☀' : '☾';
    this.refreshIp();
    if (this.cableView === 'results') this.fillResults();
    if (this.aps.length) this.renderWifi();
    if (this.view === 'history') this.renderHistory();
    if (this.view === 'speed_history') this.openSpeedHistory(true);
    if (this.view === 'detail' && this.detailRecord) this.showDetail(this.detailRecord, true);
    if (this.view === 'share') this.drawQr();
    if (this.scannerState) this.updateScanner.apply(this, this.scannerState);
    this.redraw();
  };

  App.prototype.section = function (view) { return this.$('[data-view="' + (SECTION[view] || view) + '"]'); };
  App.prototype.show = function (view, instant) {
    var self = this, old = this.section(this.view), sec = this.section(view), oldTab = this.tab;
    var dir = (SLIDE_ORDER[view] !== undefined ? SLIDE_ORDER[view] : -1) - (SLIDE_ORDER[this.view] !== undefined ? SLIDE_ORDER[this.view] : -1);
    var slide = !instant && old !== sec && SLIDE_ORDER[view] !== undefined && SLIDE_ORDER[this.view] !== undefined;
    clearTimeout(this.slideJob);
    this.$$('.nf-view').forEach(function (v) { if (v !== sec && v !== (slide ? old : null)) { v.classList.remove('on'); v.style.transform = ''; v.style.zIndex = ''; } });
    sec.classList.add('on');
    if (slide) {
      sec.style.transition = 'none'; sec.style.zIndex = 2;
      sec.style.transform = 'translateX(' + (dir > 0 ? 100 : -100) + '%)';
      void sec.offsetWidth;
      sec.style.transition = ''; sec.style.transform = 'translateX(0)';
      this.slideJob = setTimeout(function () { old.classList.remove('on'); sec.style.zIndex = ''; }, 120);
    } else { sec.style.transform = ''; sec.style.zIndex = ''; }
    this.view = view;
    this.tab = VIEW_TAB[view];
    if (oldTab !== this.tab || instant) this.moveTabs();
    this.refreshIp();
    var sc = sec.querySelector('.nf-scroll');
    if (sc && ['cable_speed', 'ap', 'detail', 'log_cable', 'log_history', 'speed_history'].indexOf(view) >= 0) sc.scrollTop = 0;
    if (view === 'cable_speed' || view === 'wifi_speed') this.redraw();
    if (view === 'channels') requestAnimationFrame(function () { drawChannels(self); });
  };
  App.prototype.moveTabs = function () {
    var bar = this.$('.nf-tabs'), k = TABS.indexOf(this.tab);
    bar.style.setProperty('--p', k);
    bar.setAttribute('data-p', k);
    this.$$('.nf-tabs button').forEach(function (b, i) { b.classList.toggle('on', i === k); });
  };
  App.prototype.scrollBy = function (units) {
    var sc = this.section(this.view).querySelector('.nf-scroll');
    if (sc) sc.scrollTop += units * 6;
  };
  App.prototype.redraw = function () {
    if (this.view === 'cable_speed') drawMetrics(this.$('[data-graph="cable"]'), this.results, this.curves, this.scale);
    if (this.view === 'wifi_speed') drawMetrics(this.$('[data-graph="wifi"]'), this.wsResults, this.wsCurves, this.scale);
    if (this.view === 'channels') drawChannels(this);
    if (this.view === 'speed_history') this.drawSpeedHistory();
    if (this.view === 'share') this.drawQr();
  };

  // the address for the tab you're on is lit up: green with an IP, red without
  App.prototype.refreshIp = function () {
    var lan = this.$('[data-lan]'), wip = this.$('[data-wip]');
    lan.textContent = this.lanIp ? 'LAN  ' + this.lanIp : this.plugged ? 'LAN  no IP (no DHCP)' : 'LAN  unplugged';
    wip.textContent = 'Wi-Fi  ' + WIFI_IP;
    lan.style.color = this.tab === 'cable' ? (this.lanIp ? C.good : C.bad) : C.muted;
    wip.style.color = this.tab === 'wifi' ? C.good : C.muted;
  };

  // ---- cable ----
  App.prototype.setPlugged = function (on) {
    var self = this;
    this.plugged = on;
    this.root.classList.toggle('unplugged', !on);
    this.cableBtn.setAttribute('aria-label', on ? 'Ethernet cable, plugged in. Click to unplug it.' : 'Ethernet cable, unplugged. Click to plug it in.');
    this.toggleBtn.textContent = on ? 'Unplug the cable' : 'Plug the cable in';
    if (!on) { this.lanIp = null; }
    if (this.off === 'start') this.startScreen();
    if (this.off) return;
    this.refreshIp();
    if (!on) {
      if (this.scanning) { this.finish(false); this.scanning = false; this.scanId++; this.waiting(); }
      // finished results stay up, the top bar shows the cable is out
    } else {
      setTimeout(function () { if (self.plugged && !self.scanning && !self.off) self.scan(); }, 500);
    }
  };
  App.prototype.waiting = function () {
    this.stopLoading();
    this.cableView = 'scanner';
    if (this.tab === 'cable' && this.view !== 'scanner') this.show('scanner');
    this.updateScanner('WAITING FOR CABLE...', 'ok', -1);
  };
  App.prototype.openCable = function () { this.show(this.cableView === 'results' ? 'results' : 'scanner'); };

  App.prototype.updateScanner = function (status, color, step) {
    if (!this.scannerState || this.scannerState[2] !== step) { this.infoLines = []; this.$('[data-info]').textContent = ''; }
    this.scannerState = [status, color, step];
    var s = this.$('[data-status]'); s.textContent = status; s.style.color = C[color];
    this.section('scanner').classList.toggle('waiting', step === -1);
    this.$$('[data-step]').forEach(function (el, k) {
      el.textContent = (k < step ? '✓ ' : k === step ? '● ' : '○ ') + STEPS[k];
      el.style.color = k < step ? C.good : k === step ? C.accent : C.muted;
    });
  };
  App.prototype.startLoading = function (msg) { this.$('[data-loading]').textContent = msg; this.section('scanner').classList.add('loading'); };
  App.prototype.stopLoading = function () { this.section('scanner').classList.remove('loading'); };
  // one line under the steps, also saved with the scan for its log
  App.prototype.info = function (line, part) {
    (this.results.log[part] = this.results.log[part] || []).push(line);
    var shown = line.replace(/^\d+ bytes from |, time \d+ms$/g, '').replace('icmp_seq=', 'seq=');
    var box = this.$('.nf-info'), letters = Math.max(30, Math.floor((box.clientWidth - 10) / 9.63));
    var lines = Math.max(4, Math.floor(box.clientHeight / 19.5));
    this.infoLines = this.infoLines.concat([shown.slice(0, letters)]).slice(-lines);
    this.$('[data-info]').textContent = this.infoLines.join('\n');
  };
  App.prototype.finish = function (complete) {
    this.results.finished_at = new Date();
    this.results.complete = complete;
    var copy = {};
    for (var k in this.results) copy[k] = this.results[k];
    this.history.unshift(copy);
    if (this.view === 'history') this.renderHistory();
  };

  App.prototype.scan = async function () {
    var self = this, id = ++this.scanId;
    function alive() { return id === self.scanId && self.plugged && !self.off; }
    var d = DROPS[this.dropIndex++ % DROPS.length], testing = 'TESTING NETWORK...';
    this.scanning = true;
    this.results = emptyResults(true);
    this.results.link_speed = d.link;
    this.curves = { down: [], up: [] };
    this.stopLoading();
    this.cableView = 'scanner';
    if (this.tab === 'cable' && this.view !== 'scanner') this.show('scanner');
    setTimeout(function () { if (alive()) { self.lanIp = d.ip; self.refreshIp(); } }, 1500);

    // 1. switch: lldpd usually has it right away. No STP/CDP/LLDP in 6 s = router or plain switch
    this.updateScanner(testing, 'text', 0);
    this.info('Link up: ' + d.link, 'Link');
    this.info('Listening for the switch (CDP / LLDP)...', 'Switch');
    await sleep(d.lldp ? rnd(1500, 3500) : 6000);
    if (!alive()) return;
    fillDrop(this.results, d);
    if (d.lldp) {
      this.info('Found ' + d.sw.switch_name, 'Switch');
      this.info('Port ' + d.sw.switch_port + '   VLAN ' + d.sw.switch_vlan, 'Switch');
    } else this.info('No managed switch found (router or plain switch)', 'Switch');
    await sleep(2500);
    if (!alive()) return;

    // 2. DHCP info and DNS: one lookup, then 3 s of listening
    this.updateScanner(testing, 'text', 1);
    var r = this.results;
    [["Pi's IP", d.ip], ['Gateway', d.gw], ['DHCP server', d.dhcp], ['Lease', d.lease]].forEach(function (p) { self.info(p[0] + ': ' + p[1], 'DNS'); });
    await sleep(500); if (!alive()) return;
    this.info("Pi's address: " + d.ip, 'DNS');
    this.info('DNS from the network: ' + d.dns, 'DNS');
    this.info('Asking ' + d.dns + ' for google.com...', 'DNS');
    await sleep(400); if (!alive()) return;
    r.dns_time = Math.round(rnd(9, 28)) + ' ms';
    this.info('Answered in ' + r.dns_time, 'DNS');
    this.info('Listening for other DNS lookups on the port...', 'DNS');
    await sleep(3000); if (!alive()) return;
    r.dns_queries = 1 + Math.floor(rnd(0, 5)); r.dns_last_domain = 'google.com';
    this.info('Lookups seen: ' + r.dns_queries, 'DNS');
    await sleep(300); if (!alive()) return;

    // 3. 20 pings to 1.1.1.1, 0.2 s apart
    this.updateScanner(testing, 'text', 2);
    var times = [], lost = 0, lat = rnd(d.lat[0], d.lat[1]), jit = rnd(d.jit[0], d.jit[1]);
    this.info('PING 1.1.1.1 (1.1.1.1) from ' + d.ip + ' eth0: 56(84) bytes of data.', 'Internet');
    for (var i = 1; i <= 20; i++) {
      await sleep(200);
      if (!alive()) return;
      if (d.loss && i === 11) { lost++; this.info('no answer yet for icmp_seq=' + i, 'Internet'); continue; }
      var t = Math.max(1, lat + rnd(-jit, jit) * 1.4);
      times.push(t);
      this.info('64 bytes from 1.1.1.1: icmp_seq=' + i + ' ttl=57 time=' + t.toFixed(1) + ' ms', 'Internet');
    }
    var avg = times.reduce(function (a, b) { return a + b; }, 0) / times.length, j = 0;
    for (var n = 1; n < times.length; n++) j += Math.abs(times[n] - times[n - 1]);
    j /= times.length - 1;
    this.info('--- 1.1.1.1 ping statistics ---', 'Internet');
    this.info('20 packets transmitted, ' + (20 - lost) + ' received, ' + lost * 5 + '% packet loss, time 3806ms', 'Internet');
    this.info('rtt min/avg/max/mdev = ' + Math.min.apply(null, times).toFixed(3) + '/' + avg.toFixed(3) + '/' + Math.max.apply(null, times).toFixed(3) + '/' + (j * 0.8).toFixed(3) + ' ms', 'Internet');
    r.ping_latency = avg.toFixed(1) + ' ms'; r.ping_jitter = j.toFixed(1) + ' ms'; r.ping_loss = g(lost * 5) + ' %';
    await sleep(900); if (!alive()) return;

    // 4. speed test with the loading bar
    this.updateScanner(testing, 'text', 3);
    var steps = [['Connecting to closest server...', 1500], ['Testing with ' + d.server, 900],
                 ['Testing Download Speed...', 4200], ['Testing Upload Speed...', 3800]];
    for (var s = 0; s < steps.length; s++) {
      (r.log.Internet = r.log.Internet || []).push(steps[s][0]);
      this.startLoading(steps[s][0]);
      await sleep(steps[s][1]);
      if (!alive()) return;
    }
    fakeSpeed(r, d);
    r.log.Internet.push('Download ' + r.speed_down + ', upload ' + r.speed_up);
    this.curves = r.speed_curves;

    // 5. results, and a Wi-Fi scan in the background so the QR is ready
    this.scanning = false;
    this.finish(true);
    this.updateScanner('DONE', 'good', 4);
    this.showResults();
    this.wifiScan();
  };

  App.prototype.fillResults = function () {
    var r = this.results;
    this.$$('[data-view="results"] [data-sum]').forEach(function (el, k) { var s = summary(r)[k]; el.textContent = '● ' + s[0]; el.style.color = s[1]; });
    this.$('[data-tested]').textContent = 'Tested ' + fmtShort(r.finished_at) + (r.clock_synced !== 'yes' ? ' (clock off)' : '');
    this.$('[data-rescan]').textContent = '↻ Rescan';
    this.$$('[data-view="results"] [data-r]').forEach(function (el) {
      var key = el.getAttribute('data-r');
      el.textContent = key === 'lookups' ? r.dns_queries + '  (last: ' + r.dns_last_domain + ')' : r[key] === undefined ? '--' : r[key];
    });
  };
  App.prototype.showResults = function () {
    this.stopLoading();
    this.fillResults();
    this.cableView = 'results';
    if (this.tab === 'cable') { this.show('results'); this.$('[data-view="results"] .nf-scroll').scrollTop = 0; }
  };
  App.prototype.restartTest = function () {
    var self = this;
    if (!this.plugged) return;
    if (this.cableView === 'results') this.$('[data-rescan]').textContent = 'Starting...';
    if (this.scanning) { this.scanId++; this.scanning = false; }
    setTimeout(function () { if (self.plugged && !self.scanning && !self.off) self.scan(); }, 500);
  };

  // ---- dialogs, step logs, QR ----
  App.prototype.ask = function (q, yes, fn, color) {
    this.$('[data-ask-q]').textContent = q;
    this.$('[data-ask-yes]').textContent = yes;
    this.askYes = fn;
    var box = this.$('[data-ask]'); box.style.borderColor = color || C.accent; box.classList.add('on');
  };
  App.prototype.closeAsk = function () { this.askYes = null; this.$('[data-ask]').classList.remove('on'); };
  App.prototype.showLog = function (key) {
    var rec = this.view === 'detail' ? this.detailRecord : this.results;
    var lines = (rec.log || {})[key];
    this.$('[data-view="log"] [data-title]').textContent = key + ' log';
    this.$('[data-log]').textContent = (lines && lines.length ? lines : ['Nothing saved for this part (older scan)']).join('\n');
    this.logFrom = this.view;
    this.show(this.view === 'detail' ? 'log_history' : 'log_cable');
  };
  App.prototype.back = function (where) {
    if (where === 'log' || where === 'share') this.show(this.logFrom === 'detail' ? 'detail' : 'results');
    else if (where === 'ap') this.show(this.apBack);
    else if (where === 'detail') this.show('history');
  };
  App.prototype.openShare = function (from) {
    var self = this;
    this.logFrom = from;
    this.qrReady = false;
    this.show(from === 'detail' ? 'share_history' : 'share_cable');
    this.$('[data-share-msg]').textContent = 'Making the PDF...';
    this.drawQr();
    setTimeout(function () { self.qrReady = true; self.$('[data-share-msg]').textContent = ''; self.drawQr(); }, 1100);
  };
  App.prototype.drawQr = function () {
    var canvas = this.$('[data-qrcanvas]'), body = canvas.parentNode;
    var size = Math.max(60, Math.min(body.clientWidth * 0.5, body.clientHeight - 16));
    this.$('[data-share-ready]').style.display = this.qrReady ? '' : 'none';
    var c = prepCanvas(canvas, size, size, this.scale);
    c.fillStyle = '#fff'; c.fillRect(0, 0, size, size);
    if (!this.qrReady) return;
    var cell = size / QR.length;
    c.fillStyle = '#000';
    QR.forEach(function (row, y) { for (var x = 0; x < row.length; x++) if (row[x] === '1') c.fillRect(x * cell, y * cell, cell + 0.4, cell + 0.4); });
  };

  // ---- Wi-Fi ----
  function level(dbm) { return dbm >= -60 ? 3 : dbm >= -70 ? 2 : dbm >= -80 ? 1 : 0; }
  var SIGNAL_WORDS = ['Weak', 'Fair', 'Good', 'Excellent'];
  function signalColor(dbm) { return [C.bad, '#FFA500', C.ok, C.good][level(dbm)]; }
  function bandName(f) { return f < 3000 ? '2.4 GHz' : f < 5925 ? '5 GHz' : '6 GHz'; }
  function distance(dbm, f) {
    var m = Math.pow(10, (20 - dbm - (20 * Math.log10(f) - 27.55)) / 33);
    return '~' + (m < 10 ? Math.round(m * 10) / 10 : Math.round(m)) + ' m';
  }
  App.prototype.openWifi = function () {
    if (this.view === 'wifi_speed' || this.view === 'channels') return;
    this.show('wifi');
    this.$('[data-wifi-list]').scrollTop = 0;
    this.wifiScan();
  };
  App.prototype.openChannels = function () {
    this.show('channels');
    if (!this.aps.length && !this.wifiScanning) this.wifiScan();
  };
  App.prototype.wifiScan = function () {
    var self = this;
    if (this.wifiScanning) return;
    this.wifiScanning = true;
    this.$$('.nf-scanbtn').forEach(function (b) { b.textContent = 'Scanning...'; });
    this.$('[data-wifi-status]').textContent = 'Looking for networks...';
    this.$('[data-ch-status]').textContent = 'Looking for networks...';
    setTimeout(function () {
      self.wifiScanning = false;
      self.$$('.nf-scanbtn').forEach(function (b) { b.textContent = '↻ Scan'; });
      APS.forEach(function (ap) { ap.signal = Math.max(-90, Math.min(-40, ap.signal + Math.round(rnd(-2, 2)))); });
      var counts = {}, totals = {};
      self.aps = APS.map(function (ap) { var c = {}; for (var k in ap) c[k] = ap[k]; return c; })
        .sort(function (a, b) { return b.signal - a.signal; });
      self.aps.forEach(function (ap) { totals[ap.ssid] = (totals[ap.ssid] || 0) + 1; });
      self.aps.forEach(function (ap) {
        ap.name = ap.ssid;
        if (totals[ap.ssid] > 1 && ap.ssid !== '<hidden>') { counts[ap.ssid] = (counts[ap.ssid] || 0) + 1; ap.name = ap.ssid + ' (' + counts[ap.ssid] + ')'; }
      });
      self.wifiStamp = hm(new Date());
      self.renderWifi();
      if (self.view === 'channels') drawChannels(self);
    }, 3800);
  };
  App.prototype.renderWifi = function () {
    var self = this;
    this.$('[data-wifi-status]').textContent = this.aps.length + ' networks at ' + this.wifiStamp;
    this.$('[data-wifi-list]').innerHTML = this.aps.map(function (ap, i) {
      var lv = level(ap.signal);
      return '<button type="button" class="nf-ap" data-ap="' + i + '"><span class="bars nf-mono" style="color:' + signalColor(ap.signal) + '">' +
        ('▂▄▆█'.slice(0, lv + 1) + '    ').slice(0, 4) + '</span><span class="name">' + esc(ap.name + (ap.connected ? '  (Pi)' : '')) +
        '</span><span class="meta">' + bandName(ap.freq) + '  ' + (ap.security === 'OPEN' ? 'open' : 'locked') + '</span></button>';
    }).join('');
    var inBand = bandAps(this.aps, this.band);
    this.$('[data-ch-status]').textContent = inBand.length + ' on ' + this.band + ' GHz at ' + this.wifiStamp + ', best channel ' + bestChannel(this.aps, this.band);
    var spot = 0;
    this.$('[data-legend]').innerHTML = inBand.map(function (ap, rank) {
      if (ap.ssid === '<hidden>' || spot >= 9) return '';
      spot++;
      return '<button type="button" data-leg="' + rank + '" style="color:' + apColor(rank) + '">● ' + esc(ap.name) + '</button>';
    }).join('');
    if (this.view === 'channels') drawChannels(this);
    // shapes are needed for legend taps even before the map is drawn
    this.shapes = inBand.map(function (ap, rank) { return { ap: ap, color: apColor(rank), cx: -1e9, half: 1, peak: 0 }; });
    if (this.view === 'channels') drawChannels(this);
  };
  App.prototype.toggleBand = function () {
    this.band = this.band === '2.4' ? '5' : '2.4';
    this.zoom = 1; this.middle = null;
    this.$('[data-band]').textContent = this.band + ' GHz';
    if (this.aps.length) this.renderWifi();
    drawChannels(this);
  };
  App.prototype.showAp = function (ap, color, from) {
    var rows = [
      ['Signal', SIGNAL_WORDS[level(ap.signal)] + ' (' + ap.signal + ' dBm)'],
      ['Distance', distance(ap.signal, ap.freq) + ' (rough)'],
      ['Band', bandName(ap.freq) + ', channel ' + freqChannel(ap.freq)],
      ['Security', ap.security === 'OPEN' ? 'Open (no password)' : 'Locked (' + ap.security + ')'],
      ['Wi-Fi type', ap.standard], ['Devices on it', ap.clients], ['Channel busy', ap.busy], ['MAC', ap.bssid]
    ];
    if (ap.connected) rows.push(['', 'The Pi is connected to this one']);
    this.$('[data-apinfo]').innerHTML = card(ap.name || ap.ssid, rows, color);
    this.apBack = from;
    this.show('ap');
  };
  App.prototype.openWifiSpeed = function () {
    this.show('wifi_speed');
    if (!this.wsDone) this.wifiSpeed();
  };
  App.prototype.wsStatus = function (t, color) { var el = this.$('[data-ws-status]'); el.textContent = t; el.style.color = color || C.accent; };
  App.prototype.wifiSpeed = async function () {
    if (this.wsRunning) return;
    if (this.plugged) { this.wsStatus('Unplug the cable to test Wi-Fi', C.bad); return; }
    this.wsRunning = true; this.wsDone = true;
    this.$('[data-ws-run]').textContent = 'Testing...';
    var name = WIFI_NAME, r = {};
    var steps = [[': checking ping...', 4000], [': Connecting to closest server...', 1500], [': Testing with Comcast (Philadelphia, PA)', 900],
                 [': Testing Download Speed...', 4000], [': Testing Upload Speed...', 3600]];
    for (var s = 0; s < steps.length; s++) { this.wsStatus(name + steps[s][0]); await sleep(steps[s][1]); }
    var down = rnd(130, 175), up = rnd(28, 40);
    r.speed_down = down.toFixed(1) + ' Mbps'; r.speed_up = up.toFixed(1) + ' Mbps';
    r.ping_latency = rnd(18, 27).toFixed(1) + ' ms'; r.ping_jitter = rnd(3, 8).toFixed(1) + ' ms'; r.ping_loss = '0 %';
    r.speed_server = 'Comcast (Philadelphia, PA)';
    this.wsResults = r;
    this.wsCurves = { down: curve(down, false), up: curve(up, true) };
    this.wifiTests.push({ ssid: name, started_at: new Date(), speed_down: r.speed_down, speed_up: r.speed_up });
    this.wsStatus(name + ', excellent signal, tested ' + hm(new Date()), C.muted);
    this.wsRunning = false;
    this.$('[data-ws-run]').textContent = '▶ Run';
    this.redraw();
  };

  // ---- History ----
  App.prototype.openHistory = function () {
    this.histPage = 0;
    this.show('history');
    this.renderHistory();
    var rows = this.$$('[data-hist] .nf-hrow'), box = this.$('[data-hist]');
    if (rows.length) {
      var fits = Math.max(1, Math.floor(box.clientHeight / (rows[0].offsetHeight + 4)));
      if (fits !== this.pageSize) { this.pageSize = fits; this.renderHistory(); }
    }
  };
  App.prototype.renderHistory = function () {
    var size = this.pageSize, total = this.history.length, pages = Math.ceil(total / size), start = this.histPage * size;
    this.$('[data-hist]').innerHTML = this.history.slice(start, start + size).map(function (r, k) {
      var color = recordColor(r), down = String(r.speed_down).replace(' Mbps', '');
      var name = String(r.switch_name), port = shortPort(String(r.switch_port));
      if (port !== '--' && port !== 'Not Found') name += '  ' + port;
      var when = fmtShort(r.started_at) + (r.complete ? '' : '   cut short');
      return '<button type="button" class="nf-hrow" data-rec="' + (start + k) + '"><i style="background:' + color + '"></i>' +
        '<span class="mid"><b>' + esc(name) + '</b><small>' + when + '</small></span>' +
        '<span class="spd" style="color:' + color + '">' + esc(down) + '</span><small class="unit">' + (/^\d/.test(down) ? 'Mbps' : '') + '</small></button>';
    }).join('') || '<p class="nf-empty">No scans logged yet</p>';
    this.$('[data-pages]').textContent = total ? 'Page ' + (this.histPage + 1) + ' of ' + pages : '';
  };
  App.prototype.page = function (dir) {
    if (this.view !== 'history') return;
    var next = this.histPage + dir;
    if (next < 0 || next * this.pageSize >= this.history.length) return;
    this.histPage = next; this.renderHistory();
  };
  App.prototype.speedGroups = function () {
    var groups = {}, order = [];
    [['LAN', this.history, 'switch_name'], ['Wi-Fi', this.wifiTests, 'ssid']].forEach(function (src) {
      var list = src[0] === 'LAN' ? src[1].slice().reverse() : src[1];
      list.forEach(function (r) {
        var down = num(r.speed_down);
        if (down === null) return;
        var title = src[0] + '  ' + r[src[2]];
        if (!groups[title]) { groups[title] = []; order.push(title); }
        groups[title].push([down, num(r.speed_up) || 0, r.started_at]);
      });
    });
    return order.map(function (t) { return [t, groups[t]]; });
  };
  App.prototype.openSpeedHistory = function (keep) {
    var groups = this.speedGroups();
    this.$('[data-sh]').innerHTML = groups.map(function (gr, k) {
      var last = gr[1][gr[1].length - 1];
      return '<div class="nf-card"><h4>' + esc(gr[0]) + '</h4><p class="nf-sub">' + gr[1].length + ' tests   last: ' + g(last[0]) + ' down / ' + g(last[1]) +
        ' up Mbps</p><canvas data-hc="' + k + '"></canvas></div>';
    }).join('') || '<p class="nf-empty">No speed tests yet</p>';
    this.groups = groups;
    if (!keep) this.show('speed_history');
    this.drawSpeedHistory();
  };
  App.prototype.drawSpeedHistory = function () {
    var self = this;
    (this.groups || []).forEach(function (gr, k) { var cv = self.$('[data-hc="' + k + '"]'); if (cv) drawHistoryChart(cv, gr[1], self.scale); });
  };
  App.prototype.showDetail = function (r, keep) {
    this.detailRecord = r;
    var html = SUMMARY_HTML + card('Scan', [['Started', fmtFull(r.started_at)], ['Finished', fmtFull(r.finished_at)],
      ['Complete', r.complete ? 'Yes' : 'No (cable pulled)'], ['Clock synced', r.clock_synced]]);
    html += DETAIL_GROUPS.map(function (gr) {
      var rows = gr[1].map(function (x) { return [x[0], r[x[1]] === undefined ? '--' : String(r[x[1]])]; });
      if (gr[0] === 'DNS') rows.push(['Lookups', r.dns_queries + '  (last: ' + r.dns_last_domain + ')']);
      return card(gr[0], rows);
    }).join('');
    this.$('[data-detail]').innerHTML = html;
    this.$$('[data-detail] [data-sum]').forEach(function (el, k) { var s = summary(r)[k]; el.textContent = '● ' + s[0]; el.style.color = s[1]; });
    if (!keep) this.show('detail');
  };

  // ---- ✕: Terminal, Start screen or shut down ----
  App.prototype.exitPressed = function () {
    var self = this;
    this.app.classList.add('exiting');
    clearTimeout(this.exitJob);
    this.exitJob = setTimeout(function () { self.disarmExit(); }, 4000);
  };
  App.prototype.disarmExit = function () { clearTimeout(this.exitJob); this.app.classList.remove('exiting'); };
  App.prototype.exitTo = function (where) {
    this.disarmExit(); this.closeAsk();
    this.off = where; this.scanning = false; this.scanId++; this.lanIp = null;
    var b = this.$('[data-black]'), logo = this.base + '/assets/images/notafluke/notafluke-logo.png';
    b.className = 'nf-black on ' + where;
    if (where === 'terminal') b.innerHTML = '<pre class="nf-mono">Not-A-Fluke stopped.\nadmin@raspberrypi:~ $ <i></i></pre><span class="nf-tapbar nf-mono">   TAP HERE TO START NOT-A-FLUKE   </span>';
    else if (where === 'start') this.startScreen();
    else b.innerHTML = '';
  };
  App.prototype.startScreen = function () {
    var b = this.$('[data-black]'), logo = this.base + '/assets/images/notafluke/notafluke-logo.png';
    b.className = 'nf-black on start';
    b.innerHTML = '<img src="' + logo + '" alt=""><b>Tap the screen to start</b>' +
      '<span class="on"><i></i>Wi-Fi: ' + WIFI_NAME + '</span><span class="' + (this.plugged ? 'on' : '') + '"><i></i>' +
      (this.plugged ? 'LAN: cable plugged in' : 'LAN: no cable') + '</span>';
  };
  App.prototype.blackTapped = function () {
    var self = this, b = this.$('[data-black]');
    if (this.off === 'off') {           // powered off: tapping turns it back on, it boots to the start screen
      this.off = 'booting'; b.innerHTML = '';
      setTimeout(function () { self.off = 'start'; self.startScreen(); }, 1800);
      return;
    }
    if (this.off === 'booting') return;
    b.className = 'nf-black'; b.innerHTML = '';
    this.off = false;
    this.results = emptyResults(false);
    this.cableView = 'scanner';
    this.show('scanner', true);
    this.updateScanner('WAITING FOR CABLE...', 'ok', -1);
    this.refreshIp();
    if (this.plugged) this.scan();
  };

  function ready(fn) { if (document.readyState !== 'loading') fn(); else document.addEventListener('DOMContentLoaded', fn); }
  ready(function () { document.querySelectorAll('[data-notafluke]').forEach(function (el) { new App(el); }); });
})();
