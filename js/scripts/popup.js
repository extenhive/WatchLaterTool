window.onload = function () {
    setListeners();
    $("#version").html(getExtensionVersion());
};

function removeVideos() {
    tabService.currentTab(function(tab) {
        if (isWatchLaterUrl(tab.url)) {
            messagePassingService.sendTabMessage(tab.id, "removeVideos");
        } else {
            alert("Opening Watch Later Page. If extension is not working please restart browser");
            tabService.createTab(watchLaterUrl);
            setTimeout(() => window.close(), 0);
        }
    });
}


function sendOpenSupportPageMessage() {
    messagePassingService.sendRuntimeMessage("openSupportPage");
}

function setListeners() {
    $("#removeMemberButton").on("click", removeVideos);
    $("#supportPageLocal").on("click", sendOpenSupportPageMessage);
}
