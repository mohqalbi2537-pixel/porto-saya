MQT Portfolio & CV Online
Purpose
Single-page personal portfolio and online CV for Moh. Qalbi Tryansyah, a student of Informatics. The experience presents a dark-premium editorial profile with projects, skills, experience, education, and contact links.

Data and content
Existing authentic content: MAN 1 POSO, Informatics student, Telkom University parking system, Web Toko Anugrah, IoT and database exploration, organization and collaboration.
Existing asset: /app/foto-saya.jpeg is used as the profile portrait.
Contact: mohqalbi2537@gmail.com, +6282345746393, Instagram @mohtriansyah, LinkedIn profile.
Key flows
Sticky navigation scrolls across Profil, Tentang, Skill, Proyek, Pengalaman, Lainnya, and Kontak with active-link scrollspy.
Hero CTA opens projects, opens the CV modal, or copies the email with toast feedback.
CV modal shows a structured summary, links to the uploaded public CV PDF, and supports print / Save as PDF through the browser print dialog.
Mobile navigation opens as a solid dark drawer and closes after selection or Escape.
Contact form posts to POST /api/contact; the backend validates and rate-limits public submissions, then sends a fixed-recipient email through Emergent managed email.
Auth, roles, and integrations
No authentication or roles. The frontend remains static HTML/CSS/JavaScript; the contact form uses a small FastAPI backend and Emergent managed email. The CV PDF is an uploaded public asset.