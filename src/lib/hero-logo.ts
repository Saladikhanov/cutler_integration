export const HEADER_EDGE_PX = 76;

export const heroLogoInitScript = `(function(){var e=document.querySelector('[data-hero-wordmark]');if(e)document.documentElement.dataset.heroLogo=e.getBoundingClientRect().bottom>${HEADER_EDGE_PX}?'on':'off'})()`;
