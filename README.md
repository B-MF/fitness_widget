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
