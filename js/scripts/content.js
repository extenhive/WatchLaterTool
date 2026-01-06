function wait(ms) {
    return new Promise(resolve => setTimeout(resolve, ms));
}

let selectedVideos = new Set();

function addCheckboxToVideo(video) {
    if (video.querySelector('.video-checkbox-container')) return;
    
    const checkboxContainer = document.createElement('div');
    checkboxContainer.className = 'video-checkbox-container';
    checkboxContainer.style.cssText = `
        position: absolute;
        top: 5px;
        right: 5px;
        z-index: 10000;
        background: rgba(0, 0, 0, 0.8);
        padding: 8px;
        border-radius: 4px;
    `;
    
    const checkbox = document.createElement('input');
    checkbox.type = 'checkbox';
    checkbox.className = 'video-checkbox';
    checkbox.style.cssText = `
        width: 18px;
        height: 18px;
        cursor: pointer;
        margin: 0;
        display: block;
    `;
    
    const videoId = video.querySelector('a#video-title')?.href;
    checkbox.dataset.videoId = videoId;
    
    checkbox.addEventListener('click', (e) => {
        e.stopPropagation();
    });
    
    checkbox.addEventListener('change', (e) => {
        if (checkbox.checked) {
            selectedVideos.add(video);
        } else {
            selectedVideos.delete(video);
        }
        updateSelectedCount();
    });
    
    checkboxContainer.appendChild(checkbox);
    
    const thumbnail = video.querySelector('#thumbnail');
    if (thumbnail) {
        thumbnail.style.position = 'relative';
        thumbnail.appendChild(checkboxContainer);
    }
}

function updateSelectedCount() {
    const countElement = document.getElementById('selectedCount');
    if (countElement) {
        countElement.textContent = selectedVideos.size;
    }
    updateMainButtonCount();
}

function addCheckboxesToAllVideos() {
    const videos = document.querySelectorAll("ytd-playlist-video-renderer");
    videos.forEach(video => addCheckboxToVideo(video));
}

function getVideoData(video) {
    const titleElement = video.querySelector('a#video-title');
    const channelElement = video.querySelector('ytd-channel-name a');
    const durationElement = video.querySelector('span.style-scope.ytd-thumbnail-overlay-time-status-renderer');
    
    // Get duration as-is from YouTube
    let duration = durationElement?.textContent?.trim() || 'Unknown';
    
    return {
        title: titleElement?.textContent?.trim() || 'Unknown',
        url: titleElement?.href || '',
        channel: channelElement?.textContent?.trim() || 'Unknown',
        duration: duration
    };
}

function exportToCSV(videos) {
    const csvRows = [];
    csvRows.push(['Title', 'URL', 'Channel', 'Duration'].join(','));
    
    videos.forEach(video => {
        const data = getVideoData(video);
        const row = [
            `"${data.title.replace(/"/g, '""')}"`,
            `"${data.url}"`,
            `"${data.channel.replace(/"/g, '""')}"`,
            `="${data.duration}"` // Use Excel formula to force text
        ].join(',');
        csvRows.push(row);
    });
    
    const csvContent = csvRows.join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    const url = URL.createObjectURL(blob);
    
    link.setAttribute('href', url);
    link.setAttribute('download', `watch_later_${Date.now()}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

async function removeSelectedVideos() {
    if (selectedVideos.size === 0) {
        alert('Please select videos to remove');
        return;
    }
    
    createStickyBanner();
    let removedCount = 0;
    const videosToRemove = Array.from(selectedVideos);
    
    for (const video of videosToRemove) {
        const actionButton = video.querySelector('button[aria-label="Action menu"]');
        if (actionButton) {
            actionButton.click();
            await wait(500);
            
            let removeButton = [...document.querySelectorAll("ytd-menu-service-item-renderer")].find(item => 
                item.textContent.toLowerCase().includes("remove from")
            );
            
            if (removeButton) {
                removeButton.click();
                await wait(500);
                removedCount++;
                updateBannerCount(removedCount);
                selectedVideos.delete(video);
            }
        }
    }
    
    const alertDiv = document.getElementById("bannerAlertDiv1");
    if (alertDiv) {
        alertDiv.textContent = `Successfully removed ${removedCount} selected videos.`;
    }
    updateSelectedCount();
}

function createStickyBanner() {
    // Remove existing banner if present
    const existingBanner = document.getElementById("videoRemovalBanner");
    if (existingBanner) {
        existingBanner.remove();
    }
    
    const banner = document.createElement("div");
    banner.id = "videoRemovalBanner";
    banner.style.cssText = `
        position: fixed;
        top: 50%;
        left: 50%;
        transform: translate(-50%, -50%);
        width: 500px;
        max-width: 90%;
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        color: white;
        text-align: center;
        padding: 40px 30px;
        z-index: 10000;
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.3);
        border-radius: 20px;
        font-family: 'Roboto', 'Segoe UI', sans-serif;
    `;

    banner.innerHTML = `
        <button id="closeBannerButton" style="
            position: absolute;
            top: 15px;
            right: 15px;
            background: rgba(255, 255, 255, 0.2);
            color: white;
            border: none;
            width: 35px;
            height: 35px;
            border-radius: 50%;
            cursor: pointer;
            font-size: 20px;
            font-weight: bold;
            line-height: 1;
            transition: all 0.3s ease;
            backdrop-filter: blur(10px);
        " onmouseover="this.style.background='rgba(255, 255, 255, 0.3)'" onmouseout="this.style.background='rgba(255, 255, 255, 0.2)'">×</button>
        
        <div style="font-size: 48px; font-weight: bold; margin-bottom: 10px;">
            <span id="videoRemovalCount">0</span>
        </div>
        
        <div style="font-size: 20px; font-weight: 500; margin-bottom: 20px; opacity: 0.95;">
            Videos Removed
        </div>
        
        <div id="bannerAlertDiv1" style="
            font-size: 15px;
            line-height: 1.6;
            opacity: 0.9;
            background: rgba(255, 255, 255, 0.1);
            padding: 15px;
            border-radius: 10px;
            margin-bottom: 20px;
        ">
            Please keep this tab active while removing videos.
        </div>
        
        <button id="supportButton" style="
            background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
            color: white;
            border: none;
            padding: 14px 32px;
            cursor: pointer;
            font-size: 16px;
            font-weight: 600;
            border-radius: 25px;
            transition: all 0.3s ease;
            box-shadow: 0 4px 15px rgba(0, 0, 0, 0.2);
        " onmouseover="this.style.transform='translateY(-2px)'; this.style.boxShadow='0 6px 20px rgba(0, 0, 0, 0.3)'" onmouseout="this.style.transform='translateY(0)'; this.style.boxShadow='0 4px 15px rgba(0, 0, 0, 0.2)'">
            ☕ Support Us
        </button>
    `;

    document.body.appendChild(banner);

    document.getElementById("closeBannerButton").addEventListener("click", () => {
        banner.remove();
    });

    document.getElementById("supportButton").addEventListener("click", () => {
        messagePassingService.sendRuntimeMessage("openSupportPage");
    });
}

function updateBannerCount(count) {
    const countElement = document.getElementById("videoRemovalCount");
    if (countElement) {
        countElement.textContent = count;
    }
}

async function removeAllVideos() {
    createStickyBanner();

    let keepScrolling = true;
    let removedCount = 0;

    while (keepScrolling) {
        const videos = document.querySelectorAll("ytd-playlist-video-renderer");
        if (videos.length == 0) {
            keepScrolling = false;
            const alertDiv = document.getElementById("bannerAlertDiv1");
            if (alertDiv) {
                alertDiv.textContent = "All Videos Removed Successfully. Please restart the process if all videos have not been removed.";
            }
            // messagePassingService.sendRuntimeMessage("openSupportPage");
            break;
        }

        for (let i = 0; i < videos.length; i++) {
            const video = videos[i];
            
            const actionButton = video.querySelector('button[aria-label="Action menu"]');
            if (actionButton) {
                actionButton.click();
                await wait(500);

                let removeButton = [...document.querySelectorAll("ytd-menu-service-item-renderer")].find(item => 
                    item.textContent.toLowerCase().includes("remove from")
                );
                
                if (removeButton) {
                    removeButton.click();
                    await wait(500);
                }
                
                removedCount++;
                updateBannerCount(removedCount);
                console.log("Removed count: ", removedCount);
                await wait(500);
            }
        }

        // Scroll down the page to load more members
        window.scrollBy(0, window.innerHeight);
        console.log("Scrolling to get more videos");
        await wait(5000);
    }
}

// Add the button to the page
function addRemovalButton(header) {
    // Check if buttons already exist to prevent duplicates
    if (header.querySelector('.sidebar-button-container')) return;
    
    const container = document.createElement("div");
    container.className = "sidebar-button-container";
    container.style.cssText = "margin-bottom: 15px;";
    
    const buttonStyle = `
        padding: 10px;
        font-size: 14px;
        color: #FFFFFF;
        border: none;
        cursor: pointer;
        margin: 5px;
        border-radius: 4px;
        font-weight: 500;
    `;
    
    const removeAllButton = document.createElement("button");
    removeAllButton.textContent = "Remove All from Watch Later";
    removeAllButton.style.cssText = buttonStyle + "background-color: #c4302b; width: 100%;";
    removeAllButton.addEventListener("click", () => removeAllVideos());
    
    const removeSelectedButton = document.createElement("button");
    removeSelectedButton.textContent = "Remove Selected (0)";
    removeSelectedButton.id = "removeSelectedButtonSidebar";
    removeSelectedButton.style.cssText = buttonStyle + "background-color: #f69f09ff; width: 100%;";
    removeSelectedButton.addEventListener("click", () => removeSelectedVideos());
    
    const exportButtonContainer = document.createElement("div");
    exportButtonContainer.style.cssText = "display: flex; gap: 5px; margin: 5px;";
    
    const exportSelectedButton = document.createElement("button");
    exportSelectedButton.textContent = "Export Selected to CSV";
    exportSelectedButton.style.cssText = buttonStyle + "background-color: #1976d2; width: 50%; margin: 0;";
    exportSelectedButton.addEventListener("click", () => {
        if (selectedVideos.size === 0) {
            alert('Please select videos to export');
            return;
        }
        exportToCSV(Array.from(selectedVideos));
    });
    
    const exportAllButton = document.createElement("button");
    exportAllButton.textContent = "Export All to CSV";
    exportAllButton.style.cssText = buttonStyle + "background-color: #388e3c; width: 50%; margin: 0;";
    exportAllButton.addEventListener("click", () => {
        const allVideos = document.querySelectorAll("ytd-playlist-video-renderer");
        exportToCSV(Array.from(allVideos));
    });
    
    exportButtonContainer.appendChild(exportSelectedButton);
    exportButtonContainer.appendChild(exportAllButton);
    
    const statusBanner = document.createElement("div");
    statusBanner.id = "removalStatus";
    statusBanner.style.fontSize = "14px";
    statusBanner.style.marginTop = "10px";
    statusBanner.style.color = "#FF0000";
    
    container.appendChild(removeAllButton);
    container.appendChild(removeSelectedButton);
    container.appendChild(exportButtonContainer);
    container.appendChild(statusBanner);
    
    header.insertBefore(container, header.firstChild);
}

function appendRemoveButton() {
    // Only add buttons on Watch Later page
    if (!isWatchLaterUrl(window.location.href)) {
        return;
    }
    
    // To add button to main
    const mainContainer = document.querySelector("div#contents.style-scope.ytd-item-section-renderer");
    if (mainContainer && !document.getElementById("mainButtonContainer")) {
        const buttonContainer = document.createElement("div");
        buttonContainer.id = "mainButtonContainer";
        buttonContainer.style.cssText = "margin-bottom: 15px;";
        
        const buttonStyle = `
            padding: 15px 32px;
            font-size: 16px;
            color: white;
            border: none;
            cursor: pointer;
            margin: 5px 0;
            border-radius: 4px;
            font-weight: 500;
            width: 100%;
            display: block;
        `;
        
        buttonContainer.innerHTML = `
            <button id="removeAllMainButton" style="${buttonStyle} background-color: #c4302b;">Remove All from Watch Later</button>
            <button id="removeSelectedMainButton" style="${buttonStyle} background-color: #f69f09ff;">Remove Selected (0)</button>
            <div style="display: flex; gap: 10px; margin-top: 5px;">
                <button id="exportSelectedMainButton" style="${buttonStyle} background-color: #1976d2; width: 50%; display: inline-block; margin: 0;">Export Selected to CSV</button>
                <button id="exportAllMainButton" style="${buttonStyle} background-color: #388e3c; width: 50%; display: inline-block; margin: 0;">Export All to CSV</button>
            </div>
        `;
        
        mainContainer.insertBefore(buttonContainer, mainContainer.firstChild);
        
        document.getElementById("removeAllMainButton")?.addEventListener("click", () => removeAllVideos());
        document.getElementById("removeSelectedMainButton")?.addEventListener("click", () => removeSelectedVideos());
        document.getElementById("exportSelectedMainButton")?.addEventListener("click", () => {
            if (selectedVideos.size === 0) {
                alert('Please select videos to export');
                return;
            }
            exportToCSV(Array.from(selectedVideos));
        });
        document.getElementById("exportAllMainButton")?.addEventListener("click", () => {
            const allVideos = document.querySelectorAll("ytd-playlist-video-renderer");
            exportToCSV(Array.from(allVideos));
        });
    }

    // To add button to side 
    const header = document.querySelector("#container.dynamic-text-container.style-scope.yt-dynamic-sizing-formatted-string");
    if (header && !header.querySelector('.sidebar-button-container')) {
        addRemovalButton(header);
    }
    
    // Add checkboxes to all videos
    addCheckboxesToAllVideos();
    
    // Observer to add checkboxes to newly loaded videos
    const observer = new MutationObserver(() => {
        addCheckboxesToAllVideos();
        updateMainButtonCount();
    });
    
    const playlistContainer = document.querySelector("ytd-playlist-video-list-renderer");
    if (playlistContainer) {
        observer.observe(playlistContainer, { childList: true, subtree: true });
    }
}

function updateMainButtonCount() {
    const mainButton = document.getElementById("removeSelectedMainButton");
    if (mainButton) {
        mainButton.textContent = `Remove Selected (${selectedVideos.size})`;
    }
    const sidebarButton = document.getElementById("removeSelectedButtonSidebar");
    if (sidebarButton) {
        sidebarButton.textContent = `Remove Selected (${selectedVideos.size})`;
    }
}

chrome.runtime.onMessage.addListener(
    function(request, sender, sendResponse) {
        if (request.message === "removeVideos") {
            removeAllVideos();
        }

        if (request.message === "appendRemoveButton") {
            appendRemoveButton();
        }
    }
);

// Auto-initialize when page loads - only on Watch Later page
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => {
        if (isWatchLaterUrl(window.location.href)) {
            setTimeout(appendRemoveButton, 2000);
        }
    });
} else {
    // DOM already loaded
    if (isWatchLaterUrl(window.location.href)) {
        setTimeout(appendRemoveButton, 2000);
    }
}

// Also try when page becomes idle - only on Watch Later page
if (window.requestIdleCallback) {
    window.requestIdleCallback(() => {
        if (isWatchLaterUrl(window.location.href)) {
            appendRemoveButton();
        }
    });
}