---
permalink: /
title: "About"
author_profile: true
redirect_from:
  - /about/
  - /about.html
  - /cv/
  - /cv.html
  - /resume
  - /linjianman
  - /linjianman/
---

<div id="about" aria-hidden="true"></div>

<span id="handwave">👋🏻</span> Hi! I'm **Jianman Lin** (林坚满), a Master's student at [South China University of Technology (SCUT)](https://www.scut.edu.cn/en/), advised by Prof. [Chunmei Qing](https://scholar.google.com/citations?user=soX8e10AAAAJ&hl=en) and Prof. [Tianshui Chen](https://scholar.google.com/citations?user=aNvkklMAAAAJ&hl=en). I am currently a **Visiting Student** at the [MAGIC Lab](https://magiclab-nus.github.io/), **National University of Singapore (NUS)**, supervised by Prof. [Jiafei Duan](https://jiafei1224.github.io/).

My research focuses on **generalizable robot foundation models**, including **vision-language-action (VLA) models** and **world-action models (WAMs)**. I study how representation learning and model design can make robot policies more robust under distribution shifts.

Previously, I worked on **speech-preserving facial expression manipulation** (CVPR 2024 Highlight, T-PAMI, IJCV) and **controllable image editing** (TIP). This background in representation learning and visual generation informs my current work in robotics.

I am also a Research Intern (AI & Robotics) at [X-Era AI](https://www.x-era.ai/) & ExpanderaAI Lab, where I work on robot learning, from data collection and policy training to real-world deployment.

## 🔥 News {#news}
<ul class="home-news__list" id="news-list" data-collapsible-list data-initial-limit="5" data-expand-label="Expand news" data-collapse-label="Collapse news">
  <li><strong>[2026/12]</strong> Joined the <a href="https://magiclab-nus.github.io/">MAGIC Lab</a> at the National University of Singapore (NUS) as a <strong>Visiting Student</strong>, supervised by Prof. <a href="https://jiafei1224.github.io/">Jiafei Duan</a>.</li>
  <li><strong>[2026/10]</strong> <em>E0.5</em>, a world-action model built natively on a 3D foundation model (X-Era AI Lab Team), is released: <a href="{{ site.baseurl }}/files/E05.pdf">paper</a> · <a href="https://www.x-era.com/e05/">project page</a> · <a href="https://github.com/X-EraAI/e05">code</a> · <a href="https://huggingface.co/X-EraAI/e05-robotwin">checkpoints</a>.</li>
  <li><strong>[2026/10]</strong> Awarded the <strong>National Scholarship for Graduate Students</strong> (China’s top-level graduate scholarship).</li>
  <li><strong>[2026/09]</strong> Our preprint <em>LIT: Breaking the Vision-Action Shortcut</em> is out, with <a href="https://magiclab-nus.github.io/LIT/">project page</a> and <a href="https://github.com/MAGICLAB-NUS/LIT">code</a>. Joint work with the <a href="https://magiclab-nus.github.io/">MAGIC Lab</a> at NUS.</li>
  <li><strong>[2026/04]</strong> <em>STCCL</em> (Learning Spatial-Temporal Coherent Correlations for Speech-Preserving Facial Expression Manipulation) has been accepted to <a href="https://www.computer.org/csdl/journal/tp">IEEE T-PAMI</a>.</li>
  <li><strong>[2025/09]</strong> <em>Neural Scene Designer</em> has been published in <a href="https://signalprocessingsociety.org/publications-resources/ieee-transactions-image-processing">IEEE TIP</a>.</li>
  <li><strong>[2025/08]</strong> <em>CDRL</em> has been published in <a href="https://link.springer.com/journal/11263">IJCV</a>.</li>
  <li><strong>[2024/09]</strong> Started my M.Eng. study at <a href="https://www.scut.edu.cn/en/">SCUT</a>.</li>
  <li><strong>[2024/06]</strong> <em>ASCCL</em> has been selected as a <span style="color:red;">Highlight</span> (Top 2.8%) at <a href="https://cvpr.thecvf.com/Conferences/2024">CVPR 2024</a>.</li>
  <li><strong>[2023/12]</strong> Joined <a href="https://www.x-era.ai/">X-Era AI</a> as a Research Intern.</li>
</ul>
<div class="home-news__controls">
  <button class="home-news__toggle" type="button" data-list-toggle aria-controls="news-list" aria-expanded="false" aria-label="Expand news">
    <span class="home-news__toggle-icon" aria-hidden="true">
      <i class="fa-solid fa-chevron-down"></i>
    </span>
  </button>
</div>

## 📑 Publications {#publications}
{% include home/publications-section.html %}

## 🏅 Honors & Awards {#honors}
- **National Scholarship for Graduate Students (2026)**, China’s top-level graduate scholarship
- **CVPR 2024 Highlight** (Top 2.8% of accepted papers), with [ASCCL](https://openaccess.thecvf.com/content/CVPR2024/papers/Chen_Learning_Adaptive_Spatial_Coherent_Correlations_for_Speech-Preserving_Facial_Expression_Manipulation_CVPR_2024_paper.pdf)
- **First Prize (National)**, China Undergraduate Mathematical Contest in Modeling (CUMCM)
- **Third Prize (National)**, National Mechanical Engineering Innovation and Creativity Competition

## 📖 Academic Service {#service}
<ul class="resume-section">
  <li class="resume-entry">
    <p class="resume-entry__heading"><strong>Conference Reviewer</strong></p>
    <ul class="resume-entry__details">
      <li>CVPR, ECCV, ICRA, NeurIPS</li>
    </ul>
  </li>
</ul>

## 💼 Experience {#experience}
<ul class="resume-section">
  <li class="resume-entry">
    <p class="resume-entry__heading"><strong>X-Era AI</strong> &amp; <strong>ExpanderaAI Lab</strong>, <em>Guangzhou, China</em></p>
    <p class="resume-entry__line"><em>Research Intern: AI &amp; Robotics, Dec. 2023 – Present</em></p>
    <ul class="resume-entry__details">
      <li><strong>Robotic Flexible Packaging</strong> (2026.03 – present, project lead): led a dual-arm packing system through a ~5-minute long-horizon task to <strong>90% success</strong>, from teleoperation data collection to real-robot deployment. <a href="#packaging-demo">Demo ↓</a></li>
      <li><strong>Intelligent Interior Design &amp; VLM</strong> (2025.01 – 2026.03): brought multimodal large models into a vertical business for the <a href="https://www.flykerai.com" target="_blank" rel="noopener">Feiliu AI interior design product</a>, building a VLM-based floor-plan parser (98% accuracy) and an AI agent for automated furniture layout aligned with user intent.</li>
      <li><strong>Digital Human Live Streaming</strong> (2024.01 – 2024.12): core algorithm lead of a production-grade digital-human system, owning the pipeline from data engineering and model design to deployment.</li>
    </ul>
  </li>
</ul>

<div id="packaging-demo" style="scroll-margin-top: 80px; width: 100%; max-width: 480px; margin: 1.4rem auto 0.4rem; text-align: center;">
  <div class="publication-card__media-frame" style="aspect-ratio: 720 / 470;">
    <video class="publication-card__video" src="{{ site.baseurl }}/files/videos/robot_packaging.mp4" poster="{{ site.baseurl }}/files/videos/robot_packaging_poster.jpg" controls autoplay muted loop playsinline webkit-playsinline preload="metadata" aria-label="Dual-arm robot packing items into a carton and sealing it with tape"></video>
  </div>
  <div style="margin-top: 0.75rem; font-size: 0.9rem; line-height: 1.5; color: var(--global-text-color-light);">
    <strong style="color: var(--global-text-color);">Robotic Flexible Packaging</strong> · project lead · 3× speed
    <span style="display: flex; flex-wrap: wrap; justify-content: center; gap: 6px; margin-top: 0.45rem;">
      <span class="publication-card__venue-note publication-card__venue-note--award">90% success</span>
      <span class="publication-card__venue-note">~5-min task</span>
      <span class="publication-card__venue-note">Subtask reasoning</span>
      <span class="publication-card__venue-note">Offline RL</span>
    </span>
  </div>
</div>

## 🎓 Education {#education}
<ul class="resume-section">
  <li class="resume-entry">
    <p class="resume-entry__heading"><strong>National University of Singapore (NUS)</strong>, <em>Dec. 2026 – Present</em></p>
    <p class="resume-entry__line"><em>Visiting Student, <a href="https://magiclab-nus.github.io/">MAGIC Lab</a></em></p>
    <p class="resume-entry__line"><em>Supervised by Prof. <a href="https://jiafei1224.github.io/">Jiafei Duan</a></em></p>
  </li>

  <li class="resume-entry">
    <p class="resume-entry__heading"><strong>South China University of Technology (SCUT)</strong>, <em>Sep. 2024 – Present</em></p>
    <p class="resume-entry__line"><em>M.Eng. in Electronic Information</em></p>
    <p class="resume-entry__line"><em>Advised by Prof. <a href="https://scholar.google.com/citations?user=aNvkklMAAAAJ&hl=en">Tianshui Chen</a> (research) and Prof. <a href="https://scholar.google.com/citations?user=soX8e10AAAAJ&hl=en">Chunmei Qing</a> (academic)</em></p>
  </li>

  <li class="resume-entry">
    <p class="resume-entry__heading"><strong>Guangdong University of Technology (GDUT)</strong>, <em>Sep. 2020 – Jun. 2024</em></p>
    <p class="resume-entry__line"><em>B.Eng. in Industrial Engineering</em></p>
  </li>
</ul>
