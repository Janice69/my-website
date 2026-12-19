# Browser test: sign in to the admin area

## User story
As the site owner, I want to sign in at /admin, so that I can edit my portfolio.

## Before starting
- Signed in as: none (signed out)
- Test data: the server is started with a test `ADMIN_EMAIL` and `ADMIN_PASSWORD` (never the real ones)

## Steps
1. Go to http://localhost:3000
2. **Verify** the home page shows Janice's intro and at least one project
3. Take a screenshot of the home page
4. Go to http://localhost:3000/admin
5. Sign in with a wrong password and **verify** an error message appears
6. Sign in with the test email and password
7. **Verify** the editor shows the About text and the project list
8. Press Tab repeatedly and **verify** every button and field can be reached, with visible focus
9. Take a screenshot of the admin page

## Success criteria
- Wrong password is refused; right password signs in
- No errors in the browser console
- The admin page can be used with the keyboard alone
