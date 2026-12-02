/**
 * Where the header's lower edge is (4.5 rem plus its 3 px rule). The home page's giant wordmark counts as "on screen"
 * only while some of it is below this line; once it has scrolled under the header, the header's small logo takes over.
 */
export const HEADER_EDGE_PX = 76;

/**
 * Runs inline right after the giant wordmark, before the first paint, so the header logo never flashes on a full page
 * load. It sets the same `data-hero-logo` state that `HeroLogoWatch` keeps current afterwards (and sets again on a
 * client-side navigation, where inline scripts do not run).
 */
export const heroLogoInitScript = `(function(){var e=document.querySelector('[data-hero-wordmark]');if(e)document.documentElement.dataset.heroLogo=e.getBoundingClientRect().bottom>${HEADER_EDGE_PX}?'on':'off'})()`;
