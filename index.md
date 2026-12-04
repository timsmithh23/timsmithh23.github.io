---
title: Home
layout: home
nav_order: 1
---

<section class="wrap hero">
  <div class="hero-text">
    <p class="kicker">IT student &middot; CCNA</p>
    <h1>Tim Smith</h1>
    <p class="lede">So I'm an IT student, and I'm mostly into networking and security. Basically, this is where I write up the labs I build and what I learned from them.</p>
    <p class="actions">
      <a class="btn btn-main" href="{{ site.resume | relative_url }}" target="_blank" rel="noopener">Resume (PDF)</a>
      <a class="btn" href="{{ site.linkedin }}">LinkedIn</a>
      <a class="btn" href="{{ site.github }}">GitHub</a>
    </p>
  </div>
  <pre class="term" aria-label="About me"><span class="prompt">tim@lab:~$</span> show version
<span class="k">Name</span>      Tim Smith
<span class="k">Focus</span>     networking, security
<span class="k">Cert</span>      CCNA (April 2026)
<span class="k">Lab</span>       Proxmox, Cisco 3560-CX
<span class="k">Capstone</span>  LoNSeMonSy v1.0.0
<span class="prompt">tim@lab:~$</span> <span class="cursor"></span></pre>
</section>

<section class="wrap update">
  <p><span class="tag">Update &middot; Dec 2026</span> So LoNSeMonSy is done. Avery, Logan and I presented it at CPSC 355 Demo Day on December 2. Version 1.0.0 is up on our GitHub page, and the whole install comes down to one command.</p>
</section>

<section class="wrap block" id="lonsemonsy">
  <h2 class="label-head">Capstone</h2>
  <div class="feature">
    <img class="feature-logo" src="{{ '/assets/images/capstone/lonsemonsy-shield.png' | relative_url }}" alt="LoNSeMonSy shield logo" data-no-lightbox="true" width="214" height="181">
    <div class="feature-body">
      <h3 class="wordmark"><img src="{{ '/assets/images/capstone/lonsemonsy-wordmark.png' | relative_url }}" alt="LoNSeMonSy: Local Network Security Monitoring System" data-no-lightbox="true" width="395" height="95"></h3>
      <p>LoNSeMonSy is security monitoring for small networks, like a small office that doesn't have an IT person. The customer only needs a router and a computer running Ubuntu, which is a free operating system. They run one command, answer a few questions, and the script does the rest.</p>
      <p>Wazuh is the part that actually catches attacks. If someone keeps guessing passwords, the firewall blocks them for 10 minutes. Suricata catches port scans, which is basically somebody checking which doors on your network are open. NetAlertX spots new devices, and Grafana shows the alarms and emails them out. Then our local AI breaks down each serious alarm: what happened, how serious it is, and what to do.</p>
      <div class="meter" role="img" aria-label="Progress {{ site.data.progress.value }} percent">
        <div class="meter-row"><span>Progress</span><span>{{ site.data.progress.value }}%</span></div>
        <div class="meter-bar"><span style="width: {{ site.data.progress.value }}%"></span></div>
        <p class="meter-note">{{ site.data.progress.status }}</p>
      </div>
      <ul class="chips">
        <li>Wazuh</li><li>Suricata</li><li>NetAlertX</li><li>Grafana</li><li>InfluxDB</li><li>Docker</li><li>Ollama</li><li>Tailscale</li>
      </ul>
      <pre class="install"><code>git clone https://github.com/LoNSeMonSy/Main.git lonsemonsy && cd lonsemonsy
sudo ./setup/setup.sh</code></pre>
      <p class="actions">
        <a class="btn btn-main" href="{{ site.lonsemonsy_repo }}">Code on GitHub</a>
        <a class="btn" href="{{ '/capstone-project.html' | relative_url }}">Project pages</a>
        <a class="btn" href="{{ '/capstone-project/pitch.html' | relative_url }}">Pitch slides</a>
      </p>
    </div>
  </div>
</section>

<section class="wrap block" id="projects">
  <h2 class="label-head">Projects and labs</h2>
  <p class="hint"><span class="prompt">tim@lab#</span> show interfaces status</p>
  <div class="ports" role="table" aria-label="Projects">
    <div class="ports-row ports-head" role="row">
      <span role="columnheader">Port</span><span role="columnheader">Name</span><span role="columnheader">Status</span><span role="columnheader">Date</span><span role="columnheader">Tags</span>
    </div>
    {% for p in site.data.projects %}
    <a class="ports-row" role="row" href="{{ p.url | relative_url }}">
      <span class="c-port" role="cell">{{ p.port }}</span>
      <span class="c-name" role="cell">{{ p.name }}</span>
      <span class="c-status {{ p.status }}" role="cell">{{ p.status }}</span>
      <span class="c-date" role="cell">{{ p.date }}</span>
      <span class="c-tags" role="cell">{{ p.tags }}</span>
    </a>
    {% endfor %}
  </div>
  <p class="more">More in the <a href="{{ '/homelab-overview.html' | relative_url }}">homelab overview</a>, the <a href="{{ '/proxmox-homelab/' | relative_url }}">Proxmox pages</a>, and <a href="{{ '/mistakes/' | relative_url }}">mistakes I've made</a>.</p>
</section>

<section class="wrap block split" id="writing">
  <div>
    <h2 class="label-head">Recent posts</h2>
    <ul class="posts">
      {% assign sorted_posts = site.posts | sort: 'date' | reverse %}
      {% for post in sorted_posts limit:6 %}
      <li><a href="{{ post.url | relative_url }}"><time datetime="{{ post.date | date_to_xmlschema }}">{{ post.date | date: "%Y-%m-%d" }}</time><span>{{ post.title }}</span></a></li>
      {% endfor %}
    </ul>
  </div>
  <div>
    <h2 class="label-head" id="resume">Resume</h2>
    <p>Here's my 2026 resume as a PDF.</p>
    <p class="actions">
      <a class="btn btn-main" href="{{ site.resume | relative_url }}" target="_blank" rel="noopener">Open resume</a>
      <a class="btn" href="{{ site.resume | relative_url }}" download>Download</a>
    </p>
    <h2 class="label-head" id="contact">Contact</h2>
    <p>The easiest way to reach me is a message on <a href="{{ site.linkedin }}">LinkedIn</a>. My code is on <a href="{{ site.github }}">GitHub</a>.</p>
  </div>
</section>
