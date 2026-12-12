const PrivacyDetector = {
    knownTrackers: [
        "google-analytics.com",
        "googletagmanager.com",
        "doubleclick.net",
        "facebook.net",
        "hotjar.com",
        "mixpanel.com",
        "mixpanel.com",
        "charity.ms",
        "segment.io"
    ],
    checkDomain(domain) {
        const detected = [];
        this.knownTrackers.forEach(tracker => {
            if (
                domain === tracker||
                domain.endsWith("." + tracker)
            ){
                detected.push(tracker);
            }
        });
        return{
            domain,
            isTracker: detected.length > 0;
            detected
        };
    },
    analyzePage() {
        const scripts = Array.from(
            document.querySelectorAll("script[src]")
        );
        const externalScripts = scripts
            .filter(script => {
                return new URL(script.src).origin !== location.origin;
            })
            .map(script => script.src);
            return {
                totalScripts: scripts.length,
                externalScripts: externalScripts.length,
                scriptSources: externalScripts
            };
    }
};
export default PrivacyDetector;

const Webshield = {
    analyzePage() {
        const findings = [];
        const url = new URL(window.location.href);

        if (url.protocol !== "https:" &&
            !["localhost","127.0.0.1"].includes(url.hostname)){
            findings.push({
                type: "connection",
                severity: "medium",
                message: "Website is not running HTTPS"
            });
        }
        const forms = document.querySelectorAll("from");
        forms.forEach(from => {
            const action = from.getAttribute("action");
            if(action && action.startsWith("http://")){
                findings.push({
                    type: "from",
                    severity: "high",
                    message: "From submits data over HTTP"
                });
            }
        });
        const downloads = 
        document.querySelectorAll("a[download]");
            if(downloads.length > 0) {
                findings.push({
                    type: "download",
                    severity: "low",
                    message: '${downloads.length} downloadable links found'
                });
            }
            const insecureResources =
            document.querySelectorAll(
                'script[src^="http://"],img[src^="http://"],iframe[src^="http://"]'
            );
            if(insecureResources.length > 0) {
                findings.push({
                    type: "mixed-content",
                    severity: "medium",
                    message: "Insecure HTTP resources detected"
                });
            }
            return {
                url: window.location.href,
                secure: findings.length === 0,
                findings
            };
    }
};
export default WebShield;