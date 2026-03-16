// Detect OS and update shortcut display
function updateShortcuts() {
  const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
  
  const fullShortcut = document.getElementById('shortcutFull');
  const nextShortcut = document.getElementById('shortcutNext');
  const resetShortcut = document.getElementById('shortcutReset');
  
  if (isMac) {
    fullShortcut.textContent = '⌘⇧S';
    nextShortcut.textContent = '⌘⇧N';
    resetShortcut.textContent = '⌘⇧R';
  } else {
    fullShortcut.textContent = 'Ctrl+Shift+S';
    nextShortcut.textContent = 'Ctrl+Shift+N';
    resetShortcut.textContent = 'Ctrl+Shift+R';
  }
}

// Call on load
updateShortcuts();

document.getElementById('solveFull').addEventListener('click', () => {
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    if (tabs[0] && tabs[0].id) {
      chrome.tabs.sendMessage(tabs[0].id, {action: 'solveFull'}, (response) => {
        if (chrome.runtime.lastError) {
          console.log('Error:', chrome.runtime.lastError);
          updateStatus('⚠️ Please refresh the page');
        } else {
          updateStatus('🎯 Solving full puzzle...');
        }
      });
    }
  });
});

document.getElementById('solveNext').addEventListener('click', () => {
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    if (tabs[0] && tabs[0].id) {
      chrome.tabs.sendMessage(tabs[0].id, {action: 'solveNext'}, (response) => {
        if (chrome.runtime.lastError) {
          console.log('Error:', chrome.runtime.lastError);
          updateStatus('⚠️ Please refresh the page');
        } else {
          updateStatus('🔢 Finding next number...');
        }
      });
    }
  });
});

document.getElementById('reset').addEventListener('click', () => {
  chrome.tabs.query({active: true, currentWindow: true}, (tabs) => {
    if (tabs[0] && tabs[0].id) {
      chrome.tabs.sendMessage(tabs[0].id, {action: 'reset'}, (response) => {
        if (chrome.runtime.lastError) {
          console.log('Error:', chrome.runtime.lastError);
          updateStatus('⚠️ Please refresh the page');
        } else {
          updateStatus('🔄 Board reset');
        }
      });
    }
  });
});

function updateStatus(message) {
  const statusEl = document.getElementById('status');
  statusEl.textContent = message;
  statusEl.style.animation = 'none';
  statusEl.offsetHeight; // Trigger reflow
  statusEl.style.animation = 'fadeIn 0.3s ease';
  
  setTimeout(() => {
    statusEl.textContent = '✨ Ready to solve!';
  }, 2000);
}

// Add fade animation
const style = document.createElement('style');
style.textContent = `
  @keyframes fadeIn {
    from { opacity: 0; transform: translateY(-10px); }
    to { opacity: 1; transform: translateY(0); }
  }
`;
document.head.appendChild(style);