const FIELDS = ['dbHost', 'dbPort', 'dbName', 'dbUser', 'dbPassword', 'port'];
const msg = document.getElementById('msg');

function show(text, ok) {
  msg.textContent = text || '';
  msg.className = 'msg' + (text ? (ok ? ' ok' : ' err') : '');
}

function read() {
  const cfg = {};
  FIELDS.forEach((f) => { cfg[f] = document.getElementById(f).value.trim(); });
  return cfg;
}

function valid() {
  const form = document.getElementById('f');
  if (!form.reportValidity()) return false;
  return true;
}

window.nanya.getConfig().then((cfg) => {
  FIELDS.forEach((f) => { document.getElementById(f).value = cfg[f] ?? ''; });
  const err = new URLSearchParams(location.search).get('error');
  if (err) show(err, false);
});

window.nanya.onError((m) => show(m, false));

document.getElementById('test').addEventListener('click', async (e) => {
  if (!valid()) return;
  e.target.disabled = true;
  show('Test en cours...', true);
  const r = await window.nanya.testConfig(read());
  show(r.message, r.ok);
  e.target.disabled = false;
});

document.getElementById('save').addEventListener('click', async (e) => {
  if (!valid()) return;
  e.target.disabled = true;
  const r = await window.nanya.testConfig(read());
  if (!r.ok) {
    show(r.message, false);
    e.target.disabled = false;
    return;
  }
  await window.nanya.saveConfig(read());
});
