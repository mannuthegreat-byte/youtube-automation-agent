# Ep. 11 facts (how tap-to-pay cards work; check before posting)

- **No battery:** contactless bank cards are passive. Inside is an antenna (a coil of fine wire running around the
  card, usually near the edge) connected to a small chip.
- **Power from the reader:** the payment terminal makes an alternating magnetic field (13.56 MHz, the NFC band). When
  the card comes into that field, it induces a small current in the card's coil (electromagnetic induction), which is
  enough to power the chip for the moment of the transaction.
- **Talking back:** the chip communicates by changing how it loads the field (load modulation), which the reader
  detects. No radio transmitter or battery is needed.
- **One-time codes:** for each payment the chip generates a cryptogram (a one-time code) using secret keys stored in the
  chip. A copied cryptogram cannot be reused for a new payment; the next payment needs a new one. (The video simplifies
  this as "a one-time secret code".)
- **Short range:** the field weakens very fast with distance, so contactless payments work only within a few
  centimetres (about 4 cm or less in practice), not from across the room.
- Cartoon licence: the field is drawn as blue rings and the current as moving dots; the card shown is generic.
