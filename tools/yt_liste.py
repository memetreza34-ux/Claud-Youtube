#!/usr/bin/env python3
"""Listet Videos eines Kanals oder einer Suche (ID | Länge | Aufrufe | Kanal | Titel).
Nutzung: python3 tools/yt_liste.py @handle
         python3 tools/yt_liste.py @handle/shorts      (Shorts des Kanals)
         python3 tools/yt_liste.py "suche:hood informatik lösegeld"
Danach Kontaktbögen: python3 tools/yt_storyboard.py VIDEO_ID
"""
import json, re, sys, urllib.request, urllib.parse
UA={"User-Agent":"Mozilla/5.0 (Macintosh) AppleWebKit/537.36 Chrome/131 Safari/537.36","Accept-Language":"de-DE,de;q=0.9","Cookie":"SOCS=CAI"}
a=sys.argv[1]
if a.startswith("suche:"):
    url="https://www.youtube.com/results?search_query="+urllib.parse.quote(a[6:])
else:
    url=f"https://www.youtube.com/{a}" if "/" in a else f"https://www.youtube.com/{a}/videos"
html=urllib.request.urlopen(urllib.request.Request(url,headers=UA),timeout=30).read().decode()
d=json.loads(re.search(r"ytInitialData\s*=\s*(\{.+?\});</script>",html,re.S).group(1))
out=[]
def walk(o):
    if isinstance(o,dict):
        lv=o.get("lockupViewModel") or o.get("shortsLockupViewModel")
        sl=o.get("shortsLockupViewModel")
        if isinstance(sl,dict):
            vid=(re.findall(r'"videoId": "([\w-]{11})"',json.dumps(sl)) or [None])[0]
            acc=sl.get("accessibilityText","")
            if vid:
                views=(re.findall(r"([\d.,]+ (?:Aufrufe|views))",acc) or ["?"])[0]
                out.append((vid,"Short",views,"",acc.split(",")[0]))
        if isinstance(lv,dict) and lv.get("contentId"):
            md=lv.get("metadata",{}).get("lockupMetadataViewModel",{})
            rows=json.dumps(md.get("metadata",{}),ensure_ascii=False)
            views=(re.findall(r'"content": "([^"]*(?:Aufrufe|views)[^"]*)"',rows) or ["?"])[0]
            ln=(re.findall(r'"text": "(\d+:\d+(?::\d+)?)"',json.dumps(lv.get("contentImage",{}))) or ["?"])[0]
            out.append((lv["contentId"],ln,views,"",md.get("title",{}).get("content","")))
        if "videoId" in o and ("title" in o or "headline" in o) and ("lengthText" in o or "viewCountText" in o):
            t=o.get("title",{}); t=t.get("runs",[{}])[0].get("text") or t.get("simpleText")
            out.append((o["videoId"],o.get("lengthText",{}).get("simpleText","?"),o.get("viewCountText",{}).get("simpleText","?"),(o.get("ownerText",{}).get("runs") or [{}])[0].get("text",""),t))
        for v in o.values(): walk(v)
    elif isinstance(o,list):
        for v in o: walk(v)
walk(d)
seen=set()
for r in out:
    if r[0] in seen: continue
    seen.add(r[0]); print(" | ".join(r))
