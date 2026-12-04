// Register service worker
if ('serviceWorker' in navigator) {
  navigator.serviceWorker.register('/sw.js?v=11')
    .then(() => console.log('SW registered'))
    .catch((err) => console.error('SW failed:', err));
}

var CHECKOUT_URL = 'https://flxpfdjx.mychariow.com/prd_y02v76pr/checkout';
var CONTACT_URL = 'http://t.me/lavenderlavish';
var deferredPrompt;

window.addEventListener('beforeinstallprompt', function (e) {
  e.preventDefault();
  deferredPrompt = e;
});

function isDownloadApp(node) {
  if (!node || node.nodeType !== 1) node = node && node.parentElement;
  if (!node || !node.closest) return false;
  return !!node.closest('#installApp');
}

function contactLink(node) {
  if (!node || node.nodeType !== 1) node = node && node.parentElement;
  if (!node || !node.closest) return null;
  var link = node.closest('a[href]');
  if (!link) return null;
  if (link.getAttribute('aria-label') === 'Join our Telegram Channel') return link;
  var href = link.getAttribute('href') || '';
  if (href.indexOf('t.me/lavenderlavish') !== -1) return link;
  return null;
}

function openContact() {
  window.open(CONTACT_URL, '_blank', 'noopener');
}

function installApp() {
  if (deferredPrompt) {
    deferredPrompt.prompt();
    deferredPrompt.userChoice.then(function () {
      deferredPrompt = null;
    });
    return;
  }
  alert('App install not ready yet. Try refreshing.');
}

function interactiveTarget(node) {
  if (!node || node.nodeType !== 1) node = node && node.parentElement;
  if (!node || !node.closest) return null;
  return node.closest(
    'a[href], button, [role="button"], [role="link"], input[type="button"], input[type="submit"], input[type="image"]'
  );
}

function retargetAnchor(anchor) {
  if (!anchor || anchor.tagName !== 'A') return;
  if (anchor.id === 'installApp') {
    if (anchor.getAttribute('href') !== '#') anchor.setAttribute('href', '#');
    return;
  }
  if (anchor.getAttribute('aria-label') === 'Join our Telegram Channel') {
    if (anchor.getAttribute('href') !== CONTACT_URL) anchor.setAttribute('href', CONTACT_URL);
    if (anchor.getAttribute('target') !== '_blank') anchor.setAttribute('target', '_blank');
    return;
  }
  if (anchor.getAttribute('href') !== CHECKOUT_URL) {
    anchor.setAttribute('href', CHECKOUT_URL);
  }
  if (anchor.hasAttribute('target') && anchor.getAttribute('target') !== '_self') {
    anchor.setAttribute('target', '_self');
  }
}

function retargetTree(root) {
  if (!root || root.nodeType !== 1) return;
  if (root.matches && root.matches('a[href]')) retargetAnchor(root);
  if (!root.querySelectorAll) return;
  var anchors = root.querySelectorAll('a[href]');
  for (var i = 0; i < anchors.length; i++) retargetAnchor(anchors[i]);
}

function goToCheckout(newTab) {
  if (newTab) {
    window.open(CHECKOUT_URL, '_blank', 'noopener');
    return;
  }
  window.location.assign(CHECKOUT_URL);
}

document.addEventListener(
  'click',
  function (e) {
    if (isDownloadApp(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      installApp();
      return;
    }
    if (contactLink(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      openContact();
      return;
    }
    var target = interactiveTarget(e.target);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    goToCheckout(e.metaKey || e.ctrlKey || e.shiftKey);
  },
  true
);

document.addEventListener(
  'auxclick',
  function (e) {
    if (e.button !== 1) return;
    if (isDownloadApp(e.target) || contactLink(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (isDownloadApp(e.target)) installApp();
      else openContact();
      return;
    }
    var target = interactiveTarget(e.target);
    if (!target) return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    goToCheckout(true);
  },
  true
);

document.addEventListener(
  'keydown',
  function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    if (isDownloadApp(e.target) || contactLink(e.target)) {
      e.preventDefault();
      e.stopPropagation();
      if (e.stopImmediatePropagation) e.stopImmediatePropagation();
      if (isDownloadApp(e.target)) installApp();
      else openContact();
      return;
    }
    var target = interactiveTarget(e.target);
    if (!target) return;
    if (e.key === ' ' && target.tagName !== 'BUTTON' && target.getAttribute('role') !== 'button') return;
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    goToCheckout(false);
  },
  true
);

document.addEventListener(
  'submit',
  function (e) {
    e.preventDefault();
    e.stopPropagation();
    if (e.stopImmediatePropagation) e.stopImmediatePropagation();
    goToCheckout(false);
  },
  true
);

function startRetargeting() {
  retargetTree(document.body || document.documentElement);
  var observer = new MutationObserver(function (mutations) {
    for (var i = 0; i < mutations.length; i++) {
      var mutation = mutations[i];
      if (mutation.type === 'attributes') {
        retargetAnchor(mutation.target);
        continue;
      }
      for (var n = 0; n < mutation.addedNodes.length; n++) {
        retargetTree(mutation.addedNodes[n]);
      }
    }
  });
  observer.observe(document.documentElement, {
    subtree: true,
    childList: true,
    attributes: true,
    attributeFilter: ['href', 'target']
  });
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', startRetargeting);
} else {
  startRetargeting();
}
