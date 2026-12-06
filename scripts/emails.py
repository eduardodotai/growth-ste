# Gera os e-mails de login em português (com o código) e aplica no Supabase. Uso: python3 scripts/emails.py [--aplicar]
import json, os, sys, urllib.request, pathlib
SITE = 'https://mana-estudos.netlify.app'
def tpl(titulo, texto, rotulo_codigo, botao, rodape):
    return f'''<!doctype html><html lang="pt-BR"><body style="margin:0;background:#EEEDF2;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#141316">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#EEEDF2;padding:32px 12px"><tr><td align="center">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:440px;background:#FFFFFF;border-radius:28px;overflow:hidden">
<tr><td style="background:#141316;padding:28px 28px 24px;border-radius:28px 28px 0 0">
<div style="font-size:22px;font-weight:700;letter-spacing:-0.02em;color:#FFFFFF">maná</div>
<div style="font-size:13px;color:#B9B3CC;margin-top:4px">Revisão do 1º ano · BSSM</div></td></tr>
<tr><td style="padding:28px">
<h1 style="font-size:22px;line-height:1.25;margin:0 0 10px;font-weight:700;letter-spacing:-0.01em">{titulo}</h1>
<p style="font-size:15px;line-height:1.55;margin:0 0 22px;color:#4A4658">{texto}</p>
<div style="font-size:12px;color:#6B6680;margin-bottom:8px">{rotulo_codigo}</div>
<div style="font-size:34px;font-weight:700;letter-spacing:0.18em;background:#EFEAFE;color:#2B2340;border-radius:18px;padding:16px 0;text-align:center;font-variant-numeric:tabular-nums">{{{{ .Token }}}}</div>
<p style="font-size:13px;line-height:1.5;color:#6B6680;margin:18px 0 22px">Digite o código no app. Ele vale por 1 hora.</p>
<a href="{{{{ .ConfirmationURL }}}}" style="display:inline-block;background:#141316;color:#FFFFFF;text-decoration:none;font-size:14px;font-weight:600;padding:12px 20px;border-radius:999px">{botao}</a>
</td></tr>
<tr><td style="padding:0 28px 26px;font-size:12px;line-height:1.5;color:#8A8597">{rodape}</td></tr>
</table></td></tr></table></body></html>'''
NAO_PEDIU = 'Se não foi você que pediu, pode ignorar este e-mail.'
emails = {
  'confirmation': ('Seu código para entrar no Maná: {{ .Token }}', tpl('Confirme seu e-mail', 'Falta só um passo para o seu plano de revisão ficar salvo na sua conta.', 'Seu código', 'Confirmar pelo link', NAO_PEDIU)),
  'magic_link': ('Seu código para entrar no Maná: {{ .Token }}', tpl('Entrar no Maná', 'Use o código abaixo para entrar sem senha.', 'Seu código', 'Entrar pelo link', NAO_PEDIU)),
  'recovery': ('Código para criar uma senha nova: {{ .Token }}', tpl('Criar uma senha nova', 'Digite o código no app e escolha a senha nova.', 'Seu código', 'Abrir o Maná', NAO_PEDIU)),
  'email_change': ('Confirme seu e-mail novo no Maná', tpl('Confirme o e-mail novo', 'Você pediu para trocar o e-mail da sua conta no Maná.', 'Seu código', 'Confirmar pelo link', NAO_PEDIU)),
  'invite': ('Você foi convidada para o Maná', tpl('Seu plano de revisão está pronto', 'Você recebeu um convite para acompanhar a revisão do 1º ano da BSSM no Maná.', 'Seu código', 'Aceitar o convite', NAO_PEDIU)),
  'reauthentication': ('{{ .Token }} é o seu código de confirmação', tpl('Confirme que é você', 'Use este código para confirmar a alteração na sua conta.', 'Seu código', 'Abrir o Maná', NAO_PEDIU)),
}
body = {'site_url': SITE, 'uri_allow_list': SITE + '/**'}
for k, (subj, html) in emails.items():
    body[f'mailer_subjects_{k}'] = subj
    body[f'mailer_templates_{k}_content'] = html
    pathlib.Path(f'supabase/emails/{k}.html').write_text(html, encoding='utf-8')
if '--aplicar' in sys.argv:
    req = urllib.request.Request('https://api.supabase.com/v1/projects/bcbniwzpzfoyscgrjkuk/config/auth', data=json.dumps(body).encode(), method='PATCH',
        headers={'Authorization': 'Bearer ' + os.environ['SUPABASE_ACCESS_TOKEN'], 'Content-Type': 'application/json', 'User-Agent': 'mana-estudos-setup'})
    try:
        with urllib.request.urlopen(req) as r:
            d = json.loads(r.read().decode())
            print({k: d.get(k) for k in ('site_url', 'uri_allow_list', 'mailer_subjects_magic_link', 'mailer_otp_length')})
    except urllib.error.HTTPError as e:
        print('ERRO', e.code, e.read().decode()[:2000]); sys.exit(1)
