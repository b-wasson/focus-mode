chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.sync.get(['setupComplete'], (data) => {
    if (!data.setupComplete) {
      chrome.storage.sync.set({ sites: [], enabled: false, setupComplete: false });
    }
  });
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
  if (message.type === 'UPDATE_RULES') {
    updateBlockingRules(message.sites, message.enabled).then(() => {
      sendResponse({ success: true });
    });
    return true;
  }
});

async function updateBlockingRules(sites, isEnabled) {
  const existing = await chrome.declarativeNetRequest.getDynamicRules();
  const removeIds = existing.map(r => r.id);

  if (!isEnabled || sites.length === 0) {
    if (removeIds.length > 0) {
      await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: removeIds });
    }
    return;
  }

  const addRules = sites.map((domain, index) => ({
    id: index + 1,
    priority: 1,
    action: {
      type: 'redirect',
      redirect: { extensionPath: '/blocked.html' }
    },
    condition: {
      urlFilter: `||${domain}`,
      resourceTypes: ['main_frame']
    }
  }));

  await chrome.declarativeNetRequest.updateDynamicRules({ removeRuleIds: removeIds, addRules });
}
