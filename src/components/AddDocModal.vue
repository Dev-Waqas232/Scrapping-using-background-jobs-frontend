<script setup lang="ts">
import { ref } from 'vue'
import { useToast } from 'vue-toastification'
import { uploadDoc } from '../services/docs'
import { uploadUrl } from '../services/urls'
import { AxiosError } from 'axios'

const props = defineProps<{
  show: boolean
}>()

const emit = defineEmits<{
  close: []
  success: []
}>()

const toast = useToast()
const inputMode = ref<'url' | 'pdf'>('pdf')
const urlInput = ref('')
const selectedFile = ref<File | null>(null)
const fileInputRef = ref<HTMLInputElement | null>(null)
const isSubmitting = ref(false)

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

const handleSubmit = async () => {
  if (inputMode.value === 'url') {
    if (!urlInput.value.trim()) {
      toast.error('Please enter a URL')
      return
    }

    if (!isValidUrl(urlInput.value.trim())) {
      toast.error('Please enter a valid URL (must start with http:// or https://)')
      return
    }

    try {
      isSubmitting.value = true
      const res = await uploadUrl({ url: urlInput.value.trim() })
      toast.success(res.data?.message || 'URL submitted successfully!')
      urlInput.value = ''
      emit('success')
      emit('close')
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        toast.error(error.response?.data.message ?? "Something went wrong")
      } else {
        toast.error("Something went wrong")
      }
    } finally {
      isSubmitting.value = false
    }

  } else if (inputMode.value === 'pdf') {
    if (!selectedFile.value) {
      toast.error('Please select a PDF file')
      return
    }

    const formData = new FormData()
    formData.append("file", selectedFile.value)

    try {
      isSubmitting.value = true
      const res = await uploadDoc(formData)
      toast.success(res.data.message || 'PDF uploaded successfully!')
      removeFile()
      emit('success')
      emit('close')
    } catch (error: unknown) {
      if (error instanceof AxiosError) {
        toast.error(error.response?.data.message ?? "Something went wrong")
      } else {
        toast.error("Something went wrong")
      }
    } finally {
      isSubmitting.value = false
    }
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

const handleClose = () => {
  urlInput.value = ''
  removeFile()
  emit('close')
}
</script>

<template>
  <Transition name="modal">
    <div v-if="show" class="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md"
      @click.self="handleClose">
      <div
        class="bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-2xl border border-gray-700/50 shadow-2xl w-full max-w-2xl overflow-hidden">
        <div
          class="relative bg-gradient-to-r from-orange-500/10 via-amber-500/10 to-orange-500/10 border-b border-orange-500/20 px-6 py-5">
          <div class="flex items-center justify-between">
            <div class="flex items-center gap-3">
              <div
                class="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center">
                <svg class="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M12 4v16m8-8H4" />
                </svg>
              </div>
              <h2
                class="text-2xl font-bold bg-gradient-to-r from-orange-400 via-amber-500 to-orange-600 bg-clip-text text-transparent">
                Add New Document
              </h2>
            </div>
            <button @click="handleClose"
              class="w-8 h-8 rounded-lg bg-gray-700/50 hover:bg-gray-700 text-gray-400 hover:text-white transition-all duration-200 flex items-center justify-center">
              <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
              </svg>
            </button>
          </div>
        </div>

        <div class="p-6">
          <div class="flex justify-center mb-6">
            <div class="bg-gray-800/50 backdrop-blur-sm rounded-xl p-1.5 flex gap-1.5 border border-gray-700/50">
              <button @click="inputMode = 'pdf'" :class="[
                'px-5 py-2 rounded-lg font-medium transition-all duration-200 text-sm',
                inputMode === 'pdf'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/30'
              ]">
                <span class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                  PDF
                </span>
              </button>
              <button @click="inputMode = 'url'" :class="[
                'px-5 py-2 rounded-lg font-medium transition-all duration-200 text-sm',
                inputMode === 'url'
                  ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/30'
                  : 'text-gray-400 hover:text-gray-200 hover:bg-gray-700/30'
              ]">
                <span class="flex items-center gap-2">
                  <svg class="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                  </svg>
                  URL
                </span>
              </button>
            </div>
          </div>

          <div v-if="inputMode === 'url'" class="space-y-4">
            <div
              class="bg-gray-800/50 rounded-lg border border-gray-700/50 px-2 py-2 flex items-center gap-3 focus-within:border-orange-500/50 transition-colors">
              <div class="flex-shrink-0 ps-2">
                <svg class="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                    d="M13.828 10.172a4 4 0 00-5.656 0l-4 4a4 4 0 105.656 5.656l1.102-1.101m-.758-4.899a4 4 0 005.656 0l4-4a4 4 0 00-5.656-5.656l-1.1 1.1" />
                </svg>
              </div>
              <input v-model="urlInput" type="url" placeholder="Enter a URL to scrape..."
                class="flex-1 bg-transparent text-white placeholder-gray-500 focus:outline-none text-base"
                @keyup.enter="handleSubmit" />
              <button @click="handleSubmit" :disabled="!urlInput.trim() || isSubmitting"
                class="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 disabled:from-gray-600 disabled:to-gray-700 disabled:cursor-not-allowed text-white rounded-lg px-5 py-2.5 font-medium transition-all duration-300 shadow-lg hover:shadow-orange-500/50 disabled:shadow-none flex items-center gap-2">
                <svg v-if="!isSubmitting" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M14 5l7 7m0 0l-7 7m7-7H3" />
                </svg>
                <svg v-else class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                  <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                  <path class="opacity-75" fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                  </path>
                </svg>
                <span v-if="!isSubmitting">Submit</span>
              </button>
            </div>
          </div>

          <div v-else class="space-y-4">
            <input ref="fileInputRef" type="file" accept=".pdf" @change="handleFileSelect" class="hidden" />

            <div v-if="!selectedFile">
              <button @click="triggerFileInput"
                class="w-full flex flex-col items-center justify-center gap-4 py-12 px-6 border-2 border-dashed border-gray-700 hover:border-orange-500/50 rounded-xl transition-all duration-300 group bg-gray-800/30 hover:bg-gray-800/50">
                <div
                  class="w-16 h-16 rounded-xl bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center group-hover:from-orange-500/30 group-hover:to-amber-500/30 transition-all">
                  <svg class="w-8 h-8 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
                  </svg>
                </div>
                <div class="text-center">
                  <p class="text-white font-semibold text-lg mb-1">Click to upload PDF</p>
                  <p class="text-gray-400 text-sm">Maximum file size: 10MB</p>
                </div>
              </button>
            </div>

            <div v-else class="bg-gray-800/50 rounded-xl border border-gray-700/50 p-4">
              <div class="flex items-center gap-4">
                <div
                  class="w-12 h-12 rounded-lg bg-gradient-to-br from-orange-500/20 to-amber-500/20 flex items-center justify-center flex-shrink-0">
                  <svg class="w-6 h-6 text-orange-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                      d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                  </svg>
                </div>
                <div class="flex-1 min-w-0">
                  <p class="text-white font-semibold truncate">{{ selectedFile.name }}</p>
                  <p class="text-gray-400 text-sm mt-1">{{ (selectedFile.size / 1024).toFixed(2) }} KB</p>
                </div>
                <div class="flex items-center gap-2">
                  <button @click="removeFile"
                    class="w-9 h-9 rounded-lg bg-gray-700/50 hover:bg-red-500/20 text-gray-400 hover:text-red-400 transition-all flex items-center justify-center">
                    <svg class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                  <button @click="handleSubmit" :disabled="isSubmitting"
                    class="bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white rounded-lg px-6 py-2.5 font-medium transition-all duration-300 shadow-lg hover:shadow-orange-500/50 disabled:cursor-not-allowed disabled:opacity-50 flex items-center gap-2">
                    <svg v-if="!isSubmitting" class="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2"
                        d="M14 5l7 7m0 0l-7 7m7-7H3" />
                    </svg>
                    <svg v-else class="w-5 h-5 animate-spin" fill="none" viewBox="0 0 24 24">
                      <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                      <path class="opacity-75" fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z">
                      </path>
                    </svg>
                    <span v-if="!isSubmitting">Upload</span>
                    <span v-else>Uploading...</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </Transition>
</template>

<style scoped>
.modal-enter-active,
.modal-leave-active {
  transition: opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-enter-from,
.modal-leave-to {
  opacity: 0;
}

.modal-enter-active>div,
.modal-leave-active>div {
  transition: transform 0.25s cubic-bezier(0.4, 0, 0.2, 1), opacity 0.25s cubic-bezier(0.4, 0, 0.2, 1);
}

.modal-enter-from>div,
.modal-leave-to>div {
  transform: scale(0.95) translateY(-10px);
  opacity: 0;
}
</style>
