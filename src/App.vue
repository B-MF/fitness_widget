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

// create reusabel API function 
async function fetchAPI(endpoint) {
  try{
    const response = await fetch(`/api/v2/exercises/squat-barbell`);
    
    if (!response.ok) {
      throw new Error('API error: ${response.status}')
    }
    exercise.value = await response.json()


  } catch(error) {
    /* console.error(error) */
    throw error

  } finally {
    loading.value = false
  }
}

onMounted(()=>{
  fetchAPI()
})

</script>

<template>
  <h1>Fitness Widget</h1>
  <p v-if="loading">Loading...</p>
  <p v-else-if="error">{{ error }}</p>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>
  <p>{{ exercise }}</p>
</template>

<style scoped>

</style>
