#!/usr/bin/env bash
# Emülatörde deneme (Görev 108): kur, ağı kapat, başlat, "LAB EKRAN" satırlarında görüntü al, özeti bekle.  tools/lab-calis.sh <apk> <çıktı klasörü>
set -u; APK=$1; C=$2; P=com.fundaymorninggames.hoook; mkdir -p "$C"
# uygulama mı kapandı, emülatörün kendisi mi? ikisi karışmasın
kim() {
  if [ "$(adb get-state 2>/dev/null)" = device ]; then echo "UYGULAMA KAPANDI" >> "$C/ozet.txt"; grep -E "am_kill|am_crash|has died|Fatal signal|lowmemorykiller|Force finishing|RenderProcessGone" "$C/ham.log" | tail -20 > "$C/neden.txt"
  else echo "EMULATOR KAPANDI (uygulama hatası değil)" >> "$C/ozet.txt"; { pgrep -a qemu | cut -c1-80 || echo "qemu süreci yok"; free -m; sudo dmesg | grep -iE "oom|killed process|segfault|traps" | tail -10; } > "$C/neden.txt" 2>&1; fi
}
adb wait-for-device; adb shell svc wifi disable; adb shell svc data disable
adb install -r "$APK" || { echo "KURULAMADI" > "$C/ozet.txt"; exit 1; }
adb shell dumpsys package com.google.android.webview | grep -m1 versionName > "$C/webview.txt"; adb shell dumpsys package com.android.webview | grep -m1 versionName >> "$C/webview.txt"
adb logcat -c; adb logcat -v brief > "$C/ham.log" & L=$!
adb shell am start -W -n $P/.MainActivity; SON=$((SECONDS + 420)); n=0
while [ $SECONDS -lt $SON ]; do
  t=$(grep -c "LAB EKRAN" "$C/ham.log"); while [ "$n" -lt "$t" ]; do n=$((n + 1)); ad=$(grep "LAB EKRAN" "$C/ham.log" | sed -n "${n}p" | sed -E 's/.*LAB EKRAN ([a-z]+).*/\1/'); adb exec-out screencap -p > "$C/$(printf %02d $n)-$ad.png"; done
  grep -q "LAB BITTI" "$C/ham.log" && break; adb shell pidof $P > /dev/null || { sleep 3; adb shell pidof $P > /dev/null || { kim; break; }; }; sleep 1
done
adb exec-out screencap -p > "$C/99-son.png"; kill $L
grep -oE "LAB (BASLA|OZET|HATA|FARK|EKRAN|BITTI).*" "$C/ham.log" >> "$C/ozet.txt"; grep -E "FATAL EXCEPTION|ANR in $P" -A 12 "$C/ham.log" | head -60 > "$C/cokme.txt"; rm "$C/ham.log"
cat "$C/ozet.txt"; grep -q "LAB BITTI" "$C/ozet.txt" && [ ! -s "$C/cokme.txt" ]
