(function () {
  "use strict";

  var APP_STORE_URL = "https://apps.apple.com/tr/app/universe-app/id6761912452?l=tr";
  var PLAY_STORE_URL = "https://play.google.com/store/apps/details?id=com.ogrencisosyalagi.app";
  var SUPPORT_EMAIL = "memodee333@gmail.com";
  var IS_ANDROID = /android/i.test(String(navigator.userAgent || ""));

  function collectAuthParams() {
    var params = new URLSearchParams(window.location.search);
    var hash = String(window.location.hash || "").replace(/^#/, "");
    if (!hash) return params;

    var hashParams = new URLSearchParams(hash);
    hashParams.forEach(function (value, key) {
      if (!params.has(key)) params.set(key, value);
    });
    return params;
  }

  function resolveAuthLandingTarget(params) {
    var authKeys = [
      "access_token",
      "code",
      "error",
      "error_code",
      "error_description",
      "flow",
      "refresh_token",
      "state",
      "token_hash",
      "type",
    ];
    var hasAuthPayload = authKeys.some(function (key) {
      return params.has(key);
    });
    if (!hasAuthPayload) return null;

    var flow = String(params.get("flow") || "").trim().toLowerCase();
    var type = String(params.get("type") || "").trim().toLowerCase();
    if (flow === "password-reset" || type === "recovery") return "reset-password/";
    return "auth/callback/";
  }

  function redirectRootAuthLandingIfNeeded() {
    if (!document.body.classList.contains("page-home")) return;
    var params = collectAuthParams();
    var target = resolveAuthLandingTarget(params);
    if (!target) return;

    var nextUrl = new URL(target, window.location.href);
    nextUrl.search = window.location.search;
    nextUrl.hash = window.location.hash;
    if (nextUrl.toString() !== window.location.href) window.location.replace(nextUrl.toString());
  }

  function setupAuthenticCaptureCarousel() {
    var carousel = document.querySelector("[data-authentic-carousel]");
    if (!carousel) return;

    var images = Array.prototype.slice.call(carousel.querySelectorAll("img[data-label]"));
    var progress = Array.prototype.slice.call(document.querySelectorAll("[data-carousel-progress] span"));
    var caption = document.querySelector("[data-carousel-caption]");
    var preview = carousel.closest(".app-preview");
    var index = 0;
    var timer = null;
    var reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    function show(nextIndex) {
      index = (nextIndex + images.length) % images.length;
      images.forEach(function (image, imageIndex) {
        var active = imageIndex === index;
        image.classList.toggle("is-active", active);
        image.setAttribute("aria-hidden", active ? "false" : "true");
      });
      progress.forEach(function (dot, dotIndex) {
        dot.classList.toggle("is-active", dotIndex === index);
      });
      if (caption) caption.textContent = images[index].getAttribute("data-label") + " · Uygulamayı indir";
    }

    function stop() {
      if (timer) window.clearInterval(timer);
      timer = null;
    }

    function start() {
      stop();
      if (reduceMotion || images.length < 2) return;
      timer = window.setInterval(function () {
        show(index + 1);
      }, 3200);
    }

    show(0);
    start();

    if (preview) {
      preview.addEventListener("mouseenter", stop);
      preview.addEventListener("mouseleave", start);
      preview.addEventListener("focusin", stop);
      preview.addEventListener("focusout", start);
    }

    document.addEventListener("visibilitychange", function () {
      if (document.hidden) stop();
      else start();
    });
  }

  function getPreviewState(allowed, fallback) {
    var state = String(new URLSearchParams(window.location.search).get("state") || "").toLowerCase();
    return allowed.indexOf(state) >= 0 ? state : fallback;
  }

  function setStatusPanel(panel, config) {
    if (!panel) return;
    panel.setAttribute("data-tone", config.tone);
    var eyebrow = panel.querySelector("[data-status-eyebrow]");
    var title = panel.querySelector("[data-status-title]");
    var body = panel.querySelector("[data-status-body]");
    if (eyebrow) eyebrow.textContent = config.eyebrow;
    if (title) title.textContent = config.title;
    if (body) body.textContent = config.body;
  }

  function configureAction(action, config) {
    if (!action) return;
    if (!config) {
      action.hidden = true;
      return;
    }

    action.hidden = false;
    action.textContent = config.label;
    action.classList.toggle("btn-primary", config.style === "primary");
    action.classList.toggle("btn-secondary", config.style === "secondary");
    action.classList.toggle("btn-danger", config.style === "danger");
    action.toggleAttribute("disabled", Boolean(config.disabled));
    action.setAttribute("aria-disabled", config.disabled ? "true" : "false");
    if (config.disabled) action.setAttribute("tabindex", "-1");
    else action.removeAttribute("tabindex");
    if (config.href) action.setAttribute("href", config.href);
    else action.removeAttribute("href");
  }

  function setupSupportPage() {
    if (document.body.getAttribute("data-page") !== "support") return;
    var panel = document.querySelector("[data-status-panel]");
    var primary = document.querySelector("[data-support-primary]");
    var states = {
      default: {
        tone: "info",
        eyebrow: "İLETİŞİM",
        title: SUPPORT_EMAIL,
        body: "E-posta göndererek UniVerse ekibine ulaşabilirsin.",
      },
      loading: {
        tone: "loading",
        eyebrow: "HAZIRLANIYOR",
        title: "E-posta hazırlanıyor",
        body: "Doğrulanmış destek adresine yönlendiriliyorsun.",
      },
      success: {
        tone: "success",
        eyebrow: "HAZIR",
        title: "E-posta uygulaması açıldı",
        body: "Mesajını " + SUPPORT_EMAIL + " adresine gönderebilirsin.",
      },
      error: {
        tone: "error",
        eyebrow: "BİR SORUN OLUŞTU",
        title: "E-posta uygulaması açılamadı",
        body: SUPPORT_EMAIL + " adresini manuel olarak kullanabilirsin.",
      },
    };
    var currentState = getPreviewState(Object.keys(states), "default");

    function render(state) {
      currentState = state;
      setStatusPanel(panel, states[state]);
      primary.textContent = state === "error" ? "Adresi Kopyala" : "E-posta Gönder";
      primary.setAttribute("href", state === "error" ? "#" : "mailto:" + SUPPORT_EMAIL);
    }

    primary.addEventListener("click", function (event) {
      if (currentState !== "error") return;
      event.preventDefault();
      if (!navigator.clipboard || !navigator.clipboard.writeText) {
        window.location.href = "mailto:" + SUPPORT_EMAIL;
        return;
      }
      navigator.clipboard.writeText(SUPPORT_EMAIL).then(function () {
        primary.textContent = "Adres Kopyalandı";
      }).catch(function () {
        window.location.href = "mailto:" + SUPPORT_EMAIL;
      });
    });

    render(currentState);
  }

  function setupAccountDeletePage() {
    if (document.body.getAttribute("data-page") !== "account-delete") return;
    var panel = document.querySelector("[data-account-panel]");
    var eyebrow = panel.querySelector("[data-account-eyebrow]");
    var title = panel.querySelector("[data-account-title]");
    var body = panel.querySelector("[data-account-body]");
    var warning = panel.querySelector("[data-account-warning]");
    var primary = panel.querySelector("[data-account-primary]");
    var secondary = panel.querySelector("[data-account-secondary]");
    var state = getPreviewState(["default", "confirm", "loading", "error", "success"], "default");

    function render(nextState) {
      state = nextState;
      panel.setAttribute("data-account-state", state);
      panel.style.borderColor = state === "error" ? "var(--color-error)" : "var(--color-border-default)";
      eyebrow.textContent = state === "success" ? "TAMAMLANDI" : "HESAP YÖNETİMİ";

      if (state === "success") {
        title.textContent = "İşlem tamamlandı";
        body.textContent = "Uygulama karşılama ekranına dönülüyor.";
        warning.hidden = true;
        configureAction(primary, null);
        configureAction(secondary, null);
        return;
      }

      title.textContent = "Hesabı Sil";
      body.textContent = state === "loading" ? "Siliniyor..." : state === "error" ? "Hesap silinemedi. Tekrar dene." : "Hesabını kalıcı olarak sil";
      warning.hidden = state === "default";
      warning.textContent = "Bu işlemi geri alamazsın; tüm veriler kalıcı olarak silinecek.";

      if (state === "default") {
        configureAction(primary, { label: "Uygulamada Aç", style: "primary", href: "ogrencisosyalagi://" });
        configureAction(secondary, { label: "Destek", style: "secondary", href: "mailto:" + SUPPORT_EMAIL });
      } else if (state === "confirm") {
        configureAction(primary, { label: "Uygulamada Devam Et", style: "danger", href: "ogrencisosyalagi://" });
        configureAction(secondary, { label: "Vazgeç", style: "secondary", href: "./" });
      } else if (state === "loading") {
        configureAction(primary, { label: "Siliniyor...", style: "danger", disabled: true });
        configureAction(secondary, { label: "Vazgeç", style: "secondary", disabled: true });
      } else {
        configureAction(primary, { label: "Uygulamayı indir", style: "danger", href: APP_STORE_URL });
        configureAction(secondary, { label: "Destek", style: "secondary", href: "mailto:" + SUPPORT_EMAIL });
      }
    }

    render(state);
  }

  function buildDeepLink(target, flow) {
    var params = collectAuthParams();
    params.delete("ui-state");
    params.delete("manual");
    if (!params.has("flow")) params.set("flow", flow);
    var query = params.toString();
    return "ogrencisosyalagi://" + target + (query ? "?" + query : "");
  }

  function setupDeepLinkPage(page, target, flow, states) {
    if (document.body.getAttribute("data-page") !== page) return;
    var panel = document.querySelector("[data-status-panel]");
    var primary = document.querySelector("[data-deep-link-primary]");
    var secondary = document.querySelector("[data-home-action]");
    var params = collectAuthParams();
    var explicitState = String(params.get("ui-state") || "").toLowerCase();
    var errorMessage = params.get("error_description") || params.get("error");
    var manual = params.get("manual") === "1";
    var fallback = page === "auth-callback" ? "loading" : "default";
    var state = Object.prototype.hasOwnProperty.call(states, explicitState) ? explicitState : errorMessage ? "error" : fallback;

    function render(nextState) {
      state = nextState;
      var config = states[state];
      if (state === "error" && errorMessage) {
        config = Object.assign({}, config, { body: errorMessage });
      }
      setStatusPanel(panel, config);
      primary.textContent = state === "error" && page === "auth-callback" ? "Giriş Ekranına Dön" : "Uygulamayı Aç";
      primary.setAttribute("href", buildDeepLink(target, flow));
      secondary.textContent = "Ana Sayfaya Dön";
    }

    function openApp() {
      window.location.href = buildDeepLink(target, flow);
    }

    primary.addEventListener("click", function (event) {
      event.preventDefault();
      if (page === "reset-password" && state !== "error") render("loading");
      openApp();
    });

    render(state);

    if (manual || errorMessage || explicitState === "error") return;
    if (page === "reset-password" && !explicitState) {
      window.setTimeout(function () {
        render("loading");
      }, 220);
    }
    window.setTimeout(openApp, 650);
  }

  var authStates = {
    loading: {
      tone: "loading",
      eyebrow: "GÜVENLİ YÖNLENDİRME",
      title: "UniVerse açılıyor",
      body: "Doğrulama bağlantısı güvenli şekilde UniVerse uygulamasına aktarılıyor...",
    },
    success: {
      tone: "success",
      eyebrow: "DOĞRULANDI",
      title: "E-posta Doğrulandı!",
      body: "Hesabın başarıyla aktifleşti. Ana sayfaya yönlendiriliyorsun...",
    },
    error: {
      tone: "error",
      eyebrow: "DOĞRULAMA BAŞARISIZ",
      title: "Doğrulama Başarısız",
      body: "Bir hata oluştu. Linkin süresi dolmuş olabilir.",
    },
  };

  var resetStates = {
    default: {
      tone: "info",
      eyebrow: "ŞİFRE YENİLEME",
      title: "Şifre yenilemeye devam et",
      body: "Güvenli şifre yenileme ekranını UniVerse uygulamasında aç.",
    },
    loading: {
      tone: "loading",
      eyebrow: "BAĞLANTI KONTROLÜ",
      title: "Bağlantı kontrol ediliyor...",
      body: "Bağlantı sadece kısa süre geçerlidir.",
    },
    success: {
      tone: "success",
      eyebrow: "TAMAMLANDI",
      title: "Şifre Güncellendi!",
      body: "Şifren başarıyla değiştirildi. Giriş ekranına yönlendiriliyorsun...",
    },
    error: {
      tone: "error",
      eyebrow: "BİR SORUN OLUŞTU",
      title: "Şifre değiştirilemedi",
      body: "Şifre değiştirilemedi. Lütfen tekrar deneyin.",
    },
  };

  redirectRootAuthLandingIfNeeded();
  setupAuthenticCaptureCarousel();
  setupSupportPage();
  setupAccountDeletePage();
  setupDeepLinkPage("auth-callback", "auth/callback", "signup", authStates);
  setupDeepLinkPage("reset-password", "reset-password", "password-reset", resetStates);

  document.querySelectorAll("[data-app-store]").forEach(function (link) {
    link.setAttribute("href", APP_STORE_URL);
  });
  document.querySelectorAll("[data-play-store]").forEach(function (link) {
    link.setAttribute("href", PLAY_STORE_URL);
  });
  document.querySelectorAll("[data-smart-store]").forEach(function (link) {
    link.setAttribute("href", IS_ANDROID ? PLAY_STORE_URL : APP_STORE_URL);
    link.textContent = IS_ANDROID ? "Google Play’den indir" : "App Store’dan indir";
  });
  if (IS_ANDROID) {
    var heroActions = document.querySelector("[data-hero-store-actions]");
    if (heroActions) {
      var appLink = heroActions.querySelector("[data-app-store]");
      var playLink = heroActions.querySelector("[data-play-store]");
      if (appLink && playLink) {
        playLink.classList.remove("btn-secondary");
        playLink.classList.add("btn-primary");
        appLink.classList.remove("btn-primary");
        appLink.classList.add("btn-secondary");
        heroActions.insertBefore(playLink, appLink);
      }
    }
  }
})();
