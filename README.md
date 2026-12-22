[![Skill Nexis](https://www.skillnexis.in/logo.svg)](https://www.skillnexis.in/)

# Web Development Internship

Skill Nexis is an MSME-registered tech training and internship platform
dedicated to bridging the gap between education and industry requirements.

Build full-stack web applications with JavaScript and MongoDB.

This repository contains my work, tasks, projects, and learning outcomes
completed during my Skill Nexis internship.

## Full Stack Web Development (MERN)

### Week 01 - Frontend Fundamentals

Week 1 covers foundational HTML, CSS, and React component development.

- [Portfolio](./Week-01/Portfolio/index.html) - a responsive HTML and CSS
  portfolio page.
- [React Components](./Week-01/React-Components/) - a Vite and React practice
  app demonstrating reusable components, props, forms, and event handling.

Learning outcome: build responsive frontend pages and practice composing
reusable React components.

### Week 02 - Backend Development

Topics include Node.js and NPM, Express routing, MongoDB and Mongoose, REST API
design, and authentication with JWT and bcrypt.

The three independent Week 2 projects are:

- [To-Do List REST API](./Week-02/To-Do-List-REST-API/README.md) - task CRUD
  endpoints, MongoDB storage, and Postman testing instructions.
- [User Authentication API](./Week-02/User-Authentication-API/README.md) -
  registration, login, bcrypt password hashing, and JWT-protected profile.
- [Notes App Backend](./Week-02/Notes-App-Backend/README.md) - authenticated
  notes CRUD with per-user data access.

Learning outcome: practice backend logic, database integration, and API
development for real-world applications.

### Week 03 - Full Stack Integration

Topics include connecting React to Express with Fetch, protected routes with
React Router and Context API, form validation, and image uploads with Multer.

The three independent Week 3 projects are:

- [Full Stack To-Do Application](./Week-03/Full-Stack-To-Do-Application/README.md)
  - copies the Week 2 To-Do API, then connects authenticated task CRUD to React.
- [Image Upload Feature](./Week-03/Image-Upload-Feature/README.md) - image
  preview and gallery backed by a Multer upload endpoint.
- [Task Manager Application](./Week-03/Task-Manager-Application/README.md) -
  authenticated task tracking with status, priority, due-date, and search filters.

Learning outcome: gain end-to-end experience connecting a React frontend,
Express APIs, and MongoDB.

### Week 04 - Project Management Dashboard

TaskFlow is a full-stack MERN project management dashboard featuring JWT
authentication, project and task management, a drag-and-drop Kanban board,
deadline calendar, team workload views, activity tracking, and database-backed
analytics.

- [Project Management Dashboard](./Week-04/Project-Management-Dashboard/README.md)
  - setup instructions, API overview, architecture, testing, and deployment.

Learning outcome: build a modular full-stack application with authentication,
role-aware access, interactive data visualization, and cloud deployment
preparation.

## Repository Structure

```text
Skill_Nexis_Internship/
│
├── Week-01/
│   ├── Portfolio/
│   │   ├── index.html
│   │   └── style.css
│   └── React-Components/
│       ├── index.html
│       ├── package.json
│       └── src/
├── Week-02/
│   ├── To-Do-List-REST-API/
│   ├── User-Authentication-API/
│   └── Notes-App-Backend/
├── Week-03/
│   ├── Full-Stack-To-Do-Application/
│   │   ├── client/
│   │   └── server/
│   ├── Image-Upload-Feature/
│   │   ├── client/
│   │   └── server/
│   ├── Task-Manager-Application/
│   │   ├── client/
│   │   └── server/
├── Week-04/
│   └── Project-Management-Dashboard/
│       ├── client/
│       └── server/
│
└── README.md
```
