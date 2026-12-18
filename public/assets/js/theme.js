// Applies the saved colour theme before the page paints, so a light-theme visitor never sees a dark flash.
// Dark is the default; the header switch (site.js) saves the visitor's choice in localStorage.
(function(){
  var theme='dark';
  try{if(localStorage.getItem('fi-site-theme')==='light')theme='light';}catch(e){}
  document.documentElement.dataset.theme=theme;
})();
