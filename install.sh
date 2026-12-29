#!/bin/sh
set -eu
umask 077
cd "$(dirname "$0")"
root="$HOME/.local/opt/summit"
mkdir -p "$root" "$HOME/.local/bin" "$HOME/.local/share/applications"
cp launch knowledge.txt readings.json item_design.py education.py coaching.txt tasks.txt catalogue.py course_update.py recover.py storage.py updater.py summit.py VERSION *.js *.html *.svg *.css pack.py profile.json transfer.txt course.txt contrasts.txt workshops.txt sources.json "$root/"
if [ -d courses ]; then cp -R courses "$root/"; fi
cp -R packages ui "$root/"
mkdir -p "$root/quality"
cp quality/reviews.json "$root/quality/"
if [ -d dist ]; then cp -R dist "$root/"; fi
if [ -f summit-window ]; then cp summit-window "$root/"; chmod 700 "$root/summit-window"; fi
chmod 700 "$root/launch"
ln -sfn "$root/launch" "$HOME/.local/bin/summit"
cat > "$HOME/.local/share/applications/summit.desktop" <<ENTRY
[Desktop Entry]
Type=Application
Name=Summit
Comment=CISSP study sessions
Exec="$root/launch"
Icon=$root/summit.svg
Terminal=true
Categories=Education;
ENTRY
echo 'Summit installed in your KDE application menu.'
