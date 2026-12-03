const { chromium } = require("playwright");
const assert = require("node:assert/strict");
const fs = require("node:fs/promises");
const { createApp } = require("../dist/app");
const { prisma } = require("../dist/database/prisma");

async function main() {
  const u = new URL(process.env.INVENTORY_TEST_DATABASE_URL || "");
  assert.ok(["localhost","127.0.0.1","[::1]"].includes(u.hostname));
  assert.equal(u.pathname,"/inventory_test");
  assert.equal(process.env.DATABASE_URL,process.env.INVENTORY_TEST_DATABASE_URL);
  await fs.mkdir("artifacts/ui",{recursive:true});
  const server = createApp("").listen(0,"127.0.0.1");
  await new Promise((resolve,reject)=>{server.once("listening",resolve);server.once("error",reject)});
  const base="http://127.0.0.1:"+server.address().port;
  let browser;
  try {
    browser=await chromium.launch({headless:true});
    for(const [label,width,height] of [["desktop",1536,960],["tablet",820,1180],["mobile",390,844]]) {
      const page=await browser.newPage({viewport:{width,height},deviceScaleFactor:1});
      const errors=[];page.on("pageerror",e=>errors.push(e.name));
      async function ready() {
        await page.waitForFunction(()=>document.querySelector("#panel")?.getAttribute("aria-busy")==="false");
        assert.equal(await page.locator("#status").innerText(),"");
        assert.ok(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth+1),"Page overflow at "+label);
      }
      async function screenshot(name) {await page.screenshot({path:"artifacts/ui/"+label+"-"+name+".png",fullPage:true,animations:"disabled"})}
      async function viewReady(name) {
        await page.waitForFunction(view=>document.querySelector("nav a[data-view='"+view+"']")?.getAttribute("aria-current")==="page"&&document.querySelector("#panel")?.getAttribute("aria-busy")==="false",name);
        await ready();
      }
      async function nav(name) {await page.locator("nav a[data-view='"+name+"']").click();await viewReady(name)}
      await page.goto(base);await viewReady("dashboard");
      assert.deepEqual(await page.locator(".metric strong").allTextContents(),["12","4","24","202"]);
      assert.equal(await page.locator(".alert-row").count(),4);
      assert.equal(await page.locator(".dashboard-grid tbody tr").count(),5);
      await screenshot("dashboard");
      await page.getByRole("button",{name:"Siguiente ›",exact:true}).click();await ready();
      assert.equal(await page.locator(".dashboard-grid tbody tr").count(),5);
      await nav("products");
      assert.equal(await page.locator("tbody tr").count(),10);
      await screenshot("products");
      await page.getByRole("searchbox").fill("ESP32");
      await page.getByRole("button",{name:"Buscar",exact:true}).click();await ready();
      assert.equal(await page.locator("tbody tr").count(),1);
      assert.match(await page.locator("tbody").innerText(),/ESP32 DevKit/);
      await page.getByRole("searchbox").fill("NO_SUCH_PRODUCT_987");
      await page.getByRole("button",{name:"Buscar",exact:true}).click();await ready();
      assert.match(await page.locator("#panel").innerText(),/No hay productos/);
      await page.getByRole("button",{name:"Limpiar",exact:true}).click();await ready();
      await page.getByLabel("Existencias").selectOption("low");
      await page.getByRole("button",{name:"Buscar",exact:true}).click();await ready();
      assert.equal(await page.locator("tbody tr").count(),4);
      await nav("categories");
      assert.equal(await page.locator(".category-card").count(),4);
      await screenshot("categories");
      await page.locator(".category-card").filter({has:page.getByRole("heading",{name:"Microcontroladores",exact:true})}).getByRole("link",{name:"Ver productos"}).click();await viewReady("products");
      assert.equal(await page.locator("tbody tr").count(),3);
      await nav("movements");assert.equal(await page.locator("tbody tr").count(),10);
      await screenshot("movements");
      await page.getByLabel("Tipo de movimiento").selectOption("OUT");
      await page.getByRole("button",{name:"Buscar",exact:true}).click();await ready();
      assert.equal(await page.locator("tbody .pill").filter({hasText:"Salida"}).count(),10);
      await page.getByRole("button",{name:"Siguiente ›",exact:true}).click();await ready();
      assert.equal(await page.locator("tbody tr").count(),2);
      // Verify failure and recovery from a single read error.
      await page.route("**/api/dashboard",route=>route.fulfill({status:503,contentType:"application/json",body:"{}"}));
      await page.locator("nav a[data-view='dashboard']").click();
      await page.getByRole("button",{name:"Reintentar"}).waitFor();
      assert.match(await page.locator("#status").innerText(),/No fue posible/);
      await page.unroute("**/api/dashboard");
      await page.getByRole("button",{name:"Reintentar"}).click();await ready();
      assert.equal(errors.length,0,"Browser errors at "+label);
      console.log("D04 "+label+" PASS: four screens, layout, filtering, pagination, alerts and retry");
      await page.close();
    }
    console.log("D04_BROWSER_ACCEPTANCE_PASS");
  } finally {
    if(browser)await browser.close();
    await new Promise(resolve=>server.close(resolve));
    await prisma.$disconnect();
  }
}
main().catch(e=>{console.error(e);process.exitCode=1});
