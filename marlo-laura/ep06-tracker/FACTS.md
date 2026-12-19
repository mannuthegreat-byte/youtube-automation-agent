# Ep. 6 facts (Bluetooth item trackers found through a crowd of phones; check before posting)

- **No GPS, SIM or internet in the tag:** common item trackers (the coin-sized tags sold by phone makers and others)
  have a small battery and a Bluetooth Low Energy radio. They cannot work out or send their own location.
- **The "I'm here" whisper:** the tag broadcasts a short Bluetooth signal every few seconds. Its range is short (roughly
  tens of metres, less through walls and bags).
- **Crowd finding:** any compatible phone that passes within range picks up the signal, adds its own location and sends
  that report over its own internet connection to the network's servers. This happens in the background; the owner of
  the passing phone is not told and sees nothing.
- **Privacy:** the reports are end-to-end encrypted. The tag's broadcast is derived from a public key; only the owner's
  devices hold the private key that can open the location. The network operator and the passing phones cannot read it.
- **Changing code:** the identifier the tag broadcasts rotates regularly, so a fixed code cannot be followed around by
  someone listening.
- **Anti-stalking alerts:** major phone platforms warn you if an unknown tag that is away from its owner seems to be
  travelling with you, and let you make it play a sound.
- **The last few metres:** some tags and phones support precise finding (ultra-wideband), which shows a direction and a
  distance on screen; others only show "nearby" and a sound.
- Cartoon licence: the signal is drawn as a blue dome and the reports as beams to a cloud; the real signals are
  invisible. Timing and range are compressed for the story.
