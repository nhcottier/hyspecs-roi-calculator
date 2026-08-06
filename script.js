const inputs = {
  burnRate: document.querySelector("#burnRate"),
  dieselPrice: document.querySelector("#dieselPrice"),
  idleHours: document.querySelector("#idleHours"),
  fleetSize: document.querySelector("#fleetSize"),
  hydraulicMaintenance: document.querySelector("#hydraulicMaintenance"),
  engineWear: document.querySelector("#engineWear"),
  ohsCost: document.querySelector("#ohsCost"),
  carbonLiability: document.querySelector("#carbonLiability"),
  systemCost: document.querySelector("#systemCost"),
  traditionalPtoCost: document.querySelector("#traditionalPtoCost"),
  eecaFunding: document.querySelector("#eecaFunding"),
  analysisYears: document.querySelector("#analysisYears"),
  electricityPrice: document.querySelector("#electricityPrice"),
  kwhPerDieselLitre: document.querySelector("#kwhPerDieselLitre"),
  drivingRechargeLitresPerKwh: document.querySelector("#drivingRechargeLitresPerKwh"),
};

const outputs = {
  burnRate: document.querySelector("#burnRateOutput"),
  dieselPrice: document.querySelector("#dieselPriceOutput"),
  idleHours: document.querySelector("#idleHoursOutput"),
  fleetSize: document.querySelector("#fleetSizeOutput"),
  annualCost: document.querySelector("#annualCost"),
  annualCostNote: document.querySelector("#annualCostNote"),
  dieselWasted: document.querySelector("#dieselWasted"),
  co2Emitted: document.querySelector("#co2Emitted"),
  periodCost: document.querySelector("#periodCost"),
  periodLabel: document.querySelector("#periodLabel"),
  payback: document.querySelector("#payback"),
  perTruckTotal: document.querySelector("#perTruckTotal"),
  annualKwh: document.querySelector("#annualKwh"),
  rechargingCost: document.querySelector("#rechargingCost"),
  drivingRechargeFuelBurn: document.querySelector("#drivingRechargeFuelBurn"),
  bars: document.querySelector("#bars"),
};

const form = document.querySelector("#calculator");
const printButton = document.querySelector("#printResults");
const emailButton = document.querySelector("#emailResults");
const copyrightYear = document.querySelector("#copyrightYear");
let latestResult = {};

copyrightYear.textContent = new Date().getFullYear();

const defaults = Object.fromEntries(
  Object.entries(inputs).map(([key, input]) => [key, input.defaultValue])
);

const currency = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  maximumFractionDigits: 0,
});

const litreCurrency = new Intl.NumberFormat("en-AU", {
  style: "currency",
  currency: "AUD",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

const number = new Intl.NumberFormat("en-AU", {
  maximumFractionDigits: 0,
});

function value(key) {
  return Number(inputs[key].value) || 0;
}

function formatYears(years) {
  if (!Number.isFinite(years)) return "n/a";
  if (years > 15) return "15+ yrs";
  return `${years.toFixed(years < 10 ? 1 : 0)} yrs`;
}

function escapeHTML(value) {
  return String(value).replace(/[&<>"']/g, (character) => {
    const entities = {
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;",
    };
    return entities[character];
  });
}

function reportRow(label, value) {
  return `<tr><th scope="row">${escapeHTML(label)}</th><td>${escapeHTML(value)}</td></tr>`;
}

function update() {
  const burnRate = value("burnRate");
  const dieselPrice = value("dieselPrice");
  const idleHours = value("idleHours");
  const fleetSize = value("fleetSize");
  const systemCost = value("systemCost");
  const traditionalPtoCost = value("traditionalPtoCost");
  const eecaFunding = value("eecaFunding");
  const analysisYears = Math.max(value("analysisYears"), 1);
  const electricityPrice = value("electricityPrice");
  const kwhPerDieselLitre = value("kwhPerDieselLitre");
  const drivingRechargeLitresPerKwh = value("drivingRechargeLitresPerKwh");

  const dieselLitresPerTruck = burnRate * idleHours;
  const dieselCost = dieselLitresPerTruck * dieselPrice;
  const annualKwh = dieselLitresPerTruck * kwhPerDieselLitre;
  const rechargingCost = electricityPrice * annualKwh;
  const drivingRechargeFuelLitres = annualKwh * drivingRechargeLitresPerKwh;
  const drivingRechargeFuelCost = drivingRechargeFuelLitres * dieselPrice;
  const activeRechargeCost =
    drivingRechargeLitresPerKwh > 0 ? drivingRechargeFuelCost : rechargingCost;
  const costs = [
    ["Diesel burned", dieselCost],
    ["Hydraulic maintenance", value("hydraulicMaintenance")],
    ["Engine wear / AdBlue", value("engineWear")],
    ["OH&S / driver costs", value("ohsCost")],
    ["Carbon liability", value("carbonLiability")],
  ];

  const perTruckAnnual = costs.reduce((sum, [, amount]) => sum + amount, 0);
  const fleetAnnual = perTruckAnnual * fleetSize;
  const fleetPeriodCost = fleetAnnual * analysisYears;
  const netInvestment = Math.max(systemCost - traditionalPtoCost - eecaFunding, 0);
  const netAnnualBenefit = Math.max(perTruckAnnual - activeRechargeCost, 0);
  const paybackYears = netAnnualBenefit > 0 ? netInvestment / netAnnualBenefit : Infinity;
  const co2Tonnes = dieselLitresPerTruck * fleetSize * 2.68 / 1000;
  const rechargeMode =
    drivingRechargeLitresPerKwh > 0 ? "Driving recharge fuel" : "Plug-in electricity";

  outputs.burnRate.textContent = burnRate.toFixed(1);
  outputs.dieselPrice.textContent = `${litreCurrency.format(dieselPrice)}/L`;
  outputs.idleHours.textContent = `${number.format(idleHours)} hrs`;
  outputs.fleetSize.textContent = `${number.format(fleetSize)} ${fleetSize === 1 ? "truck" : "trucks"}`;
  outputs.annualCost.textContent = currency.format(fleetAnnual);
  outputs.annualCostNote.textContent = `per year across ${number.format(fleetSize)} ${
    fleetSize === 1 ? "truck" : "trucks"
  }`;
  outputs.dieselWasted.textContent = `${number.format(dieselLitresPerTruck * fleetSize)} L`;
  outputs.co2Emitted.textContent = `${co2Tonnes.toFixed(co2Tonnes >= 10 ? 1 : 2)} t`;
  outputs.periodCost.textContent = currency.format(fleetPeriodCost);
  outputs.periodLabel.textContent = `over ${number.format(analysisYears)} ${
    analysisYears === 1 ? "year" : "years"
  }`;
  outputs.payback.textContent = netInvestment === 0 ? "0 yrs" : formatYears(paybackYears);
  outputs.perTruckTotal.textContent = currency.format(perTruckAnnual);
  outputs.annualKwh.value = number.format(annualKwh);
  outputs.rechargingCost.value = currency.format(rechargingCost);
  outputs.drivingRechargeFuelBurn.value = `${number.format(drivingRechargeFuelLitres)} L`;

  latestResult = {
    burnRate: `${burnRate.toFixed(1)} L/hr`,
    dieselPrice: `${litreCurrency.format(dieselPrice)}/L`,
    idleHours: `${number.format(idleHours)} hrs`,
    fleetSize: `${number.format(fleetSize)} ${fleetSize === 1 ? "truck" : "trucks"}`,
    dieselWasted: `${number.format(dieselLitresPerTruck * fleetSize)} L/year`,
    co2Emitted: `${co2Tonnes.toFixed(co2Tonnes >= 10 ? 1 : 2)} t/year`,
    annualCost: currency.format(fleetAnnual),
    perTruckAnnual: currency.format(perTruckAnnual),
    periodCost: currency.format(fleetPeriodCost),
    analysisYears: `${number.format(analysisYears)} ${analysisYears === 1 ? "year" : "years"}`,
    netInvestment: currency.format(netInvestment),
    rechargeMode,
    rechargeCost: currency.format(activeRechargeCost),
    electrificationCost: currency.format(systemCost),
    traditionalPtoCost: currency.format(traditionalPtoCost),
    eecaFunding: currency.format(eecaFunding),
    electricityPrice: `${litreCurrency.format(electricityPrice)}/kWh`,
    kwhPerDieselLitre: `${kwhPerDieselLitre.toFixed(1)} kWh/L`,
    annualKwh: `${number.format(annualKwh)} kWh`,
    rechargingCost: currency.format(rechargingCost),
    drivingRechargeLitresPerKwh: `${drivingRechargeLitresPerKwh.toFixed(2)} L/kWh`,
    drivingRechargeFuelBurn: `${number.format(drivingRechargeFuelLitres)} L`,
    payback: netInvestment === 0 ? "0 yrs" : formatYears(paybackYears),
    costBreakdown: costs.map(([label, amount]) => [label, currency.format(amount)]),
  };

  const maxCost = Math.max(...costs.map(([, amount]) => amount), 1);
  outputs.bars.innerHTML = costs
    .map(([label, amount]) => {
      const width = Math.max((amount / maxCost) * 100, amount > 0 ? 2 : 0);
      return `
        <div class="bar-row">
          <div class="bar-label">
            <span>${label}</span>
            <strong>${currency.format(amount)}</strong>
          </div>
          <div class="bar-track" aria-hidden="true">
            <div class="bar-fill" style="width: ${width}%"></div>
          </div>
        </div>
      `;
    })
    .join("");
}

Object.values(inputs).forEach((input) => input.addEventListener("input", update));

form.addEventListener("reset", () => {
  window.setTimeout(() => {
    Object.entries(defaults).forEach(([key, defaultValue]) => {
      inputs[key].value = defaultValue;
    });
    update();
  });
});

function buildPrintableReport() {
  const logoUrl = new URL("assets/hyspecs-logo-negative.png?v=20260709-cropped", window.location.href).href;
  const printedAt = new Intl.DateTimeFormat("en-NZ", {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(new Date());
  const keyMetrics = [
    ["Annual cost of inaction", latestResult.annualCost],
    ["Simple payback", latestResult.payback],
    ["Total period cost", `${latestResult.periodCost} over ${latestResult.analysisYears}`],
    ["Diesel wasted", latestResult.dieselWasted],
    ["CO2 emitted", latestResult.co2Emitted],
    ["Net investment", latestResult.netInvestment],
  ];
  const fleetAssumptions = [
    ["Fleet size", latestResult.fleetSize],
    ["Annual PTO idle hours", latestResult.idleHours],
    ["Base diesel burn", latestResult.burnRate],
    ["Diesel price", latestResult.dieselPrice],
    ["Per-truck annual cost", latestResult.perTruckAnnual],
  ];
  const investmentAssumptions = [
    ["Electrification cost", latestResult.electrificationCost],
    ["Traditional PTO cost", latestResult.traditionalPtoCost],
    ["EECA funding", latestResult.eecaFunding],
    ["Analysis period", latestResult.analysisYears],
  ];
  const rechargeAssumptions = [
    ["Recharge basis", latestResult.rechargeMode],
    ["Recharge cost included in payback", latestResult.rechargeCost],
    ["Electricity price", latestResult.electricityPrice],
    ["kWh per diesel litre", latestResult.kwhPerDieselLitre],
    ["Annual kWh used", latestResult.annualKwh],
    ["Plug-in recharging cost", latestResult.rechargingCost],
    ["Driving recharge L/kWh", latestResult.drivingRechargeLitresPerKwh],
    ["Extra driving fuel burn", latestResult.drivingRechargeFuelBurn],
  ];

  return `<!doctype html>
    <html lang="en">
      <head>
        <meta charset="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <title>Hyspecs Electrification ROI Estimate</title>
        <style>
          @page { size: A4; margin: 14mm; }
          * { box-sizing: border-box; }
          body {
            margin: 0;
            color: #151515;
            font-family: Inter, ui-sans-serif, system-ui, -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
            font-size: 11px;
            line-height: 1.35;
          }
          .report {
            display: grid;
            gap: 14px;
          }
          .hero {
            display: grid;
            grid-template-columns: 1fr auto;
            gap: 18px;
            align-items: end;
            padding: 18px 20px;
            border-radius: 14px;
            background: linear-gradient(120deg, #111 0%, #252525 100%);
            color: #fff;
          }
          .logo {
            width: 185px;
            height: auto;
            display: block;
            margin-bottom: 14px;
          }
          h1,
          h2,
          p {
            margin: 0;
          }
          h1 {
            font-size: 30px;
            line-height: 1;
          }
          .lede {
            max-width: 520px;
            margin-top: 8px;
            color: #e4e4e4;
            font-size: 12px;
          }
          .hero-metric {
            min-width: 180px;
            padding: 14px;
            border: 1px solid rgba(255, 255, 255, 0.18);
            border-radius: 12px;
            background: #441c20;
          }
          .eyebrow {
            margin-bottom: 6px;
            color: #c91623;
            font-size: 9px;
            font-weight: 900;
            letter-spacing: 0.08em;
            text-transform: uppercase;
          }
          .hero .eyebrow {
            color: #ffb7bd;
          }
          .big {
            display: block;
            font-size: 28px;
            font-weight: 900;
            line-height: 1;
          }
          .metrics {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 8px;
          }
          .metric {
            min-height: 76px;
            padding: 12px;
            border: 1px solid #dedede;
            border-radius: 10px;
            break-inside: avoid;
          }
          .metric strong {
            display: block;
            font-size: 20px;
            line-height: 1.05;
          }
          .section-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 12px;
            align-items: start;
          }
          section {
            break-inside: avoid;
          }
          h2 {
            margin-bottom: 8px;
            font-size: 15px;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            overflow: hidden;
            border: 1px solid #dedede;
            border-radius: 10px;
          }
          th,
          td {
            padding: 7px 9px;
            border-bottom: 1px solid #eceeef;
            text-align: left;
            vertical-align: top;
          }
          tr:last-child th,
          tr:last-child td {
            border-bottom: 0;
          }
          th {
            width: 56%;
            color: #6b6f76;
            font-weight: 800;
          }
          td {
            font-weight: 800;
            text-align: right;
          }
          .disclaimer {
            padding: 12px;
            border: 1px solid #dedede;
            border-radius: 10px;
            color: #5d636b;
          }
          .footer {
            display: flex;
            justify-content: space-between;
            gap: 12px;
            color: #6b6f76;
            font-size: 9px;
          }
          .print-toolbar {
            position: sticky;
            top: 0;
            z-index: 10;
            display: flex;
            justify-content: flex-end;
            gap: 10px;
            margin: 0 0 12px;
            padding: 10px;
            border-bottom: 1px solid #dedede;
            background: #fff;
          }
          .print-toolbar button {
            min-height: 38px;
            padding: 0 14px;
            border: 0;
            border-radius: 999px;
            background: #c91623;
            color: #fff;
            font: inherit;
            font-weight: 850;
            cursor: pointer;
          }
          .print-toolbar button.secondary {
            background: #eceeef;
            color: #151515;
          }
          @media print {
            body { print-color-adjust: exact; -webkit-print-color-adjust: exact; }
            .no-print { display: none; }
          }
        </style>
      </head>
      <body>
        <div class="print-toolbar no-print">
          <button type="button" onclick="window.print()">Print / Save PDF</button>
          <button class="secondary" type="button" onclick="window.close()">Close</button>
        </div>
        <main class="report">
          <section class="hero">
            <div>
              <img class="logo" src="${logoUrl}" alt="Hyspecs" />
              <h1>Electrification ROI Calculator</h1>
              <p class="lede">Indicative estimate for replacing PTO idling with Hyspecs electrification solutions.</p>
            </div>
            <div class="hero-metric">
              <p class="eyebrow">Annual cost of inaction</p>
              <strong class="big">${escapeHTML(latestResult.annualCost)}</strong>
              <p>${escapeHTML(latestResult.fleetSize)}</p>
            </div>
          </section>

          <section>
            <p class="eyebrow">Customer summary</p>
            <div class="metrics">
              ${keyMetrics
                .map(
                  ([label, value]) => `<article class="metric"><p>${escapeHTML(label)}</p><strong>${escapeHTML(value)}</strong></article>`
                )
                .join("")}
            </div>
          </section>

          <div class="section-grid">
            <section>
              <p class="eyebrow">Operation</p>
              <h2>Fleet inputs</h2>
              <table>${fleetAssumptions.map(([label, value]) => reportRow(label, value)).join("")}</table>
            </section>
            <section>
              <p class="eyebrow">Per truck, per year</p>
              <h2>Cost breakdown</h2>
              <table>${latestResult.costBreakdown.map(([label, value]) => reportRow(label, value)).join("")}</table>
            </section>
            <section>
              <p class="eyebrow">ROI</p>
              <h2>Investment assumptions</h2>
              <table>${investmentAssumptions.map(([label, value]) => reportRow(label, value)).join("")}</table>
            </section>
            <section>
              <p class="eyebrow">Operating cost</p>
              <h2>Recharging assumptions</h2>
              <table>${rechargeAssumptions.map(([label, value]) => reportRow(label, value)).join("")}</table>
            </section>
          </div>

          <section class="disclaimer">
            <p class="eyebrow">Assumptions and privacy</p>
            <p>
              Results are based only on the values entered in this calculator and are intended for early discussion,
              not a fixed quote, engineering specification, or guaranteed saving. Actual outcomes depend on duty cycle,
              vehicle configuration, fuel and electricity pricing, maintenance history, funding eligibility, and installation scope.
            </p>
            <p>
              This page runs in your browser. Hyspecs does not receive the values you enter unless you choose to send or share the results.
            </p>
          </section>

          <footer class="footer">
            <span>Prepared ${escapeHTML(printedAt)}</span>
            <span>Hyspecs Electrification ROI Calculator</span>
          </footer>
        </main>
        <script>
          window.addEventListener("load", () => {
            window.setTimeout(() => window.print(), 250);
          });
        <\/script>
      </body>
    </html>`;
}

window.buildPrintableReport = buildPrintableReport;

printButton.addEventListener("click", () => {
  const printWindow = window.open("", "hyspecs-roi-print", "width=960,height=720");

  if (!printWindow) {
    window.alert("Please allow pop-ups for this site, then click Print / Save PDF again.");
    return;
  }

  printWindow.document.open();
  printWindow.document.write(buildPrintableReport());
  printWindow.document.close();
  printWindow.focus();
});

emailButton.addEventListener("click", () => {
  const subject = "Hyspecs electrification ROI estimate";
  const body = [
    "Hyspecs Electrification ROI Calculator",
    "",
    `Annual cost of inaction: ${latestResult.annualCost}`,
    `Simple payback: ${latestResult.payback}`,
    `Total period cost: ${latestResult.periodCost} over ${latestResult.analysisYears}`,
    `Diesel wasted: ${latestResult.dieselWasted}`,
    `CO2 emitted: ${latestResult.co2Emitted}`,
    "",
    "Key assumptions",
    `Fleet size: ${latestResult.fleetSize}`,
    `Annual PTO idle hours: ${latestResult.idleHours}`,
    `Base diesel burn: ${latestResult.burnRate}`,
    `Diesel price: ${latestResult.dieselPrice}`,
    `Per-truck annual cost: ${latestResult.perTruckAnnual}`,
    `Net investment: ${latestResult.netInvestment}`,
    `Recharge basis: ${latestResult.rechargeMode}`,
    `Recharge cost included in payback: ${latestResult.rechargeCost}`,
    "",
    "Indicative estimate only. Actual outcomes depend on duty cycle, vehicle configuration, energy prices, maintenance history, funding eligibility, and installation scope.",
  ].join("\n");

  window.location.href = `mailto:?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
});

update();
