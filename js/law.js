/* Law PDF pages: the Read, Download and Share buttons first show the app ad
   with a 5-second countdown, then do what was asked. Without JavaScript (or
   without <dialog>) the buttons stay plain links to the PDF. */
(function () {
  var ad = document.getElementById('pdf-ad');
  if (!ad || typeof ad.showModal !== 'function') return;

  var SECONDS = 5;
  var EN = document.documentElement.lang === 'en';
  var KM = '០១២៣៤៥៦៧៨៩';
  var km = EN ? String : function (n) { return String(n).replace(/[0-9]/g, function (d) { return KM[d]; }); };

  var ring = ad.querySelector('.pdf-ad-ring .bar');
  var num = ad.querySelector('.pdf-ad-ring b');
  var msg = ad.querySelector('.pdf-ad-msg');
  var go = ad.querySelector('.pdf-ad-go');
  var goLabel = go.querySelector('span');
  var close = ad.querySelector('.pdf-ad-close');
  var video = ad.querySelector('video');
  var inner = ad.querySelector('.pdf-ad-inner');
  inner.setAttribute('tabindex', '-1');
  var FULL = 138.2; // circumference of the ring (r = 22)

  var LABELS = EN ? {
    read: { wait: 'The file opens in', done: 'The file is ready. Tap to open it', go: 'Open' },
    download: { wait: 'You can download in', done: 'The file is ready. Tap to download it', go: 'Download PDF' },
    share: { wait: 'You can share in', done: 'Tap to share this page', go: 'Share' }
  } : {
    read: { wait: 'ឯកសារនឹងបើកក្នុង', done: 'ឯកសាររួចរាល់ហើយ ចុចដើម្បីបើកអាន', go: 'បើកអាន' },
    download: { wait: 'អាចទាញយកបានក្នុង', done: 'ឯកសាររួចរាល់ហើយ ចុចដើម្បីទាញយក', go: 'ទាញយក PDF' },
    share: { wait: 'អាចចែករំលែកបានក្នុង', done: 'ចុចដើម្បីចែករំលែកទំព័រនេះ', go: 'ចែករំលែក' }
  };

  // Each button shows the app feature that fits it.
  var law = ad.getAttribute('data-law') || (EN ? 'this law' : 'ច្បាប់នេះ');
  // The video files, from this page's folder (the English pages are in /en/).
  var video0 = ad.querySelector('video');
  var VIDEO_DIR = video0 ? (video0.getAttribute('src') || '').replace(/[^\/]*$/, '') : 'video/';
  var ADS = EN ? {
    download: {
      video: 'search', h: 'Finding an article in a PDF is slow?',
      lead: 'In the Khmer Law Code app, type a word and see the article at once',
      points: ['Search by keyword in the ' + law + ' and every other law',
               'The words found are highlighted, so they are easy to see',
               'Type an article number and go straight to it, no scrolling through PDF pages']
    },
    read: {
      video: 'navigate', h: 'Scrolling through PDF pages to read?',
      lead: 'In the Khmer Law Code app, tap the arrow once for the next article',
      points: ['Tap the arrows for the next or previous article, without going back to the list',
               'Read one article at a time, and make the text bigger or smaller',
               'Read any time, even offline']
    },
    share: {
      video: 'share', h: 'Want to share just one article?',
      lead: 'In the Khmer Law Code app, share any single article at once',
      points: ['Share an article to Telegram, Facebook, Messenger or any other app',
               'Copy the text of an article to use in your documents or messages',
               'No need to send the whole PDF or take photos of pages']
    }
  } : {
    download: {
      video: 'search', h: 'រកមាត្រាក្នុង PDF ពិបាក និងយូរ?',
      lead: 'ក្នុងកម្មវិធីក្រមច្បាប់ខ្មែរ វាយពាក្យមួយ ឃើញមាត្រាភ្លាមៗ',
      points: ['ស្វែងរកតាមពាក្យគន្លឹះ ក្នុង' + law + ' និងច្បាប់ផ្សេងទៀត',
               'ពាក្យដែលរកឃើញត្រូវបានគូសពណ៌ ឱ្យឃើញច្បាស់',
               'វាយលេខមាត្រា ហើយទៅដល់មាត្រានោះភ្លាម មិនបាច់រំកិលទំព័រ PDF']
    },
    read: {
      video: 'navigate', h: 'អាន PDF ត្រូវរំកិលរកទំព័រច្រើន?',
      lead: 'ក្នុងកម្មវិធីក្រមច្បាប់ខ្មែរ ចុចព្រួញម្តង ទៅមាត្រាបន្ទាប់ភ្លាមៗ',
      points: ['ចុចព្រួញ ដើម្បីទៅមាត្រាបន្ទាប់ ឬមាត្រាមុន ដោយមិនចាំបាច់ត្រឡប់ទៅបញ្ជីវិញ',
               'អានម្តងមួយមាត្រា ពង្រីកអក្សរឱ្យធំ ឬតូចបានតាមចិត្ត',
               'អានបានគ្រប់ពេល ទោះគ្មានអ៊ីនធឺណិត']
    },
    share: {
      video: 'share', h: 'ចង់ចែករំលែកតែមាត្រាណាមួយ?',
      lead: 'ក្នុងកម្មវិធីក្រមច្បាប់ខ្មែរ ចែករំលែកមាត្រាមួយៗ បានភ្លាមៗ',
      points: ['ចែករំលែកមាត្រាទៅ Telegram Facebook Messenger ឬបណ្តាញទំនាក់ទំនងផ្សេងទៀត',
               'ចម្លងអត្ថបទមាត្រា ដើម្បីយកទៅប្រើក្នុងឯកសារ ឬសាររបស់អ្នក',
               'មិនចាំបាច់ផ្ញើឯកសារ PDF ទាំងមូល ឬថតរូបទំព័រ']
    }
  };
  var head = ad.querySelector('#pdf-ad-h');
  var lead = ad.querySelector('.pdf-ad-lead');
  var items = ad.querySelectorAll('.pdf-ad ul li span');
  var showAd = function (kind) {
    var c = ADS[kind];
    head.textContent = c.h;
    lead.textContent = c.lead;
    for (var i = 0; i < items.length; i++) items[i].textContent = c.points[i] || '';
    var v = VIDEO_DIR + c.video;
    if (video && video.getAttribute('src') !== v + '.mp4') {
      video.setAttribute('poster', v + '.jpg');
      video.setAttribute('src', v + '.mp4');
      video.load();
    }
  };

  var timer = null, action = 'download', pdf = '', done = false;

  var toast = function (text) {
    var t = document.createElement('div');
    t.className = 'toast'; t.setAttribute('role', 'status'); t.textContent = text;
    document.body.appendChild(t);
    requestAnimationFrame(function () { t.classList.add('show'); });
    setTimeout(function () { t.classList.remove('show'); setTimeout(function () { t.remove(); }, 300); }, 2200);
  };

  var share = function () {
    var data = { title: document.title, url: location.href.split('#')[0] };
    if (navigator.share) {
      navigator.share(data).catch(function () {});
    } else if (navigator.clipboard) {
      navigator.clipboard.writeText(data.url).then(function () { toast(EN ? 'Link copied' : 'បានចម្លងតំណ'); });
    } else {
      window.prompt(EN ? 'Copy this link' : 'ចម្លងតំណនេះ', data.url);
    }
  };

  // Nothing opens or downloads by itself: the countdown ends with a button,
  // and only a tap on it does what was asked.
  var finish = function () {
    done = true;
    ad.classList.add('done');
    msg.textContent = LABELS[action].done;
    go.focus();
  };

  var tick = function (left) {
    num.textContent = km(left);
    msg.textContent = LABELS[action].wait + ' ' + km(left) + (EN ? (left === 1 ? ' second' : ' seconds') : ' វិនាទី');
    ring.style.strokeDashoffset = String(FULL * (1 - left / SECONDS));
  };

  var open = function (kind, href) {
    action = kind; pdf = href; done = false;
    clearInterval(timer);
    ad.classList.remove('done');
    showAd(kind);
    goLabel.textContent = LABELS[kind].go;
    go.setAttribute('href', kind === 'share' ? '#' : pdf);
    if (kind === 'download') { go.setAttribute('download', pdf.split('/').pop()); go.removeAttribute('target'); }
    else { go.removeAttribute('download'); if (kind === 'read') go.setAttribute('target', '_blank'); else go.removeAttribute('target'); }
    ring.style.transition = 'none';
    tick(SECONDS);
    ring.getBoundingClientRect();
    ring.style.transition = '';
    ad.showModal();
    // Start at the top of the ad, not on its first link.
    inner.focus({ preventScroll: true });
    ad.scrollTop = 0;
    if (video) { var p = video.play(); if (p && p.catch) p.catch(function () {}); }
    var left = SECONDS;
    timer = setInterval(function () {
      left -= 1;
      if (left <= 0) { clearInterval(timer); tick(0); finish(); } else { tick(left); }
    }, 1000);
  };

  document.querySelectorAll('[data-pdf-action]').forEach(function (btn) {
    btn.addEventListener('click', function (e) {
      e.preventDefault();
      open(btn.getAttribute('data-pdf-action'), btn.getAttribute('href'));
    });
  });

  go.addEventListener('click', function (e) {
    if (action === 'share') { e.preventDefault(); share(); }
    // read: the link opens the PDF in a new tab
  });

  close.addEventListener('click', function () { ad.close(); });
  // No way out before the countdown ends (Escape included).
  ad.addEventListener('cancel', function (e) { if (!done) e.preventDefault(); });
  ad.addEventListener('close', function () {
    clearInterval(timer);
    if (video) video.pause();
  });
})();
