'use strict';
// A separate namespace on a shared GitHub Pages origin; never clear origin storage.
const demoStorage=Object.freeze({
 prefix:'jason-portfolio-demo:v1:'+location.pathname.replace(/[^/]+$/,'')+':',
 getItem(key){return window.localStorage.getItem(this.prefix+key);},
 setItem(key,value){window.localStorage.setItem(this.prefix+key,value);},
 removeItem(key){window.localStorage.removeItem(this.prefix+key);},
 reset(){const keys=[];for(let i=0;i<window.localStorage.length;i++){const k=window.localStorage.key(i);if(k.startsWith(this.prefix))keys.push(k);}for(const k of keys)window.localStorage.removeItem(k);}
});
