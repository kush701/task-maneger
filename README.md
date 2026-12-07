# Task Manager

A full-stack Task Manager web application built using HTML, CSS, JavaScript, Python Flask, and SQLite.

## Features

- Add new tasks
- Edit existing tasks
- Delete tasks
- Set task priorities (Low, Medium, High)
- Set task due dates
- Track task status (Pending, In Progress, Completed)
- Search tasks by title
- Dashboard showing total, pending, and completed tasks
- Store tasks permanently using SQLite

## Technologies Used

- **Frontend:** HTML, CSS, JavaScript
- **Backend:** Python, Flask
- **Database:** SQLite

## Project Structure

```text
task-manager/
├── app.py
├── index.html
├── style.css
├── script.js
└── README.md
```

## How to Run

1. Install Python 3.
2. Install Flask:

   `py -3.12 -m pip install flask`

3. Open the project folder in VS Code.
4. Open the terminal.
5. Run:

   `py -3.12 app.py`

6. Open your browser and visit:

   `http://127.0.0.1:5000`

## Database

The application automatically creates an SQLite database named `tasks.db` when the Flask application starts.

## Author

BCA Student | Aspiring Full-Stack Developer