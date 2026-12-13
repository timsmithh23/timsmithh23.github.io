---
title: LoNSeMonSy
parent: Capstone Projects
layout: default
nav_order: 1
has_children: true
try_url: /capstone-project/try-it.html
description: LoNSeMonSy, a local network security monitoring system. How it works, from the install to the alarms.
---

<div class="lon-head">
  <img class="shield" src="{{ '/assets/images/capstone/lonsemonsy-shield.png' | relative_url }}" alt="" data-no-lightbox="true" width="214" height="181">
  <img class="mark logo-light" src="{{ '/assets/images/capstone/lonsemonsy-wordmark.png' | relative_url }}" alt="LoNSeMonSy: Local Network Security Monitoring System" data-no-lightbox="true" width="395" height="95">
  <img class="mark logo-dark" src="{{ '/assets/images/capstone/lonsemonsy-wordmark-dark.png' | relative_url }}" alt="" data-no-lightbox="true" width="395" height="95">
</div>

# Capstone Project: LoNSeMonSy
{: .no_toc }

LoNSeMonSy (Local Network Security Monitoring System) turns one Ubuntu server into a security monitor for a small network, like an office with no IT person. Avery, Logan and I built it for Software Engineering (CPSC 354 and 355) and showed it at Demo Day on December 2, 2026.

<p class="actions">
  <a class="btn" href="{{ site.lonsemonsy_repo }}">Code on GitHub</a>
</p>

<nav class="toc" markdown="1" aria-label="On this page">
<p class="toc-h">On this page</p>
* TOC
{:toc}
</nav>

## Our poster

This is the poster we made for Demo Day. Click it to see it full size, or [open the PDF]({{ '/assets/media/posters/lonsemonsy-poster.pdf' | relative_url }}).

<figure class="poster"><img src="{{ '/assets/media/posters/lonsemonsy-poster.jpg' | relative_url }}" alt="LoNSeMonSy Demo Day poster" width="2400" height="1800" loading="lazy"></figure>

## What it does

- **Attack detection** on every computer with a Wazuh agent: suspicious logins, changed system files and vulnerable software
- **Auto-block:** an address that keeps failing SSH logins is blocked for 10 minutes
- **Port scan alarm:** Suricata spots scans of the server
- **New device alarm:** NetAlertX spots devices it hasn't seen before
- **Firewall on by default:** only the ports LoNSeMonSy needs, and only from your network
- **AI explanations:** a short plain-English note for each serious alarm, made by a model running on your own network
- **One dashboard:** Grafana, with email alarms
- **Nightly encrypted backups,** on the server and optionally in the cloud
- **Remote access** over HTTPS with Tailscale

It finds problems and tells you within minutes. It doesn't replace your router's firewall, antivirus or updates.

## How the parts fit together

Wazuh is the detection engine. Agents on each computer send their security logs to the Wazuh server, which matches them against rules and stores the alerts in the Wazuh indexer. Suricata and NetAlertX write their findings to logs that Wazuh also reads, so every kind of alarm ends up in the same place. Grafana reads the alerts from the indexer and turns them into dashboards and alarm emails.

| Part | Job |
|---|---|
| Wazuh 4.14 (server, indexer, agents) | collects logs, raises alerts, blocks attackers |
| Suricata 7 | spots port scans |
| NetAlertX | lists every device on the network and flags new ones |
| Grafana 13 | the dashboards, plus alarm emails over SMTP |
| InfluxDB 2.7 and Telegraf | the server's health numbers over time |
| n8n and Ollama (Gemma 3) | the AI alarm explainer |
| Restic | encrypted backups |
| Tailscale | remote access |
| ufw | Ubuntu's firewall |
| Docker Compose | runs Grafana, InfluxDB, NetAlertX, Telegraf, n8n and Ollama |

Every version is pinned in `setup/PINNED_VERSIONS`, so two customers installed a month apart get the same stack.

![A customer's network with LoNSeMonSy]({{ '/assets/images/capstone/customer-topology.jpg' | relative_url }})

## Install

### Requirements

| | Minimum | Recommended |
|---|---|---|
| CPU | 4 cores | 4 or more |
| Memory | 8 GB | 16 GB |
| Disk | 50 GB SSD | 100 GB SSD |
| System | Ubuntu Server 22.04 or 24.04 | |
| Network | wired, on the same network as the computers it watches | its IP reserved on the router |

That's enough for about 25 computers.

### One command

```bash
git clone https://github.com/LoNSeMonSy/Main.git lonsemonsy && cd lonsemonsy && sudo ./setup/setup.sh
```

### What setup does

`setup.sh` runs 10 short scripts in order. The questions come first, so the rest runs on its own.

| Step | What it does |
|---|---|
| 1. Basics | makes the settings file (`appliance/.env`), installs curl and ufw, adds a 4 GB swap file under 8 GB of memory, finds the network |
| 2. Questions | asks the setup questions below |
| 3. Docker | installs Docker with Docker's own installer |
| 4. Settings | random passwords and keys, the time zone, and the network to scan |
| 5. Wazuh | installs the Wazuh server with Wazuh's own installer |
| 6. Firewall | blocks everything coming in except SSH and the ports below |
| 7. Start | starts the containers and connects Grafana to Wazuh |
| 8. Protect | turns on auto-block, Docker monitoring and Suricata |
| 9. Backups | nightly backups at 1 AM, plus the first one now |
| 10. Finish | daily update check, weekly report, the `lsmsy` command, then prints the addresses and passwords and sends a test alarm |

### The setup questions

Setup asks everything up front so you don't have to sit there while it installs. Pressing Enter takes the default answer, and typing `?` at any question shows help for it. A question gets skipped if it doesn't apply or was already answered on an earlier install.

1. **Server address:** if the router hands the server its IP, setup asks if it should keep that IP fixed. The dashboard links break if the address changes.
2. **Time zone:** only asked if the server is still set to UTC. You can type a name like America/New_York or just "eastern".
3. **Business name:** shows up on the dashboards and in the alarm emails, like "Acme Dental".
4. **Alarm emails:** the Gmail account the alarms get sent from, its 16-letter Google app password (setup checks it with Gmail right away), and the address the alarms go to. More on the app password in the [MFA section](#mfa-and-the-google-app-password).
5. **Backups:** what time the nightly backup runs (1 AM by default), and whether to also send a copy to the cloud.
6. **Remote access:** turns on Tailscale so you can open the dashboards from anywhere. You sign in right after the last question.
7. **AI explanations:** turns on the AI. It runs on the server by default, or you can type the IP of another computer running Ollama.

At the end it shows all your answers and asks if they're right before it saves anything.

### Protect a computer

Each computer you want watched gets a Wazuh agent (Windows, Linux or macOS), pointed at the LoNSeMonSy server. The agent sends its security logs to the server.

## Detection

### Wazuh rules and severity

Wazuh gives every event a level from 0 to 15. We collapsed that into five plain bands that the dashboards and emails all use:

| Band | Wazuh level | Meaning |
|---|---|---|
| Info | 0-3 | normal activity |
| Low | 4-7 | routine housekeeping |
| Medium | 8-10 | a real security event, look at it today |
| High | 11-12 | likely attack, act now |
| Critical | 13-15 | act immediately |

The Medium line is at level 8 on purpose. Over 15 days of our server's real alerts (3,171 of them), level 7 and up was about 121 alerts a day, almost all housekeeping. Level 8 and up was about one every two days, and every one was real: a new user, a new group, an SSH brute force.

On top of Wazuh's stock rules, `wazuh/lonsemonsy_rules.xml` adds our own. It ignores Docker's routine health checks, sets vulnerability alerts by their CVE severity, catches wrong passwords on the Wazuh and NetAlertX logins, and adds the `lsmsy test` alarm. Alerts are kept for 90 days.

### Auto-block

When a computer sees 8 failed SSH logins in 2 minutes, Wazuh runs its `firewall-drop` script on that computer and drops the attacker's address for 10 minutes. Five wrong passwords on the Wazuh or NetAlertX login in 5 minutes does the same. One mistyped password never gets close, and the router and the server itself are never blocked.

### Port scans

Suricata runs Emerging Threats' scan rules. Its home network is worked out from the server's own network card every time it starts, so the same code works on any customer's network without edits. Each scan signature lands in Wazuh at level 3, so severity alone would never catch it. Instead, Grafana counts scan hits in a 10-minute window and alarms at 5. A single `nmap -sS --top-ports 200` against the server makes about 5 hits, so 5 means "one real scan."

### New devices

NetAlertX scans the network and keeps a list of every device it has seen. A device it's never seen before sets off a Medium alarm, several at once is High, and a new device that can reach the dashboards through Tailscale gets its own alarm.

## Alarms and email

Grafana checks 12 alarm rules: Medium, High and Critical security alerts, port scans, new devices, backups that failed or are out of date, an update waiting, and the disk or memory filling up.

- Alarms are grouped for 30 seconds, so a burst becomes one email.
- High and Critical get their own urgent email. Critical repeats every hour, everything else every 4 hours while it's still going on.
- An alarm stays on for 30 minutes after it clears, so one that flickers on and off sends one email instead of ten.
- Every Monday at 8 AM, a weekly summary goes out (`lsmsy report` shows it any time).

## AI explanations

This part is optional (`lsmsy ai on`). Grafana sends each Medium-or-worse alarm to an n8n workflow, which:

1. skips alarms it already explained
2. pulls the latest matching events from Wazuh, including the block if there was one
3. asks the local model for a short note: what happened, how serious it is, and what to do
4. emails the note and saves it for the Alarms page

The model is Gemma 3 running in Ollama, either on the server (the 1B model under 12 GB of memory, 4B above) or on another computer on the network. Alarm data never leaves your network. The AI only explains; it never blocks or changes anything, and if it's down the normal alarm email still goes out.

![An AI alarm email]({{ '/assets/media/lonsemonsy/ai-email.jpg' | relative_url }})

## The Grafana pages

| Page | What's on it |
|---|---|
| Alarms | what's going off now, and the AI explanations |
| Security Overview | alert counts, brute-force alerts and alerts over time |
| Devices | every device on the network, and new ones |
| System Health | the server's CPU, memory, disk and network |
| Vulnerabilities | pick a device, see which software to update and which settings to fix |
| Audit | who logged in, failed logins, admin commands, account and file changes |
| Backups | backup history, plus Back up now buttons for admins |
| Updates | installed vs newest version, checked daily |

These are the real pages from our server:

{% include grafana-tabs.html %}

## Firewall and remote access

| Port | For | Open to |
|---|---|---|
| 22 | SSH | your network and Tailscale |
| 3000 | Grafana | your network |
| 443 | Wazuh dashboard | your network |
| 20211 | NetAlertX | your network |
| 1514, 1515 | Wazuh agents | your network |

`lsmsy remote` turns on HTTPS access from anywhere with Tailscale. Nothing is opened to the internet: only devices signed in to your Tailscale can connect, and you sign in with a link or QR code. A new device that can reach the dashboards sets off an alarm.

## MFA and the Google app password

We struggled with adding MFA (multi-factor authentication) for a few reasons:

1. We wanted everything to stay local at first.
2. We wanted it to be free for us since we're broke college students.
3. If the server ever shut off on us, we would have zero forms of authentication across all the other devices.

So we settled on using a Google app password. LoNSeMonSy sends its alarm emails through a Gmail account, and Gmail won't let a program like ours use the account's normal password. You have to make an app password for it instead, and Google only lets you make one if 2-Step Verification is turned on for that account. That means anyone who sets up alarm emails already has MFA on.

Then when you turn on remote access, setup has you sign in to Tailscale with that same Gmail account (and checks that you did). So when you go to open the dashboards from your phone or laptop, you sign in through Tailscale with Google, and Google asks for the second step.

## Backups

Backups are encrypted with Restic: the settings, Grafana, NetAlertX, InfluxDB, and Wazuh's settings with the agents' keys. They run every night at 1 AM to the server, and to a Backblaze B2 or Amazon S3 bucket if you give one. It keeps 7 daily, 4 weekly and 6 monthly copies.

## The lsmsy command

| Command | What it does |
|---|---|
| `lsmsy` | the addresses, the version, these commands and any problems |
| `lsmsy status` | checks every part and says how to fix what's wrong |
| `lsmsy password` | sets a new Grafana, Wazuh or NetAlertX password |
| `lsmsy firewall` | shows which ports are open |
| `lsmsy update` | updates to the newest version, keeping settings and data |
| `lsmsy backup` | backs up now (`time 11pm` changes the nightly time, `setup` adds a cloud copy) |
| `lsmsy restore` | puts the newest backup back (`restore cloud` uses the cloud copy) |
| `lsmsy users` | lists, adds or removes Grafana accounts |
| `lsmsy report` | this week's security summary |
| `lsmsy test` | sends a fake alarm to check that alarms and email work |
| `lsmsy remote` | turns Tailscale access on or off |
| `lsmsy ai on` / `off` | turns the AI explanations on or off |

## The install and alarms in action

{% include lonsemonsy-media.html %}

## More

- [From Pitch to Demo Day]({{ '/capstone-project/pitch.html' | relative_url }}): the pitch from the spring and the slides from Demo Day
- [Try it in your browser]({{ '/capstone-project/try-it.html' | relative_url }}): a copy of the dashboard with fake data
