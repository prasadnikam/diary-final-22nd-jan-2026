#!/bin/bash

# Define the destination filename with a timestamp
TIMESTAMP=$(date +"%Y%m%d_%H%M%S")
DEST_FILE="debug_audio_${TIMESTAMP}.m4a"

echo "Attempting to pull audio file from device..."

# 1. Try to run adb root first (Standard Emulator behavior)
echo "Restarting adb as root..."
adb root >/dev/null 2>&1
sleep 2

# 2. Define standard cache paths for Expo Go
PATHS=(
    "/data/data/host.exp.exponent/cache/debug_audio.m4a"
    "/data/user/0/host.exp.exponent/cache/debug_audio.m4a"
    "/sdcard/Android/data/host.exp.exponent/cache/debug_audio.m4a"
)

PULLED=false

for REMOTE_PATH in "${PATHS[@]}"; do
    echo "Trying to pull from: $REMOTE_PATH"
    adb pull "$REMOTE_PATH" "$DEST_FILE" 2>/dev/null
    
    if [ -f "$DEST_FILE" ]; then
        # Check if the file is valid (larger than small error message)
        FILE_SIZE=$(wc -c < "$DEST_FILE" | xargs)
        if [ "$FILE_SIZE" -gt 100 ]; then
            echo "✅ Success! Audio saved to: $DEST_FILE"
            PULLED=true
            break
        else
            echo "⚠️  Pulled file is too small ($FILE_SIZE bytes). Likely an error message. Deleting..."
            rm "$DEST_FILE"
        fi
    fi
done

if [ "$PULLED" = false ]; then
    echo "❌ Failed to pull audio file."
    echo "POSSIBLE CAUSES:"
    echo "1. You haven't recorded any audio yet (the file doesn't exist)."
    echo "2. 'adb root' failed (if you are on a physical device, this script won't work for internal/data storage)."
    echo ""
    echo "Try recording again in the app and stopping it properly."
fi
