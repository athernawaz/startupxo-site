// WHICH TRACK: the village road or Lahore. It is chosen when the page loads (?track=lahore, or the one played last), because the whole world is built from it. Tests in node choose with TRACK=lahore
const was = () => { try { return JSON.parse(localStorage.getItem('garam-jalebi'))?.track } catch { return '' } }
export const TRACK = typeof location === 'undefined' ? globalThis.process?.env.TRACK || 'village' : (new URLSearchParams(location.search).get('track') || was()) === 'lahore' ? 'lahore' : 'village'
export const CITY = TRACK === 'lahore'
