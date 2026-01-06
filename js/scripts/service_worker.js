importScripts("common.js");
importScripts("../plugins/moment.js");


chrome.runtime.setUninstallURL("https://extenhub.com/uninstall?extension=Watch%20Later%20Tool");

// Initialize side panel when extension is installed or enabled
chrome.runtime.onInstalled.addListener((details) => {

  if (details.reason === chrome.runtime.OnInstalledReason.INSTALL) {
    // First install → open a welcome page
    chrome.tabs.create({
      url: "https://extenhub.com/installed"
    });
  } else if (details.reason === chrome.runtime.OnInstalledReason.UPDATE) {
    // On update → open a "what's new" page
    chrome.tabs.create({
      url: "https://extenhub.com/update"
    });
  }
});

function openSupportPage() {
    chrome.tabs.create({
        url: "https://extenhub.com/contribute"
    });
}

chrome.tabs.onUpdated.addListener(function(tabId) {
    tabService.getTab(tabId, function(tab) {
        if (tab.status === "complete" && !tab.title.includes("YouTube Watch Later Tool (Export & Remove)")) {
            if (isWatchLaterUrl(tab.url)) {
                messagePassingService.sendTabMessage(tab.id, "appendRemoveButton");
            }
        }
    });
});

chrome.runtime.onMessage.addListener(function(request, sender, sendResponse) {
    if (request.message == "openSupportPage") {
        openSupportPage();
    }
});