(() => {
  const attach = Element.prototype.attachShadow;
  Element.prototype.attachShadow = function (options) {
    const root = attach.call(this, options);
    if (options.mode === 'closed' && !window.__hsfRoot) window.__hsfRoot = root;
    return root;
  };
})();
