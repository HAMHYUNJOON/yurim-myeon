/* ==========================================================================
   유림면 (Yurim-myeon) 공식 브랜드 웹사이트 — 공통 스크립트
   - 공통 헤더/푸터 동적 렌더링
   - 모바일 네비게이션
   - 스크롤 애니메이션 (IntersectionObserver)
   - 이미지 대체(onerror) 처리
   - 메뉴 카테고리 필터
   - 창업문의 폼 유효성 검사 + 확인 모달
   ========================================================================== */
(function () {
  'use strict';

  document.documentElement.classList.remove('no-js');

  /* ------------------------------------------------------------------------
     0. 사이트 공통 데이터
     ※ 회사 정보를 바꿀 때는 아래 company 값만 고치면 모든 페이지 하단에 반영됩니다.
     ------------------------------------------------------------------------ */
  var SITE = {
    name: '유림면',
    nameEn: 'YURIM-MYEON',
    since: 'Since 1960',
    nav: [
      { href: 'index.html',   label: '홈',        en: 'HOME' },
      { href: 'about.html',   label: '브랜드 스토리', en: 'STORY' },
      { href: 'menu.html',    label: '메뉴 안내',   en: 'MENU' },
      { href: 'contact.html', label: '매장', en: 'STORES' },
      { href: 'franchise.html', label: '창업문의', en: 'FRANCHISE' }
    ],
    company: {
      name: '주식회사 유림면',
      ceo: '김상춘',
      bizNo: '321-81-03451',
      address: '서울 중구 서소문로 139-1',
      tel: '1522-2205'
    },
    // 창업문의 폼 전송 주소. 비워 두면 브라우저에 임시 저장 후 확인 모달만 표시합니다.
    // 예: 'https://formspree.io/f/xxxxxxx' 또는 자체 API 주소
    formEndpoint: ''
  };

  var $ = function (sel, ctx) { return (ctx || document).querySelector(sel); };
  var $$ = function (sel, ctx) { return Array.prototype.slice.call((ctx || document).querySelectorAll(sel)); };

  function currentPage() {
    var file = location.pathname.split('/').pop();
    return file === '' ? 'index.html' : file;
  }

  function escapeHTML(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ------------------------------------------------------------------------
     1. 공통 헤더 렌더링
     <div id="site-header" data-variant="transparent|solid"></div>
     ------------------------------------------------------------------------ */
  function renderHeader() {
    var mount = $('#site-header');
    if (!mount) return;

    var page = currentPage();
    var variant = mount.getAttribute('data-variant') || 'solid';

    var links = SITE.nav.map(function (item) {
      var current = item.href === page ? ' aria-current="page"' : '';
      return '<li><a href="' + item.href + '"' + current + '>' + item.label + '</a></li>';
    }).join('');

    var mobileLinks = SITE.nav.map(function (item) {
      var current = item.href === page ? ' aria-current="page"' : '';
      return '<li><a href="' + item.href + '"' + current + '><small>' + item.en + '</small>' + item.label + '</a></li>';
    }).join('');

    var header = document.createElement('header');
    header.className = 'site-header ' + (variant === 'transparent' ? 'is-over-hero' : 'is-solid');
    header.innerHTML =
      '<div class="container">' +
        '<a class="brand" href="index.html" aria-label="유림면 홈으로">' +
          '<img class="brand__logo brand__logo--dark" src="assets/images/brand/logo.svg" alt="유림면 since 1960" width="168" height="60">' +
          '<img class="brand__logo brand__logo--light" src="assets/images/brand/logo-light.svg" alt="" aria-hidden="true" width="168" height="60">' +
        '</a>' +
        '<nav aria-label="주 메뉴"><ul class="gnb">' + links + '</ul></nav>' +
        '<button class="nav-toggle" type="button" aria-label="메뉴 열기" aria-expanded="false" aria-controls="mobile-nav">' +
          '<span></span><span></span><span></span>' +
        '</button>' +
      '</div>';

    var mobile = document.createElement('div');
    mobile.className = 'mobile-nav';
    mobile.id = 'mobile-nav';
    mobile.setAttribute('aria-hidden', 'true');
    mobile.innerHTML =
      '<div class="mobile-nav__backdrop" data-close></div>' +
      '<div class="mobile-nav__panel" role="dialog" aria-modal="true" aria-label="메뉴">' +
        '<div class="mobile-nav__top">' +
          '<img class="mobile-nav__logo" src="assets/images/brand/logo.svg" alt="유림면">' +
          '<button class="mobile-nav__close" type="button" aria-label="메뉴 닫기" data-close><span></span><span></span></button>' +
        '</div>' +
        '<nav aria-label="모바일 메뉴"><ul>' + mobileLinks + '</ul></nav>' +
        '<p class="mobile-nav__foot">100% 국내산 강원도 봉평 메밀<br>60년 전통 메밀국수 · ' + SITE.since + '</p>' +
      '</div>';

    mount.replaceWith(header);
    header.after(mobile);

    initNav(header, mobile, variant);
  }

  /* ------------------------------------------------------------------------
     2. 모바일 네비게이션 + 헤더 스크롤 상태
     ------------------------------------------------------------------------ */
  function initNav(header, mobile, variant) {
    var toggle = $('.nav-toggle', header);

    function setOpen(open) {
      toggle.setAttribute('aria-expanded', String(open));
      toggle.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');
      mobile.classList.toggle('is-open', open);
      mobile.setAttribute('aria-hidden', String(!open));
      header.classList.toggle('menu-open', open);
      document.body.classList.toggle('is-locked', open);
      if (open) {
        var first = $('a', mobile);
        if (first) first.focus();
      }
    }

    toggle.addEventListener('click', function () {
      setOpen(toggle.getAttribute('aria-expanded') !== 'true');
    });
    $$('a', mobile).forEach(function (a) {
      a.addEventListener('click', function () { setOpen(false); });
    });
    $$('[data-close]', mobile).forEach(function (el) {
      el.addEventListener('click', function () { setOpen(false); toggle.focus(); });
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && mobile.classList.contains('is-open')) {
        setOpen(false);
        toggle.focus();
      }
    });
    window.addEventListener('resize', function () {
      if (window.innerWidth > 900 && mobile.classList.contains('is-open')) setOpen(false);
    });

    if (variant === 'transparent') {
      var onScroll = function () {
        header.classList.toggle('is-scrolled', window.scrollY > 40);
      };
      window.addEventListener('scroll', onScroll, { passive: true });
      onScroll();
    }
  }

  /* ------------------------------------------------------------------------
     3. 공통 푸터 렌더링
     <div id="site-footer"></div>
     ------------------------------------------------------------------------ */
  function renderFooter() {
    var mount = $('#site-footer');
    if (!mount) return;

    var year = new Date().getFullYear();
    var c = SITE.company;
    var footer = document.createElement('footer');
    footer.className = 'site-footer';
    footer.innerHTML =
      '<div class="container">' +
        '<div class="footer__top">' +
          '<div class="footer__brand">' +
            '<a class="brand" href="index.html" aria-label="유림면 홈으로">' +
            '<img class="brand__logo brand__logo--footer" src="assets/images/brand/logo-light.svg" alt="유림면 since 1960" width="196" height="70"></a>' +
            '<p>1960년 명동에서 시작해 서소문에 자리 잡은<br>60년 전통의 메밀국수 전문점입니다.<br>100% 국내산 강원도 봉평 메밀만 사용합니다.</p>' +
          '</div>' +
          '<div><p class="footer__title">MENU</p><ul class="footer__links">' +
            SITE.nav.map(function (n) { return '<li><a href="' + n.href + '">' + n.label + '</a></li>'; }).join('') +
          '</ul></div>' +
          '<div><p class="footer__title">STORES</p><ul class="footer__links">' +
            '<li><a href="contact.html#store-city-hall">시청 본점</a></li>' +
            '<li><a href="contact.html#store-yeouido">여의도 TP타워점</a></li>' +
            '<li><a href="contact.html#store-incheon">인천롯데백화점점</a></li>' +
            '<li><a href="contact.html#store-anseong">안성점</a></li>' +
          '</ul></div>' +
        '</div>' +
        '<div class="footer__bottom">' +
          '<p class="footer__biz">' +
            '<span>상호 : ' + escapeHTML(c.name) + '</span> ' +
            '<span>대표이사 : ' + escapeHTML(c.ceo) + '</span> ' +
            '<span>사업자등록번호 : ' + escapeHTML(c.bizNo) + '</span> ' +
            '<span>주소 : ' + escapeHTML(c.address) + '</span> ' +
            '<span>대표전화 : ' + escapeHTML(c.tel) + '</span>' +
          '</p>' +
          '<p>&copy; ' + year + ' YURIM-MYEON. All rights reserved.</p>' +
        '</div>' +
      '</div>';
    mount.replaceWith(footer);
  }

  /* ------------------------------------------------------------------------
     4. 맨 위로 버튼
     ------------------------------------------------------------------------ */
  function initToTop() {
    var btn = document.createElement('button');
    btn.className = 'to-top';
    btn.type = 'button';
    btn.setAttribute('aria-label', '맨 위로');
    btn.innerHTML = '&uarr;';
    document.body.appendChild(btn);
    btn.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: 'smooth' }); });
    window.addEventListener('scroll', function () {
      btn.classList.toggle('is-visible', window.scrollY > 600);
    }, { passive: true });
  }

  /* ------------------------------------------------------------------------
     5. 스크롤 등장 애니메이션
     ------------------------------------------------------------------------ */
  function initReveal() {
    var items = $$('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function (el) { el.classList.add('is-visible'); });
      return;
    }
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add('is-visible');
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12, rootMargin: '0px 0px -40px 0px' });
    items.forEach(function (el) { io.observe(el); });
  }

  /* ------------------------------------------------------------------------
     6. 이미지 대체 처리
     각 <img> 의 인라인 onerror 가 1차로 처리하고,
     스크립트 로드 전에 이미 실패한 이미지도 여기서 다시 점검합니다.
     ------------------------------------------------------------------------ */
  function initImageFallback() {
    $$('.img-slot img, .hero__bg img').forEach(function (img) {
      var slot = img.closest('.img-slot, .hero__bg');
      var markEmpty = function () { if (slot) slot.classList.add('is-empty'); };
      if (img.complete && img.naturalWidth === 0) markEmpty();
      img.addEventListener('error', markEmpty);
    });
  }

  /* ------------------------------------------------------------------------
     7. 메뉴 카테고리 필터 (menu.html)
     ------------------------------------------------------------------------ */
  function initMenuFilter() {
    var tabs = $$('.filter-tab');
    var cards = $$('.menu-card[data-category]');
    var status = $('#filter-status');
    if (!tabs.length || !cards.length) return;

    // 탭별 개수 표시
    tabs.forEach(function (tab) {
      var f = tab.getAttribute('data-filter');
      var n = f === 'all' ? cards.length : cards.filter(function (c) {
        return c.getAttribute('data-category').split(' ').indexOf(f) > -1;
      }).length;
      var count = document.createElement('span');
      count.className = 'count';
      count.textContent = n;
      tab.appendChild(count);
    });

    function apply(filter, label) {
      var shown = 0;
      cards.forEach(function (card) {
        var cats = card.getAttribute('data-category').split(' ');
        var match = filter === 'all' || cats.indexOf(filter) > -1;
        card.classList.toggle('is-hidden', !match);
        if (match) { shown++; card.classList.add('is-visible'); }
      });
      if (status) status.textContent = label + ' 메뉴 ' + shown + '종';
    }

    tabs.forEach(function (tab) {
      tab.addEventListener('click', function () {
        tabs.forEach(function (t) { t.setAttribute('aria-selected', 'false'); t.tabIndex = -1; });
        tab.setAttribute('aria-selected', 'true');
        tab.tabIndex = 0;
        var f = tab.getAttribute('data-filter');
        apply(f, tab.firstChild.textContent.trim());
        if (history.replaceState) history.replaceState(null, '', f === 'all' ? location.pathname : '#' + f);
      });
      // 좌우 방향키 이동
      tab.addEventListener('keydown', function (e) {
        var i = tabs.indexOf(tab);
        if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
          e.preventDefault();
          var next = tabs[(i + (e.key === 'ArrowRight' ? 1 : -1) + tabs.length) % tabs.length];
          next.focus();
          next.click();
        }
      });
    });

    // URL 해시로 초기 탭 선택 (예: menu.html#cold)
    var hash = location.hash.replace('#', '');
    var initial = tabs.filter(function (t) { return t.getAttribute('data-filter') === hash; })[0] || tabs[0];
    initial.click();
  }

  /* ------------------------------------------------------------------------
     8. 창업문의 폼 (franchise.html)
     ------------------------------------------------------------------------ */
  function initVoiceForm() {
    var form = $('#voc-form');
    if (!form) return;

    var modal = $('#voc-modal');
    var summary = $('#voc-summary');
    var receiptEl = $('#voc-receipt');
    var lastFocus = null;

    // 방문일: 오늘 이후 선택 불가
    var dateInput = $('#visitDate', form);
    if (dateInput) {
      var t = new Date();
      var tz = t.getTimezoneOffset() * 60000;
      dateInput.max = new Date(t - tz).toISOString().slice(0, 10);
    }

    // 연락처 자동 하이픈
    var phone = $('#phone', form);
    if (phone) {
      phone.addEventListener('input', function () {
        var d = phone.value.replace(/\D/g, '').slice(0, 11);
        var out = d;
        if (d.indexOf('02') === 0) {
          if (d.length > 9) out = d.slice(0, 2) + '-' + d.slice(2, 6) + '-' + d.slice(6, 10);
          else if (d.length > 5) out = d.slice(0, 2) + '-' + d.slice(2, 5) + '-' + d.slice(5);
          else if (d.length > 2) out = d.slice(0, 2) + '-' + d.slice(2);
        } else {
          if (d.length > 10) out = d.slice(0, 3) + '-' + d.slice(3, 7) + '-' + d.slice(7);
          else if (d.length > 6) out = d.slice(0, 3) + '-' + d.slice(3, 6) + '-' + d.slice(6);
          else if (d.length > 3) out = d.slice(0, 3) + '-' + d.slice(3);
        }
        phone.value = out;
      });
    }

    // 글자 수 카운터
    var message = $('#message', form);
    var counter = $('#message-count');
    var MAX = 1000;
    if (message && counter) {
      var updateCount = function () { counter.textContent = message.value.length + ' / ' + MAX + '자'; };
      message.addEventListener('input', updateCount);
      updateCount();
    }

    var rules = {
      store: function (v) { return v ? '' : '방문하신 매장을 선택해 주세요.'; },
      visitDate: function (v) {
        if (!v) return '방문일을 선택해 주세요.';
        if (dateInput && dateInput.max && v > dateInput.max) return '오늘 이후 날짜는 선택할 수 없습니다.';
        return '';
      },
      name: function (v) {
        v = v.trim();
        if (!v) return '성함을 입력해 주세요.';
        if (!/^[가-힣a-zA-Z\s]{2,20}$/.test(v)) return '성함은 한글 또는 영문 2~20자로 입력해 주세요.';
        return '';
      },
      phone: function (v) {
        if (!v) return '연락처를 입력해 주세요.';
        if (!/^(01[016789]-\d{3,4}-\d{4}|0\d{1,2}-\d{3,4}-\d{4})$/.test(v)) return '연락처 형식을 확인해 주세요. (예: 010-1234-5678)';
        return '';
      },
      type: function () {
        return $('input[name="type"]:checked', form) ? '' : '문의 유형을 선택해 주세요.';
      },
      message: function (v) {
        v = v.trim();
        if (v.length < 10) return '내용을 10자 이상 입력해 주세요.';
        if (v.length > MAX) return '내용은 ' + MAX + '자 이내로 입력해 주세요.';
        return '';
      },
      agree: function () {
        return $('#agree', form).checked ? '' : '개인정보 수집·이용에 동의해 주세요.';
      }
    };

    // 폼에 있는 항목만 검사
    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      if (!el || (el.length === 0 && !el.tagName)) delete rules[name];
    });

    function fieldOf(name) {
      var input = form.elements[name];
      if (input && input.length && !input.tagName) input = input[0]; // 라디오 그룹
      return input ? input.closest('.field') : null;
    }

    function validate(name) {
      var el = form.elements[name];
      var value = el && el.value !== undefined ? el.value : '';
      var msg = rules[name](value);
      var field = fieldOf(name);
      if (field) {
        field.classList.toggle('has-error', !!msg);
        var err = $('.field__error', field);
        if (err) err.textContent = msg;
        var inputs = $$('input, select, textarea', field);
        inputs.forEach(function (i) { i.setAttribute('aria-invalid', msg ? 'true' : 'false'); });
      }
      return !msg;
    }

    Object.keys(rules).forEach(function (name) {
      var el = form.elements[name];
      if (!el) return;
      var list = el.length && !el.tagName ? Array.prototype.slice.call(el) : [el];
      list.forEach(function (input) {
        input.addEventListener('blur', function () { validate(name); });
        input.addEventListener('change', function () {
          var f = fieldOf(name);
          if (f && f.classList.contains('has-error')) validate(name);
        });
      });
    });

    function openModal() {
      lastFocus = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      var btn = $('[data-close]', modal);
      if (btn) btn.focus();
    }
    function closeModal() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      if (lastFocus) lastFocus.focus();
    }
    $$('[data-close]', modal).forEach(function (b) { b.addEventListener('click', closeModal); });
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });
    document.addEventListener('keydown', function (e) {
      if (!modal.classList.contains('is-open')) return;
      if (e.key === 'Escape') closeModal();
      if (e.key === 'Tab') { // 포커스 가두기
        var f = $$('button, [href], input, [tabindex]:not([tabindex="-1"])', modal);
        if (!f.length) return;
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    });

    function makeReceipt() {
      var d = new Date();
      var pad = function (n) { return String(n).padStart(2, '0'); };
      return 'YR-' + d.getFullYear() + pad(d.getMonth() + 1) + pad(d.getDate()) + '-' +
        String(Math.floor(Math.random() * 9000) + 1000);
    }

    form.addEventListener('reset', function () {
      setTimeout(function () {
        if (counter) counter.textContent = '0 / ' + MAX + '자';
        $$('.field', form).forEach(function (f) {
          f.classList.remove('has-error');
          var err = $('.field__error', f); if (err) err.textContent = '';
        });
      }, 0);
    });

    var submitLabel = $('button[type="submit"]', form).innerHTML;

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var ok = true;
      var firstInvalid = null;
      Object.keys(rules).forEach(function (name) {
        if (!validate(name)) {
          ok = false;
          if (!firstInvalid) {
            var f = fieldOf(name);
            firstInvalid = f ? $('input, select, textarea', f) : null;
          }
        }
      });
      if (!ok) {
        if (firstInvalid) firstInvalid.focus();
        return;
      }

      var storeSel = form.elements.store;
      var typeSel = $('input[name="type"]:checked', form);
      var data = {
        receipt: makeReceipt(),
        name: form.elements.name.value.trim(),
        phone: form.elements.phone.value,
        message: form.elements.message.value.trim(),
        submittedAt: new Date().toISOString()
      };
      if (storeSel) data.store = storeSel.options[storeSel.selectedIndex].text;
      if (form.elements.visitDate) data.visitDate = form.elements.visitDate.value;
      if (typeSel) data.type = typeSel.value;

      var submitBtn = $('button[type="submit"]', form);
      submitBtn.disabled = true;
      submitBtn.textContent = '접수 중…';

      var done = function (success) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = submitLabel;
        if (!success) {
          alert('접수 중 문제가 생겼습니다. 잠시 후 다시 시도해 주세요.');
          return;
        }
        receiptEl.textContent = data.receipt;
        var rows = [
          ['방문 매장', data.store],
          ['방문일', data.visitDate],
          ['성함', data.name],
          ['연락처', data.phone],
          ['문의 유형', data.type],
          ['내용', data.message.length > 120 ? data.message.slice(0, 120) + '…' : data.message]
        ].filter(function (r) { return r[1] !== undefined; });
        summary.innerHTML = rows.map(function (r) {
          return '<div><dt>' + r[0] + '</dt><dd>' + escapeHTML(r[1]) + '</dd></div>';
        }).join('');
        openModal();
        form.reset();
        if (message && counter) counter.textContent = '0 / ' + MAX + '자';
        $$('.field', form).forEach(function (f) { f.classList.remove('has-error'); });
      };

      if (SITE.formEndpoint) {
        fetch(SITE.formEndpoint, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
          body: JSON.stringify(data)
        }).then(function (res) { done(res.ok); }).catch(function () { done(false); });
      } else {
        // 서버 연동 전: 브라우저에 임시 보관 (개발·시연용)
        try {
          var key = form.getAttribute('data-storage') || 'yurim_voc';
          var list = JSON.parse(localStorage.getItem(key) || '[]');
          list.push(data);
          localStorage.setItem(key, JSON.stringify(list));
        } catch (err) { /* 저장소 사용 불가 시 무시 */ }
        setTimeout(function () { done(true); }, 500);
      }
    });
  }

  /* ------------------------------------------------------------------------
     실행
     ------------------------------------------------------------------------ */
  function init() {
    renderHeader();
    renderFooter();
    initToTop();
    initImageFallback();
    initMenuFilter();
    initVoiceForm();
    initReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
