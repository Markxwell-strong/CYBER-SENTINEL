
document.addEventListener("DOMContentLoaded", () => {
    const dashboardStatus = document.getElementById("dashboardStatus");
    const totalThreats = document.getElementById("totalThreats");
    const totalScans = document.getElementById("totalScans");
    const protectionState = document.getElementById("protectionState");
    const websitesAnalyzed = document.getElementById("websitesAnalyzed");

    function loadDashboard() {
        chrome.runtime.sendMessage(
            { action: "GET_SECURITY_STATUS" },
            response => {
                if (chrome.runtime.lastError || !response) {
                    if (dashboardStatus) {
                        dashboardStatus.textContent = "Connection unavailable";
                    }

                    protectionState.textContent = "UNKNOWN";
                    return;
                }

                const active = response.protectionEnabled;

                if (dashboardStatus) {
                    dashboardStatus.textContent = active
                        ? "Protection Active"
                        : "Protection Disabled";
                }

                protectionState.textContent = active
                    ? "ACTIVE"
                    : "DISABLED";

                totalThreats.textContent = response.threatsDetected ?? 0;
                totalScans.textContent = response.scansCompleted ?? 0;
                websitesAnalyzed.textContent = response.websitesAnalyzed ?? 0;
            }
        );

        chrome.storage.local.get(
            [
                "privacyScans",
                "webShieldScans",
                "reconScans",
                "threatHistory",
                "recentScans",
                "aiHistory",
                "aiScans",
                "privacyHistory",
                "webShieldHistory",
                "reconHistory",
                "aiBackendStatus"
            ],
            data => {
                const privacyCount = document.getElementById("privacyScans");
                const aiCount = document.getElementById("aiScans");
                if (aiCount) aiCount.textContent = data.aiScans ?? 0;
                const shieldCount = document.getElementById("webShieldScans");

                const aiStatus = document.getElementById("aiStatus");

                if(aiStatus) {
                    aiStatus.textContent = data.aiBackendStatus || "WAITING"
                }

                const reconCount = document.getElementById("reconScans");

                if (privacyCount) privacyCount.textContent = data.privacyScans ?? 0;
                if (shieldCount) shieldCount.textContent = data.webShieldScans ?? 0;
                if (reconCount) reconCount.textContent = data.reconScans ?? 0;

                const threatContainer = document.getElementById("threatContainer");
                const activityContainer = document.getElementById("activityContainer");

                const threats = data.threatHistory || [];
                const activities = data.recentScans || [];

                threatContainer.innerHTML = "";

                if (threats.length === 0) {
                    threatContainer.textContent = "No threat reports available.";
                } else {
                    threats.slice(0, 10).forEach(threat => {
                        const item = document.createElement("div");
                        item.className = "threat-item";

                        const heading = document.createElement("h3");
                        heading.textContent = threat.severity + " THREAT";

                        const details = document.createElement("p");
                        details.textContent = threat.url;

                        const date = document.createElement("small");
                        date.textContent = new Date(threat.detectedAt).toLocaleString();

                        item.append(heading, details, date);
                        threatContainer.appendChild(item);
                    });
                }

                activityContainer.innerHTML = "";

                const allActivities = [
                    ...(data.aiHistory || []).map(item => ({
                        type: 'AI Analyis: ${item.prediction} (${item.confidence}%)',
                        url: item.url,
                        date: item.analyzedAt
                    })),
                    ...activities.map(item => ({
                        type: "Website Scan",
                        url: item.url,
                        date: item.scannedAt
                    })),
                    ...(data.privacyHistory || []).map(item => ({
                        type: "Privacy Scan",
                        url: item.url,
                        date: item.scannedAt
                    })),
                    ...(data.webShieldHistory || []).map(item => ({
                        type: "WebShield Scan",
                        url: item.url,
                        date: item.scannedAt
                    })),
                    ...(data.reconHistory || []).map(item => ({
                        type: "Cyber Recon",
                        url: item.url || item.hostname,
                        date: item.scannedAt || item.analyzedAt
                    }))
                ];

                allActivities.sort(
                    (a, b) => new Date(b.date) - new Date(a.date)
                );

                if (allActivities.length === 0) {
                    activityContainer.textContent = "Waiting for security events...";
                } else {
                    allActivities.slice(0, 20).forEach(activity => {
                        const item = document.createElement("div");
                        item.className = "activity-item";

                        const heading = document.createElement("strong");
                        heading.textContent = activity.type;

                        const details = document.createElement("p");
                        details.textContent = activity.url || "Unknown website";

                        const date = document.createElement("small");
                        date.textContent = activity.date
                            ? new Date(activity.date).toLocaleString()
                            : "Unknown date";

                        item.append(heading, details, date);
                        activityContainer.appendChild(item);
                    });
                }
            }
        );
    }

    loadDashboard();
    setInterval(loadDashboard, 5000);
});
