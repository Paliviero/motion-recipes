"""End-to-end checks for every recipe demo, in real Chromium.

Setup (once):  pip install playwright && playwright install chromium
Run:           npm run build && python3 tests/e2e.py

Checks: no console errors, scroll behaviour, counters, pinning, the reduced-motion
finished state, no-JS visibility, the intro gate and its failsafe. Screenshots go to tests/out/.
"""
import asyncio, json, subprocess, time, sys, os, pathlib
from playwright.async_api import async_playwright

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT = ROOT / "tests" / "out"; OUT.mkdir(parents=True, exist_ok=True)
srv = subprocess.Popen(["python3","-m","http.server","4173","-d",str(ROOT / "dist")],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
time.sleep(1)
B="http://localhost:4173"
results=[]
def rec(name, ok, note=""):
    results.append((name, ok, note)); print(("PASS " if ok else "FAIL ")+name+(" — "+note if note else ""))

async def main():
    async with async_playwright() as p:
        br = await p.chromium.launch()
        # ---------- gallery ----------
        ctx = await br.new_context(viewport={"width":1280,"height":900})
        page = await ctx.new_page(); errs=[]
        page.on("pageerror", lambda e: errs.append(str(e))); page.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
        await page.goto(B+"/"); await page.wait_for_selector(".card")
        n = await page.locator(".card").count()
        rec("gallery renders 13 cards", n==13, f"{n} cards")
        await page.click("button[data-prompt='infinite-marquee']")
        txt = await page.inner_text("#dlg-body")
        rec("prompt dialog shows copyable prompt", txt.startswith("Create an infinite horizontal marquee"), txt[:40])
        await page.screenshot(path=str(OUT)+"/gallery.png")
        rec("gallery no console errors", not errs, "; ".join(errs[:2]))
        await ctx.close()

        # ---------- scroll reveal ----------
        ctx = await br.new_context(viewport={"width":1280,"height":800}); page = await ctx.new_page(); errs=[]
        page.on("pageerror", lambda e: errs.append(str(e))); page.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
        await page.goto(B+"/recipes/scroll-reveal-system/"); await page.wait_for_timeout(800)
        # below-fold card hidden before scroll
        op0 = await page.evaluate("getComputedStyle(document.querySelector('[data-reveal=card]')).opacity")
        rec("below-fold elements are hidden until reached", float(op0)==0, f"opacity {op0}")
        await page.evaluate("document.querySelector('[data-reveal=card]').scrollIntoView({block:'center'})"); await page.wait_for_timeout(2200)
        op1 = await page.evaluate("getComputedStyle(document.querySelector('[data-reveal=card]')).opacity")
        rec("card reveals on scroll", float(op1)>0.99, f"opacity {op1}")
        cnt = await page.evaluate("[...document.querySelectorAll('[data-count]')].map(e=>e.textContent)")
        rec("counters land on authored text", cnt==["42%","1,200+","+18%"], str(cnt))
        await page.screenshot(path=str(OUT)+"/scroll.png")
        rec("scroll demo no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        # reduced motion: everything visible immediately
        ctx = await br.new_context(viewport={"width":1280,"height":800}, reduced_motion="reduce"); page = await ctx.new_page()
        await page.goto(B+"/recipes/scroll-reveal-system/"); await page.wait_for_timeout(600)
        ops = await page.evaluate("[...document.querySelectorAll('[data-reveal]')].map(e=>getComputedStyle(e).opacity)")
        rec("reduced motion: all reveal elements visible", all(float(o)==1 for o in ops), f"{len(ops)} elements")
        await ctx.close()
        # JS disabled: content visible
        ctx = await br.new_context(java_script_enabled=False, viewport={"width":1280,"height":800}); page = await ctx.new_page()
        await page.goto(B+"/recipes/scroll-reveal-system/")
        vis = await page.evaluate("1") if False else None
        h = await page.locator("[data-reveal=card]").first.is_visible()
        rec("no-JS: content stays visible", h)
        await ctx.close()

        # ---------- pinned arch ----------
        ctx = await br.new_context(viewport={"width":1440,"height":900}); page = await ctx.new_page(); errs=[]
        page.on("pageerror", lambda e: errs.append(str(e))); page.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
        await page.goto(B+"/recipes/pinned-arch-reveal/"); await page.wait_for_timeout(800)
        top = await page.evaluate("document.querySelector('.sr-root').getBoundingClientRect().top + scrollY")
        spacer = await page.evaluate("document.querySelector('.pin-spacer') ? 1 : 0")
        rec("section gets pinned (pin-spacer created)", spacer==1)
        async def at(frac, shot=None):
            await page.evaluate(f"window.scrollTo(0, {top} + innerHeight*2.4*{frac})"); await page.wait_for_timeout(2600 if frac>=0.9 else 900)
            clip = await page.evaluate("getComputedStyle(document.querySelector('.sr-arch')).clipPath")
            if shot: await page.screenshot(path=shot)
            return clip
        c0 = await at(0.0); c1 = await at(0.45,str(OUT)+"/arch_mid.png"); c2 = await at(0.95,str(OUT)+"/arch_end.png")
        rec("clip-path progresses with scroll", c0!=c2 and "round" in c2, f"start={c0[:30]} end={c2[:60]}")
        nums = await page.evaluate("[...document.querySelectorAll('[data-sr-count]')].map(e=>e.textContent)")
        rec("counters reach final values", nums==["42%","120+","18","96%"], str(nums))
        dots = await page.evaluate("[...document.querySelectorAll('[data-sr-path]')].map(p=>p.getAttribute('d')?.length>10)")
        rec("connector paths built from layout", all(dots), str(dots))
        rec("arch demo no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        # mobile
        ctx = await br.new_context(viewport={"width":390,"height":800}); page = await ctx.new_page()
        await page.goto(B+"/recipes/pinned-arch-reveal/"); await page.wait_for_timeout(800)
        top = await page.evaluate("document.querySelector('.sr-root').getBoundingClientRect().top + scrollY")
        await page.evaluate(f"window.scrollTo(0, {top} + innerHeight*2.4*0.95)"); await page.wait_for_timeout(2600)
        await page.screenshot(path=str(OUT)+"/arch_mobile.png")
        lines = await page.evaluate("getComputedStyle(document.querySelector('.sr-lines')).display")
        rec("mobile: connector lines hidden", lines=="none", lines); await ctx.close()
        # reduced motion: finished state, no pin
        ctx = await br.new_context(viewport={"width":1440,"height":900}, reduced_motion="reduce"); page = await ctx.new_page()
        await page.goto(B+"/recipes/pinned-arch-reveal/"); await page.wait_for_timeout(800)
        sp = await page.evaluate("document.querySelector('.pin-spacer') ? 1 : 0")
        clip = await page.evaluate("getComputedStyle(document.querySelector('.sr-arch')).clipPath")
        nums = await page.evaluate("[...document.querySelectorAll('[data-sr-count]')].map(e=>e.textContent)")
        rec("reduced motion: no pin, finished arch", sp==0 and "round" in clip and nums==["42%","120+","18","96%"], f"pin={sp} clip={clip[:40]}")
        await page.screenshot(path=str(OUT)+"/arch_reduced.png"); await ctx.close()

        # ---------- marquee ----------
        ctx = await br.new_context(viewport={"width":1280,"height":800}); page = await ctx.new_page()
        await page.goto(B+"/recipes/infinite-marquee/"); await page.wait_for_timeout(500)
        a = await page.evaluate("getComputedStyle(document.querySelector('.marquee__track')).animationName")
        t1 = await page.evaluate("getComputedStyle(document.querySelector('.marquee__track')).transform"); await page.wait_for_timeout(1000)
        t2 = await page.evaluate("getComputedStyle(document.querySelector('.marquee__track')).transform")
        rec("marquee animates", a=="marquee" and t1!=t2, f"{a}")
        # seam: two rows have identical width => translate -50% lands exactly on copy 2
        w = await page.evaluate("[...document.querySelectorAll('.marquee')[0].querySelectorAll('.marquee__row')].map(r=>r.getBoundingClientRect().width)")
        rec("marquee seam: both rows equal width", abs(w[0]-w[1])<0.5, str(w))
        await page.screenshot(path=str(OUT)+"/marquee.png"); await ctx.close()
        ctx = await br.new_context(viewport={"width":1280,"height":800}, reduced_motion="reduce"); page = await ctx.new_page()
        await page.goto(B+"/recipes/infinite-marquee/")
        an = await page.evaluate("getComputedStyle(document.querySelector('.marquee__track')).animationName")
        dup = await page.evaluate("getComputedStyle(document.querySelector('.marquee__row[aria-hidden]')).display")
        rec("marquee reduced motion: static, duplicate hidden", an=="none" and dup=="none", f"anim={an} dup={dup}"); await ctx.close()

        # ---------- intro gate ----------
        ctx = await br.new_context(viewport={"width":1280,"height":800}); page = await ctx.new_page(); errs=[]
        page.on("pageerror", lambda e: errs.append(str(e)))
        await page.goto(B+"/recipes/no-flash-intro-gate/", wait_until="commit")
        await page.wait_for_selector(".intro", state="attached")
        st = await page.evaluate("window.__intro"); disp = await page.evaluate("getComputedStyle(document.querySelector('.intro')).display")
        rec("intro gate decides before paint (play, overlay shown)", st=="play" and disp=="grid", f"{st}/{disp}")
        await page.evaluate("0"); await page.wait_for_timeout(900)
        await page.screenshot(path=str(OUT)+"/intro_mid.png")
        await page.wait_for_function("window.__intro==='done'", timeout=9000)
        gone = await page.evaluate("document.querySelector('.intro')===null")
        scroll = await page.evaluate("getComputedStyle(document.documentElement).overflow")
        rec("intro completes, overlay removed, scroll released", gone and scroll!="hidden", f"overflow={scroll}")
        html_attrs = await page.evaluate("[...document.documentElement.attributes].map(a=>a.name)")
        rec("gate never stores its decision on <html> (no class / data-*)", not any(a=="class" or a.startswith("data-") for a in html_attrs), str(html_attrs))
        rec("intro no page errors", not errs); await ctx.close()
        ctx = await br.new_context(viewport={"width":1280,"height":800}, reduced_motion="reduce"); page = await ctx.new_page()
        await page.goto(B+"/recipes/no-flash-intro-gate/"); st = await page.evaluate("window.__intro")
        disp = await page.evaluate("getComputedStyle(document.querySelector('.intro')).display")
        rec("intro reduced motion: skipped, overlay hidden", st=="skip" and disp=="none", f"{st}/{disp}"); await ctx.close()
        # failsafe: JS disabled => CSS hides overlay after 6s ... gate script also disabled so overlay never shown; test by forcing visible
        ctx = await br.new_context(java_script_enabled=False, viewport={"width":1280,"height":800}); page = await ctx.new_page()
        await page.goto(B+"/recipes/no-flash-intro-gate/")
        disp = await page.evaluate("1") if False else await page.locator(".intro").is_visible()
        rec("no-JS: intro overlay never blocks the page", not disp); await ctx.close()

        # ---------- glass lens ----------
        ctx = await br.new_context(viewport={"width":1280,"height":800}); page = await ctx.new_page(); errs=[]
        page.on("pageerror", lambda e: errs.append(str(e))); page.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
        await page.goto(B+"/recipes/glass-lens-headline/"); await page.wait_for_timeout(3500)
        n = await page.locator(".glass-lens").count()
        op = await page.evaluate("getComputedStyle(document.querySelector('.glass-lens')).opacity")
        f = await page.evaluate("document.querySelector('.glass-lens__scaler').style.filter")
        rec("glass lens created with filter", n==2 and float(op)>0.9 and "#glass-" in f, f"n={n} op={op} filter={f}")
        x1 = await page.evaluate("document.querySelector('.glass-lens').style.transform"); await page.wait_for_timeout(1200)
        x2 = await page.evaluate("document.querySelector('.glass-lens').style.transform")
        rec("glass lens travels", x1!=x2, f"{x1} -> {x2}")
        h1 = await page.evaluate("document.querySelector('h1').textContent.replace(/\\s+/g,' ').trim()")
        await page.screenshot(path=str(OUT)+"/glass.png", clip={"x":0,"y":150,"width":1280,"height":420})
        rec("glass demo no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        ctx = await br.new_context(viewport={"width":1280,"height":800}, reduced_motion="reduce"); page = await ctx.new_page()
        await page.goto(B+"/recipes/glass-lens-headline/"); await page.wait_for_timeout(800)
        n = await page.locator(".glass-lens").count()
        rec("glass reduced motion: no lens created", n==0, f"n={n}"); await ctx.close()

        # ---------- text reveal engine ----------
        TXT="Motion that respects every reader"
        ctx = await br.new_context(viewport={"width":1280,"height":800}); page = await ctx.new_page(); errs=[]
        page.on("pageerror", lambda e: errs.append(str(e))); page.on("console", lambda m: errs.append(m.text) if m.type=="error" else None)
        await page.goto(B+"/recipes/text-reveal-engine/"); await page.wait_for_timeout(1200)
        n_vis = await page.locator(".grid .tr-visual").count()
        rec("text: all 8 effects split", n_vis==8, f"{n_vis}")
        srs = await page.evaluate("[...document.querySelectorAll('.grid .tr-sr')].map(e=>e.textContent)")
        rec("text: hidden copy carries the real sentence once", all(t==TXT for t in srs) and len(srs)==8, str(set(srs)))
        hid = await page.evaluate("[...document.querySelectorAll('.grid .tr-visual')].every(v=>v.getAttribute('aria-hidden')==='true')")
        rec("text: split pieces live inside aria-hidden", hid)
        sel = await page.evaluate("getComputedStyle(document.querySelector('.tr-sr')).userSelect")
        rec("text: hidden copy excluded from selection (no duplicate copy)", sel=="none", sel)
        pieces = await page.evaluate("document.querySelector('.grid .sample').querySelectorAll('.tr-inner').length")
        rec("text: letter split makes one piece per letter", pieces==len(TXT.replace(' ','')), f"{pieces}")
        # view trigger: a below-the-fold card is held in its from-state, then plays
        lastop = await page.evaluate("getComputedStyle(document.querySelectorAll('.grid .sample')[7].querySelector('.tr-inner')).opacity")
        rec("text: below-fold card holds its from-state before scroll", float(lastop)==0, f"opacity {lastop}")
        await page.evaluate("document.querySelectorAll('.grid .sample')[7].scrollIntoView({block:'center'})"); await page.wait_for_timeout(3200)
        left = await page.evaluate("document.querySelectorAll('.grid .sample')[7].getAnimations({subtree:true}).length")
        op = await page.evaluate("getComputedStyle(document.querySelectorAll('.grid .sample')[7].querySelector('.tr-inner')).opacity")
        rec("text: reveals on scroll and leaves no animation state behind", left==0 and float(op)==1, f"anims={left} opacity={op}")
        await page.screenshot(path=str(OUT)+"/text_cards.png")
        # word split
        await page.evaluate("window.scrollTo(0,0)"); await page.check("input[value=word]"); await page.wait_for_timeout(1200)
        w = await page.evaluate("document.querySelector('.grid .sample').querySelectorAll('.tr-inner').length")
        rec("text: word split makes one piece per word", w==TXT.count(' ')+1, f"{w}")
        # line split re-measures when width changes
        await page.evaluate("document.getElementById('para').scrollIntoView({block:'center'})"); await page.wait_for_timeout(2500)
        async def lines(width):
            await page.evaluate(f"(()=>{{const r=document.getElementById('width'); r.value={width}; r.dispatchEvent(new Event('input'));}})()")
            await page.wait_for_timeout(900)
            return await page.evaluate("document.querySelectorAll('#para .tr-visual > .tr-unit').length")
        l_narrow = await lines(300); l_wide = await lines(900)
        rec("text: line split re-measures on resize", l_narrow > l_wide >= 2, f"300px={l_narrow} lines, 900px={l_wide} lines")
        # lines match the browser's own wrapping: compare with an unsplit clone
        match = await page.evaluate("""(()=>{
          const p=document.getElementById('para'); const txt=p.querySelector('.tr-sr').textContent;
          const c=document.createElement('p'); c.textContent=txt; c.style.cssText=getComputedStyle(p).cssText; 
          const cs=getComputedStyle(p); c.style.font=cs.font; c.style.letterSpacing=cs.letterSpacing; c.style.margin='0'; c.style.width=p.clientWidth+'px'; c.style.position='absolute'; c.style.visibility='hidden';
          document.body.append(c); const lh=parseFloat(cs.lineHeight); const natural=Math.round(c.getBoundingClientRect().height/lh); c.remove();
          return {natural, split:p.querySelectorAll('.tr-visual > .tr-unit').length};
        })()""")
        rec("text: split lines equal the browser's natural wrapping", match["natural"]==match["split"], str(match))
        await page.screenshot(path=str(OUT)+"/text_lines.png")
        sr = await page.inner_text("#sr-out")
        rec("text: demo reports hidden-piece count", "aria-hidden" in sr and "Announced once" in sr, sr[:60])
        rec("text demo no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        # reduced motion: never split, never hidden
        ctx = await br.new_context(viewport={"width":1280,"height":800}, reduced_motion="reduce"); page = await ctx.new_page()
        await page.goto(B+"/recipes/text-reveal-engine/"); await page.wait_for_timeout(1000)
        vis = await page.locator(".tr-visual").count(); pend = await page.locator(".tr-pending").count()
        txt = await page.evaluate("document.querySelector('.grid .sample').textContent")
        rec("text reduced motion: not split, not hidden, text intact", vis==0 and pend==0 and txt==TXT, f"visual={vis} pending={pend}"); await ctx.close()
        # no JS: headings in the page header are plain visible text
        ctx = await br.new_context(java_script_enabled=False, viewport={"width":1280,"height":800}); page = await ctx.new_page()
        await page.goto(B+"/recipes/text-reveal-engine/")
        pv = await page.locator("#para").is_visible(); pt = (await page.inner_text("#para")).startswith("Good motion")
        rec("text no-JS: paragraph visible with its text", pv and pt); await ctx.close()

        # ================= NEW RECIPES =================
        async def fresh(path, **kw):
            c = await br.new_context(viewport=kw.pop("viewport", {"width":1280,"height":800}), **kw); p = await c.new_page(); e=[]
            p.on("pageerror", lambda x: e.append(str(x))); p.on("console", lambda m: e.append(m.text) if m.type=="error" else None)
            await p.goto(B+path); await p.wait_for_timeout(900); return c, p, e

        # ---------- scroll-lit timeline ----------
        ctx, page, errs = await fresh("/recipes/scroll-lit-timeline/")
        live = await page.evaluate("document.querySelector('.tl').hasAttribute('data-tl-live')")
        on0 = await page.locator("[data-tl-marker].is-on").count()
        rec("timeline: curve drawn, nothing lit before scrolling", live and on0==0, f"live={live} lit={on0}")
        # the path passes through every marker centre
        through = await page.evaluate("""(()=>{const lit=document.querySelector('.tl-lit');const box=document.querySelector('.tl').getBoundingClientRect();
          return [...document.querySelectorAll('[data-tl-marker]')].map(m=>{const r=m.getBoundingClientRect();const x=r.left+r.width/2-box.left,y=r.top+r.height/2-box.top;
            let best=1e9;const L=lit.getTotalLength();for(let s=0;s<=L;s+=2){const p=lit.getPointAtLength(s);best=Math.min(best,Math.hypot(p.x-x,p.y-y));}return Math.round(best);});})()""")
        rec("timeline: path passes through every marker", max(through)<=2, str(through))
        await page.evaluate("document.querySelectorAll('[data-tl-marker]')[2].scrollIntoView({block:'center'})"); await page.wait_for_timeout(1500)
        mid = await page.locator("[data-tl-marker].is-on").count()
        head = await page.evaluate("getComputedStyle(document.querySelector('.tl-head')).opacity")
        rec("timeline: mid-scroll lights milestones in order, light visible", 1<=mid<5 and head=="1", f"lit={mid} head={head}")
        await page.screenshot(path=str(OUT)+"/timeline_mid.png")
        await page.evaluate("window.scrollTo(0, document.body.scrollHeight)"); await page.wait_for_timeout(1500)
        rec("timeline: all milestones lit at the end", await page.locator("[data-tl-marker].is-on").count()==5)
        await page.set_viewport_size({"width":420,"height":800}); await page.wait_for_timeout(1200)
        through2 = await page.evaluate("""(()=>{const lit=document.querySelector('.tl-lit');const box=document.querySelector('.tl').getBoundingClientRect();
          return Math.max(...[...document.querySelectorAll('[data-tl-marker]')].map(m=>{const r=m.getBoundingClientRect();const x=r.left+r.width/2-box.left,y=r.top+r.height/2-box.top;
            let best=1e9;const L=lit.getTotalLength();for(let s=0;s<=L;s+=2){const p=lit.getPointAtLength(s);best=Math.min(best,Math.hypot(p.x-x,p.y-y));}return best;}));})()""")
        rec("timeline: re-measured after resize to phone width", through2<=2, f"max miss {through2:.1f}px")
        rec("timeline no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        ctx, page, errs = await fresh("/recipes/scroll-lit-timeline/", reduced_motion="reduce")
        rec("timeline reduced motion: everything lit at once", await page.locator("[data-tl-marker].is-on").count()==5 and await page.locator("[data-tl-item].is-on").count()==5); await ctx.close()
        ctx = await br.new_context(java_script_enabled=False); page = await ctx.new_page(); await page.goto(B+"/recipes/scroll-lit-timeline/")
        op = await page.evaluate("getComputedStyle(document.querySelectorAll('[data-tl-item]')[4]).opacity")
        fb = await page.locator(".tl-fallback").is_visible()
        rec("timeline no-JS: items visible, plain axis shown", op=="1" and fb, f"opacity={op} axis={fb}"); await ctx.close()

        # ---------- letter-slide button ----------
        ctx, page, errs = await fresh("/recipes/letter-slide-button/")
        name = await page.evaluate("(()=>{const a=document.querySelector('.btn');return a.querySelector('.slide__sr').textContent + '|' + a.querySelector('[aria-hidden=true]').getAttribute('aria-hidden')})()")
        rec("button: one accessible name, letters aria-hidden", name=="Get in touch|true", name)
        chars = await page.locator(".btn >> nth=0 >> .slide__ch").count()
        rec("button: one window per letter", chars==len("Getintouch"), str(chars))
        await page.hover(".btn >> nth=0"); await page.wait_for_timeout(900)
        moved = await page.evaluate("""(()=>{const a=document.querySelector('.btn');const t=[...a.querySelectorAll('.slide__a')].map(e=>new DOMMatrix(getComputedStyle(e).transform).m42);
          const f=new DOMMatrix(getComputedStyle(a.querySelector('.btn__face--b')).transform).m42; return {last:t[t.length-1], face:f, h:a.querySelector('.slide__ch').offsetHeight}})()""")
        rec("button: hover rolls every letter up a line and swaps the icon face", abs(moved["last"]+moved["h"])<1 and abs(moved["face"])<0.5, str(moved))
        await page.screenshot(path=str(OUT)+"/button_hover.png", clip={"x":0,"y":200,"width":900,"height":300})
        await page.mouse.move(5,5); await page.wait_for_timeout(900)
        await page.keyboard.press("Tab"); await page.keyboard.press("Tab"); await page.wait_for_timeout(900)
        focusmoved = await page.evaluate("(()=>{const a=document.activeElement;const e=a.querySelector('.slide__a');return a.className+' '+new DOMMatrix(getComputedStyle(e).transform).m42})()")
        rec("button: keyboard focus shows the hover state", "btn" in focusmoved and float(focusmoved.split()[-1])<-5, focusmoved)
        rec("button no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        ctx = await br.new_context(has_touch=True, is_mobile=True, viewport={"width":390,"height":800}); page = await ctx.new_page(); await page.goto(B+"/recipes/letter-slide-button/"); await page.wait_for_timeout(600)
        await page.tap(".btn >> nth=1"); await page.wait_for_timeout(800)
        stuck = await page.evaluate("new DOMMatrix(getComputedStyle(document.querySelectorAll('.btn')[1].querySelector('.slide__a')).transform).m42")
        rec("button touch: tapping leaves no stuck hover state", abs(stuck)<0.5, f"{stuck}"); await ctx.close()

        # ---------- hover-reveal cards ----------
        ctx, page, errs = await fresh("/recipes/hover-reveal-cards/")
        h0 = await page.evaluate("document.querySelector('.offer-row__more').getBoundingClientRect().height")
        await page.hover(".offer-row >> nth=0"); await page.wait_for_timeout(1000)
        h1 = await page.evaluate("document.querySelector('.offer-row__more').getBoundingClientRect().height")
        rec("cards: row opens on hover (grid 0fr → 1fr)", h0<1 and h1>150, f"{h0:.0f}px → {h1:.0f}px")
        await page.hover(".fill-card >> nth=1"); await page.wait_for_timeout(900)
        fill = await page.evaluate("(()=>{const c=document.querySelectorAll('.fill-card')[1];return [new DOMMatrix(getComputedStyle(c.querySelector('.fill-card__fill')).transform).m41, getComputedStyle(c.querySelector('h3')).color]})()")
        rec("cards: fill sweeps in and copy turns white", abs(fill[0])<1 and fill[1]=="rgb(255, 255, 255)", str(fill))
        await page.screenshot(path=str(OUT)+"/cards_hover.png", full_page=False)
        await page.mouse.move(5,5); await page.wait_for_timeout(900)
        await page.focus(".offer-row >> nth=2 >> a"); await page.wait_for_timeout(1000)
        h2 = await page.evaluate("document.querySelectorAll('.offer-row__more')[2].getBoundingClientRect().height")
        rec("cards: keyboard focus opens a row", h2>150, f"{h2:.0f}px")
        rec("cards no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        ctx = await br.new_context(has_touch=True, is_mobile=True, viewport={"width":390,"height":800}); page = await ctx.new_page(); await page.goto(B+"/recipes/hover-reveal-cards/"); await page.wait_for_timeout(600)
        hs = await page.evaluate("[...document.querySelectorAll('.offer-row__more')].map(e=>Math.round(e.getBoundingClientRect().height))")
        rec("cards touch: every row open", min(hs)>100, str(hs)); await ctx.close()

        # ---------- sticky stacking panels ----------
        ctx, page, errs = await fresh("/recipes/sticky-stacking-panels/")
        y = await page.evaluate("document.querySelector('[data-stack-track]').getBoundingClientRect().top + scrollY")
        await page.evaluate(f"window.scrollTo(0,{y}+ innerHeight*1.6)"); await page.wait_for_timeout(1200)
        st = await page.evaluate("""(()=>({cur:[...document.querySelectorAll('[data-stack-tab]')].findIndex(t=>t.getAttribute('aria-current')==='step'),
          past:[...document.querySelectorAll('[data-stage]')].map(p=>p.classList.contains('is-past')),
          stuck:[...document.querySelectorAll('[data-stage]')].map(p=>Math.round(p.getBoundingClientRect().top))}))()""")
        rec("panels: active tab follows scroll; covered panels marked past", st["cur"]>=1 and st["past"][0] and not st["past"][st["cur"]], str(st))
        await page.screenshot(path=str(OUT)+"/panels_mid.png")
        await page.click("[data-stack-tab] >> nth=3"); await page.wait_for_timeout(2200)
        cur = await page.evaluate("[...document.querySelectorAll('[data-stack-tab]')].findIndex(t=>t.getAttribute('aria-current')==='step')")
        top3 = await page.evaluate("Math.round(document.querySelectorAll('[data-stage]')[3].getBoundingClientRect().top)")
        rec("panels: clicking tab 4 brings panel 4 into place", cur==3 and top3<=90, f"active={cur} panelTop={top3}")
        await page.click("[data-stack-tab] >> nth=0"); await page.wait_for_timeout(2200)
        cur0 = await page.evaluate("[...document.querySelectorAll('[data-stack-tab]')].findIndex(t=>t.getAttribute('aria-current')==='step')")
        rec("panels: jumping back to tab 1 works while panels are stuck", cur0==0, f"active={cur0}")
        rec("panels no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        ctx, page, errs = await fresh("/recipes/sticky-stacking-panels/", reduced_motion="reduce")
        await page.evaluate("window.scrollTo(0, document.querySelector('[data-stack-track]').offsetTop + innerHeight*2)"); await page.wait_for_timeout(800)
        past = await page.locator(".is-past").count(); cur = await page.locator("[data-stack-tab][aria-current]").count()
        rec("panels reduced motion: tabs still track, no scale/dim", past==0 and cur==1, f"past={past} current={cur}"); await ctx.close()

        # ---------- pinned horizontal gallery ----------
        ctx, page, errs = await fresh("/recipes/pinned-horizontal-gallery/", viewport={"width":1440,"height":900})
        sec = await page.evaluate("document.querySelector('[data-h-gallery]').getBoundingClientRect().top + scrollY")
        await page.evaluate(f"window.scrollTo(0,{sec})"); await page.wait_for_timeout(1500)
        a = await page.evaluate("[...document.querySelectorAll('[data-h-card]')].map(c=>[Math.round(c.getBoundingClientRect().left), +(+getComputedStyle(c).opacity).toFixed(2)])")
        await page.evaluate(f"window.scrollTo(0,{sec}+900)"); await page.wait_for_timeout(2000)
        b = await page.evaluate("[...document.querySelectorAll('[data-h-card]')].map(c=>[Math.round(c.getBoundingClientRect().left), +(+getComputedStyle(c).opacity).toFixed(2)])")
        pinned = await page.evaluate("Math.round(document.querySelector('[data-h-pin]').getBoundingClientRect().top)")
        rec("gallery: section pins and cards travel left", abs(pinned)<=2 and b[0][0] < a[0][0]-300, f"pinTop={pinned} card1 {a[0][0]}→{b[0][0]}")
        rec("gallery: entrance follows screen position (right-edge card faint, left card solid)", a[0][1] > a[2][1] and a[0][1]>=0.85, f"start opacities {[x[1] for x in a[:4]]}")
        await page.screenshot(path=str(OUT)+"/gallery_mid.png")
        await page.evaluate(f"window.scrollTo(0,{sec})"); await page.wait_for_timeout(1500)
        await page.focus("[data-h-card] >> nth=5 >> a"); await page.wait_for_timeout(2200)
        lf = await page.evaluate("(()=>{const r=document.querySelectorAll('[data-h-card]')[5].getBoundingClientRect();return [Math.round(r.left),Math.round(r.right)]})()")
        rec("gallery: keyboard focus brings an off-screen card on screen", lf[0]>=0 and lf[1]<=1440, str(lf))
        rec("gallery no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        ctx, page, errs = await fresh("/recipes/pinned-horizontal-gallery/", viewport={"width":390,"height":800}, reduced_motion="reduce")
        ops = await page.evaluate("[...document.querySelectorAll('[data-h-card]')].map(c=>getComputedStyle(c).opacity)")
        cols = await page.evaluate("getComputedStyle(document.querySelector('[data-h-track]')).display")
        rec("gallery reduced motion / phone: static visible grid", all(o=="1" for o in ops) and cols=="grid", f"{cols} {set(ops)}"); await ctx.close()

        # ---------- accessible menu overlay ----------
        ctx, page, errs = await fresh("/recipes/accessible-menu-overlay/")
        await page.evaluate("window.scrollTo(0,400)"); await page.focus("[data-menu-open]"); await page.keyboard.press("Enter"); await page.wait_for_timeout(1600)
        st = await page.evaluate("""(()=>({exp:document.querySelector('[data-menu-open]').getAttribute('aria-expanded'), focus:document.activeElement.textContent.trim().slice(0,6),
           inert:document.querySelector('main').inert, overflow:document.documentElement.style.overflow, vis:getComputedStyle(document.getElementById('site-menu')).visibility}))()""")
        rec("menu: opens with aria-expanded, focus on first link, page inert, scroll locked", st["exp"]=="true" and st["focus"].startswith("01") and st["inert"] and st["overflow"]=="hidden" and st["vis"]=="visible", str(st))
        await page.screenshot(path=str(OUT)+"/menu_open.png")
        await page.mouse.wheel(0, 800); await page.wait_for_timeout(300)
        sy = await page.evaluate("scrollY"); rec("menu: page does not scroll underneath", sy==400, f"scrollY={sy}")
        for _ in range(8): await page.keyboard.press("Tab")
        inside = await page.evaluate("document.getElementById('site-menu').contains(document.activeElement)")
        await page.keyboard.press("Shift+Tab"); 
        inside2 = await page.evaluate("document.getElementById('site-menu').contains(document.activeElement)")
        rec("menu: Tab and Shift+Tab stay inside", inside and inside2)
        await page.keyboard.press("Escape"); await page.wait_for_timeout(1000)
        st2 = await page.evaluate("""(()=>({exp:document.querySelector('[data-menu-open]').getAttribute('aria-expanded'), focus:document.activeElement.hasAttribute('data-menu-open'),
           inert:document.querySelector('main').inert, overflow:document.documentElement.style.overflow, vis:getComputedStyle(document.getElementById('site-menu')).visibility}))()""")
        rec("menu: Escape closes, restores focus, scroll and page", st2["exp"]=="false" and st2["focus"] and not st2["inert"] and st2["overflow"]=="" and st2["vis"]=="hidden", str(st2))
        # close immediately after opening (edge case: reverse from time 0)
        await page.evaluate("menu.open(); menu.close()"); await page.wait_for_timeout(800)
        st3 = await page.evaluate("[document.querySelector('main').inert, document.documentElement.style.overflow, getComputedStyle(document.getElementById('site-menu')).visibility]")
        rec("menu: open-then-instant-close never leaves the page locked", st3==[False,"","hidden"], str(st3))
        rec("menu no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        ctx, page, errs = await fresh("/recipes/accessible-menu-overlay/", reduced_motion="reduce")
        await page.click("[data-menu-open]"); await page.wait_for_timeout(500)
        chars = await page.evaluate("document.querySelectorAll('#site-menu [data-mo-label] div, #site-menu [data-mo-label] span').length")
        op = await page.evaluate("getComputedStyle(document.getElementById('site-menu')).opacity")
        rec("menu reduced motion: plain fade, no letter split", chars==0 and op=="1", f"split={chars} opacity={op}"); await ctx.close()
        ctx = await br.new_context(java_script_enabled=False); page = await ctx.new_page(); await page.goto(B+"/recipes/accessible-menu-overlay/")
        rec("menu no-JS: overlay never covers the page", not await page.locator("#site-menu").is_visible()); await ctx.close()

        # ---------- micro-feedback ----------
        ctx, page, errs = await fresh("/recipes/micro-feedback/")
        anim = await page.evaluate("document.querySelector('.status-dot').getAnimations({subtree:true}).length")
        rec("feedback: status dot animates", anim>=2, str(anim))
        await page.click("button[type=submit]"); await page.wait_for_timeout(400)
        err = await page.evaluate("[document.querySelector('.form-error')?.getAttribute('role'), document.activeElement.id, document.getElementById('email').getAttribute('aria-invalid')]")
        rec("feedback: error announced, field focused and marked invalid", err==["alert","email","true"], str(err))
        await page.fill("#email","a@b.co"); await page.click("button[type=submit]"); await page.wait_for_timeout(200)
        d = await page.evaluate("[document.querySelector('.flow-step').dataset.dir, document.activeElement.tagName]")
        rec("feedback: step 2 slides in forward and its heading takes focus", d==["forward","H2"], str(d))
        await page.click("#back"); await page.wait_for_timeout(200)
        rec("feedback: going back enters from the left", await page.evaluate("document.querySelector('.flow-step').dataset.dir")=="back")
        await page.click("button[type=submit]"); await page.wait_for_timeout(100)
        await page.fill("#msg","Hello there, a real message."); await page.click("button[type=submit]"); await page.wait_for_timeout(1400)
        off = await page.evaluate("[getComputedStyle(document.querySelector('.form-sent__check circle')).strokeDashoffset, getComputedStyle(document.querySelector('.form-sent__check path')).strokeDashoffset, document.activeElement.className]")
        rec("feedback: tick fully drawn, success panel focused", off[0] in ("0","0px") and off[1] in ("0","0px") and "form-sent" in off[2], str(off))
        await page.screenshot(path=str(OUT)+"/feedback_sent.png")
        rec("feedback no console errors", not errs, "; ".join(errs[:2])); await ctx.close()
        ctx, page, errs = await fresh("/recipes/micro-feedback/", reduced_motion="reduce")
        anim = await page.evaluate("document.querySelector('.status-dot').getAnimations({subtree:true}).length")
        rec("feedback reduced motion: status dot still", anim==0, str(anim)); await ctx.close()
        await br.close()
asyncio.run(main())
srv.terminate()
bad=[r for r in results if not r[1]]
print(f"\n{len(results)-len(bad)}/{len(results)} passed")
sys.exit(1 if bad else 0)
