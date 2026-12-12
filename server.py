import calendar, csv, io, json, math
from datetime import datetime
from pathlib import Path
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer

ROOT = Path(__file__).parent

def number(x):
    n = float(str(x).replace(',', '.'))
    if not 0 <= n < 1e9:
        raise ValueError
    return n

def analyze(payload):
    def source(key, file):
        return (payload.get(key) or (ROOT/file).read_text(encoding='utf-8-sig')).lstrip('\ufeff')
    cfg = json.loads(source('config','devices.json'))
    devices = {d['device_id']:d for d in cfg['devices']}
    if not devices or len(devices)!=len(cfg['devices']):
        raise ValueError
    for key,d in devices.items():
        if not all(isinstance(s,str) and s for s in (key,d['name'],d['zone'])) or type(d['shiftable'])!=bool:
            raise ValueError
        d['rated_kw']=number(d['rated_kw'])
        d['standby_w']=number(d['standby_w'])
    start,end=[datetime.strptime(t,'%H:%M').hour for t in cfg['day_hours']]
    if start>=end:
        raise ValueError
    original=[number(cfg[k+'_tariff_rub_kwh']) for k in ('day','night')]
    day,night,limit=map(number,payload.get('rates') or [*original,cfg['monthly_limit_kwh']])
    if not limit:
        raise ValueError
    data=source('csv','telemetry.csv')
    rows=[]
    seen=set()
    for r in csv.DictReader(io.StringIO(data),delimiter=';' if ';' in data.splitlines()[0] else ','):
        t=datetime.strptime(r['timestamp'],'%Y-%m-%d %H:%M')
        key=r['device_id']
        d=devices[key]
        if t.minute or (t,key) in seen:
            raise ValueError
        seen.add((t,key))
        e,p=map(number,(r['energy_kwh'],r['power_kw']))
        isday=start<=t.hour<end
        price=day if isday else night
        cost=number(r['cost_rub']) if price==original[int(not isday)] else e*price
        rows.append(dict(date=t.date().isoformat(),h=t.hour,id=key,e=e,p=p,c=cost,day=isday,
                         standby=r['state']=='Ожидание',alarm=p>d['rated_kw'] or 'Аномалия' in r['state']))
    rows.sort(key=lambda r:r['date'])
    dates=sorted({r['date'] for r in rows})
    if not dates or dates[0][:7]!=dates[-1][:7] or len(rows)!=24*len(dates)*len(devices):
        raise ValueError
    days=calendar.monthrange(t.year,t.month)[1]
    return dict(rows=rows,devices=list(devices.values()),dates=dates,days=days,
                rates=[day,night,limit],hours=[start,end],meter=str(cfg['meter_id']))

class Handler(BaseHTTPRequestHandler):
    def send(self,data,mime='application/json',status=200):
        self.send_response(status)
        self.send_header('Content-Type',mime+'; charset=utf-8')
        self.send_header('Content-Length',str(len(data)))
        self.send_header('Cache-Control','no-store')
        self.end_headers()
        self.wfile.write(data)

    def do_GET(self):
        files={'/':('index.html','text/html'),'/app.js':('app.js','text/javascript'),'/style.css':('style.css','text/css')}
        if self.path.strip("/") in json.loads((ROOT/"routes.json").read_text()): return self.send((ROOT/"index.html").read_bytes().replace(b"<head>", b'<head><base href="/">'),"text/html")
        if self.path not in files:
            return self.send_error(404)
        path,mime=files[self.path]
        self.send((ROOT/path).read_bytes(),mime)

    def do_POST(self):
        try:
            n=int(self.headers['Content-Length'])
            if self.path!='/api' or not 0<n<=5000000:
                raise ValueError
            result=analyze(json.loads(self.rfile.read(n)))
            self.send(json.dumps(result,allow_nan=False).encode())
        except (ValueError,TypeError,KeyError,AttributeError,IndexError,csv.Error,OverflowError):
            self.send(b'{}',status=400)

if __name__=='__main__':
    print('АтомУчет http://127.0.0.1:8766', flush=True)
    ThreadingHTTPServer(('127.0.0.1',8766),Handler).serve_forever()

