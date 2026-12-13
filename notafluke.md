---
title: NotAFluke
layout: default
parent: Capstone Projects
nav_order: 2
try_url: /notafluke/try-it.html
description: NotAFluke, a network tester on a Raspberry Pi with a touch screen. How it works, from the switch lookup to the PDF report.
---

<div class="lon-head"><img src="{{ '/assets/images/notafluke/notafluke-logo.png' | relative_url }}" alt="Not A Fluke logo" data-no-lightbox="true" width="512" height="341" style="width: 240px;"></div>

# NotAFluke
{: .no_toc }

NotAFluke is a network tester on a Raspberry Pi with a touch screen. It does the same job as a Fluke tester at a much lower price: plug it into an Ethernet drop, and it shows what switch port you're on and how good the connection is. Chris, Matt, Zach and I built it as my other capstone and showed it at our Demo Day poster session.

<p class="actions">
  <a class="btn" href="https://github.com/chrisf2020/Not-A-Fluke">Code on GitHub</a>
  <a class="btn" href="{{ '/assets/media/notafluke/notafluke-sample-scan.pdf' | relative_url }}">Sample PDF report</a>
</p>

<nav class="toc" markdown="1" aria-label="On this page">
<p class="toc-h">On this page</p>
* TOC
{:toc}
</nav>

## Our poster

This is the poster we made for Demo Day. Click it to see it full size, or [open the PDF]({{ '/assets/media/posters/notafluke-poster.pdf' | relative_url }}).

<figure class="poster"><img src="{{ '/assets/media/posters/notafluke-poster.jpg' | relative_url }}" alt="NotAFluke Demo Day poster" width="2400" height="1800" loading="lazy"></figure>

## What it checks

- **Switch:** name, port, VLAN, voice VLAN and PoE, from CDP or LLDP
- **Network:** the Pi's IP, gateway, DHCP server and lease
- **DNS:** which DNS server the network hands out, and how fast it answers
- **Ping:** latency, jitter and packet loss
- **Speed:** download and upload with a live graph, plus a score for streaming, gaming and video calls
- **Wi-Fi:** nearby networks, a channel map with the best channel, and the same speed test over Wi-Fi
- **History:** every scan is saved, with a speed history per switch or Wi-Fi network
- **PDF report:** scan a QR code with your phone to get the results as a PDF

## Hardware

- A Raspberry Pi running Raspberry Pi OS (Debian 12 or 13 also works)
- A 7" HDMI touch screen, or a 3.5" SPI touch screen
- The Pi's Ethernet port as the test port, and its Wi-Fi for the Wi-Fi tab

It also runs on a VM, in a 480x320 window the size of the small screen. That let us build and test it without a Pi.

## Install and commands

```bash
git clone https://github.com/chrisf2020/Not-A-Fluke.git
cd Not-A-Fluke
./notafluke install
```

`install` gets the packages from apt (python3-tk, python3-scapy, speedtest-cli, lldpd, iw, tcpdump, network-manager, Pillow and qrcode), adds the `notafluke` command, and makes it start on boot.

| Command | What it does |
|---|---|
| `notafluke` | starts the app (the touch screen on the Pi, a window on a VM) |
| `notafluke stop` | closes it and gives the screen back to the terminal |
| `notafluke calibrate` | calibrates the touch screen |
| `notafluke log` | shows the app's output and errors |
| `notafluke test` | runs the tests (no sudo, cable or screen needed) |
| `notafluke update` | pulls the latest code and restarts |
| `notafluke autostart on` / `off` | starts the app on boot, or doesn't |

## How a cable scan works

The app checks the test port's carrier (`/sys/class/net/eth0/carrier`). When a cable goes in, a scan starts on its own and runs through four steps.

### 1. Switch

lldpd runs in the background the whole time, and the app asks it once a second (`lldpctl -f keyvalue`). Cisco switches only send CDP about every 60 seconds, so asking lldpd is much faster than waiting to sniff a packet. Switches name the port in different fields, so the app tries each one.

lldpd doesn't pass on CDP's power info, so a Scapy sniffer catches CDP packets for the PoE. The Pi can't measure PoE itself, so this is just what the switch reports.

A managed switch also sends STP every 2 seconds. If no STP, CDP or LLDP shows up in 6 seconds, it's a router or an unmanaged switch, so the app says "No managed switch" instead of waiting the full 35 seconds.

### 2. DHCP and DNS

The app reads what DHCP gave the port: the IP, gateway, DHCP server and lease. It gets the DNS servers from nmcli and does one real lookup of google.com, forced out the test port (a normal lookup could go out the Wi-Fi instead). Then it sniffs for 3 seconds and counts other DNS questions on the port, skipping the Pi's own background lookups.

### 3. Ping

20 pings to 1.1.1.1, 0.2 seconds apart (about 4 seconds), for latency, jitter and packet loss.

### 4. Speed test

speedtest-cli picks the closest server and measures download and upload. A sampler records the speed while it runs to draw the live curve. The graph scales to the typical speed, not the max, since the start of an upload shows a big fake spike that would flatten everything else.

### The quality score

Our own rule of thumb, not an official formula. For each use, the worst reading decides the score.

| Use | Readings | Great / Good / Average |
|---|---|---|
| Video streaming | download | 25 / 10 / 3 Mbps |
| Online gaming | latency, jitter, loss | 40 / 80 / 150 ms, 15 / 30 / 60 ms, 0.5 / 1 / 2 % |
| Video chatting | download, upload, latency, jitter, loss | 5 / 3 / 1.5 Mbps, 3 / 1.5 / 0.8 Mbps, 100 / 150 / 250 ms, 30 / 50 / 100 ms, 0.5 / 1 / 3 % |

Anything worse than Average is Poor.

## The Wi-Fi tab

The Wi-Fi tab parses `iw dev wlan0 scan` into a list of networks with their signal, band, channel, channel width and security (WPA3 shows up as SAE). If the radio is busy, it retries and then uses its cached results.

- **Distance:** a rough estimate from the signal strength and frequency, using a free-space path loss formula. It's labeled with a "~" because walls throw it off.
- **Channel map:** each network is drawn as an arch over its channels. A 40 or 80 MHz network is centered on the middle of its whole channel, not its primary 20 MHz channel.
- **Best channel:** out of 1, 6 and 11 on 2.4 GHz, or the non-radar 5 GHz channels, it picks the least crowded one. Each nearby network counts more the louder it is and the closer its channel.
- **Speed test:** the same test and quality score as the cable, over Wi-Fi.

## History

Each scan is saved as one line in `/var/log/fluke-gui/scans.jsonl`, newest 30 kept (5 pages of 6), so the SD card doesn't fill up. It's written to a temp file first, so a power cut can't leave half a file. The Pi has no battery clock, so each scan also records whether the time was synced.

## The PDF report

The PDF button builds a report of the scan and serves it from a small web server on the Pi. A QR code on the screen links to it, so you scan it with a phone on the same network.

- The file name ends with random characters, so nobody on the network can guess the link to someone else's report.
- It listens on port 80, so the link has no port number in it.
- iPhones only try HTTPS for a link like that, so it also answers on 443 with a self-signed certificate. The phone warns once, then opens it.

[Here's a sample report]({{ '/assets/media/notafluke/notafluke-sample-scan.pdf' | relative_url }}).

## Screen and touch

The app is Python with Tkinter, drawn for the 3.5" screen's 480x320 and scaled up on the 7" one. On the Pi it runs its own X server, so it works even when started over SSH.

- **Start screen:** before the app opens, the logo and "Tap the screen to start" are drawn straight onto the console. A small script waits for one tap, then starts the app.
- **Orientation:** the 7" screen can lie flat or stand up, and the touch input turns with the picture. The choice is saved so it stays after a reboot.
- **Calibration:** `notafluke calibrate` shows a cross in each corner. You tap each one, and it works out how far off the touch is.
- **Light and dark mode,** saved the same way.

## Code layout

| File | Job |
|---|---|
| `notafluke` | the launcher: install, start, stop, boot service, calibrate |
| `fluke/app.py` | the main window, the cable screens and the scan loop |
| `fluke/switch.py` | lldpd queries and the CDP / STP sniffers |
| `fluke/dns.py` | the DNS test |
| `fluke/speed.py` | DHCP info, ping, the speed test and the quality score |
| `fluke/wifi.py` | the Wi-Fi scanner and its screens |
| `fluke/graph.py` | speed graphs and the channel map |
| `fluke/history.py` | saved scans and the History screens |
| `fluke/share.py` | the PDF report and its web server |
| `fluke/splash.py`, `tap.py`, `rotate.py` | the start screen, tap to start, and screen orientation |
| `tests/test_fluke.py` | 33 tests for the parts that don't need a screen, a cable or root |

## How we made it

Chris, Matt, Zach and I built it together using Claude Code. We tested and checked everything by hand on the Pi to make sure it worked and there wasn't any slop code causing vulnerabilities.
