document.addEventListener("DOMContentLoaded",() => {
    const status =
    document.getElementById("protectionStatus");
    const threats =
    document.getElementById("threatsDetected");
    const scans =
    document.getElementById("scansCompleted");
    const dashboardButton =
    document.getElementById("dashboardButton");

    chrome.runtime.sendMessage(
        {action: "GET_SECURITY_STATUS"},
        (response) => {
            if(chrome.runtime.lastError || !response) {
                status.textContent= "Unable to retrive status";
                return;
            }

            status.textContent = response.protectionEnabled
            ?"Active"
            :"Disabled";

            threats.textContent =
            response.threatsDetected ?? 0;
            scans.textContent = response.scansCompleted ?? 0;

        }
    );dashboardButton.addEventListener("click",() => {
        chrome.tabs.create({
            url:chrome.runtime.getURL("dashboard/dashboard.html")
        });
    });
});