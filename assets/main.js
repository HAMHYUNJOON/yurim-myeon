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
      { href: 'about.html',   label: '브랜드 스토리', en: 'STORY', sub: [
        { href: 'about.html#greeting', label: '인사말' },
        { href: 'about.html#history',  label: '연혁' },
        { href: 'about.html#awards',   label: '세월이 증명한 맛' }
      ] },
      { href: 'menu.html',    label: '메뉴 안내',   en: 'MENU', sub: [
        { href: 'menu.html#all-menu', label: '전체 메뉴' },
        { href: 'menu.html#hmr',      label: 'HMR 밀키트' }
      ] },
      { href: 'contact.html', label: '매장', en: 'STORES' },
      { href: 'franchise.html', label: '창업문의', en: 'FRANCHISE' }
    ],
    company: {
      name: '주식회사 유림면',
      ceo: '김상춘',
      bizNo: '321-81-03451',
      address: '서울 중구 서소문로 139-1',
      tel: '02-2633-9136'
    },
    // 창업문의 폼 전송 주소 (구글 Apps Script 웹 앱 → 구글 시트 '문의' 탭)
    formEndpoint: 'https://script.google.com/macros/s/AKfycbxEPjqbZd3_aF8lapSoI6izmY1EPFkyVJr3NFO9nd8Z9l-ZDDkLdLz4Ao2Xsmfkt5Kv/exec'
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
      var sub = item.sub ? '<ul class="gnb__sub">' + item.sub.map(function (s) {
        return '<li><a href="' + s.href + '">' + s.label + '</a></li>';
      }).join('') + '</ul>' : '';
      return '<li' + (item.sub ? ' class="has-sub"' : '') + '><a href="' + item.href + '"' + current + '>' + item.label + '</a>' + sub + '</li>';
    }).join('');

    var mobileLinks = SITE.nav.map(function (item) {
      var current = item.href === page ? ' aria-current="page"' : '';
      var sub = item.sub ? '<ul class="mobile-nav__sub">' + item.sub.map(function (s) {
        return '<li><a href="' + s.href + '">' + s.label + '</a></li>';
      }).join('') + '</ul>' : '';
      if (item.sub) {
        return '<li class="has-sub"><a class="mobile-nav__parent" href="' + item.href + '"' + current + ' aria-expanded="false" role="button"><small>' + item.en + '</small>' + item.label + '<span class="mobile-nav__caret" aria-hidden="true"></span></a>' + sub + '</li>';
      }
      return '<li><a href="' + item.href + '"' + current + '><small>' + item.en + '</small>' + item.label + '</a>' + sub + '</li>';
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
      if (a.classList.contains('mobile-nav__parent')) {
        a.addEventListener('click', function (e) {
          e.preventDefault();
          var li = a.parentNode;
          var open = !li.classList.contains('is-expanded');
          li.classList.toggle('is-expanded', open);
          a.setAttribute('aria-expanded', String(open));
        });
        return;
      }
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
            '<li><a href="contact.html#store-city-hall">유림면 시청 본점</a></li>' +
            '<li><a href="contact.html#store-yeouido">유림면 여의도 TP타워점</a></li>' +
            '<li><a href="contact.html#store-incheon">유림면 롯데백화점 인천점</a></li>' +
            '<li><a href="contact.html#store-anseong">유림면 안성점</a></li>' +
          '</ul></div>' +
        '</div>' +
        '<div class="footer__bottom">' +
          '<div>' +
          '<p class="footer__biz">' +
            '<span>상호 : ' + escapeHTML(c.name) + '</span> ' +
            '<span>대표이사 : ' + escapeHTML(c.ceo) + '</span> ' +
            '<span>사업자등록번호 : ' + escapeHTML(c.bizNo) + '</span> ' +
            '<span>주소 : ' + escapeHTML(c.address) + '</span> ' +
            '<span>대표전화 : ' + escapeHTML(c.tel) + '</span>' +
          '</p>' +
          '<p class="footer__privacy"><button type="button" class="footer__privacy-btn" aria-haspopup="dialog" aria-controls="privacy-dialog">개인정보처리방침</button></p>' +
          '</div>' +
          '<p>&copy; ' + year + ' YURIM-MYEON. All rights reserved.</p>' +
        '</div>' +
      '</div>';
    mount.replaceWith(footer);
    initPrivacy(c);
  }

  /* 개인정보처리방침: 하단 버튼을 누르면 열리고, 닫기·Esc·바깥 누르기로 닫힘 */
  function initPrivacy(c) {
    var btn = $('.footer__privacy-btn');
    if (!btn) return;
    var dlg = document.createElement('dialog');
    dlg.id = 'privacy-dialog';
    dlg.className = 'privacy';
    dlg.setAttribute('aria-labelledby', 'privacy-title');
    dlg.innerHTML =
      '<div class="privacy__inner">' +
        '<h2 class="privacy__title" id="privacy-title" tabindex="-1">개인정보처리방침</h2>' +
        '<p>' + escapeHTML(c.name) + '(이하 \'회사\')는 홈페이지 이용자의 개인정보를 다음과 같이 처리합니다.</p>' +
        '<h3>1. 방문 통계 (Google Analytics)</h3>' +
        '<ul>' +
          '<li>방문 통계를 익명으로 집계하기 위해 Google의 Google Analytics를 사용합니다.</li>' +
          '<li>수집 항목: 본 페이지, 유입 경로, 기기 종류 등 이용 기록. 성함·연락처처럼 개인을 바로 알아볼 수 있는 정보는 수집하지 않습니다.</li>' +
          '<li>이 과정에서 쿠키(이용자 기기에 저장되는 작은 파일)가 사용되며, 수집된 정보는 Google이 처리합니다.</li>' +
          '<li>쿠키 거부: 사용하시는 브라우저 설정에서 쿠키 저장을 거부하거나 삭제할 수 있습니다.</li>' +
        '</ul>' +
        '<h3>2. 창업문의</h3>' +
        '<ul>' +
          '<li>수집 항목: 성함, 연락처, 문의 내용</li>' +
          '<li>이용 목적: 창업 문의 확인 및 상담 안내</li>' +
          '<li>보유 기간: 문의 처리 완료 후 1년 보관 후 파기</li>' +
          '<li>보관 방법: 접수된 문의는 회사가 관리하는 Google 스프레드시트에 저장됩니다.</li>' +
          '<li>개인정보 수집·이용에 동의하지 않을 수 있으며, 동의하지 않으면 창업문의를 접수할 수 없습니다.</li>' +
        '</ul>' +
        '<h3>3. 문의처</h3>' +
        '<ul><li>개인정보 관련 문의: ' + escapeHTML(c.name) + ' 대표전화 ' + escapeHTML(c.tel) + '</li></ul>' +
        '<div class="privacy__actions"><button type="button" class="btn btn--ghost privacy__close">닫기</button></div>' +
      '</div>';
    document.body.appendChild(dlg);
    var supported = typeof dlg.showModal === 'function';
    function open() {
      if (supported) dlg.showModal(); else dlg.setAttribute('open', '');
      document.documentElement.classList.add('privacy-open');
      dlg.scrollTop = 0;
      dlg.querySelector('.privacy__title').focus({ preventScroll: true });
    }
    function close() {
      if (supported && dlg.open) dlg.close(); else dlg.removeAttribute('open');
    }
    dlg.addEventListener('close', function () {
      document.documentElement.classList.remove('privacy-open');
      btn.focus();
    });
    btn.addEventListener('click', open);
    dlg.querySelector('.privacy__close').addEventListener('click', close);
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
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
     8. 창업문의 폼 (franchise.html)
     ------------------------------------------------------------------------ */
  function initVoiceForm() {
    var form = $('#voc-form');
    if (!form) return;

    var modal = $('#voc-modal');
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

    var statusEl = $('#voc-status');
    function setStatus(msg) {
      if (!statusEl) return;
      statusEl.textContent = msg;
      statusEl.hidden = !msg;
    }

    form.addEventListener('reset', function () {
      setTimeout(function () {
        if (counter) counter.textContent = '0 / ' + MAX + '자';
        setStatus('');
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

      setStatus('');
      var submitBtn = $('button[type="submit"]', form);
      submitBtn.disabled = true;
      submitBtn.textContent = '보내는 중…';

      var done = function (success) {
        submitBtn.disabled = false;
        submitBtn.innerHTML = submitLabel;
        if (!success) {
          setStatus('문의를 보내지 못했습니다. 인터넷 연결을 확인하신 뒤 잠시 후 다시 시도해 주세요.');
          return;
        }
        openModal();
        form.reset();
      };

      // 숨김 칸(website)이 채워져 있으면 자동 입력 프로그램으로 보고 보내지 않습니다.
      var trap = form.elements.website;
      if (trap && trap.value) { done(true); return; }

      if (!SITE.formEndpoint) { done(false); return; }

      var body = new URLSearchParams();
      body.append('name', form.elements.name.value.trim());
      body.append('phone', form.elements.phone.value);
      body.append('message', form.elements.message.value.trim());
      body.append('agree', form.elements.agree.checked ? 'Y' : '');
      body.append('website', trap ? trap.value : '');

      // 구글 Apps Script는 다른 주소에서 응답 내용을 읽을 수 없어(no-cors),
      // 요청이 전달되면 성공, 네트워크 오류가 나면 실패로 처리합니다.
      fetch(SITE.formEndpoint, { method: 'POST', mode: 'no-cors', body: body })
        .then(function () { done(true); })
        .catch(function () { done(false); });
    });
  }

  /* ------------------------------------------------------------------------
     9. 홈 창업문의 팝업 (index.html)
     ------------------------------------------------------------------------ */
  function initPromoPopup() {
    var modal = $('#promo-modal');
    if (!modal) return;
    var group = $('.promo__group', modal);
    // 팝업별 "오늘 하루 보지 않기" 저장 키 (창업문의는 예전 키 그대로)
    var KEYS = { franchise: 'yurim_promo_hide_until', stores: 'yurim_stores_hide_until' };
    var panels = $$('[data-promo-panel]', modal);
    panels.forEach(function (p) {
      var k = KEYS[p.getAttribute('data-promo-panel')];
      try {
        if (k && Number(localStorage.getItem(k) || 0) > Date.now()) p.hidden = true;
      } catch (e) { /* 저장소 사용 불가 시 그냥 표시 */ }
    });
    function visible() { return panels.filter(function (p) { return !p.hidden; }); }
    if (!visible().length) return;

    var lastFocus = null;
    function focusables() {
      return $$('a[href], button', modal).filter(function (el) { return !el.closest('[hidden]'); });
    }
    function onKey(e) {
      if (e.key === 'Escape') hide();
      if (e.key === 'Tab') { // 포커스 가두기
        var f = focusables();
        var first = f[0], last = f[f.length - 1];
        if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus(); }
        else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus(); }
      }
    }
    function show() {
      lastFocus = document.activeElement;
      modal.classList.add('is-open');
      modal.setAttribute('aria-hidden', 'false');
      document.body.classList.add('is-locked');
      document.addEventListener('keydown', onKey);
      var cta = $('a.btn', visible()[0]) || focusables()[0];
      if (cta) cta.focus();
    }
    function hide() {
      modal.classList.remove('is-open');
      modal.setAttribute('aria-hidden', 'true');
      document.body.classList.remove('is-locked');
      document.removeEventListener('keydown', onKey);
      if (lastFocus && lastFocus.focus) lastFocus.focus();
    }
    function closePanel(p) {
      p.hidden = true;
      if (!visible().length) hide();
      else { var f = focusables(); if (f[0]) f[0].focus(); }
    }
    panels.forEach(function (p) {
      $$('[data-promo-close]', p).forEach(function (b) {
        b.addEventListener('click', function () { closePanel(p); });
      });
      var today = $('[data-promo-today]', p);
      if (today) today.addEventListener('click', function () {
        var end = new Date();
        end.setHours(23, 59, 59, 999); // 오늘 자정까지
        try { localStorage.setItem(KEYS[p.getAttribute('data-promo-panel')], String(end.getTime())); } catch (e) { /* 무시 */ }
        closePanel(p);
      });
    });
    modal.addEventListener('click', function (e) { if (e.target === modal || e.target === group) hide(); });

    setTimeout(show, 1000);
  }

  /* ------------------------------------------------------------------------
     사진 슬라이드 ([data-slider]): 화살표, 점, 손가락으로 넘기기
     ------------------------------------------------------------------------ */
  function initSliders() {
    $$('[data-slider]').forEach(function (el) {
      var track = $('.slider__track', el);
      var slides = $$('img', track);
      if (slides.length < 2) return;
      var i = 0;
      function mk(cls, label, html) {
        var b = document.createElement('button');
        b.type = 'button'; b.className = cls; b.setAttribute('aria-label', label);
        if (html) b.innerHTML = html;
        return b;
      }
      var prev = mk('slider__btn slider__btn--prev', '이전 사진', '&#8249;');
      var next = mk('slider__btn slider__btn--next', '다음 사진', '&#8250;');
      var dots = document.createElement('div');
      dots.className = 'slider__dots';
      var dotBtns = slides.map(function (_, n) {
        var d = mk('slider__dot', (n + 1) + '번째 사진');
        d.addEventListener('click', function () { go(n); });
        dots.appendChild(d);
        return d;
      });
      el.appendChild(prev); el.appendChild(next); el.appendChild(dots);
      function go(n) {
        i = (n + slides.length) % slides.length;
        track.style.transform = 'translateX(' + (-100 * i) + '%)';
        dotBtns.forEach(function (d, k) { d.classList.toggle('is-active', k === i); });
        slides.forEach(function (s) { s.loading = 'eager'; });
      }
      prev.addEventListener('click', function () { go(i - 1); });
      next.addEventListener('click', function () { go(i + 1); });
      var x0 = null, y0 = 0;
      el.addEventListener('touchstart', function (e) { x0 = e.touches[0].clientX; y0 = e.touches[0].clientY; }, { passive: true });
      el.addEventListener('touchend', function (e) {
        if (x0 === null) return;
        var dx = e.changedTouches[0].clientX - x0, dy = e.changedTouches[0].clientY - y0;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? i + 1 : i - 1);
        x0 = null;
      });
      dotBtns[0].classList.add('is-active');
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
    initVoiceForm();
    initPromoPopup();
    initSliders();
    initReveal();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
