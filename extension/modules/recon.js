const CyberRecon = {
    analyzeDomain(url){
        try {
            const parsedURL = new URL(url);
            const hostname = parsedURL.hostname
            const parts = hostname.split(".");
            
            return {
                hostname: hostname,
                protocol: parsedURL.protocol,
                domain: parts.slice(-2).join("."),
                subdomains: parts.slice(0, -2),
                path: parsedURL.pathname,
                port:parsedURL.port || "Default",
                hasIPAddress: /^d{1,3}(\.\d{1,3}){3}$/.test(hostname),
                analyzedAt: new Date().tolSOString()
            };
        } catch(error) {
            return{
                error: "Invalid URL supplied"
            };
        }
    }
};
export default CyberRecon