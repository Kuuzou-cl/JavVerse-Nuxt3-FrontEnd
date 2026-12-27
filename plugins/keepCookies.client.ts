// Safari deletes after 7 days the cookies written by scripts, but not those of the server: it
// writes again the lists of the visitor (server/routes/keep-cookies.post.ts) when they leave the
// page. Only then: its answer brings the lists as they were sent, and would undo a click made
// meanwhile.
export default defineNuxtPlugin(() => {
    const lists = () => document.cookie.split('; ').filter((cookie) => /^(history|progress|favorites)=/.test(cookie)).sort().join('; ');
    let kept = '';

    // On `window`, after the listeners of `document`: one of them notes how far the video went
    // (composables/useProgressTracker.ts), and the server must get that and not the previous one.
    window.addEventListener('visibilitychange', () => {
        const now = lists();
        if (document.visibilityState !== 'hidden' || !now || now === kept) return;
        kept = now;
        fetch('/keep-cookies', { method: 'POST', keepalive: true }).catch(() => { kept = ''; });
    });
});
