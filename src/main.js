import './styles.css';

const app = document.querySelector('#app');
const header = document.createElement('header');
header.className = 'widget-header';
const heading = document.createElement('h1');
heading.textContent = "Studio One";
header.append(heading);

const body = document.createElement('main');
body.className = 'widget-body';
body.setAttribute('aria-live', 'polite');

const loading = document.createElement('section');
loading.className = 'state-panel loading-state';
loading.setAttribute('aria-label', 'Loading');
const skeleton = document.createElement('span');
skeleton.className = 'skeleton';
skeleton.setAttribute('aria-hidden', 'true');
loading.append(skeleton);

const empty = document.createElement('section');
empty.className = 'state-panel';
const emptyMessage = document.createElement('p');
emptyMessage.textContent = 'Nothing to show just yet.';
const emptyAction = document.createElement('button');
emptyAction.type = 'button';
emptyAction.className = 'state-action';
emptyAction.textContent = 'Show widget';
empty.append(emptyMessage, emptyAction);

const error = document.createElement('section');
error.className = 'state-panel';
const errorMessage = document.createElement('p');
errorMessage.textContent = 'This widget could not load.';
const retryAction = document.createElement('button');
retryAction.type = 'button';
retryAction.className = 'state-action';
retryAction.textContent = 'Retry';
error.append(errorMessage, retryAction);

const stale = document.createElement('section');
stale.className = 'state-panel';
const staleMessage = document.createElement('p');
staleMessage.textContent = 'This information may be out of date.';
stale.append(staleMessage);

const data = document.createElement('section');
data.className = 'state-panel data-state';
const contextLabel = document.createElement('p');
contextLabel.className = 'context-label';
contextLabel.setAttribute('aria-live', 'polite');
data.append(contextLabel);

const panels = { loading, empty, error, stale, data };
function showState(state) {
    for (const [name, panel] of Object.entries(panels)) {
        panel.classList.toggle('is-visible', name === state);
    }
}

emptyAction.addEventListener('click', () => showState('data'));
retryAction.addEventListener('click', () => showState('data'));
for (const panel of Object.values(panels)) body.append(panel);
const footer = document.createElement('footer');
footer.className = 'widget-footer';
footer.textContent = 'Keep this footer';
app.replaceChildren(header, body, footer);

function applyThemeColors() {
    const styles = getComputedStyle(document.documentElement);
    app.style.color = styles.getPropertyValue('--color-text').trim();
    app.style.backgroundColor = styles.getPropertyValue('--color-bg').trim();
}

const colorScheme = window.matchMedia('(prefers-color-scheme: dark)');
colorScheme.addEventListener('change', applyThemeColors);
const themeObserver = new MutationObserver(applyThemeColors);
themeObserver.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
applyThemeColors();

let currentTicker = null;
function updateInstrumentContext(context) {
    const ticker = context?.id?.ticker;
    if (typeof ticker !== 'string' || ticker.length === 0 || ticker === currentTicker) return;
    currentTicker = ticker;
    contextLabel.textContent = `Linked instrument: ${ticker}`;
}

function initFdc3() {
    if (typeof window.fdc3 === 'undefined') return;
    try {
        window.fdc3.addContextListener('fdc3.instrument', (context) => {
            try {
                updateInstrumentContext(context);
            } catch {
                // Keep the widget usable if an incoming context is malformed.
            }
        });
    } catch {
        // The widget remains usable when the broker is unavailable.
    }
}

initFdc3();
showState('loading');
showState('data');
