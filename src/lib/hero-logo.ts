export const HEADER_EDGE_PX = 76;
export const HEADER_TOP_PX = 8;

export const heroLogoInitScript = `(function(){var e=document.querySelector('[data-hero-wordmark]');if(!e)return;var r=document.documentElement;r.dataset.heroLogo=e.getBoundingClientRect().bottom>${HEADER_EDGE_PX}?'on':'off';r.toggleAttribute('data-header-top',window.scrollY<=${HEADER_TOP_PX})})()`;
