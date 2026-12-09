<script setup>
import { ref, onMounted, computed } from 'vue'
import { supabase } from './lib/supabase'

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
const favourites = ref([]);
const showFavourites = ref(false);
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
  const cachedMuscles = localStorage.getItem('muscleGroups');

  if(cachedMuscles){
    muscleGroups.value = JSON.parse(cachedMuscles);
    return;
  }

  const data = await fetchAPI('muscle-groups')
  muscleGroups.value = data;
  /* console.log('Muscle Groups:', data); */

  localStorage.setItem('muscleGroups', JSON.stringify(data));
}

// Fetch Equipment
async function fetchEquipment() {
  const cachedEquipment = localStorage.getItem('equipment');

  if(cachedEquipment){
    equipmentOptions.value = JSON.parse(cachedEquipment);
    return;
  }
  const data = await fetchAPI('equipment');
  equipmentOptions.value = data;
  /* console.log('equipment', data); */

  localStorage.setItem('equipment', JSON.stringify(data));
}

// Fetch Categories
async function fetchCategories() {
  const cachedCategories = localStorage.getItem('categories');

  if(cachedCategories){
    categories.value = JSON.parse(cachedCategories);
    return;
  }

  const data = await fetchAPI('categories');
  categories.value = data;
  /* console.log('categories', data); */

  localStorage.setItem('categories', JSON.stringify(data));
}

// Fetch Exercises
async function fetchExercises(){
  /* const cachedExercises = localStorage.getItem('startingExercises');

  if(cachedExercises){
    console.log("loaded starting exercises from cache")
    exercises.value = JSON.parse(cachedExercises);
    return;
  } */
  const data = await fetchAPI('exercises/search');
  exercises.value = data.results;
  
  /* console.log("fetched starting exercises from API")

  localStorage.setItem('startingExercises', JSON.stringify(data)); */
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
// FILTER RESULTS FROM fetchExercises()
const filteredExercises = computed(() => {
  return exercises.value.filter(exercise => {
    /* const matchesSearch = searchQuery.value === '' || 
      exercise.name.toLowerCase()
        .includes(searchQuery.value.toLowerCase()); */
    const matchesMuscle = selectedMuscle.value === '' ||
      exercise.primaryGroups?.includes(selectedMuscle.value);

    const matchesEquipment = selectedEquipment.value === '' ||
      exercise.equipment === selectedEquipment.value;

    const matchesCategory = selectedCategory.value === '' ||
      exercise.category === selectedCategory.value;

    return (
      /* matchesSearch && */
      matchesMuscle &&
      matchesEquipment &&
      matchesCategory
    );
  });
});


//SEARCH EXERCISES 
async function searchExercises() {
  try {
    // Add filtering functionality to our exercise fetch
    // [] if a filter is selected, add it to the search query
    const searchBar = searchQuery.value.trim();
    const params = new URLSearchParams({
      /* limit: 20,
      offset: 0,
      muscleRole: "target",
      sort: "relevance",
      include: "default",
      group: false,
      suggest: false,
      facets: false, */
    });
  
    if(searchBar){
      params.append("query", searchBar);
      console.log("searchBar inputted");
    }
    if(selectedMuscle.value){
      params.append("bodyPart", selectedMuscle.value);
      console.log("muscle filter selected");
    }
    if(selectedEquipment.value){
      params.append("equipment", selectedEquipment.value);
      console.log("equipment filter selected");
    }
    if(selectedCategory.value){
      params.append("category", selectedCategory.value);
      console.log("category filter selected");
    }
    

    const data = await fetchAPI(
      `exercises/search?${params.toString()}`
    );

    console.log("Search Query:", params.toString());
    console.log("full API Response:", data);

    exercises.value = data.results;
    exerciseSuggestions.value = [];
    console.log("Search Results:", exercises.value);

  } catch (err) {
    console.error("Search failed:", err);
  }
}

//WHEN SEARCHING...SUGGEST EXERCISES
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
    console.error('Error fetching suggestions:', err);
    exerciseSuggestions.value = [];}

  /* Would Be Nice
    [] lazy load more exercises
    [] prevent 1 character from fetching suggestions
  */
}

function removeFilter(filterType) {
  if (filterType === 'muscle') {
    selectedMuscle.value = '';
  }

  if (filterType === 'equipment') {
    selectedEquipment.value = '';
  }

  if (filterType === 'category') {
    selectedCategory.value = '';
  }

  searchExercises();

} 

// DELAY SEARCH SUGGESTIONS
function debounceSearch() {

  clearTimeout(searchTimer);

  searchTimer = setTimeout(() => {
    suggestExercises();
  }, 500);

}

// SELECT EXERCISE FROM SUGGESTIONS
async function selectExercise(exercise){
  clearTimeout(searchTimer);
  searchQuery.value = "";
  exerciseSuggestions.value = [];
   try {
    const data = await fetchAPI (
      'exercises/' + exercise.slug
    );
    /* console.log('Selected Exercise:', data); */
    selectedExercise.value = data;
   } catch (err) {
    console.error('Error selecting exercise:', err);
   }
}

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

/* FAVOURITES */
/* Add Exercise To Favourites table in supabase */
async function addToFavs(exercise){
  const {data, error} = await supabase 
    .from("favourites")
    .insert({
      exercise_id: exercise.slug,
      exercise_name: exercise.name
  })
  /* console.log(exercise);
  console.log("data", data);
  console.log("error", error); */
  loadFavourites();
}

/* Load Favourites Table from supabase */
async function loadFavourites() {
  const {data, error} = await supabase 
    .from("favourites")
    .select("*");
  
  console.log("DATA", data)

  favourites.value = data;
}

/* Remove favourite from favourites */
async function removeFromFavs(favourite){
  try{
    await supabase 
      .from("favourites")
      .delete()
      .eq('id', favourite.id);

    await loadFavourites();
  } catch(error) {
    console.error(error)
  }
}


onMounted(()=>{
  loadFilters();
  loadFavourites();
})

</script>

<template>
<div id="page">
  
  <!-- loading message -->
  <p v-if="loading" class="loading-message">
  Loading exercises...
</p>
  
  
  <!-- ERROR MESSAGE -->
<div v-else-if="error" class="error-message">
  <h2>Something went wrong</h2>
  <p>Unable to load exercises. Please try again later.</p>
  <p>{{ error }}</p>
</div>
  
  <div v-else id="dynamic-content">
    
    <div id="header">
      <div id="branding">
        <div class="brand-logo">
          <span class="brand-icon">🏋️‍♂️</span>
          <h1>FITNESS.</h1>
        </div>
      

           <button type="button" id="favsToggle" @click="showFavourites = !showFavourites"> 🤍 My Favourites
          </button>
        </div>
      <!-- hero content -->
       <div id="hero-content"> 
        <p class="tagline">YOUR TRAINING COMPANION</p>
        <h2>Find your next exercise.</h2>
       <p class="hero-description">Discover exercises that match your training goals.</p>
       </div>
       
      <!-- SEARCH BAR -->
      <div id="search-container">
        <!-- <label for="exercise-search">Search exercises: </label> -->

        <input type="text" id="exercise-search" placeholder="Search exercises..." autocomplete="off"
          v-model="searchQuery" @input="debounceSearch">

        <button type="button" @click="searchExercises">Search</button>

        <!-- Suggestions List -->
        <!-- <ul v-if="exerciseSuggestions.length">
          <li v-for="exercise in exerciseSuggestions" :key="exercise.id"> 
            <button type="button" @click="selectExercise(exercise)">{{ exercise.name }}</button> 
          </li>
        </ul> -->
    
        <!-- SUGGESTION LIST -->
        <ul id="search-suggestions"
          v-if="exerciseSuggestions.length"
        >
          <li v-for="exercise in exerciseSuggestions" :key="exercise.id">
            <button type="button" class="suggestion" @click="selectExercise(exercise)">{{ exercise.name }}</button> 
          </li>
        </ul>
      </div>
    

    <!-- FILTER SELECTIONS-->
    <div id="filter-selections">
      <!-- Muscles -->
      <div class="filter"> 
        <label for="muscle">Muscle Groups</label>
        <select id="muscle" class="selections"
          v-model="selectedMuscle"
          @change="searchExercises">

          <option value="">Muscle Group</option>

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
        <select id="equipment" class="selections" 
          v-model="selectedEquipment"
          @change="searchExercises"
          >
          <option value="">Equipment</option>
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
        <label for="category">Categories</label>

        <select id="category" class="selections"
          v-model="selectedCategory"
          @change="searchExercises"
        >

          <option value="">Category</option>

          <option 
            v-for="category in categories"
            :key="category.value"
            :value="category.value"
          >
            {{ category.value }}
          </option>

        </select>
      </div>
    </div>
    </div>

    <!-- FILTERS SELECTED -->
<div id="filters-selected">

  <button type="button"
    v-if="selectedMuscle"
    @click="removeFilter('muscle')">
    {{ selectedMuscle }} ×
  </button>

  <button type="button"
    v-if="selectedEquipment"
    @click="removeFilter('equipment')">
    {{ selectedEquipment }} ×
  </button>

  <button type="button"
    v-if="selectedCategory"
    @click="removeFilter('category')">
    {{ selectedCategory }} ×
  </button>

</div>

      <!-- Would Be Nice
        [] clicking button removes the filter 
        [] can add multiple filters
      -->
    </div>
       
       <aside v-if="showFavourites" id="favouritesSidebar">
        <h2>Favourite Exercises</h2>

        <ul id="favsList">
          <li v-for="favourite in favourites" 
          :key="favourite.exercise_id"
          >

          <h3>{{ favourite.exercise_name }}</h3>

          <button @click="removeFromFavs(favourite)">Remove</button>

          </li>
        </ul>
       </aside>

    <!-- SELECTED Exercise DETAILS -->
    <div v-if="selectedExercise" id="selected-exercise">
      <div class="selected-exercise-header">

      <h2>{{ selectedExercise.name }}</h2>

      <button type="button" class="add-favourite" @click="addToFavs(selectedExercise)">♡ Add to Favourites</button>
    </div>
  
      <div class="exercise-details">
        <p>Muscle: {{ selectedExercise.bodyPart }}</p>

        <p>Equipment: {{ selectedExercise.equipment }}</p>

        <p>Category: {{ selectedExercise.category }}</p>

        <p>Difficulty: {{ selectedExercise.difficulty }}</p>

        <p>Type: {{ selectedExercise.type }}</p>

        <p>Force: {{ selectedExercise.force }}</p>
      </div>

      <h3>Description</h3>

      <p>{{ selectedExercise.description }}</p>



    </div>

    <!-- EXERCISES -->
    <!--results heading -->
    <div class="results-heading">
      <h2>Explore Exercises</h2>
      <p class="results-count">{{ exercises.length }} exercise found</p>
    </div>

    <!-- NO RESULTS MESSAGE -->
<div v-if="exercises.length === 0" class="no-results">
  <h2>No exercises found</h2>
  <p>Try a different search or adjust your filters.</p>
</div>

    <div v-else id="exercise-grid">

    <div class="exercise-card"
      v-for="exercise in exercises"
      :key="exercise.id"
      @click="selectExercise(exercise)"
    >

    <div class="exercise-icon">
      🏋️‍♂️
    </div>


      <h2>{{ exercise.name }}</h2>
      <div class="exercise-details">
        <p>Muscle: {{ exercise.bodyPart }}</p>
        <p>Equipment: {{ exercise.equipment }}</p>
        <p>Category: {{ exercise.category }}</p>
      </div>
      <button type="button" class="view-exercise" @click.stop="selectExercise(exercise)">
        <span>View exercise</span>
        <span>→</span>
      </button>

    </div>
  </div>
</div>

</template>

<!-- <style scoped>
/* LARGE SCREENS */

  /*------------- Header */
  #header{
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
  #search-container{
    padding: 0.5rem;
  }
  #exercise-search{
    margin-right: 0.5rem;
  }
  #search-suggestions{
    list-style: none;
    margin-top: 0;
    background: rgba(255, 255, 255,0.5);
    padding: 0.25rem;
    position: absolute;
    border-radius: 0 0 0.5rem 0.5rem;
  }
  .suggestion{
    text-align: left;
    background: none;
    border: none;
    padding: 0.25rem 0.5rem 0.25rem 0.5rem;
    display: block;
    width: 100%;

  }
  .suggestion:hover{
    background: rgba(174, 174, 174, 0.5);
    border-radius: 0.5rem;
  }
  /* ----------- Selected Exercise */
  #selected-exercise{
    background: #568c37;
    padding: 1rem;
    border-radius: 1rem;
  }
  .exercise-details{
    display: flex;
  }
  /* ----------- All fetchExercises() */
  .exercise-card{
    background: #d4f53c;
    border-radius: 1rem;
    margin: 0.5rem;
    padding: 1rem;

    h3{margin: 0;}
  }
  .exercise-categories{
    display: flex;
    justify-content: space-between;
  }
  .bold{font-weight: bold;}
  
  /* LARGE SCREENS */

  /* MEDIUM SCREENS */

  /* SMALL SCREENS*/

</style> -->
