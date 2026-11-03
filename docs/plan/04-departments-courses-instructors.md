# 04 — Departments, Courses & Instructors

Source: UniVox PK Project Plan.md → "Departments, courses and instructors"

Students choose a degree, not only a university. The product is organised as **University → Department → Course or Instructor**. Every rating and comment lives at the lowest level where it is true, and scores roll upward.

## How a student gets there

On a university page, a **department search field with suggestions** finds a department (e.g. Computer Science, Artificial Intelligence, Mechanical Engineering). The department page then offers a switch between **Courses** and **Instructors**.

## Levels

| Level | What it holds | Rated on | Feeds into |
| --- | --- | --- | --- |
| University | Departments, fees, scholarships | Not rated directly | Overall university ranking |
| Department | Programs, courses, instructors, labs and facilities | Curriculum, labs and facilities, overall teaching | Department ranking and the university score |
| Course | One course, with each time it was taught | Content, workload, difficulty, assessment fairness, usefulness | Department score |
| Instructor | One person, with the courses they taught | Clarity, availability, feedback, grading fairness | Shown on the instructor page; supports the course score |

## Course or instructor: use the course as the unit

Review the **course offering** — one course taught by one instructor in one term — and present it two ways: a course page and an instructor page built from the same verified reviews. A student is never asked to rate "a person" in general.

### Reasons

1. **Fairer.** One instructor can teach an excellent elective and a weak core course. A score tied to the offering keeps context.
2. **Safer.** Open reviews of a named person attract personal attacks and legal complaints. Rating a specific course's teaching keeps comments about teaching and gives moderators a clear scope.
3. **Gathers data faster.** A course collects reviews from every instructor and term; one instructor alone may take years.
4. **Easier to verify.** "I took CS-201 in Fall 2025" can be checked against enrolment evidence. "I know this person" cannot.
5. **Lasts.** Instructors leave or move; the course remains useful.

## Instructor profile rules

- Show professional facts only: name, department and courses taught, from the university's public faculty listing. No personal details.
- Rate teaching criteria only. Comments about appearance, religion, gender, family or private life are rejected.
- Show an instructor score only after **5 verified reviews** across their offerings; before that, show the course comments without a score.
- Instructors can report a comment and add a public reply, but **cannot edit or delete reviews**.
- Launch with course reviews. Instructor pages follow once there is enough data and moderation has proved itself — lowers legal risk at the start.

## Who can rate what

- A reviewer must be verified for a specific university **and department** (university email, or student card/fee voucher reviewed by a moderator).
- They rate only courses in their own department, plus electives they confirm taking.
- Each review names the course, instructor and term, and is marked "Verified for this course".
- **One review per student per offering.** Reviews of a course can be edited, which creates a new hashed revision rather than overwriting the old one.
