import assert from "node:assert/strict";
import {readFile} from "node:fs/promises";
import {packs} from "../src/app/studio/packs/index.ts";

export async function checkPatterns(page,url){
 const wait=selector=>page.locator(selector).first().waitFor();
 const button=name=>page.getByRole("button",{name,exact:true});
 const goto=async(route,selector)=>{
   await page.evaluate(hash=>{location.hash=hash},route);
   await wait(selector);
 };
 const capture=async(name)=>{
   if(process.env.PATTERN_SCREENSHOTS)await page.screenshot({path:process.env.PATTERN_SCREENSHOTS+"/"+name+".png"})
 };
 const checkWidth=async()=>assert.deepEqual(await page.evaluate(()=>Array.from(document.querySelectorAll(".deskMain,.deskLeft,.deskRight,.deskEntry,.deskBox,.transport,.labSplit>section")).filter(el=>el.getBoundingClientRect().right>innerWidth+2||el.scrollWidth>el.clientWidth+3).map(el=>el.className).slice(0,3)),[]);
 await page.goto(url+"/#practice");
 await wait(".practiceDesk .deskEntry");
 await page.evaluate(()=>document.fonts.ready);
 await capture("practice");
 await checkWidth();
 await button("Collapse menu").click();
 await wait(".folded");
 await button("Expand menu").click();
 await button("Previous month").click();
 await button("Next month").click();
 await page.locator('.deskTabs [href="#practice/patterns"]').click();
 await wait('.deskEntry a[href="#studio/p-pair"]');
 assert.equal(await page.locator(".deskGroup").count(),30);
 await capture("patterns");
 await page.getByLabel("Find a problem").fill("Pair sum");
 await button("Bookmark Pair sum").click();
 await page.getByLabel("Progress",{exact:true}).selectOption("Saved");
 assert.equal(await page.locator(".deskEntry:not(.deskLegend)").count(),1);
 await button("Reset filters").click();
 await page.getByLabel("Topic",{exact:true}).selectOption("Sliding window");
 assert.equal(await page.locator(".deskGroup").count(),1);
 await button("Reset filters").click();
 await page.locator('.deskEntry a[href="#studio/p-pair"]').click();
 await wait('[data-view="strip"]');
 await button("Prediction mode").click();
 assert.equal(await page.locator(".studio .output").count(),0);
 assert.ok(await button("Next step").isDisabled());
 await page.locator(".predict button").filter({hasText:"compare"}).first().click();
 assert.equal(await page.locator(".deck input").inputValue(),"1");
 await button("Exit prediction mode").click();
 const download=page.waitForEvent("download");
 await button("Export replay").click();
 const saved=JSON.parse(await readFile(await (await download).path(),"utf8"));
 assert.equal(saved.id,"p-pair");
 assert.deepEqual(saved.result,[1,2]);
 await page.getByLabel("JSON input").fill('{"a":[1,2,3],"t":4}');
 await button("Run input").click();
 await wait(".studio .output");
 await page.waitForFunction(()=>document.querySelector(".studio .output")?.textContent.includes("[0,2]"));
 await button("Next step").click();
 await capture("strip");
 for(const [id,selector] of [["brackets",".packTray"],["reverse",".packChain"],["levels",".network"],["islands",".matrix"],["knapsack",".matrix button"],["subsets",".network"]]){
   const item=packs.find(p=>p.id==="p-"+id);
   await goto("studio/"+item.id,'.studio h1');
   await page.waitForFunction(name=>document.querySelector(".studio h1")?.textContent===name,item.name);
   await wait(".studio .output");
   await button("Next step").click();
   await button("Next step").click();
   await wait(".packScene "+selector);
   if(id==="reverse"||id==="knapsack")await capture(id);
   await button("End").click();
   await button("Previous step").click();
   await button("Beginning").click();
   assert.equal(await page.locator(".deck input").inputValue(),"0");
 }
 await goto("challenge/p-pair",".challengeBrief");
 await wait(".studio .cm-content");
 await page.locator(".studio .cm-content").first().click();
 await page.keyboard.press("Control+a");
 await page.keyboard.insertText(saved.source);
 await page.waitForTimeout(300);
 await button("Check 3 cases").click();
 await wait("text=Passed all 3 published examples.");
 await goto("practice/patterns",'.deskEntry [href="#studio/p-pair"]');
 await wait(".deskEntry .passed");
 await page.locator('[title="Toggle theme"]').first().click();
 await capture("practice-light");
 for(const w of [1140,1024,820,390,340]){
   await page.setViewportSize({width:w,height:850});
   await page.waitForTimeout(120);
   if(w===390)await capture("practice-mobile");
   await checkWidth();
 }
 await goto("studio/p-reverse",".packChain");
 await checkWidth();
 console.log("Pattern desk, filters, saved status, predictions, JSON export, editor, checking, all five views and responsive sizes passed.");
}
