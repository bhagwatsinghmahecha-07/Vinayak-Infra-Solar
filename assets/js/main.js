// Entry point. Loaded on every page as <script type="module">.
// Each feature checks for its own elements and does nothing on pages that lack them.
// runFeature isolates failures: one broken feature never stops the others.
import { installGlobalErrorHandlers, runFeature } from './core/errors.js';
import { initCursorGlow } from './features/cursor-glow.js';
import { initGallery } from './features/gallery.js';
import { initSolarLive } from './features/solar-live.js';
import { initHeader } from './features/header.js';
import { initHeroSlider } from './features/hero-slider.js';
import { initLazyBackgrounds } from './features/lazy-backgrounds.js';
import { initReveal } from './features/reveal.js';
import { initPointerEffects } from './features/pointer-effects.js';
import { initFlipCards } from './features/flip-cards.js';
import { initPageTransitions } from './features/page-transitions.js';
import { initBlueprintPanels } from './features/blueprint-panels.js';
import { initJourney } from './features/journey.js';
import { initOfficeStatus } from './features/office-status.js';
import { initCopyAddress } from './features/copy-address.js';
import { initWhatsAppForm } from './features/whatsapp-form.js';
import { initConversionTracking } from './features/conversion-tracking.js';
import { initReels } from './features/reels.js';

installGlobalErrorHandlers();

// Order matches the original app.js (e.g. headline words are split before reveal runs).
const features = [
  ['cursor-glow', initCursorGlow],
  ['gallery', initGallery],
  ['solar-live', initSolarLive],
  ['header', initHeader],
  ['hero-slider', initHeroSlider],
  ['lazy-backgrounds', initLazyBackgrounds],
  ['reveal', initReveal],
  ['pointer-effects', initPointerEffects],
  ['flip-cards', initFlipCards],
  ['page-transitions', initPageTransitions],
  ['blueprint-panels', initBlueprintPanels],
  ['journey', initJourney],
  ['office-status', initOfficeStatus],
  ['copy-address', initCopyAddress],
  ['whatsapp-form', initWhatsAppForm],
  ['conversion-tracking', initConversionTracking],
  ['reels', initReels],
];

for (const [name, init] of features) runFeature(name, init);
