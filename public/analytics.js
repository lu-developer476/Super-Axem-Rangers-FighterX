window.va = window.va || function (...args) { (window.vaq = window.vaq || []).push(args); };
const analyticsScript = document.createElement('script');
analyticsScript.defer = true;
analyticsScript.src = '/_vercel/insights/script.js';
document.head.appendChild(analyticsScript);
