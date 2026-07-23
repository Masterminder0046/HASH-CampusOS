<div align="center">
  
  <a href="https://hash-tech.org">
    <img src="https://readme-typing-svg.herokuapp.com?font=Poppins&weight=800&size=40&pause=1000&color=2563EB&center=true&vCenter=true&width=600&height=80&lines=HASH+EduFlow;Smarter+Scheduling;Better+Learning;AI-Powered+CampusOS" alt="Typing SVG" />
  </a>

  <p align="center">
    <strong>An AI Operating System for Smart Educational Institutions.</strong><br/>
    <em>Say goodbye to manual timetable conflicts.</em>
  </p>
  
  <p align="center">
    <kbd>Powered by: hash_tech</kbd>
  </p>

  <p align="center">
    <a href="#overview"><img src="https://img.shields.io/badge/Overview-2563EB?style=for-the-badge&logo=react&logoColor=white" alt="Overview"/></a>
    <a href="#features"><img src="https://img.shields.io/badge/Features-7C3AED?style=for-the-badge&logo=code-igniter&logoColor=white" alt="Features"/></a>
    <a href="#tech-stack"><img src="https://img.shields.io/badge/Tech_Stack-06B6D4?style=for-the-badge&logo=python&logoColor=white" alt="Tech Stack"/></a>
    <a href="#quick-start"><img src="https://img.shields.io/badge/Quick_Start-22C55E?style=for-the-badge&logo=fastapi&logoColor=white" alt="Quick Start"/></a>
  </p>
  
  <br/>
  <!-- 
  USER INSTRUCTION: Add your animated GIF, WebP, or video here! 
  For best results, use a high-quality screen recording showing off the Framer Motion animations and Glassmorphic UI.
  -->
  <a href="#">
    <img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt="Line" />
  </a>
  
  <br/><br/>

  <br/><br/>
  
  <a href="#">
    <img src="https://raw.githubusercontent.com/andreasbm/readme/master/assets/lines/rainbow.png" width="100%" alt="Line" />
  </a>

</div>

<br/>

## 🚀 Overview

**HASH EduFlow** (also known as HASH CampusOS) is a modern SaaS platform designed to replace legacy ERP software in educational institutions. It brings a sleek, Apple/Linear-inspired aesthetic with powerful AI scheduling capabilities. 

With **HASH EduFlow**, you get:
- ✨ **Live scheduling status** and AI-driven conflict detection.
- 🧠 **Smart recommendations** for faculty and room utilization.
- 🎨 A beautiful **Neo Glass AI** UI with smooth animations.

<br/>

## 🎨 Visual Identity & Design

The application is built with a premium visual identity inspired by products like Vercel, Stripe, and Apple:
- **Typography:** `Poppins` for headings, `Inter` for body text, and `JetBrains Mono` for numbers.
- **Icons:** Minimalist `Lucide Icons` ✨
- **Colors:** Designed with a vibrant AI-inspired palette (`#2563EB`, `#7C3AED`, `#06B6D4`).
- **Style:** Glassmorphism cards, rounded corners (16-20px), soft shadows, and clean layouts.

<br/>

## 📸 Application Screenshots

<div align="center">
  <table style="width: 100%; border-collapse: collapse; border: none;">
    <tr>
      <td style="width: 50%; padding: 10px; border: none;">
        <!-- USER INSTRUCTION: Replace these placeholders with your actual screenshot paths -->
        <img src="images/image%20copy.png" width="100%" style="border-radius: 12px; box-shadow: 0 10px 20px rgba(0,0,0,0.2);" alt="Dashboard Screenshot" />
      </td>
      <td style="width: 50%; padding: 10px; border: none;">
        <img src="images/image.png" width="100%" style="border-radius: 12px; box-shadow: 0 10px 20px rgba(0,0,0,0.2);" alt="AI Scheduler Screenshot" />
      </td>
    </tr>
    <tr>
      <td style="width: 50%; padding: 10px; border: none;">
        <img src="images/image%20copy%203.png" width="100%" style="border-radius: 12px; box-shadow: 0 10px 20px rgba(0,0,0,0.2);" alt="Faculty Management Screenshot" />
      </td>
      <td style="width: 50%; padding: 10px; border: none;">
        <img src="images/image%20copy%202.png" width="100%" style="border-radius: 12px; box-shadow: 0 10px 20px rgba(0,0,0,0.2);" alt="Timetable Grid Screenshot" />
      </td>
    </tr>
  </table>
</div>

<br/>

## ✨ Features & Dashboard Layout

### 🏠 Navigation & Modules
- **Dashboard** - Overview of today's classes, stats, and utilization.
- **Timetables** - Weekly schedules and generated drafts via the interactive drag-and-drop grid.
- **Classrooms** - Room inventory and availability matrix.
- **Faculty & Students** - Workload management, subject assignments, and unavailability constraints.
- **Subjects** - Master data for course offerings.
- **Analytics & AI Scheduler** - Advanced insights and AI generation using Google OR-Tools.

### 🤖 The AI Feel
- Floating AI assistant buttons and animated gradient headers.
- Live conflict detection badges and smart alerts.
- State-of-the-art Glassmorphic panels overlaying a clean UI.

<br/>

## 🛠️ Tech Stack

<div align="center">
  <a href="https://react.dev"><img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/React-Dark.svg" width="60" alt="React" /></a>
  <a href="https://tailwindcss.com"><img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/TailwindCSS-Dark.svg" width="60" alt="Tailwind" /></a>
  <a href="https://fastapi.tiangolo.com/"><img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/FastAPI.svg" width="60" alt="FastAPI" /></a>
  <a href="https://www.python.org/"><img src="https://raw.githubusercontent.com/tandpfun/skill-icons/main/icons/Python-Dark.svg" width="60" alt="Python" /></a>
</div>

- **Frontend:** React 18, Vite, Tailwind CSS, Framer Motion, Lucide Icons
- **Backend:** FastAPI, Python, Google OR-Tools (CP-SAT Solver)
- **Database:** SQLite / SQLAlchemy

<br/>

## ⚡ Quick Start

### 1. Backend Setup

```bash
cd backend
python -m venv venv

# Activate Virtual Environment (Windows)
.\venv\Scripts\activate
# (Mac/Linux: source venv/bin/activate)

pip install -r requirements.txt
uvicorn app.main:app --reload
```
*Backend runs on `http://localhost:8000`*

### 2. Frontend Setup

```bash
cd frontend
npm install
npm run dev
```
*Frontend runs on `http://localhost:5173`*

<br/>

---
<div align="center">
  <img src="https://readme-typing-svg.herokuapp.com?font=Poppins&weight=600&size=20&pause=1000&color=7C3AED&center=true&vCenter=true&width=400&height=40&lines=Designed+with+❤️;Powered+by+hash_tech" alt="Typing SVG Footer" />
</div>
"# HASH-CampusOS" 
