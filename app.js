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

    $("#tkStatus").textContent = over > 0 ? "DUTY DUE" : "TAX FREE";
    $("#tkCur").textContent = state.cur;
    $("#tkFx").textContent = won(fx);
    $("#tkTariff").textContent = (Math.round(tariff * 1000) / 10) + "%";
    $("#tkFrom").textContent = "800";
    $("#tkTo").textContent = over > 0 ? (Math.round(totalTax / 10000) || 0) + "만" : "0";

    $("#resSum").innerHTML =
      '<li><span class="k">구매 금액</span><span class="v">' + won(purchase) + "원</span></li>" +
      '<li><span class="k">면세 한도</span><span class="v">' + won(limitFx) + "원<em>800 USD</em></span></li>" +
      '<li><span class="k">과세 대상</span><span class="v">' + won(over) + "원</span></li>" +
      '<li><span class="k">관세 (" + (Math.round(tariff * 1000) / 10) + "%)</span><span class="v">' + won(duty) + "원</span></li>" +
      '<li><span class="k">부가세 (10%)</span><span class="v">' + won(vat) + "원</span></li>" +
      '<li class="is-total"><span class="k">총 예상 세액</span><span class="v">' + won(totalTax) + "원</span></li>" +
      '<li><span class="k">자진신고 시 (30% 감면)</span><span class="v">' + won(selfReport) + "원</span></li>";

    $("#tkStamps").innerHTML = over <= 0
      ? '<span class="tk__stamp tk__stamp--pass">면세 PASS</span>'
      : (totalTax < 150000
        ? '<span class="tk__stamp tk__stamp--hold">과세 HOLD</span>'
        : '<span class="tk__stamp tk__stamp--over">과세 OVER</span>');

    var doItems = [];
    if (over > 0) {
      doItems.push("<li>세관 통과 전 <b>자진신고</b>하면 <em>" + won(totalTax - selfReport) + "원</em>을 아낄 수 있어요</li>");
      doItems.push("<li>과세 대상은 <b>" + won(over) + "원</b> — 구매 영수증을 함께 보관하세요</li>");
    } else {
      doItems.push("<li>구매 금액 <b>" + won(purchase) + "원</b>은 800달러 한도 안에 들어옵니다</li>");
      doItems.push("<li>남은 한도는 <b>" + won(Math.max(0, limitFx - purchase)) + "원</b>입니다</li>");
    }
    doItems.push("<li>주류 <b>1병(2L·400달러 이하)</b>, 담배 <b>200개비</b>, 향수 <b>60ml</b>는 별도 한도예요</li>");
    doItems.push("<li>미화 <b>1,000달러</b>를 넘으면 목록통관이 아닌 일반통관 대상입니다</li>");
    $("#resDo").innerHTML = doItems.join("");

    $("#resFoot").innerHTML = "환율 " + won(fx) + "원 / 1" + state.cur + " 적용 · 관세율 " + (Math.round(tariff * 1000) / 10) + "%<br>간이 계산입니다. 실제 세액은 물품 종류·과세가격 산정 방식에 따라 달라질 수 있습니다.";

  }

  function renderBag() {
    var key = $("#airline").value;
    var a = AIRLINES[key];
    var w = n($("#bagWeight").value);
    var overCabin = w - a.cabin;
    var overChecked = w - a.checked;
    var canCabin = overCabin <= 0;
    var canChecked = overChecked <= 0;

    var verdictTxt = canCabin ? "기내 반입 가능" : (canChecked ? "위탁 수하물로" : "무게 초과");
    $("#bagStatus").textContent = canCabin ? "CABIN OK" : (canChecked ? "CHECKED ONLY" : "OVERWEIGHT");
    $("#bagAir").textContent = a.name;
    $("#bagKg").textContent = (w % 1 === 0 ? w : w.toFixed(1)) + "kg";
    $("#bagSize").textContent = a.cabinSize;
    $("#bagFrom").textContent = a.cabin;
    $("#bagTo").textContent = a.checked;

    $("#bagSum").innerHTML =
      '<li><span class="k">캐리어 무게</span><span class="v">' + (w % 1 === 0 ? w : w.toFixed(1)) + "kg</span></li>" +
      '<li><span class="k">기내 초과</span><span class="v" style="color:' + (overCabin > 0 ? "var(--danger)" : "var(--ok)") + '">' + (overCabin > 0 ? "+" + Math.round(overCabin * 10) / 10 : "0") + "kg</span></li>" +
      '<li><span class="k">위탁 초과</span><span class="v" style="color:' + (overChecked > 0 ? "var(--danger)" : "var(--ok)") + '">' + (overChecked > 0 ? "+" + Math.round(overChecked * 10) / 10 : "0") + "kg</span></li>" +
      '<li class="is-total"><span class="k">판정</span><span class="v">' + verdictTxt + "</span></li>";

    $("#bagStamps").innerHTML =
      (canCabin
        ? '<span class="tk__stamp tk__stamp--pass">기내 PASS</span>'
        : '<span class="tk__stamp tk__stamp--over">기내 초과 ' + (Math.round(overCabin * 10) / 10) + 'kg</span>') +
      (canChecked
        ? '<span class="tk__stamp tk__stamp--pass">위탁 PASS</span>'
        : '<span class="tk__stamp tk__stamp--over">위탁 초과 ' + (Math.round(overChecked * 10) / 10) + 'kg</span>');

    var bagDo = [];
    if (canCabin) {
      bagDo.push("<li>기내 한도 <b>" + a.cabin + "kg</b> 안입니다 — 크기도 <b>" + a.cabinSize + "</b> 이내인지 확인하세요</li>");
    } else if (canChecked) {
      bagDo.push("<li>기내 기준을 <b>" + (Math.round(overCabin * 10) / 10) + "kg</b> 넘습니다 — 위탁으로 부치세요</li>");
    } else {
      bagDo.push("<li>위탁 기준도 <b>" + (Math.round(overChecked * 10) / 10) + "kg</b> 넘습니다 — 초과 요금이 붙습니다</li>");
    }
    bagDo.push("<li>보조배터리·리튬 배터리는 <b>반드시 기내</b>에 들고 타세요</li>");
    bagDo.push("<li>액체류는 <b>100ml 이하 용기</b>, 1L 비닐봉투 1개로</li>");
    bagDo.push("<li>LCC는 <b>출발 24시간 전</b>까지 위탁 수하물을 미리 구매하면 저렴합니다</li>");
    $("#bagDo").innerHTML = bagDo.join("");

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
