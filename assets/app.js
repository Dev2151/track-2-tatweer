document.querySelectorAll('[data-download]').forEach(function (button) {
  button.addEventListener('click', function () {
    var clone = document.documentElement.cloneNode(true);
    clone.querySelectorAll('script[src], iframe, link[href^="http"]').forEach(function (node) { node.remove(); });
    var styleLink = clone.querySelector('link[href="assets/style.css"]');

    function save(css) {
      if (styleLink && css) {
        var inline = document.createElement('style');
        inline.textContent = css;
        styleLink.replaceWith(inline);
      }
      var doc = '<!DOCTYPE html>\n' + clone.outerHTML;
      var blob = new Blob([doc], { type: 'text/html;charset=utf-8' });
      var url = URL.createObjectURL(blob);
      var link = document.createElement('a');
      link.href = url;
      link.download = 'Shawarma-Proposal.html';
      document.body.appendChild(link);
      link.click();
      link.remove();
      setTimeout(function () { URL.revokeObjectURL(url); }, 2000);
    }

    if (window.fetch) {
      fetch('assets/style.css').then(function (r) { return r.text(); }).then(save).catch(function () { save(''); });
    } else {
      save('');
    }
  });
});
