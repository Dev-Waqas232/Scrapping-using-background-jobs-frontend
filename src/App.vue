<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from 'vue-toastification'

const toast = useToast()
const inputMode = ref<'url' | 'pdf'>('url')
const urlInput = ref('')
const selectedFile = ref<File | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)

const isValidUrl = (url: string): boolean => {
  try {
    const urlObj = new URL(url)
    return urlObj.protocol === 'http:' || urlObj.protocol === 'https:'
  } catch {
    return false
  }
}

const handleFileSelect = (event: Event) => {
  const target = event.target as HTMLInputElement
  if (target.files && target.files[0]) {
    const file = target.files[0]

    if (file.type !== 'application/pdf') {
      toast.error('Please select a valid PDF file')
      target.value = ''
      return
    }

    const maxSize = 10 * 1024 * 1024
    if (file.size > maxSize) {
      toast.error('File size must be less than 10MB')
      target.value = ''
      return
    }

    selectedFile.value = file
  }
}

const handleSubmit = () => {
  if (inputMode.value === 'url') {
    if (!urlInput.value.trim()) {
      toast.error('Please enter a URL')
      return
    }

    if (!isValidUrl(urlInput.value.trim())) {
      toast.error('Please enter a valid URL (must start with http:// or https://)')
      return
    }

    console.log('Submitting URL:', urlInput.value)
    toast.success('URL submitted successfully!')
    // TODO: Handle URL submission

  } else if (inputMode.value === 'pdf') {
    if (!selectedFile.value) {
      toast.error('Please select a PDF file')
      return
    }

    console.log('Submitting PDF:', selectedFile.value.name)
    // TODO: Handle PDF submission
  }
}

const triggerFileInput = () => {
  fileInputRef.value?.click()
}

const removeFile = () => {
  selectedFile.value = null
  if (fileInputRef.value) {
    fileInputRef.value.value = ''
  }
}
</script>

<template>
  <div class="min-h-screen flex flex-col items-center justify-between px-6 py-12"
    style="background: radial-gradient(ellipse at center, #0d1514 0%, #080d0c 45%, #050706 100%);">
    <div class="flex-1 flex flex-col items-center justify-center max-w-4xl w-full">
      <h1
        class="text-6xl md:text-7xl font-bold text-center mb-6 bg-gradient-to-r from-orange-400 via-amber-500 to-orange-600 bg-clip-text text-transparent animate-gradient animate-heading-move ">
        Content Scraper
      </h1>
      <p class="text-gray-400 text-lg md:text-xl text-center max-w-2xl">
        Extract and analyze content from URLs or PDF documents with ease
      </p>
    </div>

    <div class="w-full max-w-3xl mb-8">
      <div class="flex justify-center mb-6">
        <div class="bg-gray-800/50 backdrop-blur-sm rounded-full p-1 flex gap-1">
          <button @click="inputMode = 'url'" :class="[
            'px-6 py-2.5 rounded-full font-medium transition-all duration-300',
            inputMode === 'url'
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/50'
              : 'text-gray-400 hover:text-gray-200'
          ]">
            <span class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
              </svg>
              URL
            </span>
          </button>
          <button @click="inputMode = 'pdf'" :class="[
            'px-6 py-2.5 rounded-full font-medium transition-all duration-300',
            inputMode === 'pdf'
              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/50'
              : 'text-gray-400 hover:text-gray-200'
          ]">
            <span class="flex items-center gap-2">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                  d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
              </svg>
              PDF
            </span>
          </button>
        </div>
      </div>

      <div class="relative">
        <div class="bg-gray-800/50 backdrop-blur-sm rounded-full border border-gray-700/50 shadow-2xl overflow-hidden">
          <div v-if="inputMode === 'url'" class="flex items-center gap-3 p-3">
            <div class="flex-1">
              <input v-model="urlInput" type="url" placeholder="Enter a URL to scrape..."
                class="w-full bg-transparent text-white placeholder-gray-500 focus:outline-none text-base py-1 px-3"
                @keyup.enter="handleSubmit" />
            </div>
            <button @click="handleSubmit" :disabled="!urlInput.trim()"
              class="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white rounded-full px-5 py-2.5 font-medium transition-all duration-300 shadow-lg hover:shadow-orange-500/50 disabled:shadow-none">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
              </svg>
            </button>
          </div>

          <div v-else class="p-3">
            <input ref="fileInputRef" type="file" accept=".pdf" @change="handleFileSelect" class="hidden" />

            <div v-if="!selectedFile" class="flex items-center gap-3">
              <button @click="triggerFileInput"
                class="flex-1 flex items-center justify-center gap-3 py-3 px-6 border-2 border-dashed border-gray-600 hover:border-orange-500 rounded-full transition-all duration-300 group">
                <svg class="w-7 h-7 text-gray-500 group-hover:text-orange-500 transition-colors" fill="none"
                  stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                </svg>
                <div class="text-left">
                  <p class="text-white font-medium text-sm">Click to upload PDF</p>
                  <p class="text-gray-500 text-xs">Max 10MB</p>
                </div>
              </button>
            </div>

            <div v-else class="flex items-center gap-3">
              <div class="flex-1 flex items-center gap-3 bg-gray-700/50 rounded-full px-4 py-2">
                <svg class="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                </svg>
                <div class="flex-1 min-w-0">
                  <p class="text-white font-medium truncate text-sm">{{ selectedFile.name }}</p>
                  <p class="text-gray-400 text-xs">{{ (selectedFile.size / 1024).toFixed(2) }} KB</p>
                </div>
                <button @click="removeFile" class="text-gray-400 hover:text-red-500 transition-colors">
                  <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              </div>
              <button @click="handleSubmit"
                class="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-full px-8 py-4 font-medium transition-all duration-300 shadow-lg hover:shadow-orange-500/50">
                <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
              </button>
            </div>
          </div>
        </div>

        <p class="text-center text-gray-500 text-sm mt-4">
          {{ inputMode === 'url'
            ? 'Enter a valid URL and press Enter or click the arrow' : 'Upload a PDF file to scrape content' }}
        </p>
      </div>
    </div>
  </div>
</template>

<style>
@keyframes gradient {

  0%,
  100% {
    background-position: 0% 50%;
  }

  50% {
    background-position: 100% 50%;
  }
}

.animate-gradient {
  background-size: 200% 200%;
  animation: gradient 3s ease infinite;
}

@keyframes heading-move {

  0%,
  100% {
    transform: translateY(0);
  }

  50% {
    transform: translateY(-10px);
  }
}

.animate-heading-move {
  animation: heading-move 5s ease-in-out infinite;
}
</style>
