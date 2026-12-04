<script setup>
import { ref, onMounted } from 'vue'

// API Data Fetching
const base_url = ref("https://api.gymfit-api.com/v2")
/* const api_key = import.meta.env.VITE_API_KEY */
const exercise = ref(null)

const loading = ref(true)
const error = ref(null)

// Fetch excersise data from GymFit API
const searchQuery = ref('');
const selectMuscle = ref('');
const selectEquipment = ref('');
const selectedCategory = ref('');
const selectedDifficulty = ref('');

// API filter options
const muscleGroups = ref([]);
const equipmentOptions = ref([]);
const categories = ref([]);

// search status
const isLoading = ref(false);
const errorMessage = ref('');
const hasSearched = ref(false);

let searchTimer;
let suggestionRequest = 0;

// Create reusable API function
async function fetchAPI(endpoint) {

  const response = await fetch(`/api/v2/${endpoint}`);

  if (!response.ok) {
    throw new Error(`API error: ${response.status}`);
  }

  const data = await response.json();

  return data;
}

async function fetchMuscleGroups() {
  const data = await fetchAPI('muscle-groups')

  muscleGroups.value = data;

  console.log('Muscle Groups:', data);
}

async function fetchEquipment() {
  const data = await fetchAPI('equipment');

  equipmentOptions.value = data;

  console.log('equipment', data);
}

async function fetchCategories() {
  const data = await fetchAPI('categories');

  categories.value = data;

  console.log('categories', data)
}

//load all search filters
async function loadFilters() {

  loading.value = true;
  error.value = null;

  try {

    await fetchMuscleGroups();
    await fetchEquipment();
    await fetchCategories();

  } catch (err) {
    error.value = err.message;
    console.error(err);

  } finally {

    loading.value = false;

  }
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

  <!-- search filters-->
  <div  class="filter"> 
    <label for="muscle">Muscle Group</label>

      <select id="muscle" v-model="selectMuscle">

        <option value="">All Muscle Groups</option>

        <option
          v-for="muscle in muscleGroups"
          :key="muscle.id"
          :value="muscle.name"
        >
          {{ muscle.name }}
        </option>

      </select>

      <p>Selected Muscle: {{ selectMuscle }}</p>
  </div>

  <div class="filter">
  <!-- equipment -->
  <select id="equipment" v-model="selectEquipment">

  <label for="equipment">Equipment</label>

  <option value="">All equipment</option>

  <option 
    v-for="equipment in equipmentOptions"
    :key="equipment.value"
    :value="equipment"
  >
  {{ equipment.value }}
  </option>

</select>

<p>Selected Equipment: {{ selectEquipment }}</p>

</div>

<!-- category filters -->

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

  <p>Selected category: {{ selectedCategory }}</p>
</div>

</div>
</template>
<style scoped>

</style>
