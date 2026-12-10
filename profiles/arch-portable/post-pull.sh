#!/usr/bin/env bash
# arch-portable only: machine-local kernel command line for the Arch entries.
#
# The fleet-wide /etc/default/grub is tracked in dots.conf ETC_FILES, so any
# edit there propagates to every other machine on the next `dots push`. This
# machine's boot-time tweaks (no quiet, no hibernation resume, nvidia_drm
# modeset) must therefore never be written back to that file.
#
# Instead the hook regenerates /boot/grub/grub.cfg from a *temporary* copy of
# /etc/default/grub carrying MACHINE_CMDLINE, then restores the original file
# byte-for-byte (trap on exit). Net effect:
#   /boot/grub/grub.cfg        -> machine-local cmdline, persists across reboots
#   /etc/default/grub          -> untouched, identical to the repo, no push diff
# Runs as post-pull.sh, i.e. after `dots pull --system` has run grub-mkconfig,
# so it is always the last word. Re-running when already in sync is a no-op.
set -Eeuo pipefail

# ---------------------------------------------------------------------------
# This machine's boot line (everything after "root=... rw").
#
# Same as the fleet line in /etc/default/grub except that hibernation resume is
# disabled here: resume=UUID=... and resume_offset=... are dropped, so no swap
# image is ever resumed on this box. quiet and nvidia_drm.modeset=1 are kept.
# Edit below and re-run to change anything.
# ---------------------------------------------------------------------------
MACHINE_CMDLINE="loglevel=3 quiet nvidia_drm.modeset=1"

GRUB_DEFAULT=/etc/default/grub
GRUB_CFG=/boot/grub/grub.cfg
STATE_DIR=${XDG_STATE_HOME:-$HOME/.local/state}/dots-arch-portable

[[ -f $GRUB_DEFAULT ]] || { echo "grub: no $GRUB_DEFAULT; nothing to do" >&2; exit 0; }

# Normalised params of every "linux /vmlinuz..." line: drop BOOT_IMAGE/root/rw.
cfg_cmdlines() {
  grep -E '^[[:space:]]*linux[[:space:]]+/vmlinuz' "$GRUB_CFG" 2>/dev/null \
    | sed -E 's/^.*[[:space:]]rw[[:space:]]+//' \
    | sed -E 's/[[:space:]]+/ /g; s/^ | $//g' \
    | sort -u
}

if [[ -f $GRUB_CFG ]]; then
  want=$(sed -E 's/[[:space:]]+/ /g; s/^ | $//g' <<<"$MACHINE_CMDLINE")
  have_all=1
  [[ -n $(cfg_cmdlines) ]] || have_all=0
  while IFS= read -r line; do
    [[ $line == "$want" ]] || have_all=0
  done < <(cfg_cmdlines)
  if (( have_all )); then
    echo "grub: machine cmdline already applied"
    exit 0
  fi
fi

# grub-mkconfig needs root; reuse the credential cache when possible.
if ! sudo -n true 2>/dev/null; then
  if [[ -t 0 ]]; then
    sudo -v || { echo "grub: sudo failed" >&2; exit 0; }
  else
    echo "grub: sudo needs a password — run '$0' manually" >&2
    exit 0
  fi
fi

mkdir -p "$STATE_DIR"
stamp=$(date +%Y%m%d-%H%M%S)
stage=$STATE_DIR/tmp-$stamp
had_cfg=0
tmp=$(mktemp)
trap 'cp -a "$stage/default.grub" "$GRUB_DEFAULT" 2>/dev/null || true
      (( had_cfg )) && sudo cp -a "$stage/grub.cfg" "$GRUB_CFG" 2>/dev/null || true
      rm -f "$tmp"; rm -rf "$stage"' EXIT

# Keep both originals so an interrupted run can be undone by hand.
mkdir -p "$stage"
cp -a "$GRUB_DEFAULT" "$stage/default.grub"
if [[ -f $GRUB_CFG ]]; then
  sudo cp -a "$GRUB_CFG" "$stage/grub.cfg"
  had_cfg=1
fi

# Rewrite only GRUB_CMDLINE_LINUX_DEFAULT; GRUB_CMDLINE_LINUX stays as is.
sed -E "s|^GRUB_CMDLINE_LINUX_DEFAULT=.*|GRUB_CMDLINE_LINUX_DEFAULT=\"$MACHINE_CMDLINE\"|" \
  "$GRUB_DEFAULT" >"$tmp"
grep -qF "GRUB_CMDLINE_LINUX_DEFAULT=\"$MACHINE_CMDLINE\"" "$tmp" \
  || { echo "grub: could not rewrite GRUB_CMDLINE_LINUX_DEFAULT" >&2; exit 1; }

# grub-mkconfig only ever reads /etc/default/grub, so the replaced copy has to
# live there for the duration of the run. The trap puts the original back.
cp "$tmp" "$GRUB_DEFAULT"
sudo grub-mkconfig -o "$GRUB_CFG"

cp -a "$stage/default.grub" "$GRUB_DEFAULT"
trap - EXIT
rm -f "$tmp"

if ! cmp -s "$GRUB_DEFAULT" "$stage/default.grub"; then
  echo "grub: $GRUB_DEFAULT not restored — restoring now" >&2
  cp -a "$stage/default.grub" "$GRUB_DEFAULT"
fi
bad=0
while IFS= read -r line; do
  [[ $line == "$want" ]] || { echo "grub: unexpected cmdline in $GRUB_CFG: $line" >&2; bad=1; }
done < <(cfg_cmdlines)
rm -rf "$stage"
(( bad )) && exit 1
echo "grub: $GRUB_CFG regenerated with '$MACHINE_CMDLINE'; $GRUB_DEFAULT untouched"
