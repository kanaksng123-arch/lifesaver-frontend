# Last-Minute Life Saver — Frontend

React app for the Last-Minute Life Saver project — built to help people stop missing deadlines by actually planning their day instead of just nagging them with reminders.

Live: https://lifesaver-frontend-gamma.vercel.app

Backend repo: https://github.com/kanaksng123-arch/lifesaver

> The backend runs on Render's free tier, so the first sign-in or data request after a period of inactivity can take about 50 seconds.

## What's in it

- Login/register
- Dashboard with an AI assistant panel (prioritize tasks, "what should I do right now", build a day plan — all powered by Gemini through the backend)
- Task manager with urgency badges that update based on how close the deadline is
- Habit tracker with streaks
- Analytics page with charts for completion rate and category breakdown

## Stack

React (Vite), React Router, Axios, Recharts, React Hot Toast. No CSS framework — custom dark theme styled inline.

## Running it locally

```bash
git clone https://github.com/kanaksng123-arch/lifesaver-frontend.git
cd lifesaver-frontend
npm install
npm run dev
```

Opens on `localhost:5173`. By default it points to the live backend — change the `baseURL` in `src/api/axios.js` to `http://localhost:8080` if you're running the backend locally too.

## Author

Kanak Singh — B.Tech EEE, BPIT (GGSIPU)
