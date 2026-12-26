cd ~/Downloads/fluxtest/media && mkdir -p quinoa-pie && cd quinoa-pie
curl -sfL -o recipe.mp3 "https://elevenlabsusercontent.com/database/workspace/450d2c04fed94cdfb340c5a9495778dd/content_generation/Jp7ssLRViLwoeR66I4Px/IMrihLe17jqnrV69HONP/content.mp3?Expires=1797861600&KeyName=assets-cdn-key-1&Signature=r7ql7ymQd2uegSvHSK5_4YDOdVs="
curl -sfL -o heads.mp3 "https://elevenlabsusercontent.com/database/workspace/450d2c04fed94cdfb340c5a9495778dd/content_generation/V238H56Hcj9PklK6DbK2/KdfuWV2tdelw6lg83pud/content.mp3?Expires=1797861600&KeyName=assets-cdn-key-1&Signature=hU5iErnyZ8MWXmtTNGmdfOXUmy4="
curl -sfL -o cue.mp3 "https://elevenlabsusercontent.com/database/workspace/450d2c04fed94cdfb340c5a9495778dd/content_generation/bk3EHWouDeNyH6s8X8FP/JoYuwERD7EzcUw5Rsbew/content.mp3?Expires=1797861600&KeyName=assets-cdn-key-1&Signature=qS8llD7-yiPdnw7jbMK2wM1ebOw="
ls -la
cd .. && git add -A && git commit -qm "Quinoa pie recordings, kept permanently" && GIT_TERMINAL_PROMPT=0 git -c credential.helper= -c 'credential.helper=!/opt/homebrew/bin/gh auth git-credential' push -q origin main && git rev-parse --short HEAD
