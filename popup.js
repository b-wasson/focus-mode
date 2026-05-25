function normalizeDomain(input) {
  let s = input.trim().toLowerCase();
  if (!s) return null;
  if (!s.includes('://')) s = 'https://' + s;
  try {
    return new URL(s).hostname.replace(/^www\./, '');
  } catch {
    return input.trim().replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0];
  }
}

function syncRules(sites, enabled) {
  chrome.runtime.sendMessage({ type: 'UPDATE_RULES', sites, enabled });
}

function renderSiteList(sites) {
  const list = document.getElementById('site-list');
  list.innerHTML = '';

  if (sites.length === 0) {
    list.innerHTML = '<div class="empty-state">No sites blocked yet</div>';
    return;
  }

  sites.forEach((site, i) => {
    const item = document.createElement('div');
    item.className = 'site-item';
    item.innerHTML = `
      <span>${site}</span>
      <button class="remove-btn" data-index="${i}" title="Remove">✕</button>
    `;
    list.appendChild(item);
  });

  list.querySelectorAll('.remove-btn').forEach(btn => {
    btn.addEventListener('click', () => {
      chrome.storage.sync.get(['sites', 'enabled'], ({ sites, enabled }) => {
        sites.splice(parseInt(btn.dataset.index), 1);
        chrome.storage.sync.set({ sites }, () => {
          syncRules(sites, enabled);
          renderSiteList(sites);
        });
      });
    });
  });
}

function updateStatusText(enabled) {
  const el = document.getElementById('status-text');
  el.textContent = enabled ? 'On — blocking active' : 'Off';
  el.className = 'toggle-status' + (enabled ? ' on' : '');
}

// ── Init ──
chrome.storage.sync.get(['setupComplete', 'sites', 'enabled'], (data) => {
  if (!data.setupComplete) {
    document.getElementById('setup').classList.remove('hidden');
  } else {
    showMain(data.sites || [], !!data.enabled);
  }
});

function showMain(sites, enabled) {
  document.getElementById('setup').classList.add('hidden');
  document.getElementById('main').classList.remove('hidden');

  const toggle = document.getElementById('toggle');
  toggle.checked = enabled;
  updateStatusText(enabled);
  renderSiteList(sites);
}

// ── Setup save ──
document.getElementById('setup-save').addEventListener('click', () => {
  const raw = document.getElementById('setup-input').value;
  const sites = raw
    .split('\n')
    .map(normalizeDomain)
    .filter(Boolean)
    .filter((v, i, a) => a.indexOf(v) === i);

  chrome.storage.sync.set({ sites, enabled: true, setupComplete: true }, () => {
    syncRules(sites, true);
    showMain(sites, true);
  });
});

// ── Toggle ──
document.getElementById('toggle').addEventListener('change', (e) => {
  const enabled = e.target.checked;
  updateStatusText(enabled);
  chrome.storage.sync.get(['sites'], ({ sites }) => {
    chrome.storage.sync.set({ enabled }, () => {
      syncRules(sites || [], enabled);
    });
  });
});

// ── Add site ──
function addSite() {
  const input = document.getElementById('new-site');
  const domain = normalizeDomain(input.value);
  if (!domain) return;

  chrome.storage.sync.get(['sites', 'enabled'], ({ sites, enabled }) => {
    sites = sites || [];
    if (sites.includes(domain)) { input.value = ''; return; }
    sites.push(domain);
    chrome.storage.sync.set({ sites }, () => {
      syncRules(sites, enabled);
      renderSiteList(sites);
      input.value = '';
    });
  });
}

document.getElementById('add-btn').addEventListener('click', addSite);
document.getElementById('new-site').addEventListener('keydown', (e) => {
  if (e.key === 'Enter') addSite();
});
