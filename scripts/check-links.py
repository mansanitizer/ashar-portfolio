"""Check built, same-origin hrefs, assets and fragment targets without external requests."""
from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urljoin,urlsplit,unquote
import xml.etree.ElementTree as ET
root=(Path(__file__).resolve().parents[1]/'dist')
class Page(HTMLParser):
 def __init__(self):super().__init__();self.refs=[];self.ids=set()
 def handle_starttag(self,tag,attrs):
  a=dict(attrs)
  if a.get('id'):self.ids.add(a['id'])
  for k in ('href','src','poster'):
   if a.get(k):self.refs.append((tag,k,a[k]))
pages={}
for f in root.rglob('*.html'):
 page=Page();page.feed(f.read_text());pages[f]=page
missing=set()
for f,page in pages.items():
 for tag,k,v in page.refs:
  url=urlsplit(urljoin('https://www.ashar.site/'+f.relative_to(root).as_posix(),v))
  if url.hostname not in ('www.ashar.site','ashar.site') or url.scheme not in ('https','http'):continue
  dest=root/unquote(url.path.lstrip('/'));dest=dest/'index.html' if dest.is_dir() else dest
  if not dest.is_file():missing.add((f.name,k,v))
  elif url.fragment and dest in pages and unquote(url.fragment) not in pages[dest].ids:missing.add((f.name,'fragment',v))
for name in ['feed.xml','sitemap.xml']:ET.parse(root/name)
if missing:raise SystemExit('Broken references: '+str(sorted(missing)))
print(f'Passed: {len(pages)} HTML pages; all same-origin links, assets and fragments; RSS and sitemap XML.')
