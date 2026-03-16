// Handle extension installation
chrome.runtime.onInstalled.addListener((details) => {
  console.log('Advanced UsDoku Solver installed successfully!');
  
  if (details.reason === 'install') {
    // Set default settings
    chrome.storage.sync.set({
      animationSpeed: 'fast',
      showNotifications: true,
      solveDelay: 20
    });
  }
});

// Handle keyboard commands
chrome.commands.onCommand.addListener((command) => {
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    if (!tabs || !tabs[0] || !tabs[0].id) return;
    
    if (!tabs[0].url || !tabs[0].url.includes('usdoku.com')) return;
    
    let action = '';
    switch(command) {
      case 'solve-full':
        action = 'solveFull';
        break;
      case 'solve-next':
        action = 'solveNext';
        break;
      case 'reset-board':
        action = 'reset';
        break;
    }
    
    if (action) {
      chrome.tabs.sendMessage(tabs[0].id, {action: action}).catch(() => {
        // If content script isn't ready, inject it
        chrome.scripting.executeScript({
          target: { tabId: tabs[0].id },
          files: ['content.js']
        }).then(() => {
          setTimeout(() => {
            chrome.tabs.sendMessage(tabs[0].id, {action: action});
          }, 100);
        });
      });
    }
  });
});

// Handle messages from content script
chrome.runtime.onMessage.addListener((request, sender, sendResponse) => {
  if (request.type === 'log') {
    console.log(`📝 [${request.level || 'INFO'}]:`, request.message);
  }
  if (request.type === 'updateStats') {
    chrome.storage.local.set({ lastSolveStats: request.stats });
  }
  return true;
});