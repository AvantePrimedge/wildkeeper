"""Record Amelia's voice with Google Text-to-Speech (Chirp 3: HD, Aoede, Australian English).

  GOOGLE_TTS_KEY=... python3 tools/make_voice.py      (needs ffmpeg and a Google Cloud key for Text-to-Speech)

Never put the key in this repo or in the app. In Claude's cloud environment the key is added to each request
by the network settings, so GOOGLE_TTS_KEY can stay empty there.

Speaks the lines Amelia says in every pack listed in packs/index.json: each day's hello, each case's intro and
lesson, and the logbook stories. One mp3 per line, named voice/<hash>.mp3, where the hash is the same FNV-1a hash
that js/voice.js uses. Lines that already have a clip are skipped. "--count" shows the characters it would send.
"""
import base64, json, os, subprocess, sys, time, urllib.error, urllib.request
from concurrent.futures import ThreadPoolExecutor
VOICE, SPEED = "en-AU-Chirp3-HD-Aoede", 1.0
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))

def h36(t):
    h = 0x811c9dc5
    for c in t: h = ((h ^ ord(c)) * 0x01000193) & 0xffffffff
    s, d = "", "0123456789abcdefghijklmnopqrstuvwxyz"
    while True:
        h, r = divmod(h, 36); s = d[r] + s
        if not h: return s

def lines():
    out = []
    for name in json.load(open(f"{ROOT}/packs/index.json")):
        p = json.load(open(f"{ROOT}/packs/{name}.json", encoding="utf-8"))
        out += [d["hello"] for d in p["days"]]
        for c in p["cases"]: out += [c["intro"], c["learn"]]
        for ch in p.get("logbook", []): out += ch["text"]
    return list(dict.fromkeys(out))

def speak(text):
    body = {"input": {"text": text}, "voice": {"languageCode": "en-AU", "name": VOICE}, "audioConfig": {"audioEncoding": "LINEAR16", "sampleRateHertz": 24000, "speakingRate": SPEED}}
    for go in range(5):
        r = urllib.request.Request("https://texttospeech.googleapis.com/v1/text:synthesize", json.dumps(body).encode(),
                                   {"Content-Type": "application/json", "X-Goog-Api-Key": os.environ.get("GOOGLE_TTS_KEY") or "set-by-network"})
        try: return base64.b64decode(json.load(urllib.request.urlopen(r, timeout=60))["audioContent"])
        except urllib.error.HTTPError as e:
            if e.code not in (429, 500, 503) or go == 4: raise SystemExit(f"{e.code} {e.read()[:300]}")
        except OSError:
            if go == 4: raise
        time.sleep(3 * 2 ** go)

def make(t):
    f = f"{ROOT}/voice/{h36(t)}.mp3"; tmp = f + ".part.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "-", "-af", "loudnorm=I=-17:TP=-2", "-ar", "24000", "-ac", "1", "-b:a", "48k", tmp], input=speak(t), check=True)
    os.replace(tmp, f)

def main():
    os.makedirs(f"{ROOT}/voice", exist_ok=True); L = lines()
    todo = [t for t in L if not os.path.exists(f"{ROOT}/voice/{h36(t)}.mp3")]
    print(len(L), "lines,", len(todo), "new,", sum(map(len, todo)), "characters")
    if "--count" in sys.argv: return
    with ThreadPoolExecutor(6) as ex: list(ex.map(make, todo))
    keep = {h36(t) for t in L}
    for f in os.listdir(f"{ROOT}/voice"):
        if f.endswith(".mp3") and f[:-4] not in keep: os.remove(f"{ROOT}/voice/{f}")
    json.dump(sorted(keep), open(f"{ROOT}/voice/manifest.json", "w"))
    print("done")

if __name__ == "__main__": main()
