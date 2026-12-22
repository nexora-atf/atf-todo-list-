NEXORA To-Do List Application

A task management web application developed by Team NEXORA for the ATF warm-up challenge.

The application allows users to create accounts, organise tasks into lists, manage their activities and track completed and outstanding tasks. Each user has an individual account and access to their own task data.

Live Application

Live URL: https://atf-todo-list.vercel.app

An evaluation account has been prepared with both completed and outstanding tasks to demonstrate the application's functionality.

Evaluation login credentials will be shared separately through the designated submission channel.

Project Overview

The NEXORA To-Do List Application provides a simple and organised way for users to manage their daily activities.

Users can register, log in, create task lists, add tasks, edit existing tasks, mark tasks as completed and delete tasks.

The application uses Supabase for authentication and database services, with Row Level Security (RLS) policies designed to restrict access to individual users' data.

Features

- User registration and login.
- Secure user authentication through Supabase.
- Create and manage multiple task lists.
- Add, edit and delete tasks.
- Mark tasks as completed or outstanding.
- Persistent task and list storage.
- User-specific data access through database security policies.
- Responsive user interface for different screen sizes.

Technology Stack

Frontend

- Next.js 16.5.1 (App Router): Application framework.
- React 19.3.1: User interface development.
- TypeScript 5.x: Type-safe development.
- Tailwind CSS 4.3.3: Interface styling.

Backend and Database

- Supabase: Backend services and authentication.
- Supabase JavaScript Client 2.120.0: Application-to-Supabase integration.
- Supabase SSR 0.12.7: Server-side Supabase integration.
- PostgreSQL: Relational database.
- Row Level Security (RLS): Database-level access control.

Hosting and Development Tools

- Vercel: Application hosting and deployment.
- GitHub: Version control and team collaboration.
- ESLint: Code quality and linting.

Getting Started

Follow these instructions to run the application locally.

Prerequisites

- Node.js installed.
- npm package manager.
- A Supabase project.
- Git installed.

1. Clone the Repository

git clone https://github.com/nexora-atf/atf-todo-list-.git

Navigate into the project directory:

cd atf-todo-list-

2. Install Dependencies

npm install

3. Configure Environment Variables

Create a ".env.local" file in the project root and add your Supabase project credentials.

NEXT_PUBLIC_SUPABASE_URL=your_supabase_project_url
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=your_supabase_publishable_key

Use the exact environment variable names expected by the application's source code. Never commit private credentials or secret keys to GitHub.

4. Configure the Database

In your Supabase project:

1. Open the SQL Editor.
2. Create the required database tables.
3. Configure the necessary Row Level Security (RLS) policies.
4. Ensure task records are associated with their respective users and lists.

The database setup must include the "lists" and "items" tables and the access policies required by the application.

5. Start the Development Server

npm run dev

Open the following address in your browser:

http://localhost:3000

Available Scripts

Command| Description
"npm run dev"| Starts the development server.
"npm run build"| Builds the application for production.
"npm run start"| Starts the production server.
"npm run lint"| Runs ESLint checks.

Database and Access Control

The application uses Supabase with PostgreSQL for data storage and authentication.

Row Level Security (RLS) policies are configured to restrict access to user-specific records.

The intended access-control model ensures users can manage their own task lists and associated tasks rather than access another user's data.

Final technical verification of all database authorization and security controls remains subject to further review.

Quality Assurance and Testing

The application underwent manual quality assurance testing conducted by the team's Quality Assurance / User Testing Lead.

The assessment covered 15 rounds of testing, including:

- User registration and authentication.
- Task list creation, editing and deletion.
- Task creation, editing and deletion.
- Task completion and restoration.
- Data persistence.
- Account access and data separation checks.
- Input validation and edge cases.
- Network interruption scenarios.
- Mobile and desktop usability.

The QA assessment reported satisfactory functional performance and no reproducible functional defect.

QA Findings and Further Verification

The QA handover identified the following items for attention:

- List deletion confirmation: A confirmation prompt before deleting a list was identified as a recommended usability improvement.
- Account isolation: Later checks produced positive results, but a final reciprocal account-isolation test was recommended because of an earlier conflicting observation.
- Technical security review: Backend authorization, database-level isolation, password storage, session management, HTTPS/security headers and login abuse protection require further technical verification.
- Accessibility: Further formal accessibility checks are recommended.

These items are documented as outstanding verification or improvement areas and are not represented as completed.

Deployment

The application is deployed on Vercel.

Production URL: https://atf-todo-list.vercel.app

Team NEXORA

Team Member| Role
Simon Boniface| Team Lead / Full-Stack Development
Paul Adekomi| Backend Development
Hussaini Musa Usman| Frontend Development
Akola Enema James| Data Analysis / Quality Assurance Support
Kemi Grace Alonge| Quality Assurance / User Testing Lead

Project Status

The NEXORA To-Do List Application has been developed and deployed, with manual functional QA completed and a working evaluation account prepared.

The project is available online for demonstration and evaluation.

---

Developed by Team NEXORA
ATF Warm-Up Challenge – To-Do List Application
