const B = "http://127.0.0.1:3102";
let pass = 0;
let fail = 0;
const expect = (l, c, x = "") => { console.log(`${c ? "PASS" : "FAIL"} ${l} ${x}`); c ? pass++ : fail++; };

const terms = await fetch(B + "/terms", { cache: "no-store" });
const tHtml = await terms.text();
expect("terms 200", terms.status === 200);
expect("terms section count 27", (tHtml.match(/legal-section/g) || []).length === 27);
expect("terms intro intact", /Please read these Terms carefully/.test(tHtml));
expect("terms last section", /Contact us/.test(tHtml));
expect("terms email intact", /info@jaanify\.com/.test(tHtml));

const privacy = await fetch(B + "/privacy-policy", { cache: "no-store" });
const pHtml = await privacy.text();
expect("privacy 200", privacy.status === 200);
expect("privacy section count 10", (pHtml.match(/legal-section/g) || []).length === 10);
expect("privacy intro intact", /values your privacy/i.test(pHtml));
expect("privacy last section", /Changes and contact/.test(pHtml));

// CSS: verify compact typography rules are served
const cssUrl = (tHtml.match(/\/_next\/static\/[^"']+\.css/) || [])[0];
expect("css link present", Boolean(cssUrl));
if (cssUrl) {
  const css = await (await fetch(B + cssUrl)).text();
  expect("compact p font-size (0.84rem)", css.includes("0.84rem"));
  expect("compact section margin (12px)", css.includes("margin:0 0 12px"));
  expect("compact h2 (0.98rem)", css.includes("0.98rem"));
}

console.log(`\nRESULT ${pass} pass, ${fail} fail`);
process.exit(fail ? 1 : 0);
