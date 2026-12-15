# Find Your Exercises
An application that lets users search for exercises; filter by muscle group, equipment, and categories; view detailed exercise information; and save favourite exercises.

## Features
* Search Exercises - typing in search bar suggestions options
* Filter exercises by muscle group, equipment, and category - filtering options locally cached 
* Select an exercise for a detailed view with more information
* Favourite selected exercises
* Remove exercises from favourites
* Responsive User Interface

## Technologies
* Vue 3 in Vite
* Supabase
* Gymfit API

## Guidance
When mounted, the app immediately fetches information from the API to populate the filtering selections and to show 20 exercise cards. This pushed us past our free tier limits from gymfit API. For this reason, the filtering selections for Group Muscles, Equipment, and Categories were cached to the browser's local storage to reduce the amount of request being sent.

# Integrating Workflow
We added a github action workflow to automate updates to our node packages

## Steps

1. Checkout - download our vue.js repo onto the runner
2. Setup node.js with the version we used (24) onto the runner
3. Install dependecies
4. Update depedencies

## Integration Process
To integrate the emerging tool, we went through github's skills-hello-github-actions repo to understand the process and further researched the specifics for what we wanted our github action to accomplish. We used the latest version for both the checkout action and the setup-node action, verifying the version of node we worked with to create this app. The addition of workflow_dispatch allowed us to manually test our workflow, this signalled an issue with the outdated step which we removed to simplify the process.
We ran into a challenge accessing our API throughout our build. To solve the issue locally a server proxy was added to solve a security issue with CORS, however to deploy our app through vercel we had to revert to the original set up. This became problematic when trying to test our servers locally once more.

## Reflective Analysis
This workflow automates updates our node packages which helps keep the app up to date and reduces the amount of work required to maintain the app. We tested the workflow and it succesfully runs, but it could be improved by having it commit the updates.

## Instructions
To run the widget locally, you'll need to install dependencies and include an environment file with all the keys and urls required for our application (supabase and gymfit). For this reason we suggest you don't run the file locally and instead visit the deployed application at https://fitness-widget-five.vercel.app/

# Set Up

The following template should help get you started developing with Vue 3 in Vite.

## Recommended IDE Setup

[VS Code](https://code.visualstudio.com/) + [Vue (Official)](https://marketplace.visualstudio.com/items?itemName=Vue.volar) (and disable Vetur).

## Recommended Browser Setup

- Chromium-based browsers (Chrome, Edge, Brave, etc.):
  - [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd)
  - [Turn on Custom Object Formatter in Chrome DevTools](http://bit.ly/object-formatters)
- Firefox:
  - [Vue.js devtools](https://addons.mozilla.org/en-US/firefox/addon/vue-js-devtools/)
  - [Turn on Custom Object Formatter in Firefox DevTools](https://fxdx.dev/firefox-devtools-custom-object-formatters/)

## Customize configuration

See [Vite Configuration Reference](https://vite.dev/config/).

## Project Setup

```sh
npm install
```

### Compile and Hot-Reload for Development

```sh
npm run dev
```

### Compile and Minify for Production

```sh
npm run build
```
