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

    const matchesSearch = searchQuery.value === '' || 
      exercise.name.toLowerCase()
        .includes(searchQuery.value.toLowerCase());

    const matchesMuscle = selectedMuscle.value === '' ||
      exercise.muscle_group === selectedMuscle.value;

    const matchesEquipment = selectedEquipment.value === '' ||
      exercise.equipment === selectedEquipment.value;

    const matchesCategory = selectedCategory.value === '' ||
      exercise.category === selectedCategory.value;

    return (
      matchesSearch &&
      matchesMuscle &&
      matchesEquipment &&
      matchesCategory
    );
  });
});


//SEARCHING... SUGGEST EXERCISES 
// using the search bar:
async function suggestExercises(){
  const query = searchQuery.value.toLowerCase().trim();

  const data = await fetchAPI(`exercises/suggest?q=${query}&limit=8`);
  console.log("suggestedExercise", data)
  exerciseSuggestions.value = data.results

  /* Would Be Nice
    [] lazy load more exercises
    [] prevent 1 character input error
  */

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
        v-model="searchQuery" @input="suggestExercises">

      <button type="button">Search</button>

    </div>

    <!-- SUGGESTION LIST-->
    <ul v-if="exerciseSuggestions.length">
      <li v-for="exercise in exerciseSuggestions" :key="exercise.id">
        {{ exercise.name }}
      </li>
    </ul>

    <!-- FILTER SELECTION-->
     <div id="filter-selections">
      <!-- Muscles -->
      <div class="filter"> 
        <label for="muscle">Muscle Group</label>
        <select id="muscle" class="selections" v-model="selectedMuscle">

          <option value="">Select Muscle Group</option>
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
        <select id="equipment" class="selections" v-model="selectedEquipment">

          <option value="">Select Equipment</option>
          <option 
            v-for="equipment in equipmentOptions"
            :key="equipment.value"
            :value="equipment.value"
          >
          {{ equipment.value }}
          </option>

        </select>
      </div>
      
    </div>

    <!-- Categories -->
    <div class="filter">
      <label for="category">Category</label>
      <select id="category"  class="selections" v-model="selectedCategory">

        <option value="">Select Category</option>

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
    <div id="filters">
      
      <button v-if="selectedMuscle" >{{ selectedMuscle }}</button>
      <button v-if="selectedEquipment">{{ selectedEquipment }}</button>
      <button v-if="selectedCategory">{{ selectedCategory }}</button>

      <!-- Would Be Nice
        [] clicking button removes the filter 
        [] can add multiple filters
      -->
    </div>

  </div>

  <!-- EXERCISES -->
  <div class="exercise-card" v-for="exercise in exercises">
    <h3>{{ exercise.name }}</h3>
    <div class="exercise-categories">
      <p><span class="bold">Muscle:</span> {{ exercise.bodyPart }}</p>
      <p><span class="bold">Equipment:</span> {{ exercise.equipment }}</p>
      <p><span class="bold">Category:</span> {{ exercise.category }}</p>
    </div>
  </div>

</template>
<style scoped>
  /* BASE STYLING */
  body{
    background-color: var(--Dark-Gray);
  }

  /* GLOBAL STYLINGS*/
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

</style>
