#!/bin/bash
# בונה ומפעיל את הגרסה שנמצאת עכשיו בתיקייה. רץ אחרי כל push.
set -euo pipefail
cd /home/ubuntu/shishi-ragua

echo "== שרת =="
(cd server && npm ci --omit=dev --no-audit --no-fund)

echo "== קליינט =="
(cd client && npm ci --no-audit --no-fund && npm run build)
sudo rm -rf /var/www/html/*
sudo cp -r client/dist/* /var/www/html/

echo "== הגדרות service ו-nginx =="
sudo cp deploy/node-service.service /etc/systemd/system/node-service.service
sudo cp deploy/nginx.conf /etc/nginx/sites-available/default
sudo systemctl daemon-reload
sudo systemctl enable node-service
sudo systemctl restart node-service
sudo nginx -t
sudo systemctl restart nginx
echo "== הסתיים =="
