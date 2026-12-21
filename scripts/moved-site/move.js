/*
 * Yaad Karo moved from 21f2001553.github.io/yaad-karo to
 * visist-t.github.io/yaad-karo. Browsers keep saved data per website, so this
 * page copies the visitor's reminders (kept in this browser only) into the
 * link's #fragment, which browsers never send to any server, and the new site
 * imports them on arrival. Family invite links keep their #code.
 */
(function () {
  var NEW = 'https://visist-t.github.io/yaad-karo/';
  var BASE = '/yaad-karo/';
  var path = location.pathname.indexOf(BASE) === 0 ? location.pathname.slice(BASE.length) : '';
  path = path.replace(/\.html$/, '').replace(/^(index|404)$/, '');

  var data = {};
  var count = 0;
  try {
    for (var i = 0; i < localStorage.length; i++) {
      var k = localStorage.key(i);
      if (k && k.indexOf('yaadkaro') === 0) {
        data[k] = localStorage.getItem(k);
        count++;
      }
    }
  } catch (e) {
    // Storage blocked (private mode): just forward.
  }

  var hash = location.hash.replace(/^#/, '');
  var frag = hash;
  if (count > 0) {
    var bytes = new TextEncoder().encode(JSON.stringify(data));
    var bin = '';
    for (var j = 0; j < bytes.length; j++) bin += String.fromCharCode(bytes[j]);
    var packed = btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
    frag = 'yk-move=' + packed + (hash ? '&h=' + encodeURIComponent(hash) : '');
  }
  location.replace(NEW + path + location.search + (frag ? '#' + frag : ''));
})();
