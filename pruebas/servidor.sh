#!/bin/bash
set +e
# Prueba .htaccess en un Apache de verdad (hace falta apache2): pruebas/servidor.sh [carpeta de la web]
W=$(cd "${1:-$(dirname "$0")/..}" && pwd); T=$(mktemp -d); P=${PUERTO:-8377}; M=/usr/lib/apache2/modules; mal=0
{ echo "ServerRoot $T"; echo "ServerName localhost"; echo "Listen 127.0.0.1:$P"; echo "PidFile $T/pid"; echo "ErrorLog $T/error"
  for m in mpm_event authz_core dir mime headers rewrite deflate filter alias setenvif autoindex; do [ -f $M/mod_$m.so ] && echo "LoadModule ${m}_module $M/mod_$m.so"; done
  echo "TypesConfig /etc/mime.types"; echo "DocumentRoot $W"; echo "<Directory $W>"; echo "AllowOverride All"; echo "Require all granted"; echo "</Directory>"; } > $T/httpd.conf
apache2 -f $T/httpd.conf -k start 2> $T/salida || { cat $T/salida; exit 1; }; for i in 1 2 3 4 5 6 7 8 9 10; do curl -s -o /dev/null http://127.0.0.1:$P/ && break; sleep .3; done
C() { curl -s -o /dev/null -D - -H "Host: www.atrilcelta.es" -H "X-Forwarded-Proto: https" "http://127.0.0.1:$P$1" | tr -d '\r'; }
di() { if [ "$2" = "$3" ]; then echo "bien $1"; else echo "MAL  $1 · sale «$2» y se espera «$3»"; mal=1; fi; }
di "N12 HSTS de un día" "$(C / | grep -i '^strict-transport-security' | cut -d' ' -f2-)" "max-age=86400"
for u in / /aviso.html /en/ /en/legal.html /sw.js; do di "N12 $u no se guarda sin preguntar" "$(C $u | grep -i '^cache-control' | cut -d' ' -f2-)" "no-cache"; done
di "de http a https" "$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' -H 'Host: www.atrilcelta.es' "http://127.0.0.1:$P/sets")" "301 https://www.atrilcelta.es/sets"
di "sin www, a www" "$(curl -s -o /dev/null -w '%{http_code} %{redirect_url}' -H 'Host: atrilcelta.es' -H 'X-Forwarded-Proto: https' "http://127.0.0.1:$P/")" "301 https://www.atrilcelta.es/"
for u in /.git/HEAD /.htaccess /README.md; do c=$(C $u | head -1 | cut -d' ' -f2); di "$u cerrado" "$([ "$c" = 403 -o "$c" = 404 ] && echo cerrado || echo $c)" "cerrado"; done
di "política de contenidos" "$(C / | grep -ci "^content-security-policy: default-src 'none'")" "1"
apache2 -f $T/httpd.conf -k stop 2>/dev/null; sleep .5; rm -rf "$T"; [ $mal = 0 ] && echo "todas bien" || { echo "hay fallos"; exit 1; }
