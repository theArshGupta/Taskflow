// The company preview must use the backend URL exposed by SandboxPro.
// For a local backend the default is http://localhost:8080.
export function readBackendUrl() {
    try { return localStorage.getItem('taskflow.backend.url') || 'http://localhost:8080'; }
    catch (error) { return 'http://localhost:8080'; }
}
export function saveBackendUrl(value) {
    const url = new URL(value.trim());
    if (!['http:', 'https:'].includes(url.protocol) || url.username || url.password || url.search || url.hash) {
        throw new Error('Enter an HTTP or HTTPS backend URL without credentials, query or hash.');
    }
    localStorage.setItem('taskflow.backend.url', url.href.replace(/\/+$/, ''));
}
export const BACKEND_URL = readBackendUrl().replace(/\/+$/, '');
