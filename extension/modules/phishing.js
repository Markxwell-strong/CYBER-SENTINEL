const PhishingDetector = {
    suspiciousPatterns: [
        /login.*verify/i,
        /account.*suspend/i,
        /secure.*update/i,
        /password.*reset/i,
        /free.*gift/i,
        /verify.*account/i,
        /wallet.*connect/i,
    ],

    checkURL(url) {
        const findings = [];

        try {
            const parsedUrl = new URL(url);
            const hostname = parsedUrl.hostname;

            if(parsedUrl.protocol !== "https:" && 
                hostname !== "localhost" &&
                hostname !== "127.0.0.1"){
                    findings.push("Website does not use HTTPS");
                }
            
            if(hostname.startsWith("xn--")) {
                findings.push("Potential internationalized domain homograph");
            }
            
            if(hostname.split(".").length > 4) {
                findings.push("URL contains embedded credentials");
            }

            this.suspiciousPatterns.forEach(pattern => {
                if(pattern.test(url)) {
                    findings.push("Suspicious URL pattern detected");
                }
            });
        }catch (error) {
            findings.push("Invalid URL");
        }
        return{
            url,
            suspicious: findings.length > 0,
            findings
        };
    }
};
export default PhishingDetector