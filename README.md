## CS_326_Project

Web Development Server where our personal project lives

| Name            | GitHub Username |
| --------------- | --------------- |
| William Duby    | DubyD           |
| Edmund Chang    | Edmundchang7    |
| Ivan Matviichuk | imatvii         |
| Hasanat Ashraf  | Hasanat-Ashraf  |

## Working agreement:

- As a team we decided to communicate through Discord
  in order to have unlimited time on video calls when needed.

- Done for a 'PR' is when we have code that has complete
  syntax and wouldn't prevent our web server from running, but
  isn't necessarily solve the problem in it's entirety.

- Any large disagreements will be discussed with the entirety
  of the group, or the members of the group present if time
  constraints are an issue, and once all arguments are aired
  out we will have a vote between the members present at the
  time of the disagreement.

## Project Overview:

This project is to help with translating code from upper level languages and compiling it into machine code, then decompiling it into C language. We implemented an Ai component to alter the variable names into human language, and to remove some of the guard rails upper level languages deploy which can make for inefficient code, to allow greater access to more to performance that may be out of reach for people who are not systems programmers.

## Getting started for new users:

```bash
  git clone https://github.com/DubyD/CS_326_Project
  cd CS_326_Project
```

Windows through virtual environment:

```bash
  python3 -m venv .venv
  source .venv/bin/activate
```

MacOS installation instructions below.

```bash
    npm install
    bash backend/setup_mac.sh
```

Download MongoDB using powershell with the prompt:

```powershell
    - docker run -d --name mongo -p 27017:27017 -e MONGO_INITDB_ROOT_USERNAME=dev -e MONGO_INITDB_ROOT_PASSWORD=devpassword mongo
    - docker start mongo
    - docker network connect gantry mongo
```

- Make your own secrets file, .env is never committed so a fresh clone has none:
  - MacOS/Linux: cp .env.example .env
  - Windows: copy .env.example .env
  - Then edit .env and put in your own values. MONGO_URI is the database url and
    SESSION_SECRET is the string used to sign the login cookie. server.js reads both
    from the environment and quits with a message if SESSION_SECRET is missing.

## Starting the Program:

- npm start
- Our server is Listening on port 3000.
- Open http://localhost:3000 in the browser. The converter page and its history are the
  feature and they are behind the login, so you get sent to /login. Click Sign up, make an
  account, and you are logged in and looking at the converter with your history underneath.
- The frontend the team already wrote is untouched. The only pages added for the login work
  are views/login.ejs and views/signup.ejs.
- The converter page has no logout button in it, so logging out is typing
  http://localhost:3000/logout in the address bar. That ends the session and sends you to
  /login, and going back to http://localhost:3000 sends you to /login again.
- Same thing with curl if you prefer, a cookie jar keeps you logged in between calls:
  - curl -s -c jar -d "username=you&password=secret123" http://localhost:3000/signup
  - curl -s -b jar http://localhost:3000/me which answers your username and role
  - curl -s -b jar -X POST http://localhost:3000/logout, then /me is a 401 again
- npm run test:auth (bash scripts/test-auth.sh) checks all of the login and permission rules below with curl
  while the server is running, and it makes its own alice / bob / admin accounts in the
  database as it goes.
### Creating an admin account

Make sure MongoDB is running and `.env` is configured.
Set `ADMIN_USERNAME` and `ADMIN_PASSWORD` in `.env`.
The password must contain at least 6 characters.

Run:

```bash
npm run seed:admin
```

The script creates an admin account or updates an existing
account with the same username. Passwords are hashed using
bcrypt before being stored in MongoDB.

After seeding, log in using the configured admin credentials.

## Log in and roles:

- The pages are GET /login and GET /signup, the routes are POST /signup, POST /login and
  POST /logout with GET /logout too, and GET /me answers your username and role. The
  converter page and everything under /conversions are the only feature and all of them
  need a logged in user.
- Passwords are never stored in the clear. Signup runs bcrypt.hash and login runs
  bcrypt.compare, and the user document only has passwordHash, there is no plain
  password field on it.
- Login sets a signed session cookie (express-session, cookie name sid, signed with
  SESSION_SECRET). If you edit the cookie by hand the signature no longer matches so
  you are logged out, it will not let you pretend to be somebody else.
- The User schema has a role field with two values, member and admin, and member is
  the default. Signup never reads role from the request, so posting role=admin with the
  signup body still gives you an ordinary member. Admins are made with npm run seed:admin
  or by updating the document in the database, as said above.

## Who may change what:

- Logged out people get nothing. The pages send you to /login, and /me and every route
  under /conversions answer 401 with "log in first." and nothing happens. That is
  requireLogin and requireApi from middleware/auth.js put on the routes in
  routes/pageRoutes.js, routes/authRoutes.js and routes/conversionRoutes.js, so it is
  route level middleware and not something inside a handler.
- The owner of a new conversion is set by the server from the logged in session, it is
  not a form field and putting owner in the request body does nothing.
- Before any edit or delete, conversionService loads the record and calls isOwnerOrAdmin
  on it. So the check is in the service and not only in a middleware.
- Logged in as somebody else, patching or deleting your record answers 403
  "not your conversion." and the record is left exactly as it was.
- Logged in as an admin the same patch or delete does succeed, and an admin's history
  list shows everybody's conversions while a member only sees their own.

## Errors you may run into:

Situation What happens
Not logged in, on a page Sent to /login
Not logged in, calling the api "log in first." (401)
Signed up but wrong password "wrong username or password." (401)
Name already used "that username is taken." (409)
Signup or login missing a field "username and password are both required." (400)
Password shorter than 6 "password must be at least 6 characters." (400)
Editing someone's else conversion "not your conversion." (403)
SESSION_SECRET not set "SESSION_SECRET is not set. Copy .env.example to .env first."
Empty code box "Please enter code to convert." (400)
Unsupported language "Unsupported language …" (400)
Code that doesn't compile The gcc error message (422)
Ghidra not installed "Ghidra not found…" (500). Use the dev container or run a setup script.

## Common setup bugs:

- `Cannot find package 'express'` or `tailwindcss: command not found` when you run npm start
  - you probably skipped `npm install`, just run it and then npm start again
- "SESSION_SECRET is not set. Copy .env.example to .env first." and the server quits
  - you don't have a .env file yet, run `cp .env.example .env` (on Windows it's `copy .env.example .env`)
- every conversion fails with `spawn /path/to/python3 ENOENT`
  - .env.example has PYTHON_BIN=/path/to/python3 which is just a placeholder, so either delete that line or put your actual python path (you can find it with `which python3`)
- `EADDRINUSE: address already in use :::3000`
  - something else is already running on port 3000, stop it or find it with `lsof -i :3000` and kill it

## Jest tests:

Set up the testing environment with:

```bash
 npm i -D jest @jest/globals supertest
```

then running the tests with:

```bash
 npm test
```

## Design Decisions:

William Duby:
-Sprint 2: I separated the controller, routes, services, and server. Having considered keeping these methods all in the server since it was already written in one file, however the readability was already difficult and would continue to get worse if left in the state that it was created. This version is superior because when we expand the functionality of the app we will have easier scalability and adaptability for future app functions. Without this change it would be challenging to ensure any updates or new functionality will give the expected results without combing through and matching up all possibilities. Readability is a major upgrade for any code.

-Sprint 3: I updated the front end with tailwind which makes the whole experience look nice, while also adding a space with the servers history below the converted code space. This is aesthetically better than the previous version. I considered making a new tab with the code history and still may do that in sprint 4. Thank you Ivan for spear heading our project and keep it moving forward.

- Sprint 4: I reformatted the README.md for new users setting up a clone of our server. And I wrote 6 jest tests that helped test the server:
  - asyncHandler: errors get passed to next, and success doesn’t call it.
  - pageController: the right views render with the right data.
    conversionController: it returns 400 for empty code, 201 on success, and 404 for missing records; PATCH sends only the fields provided; DELETE returns 204; errors go to next.
  - conversionService: unsupported languages are rejected; it writes the temp file, calls converter.py with the right paths, saves the result, and always cleans up; stderr, timeout and empty output each raise the right error.
  - conversionRepository: each function makes the right Mongoose call (sort order, invalid-ID check, update options).
  - conversionRoutes: the HTTP methods and paths reach the right handlers and return the right status codes, including 500 on errors.
  - authService: passwords are hashed and never stored in plain text; a duplicate username returns 409; a wrong user and a wrong password get the same 401 message.
  - authMiddleware: logged-out requests are redirected (pages) or get a 401 (API); a valid session attaches the user; the session of a deleted user is destroyed.
  - authRoutes: the full HTTP flow with real sessions (sign up, visit protected pages, /me, log out, locked again); posting role=admin at sign-up doesn't grant admin; login and signup pages render with error messages.
  - userRepository: queries, invalid IDs, and makeAdmin both promoting an existing user and creating a new one.
  - conversionAuth: every /conversions route returns 401 when logged out.
  - conversionOwnership: members only see and change their own conversions, admins can access all of them, and other users get a 403 without anything changing.
  - conversion controller, routes, repository: updated for the new owner field, the service-layer methods, and asyncHandler returning error statuses as JSON.
  - Added views/login.ejs and views/signup.ejs, which share one template (views/partials/auth.ejs) styled with Tailwind to match the rest of the site.
  - The forms post to the existing /login and /signup routes. Errors such as a wrong password, a taken username or a short password show on the form.
  - requireLogin now sets res.locals.user, so the nav on the Converter and About pages shows the logged-in username and a Log out button.
  - Logged-out visitors to / or /about are redirected to /login.
- Sprint 5: I organized the poster with the help of either edmund or Hasanat

Ivan Matviichuk:
-Sprint 2: One of the biggest changes I made was making everything to run from a local folder, before I made shell/bat files to install dependencies in the root, but now it installs evertyhing in local tools directory, so everyones files are the same and can be ran identically. I considered installing the dependencies in the root, but then it would work on my computer and break on someone elses, so I wanted to make sure everyone running this have the same tools installed in the same location such as ghidra and JDK
-Sprint 3: For the MongoDB I made the repository be the only file that talks to Mongoose. repositories/conversionRepository.js, and routes, controllers/, and services only ever import the repository and none of them import mongoose. The connection itself is in db.js, which server.js imports and calls before app.listen. I could put the schema and the mongoose.connect() call into server.js, but didn't i would need to change to conversionController.js and conversionService.js and it would break the isolation.
Sprint 4: I made the ownership check run in the service. conversionService loads the conversion, calls isOwnerOrAdmin, then updates or deletes. The alternative was a route middleware. I kept it in the service because the check needs the record from mongo. IF implemented in middleware the record would read once to check permission and one more time in the controller to write it. The alternative would cost extra files.

Edmund Chang:
-Sprint 2: One decision I made was to use an async error handler instead of catching failures and sending a 500 status code directly. I decided to wrap the async handler in conversionController.js with asyncHandler. In addition, I decided to store the async handler function in a utilities folder, that way different files can all use the same async handler function. Another alternative I considered was to have the async handler show up in multiple places, but this is code duplication and bad practice, especially if we want to make a change to the async handler function. The shipped version is better because it makes errors observable, it doesn't depend on specific status codes, and it prevents problems related to Express's rejected promises, which aren't thrown synchronously.
-Sprint 3: One decision I made was to convert the form in index.ejs to HTMX, by adding an HTMX script to <head> and modifying the form element to have hx-\* attributes. One alternative is to change only the #result or #errorMessage part, and not the entire form to be HTMX. The version I shipped is better now because now we can replace some of the functionality of app.js with HTMX in index.ejs, and we don't need the original handler's javascript to validate the interaction.
-Sprint 4: One decision I made was for the health check (/health) to only check database connectivity and report a binary enum status code (either up or degraded), instead of returning a generic 200 status code we return a specific 503 HTTP status code when the database isn't up. One credible alternative would be to always return a 200 status code and include more details in the response body, such as information about whether the databse is up or down. However, the shipped version is better because without a database we can't do that much, so we define health as the database up and runnING. What the alternative (always return a 200 status cod eeven if the catabase is down) would mean developers need to manually read the response body to see if the database is running or not, and we would still report good health even if our MongoDB isn't running properly.

Hasanat Ashraf:

- Sprint 4: One design decision I made was to check whether a conversion ID is valid before querying MongoDB in the conversion repository. Another option I considered was letting Mongoose throw a CastError and handling it in the controller. Checking the ID in the repository is better for our application because it keeps database-specific validation in one place and allows invalid IDs to be handled consistently. The alternative would require additional error handling in the controllers and could result in a 500 error instead of a 404 response if the error was not handled correctly.

Signed: Hasanat Ashraf

## System Architecture

```mermaid
flowchart TD
    A["Browser: EJS views and public/app.js"] --> B["server.js: Express"]

    B --> C["express-session: signed sid cookie"]
    C --> D["routes/pageRoutes.js: requireLogin"]
    C --> E["routes/authRoutes.js"]
    C --> F["routes/conversionRoutes.js: requireApi login guard"]

    D --> G["controllers/pageController.js"]
    G --> A

    E --> H["controllers/authController.js"]
    H --> I["services/authService.js: bcrypt"]
    I --> J["repositories/userRepository.js"]
    J --> K["User model"]

    F --> L["controllers/conversionController.js"]
    L --> M["services/conversionService.js: loadOwned and isOwnerOrAdmin"]
    M --> N["repositories/conversionRepository.js"]
    M --> O["backend/converter.py"]
    N --> P["Conversion model"]

    K --> Q["MongoDB"]
    P --> Q
    B --> R["db.js: database connection"]
    R --> Q

    B --> S["GET /health"]
    S --> R

    D --> T["middleware/auth.js"]
    F --> T
    T --> J
```

The authentication middleware checks the signed session before
allowing access to protected routes. The conversion service checks
whether the current user owns a conversion or is an administrator
before allowing updates or deletions. The User and Conversion
Mongoose models are defined inside their respective repositories.

## Health Check

With the server running, use:

    curl -i http://localhost:3000/health

The endpoint returns HTTP 200 with status UP when MongoDB is
connected. If the database becomes disconnected while the server
is running, it returns HTTP 503 with status DEGRADED.
The response also includes uptime and a timestamp.

## Testing Authorization

1. Sign up with two different member accounts.
2. Log in as the first user and create a conversion.
3. Record the ID of that conversion.
4. Log in as the second user in a separate browser session.
5. Send PATCH and DELETE requests for the first user's conversion.
6. Both requests should return HTTP 403 and leave the record unchanged.
7. Repeat as the owner or an administrator. The requests should succeed.
8. Log out and repeat the requests. They should return HTTP 401.

Signed server-side sessions are used so the application can maintain
login state without trusting user IDs or roles submitted by the client.

## Accessibility Audit

- Keyboard navigation: Native buttons, links and form controls
  support Tab, Shift+Tab, Enter and Space.
- Labels: The language, source code, username and password
  fields have associated labels. Delete buttons have an
  aria-label, and error messages use role="alert".
- Contrast: The interface uses dark text on light backgrounds
  and light text on dark backgrounds.
- Focus: Deleting a conversion previously caused focus to
  return to the page body. Focus now moves to a remaining
  delete button or the history list when it becomes empty.

### How to Test

1. Navigate through the page using only the keyboard.
2. Check that each form field has an accessible name.
3. Use browser developer tools to check text contrast.
4. Create two conversions and delete one using the keyboard.
5. Verify that focus moves to a remaining delete button.
6. Delete the final conversion and verify that focus moves
   to the history list.

Manual browser verification is still required.
