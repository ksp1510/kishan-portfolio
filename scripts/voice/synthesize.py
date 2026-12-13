"""Reads text on stdin and writes it as speech to a WAV file with Piper: synthesize.py VOICE.onnx OUT.wav"""
import sys
import wave

from piper import PiperVoice, SynthesisConfig

voice = PiperVoice.load(sys.argv[1])
# A touch slower than default, and a little less sing-song: a calm guide, not an announcer.
config = SynthesisConfig(length_scale=1.08, noise_scale=0.6, noise_w_scale=0.7)
with wave.open(sys.argv[2], "wb") as wav:
    voice.synthesize_wav(sys.stdin.read(), wav, syn_config=config)
