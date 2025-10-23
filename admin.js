/* admin.js — client-side demo logic
   WARNING: This is a pure frontend demo. 
   Passwords stored here are for demonstration only and NOT secure.
*/

const DEMO_ACCOUNTS = [
  { user: "user01", pass: "pass01", sold:false },
  { user: "user02", pass: "pass02", sold:false },
  { user: "user03", pass: "pass03", sold:false },
  { user: "user04", pass: "pass04", sold:false },
  { user: "user05", pass: "pass05", sold:false },
  { user: "user06", pass: "pass06", sold:false },
  { user: "user07", pass: "pass07", sold:false },
  { user: "user08", pass: "pass08", sold:false },
  { user: "user09", pass: "pass09", sold:false },
  { user: "user10", pass: "pass10", sold:false },
];

// Save demo accounts to localStorage to persist 'sold' state
if(!localStorage.getItem('nx_accounts')){
  localStorage.setItem('nx_accounts', JSON.stringify(DEMO_ACCOUNTS));
}

function getAccounts(){
  try {
    return JSON.parse(localStorage.getItem('nx_accounts')) || DEMO_ACCOUNTS;
  } catch(e){
    return DEMO_ACCOUNTS;
  }
}
function saveAccounts(arr){
  localStorage.setItem('nx_accounts', JSON.stringify(arr));
}

/* ---------- LOGIN LOGIC ---------- */
document.addEventListener('DOMContentLoaded', () => {
  const path = location.pathname.split('/').pop();

  if(path === '' || path === 'index.html'){
    // nothing special for index
    return;
  }

  if(path === 'login.html'){
    const form = document.getElementById('loginForm');
    form && form.addEventListener('submit', (e) => {
      e.preventDefault();
      const u = document.getElementById('username').value.trim();
      const p = document.getElementById('password').value.trim();
      const acc = getAccounts().find(a => a.user === u && a.pass === p);
      if(acc){
        // store session
        sessionStorage.setItem('nx_user', u);
        // redirect to dashboard
        location.href = 'dashboard.html';
      } else {
        alert('Login gagal — username atau password salah (ini demo).');
      }
    });
    return;
  }

  if(path === 'dashboard.html'){
    const current = sessionStorage.getItem('nx_user');
    if(!current){
      alert('Kamu belum login. Redirect ke halaman login.');
      location.href = 'login.html';
      return;
    }
    document.getElementById('dashUser').textContent = current;

    const logoutBtn = document.getElementById('logoutBtn');
    logoutBtn && logoutBtn.addEventListener('click', () => {
      sessionStorage.removeItem('nx_user');
      location.href = 'login.html';
    });

    const showBtn = document.getElementById('showAccountsBtn');
    showBtn && showBtn.addEventListener('click', renderAccounts);

    // search
    const search = document.getElementById('searchInput');
    search && search.addEventListener('input', renderAccounts);

    renderAccounts();
    return;
  }
});

/* Render accounts list in dashboard */
function renderAccounts(){
  const listEl = document.getElementById('accountsList');
  const logEl = document.getElementById('simLog');
  if(!listEl) return;
  const q = (document.getElementById('searchInput')?.value || '').toLowerCase();
  const arr = getAccounts().filter(a => a.user.includes(q) || a.user.toLowerCase().includes(q));
  listEl.innerHTML = '';
  arr.forEach(acc => {
    const item = document.createElement('div');
    item.className = 'account-item';
    const meta = document.createElement('div');
    meta.className = 'account-meta';
    const u = document.createElement('strong');
    u.textContent = acc.user;
    const s = document.createElement('small');
    s.textContent = acc.sold ? 'Status: Terjual' : 'Status: Tersedia';
    meta.appendChild(u);
    meta.appendChild(s);

    const actions = document.createElement('div');

    const viewBtn = document.createElement('button');
    viewBtn.className = 'mini-action';
    viewBtn.textContent = 'Lihat';
    viewBtn.onclick = () => {
      appendLog(`Melihat akun ${acc.user} (dummy).`);
      alert(`Akun: ${acc.user}\nPassword: ${acc.pass}\nStatus: ${acc.sold ? 'Terjual' : 'Tersedia'}`);
    };

    const sellBtn = document.createElement('button');
    sellBtn.className = 'mini-action';
    sellBtn.style.marginLeft = '8px';
    sellBtn.textContent = acc.sold ? 'Batal Jual' : 'Tandai Terjual';
    sellBtn.onclick = () => {
      toggleSold(acc.user);
      renderAccounts();
      appendLog(`${acc.user} status diubah → ${!acc.sold ? 'Terjual' : 'Tersedia'}`);
    };

    actions.appendChild(viewBtn);
    actions.appendChild(sellBtn);
    item.appendChild(meta);
    item.appendChild(actions);
    listEl.appendChild(item);
  });

  // update log if empty
  if(logEl && logEl.innerHTML.trim() === ''){
    logEl.innerHTML = '<p class="muted">Belum ada aksi — ini hanya log dummy.</p>';
  }
}

/* toggle sold state */
function toggleSold(username){
  const arr = getAccounts();
  const idx = arr.findIndex(a => a.user === username);
  if(idx >= 0){
    arr[idx].sold = !arr[idx].sold;
    saveAccounts(arr);
  }
}

/* append to simulation log */
function appendLog(text){
  const el = document.getElementById('simLog');
  if(!el) return;
  const p = document.createElement('p');
  const t = new Date().toLocaleString();
  p.textContent = `[${t}] ${text}`;
  el.prepend(p);
}

/* helper: expose accounts for demo (unsafe in real app) */
window.__nx = {
  getAccounts,
  saveAccounts,
  appendLog
};
/* --- Simulasi Attack Menu (AMAN: tidak mengirim apapun) --- */
document.addEventListener('DOMContentLoaded', () => {
  // init only if on attack.html
  const path = location.pathname.split('/').pop();
  if(path === 'attack.html'){
    const form = document.getElementById('attackForm');
    const logEl = document.getElementById('attackLog');
    const btn = document.getElementById('sendBugBtn');

    function appendAttackLog(text){
      if(!logEl) return;
      const p = document.createElement('p');
      p.textContent = `[SIM] ${new Date().toLocaleString()} — ${text}`;
      logEl.prepend(p);
    }

    // handle click
    btn && btn.addEventListener('click', () => {
      const target = document.getElementById('target').value.trim();
      const bug = document.getElementById('bugSelect').value;
      // basic validation (no harmful action)
      if(!target){
        alert('Isi target number (contoh: +62 812...) — ini hanya simulasi.');
        return;
      }
      // show modal/confirm for simulation
      const ok = confirm(`Kirim SIMULASI "${bug}" ke ${target}?\n\n(Ini HANYA simulasi dan tidak mengirim apapun.)`);
      if(!ok) return;

      // append to sim log
      appendAttackLog(`Simulasi dikirim ke ${target} — tipe: ${bug}`);

      // also add to global sim-log used elsewhere if available
      if(window.__nx && typeof window.__nx.appendLog === 'function'){
        window.__nx.appendLog(`Simulasi: ${bug} -> ${target}`);
      }

      // give UI feedback
      alert('✅ Simulasi terkirim (tidak ada aksi nyata). Log telah disimpan.');
      // clear input
      document.getElementById('target').value = '';
    });
  }
});