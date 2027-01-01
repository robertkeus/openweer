/**
 * OpenWeer measured visits with Google Analytics, after consent, until
 * 1 January 2027. This clears what that left in a browser: the choice and two
 * cookies, which would otherwise stay for a year. It can go in January 2028.
 */

const COOKIES = ["_ga", "_ga_44XHTQJQE4"];

export const FORGET_SCRIPT = `(function(){try{if(localStorage.getItem('openweer-analytics')===null)return;localStorage.removeItem('openweer-analytics');}catch(e){return;}${JSON.stringify(COOKIES)}.forEach(function(n){document.cookie=n+'=; Max-Age=0; Path=/; Domain='+location.hostname;});})();`;
