/* 여행면세 · 면세 한도 세금 + 항공사 수하물 */
(function () {
  "use strict";

  var state = { cur: "USD" };
  var FX = { USD: 1430, JPY: 9.4, KRW: 1 };
  var LIMIT_USD = 800;

  var AIRLINES = {
    ke: { name: "대한항공", cabin: 10, cabinSize: "55×40×20cm", checked: 23, checkedNote: "1개 (미주 2개)" },
    oz: { name: "아시아나항공", cabin: 10, cabinSize: "55×40×20cm", checked: 23, checkedNote: "1개 (미주 2개)" },
    "7c": { name: "제주항공", cabin: 10, cabinSize: "55×40×20cm", checked: 15, checkedNote: "운임별 구매" },
    lj: { name: "진에어", cabin: 10, cabinSize: "55×40×20cm", checked: 15, checkedNote: "운임별 구매" },
    tw: { name: "티웨이항공", cabin: 10, cabinSize: "55×40×20cm", checked: 15, checkedNote: "운임별 구매" },
    bx: { name: "에어부산", cabin: 10, cabinSize: "55×40×20cm", checked: 15, checkedNote: "운임별 구매" },
    mm: { name: "피치항공", cabin: 7, cabinSize: "50×40×25cm", checked: 20, checkedNote: "구매" },
    zg: { name: "집에어", cabin: 7, cabinSize: "56×36×23cm", checked: 30, checkedNote: "구매" }
  };

  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  function won(v) { return Math.round(v).toLocaleString("ko-KR"); }
  function n(v) { return parseFloat(v) || 0; }

  function renderDuty() {
    var amount = n($("#amount").value);
    var fx = n($("#fx").value) || FX[state.cur];
    var tariff = n($("#tariff").value) / 100;
    var limitFx = LIMIT_USD * (FX.USD || 1430);      // 한도는 달러 기준, 달러 환율로 환산
    var purchase = amount * fx;
    var over = Math.max(0, purchase - limitFx);
    var duty = over * tariff;
    var vat = (over + duty) * 0.1;
    var totalTax = duty + vat;
    var selfReport = totalTax * 0.7;

    var pill = $("#resPill");
    if (over <= 0) {
      pill.className = "pill pill--ok";
      pill.textContent = "면세 범위";
    } else if (totalTax < 150000) {
      pill.className = "pill pill--warn";
      pill.textContent = "과세 대상";
    } else {
      pill.className = "pill pill--danger";
      pill.textContent = "과세 대상";
    }

    $("#resTitle").textContent = over > 0 ? "예상 세금" : "면세 범위";
    $("#resBody").innerHTML =
      '<div class="result__big">' + (over > 0 ? won(totalTax) + "<small>원</small>" : "0<small>원</small>") + "</div>" +
      '<p class="result__sub">' + (over > 0
        ? "면세 한도(800달러 = " + won(limitFx) + "원)를 " + won(purchase - limitFx) + "원 넘었습니다. 이 초과분에 대한 예상 세금입니다."
        : "800달러 면세 한도 안에 들어옵니다. 다만 주류·담배·향수는 별도 한도를 확인하세요.") + "</p>" +
      '<ul class="kv">' +
        '<li><span class="k">구매 금액 (원화)</span><span class="v">' + won(purchase) + " 원</span></li>" +
        '<li><span class="k">면세 한도 (800달러)</span><span class="v">' + won(limitFx) + " 원</span></li>" +
        '<li><span class="k">과세 대상 금액</span><span class="v">' + won(over) + " 원</span></li>" +
        '<li><span class="k">관세 (' + Math.round(tariff * 1000) / 10 + '%)</span><span class="v">' + won(duty) + " 원</span></li>" +
        '<li><span class="k">부가세 (10%)</span><span class="v">' + won(vat) + " 원</span></li>" +
        '<li><span class="k">자진신고 시 (30% 감면)</span><span class="v">' + won(selfReport) + " 원</span></li>" +
      "</ul>" +
      (over > 0
        ? '<div class="box box--warn"><strong>자진신고하면 ' + won(totalTax - selfReport) + "원을 아낄 수 있습니다.</strong> 세관 직원이 발견하면 감면이 없고 가산세가 붙습니다.</div>"
        : '<div class="box box--ok"><strong>면세 범위입니다.</strong> 주류 1병(2L·400달러 이하), 담배 200개비, 향수 60ml의 개별 한도도 함께 확인하세요.</div>');

    $("#resFoot").innerHTML = "환율 " + won(fx) + "원 / 1" + state.cur + " 적용 · 관세율 " + Math.round(tariff * 1000) / 10 + "%<br>간이 계산입니다. 실제 세액은 물품 종류·과세가격 산정 방식에 따라 달라질 수 있습니다.";
  }

  function renderBag() {
    var key = $("#airline").value;
    var a = AIRLINES[key];
    var w = n($("#bagWeight").value);
    var overCabin = w - a.cabin;
    var overChecked = w - a.checked;
    var canCabin = overCabin <= 0;
    var canChecked = overChecked <= 0;

    var pill = $("#bagPill");
    if (canCabin) {
      pill.className = "pill pill--ok";
      pill.textContent = "기내 가능";
    } else if (canChecked) {
      pill.className = "pill pill--warn";
      pill.textContent = "위탁만 가능";
    } else {
      pill.className = "pill pill--danger";
      pill.textContent = "위탁도 초과";
    }

    $("#bagTitle").textContent = a.name + " · " + (canCabin ? "기내 반입 가능" : canChecked ? "위탁 수하물로" : "무게 초과");
    $("#bagBody").innerHTML =
      '<div class="result__big">' + (w % 1 === 0 ? w : w.toFixed(1)) + "<small>kg</small></div>" +
      '<p class="result__sub">' + (canCabin
        ? "기내 반입 기준(" + a.cabin + "kg)을 넘지 않습니다. 크기도 " + a.cabinSize + " 이내인지 확인하세요."
        : canChecked
          ? "기내 기준을 " + (Math.round(overCabin * 10) / 10) + "kg 넘습니다. 위탁 수하물로 부쳐야 합니다."
          : "위탁 기준(" + a.checked + "kg)도 " + (Math.round(overChecked * 10) / 10) + "kg 넘습니다. 초과 요금이 발생합니다.") + "</p>" +
      '<ul class="kv">' +
        '<li><span class="k">기내 한도</span><span class="v">' + a.cabin + " kg <em>" + a.cabinSize + "</em></span></li>" +
        '<li><span class="k">위탁 한도</span><span class="v">' + a.checked + " kg <em>" + a.checkedNote + "</em></span></li>" +
        '<li><span class="k">기내 초과</span><span class="v" style="color:' + (overCabin > 0 ? "var(--danger)" : "var(--ok)") + '">' + (overCabin > 0 ? "+" + Math.round(overCabin * 10) / 10 : "0") + " kg</span></li>" +
        '<li><span class="k">위탁 초과</span><span class="v" style="color:' + (overChecked > 0 ? "var(--danger)" : "var(--ok)") + '">' + (overChecked > 0 ? "+" + Math.round(overChecked * 10) / 10 : "0") + " kg</span></li>" +
      "</ul>" +
      '<div class="box">보조배터리·리튬 배터리는 반드시 기내에 들고 타세요. 액체류는 100ml 이하 용기, 1인 1L 비닐봉투로 제한됩니다.</div>';

    $("#bagFoot").innerHTML = a.name + " 국제선 일반석 기준 · 초과 요금은 노선과 구매 시점에 따라 다릅니다.<br>예약 후 항공사 공식 수하물 규정을 다시 확인하세요.";
  }

  function init() {
    $$("#curSeg button").forEach(function (b) {
      b.addEventListener("click", function () {
        state.cur = b.getAttribute("data-cur");
        $$("#curSeg button").forEach(function (x) { x.setAttribute("aria-pressed", String(x === b)); });
        $("#curSuffix").textContent = state.cur;
        $("#fx").value = FX[state.cur];
        $("#amount").value = state.cur === "KRW" ? 1500000 : state.cur === "JPY" ? 180000 : 1200;
        renderDuty();
      });
    });
    $("#amount").addEventListener("input", renderDuty);
    $("#fx").addEventListener("input", renderDuty);
    $("#tariff").addEventListener("change", renderDuty);
    $("#dutyForm").addEventListener("submit", function (e) {
      e.preventDefault();
      renderDuty();
      $("#result").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    $("#airline").addEventListener("change", renderBag);
    $("#bagWeight").addEventListener("input", renderBag);
    $("#bagForm").addEventListener("submit", function (e) {
      e.preventDefault();
      renderBag();
      $("#bagResult").scrollIntoView({ behavior: "smooth", block: "start" });
    });
    renderDuty();
    renderBag();
  }

  if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", init);
  else init();
})();
