
import PhishingDetector from "../modules/phishing.js";
import analyzeWithAI, { checkAIBackend } from "../modules/ai.js";

async function updateAIBackendStatus() {
    const isOnline = await checkAIBackend();

    await chrome.storage.local.set({
        aiBackendStatus: isOnline ? "ONLINE" : "OFFLINE"
    });
}

function setupBackendMonitor() {
    updateAIBackendStatus();

    chrome.alarms.create("AI_BACKEND_CHECK", {
        periodInMinutes: 1
    });
}

setupBackendMonitor();

chrome.runtime.onStartup.addListener(setupBackendMonitor);

chrome.runtime.onInstalled.addListener(() => {
    setupBackendMonitor();

    chrome.storage.local.get(
        [
            "protectionEnabled",
            "threatsDetected",
            "scansCompleted",
            "websitesAnalyzed",
            "recentScans",
            "threatHistory"
        ],
        data => {
            chrome.storage.local.set({
                protectionEnabled: data.protectionEnabled ?? true,
                threatsDetected: data.threatsDetected ?? 0,
                scansCompleted: data.scansCompleted ?? 0,
                websitesAnalyzed: data.websitesAnalyzed ?? 0,
                recentScans: data.recentScans ?? [],
                threatHistory: data.threatHistory ?? []
            });
        }
    );
});

chrome.alarms.onAlarm.addListener(alarm => {
    if (alarm.name === "AI_BACKEND_CHECK") {
        updateAIBackendStatus();
    }
});

chrome.tabs.onUpdated.addListener((tabId, changeInfo, tab) => {
    if (changeInfo.status === "complete" && tab.url) {
        console.log("Website loaded:", tab.url);
    }
});

chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {

    if (message.action === "GET_SECURITY_STATUS") {
        chrome.storage.local.get(
            [
                "protectionEnabled",
                "threatsDetected",
                "scansCompleted",
                "websitesAnalyzed"
            ],
            data => sendResponse(data)
        );

        return true;
    }

    if (message.action === "PAGE_SCAN") {
        const pageUrl = message.data?.url;

        if (!pageUrl) {
            sendResponse({
                success: false,
                error: "Missing page URL"
            });
            return;
        }

        processThreatScan(pageUrl)
            .then(async findings => {
                const data = await chrome.storage.local.get([
                    "scansCompleted",
                    "websitesAnalyzed",
                    "recentScans"
                ]);

                const recentScans = data.recentScans || [];

                recentScans.unshift({
                    url: pageUrl,
                    title: message.data.title,
                    scannedAt: message.data.scannedAt,
                    tabId: sender.tab?.id ?? null
                });

                await chrome.storage.local.set({
                    scansCompleted: (data.scansCompleted || 0) + 1,
                    websitesAnalyzed: (data.websitesAnalyzed || 0) + 1,
                    recentScans: recentScans.slice(0, 100)
                });

                sendResponse({
                    success: true,
                    findings
                });
            })
            .catch(error => {
                sendResponse({
                    success: false,
                    error: error.message
                });
            });

        return true;
    }

    if (message.action === "PRIVACY_SCAN") {
        const privacyData = message.data;

        chrome.storage.local.get(
            ["privacyScans", "privacyHistory"],
            async data => {
                const history = data.privacyHistory || [];

                history.unshift({
                    url: privacyData.url,
                    externalScripts: privacyData.externalScripts,
                    trackers: privacyData.trackers,
                    cookiesEnabled: privacyData.cookiesEnabled,
                    scannedAt: new Date().toISOString()
                });

                await chrome.storage.local.set({
                    privacyScans: (data.privacyScans || 0) + 1,
                    privacyHistory: history.slice(0, 100)
                });

                sendResponse({
                    success: true,
                    trackersDetected: privacyData.trackers.length
                });
            }
        );

        return true;
    }

    if (message.action === "WEB_SHIELD_SCAN") {
        const shieldData = message.data;

        chrome.storage.local.get(
            ["webShieldScans", "webShieldHistory"],
            async data => {
                const history = data.webShieldHistory || [];

                history.unshift({
                    url: shieldData.url,
                    findings: shieldData.findings,
                    downloadableLinks: shieldData.downloadableLinks,
                    scannedAt: new Date().toISOString()
                });

                await chrome.storage.local.set({
                    webShieldScans: (data.webShieldScans || 0) + 1,
                    webShieldHistory: history.slice(0, 100)
                });

                sendResponse({
                    success: true,
                    findings: shieldData.findings.length
                });
            }
        );

        return true;
    }

    if (message.action === "CYBER_RECON") {
        const reconData = message.data;

        chrome.storage.local.get(
            ["reconScans", "reconHistory"],
            async data => {
                const history = data.reconHistory || [];

                history.unshift({
                    ...reconData,
                    scannedAt: new Date().toISOString()
                });

                await chrome.storage.local.set({
                    reconScans: (data.reconScans || 0) + 1,
                    reconHistory: history.slice(0, 100)
                });

                sendResponse({
                    success: true
                });
            }
        );

        return true;
    }
});

async function analyzeWebsite(url) {
    const result = PhishingDetector.checkURL(url);

    const findings = result.findings.map(message => ({
        module: "Phishing Detection",
        severity:
            message.includes("internationalized") ||
            message.includes("credentials") ||
            message === "Invalid URL"
                ? "high"
                : "medium",
        message
    }));

    try {
        const aiResult = await analyzeWithAI(url);

        await chrome.storage.local.set({
            aiBackendStatus: "ONLINE"
        });

        const data = await chrome.storage.local.get([
            "aiScans",
            "aiHistory"
        ]);

        const aiHistory = data.aiHistory || [];

        aiHistory.unshift({
            url,
            prediction: aiResult.prediction,
            confidence: aiResult.confidence,
            isPhishing: aiResult.is_phishing,
            analyzedAt: new Date().toISOString()
        });

        await chrome.storage.local.set({
            aiScans: (data.aiScans || 0) + 1,
            aiHistory: aiHistory.slice(0, 100)
        });

        findings.push({
            module: "AI Phishing Detection",
            severity: aiResult.is_phishing ? "high" : "info",
            message: `AI classified this website as ${aiResult.prediction} (${aiResult.confidence}% confidence).`
        });

    } catch (error) {
        await chrome.storage.local.set({
            aiBackendStatus: "OFFLINE"
        });

        console.error("AI analysis unavailable:", error);
    }

    return findings;
}

async function processThreatScan(url) {
    const findings = await analyzeWebsite(url);

    const data = await chrome.storage.local.get(["threatHistory"]);
    const threatHistory = data.threatHistory || [];

    if (findings.some(f =>
        f.severity === "high" || f.severity === "medium"
    )) {
        threatHistory.unshift({
            url,
            findings,
            severity: findings.some(f => f.severity === "high")
                ? "HIGH"
                : "MEDIUM",
            detectedAt: new Date().toISOString()
        });
    }

    await chrome.storage.local.set({
        threatsDetected: threatHistory.length,
        threatHistory: threatHistory.slice(0, 100)
    });

    return findings;
}
