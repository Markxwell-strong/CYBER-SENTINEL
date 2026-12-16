
document.addEventListener("DOMContentLoaded", () => {
    const protectionStatus = document.getElementById("protectionStatus");
    const backendStatus = document.getElementById("backendStatus");
    const backendIndicator = document.getElementById("backendIndicator");
    const aiModuleStatus = document.getElementById("aiModuleStatus");

    function loadPopup() {
        chrome.storage.local.get(
            [
                "protectionEnabled",
                "threatsDetected",
                "scansCompleted",
                "aiScans",
                "aiBackendStatus"
            ],
            data => {
                const active = data.protectionEnabled ?? true;
                const backend = data.aiBackendStatus || "WAITING";

                protectionStatus.textContent = active ? "ACTIVE" : "DISABLED";
                protectionStatus.className = active ? "active" : "disabled";

                document.getElementById("threatsDetected").textContent =
                    data.threatsDetected ?? 0;

                document.getElementById("scansCompleted").textContent =
                    data.scansCompleted ?? 0;

                document.getElementById("aiScans").textContent =
                    data.aiScans ?? 0;

                backendStatus.textContent = backend;
                aiModuleStatus.textContent = backend;

                backendIndicator.className =
                    backend === "ONLINE"
                        ? "status-indicator online"
                        : backend === "OFFLINE"
                            ? "status-indicator offline"
                            : "status-indicator";
            }
        );
    }

    document.getElementById("dashboardButton").addEventListener("click", () => {
        chrome.tabs.create({
            url: chrome.runtime.getURL("dashboard/dashboard.html")
        });
    });

    loadPopup();
    setInterval(loadPopup, 3000);
});
