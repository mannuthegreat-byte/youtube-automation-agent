# Facts behind the script

The drone is fictional (a 250 mm quadcopter drawn for this film). Its numbers are typical of small quadcopters, not one model's spec.

| Line / screen | Claim | Basis |
|---|---|---|
| s1 | A hovering drone looks still while its parts move fast. | Hover means thrust equals weight; the props are turning thousands of times a minute to make it. |
| Fig. lines | Motion shown 40× slower (2,000× in the motor close-up). | Props at 6,000 rpm are 100 turns a second; shown at real speed they would alias (wagon-wheel effect). |
| s3, label | One battery feeds everything; "14.8 V". | A 4-cell lithium-polymer pack (4 × 3.7 V nominal = 14.8 V) is common on this size of drone. |
| s4 | Current runs out each arm to a speed controller (ESC). | Each motor has an ESC; on many frames they sit on the arms. |
| s5, Fig. 3 | The ESC switches the motor's coils in turn, the magnets follow; brushless; "6,000 rpm at hover". | An outrunner brushless motor has fixed stator coils and a rotating bell carrying magnets; the ESC energises the three phases in sequence. The film's motor is 12 slots / 14 poles, so it does 7 electrical turns per mechanical turn, and the lit phase on screen follows that ratio. Hover speeds of several thousand rpm are typical for 5-inch props. |
| s6, Fig. 4 | Two props clockwise, two counter-clockwise, so the twisting cancels; if all four turned one way the body would turn the other way. | Reaction torque of each prop acts on the body; counter-rotating pairs cancel it. The yaw on screen is illustrative in size. |
| s7, label | A gyroscope feels every tilt, thousands of times a second; "8,000 readings a second". | MEMS gyros on flight controllers are commonly sampled at 1–8 kHz; this drone is drawn at 8 kHz. Strictly a gyro measures rate of turn; the controller turns that into tilt. |
| s8, Fig. 5 | A gust lifts one side; the controller speeds up the motor on the low side; the drone levels. Readout: 9° peak tilt, corrected in about 0.15 s real time; low-side motor 6,000 → 7,400 rpm. | Differential thrust: more thrust on the low side rolls the drone back level. The numbers are an illustrative correction of plausible size and speed for a small quadcopter. |
