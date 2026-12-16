# Facts behind the script (Urdu narration, Roman captions)

Kept simple for a 56-second explainer. Each line is general knowledge about consumer quadcopters.

| Line | Claim | Basis |
|---|---|---|
| s2 | The frame is light and X-shaped so the props' downwash goes down unblocked. | Most consumer quadcopters use an X or H frame of carbon fibre or plastic. Less weight means less thrust needed, and open arms keep the air under the props clear. |
| s3 | Each corner has a brushless motor: magnets spin, the coils stay still. | An outrunner brushless DC motor has fixed stator windings, and its bell carries the permanent magnets that turn. |
| s4 | The ESC powers the coils one after another to set the speed. | An electronic speed controller switches the three phases in sequence (commutation), and the switching rate sets the RPM. |
| s5 | Two props spin clockwise and two anticlockwise, or the body would spin the other way. | Counter-rotating pairs cancel the reaction torque. Yaw is steered by deliberately unbalancing them. |
| s6 | To go forward the flight controller speeds up the rear motors and the drone tilts forward. | Differential thrust: more thrust at the back pitches the nose down, and the thrust vector then has a forward part. |
| s7 | The gyroscope measures tilt thousands of times a second, and the controller corrects at once. | MEMS gyros in flight controllers are commonly sampled at 1–8 kHz, and the PID loop runs at similar rates. ("Tilt" is shorthand: a gyro measures turn rate, and the IMU fuses it with an accelerometer to get the angle.) |
| s8 | GPS tells the drone where it is so the wind doesn't carry it off. | A GNSS receiver gives the position, and position-hold modes push back against drift. |
| s9 | Seven parts, one job. | A storytelling grouping, not an engineering parts list (battery, radio and others are left out). The picture says NOT TO SCALE. |
