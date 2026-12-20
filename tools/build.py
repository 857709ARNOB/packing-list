"""Apps Script-এর Index.html থেকে GitHub পেজ বানায়:  python3 tools/build.py jj /path/to/Index.html
   apps.json-এ ওই অ্যাপের "api" (Web App /exec লিংক) থাকতে হবে।"""
import json,sys,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
key,src=sys.argv[1],sys.argv[2]
app=[a for a in json.load(open(os.path.join(root,'apps.json'),encoding='utf-8')) if a['key']==key][0]
html=open(src,encoding='utf-8').read()
head=('<meta name="viewport" content="width=device-width, initial-scale=1">'
      '<link rel="manifest" href="../manifest.webmanifest"><link rel="icon" href="../icon.svg"><meta name="theme-color" content="#0f172a">'
      '<script>window.GAS_API='+json.dumps(app['api'])+';window.PL_SW="../sw.js";</script><script src="../gas-shim.js"></script>'
      '<script>document.addEventListener("DOMContentLoaded",function(){if(!/(^|[?&])admin(=|&|$)/i.test(location.search))return;var b=document.createElement("a");b.href="../";b.textContent="⌂ সব বায়ার";b.className="noprint";b.style.cssText="position:fixed;left:10px;bottom:10px;z-index:99980;background:#0f172a;color:#fff;font:700 12px Arial;padding:7px 11px;border-radius:9px;text-decoration:none;box-shadow:0 2px 8px rgba(0,0,0,.25)";document.body.appendChild(b);});</script>')
assert '<head>' in html
html=html.replace('<head>','<head>'+head,1)
os.makedirs(os.path.join(root,key),exist_ok=True)
open(os.path.join(root,key,'index.html'),'w',encoding='utf-8').write(html)
print('built',key,len(html))
