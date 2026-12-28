"""Offline model scorer. Python 3.9+ standard library. No network, randomness, clock, or model calls."""
from __future__ import annotations
import argparse, json, hashlib, re, sys, unicodedata
from decimal import Decimal, localcontext, ROUND_HALF_UP
from fractions import Fraction as F
from datetime import datetime, timezone
from pathlib import Path

HERE=Path(__file__).resolve().parent
VERSION="diskcover-speed-20261214.2"
CPU_DATA=r'''{
  "version": "pm-select-20261214.1",
  "date": "2026-12-14",
  "metric": "Relative CPU Mark, reference = 1",
  "scope": "Selected single-package full CPU results, frozen for local evaluation",
  "base": "AMD Ryzen 9 8945HX",
  "sources": {
    "L": "https://www.cpubenchmark.net/laptop.html",
    "M": "https://www.cpubenchmark.net/multithread/laptop",
    "D": "https://www.cpubenchmark.net/desktop.html",
    "C": "https://www.cpubenchmark.net/common_cpus.html"
  },
  "processors": [
    {
      "name": "AMD Ryzen 5 3600",
      "source": "C",
      "relative": "8821/25724"
    },
    {
      "name": "AMD Ryzen 5 5600",
      "source": "C",
      "relative": "21489/51448"
    },
    {
      "name": "AMD Ryzen 5 5600X",
      "source": "C",
      "relative": "5455/12862"
    },
    {
      "name": "AMD Ryzen 7 5700X",
      "source": "C",
      "relative": "26535/51448"
    },
    {
      "name": "AMD Ryzen 7 5800H",
      "source": "C",
      "relative": "20407/51448"
    },
    {
      "name": "AMD Ryzen 7 5800X",
      "source": "C",
      "relative": "3456/6431"
    },
    {
      "name": "AMD Ryzen 7 7700X",
      "source": "C",
      "relative": "35463/51448"
    },
    {
      "name": "AMD Ryzen 7 7800X3D",
      "source": "C",
      "relative": "34283/51448"
    },
    {
      "name": "AMD Ryzen 7 7840HS",
      "source": "M",
      "relative": "14083/25724"
    },
    {
      "name": "AMD Ryzen 7 8845HS",
      "source": "M",
      "relative": "259/472"
    },
    {
      "name": "AMD Ryzen 7 9700X",
      "source": "C",
      "relative": "18453/25724"
    },
    {
      "name": "AMD Ryzen 7 9800X3D",
      "source": "C",
      "relative": "19957/25724"
    },
    {
      "name": "AMD Ryzen 9 5900X",
      "source": "C",
      "relative": "38879/51448"
    },
    {
      "name": "AMD Ryzen 9 5950X",
      "source": "C",
      "relative": "45225/51448"
    },
    {
      "name": "AMD Ryzen 9 7900X",
      "source": "C",
      "relative": "12801/12862"
    },
    {
      "name": "AMD Ryzen 9 7940HS",
      "source": "M",
      "relative": "7419/12862"
    },
    {
      "name": "AMD Ryzen 9 7950X",
      "source": "C",
      "relative": "7764/6431"
    },
    {
      "name": "AMD Ryzen 9 7950X3D",
      "source": "C",
      "relative": "62305/51448"
    },
    {
      "name": "AMD Ryzen 9 8940HX",
      "source": "L",
      "relative": "49217/51448"
    },
    {
      "name": "AMD Ryzen 9 8945HS",
      "source": "M",
      "relative": "3638/6431"
    },
    {
      "name": "AMD Ryzen 9 8945HX",
      "source": "L",
      "relative": "1"
    },
    {
      "name": "AMD Ryzen 9 9900X",
      "source": "C",
      "relative": "54271/51448"
    },
    {
      "name": "AMD Ryzen 9 9950X",
      "source": "C",
      "relative": "32839/25724"
    },
    {
      "name": "AMD Ryzen 9 9950X3D",
      "source": "C",
      "relative": "70121/51448"
    },
    {
      "name": "AMD Ryzen 9 9955HX",
      "source": "D",
      "relative": "7055/6431"
    },
    {
      "name": "AMD Ryzen 9 9955HX3D",
      "source": "D",
      "relative": "285/236"
    },
    {
      "name": "AMD Ryzen Threadripper 9970X",
      "source": "D",
      "relative": "107249/51448"
    },
    {
      "name": "AMD Ryzen Threadripper 9980X",
      "source": "D",
      "relative": "17979/6431"
    },
    {
      "name": "Apple M1 8 Core 3200 MHz",
      "source": "C",
      "relative": "14119/51448"
    },
    {
      "name": "Apple M5 10 Core",
      "source": "L",
      "relative": "6691/12862"
    },
    {
      "name": "Apple M5 Pro 15 Core",
      "source": "L",
      "relative": "49241/51448"
    },
    {
      "name": "Intel Core Ultra 7 155H",
      "source": "C",
      "relative": "12193/25724"
    },
    {
      "name": "Intel Core Ultra 7 255HX",
      "source": "L",
      "relative": "23907/25724"
    },
    {
      "name": "Intel Core Ultra 7 265K",
      "source": "C",
      "relative": "7320/6431"
    },
    {
      "name": "Intel Core Ultra 9 275HX",
      "source": "C",
      "relative": "55625/51448"
    },
    {
      "name": "Intel Core Ultra 9 285K",
      "source": "C",
      "relative": "33615/25724"
    },
    {
      "name": "Intel Core i5-10400F",
      "source": "C",
      "relative": "12091/51448"
    },
    {
      "name": "Intel Core i5-12400",
      "source": "C",
      "relative": "18839/51448"
    },
    {
      "name": "Intel Core i5-12400F",
      "source": "C",
      "relative": "9755/25724"
    },
    {
      "name": "Intel Core i5-14400F",
      "source": "C",
      "relative": "25371/51448"
    },
    {
      "name": "Intel Core i5-8250U",
      "source": "C",
      "relative": "5781/51448"
    },
    {
      "name": "Intel Core i7-12700H",
      "source": "C",
      "relative": "6221/12862"
    },
    {
      "name": "Intel Core i7-12700K",
      "source": "C",
      "relative": "34211/51448"
    },
    {
      "name": "Intel Core i7-13700K",
      "source": "C",
      "relative": "45563/51448"
    },
    {
      "name": "Intel Core i7-14700K",
      "source": "C",
      "relative": "12967/12862"
    },
    {
      "name": "Intel Core i7-7700K",
      "source": "C",
      "relative": "9633/51448"
    },
    {
      "name": "Intel Core i7-8700K",
      "source": "C",
      "relative": "13553/51448"
    },
    {
      "name": "Intel Core i9-12900K",
      "source": "C",
      "relative": "41085/51448"
    },
    {
      "name": "Intel Core i9-13900K",
      "source": "C",
      "relative": "57995/51448"
    },
    {
      "name": "Intel Core i9-14900HX",
      "source": "C",
      "relative": "43469/51448"
    },
    {
      "name": "Intel Core i9-14900K",
      "source": "C",
      "relative": "29069/25724"
    }
  ]
}
'''
BASELINES=r'''{
  "11": {
    "earliest": "2026-09-30T00:00:00Z",
    "latest": "2026-10-01T01:00:00Z"
  },
  "12": {
    "earliest": "2026-10-01T19:26:21.753Z",
    "latest": "2026-10-01T19:26:21.753Z"
  },
  "13": {
    "earliest": "2026-10-02T07:53:33+00:00",
    "latest": "2026-10-02T07:53:33+00:00"
  },
  "15": {
    "earliest": "2026-10-24T02:46:37.119Z",
    "latest": "2026-10-29T15:47:07.758337+00:00"
  },
  "17": {
    "earliest": "2026-11-26T07:21:11.545Z",
    "latest": "2026-11-26T07:21:11.545Z"
  },
  "25": {
    "earliest": "2026-10-02T14:44:15Z",
    "latest": "2026-10-02T14:44:15Z"
  },
  "27": {
    "earliest": "2026-10-07T02:51:13+00:00",
    "latest": "2026-10-07T15:45:54.201000+00:00"
  },
  "29": {
    "earliest": "2026-12-14T12:33:18.273Z",
    "latest": "2026-12-14T12:33:18.273Z"
  },
  "30": {
    "earliest": "2026-11-18T13:57:12.868Z",
    "latest": "2026-11-18T13:57:12.868Z"
  },
  "31": {
    "earliest": "2026-12-12T22:58:00.048Z",
    "latest": "2026-12-12T22:58:00.048Z"
  },
  "32": {
    "earliest": "2026-12-15T22:30:05.259Z",
    "latest": "2026-12-15T22:30:05.259Z"
  },
  "33": {
    "earliest": "2026-12-15T21:51:22.901Z",
    "latest": "2026-12-15T21:51:22.901Z"
  },
  "34": {
    "earliest": "2026-12-15T23:40:07.518Z",
    "latest": "2026-12-15T23:40:07.518Z"
  },
  "35": {
    "earliest": "2026-12-16T00:37:38.920Z",
    "latest": "2026-12-16T00:37:38.920Z"
  },
  "36": {
    "earliest": "2026-12-16T05:05:00.937Z",
    "latest": "2026-12-16T05:05:00.937Z"
  },
  "37": {
    "earliest": "2026-12-16T05:15:44.921Z",
    "latest": "2026-12-16T05:15:44.921Z"
  },
  "39": {
    "earliest": "2026-12-16T05:36:49.676Z",
    "latest": "2026-12-16T05:36:49.676Z"
  }
}
'''
TABLE_SHA='03c5e90fc7a64009aeb8b28ba078e690a1ab7b5d4f1d2890609d6561ab7afc1b'
ANCHOR_SHA='5da75bcd7800e31d209b96c8011026ae90df1ae96db5afced6cb0b6a2a5f6a51'
DDR={"DDR3":F(94,100),"DDR4":F(97,100),"DDR5":F(1)}
DISK={"SSD":F(1),"HDD":F(99,100)}
BASE={"cover":500,"full":1000}
class Pending(ValueError):pass
def need(ok,msg):
    if not ok:raise Pending(msg)
def reject_duplicate(pairs):
    obj={}
    for k,v in pairs:
        need(k not in obj,"duplicate_key:"+k)
        obj[k]=v
    return obj
def loads(raw):
    return json.loads(raw,object_pairs_hook=reject_duplicate,parse_float=str,
                      parse_constant=lambda v:(_ for _ in ()).throw(Pending("nonfinite:"+v)))
def dump(x):return json.dumps(x,ensure_ascii=False,sort_keys=True,indent=2,allow_nan=False)+'\n'
def digest(b):return hashlib.sha256(b).hexdigest()
def read_table():
    raw=CPU_DATA.encode()
    need(digest(raw)==TABLE_SHA,'cpu_table_hash_mismatch')
    return loads(raw)
TABLE=read_table()
def norm(s):
    need(isinstance(s,str) and 0<len(s.strip())<=180,"missing_or_invalid_cpu")
    raw=unicodedata.normalize('NFKC',s.replace('®','').replace('™','')).casefold()
    raw=re.sub(r'\((?:r|tm)\)','',raw)
    raw=re.sub(r'^\s*\d{1,2}(?:st|nd|rd|th) gen\s+(?=intel )','',raw)
    raw=re.sub(r'(?:\s+cpu)?\s*@\s*\d+(?:\.\d+)?\s*ghz\s*$','',raw)
    if 'ryzen' in raw:
        raw=re.sub(r'\s+with radeon(?:\(tm\))? graphics\s*$','',raw)
        raw=re.sub(r'\s+\d+-core processor\s*$','',raw)
    return re.sub(r'[\s_-]+','',raw)
def cpu_index():
    by={}
    for row in TABLE['processors']:
        name=row['name'];a={name}
        if name.startswith('AMD Ryzen '):
            a.add(name[4:]);a.add(re.sub(r'^AMD Ryzen ([579]) ',r'R\1 ',name))
            if re.fullmatch(r'AMD Ryzen [579] \d{4}[A-Za-z0-9]+',name):a.add(name.split()[-1])
            if name.startswith('AMD Ryzen Threadripper '):
                a.update((name.split()[-1], name.removeprefix('AMD Ryzen ')))
        if name.startswith('Intel Core '):
            a.add(name[6:]);a.add(name[11:]);a.add("Intel "+name[11:])
        if name.startswith('Apple '):a.add(name[6:])
        for alias in a:
            by.setdefault(norm(alias),{})[name]=row
    return by
BY_NAME=cpu_index()
def lookup(s):
    options=BY_NAME.get(norm(s),{})
    need(len(options)==1,'cpu_unknown_or_ambiguous:'+s)
    return next(iter(options.values()))
need(lookup(TABLE['base'])['relative']=='1','bad_reference')
def asdec(f,places=8):
    with localcontext() as c:
        c.prec=65;c.rounding=ROUND_HALF_UP
        v=Decimal(f.numerator)/Decimal(f.denominator) if isinstance(f,F) else Decimal(f)
        return f"{v:.{places}f}"
def root20(r):
    with localcontext()as c:
        c.prec=65;c.rounding=ROUND_HALF_UP
        return (Decimal(r.numerator)/Decimal(r.denominator))**(Decimal(1)/20)
def cpu(s):
    m=lookup(s);ratio=F(m["relative"])
    return {"cpu":m["name"],"relative":m["relative"],"baseline_cpu":TABLE['base'],
      "relative_performance":asdec(ratio),
      "cpu_resource_factor":asdec(root20(ratio**10)),"source":TABLE['sources'][m['source']],
      "table_version":TABLE['version'],"table_sha256":TABLE_SHA}
def positive(x,k,hi=10**16):
    need(type(x) in (int,str) and bool(re.fullmatch(r'(?:0|[1-9]\d{0,16})(?:\.\d{1,15})?',str(x))), k+':use_positive_decimal')
    a=F(x);need(0<a<=hi,k+':out_of_range')
    return a
def whole(x,k):
    a=positive(x,k);need(a.denominator==1,k+':integer_required');return int(a)
def hw(h):
    need(type(h)==dict,'hardware_missing')
    info=cpu(h.get('cpu'))
    need(h.get('cpu_scope')=='full','cpu_quota_or_multisocket_needs_separate_benchmark')
    ddr=h.get("ddr");disk=h.get("disk_type")
    need(type(ddr)==str and ddr in DDR,'ddr_unknown')
    need(type(disk)==str and disk in DISK,'disk_type_unknown')
    mem=positive(h.get('ram_gib'),'ram_gib',10**6)
    m=F(info['relative'])**10*(mem/32)**5*(DDR[ddr]*DISK[disk])**20
    return m,dict(info,ram_multiplier=asdec(root20((mem/32)**5)),ddr_multiplier=asdec(DDR[ddr]),disk_multiplier=asdec(DISK[disk]),combined_H=asdec(root20(m)))
def stamp(t):
    need(isinstance(t,str) and bool(re.fullmatch(r'\d{4}-\d\d-\d\dT\d{2}:\d{2}:\d\d(?:\.\d{1,6})?(?:Z|[+-]\d{2}:\d\d)',t)),'timestamp_requires_iso8601_with_timezone')
    a=datetime.fromisoformat(t.replace('Z','+00:00'))
    need(a.tzinfo is not None,'timestamp_requires_zone')
    return a.astimezone(timezone.utc)
def age(start,base):
    return max(0,(stamp(start)-stamp(base)).days//7)
def rounded(base,bonus,q20,weeks):
    """Exact half-up of base + bonus / (1 + Q / (97/100)^w).
    Test each half-integer with rational arithmetic, without evaluating roots."""
    need(type(weeks)==int and 0<=weeks<=10000,'weeks_out_of_range')
    speed=F(97,100)**weeks
    lo=base;hi=base+bonus
    while lo<hi:
        mid=(lo+hi+1)//2
        rhs=F(2*mid-1,2)-base
        if ((bonus/rhs-1)*speed)**20>=q20:lo=mid
        else:hi=mid-1
    return lo

def points(stage,q20,week):
    half=BASE[stage]//2
    return rounded(half,half,q20,week)
def measure(stage,seconds,tokens,context,hardware,weeks):
    need(stage in BASE,'invalid_stage')
    t=positive(seconds,'time_s',10**9)
    k=whole(tokens,'total_tokens');c=whole(context,'context_tokens')
    h20,details=hw(hardware)
    fixed=(t/21600)**20*h20*F(c,256000)**2
    q20=fixed*F(k,10000000)**5
    result=points(stage,q20,weeks)
    speed=F(97,100)**weeks
    return dict(score=result,
        speed_retained=asdec(speed),equivalent_seconds=asdec(t/speed,6),
        Q=asdec(root20(q20)),hardware=details,
        token_factor=asdec(root20(F(k,10000000)**5)),context_factor=asdec(root20(F(c,256000)**2)))
def normalize_usage(u):
    need(type(u)==dict,'usage_missing')
    total=whole(u.get('total'),'usage.total')
    def nonneg(k):
        v=u.get(k)
        if v is None:return None
        need(type(v)==int and 0<=v<=total,'usage.'+k)
        return v
    ip,op,cache,reason=[nonneg(k)for k in ('input','output','cached','reasoning_output')]
    if ip is not None and op is not None:need(ip+op==total,'usage.total_disagrees_with_input_plus_output')
    if cache is not None:need(ip is not None and cache<=ip,'usage.cached_not_subset')
    if reason is not None:need(op is not None and reason<=op,'usage.reasoning_not_subset')
    return total
def evaluate(row,baselines):
    need(type(row)==dict,'expected_object')
    blocked={'cpu_mark','cpu_factor','weeks','baseline','base_time','score','resources','rate'}
    need(not (set(row)&blocked),'derived_fields_forbidden')
    ident=row.get('id');need(type(ident)==str and ident.strip(),'id_missing')
    n=whole(row.get('n'),'n')
    stage=row.get('stage')
    meta=dict(id=ident,n=n,version=VERSION,stage=stage,model=row.get('model'),mode=row.get('mode'))
    if stage in ('retired','reference','not_tested','pending'):return dict(meta,score=None,status=stage)
    need(all(isinstance(row.get(k),str) and row[k].strip()for k in ('model','mode')),'model_and_mode_required')
    if stage=='none':
        anchor=baselines.get(str(n))
        return dict(meta,score=0,status='no_accepted_cover',weeks=age(row['start_utc'],anchor['earliest']) if anchor and row.get('start_utc') else None)
    need(stage in BASE,'unknown_stage')
    need(row.get('cover_proof')in ('accepted','self_replay'),'missing_coverage_evidence')
    if stage=='full':need(row.get('poly_proof')in ('accepted','self_replay'),'missing_polynomial_evidence')
    if stage=='cover':need(row.get('poly_proof')not in ('accepted','self_replay'),'conflicting_polynomial_status')
    anchor=baselines.get(str(n));need(type(anchor)==dict,'missing_first_test')
    early,late=anchor['earliest'],anchor['latest']
    need(stamp(early)<=stamp(late),'baseline_reversed')
    start=row.get('start_utc')
    low=age(start,late);high=age(start,early)
    secs=positive(row.get('seconds'),'seconds',10**9)
    limit=positive(row.get('budget_seconds'),'budget_seconds',10**9)
    need(row.get('track') in ('standard','extended','other'),'track_missing')
    if n<=30 and row['track']!='extended':need(limit<=43200,'invalid_standard_budget')
    if row['track']=='extended':need(bool(row.get('extension_basis')),'extension_basis_required')
    if stage=='cover' and row.get('progress_seconds') is not None:
        need(secs==limit,'progress_is_not_a_submission_timestamp')
    need(secs<=limit,'late_stage_reassess_prior_stage')
    tok=normalize_usage(row.get('usage'))
    value=measure(stage,row['seconds'],tok,row.get('context_tokens'),row.get('hardware'),high)
    proof='self_replay' if 'self_replay' in [row['cover_proof'],row.get('poly_proof')] else 'accepted'
    return dict(meta,**value,weeks=high,week_basis='max_complete_weeks' if low!=high else 'unique',status='scored',proof=proof,
       qualification='conditional_only' if proof=='self_replay' else 'reviewed_result',
       source_usage_total=tok, seconds=row['seconds'], context_tokens=row['context_tokens'],
       token_basis=row['usage'].get('basis'), source_time_basis=row.get('time_basis'),track=row['track'])
def safe(row,bases):
    try:return evaluate(row,bases)
    except (ValueError,KeyError,OverflowError,TypeError) as err:
        return {'id':row.get('id')if type(row)==dict else None,'score':None,'status':'needs_review','issue':str(err)}
from copy import deepcopy
def sample():
    p=dict(status='delivered',completed=True,correct=True,review='verified',source='synthetic review',active_seconds=None,clock=None,timing_reason='not recorded')
    return dict(schema='model-test-archive-receipt/v1',template_only=False,
        test=dict(test_id='synthetic-12',n=12,started_at='2026-10-01T17:55:24.481Z',ended_at='2026-10-01T19:26:21.753Z',outcome='completed',outcome_source='synthetic',models=[dict(model_id='fixture-model',reasoning_effort='high',source='fixture')]),
        result=dict(schema='diskcover-test-result/v1',kind='model',budget_seconds='43200'),
        research=dict(hardware=dict(cpu='8945HX',cpu_scope='full',memory_limit_bytes=32*1024**3,memory_bytes=32*1024**3,memory_type='DDR5',disk_type='SSD',disk_capacity='1 TB',source='fixture'),context=dict(window_tokens=258400,basis='log',source='fixture'),optimal_cover=deepcopy(p),minimal_polynomial=deepcopy(p)),
        measurements=dict(timing=dict(scored_seconds='5457.272',source='fixture',endpoints='open to result',availability='recorded'),thread_tokens=dict(total=4871507,input=4779380,cached=4247680,output=92127,reasoning_output=49131,source='fixture',availability='recorded',scope='whole run',basis='test_delta')))
def piece(obj,key):
    v=obj.get(key)
    need(type(v)==dict,key+':missing_object')
    return v
def known(v):
    return type(v)==str and bool(v.strip()) and v.strip().lower() not in {'unknown','unavailable','null','—','n/a','模板未填写','未知','未记录'}
def proof(item,key):
    status=item.get('status');review=item.get('review')
    need(known(item.get('source')),key+'.source')
    need(status in ('delivered','partial','candidate','conditional','missing','unknown','not_applicable'),key+'.status')
    need(review in ('accepted','verified','self_replay','claimed','refuted','unreviewed','not_applicable'),key+'.review')
    need(item.get('completed') is {'delivered':True,'partial':False,'candidate':False,'conditional':False,'missing':False}.get(status),key+'.completed')
    if review in ('accepted','verified'):
        need(status=='delivered' and item.get('correct')is True,key+'.correct')
        return 'accepted'
    if review=='refuted':
        need(status=='delivered'and item.get('correct')is False,key+'.refuted')
        return 'refuted'
    need(item.get('correct')is None,key+'.review_conflict')
    if review=='self_replay' and status=='delivered':return 'self_replay'
    if status in ('delivered','unknown','not_applicable'):return 'pending'
    return 'missing'
def time_reading(item,label):
    if item.get('active_seconds') is None:return None
    need(item.get('clock')in ('goal','active_timer') and known(item.get('timing_source')),label+'.timing_source_or_clock')
    return positive(item['active_seconds'],label+'.active_seconds',10**9)
def convert(receipt):
    need(receipt.get('schema')=='model-test-archive-receipt/v1'and receipt.get('template_only') is False,'not_a_filled_archive_receipt_v1')
    test=piece(receipt,'test');report=piece(receipt,'result')
    need(report.get('schema')=='diskcover-test-result/v1','result.schema')
    n=whole(test.get('n'),'test.n');tid=test.get('test_id')
    need(known(tid),'test.test_id')
    row={'id':tid,'n':n}
    kind=report.get('kind');outcome=test.get('outcome')
    if kind in ('reference','algorithm'):return dict(row,stage='reference',kind=kind)
    need(kind=='model','result.kind')
    if outcome in ('not_tested','pending','cancelled'):return dict(row,stage='not_tested' if outcome=='not_tested'else'pending')
    need(outcome in ('completed','timeout','incorrect','incomplete')and known(test.get('outcome_source')),'test.outcome_or_source')
    need(not receipt.get('retirement') and not test.get('retirement'),'retired_receipt')
    models=test.get('models');need(type(models)==list and models,'test.models')
    idx=0 if len(models)==1 else report.get('model_index')
    need(type(idx)==int and 0<=idx<len(models),'result.model_index')
    model=models[idx];need(type(model)==dict and all(known(model.get(k))for k in ('model_id','reasoning_effort','source')),'test.models.identity_or_mode_or_source')
    row.update(model=model['model_id'],mode=model['reasoning_effort'],start_utc=test.get('started_at'))
    start=stamp(row['start_utc'])
    if test.get('ended_at'):need(stamp(test['ended_at'])>=start,'end_before_start')
    research=piece(receipt,'research')
    cover=piece(research,'optimal_cover');poly=piece(research,'minimal_polynomial')
    first=proof(cover,'optimal_cover');second=proof(poly,'minimal_polynomial')
    row.update(cover_proof=first,poly_proof=second)
    if first=='pending':return dict(row,stage='pending')
    if first not in ('accepted','self_replay'):
        need(outcome!='completed','outcome_conflict')
        return dict(row,stage='none')
    if second=='pending' and poly.get('status')=='delivered':return dict(row,stage='pending')
    full=second in ('accepted','self_replay')
    need(full==(outcome=='completed'),'check_outcome_against_both_proofs')
    row['stage']='full' if full else 'cover'
    measure=piece(receipt,'measurements')
    timing=piece(measure,'timing')
    budget=report.get('budget_seconds')
    if budget is None and n<=30:budget=43200
    budget_f=positive(budget,'result.budget_seconds',10**9)
    label=report.get('time_limit_label')
    extended=bool(label and label!='12h')
    if label:
        need(known(label) and label.endswith('h')and label[:-1].isascii() and label[:-1].isdigit() and int(label[:-1])*3600==budget_f,'time_limit_label_conflict')
    if extended:
        basis=report.get('review_basis')
        need(known(basis),'extended.review_basis')
        row['extension_basis']=basis
    row['track']='extended'if extended else 'standard' if n<=30 else 'other'
    row['budget_seconds']=budget
    tick=time_reading(cover,'optimal_cover')
    end=time_reading(poly,'minimal_polynomial')
    if full:
        seconds=timing.get('scored_seconds')
        need(known(timing.get('source'))and known(timing.get('endpoints'))and timing.get('availability')=='recorded','measurements.timing.evidence')
        value=positive(seconds,'measurements.timing.scored_seconds',10**9)
        need(all(v is None or v<=value for v in (tick,end)),'milestone_after_completion')
        row.update(seconds=seconds,time_basis='recorded_completion')
    elif tick is not None:
        row.update(seconds=cover['active_seconds'],time_basis='recorded_active_cover')
    else:
        need(known(cover.get('timing_reason')),'optimal_cover.timing_reason')
        row.update(seconds=budget,time_basis='budget_proxy_not_observed',progress_seconds=[])
    hw=piece(research,'hardware')
    need(known(hw.get('source'))and not hw['source'].startswith('historical/'),'hardware.source')
    ram_bytes=whole(hw.get('memory_bytes'),'hardware.memory_bytes')
    mem_limit=whole(hw.get('memory_limit_bytes',ram_bytes),'hardware.memory_limit_bytes')
    need(mem_limit<=ram_bytes,'memory_limit_above_installed')
    gib=format(Decimal(mem_limit)/Decimal(2**30),'f').rstrip('0').rstrip('.') if mem_limit%(2**30) else str(mem_limit//2**30)
    need(hw.get('cpu_scope','full')=='full' and not any(hw.get(k) for k in ('core_limit','cpu_limit','cpu_quota','multi_socket')),'hardware.needs_cpu_calibration')
    row['hardware']=dict(cpu=hw.get('cpu'),ram_gib=gib,ddr=hw.get('memory_type'),disk_type=hw.get('disk_type'),cpu_scope=hw.get('cpu_scope','full'))
    row['assumptions']=[]
    if not hw.get('cpu_scope'):row['assumptions'].append('single_full_cpu_unconfirmed')
    if not hw.get('memory_limit_bytes'):row['assumptions'].append('installed_ram_as_limit')
    ctx=piece(research,'context')
    need(known(ctx.get('source'))and not ctx['source'].startswith('historical/'),'context.source')
    if ctx.get('window_tokens')is not None:
        need(ctx.get('basis')=='log','context.basis');row['context_tokens']=whole(ctx['window_tokens'],'context.window_tokens')
    else:
        need(ctx.get('basis')=='confirmed_label'and ctx.get('label')=='256K','context.window_tokens_missing')
        row['context_tokens']=256000;row['assumptions'].append('confirmed_256K_as_256000')
    usage=piece(measure,'thread_tokens')
    need(usage.get('availability')=='recorded' and all(known(usage.get(k))for k in ('source','basis','scope')),'measurements.thread_tokens.evidence')
    need(usage['basis']in ('test_delta','response_sum','thread_snapshot','event_counter'),'thread_tokens.basis')
    if usage['basis']!='test_delta':row['assumptions'].append('check_token_scope')
    normalize_usage(usage)
    row['usage']={k:usage.get(k) for k in ('total','input','cached','output','reasoning_output','basis')}
    return row
def run(receipts,bases):
    rows=[];by={}
    for raw in receipts:
        try:
            r=loads(raw);need(type(r)==dict,'receipt_object_required')
            tid=piece(r,'test').get('test_id')
            need(known(tid),'missing_test_id')
            by.setdefault(tid,[]).append(len(rows))
            x=convert(r);answer=safe(x,bases)
            answer['assumptions']=x.get('assumptions',[])
            if x.get('time_basis')=='budget_proxy_not_observed':answer['assumptions'].append('budget_proxy_not_observed')
            if x.get('stage')=='reference':answer['kind']=x['kind']
        except (KeyError,OverflowError,TypeError,ValueError,AttributeError) as e:
            answer=dict(status='needs_review',issue=str(e),score=None)
        answer['receipt_sha256']=digest(raw);rows.append(answer)
    for tid,ids in by.items():
        if len(ids)>1:
            for i in ids:rows[i]=dict(id=tid,score=None,status='needs_review',issue='duplicate_test_id',receipt_sha256=rows[i]['receipt_sha256'])
    return rows
def main():
    cli=argparse.ArgumentParser(description='Agent adapter for existing diskcover test receipts. Offline scoring only.')
    g=cli.add_mutually_exclusive_group(required=True)
    g.add_argument('--receipt',type=Path,action='append',help='existing receipt.json, repeat to compare')
    g.add_argument('--batch-dir',type=Path,help='one immediate subfolder per test, containing receipt.json')
    g.add_argument('--cpu')
    g.add_argument('--list-cpu',action='store_true')
    g.add_argument('--example',action='store_true')
    cli.add_argument('--out',type=Path,help='new file only')
    a=cli.parse_args()
    anchors=BASELINES.encode()
    need(digest(anchors)==ANCHOR_SHA,'baseline_registry_hash_mismatch')
    bases=loads(anchors)
    if a.cpu or a.list_cpu or a.example:
        data=dump(sample() if a.example else cpu(a.cpu) if a.cpu else TABLE).encode()
        if a.out:
            with a.out.open('xb')as f:f.write(data)
        else:sys.stdout.buffer.write(data)
        return 0
    else:
        paths=a.receipt or sorted(a.batch_dir.glob('*/receipt.json'))
        need(len(paths)>0,'no_receipts')
        for p in paths:need(not p.is_symlink() and not p.parent.is_symlink()and p.is_file() and p.stat().st_size<=8*1024**2,'invalid_receipt_path')
        scores=run([p.read_bytes()for p in paths],bases)
    report=dict(version=VERSION,anchors_sha256=ANCHOR_SHA,table_sha256=TABLE_SHA,source='archive_receipt',
        count=len(scores),results=scores)
    data=dump(report).encode()
    if a.out:
        with a.out.open('xb')as f:f.write(data)
    else:sys.stdout.buffer.write(data)
    return 2 if any(v['status'] in ('pending','needs_review')or v.get('assumptions')for v in scores) else 0
if __name__=='__main__':
    try:sys.exit(main())
    except (OSError,Pending,ValueError)as exc:
        sys.stdout.buffer.write(dump(dict(status='needs_review',issue=str(exc),score=None)).encode())
        sys.exit(2)
