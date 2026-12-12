
(() => {
    if (window.__CYBER_SENTINEL_SCANNED__) return;
    window.__CYBER_SENTINEL_SCANNED__ = true;

    const pageData = {
        url: window.location.href,
        title: document.title,
        forms: document.forms.length,
        scripts: document.scripts.length,
        links: document.links.length,
        externalScripts: Array.from(
            document.querySelectorAll("script[src]")
        )
            .filter(script => {
                try {
                    return new URL(script.src).origin !== location.origin;
                } catch {
                    return false;
                }
            })
            .map(script => script.src),
        cookiesEnabled: navigator.cookieEnabled,
        scannedAt: new Date().toISOString()
    };

    chrome.runtime.sendMessage({
        action: "PAGE_SCAN",
        data: pageData
    });

    const knownTrackers = [
        "google-analytics.com",
        "googletagmanager.com",
        "doubleclick.net",
        "facebook.net",
        "hotjar.com",
        "mixpanel.com",
        "clarity.ms",
        "segment.io"
    ];

    const detectedTrackers = pageData.externalScripts.filter(source => {
        try {
            const hostname = new URL(source).hostname;

            return knownTrackers.some(tracker =>
                hostname === tracker ||
                hostname.endsWith("." + tracker)
            );
        } catch {
            return false;
        }
    });

    chrome.runtime.sendMessage({
        action: "PRIVACY_SCAN",
        data: {
            url: pageData.url,
            externalScripts: pageData.externalScripts.length,
            trackers: detectedTrackers,
            cookiesEnabled: pageData.cookiesEnabled
        }
    });

    const webShieldFindings = [];

    document.querySelectorAll("form").forEach(form => {
        const action = form.getAttribute("action") || location.href;

        try {
            const target = new URL(action, location.href);

            if (target.protocol === "http:") {
                webShieldFindings.push({
                    type: "insecure-form",
                    severity: "high",
                    message: "Form submits data over HTTP"
                });
            }
        } catch {
            webShieldFindings.push({
                type: "form",
                severity: "medium",
                message: "Form has an invalid submission URL"
            });
        }
    });

    document.querySelectorAll(
        "script[src], img[src], iframe[src]"
    ).forEach(element => {
        try {
            if (new URL(element.src).protocol === "http:") {
                webShieldFindings.push({
                    type: "mixed-content",
                    severity: "medium",
                    message: "Insecure HTTP resource detected"
                });
            }
        } catch {}
    });

    const downloadableLinks =
        document.querySelectorAll("a[download]").length;

    chrome.runtime.sendMessage({
        action: "WEB_SHIELD_SCAN",
        data: {
            url: pageData.url,
            findings: webShieldFindings,
            downloadableLinks
        }
    });
const currentURL = new URL(pageData.Url);
const hostnameParts = currentURL.hostname.split(".");

const reconData = {
    hostname: currentURL.hostname,
    domain: hostnameParts.slice(-2).join("."),
    protocol: currentURL.protocal,
    subdomains:hostnameParts.slice(0,-2),
    path: currentURL.pathname,
    port: currentUrl.port || "Default",
    hasIPAddress: /^\d{1,3}(\.\d{1.3}){3}$/.test(currentURL.hostname),
    analyzedAt: new Date().tolSOString()
};

chrome.runtime.sendMessage({
    action: "CYBER_RECON",
    data: reconData
});

})();
