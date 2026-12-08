<script setup>
import { ref, onMounted, computed } from 'vue'

// API DATA FETCHING

// Search Status
const loading = ref(true)
const error = ref(null)

// API Data
// filter options
const muscleGroups = ref([]);
const equipmentOptions = ref([]);
const categories = ref([]);
//exercises
const exercises = ref([]);
const exerciseSuggestions = ref([]);
const selectedExercise = ref(null);
//Search debounce timer
let searchTimer = null;

// Data for GymFit API
const searchQuery = ref('');
const suggestions = ref([]);
const selectedMuscle = ref('');
const selectedEquipment = ref('');
const selectedCategory = ref('');


// Reusable API function
async function fetchAPI(endpoint) {
  const response = await fetch(`/api/v2/${endpoint}`);

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();
  return data;
}

//Fetch Muscle groups
async function fetchMuscleGroups() {
  const data = await fetchAPI('muscle-groups')
  muscleGroups.value = data;
  console.log('Muscle Groups:', data);
}

// Fetch Equipment
async function fetchEquipment() {
  const data = await fetchAPI('equipment');
  equipmentOptions.value = data;
  console.log('equipment', data);
}

// Fetch Categories
async function fetchCategories() {
  const data = await fetchAPI('categories');
  categories.value = data;
  console.log('categories', data)
}

// Fetch Exercises
async function fetchExercises(){
  const data = await fetchAPI('exercises/search');
  exercises.value = data.results
  console.log('Exercises:', exercises.value)
  //inspect the first exercise
  console.log('Single Exercise:', data.results[0]);
}

//LOAD FETCH DATA
async function loadFilters() {

  loading.value = true;
  error.value = null;

  try {

    await fetchMuscleGroups();
    await fetchEquipment();
    await fetchCategories();
    await fetchExercises();

  } catch (err) {
    error.value = err.message;
    console.error(err);

  } finally {

    loading.value = false;

  }
}
// FILTER EXERCISES
const filteredExercises = computed(() => {
  return exercises.value.filter(exercise => {

    const matchesMuscle = selectedMuscle.value === '' ||
  exercise.bodyPart === selectedMuscle.value;

    const matchesEquipment = selectedEquipment.value === '' ||
      exercise.equipment === selectedEquipment.value;

    const matchesCategory = selectedCategory.value === '' ||
      exercise.category === selectedCategory.value;

    return (
      matchesMuscle &&
      matchesEquipment &&
      matchesCategory
    );
  });
});


//SEARCH EXERCISES 
// search exercises using the gymFit API
async function searchExercises() {
  const query = searchQuery.value.trim();

  try {
    const data = await fetchAPI(
  `exercises/search?query=${encodeURIComponent(query)}&limit=20&offset=0&muscleRole=target&sort=relevance&include=default&group=false&suggest=false&facets=false`
);
    console.log("Search Query:", query);
    console.log("full API Response:", data);

    exercises.value = data.results;
    exerciseSuggestions.value = [];
    console.log("Search Results:", exercises.value);
  } catch (err) {
    console.error("Search failed:", err);
  }
}
// delay search suggestions
function debounceSearch() {

  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    suggestExercises();
  }, 500);

}
// select an exercise from the suggestions 
async function selectExercise(exercise){
  clearTimeout(searchTimer);
  searchQuery.value = exercise.name;
  exerciseSuggestions.value = [];
   try {
    const data = await fetchAPI (
      'exercises/' + exercise.slug
    );
    console.log('Selected Exercise:', data);
    selectedExercise.value = data;
   } catch (err) {
    console.error('Error selecting exercise:', err);
   }
}
// using the search bar
async function suggestExercises(){
  const query = searchQuery.value.toLowerCase().trim();

  //clear suggestions if fewer than 2 characters
  if (query.length < 2) {
    exerciseSuggestions.value = [];
    return;
  } try {

    const encodedQuery = encodeURIComponent(query);

    const data = await fetchAPI(
      `exercises/suggest?q=${encodedQuery}&limit=8`
    );

      exerciseSuggestions.value = data.results;
      console.log('Suggested Exercises:', data);
      console.log('Single Suggestion:', data.results[0]);
  } catch (err) {
    console.error('Errorfetching suggestions:', err);
    exerciseSuggestions.value = [];}

  /* Would Be Nice
    [] lazy load more exercises
  */

}

// using filters



// search suggestions
function searchOptions() {
  const query = searchQuery.value.toLowerCase().trim();

  suggestions.value = [];

  if(query === '') {
    return;
  }

  //search muscle groups 
  muscleGroups.value.forEach(function(muscle) {

    if (muscle.name.toLowerCase().includes(query)) {

      suggestions.value.push({
        name: muscle.name,
        type: 'Muscle Group'
      });
    }
});

// Search equipment
  equipmentOptions.value.forEach(function(equipment) {

    if (equipment.value.toLowerCase().includes(query)) {

      suggestions.value.push({
        name: equipment.value,
        type: 'Equipment'
      });

    }

  });

categories.value.forEach(function(category) {

  if (category.value.toLowerCase().includes(query)) {

    suggestions.value.push({
      name: category.value,
      type: 'Category'
    });
  }
  });
console.log('Search:', query, JSON.stringify(suggestions.value));
}

onMounted(()=>{
  loadFilters()
})

</script>

<template>
  <h1>Fitness Widget</h1>

  <!-- loading message -->
  <p v-if="loading">Loading...</p>


  <p v-else-if="error">{{ error }}</p>

  <div v-else class="search-filters">

    <!-- SEARCH BAR -->
    <div class="search-container">

      <label for="exercise-search">Search exercise</label>

      <input type="text" id="exercise-search" placeholder="Search exercises..." autocomplete="off"
        v-model="searchQuery" @input="debounceSearch">

      <button type="button" @click="searchExercises">Search</button>

    </div>
    <!-- Suggestions List -->
    <ul v-if="exerciseSuggestions.length">
      <li v-for="exercise in exerciseSuggestions" :key="exercise.id"> <button type="button" @click="selectExercise(exercise)">{{ exercise.name }}</button> 
      </li>
    </ul>

    <!-- FILTERS-->
    <!-- Muscles -->
    <div class="filter"> 
      <label for="muscle">Muscle Group</label>

        <select id="muscle" v-model="selectedMuscle">

          <option value="">All Muscle Groups</option>

          <option
            v-for="muscle in muscleGroups"
            :key="muscle.id"
            :value="muscle.name"
          >
            {{ muscle.name }}
          </option>

        </select>
    </div>

    <!-- Equipment -->
    <div class="filter">
      <label for="equipment">Equipment</label>
      <select id="equipment" v-model="selectedEquipment">
        <option value="">All equipment</option>
        <option 
          v-for="equipment in equipmentOptions"
          :key="equipment.value"
          :value="equipment.value"
        >
         {{ equipment.value }}
        </option>
      </select>
    </div>

    <!-- Categories -->
    <div class="filter">
      <label for="category">Category</label>

      <select id="category" v-model="selectedCategory">

        <option value="">All Catgeories</option>

        <option 
          v-for="category in categories"
          :key="category.value"
          :value="category.value"
        >
          {{ category.value }}
        </option>

      </select>
    </div>

    <!-- Filter Selections -->
    <div>
      <button>{{ selectedMuscle }}</button>
      <button>{{ selectedEquipment }}</button>
      <button>{{ selectedCategory }}</button>

      <!-- Would Be Nice
        [] clicking button removes the filter 
        [] can add multiple filters
      -->
    </div>

  </div>
  <!-- Selected Exercise details -->
  <div v-if="selectedExercise" class="selected-exercise">
   <h2>{{ selectedExercise.name }}</h2>

  <p>Muscle: {{ selectedExercise.bodyPart }}</p>

  <p>Equipment: {{ selectedExercise.equipment }}</p>

  <p>Category: {{ selectedExercise.category }}</p>

  <p>Difficulty: {{ selectedExercise.difficulty }}</p>

  <p>Type: {{ selectedExercise.type }}</p>

  <p>Force: {{ selectedExercise.force }}</p>

  <h3>Description</h3>

  <p>{{ selectedExercise.description }}</p>

</div>

  <!-- EXERCISES -->
  <div
  class="exercise-card"
  v-for="exercise in filteredExercises"
  :key="exercise.id"
>
    <h3>{{ exercise.name }}</h3>
    <p>Muscle: {{ exercise.bodyPart }}</p>
    <p>Equipment: {{ exercise.equipment }}</p>
    <p>Category: {{ exercise.category }}</p>

    <button type="button" @click="selectExercise(exercise)"> View Details</button>
  </div>

</template>
<style scoped>

</style>
