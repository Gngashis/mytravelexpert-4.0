#!/usr/bin/env python3
"""
Rebuilds src/data/packages.json from the authoritative source archive packages.json
applying ONLY the minimal, documented reconciliations below. No itinerary text, meal plan,
hotel category, inclusion or exclusion is invented. Anything the source cannot resolve is
surfaced to customers through a neutral `data_note` (see businessData.ts) rather than guessed.
"""
import json, copy, os
from pathlib import Path

SRC = os.environ.get('MTE_CONTENT_SOURCE')
if not SRC:
    raise SystemExit('Set MTE_CONTENT_SOURCE to the authoritative packages.json before running this maintenance script.')
OUT = Path(__file__).resolve().parents[1] / 'src/data/packages.json'
pk=copy.deepcopy(json.load(open(SRC)))
by={p['slug']:p for p in pk}

# 3.6 exact verbatim duplicate Day 3 -> keep one
p=by['kalimpong-darjeeling-mirik']; d=p['days']
assert d[2]==d[3], 'Day 3 blocks are not identical; manual review needed'
p['days']=d[:3]+d[4:]

# 3.15 stray "Day 5 Pelling full day" block conflicts with Day 4 'transfer to Darjeeling' (flag B7) -> omit it
p=by['sikkim-darj-via-pelling-5n-6d']
p['days']=[x for x in p['days'] if not (x['day']==5 and x['title'].lower().startswith('pelling'))]

# 3.10 duration field says '3 Days' but name (4N-5D) and itinerary (5 days) agree
p=by['kalimpong-orchid-monastery-tour']
p['duration']='5 Days'
fix={'ashi View Point':'Tashi View Point',
     'Directorate of Handicraft & Handloom and MG Marg.Deolo Hill':None,
     'Zang Dhok Palri Phodang Monastery and the local flower nursery.Tiger Hill':None}
hl=[]
for h in p['highlights']:
    if h in fix and fix[h] is None:
        hl+= [s.strip() for s in h.replace('.', '|').split('|') if s.strip()] if 'MG Marg.' in h else \
             ['Zang Dhok Palri Phodang Monastery and the local flower nursery','Tiger Hill']
    elif h in fix: hl.append(fix[h])
    else: hl.append(h)
hl=[ 'Directorate of Handicraft & Handloom' if x.startswith('Directorate of Handicraft') else x for x in hl]
p['highlights']=hl

# 3.12 source exclusions merely repeat the inclusions list (flag B9) -> do not publish nonsense exclusions
p=by['lachung-yumthang-valley-tour']; p['exclusions']=[]

# 3.16 only Days 1-3 published; Days 4-6 outlined strictly from the published overview sentences
p=by.get('darjeeling-sikkim-via-pelling', by.get('darjeeling-sikkim-via-peeling'))
tpl=lambda n,t,desc:{'day':n,'title':t,'description':desc,'bullets':[],'stops_text':None,'meals':None,'stay':None,
                     'note':'Outline taken from the published overview; detailed day text, meals and stay are not published.'}
p['days']=p['days'][:3]+[
  tpl(4,'Pelling – Gangtok','Transfer from Pelling to Gangtok.'),
  tpl(5,'Gangtok – Tsomgo Lake & Baba Mandir','Day in Gangtok exploring Tsomgo Lake and Baba Mandir, with Nathula Pass subject to permit and weather conditions.'),
  tpl(6,'Gangtok – Bagdogra Airport (IXB) / NJP Departure','Depart from Gangtok for Bagdogra Airport or NJP Railway Station.')]

json.dump(pk,open(OUT,'w'),ensure_ascii=False,indent=2)
for q in pk: print(q['slug'],q['duration'],len(q['days']),[d['day'] for d in q['days']])
