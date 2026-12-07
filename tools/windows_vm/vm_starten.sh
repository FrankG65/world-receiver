#!/usr/bin/env bash
# Windows-10-Test-VM (QEMU/KVM) ohne Fenster starten. Bildschirmbilder per QMP (tools/windows_vm/qmp.sock), Port 18080 -> VM.
# Aufruf: cd ~/Weltempfaenger && tools/windows_vm/vm_starten.sh [--installieren]
cd "$(dirname "$0")" || exit 1
BOOT="order=c"; [ "$1" = "--installieren" ] && BOOT="once=d,order=c"
ISO=$(ls Win10_*.iso | head -1)
exec qemu-system-x86_64 -name weltempfaenger-test -enable-kvm -machine pc -cpu host -smp 4 -m 6144 \
  -drive file=win10.qcow2,if=ide,index=0,media=disk \
  -drive file="$ISO",if=ide,index=2,media=cdrom,readonly=on \
  -drive file="${TESTISO:-test.iso}",if=ide,index=3,media=cdrom,readonly=on \
  -netdev user,id=n0,hostfwd=tcp:127.0.0.1:18080-:18080 -device e1000,netdev=n0 \
  -vga std -display none -qmp unix:qmp.sock,server=on,wait=off -boot "$BOOT" -rtc base=localtime \
  -device usb-ehci -device usb-tablet
