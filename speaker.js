export function showSpeaker(button, enabled) {
 const action = enabled ? 'Mute sound' : 'Unmute sound';
 button.setAttribute('aria-label',action);
 button.title = action;
 button.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-4v14l-5-4H3z"/>' + (enabled ? '<path d="M15 8q4 4 0 8m3-11q7 7 0 14"/>' : '<path d="m16 9 6 6m0-6-6 6"/>')+'</svg>';
}
