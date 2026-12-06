# Roda SQL no projeto Supabase pela Management API. Uso: python3 scripts/sql.py arquivo.sql  (ou -c "select 1")
import json, os, sys, urllib.request
REF = os.environ.get('SUPABASE_REF', 'bcbniwzpzfoyscgrjkuk')
tok = os.environ['SUPABASE_ACCESS_TOKEN']
q = sys.argv[2] if sys.argv[1] == '-c' else open(sys.argv[1], encoding='utf-8').read()
req = urllib.request.Request(f'https://api.supabase.com/v1/projects/{REF}/database/query', data=json.dumps({'query': q}).encode(), method='POST',
  headers={'Authorization': f'Bearer {tok}', 'Content-Type': 'application/json', 'User-Agent': 'mana-estudos-setup'})
try:
  with urllib.request.urlopen(req) as r: print(r.read().decode()[:4000])
except urllib.error.HTTPError as e:
  print('ERRO', e.code, e.read().decode()[:4000]); sys.exit(1)
