# Tally-MA Wireless Tally

Controls [Tally-MA](https://www.tally-ma.com) wireless tally lights. Companion can set the tally colour itself, or only change settings of a tally that is controlled by other tally software.

Connect the tally to your WiFi network first. It shows purple when it is ready.

## Configuration

- **Controlled by**
  - **Companion**: Companion sends the tally colour. Use triggers to follow your vision mixer.
  - **Other**: a tally server or other software sends the colour. Operator calls, HTTP colours and modes still work.
  - **Cloud**: Companion sends the tally colour through the cloud server of Tally-MA, for a tally on another network. Needs tally firmware 2.2.7 or later.
- **Tally number**: finds the tally on the network by its name, such as `tally01.local`.
- **Manual address**: the IP address or hostname of the tally. Leave this empty to find the tally by its number.
- **Refresh rate**: how often the colour is sent, in milliseconds. 100 by default.
- **LED mode**, **PGM mode** and **Brightness**: sent to the tally when the module connects.

### Cloud mode

1. Turn on cloud mode on the web page of the tally, for example http://tally01.local.
2. Choose **Cloud** in this module, and enter the MAC address of the tally.
3. The tally shows purple and red when it is waiting for cloud data.

The connection to the cloud server is not encrypted. Only the PGM, PRV, dark, streaming and recording colours and operator calls are available, and streaming and recording both show as red.

## Actions

- **Send Tally Color**: dark, PGM, PRV, streaming or recording. Streaming and recording need tally firmware 2.1.0 or later.
- **Send Custom Tally Color**
- **Send HTTP Custom Tally Color**: also works while other software controls the tally. Use **Hold Server Data** first, so that the colour is not replaced.
- **Change Tally Mode**: LED side, rainbow modes, brightness, hold or resume server data, and reset. The reset clears all settings of the tally.
- **Operator Call**: flashes the operator side of the tally

## Feedbacks

- **PGM State**, **PRV State**, **DARK State**, **Streaming State**, **Recording State** and **Custom Color State**: the colour that Companion last sent
- **Hold Data Enabled** and **Hold Data Disabled**
