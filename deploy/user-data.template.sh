#!/bin/bash
# מדביקים ב-AWS בשדה User data כשיוצרים את ה-EC2, אחרי החלפת שני הערכים:
REPO_URL="PASTE_REPO_URL"
PUBLIC_KEY="PASTE_PUBLIC_KEY"

set -e
install -d -m 700 -o ubuntu -g ubuntu /home/ubuntu/.ssh
echo "$PUBLIC_KEY" >> /home/ubuntu/.ssh/authorized_keys
chown ubuntu:ubuntu /home/ubuntu/.ssh/authorized_keys
chmod 600 /home/ubuntu/.ssh/authorized_keys

apt-get update
apt-get install -y git
sudo -u ubuntu -H git clone "$REPO_URL" /home/ubuntu/shishi-ragua
bash /home/ubuntu/shishi-ragua/deploy/setup-server.sh
