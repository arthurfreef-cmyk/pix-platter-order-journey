/**
 * 99food — Tracking Script
 * Captures and persists: fbclid, _fbp, _fbc, UTMs across all pages.
 * Exposes window.__tracking.get() for the checkout to read.
 * Must be loaded before the Pixel base code.
 */
(function () {
    "use strict";

    var STORAGE_KEY = "__99food_tracking";

    /** Read a cookie value by name */
    function getCookie(name) {
        var match = document.cookie.match(new RegExp("(?:^|; )" + name + "=([^;]*)"));
        return match ? decodeURIComponent(match[1]) : null;
    }

    /** Parse query string params from URL */
    function getUrlParams(url) {
        var params = {};
        try {
            var search = new URL(url || window.location.href).searchParams;
            search.forEach(function (v, k) { params[k] = v; });
        } catch (e) { }
        return params;
    }

    /** Load persisted tracking data from sessionStorage */
    function load() {
        try {
            return JSON.parse(sessionStorage.getItem(STORAGE_KEY) || "{}");
        } catch (e) {
            return {};
        }
    }

    /** Save tracking data to sessionStorage */
    function save(data) {
        try {
            sessionStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        } catch (e) { }
    }

    /** Merge current URL params into tracking store */
    function capture() {
        var stored = load();
        var params = getUrlParams();

        // UTMs and fbclid from URL (only overwrite if present in current URL)
        var urlFields = ["utm_source", "utm_medium", "utm_campaign", "utm_content", "utm_term", "fbclid"];
        urlFields.forEach(function (key) {
            if (params[key]) stored[key] = params[key];
        });

        // Facebook Click ID (_fbc)
        // Format: fb.{subdomain_index}.{creation_time}.{fbclid}
        if (params["fbclid"]) {
            var subdomainIndex = 1;
            var creationTime = Math.floor(Date.now() / 1000);
            stored["fbc"] = "fb." + subdomainIndex + "." + creationTime + "." + params["fbclid"];
        }

        // Facebook Browse ID (_fbp) — read from cookie if the Pixel set it
        var fbpCookie = getCookie("_fbp");
        if (fbpCookie) stored["fbp"] = fbpCookie;

        // Preserve existing fbc from cookie too
        var fbcCookie = getCookie("_fbc");
        if (fbcCookie && !stored["fbc"]) stored["fbc"] = fbcCookie;

        // Save source URL of this page if not already set
        if (!stored["source_url"]) stored["source_url"] = window.location.href;

        save(stored);
        return stored;
    }

    /** Public API */
    function get() {
        var stored = load();
        // Always try to re-read _fbp from cookie (Pixel may have just set it)
        var fbpCookie = getCookie("_fbp");
        if (fbpCookie) stored["fbp"] = fbpCookie;
        var fbcCookie = getCookie("_fbc");
        if (fbcCookie && !stored["fbc"]) stored["fbc"] = fbcCookie;
        return stored;
    }

    // Run capture on every page load
    capture();

    // Also update _fbp after a short delay (in case Pixel just initialised)
    setTimeout(function () {
        var d = load();
        var fbpCookie = getCookie("_fbp");
        if (fbpCookie) { d["fbp"] = fbpCookie; save(d); }
    }, 1500);

    // Expose globally
    window.__tracking = { get: get, capture: capture };
})();
