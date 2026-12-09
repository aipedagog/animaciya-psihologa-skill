import json,sys
raw=open(sys.argv[1]).read()
try: d=json.loads(raw[raw.index('{'):])
except Exception as e: print('не JSON:', raw[-400:]); sys.exit()
print('  ok', d.get('ok'))
for sec,v in d.items():
    if isinstance(v,dict) and 'findings' in v:
        for f in v['findings']:
            if f.get('severity') in ('error','warning') and f.get('code')!='outside_safe_zone':
                print('  ',sec,f.get('severity'),f.get('code'),'|',str(f.get('message'))[:230])
