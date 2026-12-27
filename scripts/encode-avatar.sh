#!/usr/bin/env bash
# Re-encodes the avatar clips for the web: video only, 960x540, H.264 High, faststart.
#
# Usage: scripts/encode-avatar.sh <source-dir> [out-dir]
#   source-dir  holds sleep.mp4 wake.mp4 idle.mp4 talk.mp4 present.mp4 (the originals)
#   out-dir     defaults to public/avatar in this repo (not relative to the current folder)
#
# Safe to re-run: it refuses a source and out-dir that are the same folder however they
# are written (./x and x/, a symlink), checks all five sources exist before encoding
# anything, writes each clip to a temp file and moves it into place only when ffmpeg
# succeeded, and treats any decode error as a failure (-xerror).
#
# The 1280x720 originals (with AAC audio, 15.4 MB total) are in git history at commit
# 0900401 (public/avatar/*.mp4). Restore them to a temp folder to repeat this, e.g.
#   mkdir /tmp/avatar-src && for c in sleep wake idle talk present; do
#     git show 0900401:public/avatar/$c.mp4 > /tmp/avatar-src/$c.mp4; done
#
# Choices (measured, see the hand-off): the clips stay 16:9 because .avatar is cropped
# with object-fit: cover and max-height: 100% can make the box wider than 4:5. 960x540 at
# CRF 24 gives SSIM 0.981 against the original in the visible 4:5 slice. 24 fps and the
# frame count are kept (-fps_mode cfr, -r 24); -an drops the audio (the clips are muted).
# Needs ffmpeg with libx264 (tested with 8.0.1).
set -euo pipefail

clips=(sleep wake idle talk present)
usage='usage: encode-avatar.sh <source-dir> [out-dir]'
src_arg=${1:?$usage}
out_arg=${2:-"$(dirname "$0")/../public/avatar"}

src=$(cd "$src_arg" 2>/dev/null && pwd -P) || { echo "encode-avatar: source folder not found: $src_arg" >&2; exit 1; }

missing=0
for clip in "${clips[@]}"; do
  if [ ! -r "$src/$clip.mp4" ]; then
    echo "encode-avatar: missing source clip: $src/$clip.mp4" >&2
    missing=1
  fi
done
[ "$missing" -eq 0 ] || exit 1

mkdir -p "$out_arg"
out=$(cd "$out_arg" && pwd -P)
if [ "$src" -ef "$out" ]; then
  echo "encode-avatar: source and output are the same folder ($src); encoding in place would destroy the originals" >&2
  exit 1
fi

# mktemp creates files 0600 and ffmpeg/mv keep that; give the clips the mode a normal new
# file gets from the current umask (0644 for 022) so a web server user can read them.
mode=$(printf '%o' $((0666 & ~$(umask))))

tmp=""
trap '[ -z "$tmp" ] || rm -f "$tmp"' EXIT

for clip in "${clips[@]}"; do
  tmp=$(mktemp "$out/.$clip.XXXXXX")
  ffmpeg -v error -xerror -y -i "$src/$clip.mp4" \
    -an \
    -vf scale=960:540:flags=lanczos \
    -c:v libx264 -profile:v high -pix_fmt yuv420p -preset slow -crf 24 \
    -r 24 -fps_mode cfr \
    -movflags +faststart \
    -f mp4 \
    "$tmp"
  chmod "$mode" "$tmp"
  mv -f "$tmp" "$out/$clip.mp4"
  tmp=""
done
