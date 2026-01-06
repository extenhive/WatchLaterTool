var watchLaterUrl = "https://www.youtube.com/playlist?list=WL";

var messagePassingService = {
    sendRuntimeMessage: function(message, callbackFunc) {
        chrome.runtime.sendMessage({
            message: message
        }, callbackFunc);
    },

    sendTabMessage: function(tabId, message, callbackFunc) {
        chrome.tabs.sendMessage(tabId, {
            message: message
        }, callbackFunc);
    }
}

var tabService = {
    currentTab: function(callbackFunc) {
        chrome.tabs.query({
            currentWindow: true,
            active: true
        }, function(tabs) {
            callbackFunc(tabs[0]);
        });
    },

    getTab: function(tabId, callbackFunc) {
        chrome.tabs.get(tabId, callbackFunc);
    },

    currentWindow: function(callbackFunc) {
        chrome.tabs.query({
            currentWindow: true,
        }, callbackFunc);
    },

    createTab: function(url, callbackFunc) {
        chrome.tabs.create({
            url: url
        }, callbackFunc);
    },

    removeTab: function(tabId, callbackFunc) {
        chrome.tabs.remove(tabId, callbackFunc);
    },

    reloadTab: function(tabId, callbackFunc) {
        chrome.tabs.reload(tabId, callbackFunc);
    }
}

var getExtensionVersion = function() {
    return chrome.runtime.getManifest().version;
  }

var isWatchLaterUrl = function(url) {
    if (!url) return false;
    try {
        const urlObj = new URL(url);
        return urlObj.hostname === 'www.youtube.com' && 
               urlObj.pathname === '/playlist' && 
               urlObj.searchParams.get('list') === 'WL';
    } catch (e) {
        return false;
    }
}