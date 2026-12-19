#!/bin/bash
# התקנה ראשונה של המחשב בענן. רץ פעם אחת, כ-root.
set -euo pipefail
export DEBIAN_FRONTEND=noninteractive

# זיכרון נוסף, כי במחשב החינמי יש מעט וה-build עלול להיתקע
if [ ! -f /swapfile ]; then
  fallocate -l 2G /swapfile
  chmod 600 /swapfile
  mkswap /swapfile
  swapon /swapfile
  echo '/swapfile none swap sw 0 0' >> /etc/fstab
fi

apt-get update
apt-get install -y git nginx nodejs npm

sudo -u ubuntu -H bash /home/ubuntu/shishi-ragua/deploy/deploy.sh
