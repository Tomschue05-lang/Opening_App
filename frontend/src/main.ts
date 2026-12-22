import { mount } from 'svelte';
import App from './App.svelte';
// Schriften lokal eingebunden (offline-fähig, keine Google-Fonts-Anfrage)
import '@fontsource-variable/inter';
import '@fontsource-variable/bricolage-grotesque';
import '@fontsource-variable/schibsted-grotesk'; // Design „Modern“
import '@fontsource-variable/oxanium'; // Design „Neon“
import './app.css';

export default mount(App, { target: document.getElementById('app')! });
