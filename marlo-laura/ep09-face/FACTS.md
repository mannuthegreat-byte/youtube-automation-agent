# Ep. 9 facts (how 3D face unlock works; check before posting)

Applies to phones with a true 3D face scanner (a dot projector plus an infrared camera, as in the face-unlock systems on
many high-end phones). Many cheaper phones' face unlock uses only the normal selfie camera; that kind is 2D and much
easier to fool, which is why the video says the phone "measures a shape".

- **Dot projector:** shines thousands of invisible infrared dots (one major system says over 30,000) in a known
  pattern onto your face; an infrared flood light also lights the face, so it works in the dark.
- **Shape, not picture:** an infrared camera photographs the dot pattern. On a flat photo or screen the dots keep their
  regular spacing; on a real face they shift and bend with the depth of nose, cheeks and eye sockets. From those shifts
  the phone computes a depth (3D) map. A printed photo has no depth, so it fails.
- **Numbers, kept on the phone:** the 3D map and infrared image are turned into a mathematical representation and
  compared with the one stored when you enrolled. On mainstream phones this data is kept in a secure hardware area of
  the phone and is not uploaded.
- **Attention:** many systems can require your eyes to be open and looking at the screen (an "attention" setting),
  so the phone won't unlock while you sleep.
- **Masks:** a simple mask fails; security researchers have occasionally fooled early 3D systems with expensive,
  carefully made masks, so face unlock is strong but not perfect.
- Cartoon licence: infrared dots are drawn red so you can see them; real ones are invisible to the eye.
