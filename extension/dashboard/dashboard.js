document.addEventListener("DOMContentLoaded",() => {
    const dashboardStatus = document.getElementById("dashboardStatus");
    const totalThreats = document.getElementById("totalThreats");
    const totalScans = document.getElementById("totalScans");
    const protectionState = document.getElementById("protectionState");
    const websitesAnalyzed = document.getElementById("websitesAnalyzed");

    function loadDashboard() {
        chrome.runtime.sendMessage(
            { action: "GET_SECURITY_STATUS"},
            (response) => {
                if(chrome.runtime.lastError || !response) {
                    dashboardStatus.textContent = "Connection unavailable";
                    protectionState.textContent = "UNKNOWN";
                    return;
                }
                const active = response.protectionEnabled;

                dasboardStatus.textContent = active
                    ?"Protection Active"
                    : "Protection Disabled";
                
                protectionState.textContent = active
                    ?"ACTIVE"
                    :"DISABLED":

                totalThreats.textContent =
                    response.threatsDetected ?? 0;
                totalScans.textContent =
                    response.scansCompleted ?? 0;
                websitesAnalyzed.textContent =
                    response.websitesAnalyzed ?? 0;
            }
        );
        chrome.storage.local.get(
            [
                "privacyScans",
                "webShieldScans",
                "reconScans",
                "privacyHistory",
                "webShieldHistory",
                "reconHistory"
            ],
            data => {
                const privacyCount = document.getElementById("privacyScans");
                const shieldCount = document.getElementById("webShieldScans");
                const reconCount = document.getElementById("reconScans"),

                if (privacyCount) privacyCount.textContent = data.privacyScans ?? 0;
            }
        )
    }

    loadDashboard();
    setinterval(loadDasboard, 5000);
});